(function () {
  if (window.__dgOverlayActive) return;
  window.__dgOverlayActive = true;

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
      'background:rgba(12,18,38,.48)!important;-webkit-backdrop-filter:blur(7px)!important;',
      'backdrop-filter:blur(7px)!important;display:grid!important;place-items:center!important;',
      'padding:24px!important;font-family:inherit}',
      '#dg-inpage-overlay iframe{width:min(440px,100%)!important;height:min(640px,92vh)!important;',
      'border:0!important;border-radius:22px!important;background:transparent!important;',
      'box-shadow:0 30px 90px rgba(0,0,0,.32)!important}'
    ].join('');

    const wrap = document.createElement('div');
    wrap.id = 'dg-inpage-overlay';
    const frame = document.createElement('iframe');
    frame.title = 'Duplicate download confirmation';
    frame.src = chrome.runtime.getURL('confirm.html?id=' + encodeURIComponent(request.id));
    wrap.appendChild(frame);

    function remove() {
      window.removeEventListener('message', onFrameMessage);
      chrome.runtime.onMessage.removeListener(onRuntimeMessage);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (style.parentNode) style.parentNode.removeChild(style);
      window.__dgOverlayActive = false;
    }

    function onFrameMessage(event) {
      if (event.source === frame.contentWindow && event.data && event.data.type === 'dg-close') remove();
    }

    function onRuntimeMessage(message) {
      if (message && message.type === 'dg-close') remove();
    }

    window.addEventListener('message', onFrameMessage);
    chrome.runtime.onMessage.addListener(onRuntimeMessage);
    document.head.appendChild(style);
    (document.body || document.documentElement).appendChild(wrap);
  });
})();
