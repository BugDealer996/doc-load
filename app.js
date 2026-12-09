(function () {
  document.documentElement.classList.add('js');

  const dict = {
    zh: {
      'nav.why': '功能', 'nav.live': '演示', 'nav.use': '下载', 'nav.faq': '问答', 'nav.github': 'GitHub',
      'hero.badge': '为每一次下载把关',
      'hero.title1': '下载之前，', 'hero.title2': '先问一句。',
      'hero.desc': '每次下载都会被悄悄记下来。再次下载同名同大小的文件时，插件会弹窗问你一句：取消就阻止这次下载，继续才真正保存，帮你省下重复的磁盘空间。',
      'hero.note': '自动记下每次下载 · 不上传 · 可随时清空', 'hero.logged': '已记入下载清单',
      'strip.t1': '下载即记录', 'strip.d1': '每一次都留在本地清单',
      'strip.t2': '重复即提醒', 'strip.d2': '同名同大小自动识别',
      'strip.t3': '决定权在你', 'strip.d3': '取消就阻止，继续才保存',
      'feature.log1': '安装包.exe', 'feature.log2': '设计稿.zip', 'feature.log3': '项目资料_v2.zip',
      'feature.logged': '已记录', 'feature.dupShort': '重复',
      'demo.manager': '下载管理器', 'demo.badgeDone': '已完成',
      'cta.primary': '下载插件', 'cta.source': '查看源码',
      'btn.downloading': '正在下载…', 'btn.done': '已开始下载',
      'cta.title': '让每一次下载都值得', 'cta.desc': '不需要账号，不需要配置。装好之后，每一次下载都会被好好记着。',
      'cta.note': '记录每次下载 · 不上传 · MIT 开源',
      'kicker.why': 'DOWNLOAD SMARTER', 'kicker.live': 'DOWNLOAD FLOW',
      'kicker.start': 'START DOWNLOADING', 'kicker.faq': 'DOWNLOAD FAQ',
      'mock.title': 'DupGuard · 下载确认', 'mock.tag': '检测到重复',
      'mock.heading': '这个文件已经下载过', 'mock.times': '已下载 3 次',
      'mock.file1': '项目资料_v2.zip', 'mock.file2': '来源：example.com', 'mock.last': '上次：12-08 14:32',
      'mock.question': '取消会中止本次下载，继续则沿用原下载正常保存文件。',
      'mock.cancel': '取消下载', 'mock.continue': '继续下载', 'mock.dup': '重复',
      'mock.foot': '记录仅保存在浏览器本地 · 不上传任何数据',
      'demo.hint': '试试点下面的按钮，看看会发生什么', 'demo.reset': '再试一次',
      'demo.cancelTitle': '已阻止本次下载', 'demo.cancelDesc': '文件不会被保存，磁盘空间留住了。',
      'demo.continueTitle': '已正常保存', 'demo.continueDesc': '沿用原下载任务，文件完整无损坏。',
      'why.title': '围绕下载设计，重复一眼就知道', 'why.desc': '不登录、不上传、不打扰。只在每次下载发生的那一刻，替你多问一句。',
      'why.f1t': '自动记录', 'why.f1d': '每一次浏览器下载都会写入本地清单，不用手动整理。',
      'why.f2t': '重复识别', 'why.f2d': '比对文件名与文件大小，自动忽略常见的「(1)」重复后缀。',
      'why.f3t': '弹窗确认', 'why.f3d': '命中重复立即弹窗，由你决定取消还是继续，决定权始终在你手里。',
      'why.f4t': '本地优先', 'why.f4d': '记录只留在浏览器本地，不经过任何服务器，随时可以一键清空。',
      'live.title': '一次下载，一次提醒', 'live.desc': '下面展示下载时真实会出现的样子。插件在后台运行，只在重复下载时跳出来问一句。',
      'live.c1t': '第一次下载 · 静默记录', 'live.c1d': '像平时一样下载文件，插件不打断你，只把这个文件记进本地清单。',
      'live.c2t': '再次下载 · 弹窗确认', 'live.c2d': '同名同大小的文件再次出现时，弹窗告诉你上次是什么时候下载的。',
      'live.recorded': '已记录到本地清单', 'live.note': '静态页面仅作展示；真实提醒由安装在浏览器中的扩展完成。',
      'start.title': '装好之后，下载照旧，重复多问一句', 'start.desc': '插件会按你的系统语言自动匹配版本，加载后像往常一样下载就好。',
      'start.s1t': '下载插件', 'start.s1d': '页面会自动识别你的系统语言并匹配对应版本，下载后解压到一个固定的文件夹。', 'start.s1tag': '自动匹配语言',
      'start.s2t': '加载到浏览器', 'start.s2d': '打开 chrome://extensions，开启开发者模式，选择「加载已解压的扩展程序」。', 'start.s2tag': 'Chrome / Edge',
      'start.s3t': '正常下载', 'start.s3d': '遇到重复文件时弹窗会问你一句：取消就阻止，继续才保存。', 'start.s3tag': '取消或继续',
      'dl.flag': 'AUTO', 'dl.sub': '根据系统语言自动匹配',
      'dl.title': '下载浏览器插件', 'dl.desc': '网页语言会自动匹配对应的插件版本，不需要自己选择。', 'dl.btn': '下载插件',
      'faq.title': '常见问题',
      'faq.q1': '下载记录保存在哪里？', 'faq.a1': '只保存在当前浏览器的扩展本地存储中，不会上传到任何服务器。',
      'faq.q2': '怎么判断是「同一个文件」？', 'faq.a2': '比对文件名和文件大小，并忽略浏览器自动添加的「(1)」一类后缀；大小明显不同则视为不同文件。',
      'faq.q3': '选择取消后，文件还会被保存吗？', 'faq.a3': '不会。插件会先暂停这次下载，只有你选择继续时才会恢复同一个下载任务并正常保存，不会重新请求链接，也不会损坏文件。',
      'faq.q4': '支持哪些浏览器？', 'faq.a4': '基于 Chrome Manifest V3 开发，支持 Chrome、Edge 等 Chromium 内核浏览器。',
      'faq.q5': '不想记录了怎么办？', 'faq.a5': '点击浏览器工具栏里的插件图标，可以暂停检测，或一键清空全部本地记录。',
      footer: 'DupGuard · MIT License · BugDealer996',
      title: 'DupGuard · 重复下载提醒',
      description: '浏览器扩展：自动记录下载过的文件，再次下载相同文件时弹窗确认，取消即阻止，继续才保存。'
    },
    en: {
      'nav.why': 'Features', 'nav.live': 'Demo', 'nav.use': 'Download', 'nav.faq': 'FAQ', 'nav.github': 'GitHub',
      'hero.badge': 'Guard every download',
      'hero.title1': 'Before you download again,', 'hero.title2': 'ask first.',
      'hero.desc': 'Every download is quietly recorded. When the same file name and size show up again, the extension asks: cancel stops this download, continue resumes the original one and saves it normally. Simple as that.',
      'hero.note': 'Every download logged · Never uploaded · Clear anytime', 'hero.logged': 'Saved to your download list',
      'strip.t1': 'Logged on download', 'strip.d1': 'Every download stays in a local list',
      'strip.t2': 'Flagged on repeat', 'strip.d2': 'Same name and size are matched automatically',
      'strip.t3': 'You stay in control', 'strip.d3': 'Cancel blocks it, continue saves it',
      'feature.log1': 'setup.exe', 'feature.log2': 'design-assets.zip', 'feature.log3': 'project_assets_v2.zip',
      'feature.logged': 'Logged', 'feature.dupShort': 'Duplicate',
      'demo.manager': 'Downloads', 'demo.badgeDone': 'Completed',
      'cta.primary': 'Download extension', 'cta.source': 'View source',
      'btn.downloading': 'Downloading…', 'btn.done': 'Started',
      'cta.title': 'Make every download count', 'cta.desc': 'No account, no setup. Once installed, every download is remembered.',
      'cta.note': 'Logs every download · No upload · MIT licensed',
      'kicker.why': 'DOWNLOAD SMARTER', 'kicker.live': 'DOWNLOAD FLOW',
      'kicker.start': 'START DOWNLOADING', 'kicker.faq': 'DOWNLOAD FAQ',
      'mock.title': 'DupGuard · Confirm download', 'mock.tag': 'Duplicate detected',
      'mock.heading': 'You already downloaded this file', 'mock.times': 'Downloaded 3 times',
      'mock.file1': 'project_assets_v2.zip', 'mock.file2': 'Source: example.com', 'mock.last': 'Last: 12-08 14:32',
      'mock.question': 'Cancel stops this download; Continue resumes it and saves the file normally.',
      'mock.cancel': 'Cancel download', 'mock.continue': 'Continue anyway', 'mock.dup': 'Duplicate',
      'mock.foot': 'Records stay in your browser only · nothing is uploaded',
      'demo.hint': 'Tap a button below and see what happens', 'demo.reset': 'Try again',
      'demo.cancelTitle': 'Download stopped', 'demo.cancelDesc': 'Nothing was saved — disk space stays yours.',
      'demo.continueTitle': 'Saved normally', 'demo.continueDesc': 'The original download was resumed, so the file is intact.',
      'why.title': 'Built around your downloads', 'why.desc': 'No sign-in, no upload, no interruption. One extra question at the exact moment each download happens.',
      'why.f1t': 'Auto record', 'why.f1d': 'Every browser download is written to a local list. No manual work needed.',
      'why.f2t': 'Smart matching', 'why.f2d': 'Compares file names and sizes, ignoring common "(1)" suffixes added by the browser.',
      'why.f3t': 'Ask first', 'why.f3d': 'A popup appears on a match. You decide whether to cancel or continue.',
      'why.f4t': 'Local by default', 'why.f4d': 'Records stay in your browser, never touch a server, and can be cleared in one click.',
      'live.title': 'One download, one prompt', 'live.desc': 'Here is what really happens during a download. The extension stays quiet until a duplicate shows up.',
      'live.c1t': 'First download · Quietly recorded', 'live.c1d': 'Download as usual. Nothing interrupts you; the file just gets added to the local list.',
      'live.c2t': 'Second download · Confirmation', 'live.c2d': 'When the same name and size appear again, the popup tells you when it was last downloaded.',
      'live.recorded': 'Saved to the local list', 'live.note': 'This static page is for preview only; real prompts come from the installed extension.',
      'start.title': 'Keep downloading, ask only on duplicates', 'start.desc': 'The extension matches your system language automatically. Load it and download like normal.',
      'start.s1t': 'Get the extension', 'start.s1d': 'The page detects your system language and downloads the matching version. Unzip it into a permanent folder.', 'start.s1tag': 'Auto-matched',
      'start.s2t': 'Load it in the browser', 'start.s2d': 'Open chrome://extensions, turn on Developer mode, then click Load unpacked.', 'start.s2tag': 'Chrome / Edge',
      'start.s3t': 'Download as usual', 'start.s3d': 'On a duplicate, a popup asks you: cancel blocks it, continue saves it.', 'start.s3tag': 'Cancel or continue',
      'dl.flag': 'AUTO', 'dl.sub': 'Matched to your system language',
      'dl.title': 'Download the extension', 'dl.desc': 'The extension version is matched to your page language automatically. No choosing needed.', 'dl.btn': 'Download extension',
      'faq.title': 'Common questions',
      'faq.q1': 'Where are download records stored?', 'faq.a1': 'Only in the current browser\'s local extension storage. Nothing is uploaded to any server.',
      'faq.q2': 'How do you define "the same file"?', 'faq.a2': 'We compare the file name and size, ignoring suffixes like "(1)" added by the browser. Clearly different sizes count as different files.',
      'faq.q3': 'If I cancel, is the file still saved?', 'faq.a3': 'No. The extension pauses the download first. Only Continue resumes the same task and saves it normally — no second request and no risk of a corrupted file.',
      'faq.q4': 'Which browsers are supported?', 'faq.a4': 'Built on Chrome Manifest V3, so it works in Chrome, Edge, and other Chromium-based browsers.',
      'faq.q5': 'What if I want to stop recording?', 'faq.a5': 'Click the toolbar icon to pause detection or clear all local records with one button.',
      footer: 'DupGuard · MIT License · BugDealer996',
      title: 'DupGuard · Duplicate Download Guard',
      description: 'A browser extension that remembers downloads and asks before saving the same file again. Cancel blocks it; continue saves it.'
    }
  };

  const systemLang = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
  let lang = systemLang.startsWith('zh') ? 'zh' : 'en';
  let demoOutcome = null;

  function paintOutcome() {
    const outcome = document.getElementById('demoOutcome');
    if (!outcome || !demoOutcome) return;
    const pack = dict[lang];
    document.getElementById('demoOutcomeTitle').textContent =
      pack[demoOutcome === 'cancel' ? 'demo.cancelTitle' : 'demo.continueTitle'];
    document.getElementById('demoOutcomeDesc').textContent =
      pack[demoOutcome === 'cancel' ? 'demo.cancelDesc' : 'demo.continueDesc'];
  }

  function apply(nextLang) {
    lang = nextLang;
    const pack = dict[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = pack.title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = pack.description;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      if (el.closest('.loading')) return;
      const value = pack[el.dataset.i18n];
      if (value !== undefined) el.textContent = value;
    });
    const zip = lang === 'zh' ? 'downloads/dupguard-zh-CN.zip' : 'downloads/dupguard-en-US.zip';
    ['primaryDownload', 'ctaPrimary', 'cardDownload'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.href = zip;
    });
    const toggle = document.getElementById('langToggle');
    if (toggle) {
      toggle.textContent = lang === 'zh' ? 'EN' : '中';
      toggle.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切换到中文');
    }
    paintOutcome();
  }

  document.getElementById('langToggle').addEventListener('click', () => {
    apply(lang === 'zh' ? 'en' : 'zh');
  });

  document.querySelectorAll('.faq-item').forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      document.querySelectorAll('.faq-item[open]').forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  const demoPrompt = document.getElementById('demoPrompt');
  if (demoPrompt) {
    const actions = document.getElementById('demoActions');
    const progress = document.getElementById('demoProgress');
    const outcome = document.getElementById('demoOutcome');
    const reset = document.getElementById('demoReset');
    const icon = document.getElementById('demoOutcomeIcon');

    function finish(kind) {
      demoOutcome = kind;
      actions.hidden = true;
      progress.hidden = true;
      progress.classList.remove('run');
      outcome.hidden = false;
      outcome.classList.toggle('stopped', kind === 'cancel');
      icon.textContent = kind === 'cancel' ? '×' : '✓';
      paintOutcome();
    }

    demoPrompt.querySelectorAll('[data-demo]').forEach((button) => {
      button.addEventListener('click', () => {
        if (button.dataset.demo === 'cancel') {
          finish('cancel');
          return;
        }
        actions.hidden = true;
        outcome.hidden = true;
        progress.hidden = false;
        progress.classList.remove('run');
        void progress.offsetWidth;
        progress.classList.add('run');
        window.setTimeout(() => {
          if (!progress.hidden) finish('continue');
        }, 950);
      });
    });

    reset.addEventListener('click', () => {
      demoOutcome = null;
      outcome.hidden = true;
      progress.hidden = true;
      progress.classList.remove('run');
      actions.hidden = false;
    });
  }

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

  const card = document.querySelector('.hero-card');
  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (card && finePointer && !reducedMotion) {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
      card.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
      card.classList.add('tilting');
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.classList.remove('tilting');
    });
  }

  ['primaryDownload', 'ctaPrimary'].forEach((id) => {
    const button = document.getElementById(id);
    if (!button || button.classList.contains('loading')) return;
    const label = button.querySelector('span');
    if (!label) return;
    button.addEventListener('click', () => {
      button.classList.remove('loading');
      void button.offsetWidth;
      button.classList.add('loading');
      label.textContent = dict[lang]['btn.downloading'];
      window.setTimeout(() => { label.textContent = dict[lang]['btn.done']; }, 900);
      window.setTimeout(() => {
        button.classList.remove('loading');
        label.textContent = dict[lang][label.dataset.i18n] || dict[lang]['cta.primary'];
      }, 1700);
    });
  });

  apply(lang);
})();
