'use strict';

const STATE_KEY = 'dg_state_v1';
const PENDING_KEY = 'dg_pending_v1';
const APPROVALS_KEY = 'dg_approvals_v1';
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

async function consumeApproval(item) {
  const data = await chrome.storage.local.get(APPROVALS_KEY);
  const list = data[APPROVALS_KEY] || [];
  const now = Date.now();
  let index = list.findIndex((a) =>
    a.url === item.url && normName(a.name) === normName(item.filename) && now - a.time < 15000
  );
  if (index < 0) {
    index = list.findIndex((a) => a.url === item.url && now - a.time < 15000);
  }
  if (index < 0) return false;
  list.splice(index, 1);
  await chrome.storage.local.set({ [APPROVALS_KEY]: list });
  return true;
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

async function processQueue() {
  const pending = await getPending();
  if (!pending.length || pending.some((p) => p.active)) return;
  const request = pending[0];
  request.active = true;
  request.createdAt = Date.now();
  await setPending(pending);
  await openConfirmWindow(request);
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

  if (approve) {
    try {
      const data = await chrome.storage.local.get(APPROVALS_KEY);
      const approvals = data[APPROVALS_KEY] || [];
      approvals.push({ url: request.url, name: request.name, time: Date.now() });
      await chrome.storage.local.set({ [APPROVALS_KEY]: approvals.slice(-20) });
      const options = { url: request.url, conflictAction: 'uniquify' };
      if (request.name) options.filename = request.name;
      await chrome.downloads.download(options);
    } catch (e) {
      console.warn('DG re-download failed', e);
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
    const approved = await consumeApproval(item);
    const state = await getState();
    if (!approved && state.enabled) {
      const match = findMatch(state.records, item);
      if (match) {
        try {
          await chrome.downloads.cancel(item.id);
        } catch (e) {
          /* download may have completed already */
        }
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

chrome.windows.onRemoved.addListener(async (windowId) => {
  const current = await getWindowId();
  if (current && current === windowId) {
    await setWindowId(null);
    const pending = await getPending();
    const active = pending.find((p) => p.active);
    if (active) await resolveDecision(active.id, false);
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    try {
      if (message.type === 'getRequest') {
        const pending = await getPending();
        const request = pending.find((p) => p.id === message.id) || null;
        sendResponse({ request });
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
});

(async () => {
  const pending = await getPending();
  const active = pending.find((p) => p.active);
  if (active) {
    const known = await getWindowId();
    const windows = await chrome.windows.getAll();
    if (!known || !windows.some((w) => w.id === known)) {
      await setWindowId(null);
      await resolveDecision(active.id, false);
      return;
    }
  }
  await processQueue();
})();
