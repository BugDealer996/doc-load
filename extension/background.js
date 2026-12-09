'use strict';

const STATE_KEY = 'dg_state_v1';
const PENDING_KEY = 'dg_pending_v1';
const WINDOW_KEY = 'dg_window_v1';

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function cleanName(value) {
  if (!value) return 'unknown';
  let name = String(value).split(/[\\/]/).pop();
  name = name.replace(/\s*\(\d+\)(?=(\.[^.]+)?$)/, '').trim();
  return name || 'unknown';
}

function normName(value) {
  return cleanName(value).toLowerCase();
}

function hostOf(url) {
  try {
    return new URL(url).hostname || 'local';
  } catch (e) {
    return 'local';
  }
}

async function getState() {
  const data = await chrome.storage.local.get(STATE_KEY);
  return data[STATE_KEY] || { enabled: true, records: [] };
}

async function setState(state) {
  await chrome.storage.local.set({ [STATE_KEY]: state });
}

async function getPending() {
  const data = await chrome.storage.local.get(PENDING_KEY);
  return data[PENDING_KEY] || [];
}

async function setPending(pending) {
  await chrome.storage.local.set({ [PENDING_KEY]: pending });
}

async function getWindowId() {
  const data = await chrome.storage.local.get(WINDOW_KEY);
  return data[WINDOW_KEY] || null;
}

async function setWindowId(id) {
  await chrome.storage.local.set({ [WINDOW_KEY]: id });
}

function findMatch(records, item) {
  const target = normName(item.filename);
  const size = Number(item.totalBytes);
  for (const rec of records) {
    if (normName(rec.name) !== target) continue;
    const known = Number(rec.size);
    if (size > 0 && known > 0 && Math.abs(size - known) > 1024) continue;
    return rec;
  }
  return null;
}

async function upsertRecord(item) {
  const state = await getState();
  const name = cleanName(item.filename);
  let rec = state.records.find((r) => normName(r.name) === normName(name));
  const now = Date.now();
  if (rec) {
    rec.time = now;
    rec.count = (rec.count || 1) + 1;
    if (Number(item.totalBytes) > 0) rec.size = Number(item.totalBytes);
    if (item.url) rec.url = item.url;
    if (item.id) rec.downloadId = item.id;
  } else {
    rec = {
      id: uid(),
      name,
      size: Number(item.totalBytes) > 0 ? Number(item.totalBytes) : 0,
      url: item.url || '',
      time: now,
      count: 1,
      downloadId: item.id
    };
    state.records.push(rec);
  }
  if (state.records.length > 200) state.records = state.records.slice(-200);
  await setState(state);
}

async function updateRecordOnComplete(item) {
  const state = await getState();
  const rec = state.records.find((r) => r.downloadId === item.id);
  if (!rec) return;
  rec.time = Date.now();
  if (Number(item.totalBytes) > 0) rec.size = Number(item.totalBytes);
  await setState(state);
}

async function openConfirmWindow(request) {
  const url = chrome.runtime.getURL('confirm.html') + '?id=' + encodeURIComponent(request.id);
  chrome.windows.create({ url, type: 'popup', width: 480, height: 600, focused: true }, async (win) => {
    if (chrome.runtime.lastError || !win) {
      chrome.tabs.create({ url });
      return;
    }
    await setWindowId(win.id);
  });
}

async function showConfirm(request) {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const tab = tabs && tabs[0];
    if (tab && tab.id && !/^(chrome|edge|about|view-source):/i.test(tab.url || '')) {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['overlay.js'] });
      request.overlayTabId = tab.id;
      const pending = await getPending();
      const index = pending.findIndex((p) => p.id === request.id);
      if (index >= 0) {
        pending[index].overlayTabId = tab.id;
        await setPending(pending);
      }
      return;
    }
  } catch (e) {
    console.warn('DG in-page overlay failed, falling back to popup', e);
  }
  await openConfirmWindow(request);
}

async function processQueue() {
  const pending = await getPending();
  if (!pending.length || pending.some((p) => p.active)) return;
  const request = pending[0];
  request.active = true;
  request.createdAt = Date.now();
  await setPending(pending);
  await showConfirm(request);
}

async function resolveDecision(id, approve) {
  const pending = await getPending();
  const index = pending.findIndex((p) => p.id === id);
  if (index < 0) {
    await processQueue();
    return;
  }
  const request = pending[index];
  pending.splice(index, 1);
  await setPending(pending);
  await setWindowId(null);
  if (request.overlayTabId) {
    try {
      await chrome.tabs.sendMessage(request.overlayTabId, { type: 'dg-close', approved });
    } catch (e) {
      /* tab is gone; overlay went with it */
    }
  }

  if (approve) {
    // Resume the ORIGINAL download so Chrome keeps the bytes it already received.
    // Re-issuing chrome.downloads.download(url) could fetch a different/expired
    // resource and produce a corrupted file.
    try {
      await chrome.downloads.resume(request.downloadId);
    } catch (e) {
      console.warn('DG resume failed', e);
    }
    try {
      const items = await chrome.downloads.search({ id: request.downloadId });
      if (items && items[0]) await upsertRecord(items[0]);
    } catch (e) {
      console.warn('DG record update failed', e);
    }
  } else {
    try {
      await chrome.downloads.cancel(request.downloadId);
    } catch (e) {
      /* already finished or gone */
    }
  }
  await processQueue();
}

