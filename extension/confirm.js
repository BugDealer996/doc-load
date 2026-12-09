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

  const PETAL_COLORS = ['#b9c9ff', '#8aa1ff', '#6f8bff', '#3b5bfe', '#c7d5ff', '#9db4ff'];

  function applyText(batch) {
    const items = (batch && batch.items) || [];
    document.documentElement.lang = t.locale || 'zh-CN';
    document.title = t.confirmHeading || 'Duplicate download';
    if (items.length > 1) {
      $('heading').textContent = (t.batchHeading || '{n} duplicate downloads').replace('{n}', items.length);
      $('question').textContent = (t.batchQuestion || 'Cancel blocks all {n} downloads; Continue saves them all normally.').replace('{n}', items.length);
    } else {
      $('heading').textContent = t.confirmHeading || '';
      $('question').textContent = t.question || '';
    }
    $('cancelBtn').textContent = t.cancelBtn || 'Cancel';
    $('continueBtn').textContent = t.continueBtn || 'Continue';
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
    for (let i = 0; i < 22; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = PETAL_COLORS[i % PETAL_COLORS.length];
      p.style.setProperty('--w', (5 + Math.random() * 5).toFixed(1) + 'px');
      p.style.setProperty('--h', (7 + Math.random() * 6).toFixed(1) + 'px');
      p.style.setProperty('--sway', (12 + Math.random() * 34).toFixed(0) + 'px');
      p.style.setProperty('--r', (140 + Math.random() * 220).toFixed(0) + 'deg');
      p.style.setProperty('--dur', (2.2 + Math.random() * 1.2).toFixed(2) + 's');
      p.style.setProperty('--delay', (Math.random() * .3).toFixed(2) + 's');
      layer.appendChild(p);
      setTimeout(() => p.remove(), 4000);
    }
  }

  function decide(approve) {
    $('cancelBtn').disabled = true;
    $('continueBtn').disabled = true;
    chrome.runtime.sendMessage({ type: 'decide', id: id, approve: approve }, () => {
      if (!approve && window.parent === window && !reduced) {
        celebrate();
        setTimeout(() => closeWindow(false), 1000);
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
      $('question').textContent = '';
      setTimeout(() => closeWindow(true), 1200);
      return;
    }
    applyText(request);
    requestAnimationFrame(() => $('overlay').classList.add('in'));
  });
})();
