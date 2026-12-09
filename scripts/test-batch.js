#!/usr/bin/env node
/**
 * Black-box test for background.js batch interception.
 * Mocks the Chrome APIs, drives the real background script, and asserts:
 *  - multiple duplicate downloads arriving together produce ONE prompt
 *  - Cancel blocks the whole batch together (no per-file prompts)
 *  - Continue resumes the whole batch together
 */
const fs = require('fs');
const path = require('path');

const EXT = path.resolve(__dirname, '..', 'extension', 'background.js');
const COLLECT_MS = 650;

let store = {};
let downloads = {};
let cancelled = [];
let resumed = [];
let shows = 0;
let listeners = { created: [], changed: [], erased: [], message: null, removed: [] };

global.chrome = {
  storage: {
    local: {
      get: async (keys) => {
        if (typeof keys === 'string') return { [keys]: store[keys] };
        if (Array.isArray(keys)) {
          const out = {};
          keys.forEach((k) => { out[k] = store[k]; });
          return out;
        }
        return { ...store };
      },
      set: async (obj) => { Object.assign(store, obj); },
      remove: async (key) => { delete store[key]; }
    }
  },
  downloads: {
    onCreated: { addListener: (fn) => listeners.created.push(fn) },
    onChanged: { addListener: (fn) => listeners.changed.push(fn) },
    onErased: { addListener: (fn) => listeners.erased.push(fn) },
    pause: async (id) => { if (downloads[id]) downloads[id].paused = true; },
    resume: async (id) => { resumed.push(id); if (downloads[id]) { downloads[id].paused = false; downloads[id].state = 'in_progress'; } },
    cancel: async (id) => { cancelled.push(id); if (downloads[id]) downloads[id].state = 'interrupted'; },
    search: async (q) => {
      if (q && q.id != null) {
        const d = downloads[q.id];
        return d ? [{ ...d }] : [];
      }
      return Object.values(downloads).map((d) => ({ ...d }));
    }
  },
  tabs: {
    query: async () => [{ id: 1, url: 'https://example.com/page' }],
    sendMessage: async () => {},
    create: async () => {},
    onRemoved: { addListener: (fn) => listeners.removed.push(fn) }
  },
  scripting: { executeScript: async () => { shows += 1; } },
  windows: {
    create: (opts, cb) => cb && cb({ id: 99 }),
    getCurrent: (cb) => cb && cb({ id: 1 }),
    remove: async () => {},
    getAll: async () => [{ id: 99 }],
    onRemoved: { addListener: (fn) => listeners.removed.push(fn) }
  },
  runtime: {
    lastError: undefined,
    getURL: (p) => 'chrome-extension://fake/' + p,
    onMessage: { addListener: (fn) => { listeners.message = fn; } },
    onInstalled: { addListener: () => {} }
  }
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
function check(name, cond, detail) {
  const ok = !!cond;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
  if (!ok) failures++;
}

async function seed(records) {
  store = { dg_state_v1: { enabled: true, records } };
  downloads = {};
  cancelled = [];
  resumed = [];
  shows = 0;
}

function addDownload(id, filename, size) {
  downloads[id] = {
    id, filename, totalBytes: size, url: 'https://example.com/' + filename,
    paused: false, state: 'in_progress'
  };
}

async function fireCreated(ids) {
  await Promise.all(ids.map((id) => Promise.all(
    listeners.created.map((fn) => fn(downloads[id]))
  )));
}

function decide(id, approve) {
  return new Promise((resolve) => {
    listeners.message({ type: 'decide', id, approve }, {}, () => resolve());
  });
}

async function pendingBatches() {
  return store.dg_pending_v2 || [];
}

(async () => {
  require(EXT);
  await sleep(30); // let the startup IIFE settle

  const history = [{
    name: 'report.pdf', size: 102400, url: 'https://example.com/report.pdf',
    time: Date.now() - 86400000, count: 1, downloadId: 0
  }];

  // --- Case 1: 3 duplicate files arriving together ---
  await seed(history);
  [1, 2, 3].forEach((id) => addDownload(id, 'report.pdf', 102400));
  await fireCreated([1, 2, 3]);
  await sleep(COLLECT_MS + 250);

  let batches = await pendingBatches();
  check('3 个重复文件合并为 1 个批次', batches.length === 1, `批次数量=${batches.length}`);
  check('批次内包含 3 个下载', batches[0] && batches[0].items.length === 3,
    `批次内下载数=${batches[0] ? batches[0].items.length : 0}`);
  check('只弹一次窗（一次性弹窗）', shows === 1, `executeScript 调用次数=${shows}`);

  await decide(batches[0].id, false);
  await sleep(50);
  check('取消：整批 3 个一起阻止', cancelled.length === 3, `cancel 调用次数=${cancelled.length}`);
  check('取消：没有任何一个被恢复', resumed.length === 0, `resume 调用次数=${resumed.length}`);
  check('取消后不再弹窗', shows === 1, `executeScript 调用次数=${shows}`);
  check('决策后队列清空', (await pendingBatches()).length === 0);

  // --- Case 2: Continue resumes the whole batch ---
  await seed(history);
  [11, 12, 13, 14].forEach((id) => addDownload(id, 'report.pdf', 102400));
  await fireCreated([11, 12, 13, 14]);
  await sleep(COLLECT_MS + 250);
  batches = await pendingBatches();
  check('4 个重复文件合并为 1 个批次', batches.length === 1 && batches[0].items.length === 4,
    `批次=${batches.length}, 下载数=${batches[0] ? batches[0].items.length : 0}`);
  check('继续场景也只弹一次窗', shows === 1, `executeScript 调用次数=${shows}`);

  await decide(batches[0].id, true);
  await sleep(50);
  check('继续：整批 4 个一起恢复原下载', resumed.length === 4, `resume 调用次数=${resumed.length}`);
  check('继续：没有任何一个被阻止', cancelled.length === 0, `cancel 调用次数=${cancelled.length}`);

  // --- Case 3: single duplicate still works ---
  await seed(history);
  addDownload(21, 'report.pdf', 102400);
  await fireCreated([21]);
  await sleep(COLLECT_MS + 250);
  batches = await pendingBatches();
  check('单个重复文件也弹一次窗', shows === 1 && batches.length === 1 && batches[0].items.length === 1,
    `弹窗=${shows}, 批次=${batches.length}, 下载数=${batches[0] ? batches[0].items.length : 0}`);

  // --- Case 4: non-duplicate is NOT intercepted ---
  await seed(history);
  addDownload(31, 'brand-new-file.zip', 9999);
  await fireCreated([31]);
  await sleep(COLLECT_MS + 250);
  check('非重复文件不拦截、不弹窗', shows === 0 && (await pendingBatches()).length === 0,
    `弹窗=${shows}`);

  // --- Case 5: two sequential bursts are handled as two batches ---
  await seed(history);
  [41, 42].forEach((id) => addDownload(id, 'report.pdf', 102400));
  await fireCreated([41, 42]);
  await sleep(COLLECT_MS + 200);
  let first = (await pendingBatches())[0];
  check('第一批 2 个合并并弹窗', shows === 1 && first && first.items.length === 2,
    `弹窗=${shows}`);

  // 第一批仍激活时，第二批到达（不同文件名，同样已下载过）
  const history2 = history.concat([{
    name: 'slides.pptx', size: 204800, url: 'https://example.com/slides.pptx',
    time: Date.now() - 86400000, count: 1, downloadId: 0
  }]);
  store.dg_state_v1.records = history2;
  [51, 52, 53].forEach((id) => addDownload(id, 'slides.pptx', 204800));
  await fireCreated([51, 52, 53]);
  await sleep(COLLECT_MS + 200);
  let afterSecond = await pendingBatches();
  check('第一批未决策时不弹第二批的窗', shows === 1, `弹窗=${shows}`);
  check('两批各自独立排队', afterSecond.length === 2, `批次数量=${afterSecond.length}`);

  await decide(first.id, false);
  await sleep(100);
  check('第一批取消 2 个', cancelled.length === 2, `cancel 累计=${cancelled.length}`);
  check('第一批决策后自动弹出第二批', shows === 2, `弹窗=${shows}`);
  const second = (await pendingBatches())[0];
  check('第二批独立包含 3 个', second && second.items.length === 3,
    `下载数=${second ? second.items.length : 0}`);
  await decide(second.id, false);
  await sleep(100);
  check('第二批取消 3 个（合计 5）', cancelled.length === 5, `cancel 累计=${cancelled.length}`);
  check('两批都只各弹一次', shows === 2, `弹窗=${shows}`);

  console.log('\n' + (failures ? `${failures} 项失败` : '全部通过'));
  process.exit(failures ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
