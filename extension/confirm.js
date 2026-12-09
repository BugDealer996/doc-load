(function () {
  const t = window.DG_STRINGS || {};
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const id = params.get('id') || '';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // When shown inside the current page overlay, the host page already dims and
  // blurs the background. Drop our own tinted layer so there is no dark frame
  // sitting behind the card.
  if (window.parent !== window) document.body.classList.add('embedded');

  function formatSize(bytes) {
    const n = Number(bytes) || 0;
    if (n <= 0) return t.unknown || 'Unknown';
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    if (n < 1024 * 1024 * 1024) return (n / 1024 / 1024).toFixed(1) + ' MB';
    return (n / 1024 / 1024 / 1024).toFixed(2) + ' GB';
  }

  function formatTime(ms) {
    if (!ms) return t.unknown || 'Unknown';
    try {
      return new Intl.DateTimeFormat(t.locale || 'zh-CN', {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit'
      }).format(new Date(ms));
    } catch (e) {
      return new Date(ms).toLocaleString();
    }
  }

  function applyText(request) {
    document.documentElement.lang = t.locale || 'zh-CN';
    document.title = t.confirmHeading || 'Duplicate download';
    $('tag').textContent = t.confirmTag || '';
    $('countLabel').textContent = t.countLabel || '';
    $('countBadge').textContent = (request.count || 1) + ' ' + (t.times || '');
    $('heading').textContent = t.confirmHeading || '';
    $('sub').textContent = t.confirmSub || '';
    $('fileName').textContent = request.name || t.unknown || 'Unknown';
    $('fileName').title = request.name || '';
    $('fileSize').textContent = formatSize(request.size);
    $('labelSource').textContent = t.sourceLabel || '';
    $('labelLast').textContent = t.lastLabel || '';
    $('source').textContent = request.source || t.unknown || 'Unknown';
    $('lastTime').textContent = formatTime(request.lastTime);
    $('question').textContent = t.question || '';
    $('cancelBtn').textContent = t.cancelBtn || 'Cancel';
    $('continueBtn').textContent = t.continueBtn || 'Continue';
    $('foot').textContent = t.foot || '';
  }

  function closeWindow(approved) {
    if (window.parent !== window) {
      // Embedded in the current page: ask the host page to remove the overlay.
      // Never remove the user's real browser window from inside an iframe.
      try {
        window.parent.postMessage({ type: 'dg-close', approved: approved === true }, '*');
      } catch (e) {
        /* ignore */
      }
      return;
    }
    chrome.windows.getCurrent((win) => {
      if (win && win.id) chrome.windows.remove(win.id);
    });
  }

  // Standalone windows celebrate here; embedded iframes let the host overlay
  // draw the confetti across the whole tab.
  function celebrate() {
    const layer = $('dgConfettiLayer');
    if (!layer) return;
    const colors = ['#3b5bfe', '#8aa1ff', '#2f4ce0', '#22a06b', '#ffb020', '#ff5c7a'];
    for (let i = 0; i < 24; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = (1.4 + Math.random() * 1.2) + 's';
      p.style.animationDelay = (Math.random() * .25) + 's';
      layer.appendChild(p);
      setTimeout(() => p.remove(), 3000);
    }
  }

  function decide(approve) {
    $('cancelBtn').disabled = true;
    $('continueBtn').disabled = true;
    chrome.runtime.sendMessage({ type: 'decide', id: id, approve: approve }, () => {
      if (!approve && window.parent === window && !reduced) {
        celebrate();
        setTimeout(() => closeWindow(false), 900);
        return;
      }
      closeWindow(approve);
    });
  }

  $('cancelBtn').addEventListener('click', () => decide(false));
  $('continueBtn').addEventListener('click', () => decide(true));

  $('heading').textContent = t.loading || 'Loading…';
  chrome.runtime.sendMessage({ type: 'getRequest', id: id }, (response) => {
    const request = response && response.request;
    if (!request) {
      $('heading').textContent = t.notFound || 'Already handled.';
      $('sub').textContent = '';
      setTimeout(() => closeWindow(true), 1200);
      return;
    }
    applyText(request);
    requestAnimationFrame(() => $('overlay').classList.add('in'));
  });
})();
