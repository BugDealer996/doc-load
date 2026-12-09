'use strict';

const STATE_KEY = 'dg_state_v1';
const PENDING_KEY = 'dg_pending_v2';
const WINDOW_KEY = 'dg_window_v1';
const COLLECT_MS = 650; // 短时间内到达的重复下载合并为同一批

let writeChain = Promise.resolve();
function serialized(fn) {
  const run = writeChain.then(fn, fn);
  writeChain = run.then(() => {}, () => {});
  return run;
}

let flushTimer = null;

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
  const raw = data[PENDING_KEY] || [];
  // 兼容旧的扁平结构：升级为单条批次
  return raw.map((b) => (Array.isArray(b.items) ? b : {
    id: b.id || uid(),
    items: [{
      downloadId: b.downloadId, name: b.name, size: b.size, url: b.url,
      source: b.source, lastTime: b.lastTime, count: b.count
    }],
    active: !!b.active, collecting: false,
    createdAt: b.createdAt || Date.now(), overlayTabId: b.overlayTabId || null
  }));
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
      id: uid(), name,
      size: Number(item.totalBytes) > 0 ? Number(item.totalBytes) : 0,
      url: item.url || '', time: now, count: 1, downloadId: item.id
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

function makeItem(item, match) {
  return {
    downloadId: item.id,
    name: cleanName(item.filename || match.name),
    size: Number(item.totalBytes) > 0 ? Number(item.totalBytes) : Number(match.size) || 0,
    url: item.url || '',
    source: hostOf(item.url),
    lastTime: match.time,
    count: match.count || 1
  };
}

// 把一条重复下载并入当前批次；短时间内的多条会合并，只弹一次窗。
async function enqueueDuplicate(detail) {
  await serialized(async () => {
    const pending = await getPending();
    let batch = pending.find((b) => b.collecting && !b.active);
    if (!batch) {
      batch = {
        id: uid(), items: [], active: false, collecting: true,
        createdAt: Date.now(), overlayTabId: null
      };
      pending.push(batch);
    }
    if (!batch.items.some((it) => it.downloadId === detail.downloadId)) {
      batch.items.push(detail);
    }
    await setPending(pending);
    scheduleFlush();
  });
}

function scheduleFlush() {
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = setTimeout(() => {
    flushTimer = null;
    flushCollecting();
  }, COLLECT_MS);
}

async function flushCollecting() {
  await serialized(async () => {
    const pending = await getPending();
    const batch = pending.find((b) => b.collecting && !b.active);
    if (!batch) return;
    batch.collecting = false;
    await setPending(pending);
  });
  await processQueue();
}

async function openConfirmWindow(batch) {
  const url = chrome.runtime.getURL('confirm.html') + '?id=' + encodeURIComponent(batch.id);
  chrome.windows.create({ url, type: 'popup', width: 480, height: 600, focused: true }, async (win) => {
    if (chrome.runtime.lastError || !win) {
      chrome.tabs.create({ url });
      return;
    }
    await setWindowId(win.id);
  });
}

// 返回注入的 tabId；若回退到独立窗口则返回 null。
async function showConfirm(batch) {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const tab = tabs && tabs[0];
    if (tab && tab.id && !/^(chrome|edge|about|view-source):/i.test(tab.url || '')) {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['overlay.js'] });
      return tab.id;
    }
  } catch (e) {
    console.warn('DG in-page overlay failed, falling back to popup', e);
  }
  await openConfirmWindow(batch);
  return null;
}

// 一次只展示一个批次；已有激活批次或正在收集时跳过。
// 调用方需持有 serialized 锁；死锁风险见 resolveDecision。
async function processQueueLocked() {
  const pending = await getPending();
  if (pending.some((b) => b.active)) return;
  if (pending.some((b) => b.collecting)) return;
  const batch = pending.find((b) => !b.active && !b.collecting);
  if (!batch) return;
  batch.active = true;
  batch.createdAt = Date.now();
  await setPending(pending);
  const tabId = await showConfirm(batch);
  if (tabId) {
    const current = await getPending();
    const live = current.find((b) => b.id === batch.id);
    if (live) {
      live.overlayTabId = tabId;
      await setPending(current);
    }
  }
}

function processQueue() {
  return serialized(processQueueLocked);
}

