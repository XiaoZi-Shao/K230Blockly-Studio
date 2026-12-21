/**
 * K230Blockly Studio v4.3.0 — 实时视觉与 AI 算法画面弹窗引擎
 * 支持两种模式：
 *   1) USB 串口离线图传（拦截 @@K230_CAM_START@@...@@K230_CAM_END@@ JPEG 帧 + @@K230_AI_BOX@@...@@ 算法框）
 *   2) WiFi 局域网 MJPEG 高帧率视频流（http://K230_IP:8080）
 * 特性：可拖拽独立浮窗、90°旋转、一键存 PNG 截图、点击画面取 RGB/LAB 阈值、FPS 监控、离线算法演示模式
 */
window.K230CameraViewer = (function () {
  'use strict';

  let winEl = null;
  let canvas = null;
  let ctx = null;
  let mjpegImg = null;
  let fpsEl = null;
  let resEl = null;
  let statusEl = null;
  let colorReadoutEl = null;
  let streamToggle = null;
  let wifiInput = null;
  let wifiBar = null;

  let isOpen = false;
  let mode = 'usb'; // 'usb' | 'wifi'
  let rotation = 0; // 0, 90, 180, 270
  let streamEnabled = true;
  let lastImg = null;
  let aiBoxes = [];
  let frameCount = 0;
  let fpsWindowStart = performance.now();
  let currentFps = 0;

  let demoRunning = false;
  let demoRaf = null;
  let demoT = 0;

  function init() {
    winEl = document.getElementById('cameraViewerWin');
    canvas = document.getElementById('camViewerCanvas');
    ctx = canvas ? canvas.getContext('2d') : null;
    mjpegImg = document.getElementById('camMjpegImg');
    fpsEl = document.getElementById('camFpsBadge');
    resEl = document.getElementById('camResBadge');
    statusEl = document.getElementById('camStatusText');
    colorReadoutEl = document.getElementById('camColorReadout');
    streamToggle = document.getElementById('camAutoStreamToggle');
    wifiInput = document.getElementById('camWifiUrl');
    wifiBar = document.getElementById('camWifiBar');

    if (!winEl || !canvas) return;

    const btnOpen = document.getElementById('btnCameraPreview');
    const btnClose = document.getElementById('btnCloseCamViewer');
    const btnRotate = document.getElementById('btnCamRotate');
    const btnSnap = document.getElementById('btnCamSnapshot');
    const btnDemo = document.getElementById('btnCamDemo');
    const btnModeUsb = document.getElementById('btnCamModeUsb');
    const btnModeWifi = document.getElementById('btnCamModeWifi');
    const btnWifiConnect = document.getElementById('btnCamWifiConnect');
    const header = document.getElementById('camViewerHeader');

    if (btnOpen) btnOpen.addEventListener('click', () => (isOpen ? close() : open()));
    if (btnClose) btnClose.addEventListener('click', close);
    if (btnRotate) {
      btnRotate.addEventListener('click', () => {
        rotation = (rotation + 90) % 360;
        redraw();
      });
    }
    if (btnSnap) {
      btnSnap.addEventListener('click', () => {
        try {
          const a = document.createElement('a');
          a.href = canvas.toDataURL('image/png');
          a.download = `k230_frame_${Date.now()}.png`;
          a.click();
          if (typeof window.showToast === 'function') window.showToast('已保存当前画面截图 (.png)');
        } catch (_) {}
      });
    }
    if (btnDemo) {
      btnDemo.addEventListener('click', () => {
        if (demoRunning) stopDemo();
        else startDemo();
      });
    }
    if (streamToggle) {
      streamEnabled = !!streamToggle.checked;
      streamToggle.addEventListener('change', () => {
        streamEnabled = !!streamToggle.checked;
        if (typeof window.showToast === 'function') {
          window.showToast(streamEnabled ? '已开启：点击「运行」将自动回传摄像头与 AI 画面' : '已关闭自动回传（生成纯净代码）');
        }
      });
    }
    if (btnModeUsb) btnModeUsb.addEventListener('click', () => setMode('usb'));
    if (btnModeWifi) btnModeWifi.addEventListener('click', () => setMode('wifi'));
    if (btnWifiConnect) {
      btnWifiConnect.addEventListener('click', () => {
        const url = (wifiInput ? wifiInput.value : '').trim();
        if (!url) return;
        stopDemo();
        if (mjpegImg) {
          mjpegImg.src = url;
          mjpegImg.hidden = false;
        }
        canvas.hidden = true;
        setStatus('正在拉取 WiFi MJPEG 视频流...');
      });
    }
    if (mjpegImg) {
      mjpegImg.addEventListener('load', () => setStatus('WiFi 视频流已连接'));
      mjpegImg.addEventListener('error', () => { if (mode === 'wifi' && mjpegImg.getAttribute('src')) setStatus('WiFi 视频流连接失败，请检查 K230 IP 地址'); });
    }

    // 点击画面拾取 RGB / 近似 LAB 颜色（方便学生调色块追踪阈值）
    canvas.addEventListener('click', (e) => {
      if (!ctx || !colorReadoutEl) return;
      const rect = canvas.getBoundingClientRect();
      const x = Math.max(0, Math.min(canvas.width - 1, Math.floor((e.clientX - rect.left) * (canvas.width / rect.width))));
      const y = Math.max(0, Math.min(canvas.height - 1, Math.floor((e.clientY - rect.top) * (canvas.height / rect.height))));
      const px = ctx.getImageData(x, y, 1, 1).data;
      const [r, g, b] = [px[0], px[1], px[2]];
      const lab = rgbToLab(r, g, b);
      colorReadoutEl.textContent = `取色 (${x},${y}) · RGB(${r}, ${g}, ${b}) · LAB(${lab[0]}, ${lab[1]}, ${lab[2]})`;
    });

    // 浮窗标题栏拖拽移动
    if (header) {
      let dragging = false, ox = 0, oy = 0;
      header.addEventListener('mousedown', (e) => {
        if (e.target.closest('button')) return;
        dragging = true;
        const r = winEl.getBoundingClientRect();
        ox = e.clientX - r.left;
        oy = e.clientY - r.top;
        winEl.style.right = 'auto';
        winEl.style.bottom = 'auto';
        winEl.style.left = r.left + 'px';
        winEl.style.top = r.top + 'px';
      });
      window.addEventListener('mousemove', (e) => {
        if (!dragging) return;
        const nx = Math.max(8, Math.min(window.innerWidth - 180, e.clientX - ox));
        const ny = Math.max(54, Math.min(window.innerHeight - 60, e.clientY - oy));
        winEl.style.left = nx + 'px';
        winEl.style.top = ny + 'px';
      });
      window.addEventListener('mouseup', () => { dragging = false; });
    }

    drawIdleScreen();
  }

  function setMode(next) {
    mode = next === 'wifi' ? 'wifi' : 'usb';
    document.getElementById('btnCamModeUsb')?.classList.toggle('active', mode === 'usb');
    document.getElementById('btnCamModeWifi')?.classList.toggle('active', mode === 'wifi');
    if (wifiBar) wifiBar.hidden = (mode !== 'wifi');
    if (mode === 'usb') {
      if (mjpegImg) { mjpegImg.hidden = true; mjpegImg.removeAttribute('src'); }
      if (canvas) canvas.hidden = false;
      setStatus(lastImg ? 'USB 串口图传已就绪' : '等待 K230 运行视觉/AI 程序回传画面...');
      redraw();
    } else {
      stopDemo();
      setStatus('请输入 K230 局域网 MJPEG 地址后点击连接');
    }
  }

  function setStatus(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

  function setWifiUrl(url, autoSwitch) {
    if (!url) return;
    if (wifiUrlInput) wifiUrlInput.value = url;
    if (autoSwitch) {
      open('wifi');
      setStatus('已自动获取 K230 视频流地址，点击「连接」即可观看');
    }
  }

  function open(targetMode) {
    if (!winEl) return;
    isOpen = true;
    winEl.classList.add('open');
    winEl.setAttribute('aria-hidden', 'false');
    document.getElementById('btnCameraPreview')?.classList.add('active');
    if (!lastImg && !demoRunning) drawIdleScreen();
  }

  function close() {
    if (!winEl) return;
    isOpen = false;
    stopDemo();
    winEl.classList.remove('open');
    winEl.setAttribute('aria-hidden', 'true');
    document.getElementById('btnCameraPreview')?.classList.remove('active');
  }

  function drawIdleScreen() {
    if (!ctx || !canvas) return;
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    // 网格底纹
    ctx.strokeStyle = 'rgba(148,163,184,0.10)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 16px "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CanMV K230 实时视觉与 AI 监视窗', w / 2, h / 2 - 14);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12.5px "Microsoft YaHei UI", sans-serif';
    ctx.fillText('连接主板并点击顶部「运行」，摄像头画面与 AI 识别框将实时显示在此', w / 2, h / 2 + 14);
    ctx.fillStyle = '#60a5fa';
    ctx.fillText('无主板时可点击下方「模拟 AI 演示」体验画面与取色效果', w / 2, h / 2 + 38);
  }

  function drawOverlays() {
    if (!ctx || !aiBoxes || !aiBoxes.length) return;
    const w = canvas.width, h = canvas.height;
    aiBoxes.forEach((box) => {
      const bx = box.norm ? box.x * w : box.x;
      const by = box.norm ? box.y * h : box.y;
      const bw = box.norm ? box.w * w : box.w;
      const bh = box.norm ? box.h * h : box.h;
      const col = box.color || '#22c55e';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bx, by, bw, bh);
      // 角落高亮
      const cl = Math.min(14, bw / 4, bh / 4);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx, by + cl); ctx.lineTo(bx, by); ctx.lineTo(bx + cl, by);
      ctx.moveTo(bx + bw - cl, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + cl);
      ctx.moveTo(bx, by + bh - cl); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + cl, by + bh);
      ctx.moveTo(bx + bw - cl, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + bh - cl);
      ctx.stroke();

      const label = box.label ? (box.score != null ? `${box.label} ${(box.score * 100).toFixed(0)}%` : box.label) : '';
      if (label) {
        ctx.font = 'bold 12px "Microsoft YaHei UI", sans-serif';
        const tw = ctx.measureText(label).width + 12;
        const ty = Math.max(20, by);
        ctx.fillStyle = col;
        ctx.fillRect(bx, ty - 20, tw, 20);
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'left';
        ctx.fillText(label, bx + 6, ty - 6);
      }
    });
  }

  function redraw() {
    if (!ctx || !canvas) return;
    if (!lastImg) { drawIdleScreen(); return; }
    const w = canvas.width, h = canvas.height;
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    const dw = (rotation % 180 === 0) ? w : h;
    const dh = (rotation % 180 === 0) ? h : w;
    ctx.drawImage(lastImg, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
    drawOverlays();
  }

  function updateFps(imgW, imgH) {
    frameCount++;
    const now = performance.now();
    if (now - fpsWindowStart >= 1000) {
      currentFps = +(frameCount * 1000 / (now - fpsWindowStart)).toFixed(1);
      frameCount = 0;
      fpsWindowStart = now;
      if (fpsEl) fpsEl.textContent = `${currentFps} FPS`;
    }
    if (resEl && imgW && imgH) resEl.textContent = `${imgW}×${imgH}`;
  }

  function onFrame(base64Jpeg) {
    if (!base64Jpeg) return;
    stopDemo();
    if (!isOpen) open();
    if (mode !== 'usb') setMode('usb');
    const img = new Image();
    img.onload = () => {
      lastImg = img;
      updateFps(img.naturalWidth, img.naturalHeight);
      setStatus('实时接收 K230 摄像头画面中');
      redraw();
    };
    img.src = 'data:image/jpeg;base64,' + base64Jpeg.trim();
  }

  function onAiBoxes(boxes) {
    if (Array.isArray(boxes)) {
      aiBoxes = boxes;
      if (lastImg) redraw();
    }
  }

  function startDemo() {
    if (demoRunning) return;
    demoRunning = true;
    setMode('usb');
    const btnDemo = document.getElementById('btnCamDemo');
    if (btnDemo) { btnDemo.classList.add('active'); btnDemo.textContent = '停止演示'; }
    setStatus('模拟 K230 KPU 人脸检测 + 色块追踪画面');
    const loop = () => {
      if (!demoRunning || !ctx || !canvas) return;
      demoT += 0.035;
      const w = canvas.width, h = canvas.height;
      // 模拟教室摄像头背景渐变
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#1e293b');
      grad.addColorStop(1, '#0f172a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // 模拟移动的卡通人脸与红色小球目标
      const fx = w * 0.42 + Math.sin(demoT) * 55;
      const fy = h * 0.46 + Math.cos(demoT * 0.7) * 18;
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(fx, fy, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(fx - 14, fy - 8, 5, 0, Math.PI * 2); ctx.arc(fx + 14, fy - 8, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(fx, fy + 4, 16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

      const bx = w * 0.76 + Math.cos(demoT * 1.3) * 32;
      const by = h * 0.65 + Math.sin(demoT * 1.5) * 26;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(bx, by, 22, 0, Math.PI * 2); ctx.fill();

      aiBoxes = [
        { x: fx - 50, y: fy - 50, w: 100, h: 104, label: 'Face (KPU)', score: 0.96, color: '#22c55e' },
        { x: bx - 26, y: by - 26, w: 52, h: 52, label: 'Red Blob', score: 0.91, color: '#38bdf8' }
      ];
      drawOverlays();
      updateFps(320, 240);
      demoRaf = requestAnimationFrame(loop);
    };
    demoRaf = requestAnimationFrame(loop);
  }

  function stopDemo() {
    demoRunning = false;
    if (demoRaf) { cancelAnimationFrame(demoRaf); demoRaf = null; }
    const btnDemo = document.getElementById('btnCamDemo');
    if (btnDemo) { btnDemo.classList.remove('active'); btnDemo.textContent = '模拟演示'; }
  }

  function rgbToLab(r, g, b) {
    let R = r / 255, G = g / 255, B = b / 255;
    R = R > 0.04045 ? Math.pow((R + 0.055) / 1.055, 2.4) : R / 12.92;
    G = G > 0.04045 ? Math.pow((G + 0.055) / 1.055, 2.4) : G / 12.92;
    B = B > 0.04045 ? Math.pow((B + 0.055) / 1.055, 2.4) : B / 12.92;
    let X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
    let Y = (R * 0.2126 + G * 0.7152 + B * 0.0722) / 1.00000;
    let Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
    const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    X = f(X); Y = f(Y); Z = f(Z);
    return [Math.round(116 * Y - 16), Math.round(500 * (X - Y)), Math.round(200 * (Y - Z))];
  }

  /**
   * 为下发到 K230 的 MicroPython 代码无侵入注入轻量串口图传钩子（仅当画面窗打开且开启自动回传时生效）
   */
  function wrapCodeWithPreviewHook(pyCode) {
    if (!isOpen || !streamEnabled || mode !== 'usb') return pyCode;
    // 仅当脚本涉及摄像头/Display/PipeLine 视觉时才注入，避免干扰纯点灯/传感器脚本
    if (pyCode.includes('k230_usb_send_img') || pyCode.includes('k230_start_wifi_mjpeg')) return pyCode;
    if (!/(Display\.show_image|sensor\.snapshot|PipeLine|image\.)/.test(pyCode)) return pyCode;
    const hook = `# --- K230Blockly Studio 自动视觉回传钩子（仅临时运行生效，不影响 main.py） ---
try:
    import ubinascii as _k_b64, time as _k_tm
    from media.display import Display as _KDisp
    _k_last_t = [0]
    _k_orig_show = _KDisp.show_image
    def _k_ide_show(img, *args, **kwargs):
        _res = _k_orig_show(img, *args, **kwargs)
        try:
            _now = _k_tm.ticks_ms()
            if _k_tm.ticks_diff(_now, _k_last_t[0]) >= 220:
                _k_last_t[0] = _now
                _jpg = img.to_jpeg(quality=42) if hasattr(img, 'to_jpeg') else img.compress(quality=42)
                print("@@K230_CAM_START@@" + _k_b64.b2a_base64(_jpg).decode().replace("\\n", "") + "@@K230_CAM_END@@")
        except Exception:
            pass
        return _res
    _KDisp.show_image = staticmethod(_k_ide_show)
except Exception:
    pass
# ---------------------------------------------------------------------------
`;
    return hook + '\n' + pyCode;
  }

  return {
    init,
    open,
    close,
    onFrame,
    onAiBoxes,
    startDemo,
    stopDemo,
    isStreamEnabled: () => isOpen && streamEnabled && mode === 'usb',
    setWifiUrl,
    wrapCodeWithPreviewHook
  };
})();
