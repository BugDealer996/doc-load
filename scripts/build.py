#!/usr/bin/env python3
"""Build the two localized Chrome extension packages (zh-CN and en-US)."""
from pathlib import Path
import json
import shutil
import zipfile

ROOT = Path(__file__).resolve().parents[1]
EXT = ROOT / "extension"
OUT = ROOT / "downloads"
STAGE = ROOT / "build"

LOCALES = {
    "zh-CN": {
        "name": "重复下载提醒 · Duplicate Guard",
        "short": "重复下载提醒",
        "desc": "记录浏览器下载过的文件；再次下载相同文件时弹窗确认，取消即阻止，继续才保存。",
        "title": "重复下载提醒",
        "readme": (
            "重复下载提醒（中文版）\n\n"
            "安装方法：\n"
            "1. 解压本压缩包到一个固定文件夹；\n"
            "2. 打开 Chrome / Edge 浏览器，进入 扩展程序 页面（chrome://extensions）；\n"
            "3. 开启开发者模式，点击 加载已解压的扩展程序，选择解压后的文件夹。\n\n"
            "使用说明：\n"
            "- 每次下载都会被记录在浏览器本地；\n"
            "- 再次下载同名且大小相同的文件时，会弹窗询问是否继续；\n"
            "- 选择取消会中止本次下载，选择继续则恢复同一个下载任务并正常保存，不会重新请求链接或损坏文件；\n"
            "- 点击工具栏图标可查看记录、暂停检测或清空记录。\n\n"
            "源码：https://github.com/BugDealer996/doc-load\n"
        ),
    },
    "en-US": {
        "name": "Duplicate Download Guard",
        "short": "DupGuard",
        "desc": "Remembers files you download in the browser. When the same file is downloaded again, a popup asks whether to cancel or continue.",
        "title": "Duplicate Download Guard",
        "readme": (
            "Duplicate Download Guard (English version)\n\n"
            "Installation:\n"
            "1. Extract this zip into a permanent folder;\n"
            "2. Open Chrome / Edge and go to chrome://extensions;\n"
            "3. Enable Developer mode, click Load unpacked, and select the extracted folder.\n\n"
            "How it works:\n"
            "- Every download is recorded locally in your browser;\n"
            "- Downloading the same file name and size again opens a confirmation popup;\n"
            "- Cancel stops the download; Continue resumes the same task and saves it normally;\n"
            "- Click the toolbar icon to review records, pause checking, or clear history.\n\n"
            "Source: https://github.com/BugDealer996/doc-load\n"
        ),
    },
}

SHARED_FILES = [
    "background.js", "overlay.js",
    "confirm.html", "confirm.css", "confirm.js",
    "popup.html", "popup.css", "popup.js",
]


def main():
    if STAGE.exists():
        shutil.rmtree(STAGE)
    STAGE.mkdir(parents=True)
    OUT.mkdir(parents=True, exist_ok=True)

    template = json.loads((EXT / "manifest.template.json").read_text(encoding="utf-8"))
    built = []

    for locale, cfg in LOCALES.items():
        dest = STAGE / locale
        dest.mkdir(parents=True)
        for name in SHARED_FILES:
            shutil.copy2(EXT / name, dest / name)
        shutil.copy2(EXT / f"strings.{locale}.js", dest / "strings.js")
        shutil.copytree(EXT / "icons", dest / "icons")

        manifest = dict(template)
        manifest["name"] = cfg["name"]
        manifest["short_name"] = cfg["short"]
        manifest["description"] = cfg["desc"]
        manifest["action"]["default_title"] = cfg["title"]
        (dest / "manifest.json").write_text(
            json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        (dest / "README.txt").write_text(cfg["readme"], encoding="utf-8")

        archive = OUT / f"dupguard-{locale}.zip"
        with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for path in sorted(dest.rglob("*")):
                if path.is_file():
                    zf.write(path, path.relative_to(dest))
        built.append((archive, archive.stat().st_size))

    shutil.rmtree(STAGE)
    for archive, size in built:
        print(f"built {archive.name} ({size:,} bytes)")


if __name__ == "__main__":
    main()