// 对一个批次整体决策：取消则整批一起阻止，继续则整批一起恢复原下载。
async function resolveDecision(id, approve) {
  return serialized(async () => {
    const pending = await getPending();
    const index = pending.findIndex((b) => b.id === id);
    if (index < 0) {
      await processQueueLocked();
      return;
    }
    const batch = pending[index];
    pending.splice(index, 1);
    await setPending(pending);
    await setWindowId(null);

    if (batch.overlayTabId) {
      try {
        await chrome.tabs.sendMessage(batch.overlayTabId, { type: 'dg-close', approved: approve });
      } catch (e) {
        /* tab is gone; overlay went with it */
      }
    }

    for (const item of batch.items || []) {
      if (approve) {
        // Resume the ORIGINAL download so Chrome keeps the bytes it already received.
        // Re-issuing chrome.downloads.download(url) could fetch a different/expired
        // resource and produce a corrupted file.
        try {
          await chrome.downloads.resume(item.downloadId);
        } catch (e) {
          console.warn('DG resume failed', e);
        }
        try {
          const items = await chrome.downloads.search({ id: item.downloadId });
          if (items && items[0]) await upsertRecord(items[0]);
        } catch (e) {
          console.warn('DG record update failed', e);
        }
      } else {
        try {
          await chrome.downloads.cancel(item.downloadId);
        } catch (e) {
          /* already finished or gone */
        }
      }
    }
    await processQueueLocked();
  });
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
            await enqueueDuplicate(makeItem(item, match));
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
  await serialized(async () => {
    const pending = await getPending();
    let changed = false;
    const kept = [];
    for (const batch of pending) {
      const before = batch.items.length;
      batch.items = batch.items.filter((it) => it.downloadId !== id);
      if (batch.items.length !== before) changed = true;
      if (batch.items.length) kept.push(batch);
      else if (batch.active && batch.overlayTabId) {
        try {
          await chrome.tabs.sendMessage(batch.overlayTabId, { type: 'dg-close', approved: true });
        } catch (e) { /* ignore */ }
      }
    }
    if (changed || kept.length !== pending.length) await setPending(kept);
  });
});

chrome.windows.onRemoved.addListener(async (windowId) => {
  const current = await getWindowId();
  if (current && current === windowId) {
    await setWindowId(null);
    const pending = await getPending();
    const active = pending.find((b) => b.active);
    // Closing the prompt resumes all original downloads instead of losing them.
    if (active) await resolveDecision(active.id, true);
  }
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const pending = await getPending();
  const active = pending.find((b) => b.active && b.overlayTabId === tabId);
  if (active) await resolveDecision(active.id, true);
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    try {
      if (message.type === 'getRequest') {
        const pending = await getPending();
        const request = pending.find((b) => b.id === message.id) || null;
        sendResponse({ request });
      } else if (message.type === 'getActiveRequest') {
        const pending = await getPending();
        sendResponse({ request: pending.find((b) => b.active) || null });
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
  // 清理已失效的下载，并在服务重启后重新排队。
  await serialized(async () => {
    const pending = await getPending();
    const kept = [];
    for (const batch of pending) {
      const items = [];
      for (const request of batch.items || []) {
        let itemResults = [];
        try {
          itemResults = await chrome.downloads.search({ id: request.downloadId });
        } catch (e) { /* ignore */ }
        if (itemResults && itemResults[0] && itemResults[0].paused && itemResults[0].state === 'in_progress') {
          items.push(request);
        }
      }
      if (items.length) {
        batch.items = items;
        if (batch.collecting) batch.collecting = false; // 重启后计时器已丢失，直接入队
        kept.push(batch);
      } else if (batch.active && batch.overlayTabId) {
        try {
          await chrome.tabs.sendMessage(batch.overlayTabId, { type: 'dg-close', approved: true });
        } catch (e) { /* ignore */ }
      }
    }
    await setPending(kept);

    const active = kept.find((b) => b.active);
    if (active) {
      const known = await getWindowId();
      const windows = await chrome.windows.getAll();
      if (!known || !windows.some((w) => w.id === known)) {
        await setWindowId(null);
        await resolveDecision(active.id, true);
        return;
      }
    }
  });
  await processQueue();
})();
