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
    $('title').textContent = t.popupTitle || 'Duplicate Download Guard';
    $('status').textContent = state.enabled ? (t.popupEnabled || '') : (t.popupDisabled || '');
    $('toggle').checked = state.enabled !== false;
    $('count').textContent = String(records.length);
    $('countLabel').textContent = t.popupRecords || '';
    $('recentTitle').textContent = t.popupRecent || '';
    $('clearBtn').textContent = t.popupClear || 'Clear';
    $('siteLink').textContent = t.popupOpenSite || 'Website';
    $('hint').textContent = t.popupHint || '';

    const list = $('list');
    list.innerHTML = '';
    if (!records.length) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = t.popupEmpty || '';
      list.appendChild(empty);
      return;
    }
    records.slice(-8).reverse().forEach((rec) => {
      const row = document.createElement('div');
      row.className = 'item';
      const name = document.createElement('span');
      name.className = 'item-name';
      name.textContent = rec.name || 'unknown';
      name.title = rec.name || '';
      const time = document.createElement('span');
      time.className = 'item-time';
      time.textContent = fmtTime(rec.time || Date.now());
      row.appendChild(name);
      row.appendChild(time);
      list.appendChild(row);
    });
  }

  function refresh() {
    chrome.runtime.sendMessage({ type: 'getState' }, (data) => {
      if (data && !data.error) render(data);
    });
  }

  $('toggle').addEventListener('change', (event) => {
    chrome.runtime.sendMessage({ type: 'setEnabled', enabled: event.target.checked }, refresh);
  });
  $('clearBtn').addEventListener('click', () => {
    if (!window.confirm(t.popupClearConfirm || 'Clear all records?')) return;
    chrome.runtime.sendMessage({ type: 'clearRecords' }, refresh);
  });

  document.documentElement.lang = t.locale || 'zh-CN';
  refresh();
})();
