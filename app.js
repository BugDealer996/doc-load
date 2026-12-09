(function () {
  document.documentElement.classList.add('js');

  const dict = {
    zh: {
      'nav.why': '功能', 'nav.use': '下载', 'nav.faq': '问答', 'nav.github': 'GitHub',
      'hero.badge': '为每一次下载把关',
      'hero.title1': '下载之前，', 'hero.title2': '先问一句。',
      'hero.desc': '每次下载都会被悄悄记下来。再次下载同名同大小的文件时，插件会弹窗问你一句：取消就阻止这次下载，继续才真正保存，帮你省下重复的磁盘空间。',
      'hero.note': '自动记下每次下载 · 不上传 · 可随时清空',
      'lab.title': 'DupGuard · 下载实验台', 'lab.tag': '亲手试试', 'lab.live': '实时演示',
      'track.1': '下载', 'track.2': '记录', 'track.3': '提醒',
      'lab.file': '项目资料_v2.zip', 'lab.size': '15.8 MB · 上次 12-08 14:32', 'lab.recorded': '已记录',
      'lab.hint': '点下面的按钮，亲手试试重复下载会发生什么', 'lab.start': '再下载一次', 'lab.again': '再来一次',
      'lab.yourTurn': '看明白了吗？轮到你亲手试试', 'lab.auto': '先看一遍它怎么工作…',
      'lab.statDownloads': '已下载', 'lab.statSaved': '已省下', 'lab.times': '次',
      'lab.downloading': '正在下载…',
      'lab.cancelTitle': '已阻止本次下载', 'lab.cancelDesc': '文件没被保存，15.8 MB 磁盘空间留住了。',
      'lab.continueTitle': '已正常保存', 'lab.continueDesc': '沿用原下载任务，文件完整无损坏。',
      'mock.heading': '这个文件已经下载过',
      'mock.question': '取消会中止本次下载，继续则沿用原下载正常保存文件。',
      'mock.cancel': '取消下载', 'mock.continue': '继续下载',
      'strip.t1': '下载即记录', 'strip.d1': '每一次都留在本地清单',
      'strip.t2': '重复即提醒', 'strip.d2': '同名同大小自动识别',
      'strip.t3': '决定权在你', 'strip.d3': '取消就阻止，继续才保存',
      'cta.primary': '下载插件', 'cta.source': '查看源码',
      'btn.downloading': '正在下载…', 'btn.done': '已开始下载',
      'cta.title': '让每一次下载都值得', 'cta.desc': '不需要账号，不需要配置。装好之后，每一次下载都会被好好记着。',
      'cta.note': '记录每次下载 · 不上传 · MIT 开源',
      'kicker.why': 'DOWNLOAD SMARTER', 'kicker.faq': 'DOWNLOAD FAQ',
      'faq.title': '常见问题',
      'faq.q1': '下载记录保存在哪里？', 'faq.a1': '只保存在当前浏览器的扩展本地存储中，不会上传到任何服务器。',
      'faq.q2': '怎么判断是「同一个文件」？', 'faq.a2': '比对文件名和文件大小，并忽略浏览器自动添加的「(1)」一类后缀；大小明显不同则视为不同文件。',
      'faq.q3': '选择取消后，文件还会被保存吗？', 'faq.a3': '不会。插件会先暂停这次下载，只有你选择继续时才会恢复同一个下载任务并正常保存，不会重新请求链接，也不会损坏文件。',
      'why.title': '围绕下载设计，重复一眼就知道',
      'egg.text': '被你找到了 · 下载愉快！',
      footer: 'DupGuard · MIT License · BugDealer996',
      title: 'DupGuard · 重复下载提醒',
      description: '浏览器扩展：自动记录下载过的文件，再次下载相同文件时弹窗确认，取消即阻止，继续才保存。'
    },
    en: {
      'nav.why': 'Features', 'nav.use': 'Download', 'nav.faq': 'FAQ', 'nav.github': 'GitHub',
      'hero.badge': 'Guard every download',
      'hero.title1': 'Before you download again,', 'hero.title2': 'ask first.',
      'hero.desc': 'Every download is quietly recorded. When the same file name and size show up again, the extension asks: cancel stops this download, continue resumes the original one and saves it normally. Simple as that.',
      'hero.note': 'Every download logged · Never uploaded · Clear anytime',
      'lab.title': 'DupGuard · Download Lab', 'lab.tag': 'Try it yourself', 'lab.live': 'Live demo',
      'track.1': 'Download', 'track.2': 'Record', 'track.3': 'Alert',
      'lab.file': 'project_assets_v2.zip', 'lab.size': '15.8 MB · last on 12-08 14:32', 'lab.recorded': 'Recorded',
      'lab.hint': 'Tap the button and see what happens on a repeat download', 'lab.start': 'Download again', 'lab.again': 'Try again',
      'lab.yourTurn': 'Got it? Now try it yourself', 'lab.auto': 'Watch how it works first…',
      'lab.statDownloads': 'Downloads', 'lab.statSaved': 'Saved', 'lab.times': '',
      'lab.downloading': 'Downloading…',
      'lab.cancelTitle': 'Download stopped', 'lab.cancelDesc': 'Nothing was saved — 15.8 MB of disk space stays yours.',
      'lab.continueTitle': 'Saved normally', 'lab.continueDesc': 'The original download was resumed, so the file is intact.',
      'mock.heading': 'You already downloaded this file',
      'mock.question': 'Cancel stops this download; Continue resumes it and saves the file normally.',
      'mock.cancel': 'Cancel download', 'mock.continue': 'Continue anyway',
      'strip.t1': 'Logged on download', 'strip.d1': 'Every download stays in a local list',
      'strip.t2': 'Flagged on repeat', 'strip.d2': 'Same name and size are matched automatically',
      'strip.t3': 'You stay in control', 'strip.d3': 'Cancel blocks it, continue saves it',
      'cta.primary': 'Download extension', 'cta.source': 'View source',
      'btn.downloading': 'Downloading…', 'btn.done': 'Started',
      'cta.title': 'Make every download count', 'cta.desc': 'No account, no setup. Once installed, every download is remembered.',
      'cta.note': 'Logs every download · No upload · MIT licensed',
      'kicker.why': 'DOWNLOAD SMARTER', 'kicker.faq': 'DOWNLOAD FAQ',
      'faq.title': 'Common questions',
      'faq.q1': 'Where are download records stored?', 'faq.a1': 'Only in the current browser\'s local extension storage. Nothing is uploaded to any server.',
      'faq.q2': 'How do you define "the same file"?', 'faq.a2': 'We compare the file name and size, ignoring suffixes like "(1)" added by the browser. Clearly different sizes count as different files.',
      'faq.q3': 'If I cancel, is the file still saved?', 'faq.a3': 'No. The extension pauses the download first. Only Continue resumes the same task and saves it normally — no second request and no risk of a corrupted file.',
      'why.title': 'Built around your downloads',
      'egg.text': 'You found it · happy downloading!',
      footer: 'DupGuard · MIT License · BugDealer996',
      title: 'DupGuard · Duplicate Download Guard',
      description: 'A browser extension that remembers downloads and asks before saving the same file again. Cancel blocks it; continue saves it.'
    }
  };

  const systemLang = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
  let lang = systemLang.startsWith('zh') ? 'zh' : 'en';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);

  let downloads = 0;
  let saved = 0;
  let busy = false;
  let resultKind = null;
  let runToken = 0;
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function paintResult() {
    const result = $('labResult');
    if (!result || !resultKind) return;
    const pack = dict[lang];
    $('labResultTitle').textContent = pack[resultKind === 'cancel' ? 'lab.cancelTitle' : 'lab.continueTitle'];
    $('labResultDesc').textContent = pack[resultKind === 'cancel' ? 'lab.cancelDesc' : 'lab.continueDesc'];
  }

  function apply(nextLang) {
    lang = nextLang;
    const pack = dict[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = pack.title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = pack.description;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const value = pack[el.dataset.i18n];
      if (value !== undefined) el.textContent = value;
    });
    const zip = lang === 'zh' ? 'downloads/dupguard-zh-CN.zip' : 'downloads/dupguard-en-US.zip';
    ['primaryDownload', 'ctaPrimary'].forEach((id) => {
      const el = $(id);
      if (el) el.href = zip;
    });
    const toggle = $('langToggle');
    if (toggle) {
      toggle.textContent = lang === 'zh' ? 'EN' : '中';
      toggle.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切换到中文');
    }
    $('statDownloads').textContent = downloads;
    $('statSaved').textContent = saved;
    paintResult();
  }

  $('langToggle').addEventListener('click', () => apply(lang === 'zh' ? 'en' : 'zh'));

  /* ---------- 下载实验台：核心交互 ---------- */
  const startBtn = $('labStart');
  const progress = $('labProgress');
  const labFile = $('labFile');
  const hint = $('labHint');
  const confirm = $('labConfirm');
  const result = $('labResult');
  const icon = $('labResultIcon');

  function flash(el) {
    el.classList.remove('flash');
    void el.offsetWidth;
    el.classList.add('flash');
  }

  // 数字滚动：从旧值平滑滚到新值，比直接跳数字更有惊喜感
  function rollNumber(el, from, to, decimals) {
    if (reduced) { el.textContent = decimals ? to.toFixed(decimals) : to; return; }
    const start = performance.now();
    const dur = 650;
    function frame(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = from + (to - from) * eased;
      el.textContent = decimals ? v.toFixed(decimals) : Math.round(v);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function showConfirm() {
    confirm.hidden = false;
    requestAnimationFrame(() => confirm.classList.add('show'));
  }

  function hideConfirm() {
    confirm.classList.remove('show');
    setTimeout(() => { confirm.hidden = true; }, 200);
  }

  // 过程轨道：严格线性推进——1 结束才走到 2，2 结束才走到 3
  const trackNodes = document.querySelectorAll('.track-node');
  const trackLines = document.querySelectorAll('.track-line');
  function activateNode(n) {
    trackNodes.forEach((node, i) => {
      const stage = i + 1;
      node.classList.toggle('done', stage < n);
      node.classList.toggle('active', stage === n);
    });
  }
  function fillLine(index) {
    if (trackLines[index]) trackLines[index].classList.add('on');
  }
  function resetTrack() {
    trackNodes.forEach((node) => node.classList.remove('done', 'active'));
    trackLines.forEach((line) => line.classList.remove('on'));
  }

  function finish(kind) {
    resultKind = kind;
    busy = false;
    progress.classList.remove('show', 'run');
    labFile.classList.remove('bump');
    void labFile.offsetWidth;
    labFile.classList.add('bump');
    hint.hidden = true;
    startBtn.hidden = true;
    result.hidden = false;
    result.classList.toggle('stopped', kind === 'cancel');
    icon.textContent = kind === 'cancel' ? '×' : '✓';
    const prevDownloads = downloads;
    const prevSaved = saved;
    downloads += 1;
    rollNumber($('statDownloads'), prevDownloads, downloads, 0);
    flash($('statDownloads'));
    if (kind === 'cancel') {
      saved += 15.8;
      rollNumber($('statSaved'), prevSaved, saved, 1);
      flash($('statSaved'));
      if (!reduced) burstConfetti();
    }
    paintResult();
  }

  async function beginDownload() {
    if (busy) return false;
    const token = ++runToken;
    busy = true;
    result.hidden = true;
    hint.hidden = true;
    startBtn.hidden = true;
    progress.hidden = false;
    resetTrack();
    activateNode(1);
    requestAnimationFrame(() => {
      progress.classList.add('show');
      progress.classList.remove('run');
      void progress.offsetWidth;
      progress.classList.add('run');
    });

    // 1：下载进度条走完
    await sleep(reduced ? 10 : 940);
    if (token !== runToken) return false;
    progress.classList.remove('show');

    // 1 → 2：第一条线完整走完后，节点 2 才亮起
    fillLine(0);
    await sleep(reduced ? 10 : 520);
    if (token !== runToken) return false;
    activateNode(2);

    // 2 → 3：短暂停留后第二条线才起步，走完才到提醒
    await sleep(reduced ? 10 : 220);
    if (token !== runToken) return false;
    fillLine(1);
    await sleep(reduced ? 10 : 520);
    if (token !== runToken) return false;
    activateNode(3);
    showConfirm();
    return true;
  }

  // 回退：从右往左线性倒退——3 熄灭 → 第二条线退回 → 2 熄灭 → 第一条线退回 → 1 熄灭
  async function reverseTrack(token) {
    if (trackNodes[2]) trackNodes[2].classList.remove('active', 'done');
    if (trackLines[1]) trackLines[1].classList.remove('on');
    await sleep(reduced ? 10 : 520);
    if (token !== runToken) return;
    if (trackNodes[1]) trackNodes[1].classList.remove('done', 'active');
    if (trackLines[0]) trackLines[0].classList.remove('on');
    await sleep(reduced ? 10 : 520);
    if (token !== runToken) return;
    if (trackNodes[0]) trackNodes[0].classList.remove('done', 'active');
  }

  function resetLab(customHint) {
    const token = ++runToken;
    hideConfirm();
    resultKind = null;
    result.hidden = true;
    progress.hidden = false;
    progress.classList.remove('show', 'run');
    hint.hidden = false;
    if (customHint) hint.textContent = customHint;
    else hint.textContent = dict[lang]['lab.hint'];
    labFile.classList.remove('bump');
    startBtn.hidden = false;
    busy = false;
    reverseTrack(token);
  }

  startBtn.addEventListener('click', () => beginDownload());

  $('confirmCancel').addEventListener('click', () => {
    hideConfirm();
    setTimeout(() => finish('cancel'), reduced ? 0 : 180);
  });

  $('confirmContinue').addEventListener('click', () => {
    hideConfirm();
    setTimeout(() => finish('continue'), reduced ? 0 : 180);
  });

  $('labAgain').addEventListener('click', () => resetLab());

  /* ---------- 开场自动演示：一打开就看到完整故事 ---------- */
  if (!reduced) {
    window.setTimeout(async () => {
      if (busy) return;
      hint.textContent = dict[lang]['lab.auto'];
      const started = await beginDownload();
      if (!started) return;
      const token = runToken;
      // 弹出确认后短暂停留，替用户选「取消」，展示省下空间的惊喜
      await sleep(1900);
      if (token !== runToken || confirm.hidden) return;
      hideConfirm();
      await sleep(180);
      finish('cancel');
      // 展示结果后自动复位，把主动权交还用户
      await sleep(2400);
      if (token === runToken) resetLab(dict[lang]['lab.yourTurn']);
    }, 900);
  }

  /* ---------- 阅读进度条 ---------- */
  const progressBar = $('readingProgress');
  function updateProgress() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (h.scrollTop || document.body.scrollTop) / max * 100 : 0;
    progressBar.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------- 三步标题逐行入场 ---------- */
  const titleLines = document.querySelectorAll('.type-line');
  titleLines.forEach((el, i) => el.classList.add('d' + (i + 1)));

  /* ---------- FAQ 手风琴 ---------- */
  document.querySelectorAll('.faq-item').forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      document.querySelectorAll('.faq-item[open]').forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- 入场观察 ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { threshold: .1 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* ---------- 磁吸按钮 ---------- */
  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  if (finePointer && !reduced) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.transform = 'translate(' + (dx * 6).toFixed(1) + 'px,' + (dy * 5).toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- 按钮点击涟漪 ---------- */
  document.querySelectorAll('.btn, .lab-start').forEach((el) => {
    el.addEventListener('click', (e) => {
      const r = el.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const span = document.createElement('span');
      span.className = 'ripple';
      span.style.width = span.style.height = size + 'px';
      span.style.left = (e.clientX - r.left - size / 2) + 'px';
      span.style.top = (e.clientY - r.top - size / 2) + 'px';
      el.appendChild(span);
      setTimeout(() => span.remove(), 620);
    });
  });

  /* ---------- 下载按钮反馈 ---------- */
  ['primaryDownload', 'ctaPrimary'].forEach((id) => {
    const button = $(id);
    if (!button) return;
    const label = button.querySelector('span');
    if (!label) return;
    button.addEventListener('click', () => {
      label.textContent = dict[lang]['btn.downloading'];
      setTimeout(() => { label.textContent = dict[lang]['btn.done']; }, 800);
      setTimeout(() => { label.textContent = dict[lang]['cta.primary']; }, 1600);
    });
  });

  /* ---------- 实验台鼠标跟随倾斜 ---------- */
  const lab = $('lab');
  if (lab && finePointer && !reduced) {
    lab.addEventListener('pointermove', (e) => {
      const r = lab.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      lab.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
      lab.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
      lab.classList.add('tilting');
    });
    lab.addEventListener('pointerleave', () => {
      lab.style.setProperty('--rx', '0deg');
      lab.style.setProperty('--ry', '0deg');
      lab.classList.remove('tilting');
    });
  }

  /* ---------- 彩蛋：连点 logo 5 次 ---------- */
  const brand = $('brand');
  const toast = $('eggToast');
  let clicks = 0;
  let clickTimer = null;
  brand.addEventListener('click', (e) => {
    e.preventDefault();
    clicks += 1;
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => { clicks = 0; }, 1200);
    if (clicks >= 5) {
      clicks = 0;
      brand.classList.remove('pop');
      void brand.offsetWidth;
      brand.classList.add('pop');
      toast.textContent = dict[lang]['egg.text'];
      toast.hidden = false;
      requestAnimationFrame(() => toast.classList.add('show'));
      if (!reduced) burstConfetti(28);
      setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => { toast.hidden = true; }, 300);
      }, 2200);
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    }
  });

  const PETAL_COLORS = ['#b9c9ff', '#8aa1ff', '#6f8bff', '#3b5bfe', '#c7d5ff', '#9db4ff'];

  function burstConfetti(count) {
    const layer = $('confettiLayer');
    const n = count || 16;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.className = 'confetti';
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

  apply(lang);
})();
