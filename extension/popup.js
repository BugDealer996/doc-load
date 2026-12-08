(function () {
  const t = window.DG_STRINGS || {};
  const $ = (id) => document.getElementById(id);

  function fmtTime(ms) {
    try {
      return new Intl.DateTimeFormat(t.locale || 'zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(ms));
    } catch (e) {
      return new Date(ms).toLocaleString();
    }
  }

  function render(data) {
    const state = data.state || { enabled: true, records: [] };
    const records = Array.isArray(state.records) ? state.records : [];
    const enabled = state.enabled !== false;
    $('title').textContent = t.popupTitle || 'Duplicate Download Guard';
    $('status').textContent = enabled ? (t.popupEnabled || '') : (t.popupDisabled || '');
    $('hint').textContent = t.popupHint || '';
    $('countLabel').textContent = t.popupRecords || '';
    $('recentTitle').textContent = t.popupRecent || '';
    $('timeHint').textContent = t.popupTimeHint || '';
    $('clearText').textContent = t.popupClear || 'Clear';
    $('siteText').textContent = t.popupSite || 'Website';
    $('count').textContent = String(records.length);
    $('statusRow').classList.toggle('paused', !enabled);

    const list = $('list');
    list.innerHTML = '';
    if (!records.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-history';
      empty.textContent = t.popupEmpty || '';
      list.appendChild(empty);
      return;
    }
    records.slice(-8).reverse().forEach((rec) => {
      const item = document.createElement('div');
      item.className = 'history-item';
      const row = document.createElement('div');
      row.className = 'history-row';
      const name = document.createElement('strong');
      name.textContent = rec.name || 'unknown';
      name.title = rec.name || '';
      const time = document.createElement('span');
      time.textContent = fmtTime(rec.time || Date.now());
      row.appendChild(name);
      row.appendChild(time);
      const meta = document.createElement('div');
      meta.className = 'history-meta';
      meta.textContent = (rec.count || 1) + ' ' + (t.times || '') + ' · ' + (rec.url || t.unknown || '');
      item.appendChild(row);
      item.appendChild(meta);
      list.appendChild(item);
    });
  }

  function refresh() {
    chrome.runtime.sendMessage({ type: 'getState' }, (data) => {
      if (data && !data.error) render(data);
    });
  }

  $('statusRow').addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'getState' }, (data) => {
      const next = !((data && data.state && data.state.enabled) !== false);
      chrome.runtime.sendMessage({ type: 'setEnabled', enabled: next }, refresh);
    });
  });
  $('clearBtn').addEventListener('click', () => {
    if (!window.confirm(t.popupClearConfirm || 'Clear all records?')) return;
    chrome.runtime.sendMessage({ type: 'clearRecords' }, refresh);
  });
  $('siteBtn').addEventListener('click', () => {
    window.open('https://bugdealer996.github.io/doc-load/', '_blank', 'noopener');
  });

  document.documentElement.lang = t.locale || 'zh-CN';
  refresh();
})();
