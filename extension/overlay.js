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
      'background:rgba(30,45,90,.22)!important;-webkit-backdrop-filter:blur(10px) saturate(140%)!important;',
      'backdrop-filter:blur(10px) saturate(140%)!important;display:grid!important;place-items:center!important;',
      'padding:24px!important;font-family:inherit;opacity:0!important;transition:opacity .26s ease!important}',
      '#dg-inpage-overlay.in{opacity:1!important}',
      '#dg-inpage-overlay.out{opacity:0!important}',
      '#dg-inpage-overlay iframe{width:min(440px,100%)!important;height:min(640px,92vh)!important;',
      'border:0!important;border-radius:0!important;background:transparent!important;',
      'box-shadow:none!important}',
      '#dg-confetti-layer{position:absolute!important;inset:0!important;overflow:hidden!important;',
      'pointer-events:none!important;z-index:2147483648!important}',
      '#dg-confetti-layer i{position:absolute!important;top:-12px!important;width:8px!important;height:12px!important;',
      'border-radius:2px!important;animation:dg-confetti-fall 1.8s linear forwards!important}',
      '@keyframes dg-confetti-fall{to{transform:translateY(105vh) rotate(720deg);opacity:.2}}'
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
      const colors = ['#3b5bfe', '#8aa1ff', '#2f4ce0', '#22a06b', '#ffb020', '#ff5c7a'];
      for (let i = 0; i < 24; i++) {
        const p = document.createElement('i');
        p.style.left = Math.random() * 100 + '%';
        p.style.background = colors[i % colors.length];
        p.style.animationDuration = (1.4 + Math.random() * 1.2) + 's';
        p.style.animationDelay = (Math.random() * .25) + 's';
        confettiLayer.appendChild(p);
        setTimeout(() => p.remove(), 3000);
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
