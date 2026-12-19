@echo off
chcp 65001 >nul
title 打包 K230Blockly Studio 独立桌面版 EXE（约 100MB）
cd /d "%~dp0"

echo ============================================================
echo   K230Blockly Studio 独立桌面版 (.exe, 约 95~115MB) 一键打包
echo ============================================================
echo 说明：该脚本会内置独立 Chromium + Electron 运行时，
echo 打包后生成安装版与绿色单文件 EXE，彻底不依赖系统浏览器！
echo.

where npm >nul 2>&1
if errorlevel 1 (
    echo [提示] 未检测到 Node.js / npm，请先安装 Node.js LTS (https://nodejs.org/) 后再双击本脚本。
    pause
    exit /b 1
)

echo [1/2] 正在安装 Electron 与 electron-builder（首次需联网下载约 100MB 内核）...
call npm install
if errorlevel 1 (
    echo [错误] 依赖安装失败，可尝试切换国内镜像：npm config set registry https://registry.npmmirror.com
    pause
    exit /b 1
)

echo [2/2] 正在打包 Windows 64位 独立安装版与绿色版 EXE...
call npm run build:win
if errorlevel 1 (
    echo [错误] 打包失败，请检查上方日志。
    pause
    exit /b 1
)

echo.
echo [完成] 打包成功！请到上一级目录 dist_exe\ 中获取独立安装包（约 100MB）。
pause