chrome.downloads.onCreated.addListener(async (item) => {
  try {
    const state = await getState();
    if (state.enabled !== false) {
      const match = findMatch(state.records, item);
      if (match) {
        // Pause first, then ask. The download itself is kept intact and resumed
        // on approval — no second request, no re-encoding, no corrupted file.
        let paused = false;
        try {
          await chrome.downloads.pause(item.id);
          paused = true;
        } catch (e) {
          /* too fast to pause, or not pausable: let it finish normally */
        }
        if (paused) {
          const items = await chrome.downloads.search({ id: item.id });
          const current = items && items[0];
          if (current && current.paused && current.state === 'in_progress') {
            const pending = await getPending();
            pending.push({
              id: uid(),
              name: cleanName(item.filename || match.name),
              size: Number(item.totalBytes) > 0 ? Number(item.totalBytes) : Number(match.size) || 0,
              url: item.url || '',
              source: hostOf(item.url),
              lastTime: match.time,
              count: match.count || 1,
              downloadId: item.id,
              active: false,
              createdAt: Date.now()
            });
            await setPending(pending);
            await processQueue();
            return;
          }
        }
      }
    }
    await upsertRecord(item);
  } catch (e) {
    console.error('DG onCreated error', e);
  }
});

chrome.downloads.onChanged.addListener(async (delta) => {
  if (!delta.state || delta.state.current !== 'complete') return;
  try {
    const items = await chrome.downloads.search({ id: delta.id });
    if (items && items[0]) await updateRecordOnComplete(items[0]);
  } catch (e) {
    console.warn('DG onChanged error', e);
  }
});

chrome.downloads.onErased.addListener(async (id) => {
  const pending = await getPending();
  const kept = pending.filter((p) => p.downloadId !== id);
  if (kept.length !== pending.length) await setPending(kept);
});

chrome.windows.onRemoved.addListener(async (windowId) => {
  const current = await getWindowId();
  if (current && current === windowId) {
    await setWindowId(null);
    const pending = await getPending();
    const active = pending.find((p) => p.active);
    // Closing the prompt resumes the original download instead of losing it.
    if (active) await resolveDecision(active.id, true);
  }
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const pending = await getPending();
  const active = pending.find((p) => p.active && p.overlayTabId === tabId);
  if (active) await resolveDecision(active.id, true);
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    try {
      if (message.type === 'getRequest') {
        const pending = await getPending();
        const request = pending.find((p) => p.id === message.id) || null;
        sendResponse({ request });
      } else if (message.type === 'getActiveRequest') {
        const pending = await getPending();
        sendResponse({ request: pending.find((p) => p.active) || null });
      } else if (message.type === 'decide') {
        await resolveDecision(message.id, message.approve === true);
        sendResponse({ ok: true });
      } else if (message.type === 'getState') {
        sendResponse({ state: await getState(), pending: await getPending() });
      } else if (message.type === 'setEnabled') {
        const state = await getState();
        state.enabled = message.enabled === true;
        await setState(state);
        sendResponse({ state });
      } else if (message.type === 'clearRecords') {
        const state = await getState();
        state.records = [];
        await setState(state);
        sendResponse({ ok: true });
      }
    } catch (e) {
      sendResponse({ error: String(e) });
    }
  })();
  return true;
});

chrome.runtime.onInstalled.addListener(async () => {
  const state = await getState();
  if (!Array.isArray(state.records)) await setState({ enabled: true, records: [] });
  await chrome.storage.local.remove('dg_approvals_v1');
});

(async () => {
  // Drop prompts whose download no longer exists or is no longer paused.
  const pending = await getPending();
  const kept = [];
  for (const request of pending) {
    let items = [];
    try {
      items = await chrome.downloads.search({ id: request.downloadId });
    } catch (e) {
      /* ignore */
    }
    if (items && items[0] && items[0].paused && items[0].state === 'in_progress') kept.push(request);
  }
  if (kept.length !== pending.length) await setPending(kept);

  const overlayRequest = kept.find((p) => p.active && p.overlayTabId);
  if (overlayRequest) {
    let tabExists = false;
    try {
      await chrome.tabs.get(overlayRequest.overlayTabId);
      tabExists = true;
    } catch (e) {
      /* tab was closed */
    }
    if (!tabExists) {
      await resolveDecision(overlayRequest.id, true);
      return;
    }
  }

  const active = kept.find((p) => p.active);
  if (active) {
    const known = await getWindowId();
    const windows = await chrome.windows.getAll();
    if (!known || !windows.some((w) => w.id === known)) {
      await setWindowId(null);
      await resolveDecision(active.id, true);
      return;
    }
  }
  await processQueue();
})();
