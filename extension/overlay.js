(function () {
  if (window.__dgOverlayActive) return;
  window.__dgOverlayActive = true;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  chrome.runtime.sendMessage({ type: 'getActiveRequest' }, (response) => {
    const request = response && response.request;
    if (!request) {
      window.__dgOverlayActive = false;
      return;
    }

    const style = document.createElement('style');
    style.id = 'dg-inpage-style';
    style.textContent = [
      '#dg-inpage-overlay{position:fixed!important;inset:0!important;z-index:2147483647!important;',
      'background:rgba(30,45,90,.14)!important;display:grid!important;place-items:center!important;',
      'padding:24px!important;font-family:inherit;opacity:0!important;transition:opacity .26s ease!important}',
      '#dg-inpage-overlay.in{opacity:1!important}',
      '#dg-inpage-overlay.out{opacity:0!important}',
      '#dg-inpage-overlay iframe{width:min(400px,100%)!important;height:min(340px,80vh)!important;',
      'border:0!important;border-radius:0!important;background:transparent!important;',
      'box-shadow:none!important}',
      '#dg-confetti-layer{position:absolute!important;inset:0!important;overflow:hidden!important;',
      'pointer-events:none!important;z-index:2147483648!important}',
      '#dg-confetti-layer i{position:absolute!important;top:-8vh!important;',
      'width:var(--w,7px)!important;height:var(--h,9px)!important;border-radius:var(--br,50%)!important;',
      'opacity:0!important;animation:dg-confetti-fall var(--dur,2.4s) cubic-bezier(.25,.55,.4,1) var(--delay,0s) forwards!important}',
      '@keyframes dg-confetti-fall{',
      '0%{transform:translate3d(0,0,0) rotate(0deg) scale(.6);opacity:0}',
      '14%{opacity:.85}',
      '50%{transform:translate3d(calc(var(--sway,20px) * -1),46vh,0) rotate(calc(var(--r,260deg) * .5)) scale(1)}',
      '100%{transform:translate3d(var(--sway,20px),104vh,0) rotate(var(--r,260deg)) scale(1);opacity:0}}'
    ].join('');

    const wrap = document.createElement('div');
    wrap.id = 'dg-inpage-overlay';
    const frame = document.createElement('iframe');
    frame.title = 'Duplicate download confirmation';
    frame.src = chrome.runtime.getURL('confirm.html?id=' + encodeURIComponent(request.id));
    const confettiLayer = document.createElement('div');
    confettiLayer.id = 'dg-confetti-layer';
    wrap.appendChild(frame);
    wrap.appendChild(confettiLayer);

    let closing = false;
    let celebrated = false;

    function burst() {
      const colors = ['#b9c9ff', '#8aa1ff', '#6f8bff', '#3b5bfe', '#c7d5ff', '#9db4ff'];
      for (let i = 0; i < 22; i++) {
        const p = document.createElement('i');
        p.style.left = Math.random() * 100 + '%';
        p.style.background = colors[i % colors.length];
        p.style.setProperty('--w', (5 + Math.random() * 5).toFixed(1) + 'px');
        p.style.setProperty('--h', (7 + Math.random() * 6).toFixed(1) + 'px');
        p.style.setProperty('--sway', (12 + Math.random() * 34).toFixed(0) + 'px');
        p.style.setProperty('--r', (140 + Math.random() * 220).toFixed(0) + 'deg');
        p.style.setProperty('--dur', (2.2 + Math.random() * 1.2).toFixed(2) + 's');
        p.style.setProperty('--delay', (Math.random() * .3).toFixed(2) + 's');
        confettiLayer.appendChild(p);
        setTimeout(() => p.remove(), 4000);
      }
    }

    function remove() {
      if (closing) return;
      closing = true;
      wrap.classList.add('out');
      setTimeout(() => {
        window.removeEventListener('message', onFrameMessage);
        chrome.runtime.onMessage.removeListener(onRuntimeMessage);
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        if (style.parentNode) style.parentNode.removeChild(style);
        window.__dgOverlayActive = false;
      }, reduced ? 0 : 270);
    }

    // 取消（拦截成功）后先撒彩带，再淡出，和介绍页演示保持一致。
    function finish(approved) {
      if (celebrated) return;
      if (approved === false && !reduced) {
        celebrated = true;
        burst();
        setTimeout(remove, 900);
        return;
      }
      remove();
    }

    function onFrameMessage(event) {
      if (event.source === frame.contentWindow && event.data && event.data.type === 'dg-close') {
        finish(event.data.approved);
      }
    }

    function onRuntimeMessage(message) {
      if (message && message.type === 'dg-close') finish(message.approved);
    }

    window.addEventListener('message', onFrameMessage);
    chrome.runtime.onMessage.addListener(onRuntimeMessage);
    document.head.appendChild(style);
    (document.body || document.documentElement).appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add('in'));
  });
})();
