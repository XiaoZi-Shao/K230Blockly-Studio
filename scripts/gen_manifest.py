#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
K230Blockly Studio 一键生成热更新清单工具 (供 XiaoZi-Shao 发版使用)
用法示例：
  1) 常规热更新（改了积木/教程/UI/驱动）：
     python scripts/gen_manifest.py 3.5.1 "新增某某传感器积木" "优化接线图"
  2) 大版本更新（改了 electron/main.js 或 Electron 内核）：
     python scripts/gen_manifest.py 4.0.0 --min-engine 4.0.0 "升级底层桌面内核"
"""
import os, sys, json, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP_DIR = os.path.join(ROOT, "app")
REPO = "XiaoZi-Shao/K230Blockly-Studio"

def collect_hot_files():
    result = []
    for root, dirs, files in os.walk(APP_DIR):
        # vendor/blockly 体积较大且极少变动，日常热更新聚焦于你的业务代码、样式、驱动和主页
        dirs[:] = [d for d in sorted(dirs) if d not in ("three", "vendor")]
        for fn in sorted(files):
            if fn.endswith((".pyc", ".DS_Store")):
                continue
            rel = os.path.relpath(os.path.join(root, fn), ROOT).replace("\\", "/")
            result.append(rel)
    for extra in ("vendor/pico/pico.js", "vendor/pico/facefinder.bin"):
        if os.path.exists(os.path.join(APP_DIR, extra)):
            result.append("app/" + extra)
    return result

def main():
    args = sys.argv[1:]
    version = "3.5.0"
    min_engine = "3.5.0"
    notes = []

    i = 0
    if args and not args[0].startswith("--"):
        version = args[0].lstrip("vV")
        i = 1
    while i < len(args):
        if args[i] == "--min-engine" and i + 1 < len(args):
            min_engine = args[i + 1].lstrip("vV")
            i += 2
        else:
            notes.append(args[i])
            i += 1
    if not notes:
        notes = [f"K230Blockly Studio v{version} 离线积木与体验优化"]

    # 同步更新 app/version.json
    ver_path = os.path.join(APP_DIR, "version.json")
    with open(ver_path, "w", encoding="utf-8") as f:
        json.dump({"appVersion": version, "engineVersion": min_engine, "repo": REPO}, f, ensure_ascii=False, indent=2)

    manifest = {
        "appVersion": version,
        "minEngineVersion": min_engine,
        "releaseDate": datetime.date.today().isoformat(),
        "notes": notes,
        "hotUpdateFiles": collect_hot_files(),
        "fullInstallerUrl": f"https://github.com/{REPO}/releases/download/v{version}/K230Blockly_Studio_v{version}_Win64_Setup.exe"
    }
    out_path = os.path.join(ROOT, "update_manifest.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(f"[OK] Generated update_manifest.json: v{version} (minEngine={min_engine}, {len(manifest['hotUpdateFiles'])} hot-update files)")
    print("Next step: git add . && git commit -m 'release v" + version + "' && git push")

if __name__ == "__main__":
    main()
