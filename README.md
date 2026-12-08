# DupGuard · 重复下载提醒

一款 Chrome / Edge（Manifest V3）浏览器扩展：自动记录浏览器中下载过的文件，当同名同大小的文件再次下载时弹出确认窗口。

- 选择**取消下载** → 中止本次下载，不会保存文件；
- 选择**继续下载** → 恢复同一个下载任务，沿用原始下载内容正常保存（不会重新请求链接，也不会损坏文件）；
- 记录只保存在浏览器本地扩展存储中，不上传任何数据，可随时一键清空。

同时提供一个中英双语的介绍网页，会根据系统语言自动切换，也可点击导航栏语言按钮手动切换。

## 目录结构

```
index.html / styles.css / app.js  介绍网页（GitHub Pages 站点）
extension/                        扩展源码（共享文件 + 两套语言字符串）
downloads/                        构建产物：dupguard-zh-CN.zip / dupguard-en-US.zip
scripts/build.py                  一键构建两个语言版本的 zip
```

## 安装扩展

1. 点击介绍页上的下载按钮（会根据系统语言自动选择对应 zip），或直接从 `downloads/` 取用，解压到一个固定文件夹；
2. 打开 `chrome://extensions`（Edge 为 `edge://extensions`）；
3. 开启「开发者模式」，点击「加载已解压的扩展程序」，选择解压后的文件夹。

## 重新构建

```bash
python3 scripts/build.py
```

构建脚本会把共享源码、对应语言的 `strings.*.js` 和本地化后的 `manifest.json` 打包到 `downloads/`。

## 判断规则

- 以文件名（去掉路径与浏览器自动添加的 `(1)` 类后缀）和文件大小比对；
- 两边大小都已知且相差超过 1 KB 时视为不同文件；
- 最多保留最近 200 条本地记录。

## 许可证

MIT
