(function () {
  const dict = {
    zh: {
      'nav.why': '功能', 'nav.live': '演示', 'nav.use': '下载', 'nav.faq': '问答', 'nav.github': 'GitHub',
      'hero.badge': '浏览器扩展 · 本地记录',
      'hero.title1': '同一份文件，', 'hero.title2': '别再下一次。',
      'hero.desc': '浏览器里下载过的文件都会被悄悄记下来。再次下载相同的文件时，插件会弹窗问你一句：取消就阻止下载，继续才真正保存，帮你省下重复的磁盘空间。',
      'hero.note': '本地存储 · 不上传 · 可随时清空',
      'cta.primary': '下载中文版', 'cta.source': '查看源码', 'cta.en': 'Download English',
      'cta.title': '免费、开源、即刻可用', 'cta.desc': '不需要账号，不需要配置。选一个版本，装好就开始。',
      'cta.note': '本地记录 · 无需登录 · MIT 开源',
      'mock.title': 'DupGuard · 下载确认', 'mock.tag': '检测到重复',
      'mock.heading': '这个文件已经下载过', 'mock.times': '已下载 3 次',
      'mock.file1': '项目资料_v2.zip', 'mock.file2': '来源：example.com', 'mock.last': '上次：12-08 14:32',
      'mock.question': '取消将直接阻止本次下载，继续则会重新保存一份。',
      'mock.cancel': '取消下载', 'mock.continue': '继续下载', 'mock.dup': '重复',
      'mock.foot': '记录仅保存在浏览器本地 · 不上传任何数据',
      'why.title': '设计到位，重复一眼就知道', 'why.desc': '不登录、不上传、不打扰。只在下载发生的那一刻，替你多问一句。',
      'why.f1t': '自动记录', 'why.f1d': '每一次浏览器下载都会写入本地清单，不用手动整理。',
      'why.f2t': '重复识别', 'why.f2d': '比对文件名与文件大小，自动忽略常见的「(1)」重复后缀。',
      'why.f3t': '弹窗确认', 'why.f3d': '命中重复立即弹窗，由你决定取消还是继续，决定权始终在你手里。',
      'why.f4t': '本地优先', 'why.f4d': '记录只留在浏览器本地，不经过任何服务器，随时可以一键清空。',
      'live.title': '看看它怎么拦住重复下载', 'live.desc': '下面展示真实使用时的样子。插件在后台运行，只在必要时跳出来问一句。',
      'live.c1t': '第一次下载 · 静默记录', 'live.c1d': '像平时一样下载文件，插件不打断你，只把这个文件记进本地清单。',
      'live.c2t': '再次下载 · 弹窗确认', 'live.c2d': '同名同大小的文件再次出现时，弹窗告诉你上次是什么时候下载的。',
      'live.recorded': '已记录到本地清单', 'live.note': '静态页面仅作展示；真实提醒由安装在浏览器中的扩展完成。',
      'start.title': '装好之后，自动盯住重复文件', 'start.desc': '选一个语言版本，加载到浏览器，然后像往常一样下载就好。',
      'start.s1t': '下载插件', 'start.s1d': '选择与你系统语言一致的版本，解压到一个固定的文件夹。', 'start.s1tag': '中文版 / English',
      'start.s2t': '加载到浏览器', 'start.s2d': '打开 chrome://extensions，开启开发者模式，选择「加载已解压的扩展程序」。', 'start.s2tag': 'Chrome / Edge',
      'start.s3t': '正常下载', 'start.s3d': '遇到重复文件时弹窗会问你一句：取消就阻止，继续才保存。', 'start.s3tag': '取消或继续',
      'dl.zhSub': '适合中文系统', 'dl.zhTitle': '中文版插件', 'dl.zhDesc': '界面与弹窗均为简体中文，安装后即可使用。', 'dl.zhBtn': '下载中文版',
      'dl.enSub': 'For English systems', 'dl.enTitle': 'English extension', 'dl.enDesc': 'All labels and prompts are in English, ready to use.', 'dl.enBtn': 'Download English',
      'faq.title': '常见问题',
      'faq.q1': '下载记录保存在哪里？', 'faq.a1': '只保存在当前浏览器的扩展本地存储中，不会上传到任何服务器。',
      'faq.q2': '怎么判断是「同一个文件」？', 'faq.a2': '比对文件名和文件大小，并忽略浏览器自动添加的「(1)」一类后缀；大小明显不同则视为不同文件。',
      'faq.q3': '选择取消后，文件还会被保存吗？', 'faq.a3': '不会。插件会在下载真正开始前取消该任务；选择继续才会重新下载一份。',
      'faq.q4': '支持哪些浏览器？', 'faq.a4': '基于 Chrome Manifest V3 开发，支持 Chrome、Edge 等 Chromium 内核浏览器。',
      'faq.q5': '不想记录了怎么办？', 'faq.a5': '点击浏览器工具栏里的插件图标，可以暂停检测，或一键清空全部本地记录。',
      footer: 'DupGuard · MIT License · BugDealer996',
      title: 'DupGuard · 重复下载提醒',
      description: '浏览器扩展：自动记录下载过的文件，再次下载相同文件时弹窗确认，取消即阻止，继续才保存。'
    },
    en: {
      'nav.why': 'Features', 'nav.live': 'Demo', 'nav.use': 'Download', 'nav.faq': 'FAQ', 'nav.github': 'GitHub',
      'hero.badge': 'Browser extension · Local records',
      'hero.title1': 'Same file again?', 'hero.title2': 'Ask before saving.',
      'hero.desc': 'Every file you download in the browser is quietly recorded. When the same file is downloaded again, the extension asks: cancel blocks the download, continue saves another copy. Simple as that.',
      'hero.note': 'Stored locally · Never uploaded · Clear anytime',
      'cta.primary': 'Download English', 'cta.source': 'View source', 'cta.en': 'Download English',
      'cta.title': 'Free, open source, ready to use', 'cta.desc': 'No account, no setup. Pick a version, install it, and you are done.',
      'cta.note': 'Local records · No sign-in · MIT licensed',
      'mock.title': 'DupGuard · Confirm download', 'mock.tag': 'Duplicate detected',
      'mock.heading': 'You already downloaded this file', 'mock.times': 'Downloaded 3 times',
      'mock.file1': 'project_assets_v2.zip', 'mock.file2': 'Source: example.com', 'mock.last': 'Last: 12-08 14:32',
      'mock.question': 'Cancel blocks this download; Continue saves another copy.',
      'mock.cancel': 'Cancel download', 'mock.continue': 'Continue anyway', 'mock.dup': 'Duplicate',
      'mock.foot': 'Records stay in your browser only · nothing is uploaded',
      'why.title': 'Built to make duplicates obvious', 'why.desc': 'No sign-in, no upload, no interruption. Just one extra question at the exact moment a download happens.',
      'why.f1t': 'Auto record', 'why.f1d': 'Every browser download is written to a local list. No manual work needed.',
      'why.f2t': 'Smart matching', 'why.f2d': 'Compares file names and sizes, ignoring common "(1)" suffixes added by the browser.',
      'why.f3t': 'Ask first', 'why.f3d': 'A popup appears on a match. You decide whether to cancel or continue.',
      'why.f4t': 'Local by default', 'why.f4d': 'Records stay in your browser, never touch a server, and can be cleared in one click.',
      'live.title': 'See how it stops a duplicate', 'live.desc': 'Here is what it looks like in real use. The extension stays quiet and only shows up when needed.',
      'live.c1t': 'First download · Quietly recorded', 'live.c1d': 'Download as usual. Nothing interrupts you; the file just gets added to the local list.',
      'live.c2t': 'Second download · Confirmation', 'live.c2d': 'When the same name and size appear again, the popup tells you when it was last downloaded.',
      'live.recorded': 'Saved to the local list', 'live.note': 'This static page is for preview only; real prompts come from the installed extension.',
      'start.title': 'Install once, then stay covered', 'start.desc': 'Pick a language version, load it into your browser, and download like normal.',
      'start.s1t': 'Get the extension', 'start.s1d': 'Choose the version that matches your system language and unzip it into a permanent folder.', 'start.s1tag': 'Chinese / English',
      'start.s2t': 'Load it in the browser', 'start.s2d': 'Open chrome://extensions, turn on Developer mode, then click Load unpacked.', 'start.s2tag': 'Chrome / Edge',
      'start.s3t': 'Download as usual', 'start.s3d': 'On a duplicate, a popup asks you: cancel blocks it, continue saves it.', 'start.s3tag': 'Cancel or continue',
      'dl.zhSub': 'For Chinese systems', 'dl.zhTitle': 'Chinese extension', 'dl.zhDesc': 'All labels and prompts are in Simplified Chinese, ready to use.', 'dl.zhBtn': '下载中文版',
      'dl.enSub': 'For English systems', 'dl.enTitle': 'English extension', 'dl.enDesc': 'All labels and prompts are in English, ready to use.', 'dl.enBtn': 'Download English',
      'faq.title': 'Common questions',
      'faq.q1': 'Where are download records stored?', 'faq.a1': 'Only in the current browser\'s local extension storage. Nothing is uploaded to any server.',
      'faq.q2': 'How do you define "the same file"?', 'faq.a2': 'We compare the file name and size, ignoring suffixes like "(1)" added by the browser. Clearly different sizes count as different files.',
      'faq.q3': 'If I cancel, is the file still saved?', 'faq.a3': 'No. The extension cancels the task before the download really starts. Only Continue saves another copy.',
      'faq.q4': 'Which browsers are supported?', 'faq.a4': 'Built on Chrome Manifest V3, so it works in Chrome, Edge, and other Chromium-based browsers.',
      'faq.q5': 'What if I want to stop recording?', 'faq.a5': 'Click the toolbar icon to pause detection or clear all local records with one button.',
      footer: 'DupGuard · MIT License · BugDealer996',
      title: 'DupGuard · Duplicate Download Guard',
      description: 'A browser extension that remembers downloads and asks before saving the same file again. Cancel blocks it; continue saves it.'
    }
  };

  const STORAGE_KEY = 'dupguard-lang';
  const stored = (() => { try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; } })();
  const systemLang = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
  let lang = stored === 'zh' || stored === 'en' ? stored : (systemLang.startsWith('zh') ? 'zh' : 'en');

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
      const el = document.getElementById(id);
      if (el) el.href = zip;
    });
    const toggle = document.getElementById('langToggle');
    if (toggle) {
      toggle.textContent = lang === 'zh' ? 'EN' : '中';
      toggle.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切换到中文');
    }
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }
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

  apply(lang);
})();
