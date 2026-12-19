# K230Blockly Studio (01Studio CanMV K230 独立离线图形化编程软件)

面向中小学人工智能与创客教育的 01Studio CanMV K230 离线图形化编程软件，内置独立桌面引擎（不依赖 Edge/Chrome）、173+ 块中文圆润积木、40-Pin 可视化选针脚、10 个离线传感器驱动库、12 套教学例程与 **GitHub 双轨自动更新**。

## 🚀 仓库配置说明（XiaoZi-Shao）

软件已默认绑定仓库：`https://github.com/XiaoZi-Shao/K230Blockly-Studio`（分支 `main`）。

### 1. 首次上传到 GitHub
在 GitHub 上新建一个名为 **`K230Blockly-Studio`** 的公开仓库（Public，便于所有学生电脑免登录直接拉取更新），然后在本目录执行：
```bash
git init
git add .
git commit -m "Initial release v3.5.0"
git branch -M main
git remote add origin https://github.com/XiaoZi-Shao/K230Blockly-Studio.git
git push -u origin main
```

### 2. 日常发版：3 秒轻量热更新（推荐，适用于新增积木、修 Bug、加教程/例程/驱动）
只要你修改的是 `app/` 目录下的积木、界面、教程或驱动代码：
```bash
python scripts/gen_manifest.py 3.5.1 "新增某某传感器积木" "优化界面体验"
git add .
git commit -m "hot update v3.5.1"
git push
```
所有已经安装软件的电脑，点击顶栏 **「🔄 更新」** 即可在 3 秒内自动下载新代码并重载生效，无需重装 EXE！

### 3. 大版本发版：整包 EXE 自动覆盖升级（适用于修改 `electron/main.js` 或升级底层内核）
1. 修改 `electron/main.js` 中的 `ENGINE_VERSION` 与 `electron/package.json` 的 `version`（例如改为 `4.0.0`）；
2. 运行清单生成命令并提高最低内核要求：
   ```bash
   python scripts/gen_manifest.py 4.0.0 --min-engine 4.0.0 "升级底层桌面内核与串口引擎"
   ```
3. 提交代码并打标签推送，**GitHub Actions 会自动在云端编译好新版 Windows 64 位 Setup.exe 并挂到 Releases**：
   ```bash
   git add .
   git commit -m "release v4.0.0"
   git push
   git tag v4.0.0
   git push --tags
   ```
4. 老用户点击顶栏 **「🔄 更新」** 时，软件会自动识别 `minEngineVersion > 本地内核版本`，自动切换为 **「⬇️ 一键下载新版 EXE 并安装」**，完美兜底大版本覆盖！
