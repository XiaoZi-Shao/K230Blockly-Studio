# K230Blockly Studio

面向 **01Studio CanMV K230** 开发板的图形化与 MicroPython 双模式桌面编程 IDE。

> **Powered by Shawn & Neom**

## 主要特性

- **双模式编程**：支持 **图形化积木** 与 **MicroPython 代码** 一键切换，既适合入门教学，也支持直接编写和调试 Python 脚本。
- **完整硬件生态**：内置 18 大积木分类（共 200 个常用积木），覆盖 GPIO / PWM / ADC / I2C / UART、温湿度与环境传感器、OLED / RGB / 语音播报、电机与舵机、Wi-Fi / MQTT / HTTP 物联网、AI 视觉以及 SD 卡文件系统。
- **交互式主板与 40-Pin 引脚图**：实时查看 CanMV K230 物理排针定义、悬停定位引脚功能，支持串口直连临时运行、下载 `/sdcard/main.py` 开机自启及板载文件管理。
- **12 套分级教学案例**：涵盖点灯、红绿灯、超声波垃圾桶、红外夜灯、OLED 气象站、语音门铃、避障小车、MQTT 物联网、二维码/颜色识别及智慧农业综合案例。
- **内嵌一键在线更新**：点击软件顶部「更新」自动刷新云端清单并支持常规秒级热更新与大版本安装包升级。

## 安装与使用

1. 前往本仓库 [Releases](https://github.com/XiaoZi-Shao/K230Blockly-Studio/releases) 下载最新版 `K230Blockly_Studio_v3.8_Win64_Setup.exe`。
2. 双击安装后启动桌面快捷方式，通过 Type-C 数据线连接 CanMV K230 即可开始编程。

## 目录结构

```text
├── app/                  # 前端核心（Blockly 积木定义、MicroPython 代码生成、代码编辑器、UI）
├── electron/             # Windows 桌面端外壳与内嵌自动更新服务
├── scripts/              # 发版清单生成工具 (gen_manifest.py)
├── 离线教学案例库/       # 12 套 .k230 教学工程文件
├── .github/workflows/    # GitHub Actions 自动打包工作流
└── update_manifest.json  # 在线热更新版本清单
```

## 维护与发布新版本

```bash
# 常规更新（修改 app/ 内积木、界面、驱动或例程）
python scripts/gen_manifest.py 3.8.1 "更新说明"
git add . && git commit -m "v3.8.1" && git push
```

---

*Powered by Shawn & Neom*
