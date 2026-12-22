/**
 * K230Blockly Studio v5.0.0 — 实时视觉与 AI 监视工作台
 * 核心功能：
 *   1) USB 串口实时图传（@@K230_CAM_START@@...@@K230_CAM_END@@） & WiFi MJPEG 视频流
 *   2) 双引擎实时人脸/目标框选：K230 硬件 KPU 推理框 + 内置 MIT 开源 pico.js 离线人脸引擎
 *   3) 交互式鼠标拖拽 ROI 框选 + 自动计算推荐 LAB 颜色阈值
 *   4) v5.0.0 可视化 LAB 颜色阈值实时二值化编辑器（6 滑动条 + 黑白二值/绿幕叠加 + 预设 + 一键复制）
 *   5) v5.0.0 一键录制 WebM 短视频（含实时 AI 识别框与计时器）
 *   6) v5.0.0 AI 训练数据集单拍/连拍采集工具（零依赖纯 JS CRC32 ZIP 打包导出）
 */
(function () {
  let winEl = null;
  let canvas = null;
  let ctx = null;
  let mjpegImg = null;
  let fpsEl = null;
  let resEl = null;
  let detBadgeEl = null;
  let statusEl = null;
  let colorReadoutEl = null;
  let colorSwatchEl = null;
  let roiBarEl = null;
  let roiInfoEl = null;
  let streamToggle = null;
  let wifiInput = null;
  let wifiBar = null;

  // v5.0.0 LAB 实时二值化调参器 DOM
  let labPanelEl = null;
  let labTupleOutEl = null;
  let labMatchPctEl = null;
  let labPreviewModeEl = null;
  const labSliders = {};
  const labValLabels = {};

  // v5.0.0 录制与数据集采集 DOM
  let btnRecord = null;
  let recTimerEl = null;
  let dsPanelEl = null;
  let dsLabelInput = null;
  let dsCountEl = null;
  let dsRoiOnlyCheck = null;
  let btnDsBurst = null;

  let isOpen = false;
  let mode = 'usb'; // 'usb' | 'wifi'
  let rotation = 0;
  let mirrorX = false;
  let paused = false;
  let streamEnabled = true;
  let localFaceEnabled = true;
  let roiMode = false;
  let soundEnabled = false;

  // LAB 实时二值化状态
  let labPanelOpen = false;
  let labPreviewStyle = 'binary'; // 'binary' | 'overlay'
  const labRange = { lMin: 20, lMax: 85, aMin: 18, aMax: 95, bMin: 5, bMax: 80 };
  const LAB_PRESETS = {
    red:    { lMin: 20, lMax: 85, aMin: 25, aMax: 110, bMin: 5,   bMax: 85 },
    green:  { lMin: 20, lMax: 88, aMin: -95, aMax: -18, bMin: 5,  bMax: 80 },
    blue:   { lMin: 15, lMax: 85, aMin: -20, aMax: 45,  bMin: -95, bMax: -22 },
    yellow: { lMin: 45, lMax: 98, aMin: -25, aMax: 25,  bMin: 28,  bMax: 105 }
  };

  // WebM 录制状态
  let mediaRecorder = null;
  let recordedChunks = [];
  let isRecording = false;
  let recStartMs = 0;
  let recInterval = null;

  // AI 数据集采集状态
  let dsPanelOpen = false;
  let dsBurstTimer = null;
  const dsSamples = []; // [{ path, bytes: Uint8Array }]

  let lastImg = null;
  let lastImgW = 320;
  let lastImgH = 240;
  let aiBoxes = [];
  let localFaceBoxes = [];
  let lastAiBoxTime = 0;

  let frameCount = 0;
  let fpsWindowStart = performance.now();
  let currentFps = 0;

  // ROI 拖拽状态
  let draggingRoi = false;
  let roiStart = null;
  let roiRect = null;
  let lastLabTuple = '';
  let lastRoiLabObj = null;

  // pico.js 离线人脸级联分类器状态
  let picoClassify = null;
  let picoUpdateMem = null;
  let picoLoading = false;
  let picoOffscreen = null;
  let picoOffCtx = null;

  let lastChimeMs = 0;
  let audioCtx = null;

  let demoRunning = false;
  let demoRaf = null;
  let demoT = 0;

  function init() {
    winEl = document.getElementById('cameraViewerWin');
    canvas = document.getElementById('camViewerCanvas');
    ctx = canvas ? canvas.getContext('2d', { willReadFrequently: true }) : null;
    mjpegImg = document.getElementById('camMjpegImg');
    fpsEl = document.getElementById('camFpsBadge');
    resEl = document.getElementById('camResBadge');
    detBadgeEl = document.getElementById('camDetBadge');
    statusEl = document.getElementById('camStatusText');
    colorReadoutEl = document.getElementById('camColorReadout');
    colorSwatchEl = document.getElementById('camColorSwatch');
    roiBarEl = document.getElementById('camRoiBar');
    roiInfoEl = document.getElementById('camRoiInfo');
    streamToggle = document.getElementById('camAutoStreamToggle');
    wifiInput = document.getElementById('camWifiUrl');
    wifiBar = document.getElementById('camWifiBar');

    // v5.0.0 DOM
    labPanelEl = document.getElementById('camLabPanel');
    labTupleOutEl = document.getElementById('camLabTupleOut');
    labMatchPctEl = document.getElementById('camLabMatchPct');
    labPreviewModeEl = document.getElementById('selCamLabStyle');
    btnRecord = document.getElementById('btnCamRecord');
    recTimerEl = document.getElementById('camRecTimer');
    dsPanelEl = document.getElementById('camDatasetPanel');
    dsLabelInput = document.getElementById('camDsLabel');
    dsCountEl = document.getElementById('camDsCount');
    dsRoiOnlyCheck = document.getElementById('camDsRoiOnly');
    btnDsBurst = document.getElementById('btnCamDsBurst');

    if (!winEl) return;

    const btnOpen = document.getElementById('btnCameraPreview');
    const btnClose = document.getElementById('btnCloseCamViewer');
    const btnUsb = document.getElementById('btnCamModeUsb');
    const btnWifi = document.getElementById('btnCamModeWifi');
    const btnWifiConn = document.getElementById('btnCamWifiConnect');
    const btnRotate = document.getElementById('btnCamRotate');
    const btnMirror = document.getElementById('btnCamMirror');
    const btnPause = document.getElementById('btnCamPause');
    const btnSnapshot = document.getElementById('btnCamSnapshot');
    const btnDemo = document.getElementById('btnCamDemo');
    const btnLocalFace = document.getElementById('btnCamLocalFace');
    const btnRoiMode = document.getElementById('btnCamRoiMode');
    const btnSound = document.getElementById('btnCamSound');
    const btnLabMode = document.getElementById('btnCamLabMode');
    const btnDsMode = document.getElementById('btnCamDatasetMode');
    const btnCopyLab = document.getElementById('btnCamCopyLab');
    const btnCropRoi = document.getElementById('btnCamCropRoi');
    const btnClearRoi = document.getElementById('btnCamClearRoi');

    if (btnOpen) btnOpen.addEventListener('click', () => (isOpen ? close() : open()));
    if (btnClose) btnClose.addEventListener('click', close);
    if (btnUsb) btnUsb.addEventListener('click', () => setMode('usb'));
    if (btnWifi) btnWifi.addEventListener('click', () => setMode('wifi'));

    if (btnRotate) btnRotate.addEventListener('click', () => { rotation = (rotation + 90) % 360; redraw(); });
    if (btnMirror) {
      btnMirror.addEventListener('click', () => {
        mirrorX = !mirrorX;
        btnMirror.classList.toggle('active', mirrorX);
        redraw();
      });
    }
    if (btnPause) {
      btnPause.addEventListener('click', () => {
        paused = !paused;
        btnPause.classList.toggle('active', paused);
        btnPause.title = paused ? '继续实时画面' : '定格当前画面';
        setStatus(paused ? '画面已定格（可精细框选 ROI 或 LAB 调参）' : '已恢复实时画面');
      });
    }
    if (btnLocalFace) {
      btnLocalFace.classList.toggle('active', localFaceEnabled);
      btnLocalFace.addEventListener('click', () => {
        localFaceEnabled = !localFaceEnabled;
        btnLocalFace.classList.toggle('active', localFaceEnabled);
        if (!localFaceEnabled) {
          localFaceBoxes = [];
          updateDetBadge();
        } else {
          ensurePicoLoaded();
          if (lastImg) runLocalFaceDetect();
        }
        redraw();
      });
    }
    if (btnRoiMode) {
      btnRoiMode.addEventListener('click', () => {
        roiMode = !roiMode;
        btnRoiMode.classList.toggle('active', roiMode);
        if (canvas) canvas.style.cursor = roiMode ? 'crosshair' : 'pointer';
        setStatus(roiMode ? '框选模式：在画面上按住左键拖拽即可框选人脸或色块区域' : '点击画面任意位置拾取 RGB / LAB 颜色');
      });
    }
    if (btnSound) {
      btnSound.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        btnSound.classList.toggle('active', soundEnabled);
        if (soundEnabled) playChime(880, 0.08);
      });
    }
    if (btnLabMode) {
      btnLabMode.addEventListener('click', () => {
        labPanelOpen = !labPanelOpen;
        btnLabMode.classList.toggle('active', labPanelOpen);
        if (labPanelEl) labPanelEl.hidden = !labPanelOpen;
        if (labPanelOpen) {
          syncLabUi();
          setStatus('LAB 实时二值化调参已开启：拖动下方 6 根滑动条观察黑白掩膜');
        } else {
          setStatus('已退出 LAB 二值化预览');
        }
        redraw();
      });
    }
    if (btnDsMode) {
      btnDsMode.addEventListener('click', () => {
        dsPanelOpen = !dsPanelOpen;
        btnDsMode.classList.toggle('active', dsPanelOpen);
        if (dsPanelEl) dsPanelEl.hidden = !dsPanelOpen;
        if (!dsPanelOpen) stopDatasetBurst();
      });
    }
    if (btnRecord) btnRecord.addEventListener('click', toggleRecording);
    if (btnSnapshot) btnSnapshot.addEventListener('click', saveSnapshot);
    if (btnDemo) btnDemo.addEventListener('click', () => (demoRunning ? stopDemo() : startDemo()));
    if (streamToggle) streamToggle.addEventListener('change', () => { streamEnabled = !!streamToggle.checked; });

    // 初始化 LAB 调参器滑动条与预设
    initLabControls();
    // 初始化 AI 数据集采集器
    initDatasetControls();

    if (btnCopyLab) {
      btnCopyLab.addEventListener('click', () => {
        if (!lastLabTuple) return;
        copyText(lastLabTuple);
        setStatus('已复制推荐 LAB 阈值：' + lastLabTuple);
      });
    }
    if (btnCropRoi) btnCropRoi.addEventListener('click', saveRoiCrop);
    if (btnClearRoi) btnClearRoi.addEventListener('click', clearRoi);

    if (btnWifiConn) {
      btnWifiConn.addEventListener('click', () => {
        const url = (wifiInput ? wifiInput.value : '').trim();
        if (!url) {
          setStatus('请先输入 K230 的 WiFi 视频流地址，例如 http://192.168.1.100:8080/stream');
          return;
        }
        stopDemo();
        if (mjpegImg) { mjpegImg.src = url; mjpegImg.hidden = false; }
        if (canvas) canvas.hidden = true;
        setStatus('正在拉取 WiFi MJPEG 视频流...');
      });
    }
    if (mjpegImg) {
      mjpegImg.addEventListener('load', () => setStatus('WiFi 视频流已连接'));
      mjpegImg.addEventListener('error', () => {
        if (mode === 'wifi' && mjpegImg.getAttribute('src')) {
          setStatus('WiFi 视频流连接失败，请检查 K230 IP 地址与同一局域网');
        }
      });
    }

    if (canvas) {
      canvas.addEventListener('mousedown', (e) => {
        if (!roiMode) return;
        const pt = getCanvasPoint(e);
        draggingRoi = true;
        roiStart = pt;
        roiRect = { x: pt.x, y: pt.y, w: 0, h: 0 };
      });
      window.addEventListener('mousemove', (e) => {
        if (!draggingRoi || !roiStart) return;
        const pt = getCanvasPoint(e);
        roiRect = {
          x: Math.min(roiStart.x, pt.x),
          y: Math.min(roiStart.y, pt.y),
          w: Math.abs(pt.x - roiStart.x),
          h: Math.abs(pt.y - roiStart.y)
        };
        redraw();
      });
      window.addEventListener('mouseup', () => {
        if (!draggingRoi) return;
        draggingRoi = false;
        if (roiRect && roiRect.w >= 12 && roiRect.h >= 12) {
          analyzeRoiRect();
          redraw();
        } else {
          roiRect = null;
          if (roiBarEl) roiBarEl.hidden = true;
          redraw();
        }
      });
      canvas.addEventListener('click', (e) => {
        if (roiMode) return;
        onCanvasClick(e);
      });
    }

    initDrag();
    drawIdleScreen();
    ensurePicoLoaded();
  }

  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
  }

  // ==================== P0-1: LAB 实时二值化调参器 ====================
  function initLabControls() {
    const keys = ['lMin', 'lMax', 'aMin', 'aMax', 'bMin', 'bMax'];
    keys.forEach((k) => {
      labSliders[k] = document.getElementById('lab_' + k);
      labValLabels[k] = document.getElementById('labVal_' + k);
      if (labSliders[k]) {
        labSliders[k].addEventListener('input', () => {
          labRange[k] = parseInt(labSliders[k].value, 10);
          // 保持 min <= max
          if (k === 'lMin' && labRange.lMin > labRange.lMax) labRange.lMax = labRange.lMin;
          if (k === 'lMax' && labRange.lMax < labRange.lMin) labRange.lMin = labRange.lMax;
          if (k === 'aMin' && labRange.aMin > labRange.aMax) labRange.aMax = labRange.aMin;
          if (k === 'aMax' && labRange.aMax < labRange.aMin) labRange.aMin = labRange.aMax;
          if (k === 'bMin' && labRange.bMin > labRange.bMax) labRange.bMax = labRange.bMin;
          if (k === 'bMax' && labRange.bMax < labRange.bMin) labRange.bMin = labRange.bMax;
          syncLabUi();
          redraw();
        });
      }
    });

    if (labPreviewModeEl) {
      labPreviewModeEl.addEventListener('change', () => {
        labPreviewStyle = labPreviewModeEl.value === 'overlay' ? 'overlay' : 'binary';
        redraw();
      });
    }

    document.querySelectorAll('.cam-lab-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.preset;
        if (key === 'roi') {
          if (!lastRoiLabObj) {
            setStatus('请先开启「框选 ROI」在画面中拖拽色块区域，再点「从 ROI 填充」');
            return;
          }
          Object.assign(labRange, lastRoiLabObj);
        } else if (LAB_PRESETS[key]) {
          Object.assign(labRange, LAB_PRESETS[key]);
        }
        syncLabUi();
        redraw();
      });
    });

    const btnCopyTuple = document.getElementById('btnCamLabCopyTuple');
    if (btnCopyTuple) {
      btnCopyTuple.addEventListener('click', () => {
        const tuple = getLabTupleString();
        copyText(tuple);
        setStatus('已复制 LAB 阈值元组：' + tuple);
      });
    }
    syncLabUi();
  }

  function getLabTupleString() {
    return `(${labRange.lMin}, ${labRange.lMax}, ${labRange.aMin}, ${labRange.aMax}, ${labRange.bMin}, ${labRange.bMax})`;
  }

  function syncLabUi() {
    Object.keys(labRange).forEach((k) => {
      if (labSliders[k]) labSliders[k].value = String(labRange[k]);
      if (labValLabels[k]) labValLabels[k].textContent = String(labRange[k]);
    });
    if (labTupleOutEl) labTupleOutEl.textContent = getLabTupleString();
  }

  /**
   * 对 RGBA 像素数组执行 LAB 二值化/绿幕叠加，返回命中像素占比 (0..100)
   */
  function applyLabThresholdToRgba(data, range, style) {
    let matched = 0;
    const total = data.length / 4;
    const { lMin, lMax, aMin, aMax, bMin, bMax } = range;
    for (let i = 0; i < data.length; i += 4) {
      const [L, A, B] = rgbToLab(data[i], data[i + 1], data[i + 2]);
      const hit = L >= lMin && L <= lMax && A >= aMin && A <= aMax && B >= bMin && B <= bMax;
      if (hit) {
        matched++;
        if (style === 'overlay') {
          data[i] = Math.min(255, Math.round(data[i] * 0.35 + 34));
          data[i + 1] = Math.min(255, Math.round(data[i + 1] * 0.35 + 197));
          data[i + 2] = Math.min(255, Math.round(data[i + 2] * 0.35 + 94));
        } else {
          data[i] = 255; data[i + 1] = 255; data[i + 2] = 255;
        }
      } else if (style !== 'overlay') {
        data[i] = 10; data[i + 1] = 14; data[i + 2] = 24;
      }
    }
    return total > 0 ? +(matched * 100 / total).toFixed(1) : 0;
  }

  function applyLabFilterOnCanvas() {
    if (!labPanelOpen || !ctx || !canvas) return;
    try {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pct = applyLabThresholdToRgba(imgData.data, labRange, labPreviewStyle);
      ctx.putImageData(imgData, 0, 0);
      if (labMatchPctEl) labMatchPctEl.textContent = `命中 ${pct}%`;
    } catch (_) {}
  }

  // ==================== P1-4: 一键录制 WebM 短视频 ====================
  function toggleRecording() {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }

  function startRecording() {
    if (!canvas || typeof canvas.captureStream !== 'function' || typeof window.MediaRecorder === 'undefined') {
      setStatus('当前环境不支持 WebM 录制');
      return;
    }
    try {
      const stream = canvas.captureStream(25);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : (MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : '');
      recordedChunks = [];
      mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
      };
      mediaRecorder.onstop = () => {
        if (recordedChunks.length > 0) {
          const blob = new Blob(recordedChunks, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `K230_Video_${Date.now()}.webm`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 3000);
          setStatus(`已导出 WebM 视频（${(blob.size / 1024).toFixed(1)} KB）`);
        }
        recordedChunks = [];
      };
      mediaRecorder.start(200);
      isRecording = true;
      recStartMs = Date.now();
      if (btnRecord) btnRecord.classList.add('recording');
      if (recTimerEl) { recTimerEl.hidden = false; recTimerEl.textContent = '● 00:00'; }
      recInterval = setInterval(() => {
        const sec = Math.floor((Date.now() - recStartMs) / 1000);
        const mm = String(Math.floor(sec / 60)).padStart(2, '0');
        const ss = String(sec % 60).padStart(2, '0');
        if (recTimerEl) recTimerEl.textContent = `● ${mm}:${ss}`;
      }, 500);
      setStatus('正在录制视觉窗画面（含 AI 识别框）...');
    } catch (err) {
      setStatus('录制启动失败：' + (err && err.message ? err.message : err));
    }
  }

  function stopRecording() {
    if (!isRecording) return;
    isRecording = false;
    if (recInterval) { clearInterval(recInterval); recInterval = null; }
    if (btnRecord) btnRecord.classList.remove('recording');
    if (recTimerEl) recTimerEl.hidden = true;
    try {
      if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
    } catch (_) {}
  }

  // ==================== P1-6: AI 训练数据集连拍采集 + 纯 JS ZIP 打包 ====================
  function initDatasetControls() {
    const btnShot = document.getElementById('btnCamDsShot');
    const btnClear = document.getElementById('btnCamDsClear');
    const btnExport = document.getElementById('btnCamDsExport');

    if (btnShot) btnShot.addEventListener('click', captureDatasetSample);
    if (btnDsBurst) {
      btnDsBurst.addEventListener('click', () => {
        if (dsBurstTimer) stopDatasetBurst();
        else startDatasetBurst();
      });
    }
    if (btnClear) {
      btnClear.addEventListener('click', () => {
        stopDatasetBurst();
        dsSamples.length = 0;
        updateDatasetCount();
        setStatus('已清空待导出数据集样本');
      });
    }
    if (btnExport) btnExport.addEventListener('click', exportDatasetZip);
    updateDatasetCount();
  }

  function updateDatasetCount() {
    if (dsCountEl) dsCountEl.textContent = `已采 ${dsSamples.length} 张`;
  }

  function sanitizeLabel(raw) {
    const cleaned = String(raw || 'class_0').trim().replace(/[^A-Za-z0-9_\-\u4e00-\u9fa5]/g, '_');
    return cleaned || 'class_0';
  }

  function captureDatasetSample() {
    if (!canvas) return;
    const label = sanitizeLabel(dsLabelInput ? dsLabelInput.value : 'sample');
    const roiOnly = !!(dsRoiOnlyCheck && dsRoiOnlyCheck.checked && roiRect && roiRect.w >= 12 && roiRect.h >= 12);

    const tmp = document.createElement('canvas');
    if (roiOnly) {
      tmp.width = Math.round(roiRect.w);
      tmp.height = Math.round(roiRect.h);
      tmp.getContext('2d').drawImage(canvas, roiRect.x, roiRect.y, roiRect.w, roiRect.h, 0, 0, tmp.width, tmp.height);
    } else {
      tmp.width = canvas.width;
      tmp.height = canvas.height;
      tmp.getContext('2d').drawImage(canvas, 0, 0);
    }
    const dataUrl = tmp.toDataURL('image/jpeg', 0.88);
    const b64 = dataUrl.split(',')[1] || '';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

    const idx = String(dsSamples.length + 1).padStart(4, '0');
    dsSamples.push({ label, path: `${label}/${label}_${idx}.jpg`, bytes });
    updateDatasetCount();
    setStatus(`已采集样本 ${label}_${idx}.jpg（共 ${dsSamples.length} 张）`);
  }

  function startDatasetBurst() {
    if (dsBurstTimer) return;
    if (btnDsBurst) { btnDsBurst.textContent = '停止连拍'; btnDsBurst.classList.add('active'); }
    captureDatasetSample();
    dsBurstTimer = setInterval(() => {
      if (dsSamples.length >= 200) {
        stopDatasetBurst();
        setStatus('连拍已达单次上限 200 张，请先导出 ZIP');
        return;
      }
      captureDatasetSample();
    }, 220);
  }

  function stopDatasetBurst() {
    if (!dsBurstTimer) return;
    clearInterval(dsBurstTimer);
    dsBurstTimer = null;
    if (btnDsBurst) { btnDsBurst.textContent = '连拍'; btnDsBurst.classList.remove('active'); }
  }

  // 零依赖 IEEE 802.3 CRC32 + 标准 ZIP (Store mode 0) 打包器
  const CRC32_TABLE = (function () {
    const tbl = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      tbl[n] = c >>> 0;
    }
    return tbl;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function buildZipUint8Array(files) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const f of files) {
      const nameBytes = enc.encode(f.path);
      const data = f.bytes instanceof Uint8Array ? f.bytes : enc.encode(String(f.bytes || ''));
      const crc = crc32(data);

      // Local file header (30 bytes + name)
      const lh = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true);      // Store
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      lh.set(nameBytes, 30);

      localParts.push(lh, data);

      // Central directory header (46 bytes + name)
      const ch = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);

      centralParts.push(ch);
      offset += lh.length + data.length;
    }

    const cdStart = offset;
    let cdSize = 0;
    for (const p of centralParts) cdSize += p.length;

    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, cdStart, true);
    ev.setUint16(20, 0, true);

    const totalLen = offset + cdSize + 22;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    for (const p of localParts) { out.set(p, pos); pos += p.length; }
    for (const p of centralParts) { out.set(p, pos); pos += p.length; }
    out.set(eocd, pos);
    return out;
  }

  function exportDatasetZip() {
    stopDatasetBurst();
    if (!dsSamples.length) {
      setStatus('请先点「单拍」或「连拍」采集至少 1 张样本图片');
      return;
    }
    const labels = Array.from(new Set(dsSamples.map((s) => s.label)));
    const enc = new TextEncoder();
    const files = [
      ...dsSamples.map((s) => ({ path: s.path, bytes: s.bytes })),
      { path: 'labels.txt', bytes: enc.encode(labels.join('\n') + '\n') },
      {
        path: 'README.txt',
        bytes: enc.encode(
          `K230Blockly Studio v5.0.0 AI Dataset Export\n` +
          `Samples: ${dsSamples.length}\n` +
          `Classes: ${labels.join(', ')}\n` +
          `Ready for 01Studio / Canaan K230 KModel Training Platform.\n`
        )
      }
    ];
    const zipBytes = buildZipUint8Array(files);
    const blob = new Blob([zipBytes], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `K230_Dataset_${labels[0]}_${dsSamples.length}imgs.zip`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    setStatus(`已导出 AI 数据集 ZIP（${dsSamples.length} 张 · ${(zipBytes.length / 1024).toFixed(1)} KB）`);
  }

  function getCanvasPoint(e) {
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(canvas.width - 1, Math.round((e.clientX - rect.left) * (canvas.width / rect.width))));
    const y = Math.max(0, Math.min(canvas.height - 1, Math.round((e.clientY - rect.top) * (canvas.height / rect.height))));
    return { x, y };
  }

  // ==================== 内嵌开源 pico.js 离线实时人脸检测 ====================
  function ensurePicoLoaded() {
    if (picoClassify || picoLoading) return;
    if (typeof window.pico === 'undefined') return;
    picoLoading = true;
    fetch('vendor/pico/facefinder.bin')
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error('HTTP ' + res.status))))
      .then((buf) => {
        const bytes = new Int8Array(buf);
        picoClassify = window.pico.unpack_cascade(bytes);
        picoUpdateMem = window.pico.instantiate_detection_memory(4);
        picoLoading = false;
        if (lastImg && localFaceEnabled) {
          runLocalFaceDetect();
          redraw();
        }
      })
      .catch(() => { picoLoading = false; });
  }

  function runLocalFaceDetect() {
    if (!localFaceEnabled || !picoClassify || !picoUpdateMem || !lastImg) {
      localFaceBoxes = [];
      return;
    }
    try {
      const dw = 160, dh = 120;
      if (!picoOffscreen) {
        picoOffscreen = document.createElement('canvas');
        picoOffscreen.width = dw;
        picoOffscreen.height = dh;
        picoOffCtx = picoOffscreen.getContext('2d', { willReadFrequently: true });
      }
      picoOffCtx.save();
      picoOffCtx.clearRect(0, 0, dw, dh);
      picoOffCtx.translate(dw / 2, dh / 2);
      if (mirrorX) picoOffCtx.scale(-1, 1);
      picoOffCtx.rotate((rotation * Math.PI) / 180);
      const rw = (rotation % 180 === 0) ? dw : dh;
      const rh = (rotation % 180 === 0) ? dh : dw;
      picoOffCtx.drawImage(lastImg, -rw / 2, -rh / 2, rw, rh);
      picoOffCtx.restore();

      const rgba = picoOffCtx.getImageData(0, 0, dw, dh).data;
      const gray = new Uint8Array(dw * dh);
      for (let i = 0, j = 0; i < gray.length; i++, j += 4) {
        gray[i] = (2 * rgba[j] + 7 * rgba[j + 1] + rgba[j + 2]) / 10;
      }
      const imageObj = { pixels: gray, nrows: dh, ncols: dw, ldim: dw };
      const params = { shiftfactor: 0.1, minsize: 24, maxsize: 120, scalefactor: 1.12 };
      let dets = window.pico.run_cascade(imageObj, picoClassify, params);
      dets = picoUpdateMem(dets);
      dets = window.pico.cluster_detections(dets, 0.2);

      const found = [];
      for (let i = 0; i < dets.length; i++) {
        const [r, c, s, q] = dets[i];
        if (q > 38.0) {
          const half = s * 0.52;
          const nx = Math.max(0, (c - half) / dw);
          const ny = Math.max(0, (r - half) / dh);
          const nw = Math.min(1 - nx, (half * 2) / dw);
          const nh = Math.min(1 - ny, (half * 2) / dh);
          const conf = Math.min(0.99, Math.max(0.65, q / 90.0));
          found.push({
            norm: true, x: nx, y: ny, w: nw, h: nh,
            label: '人脸', score: conf, color: '#38bdf8', source: 'local'
          });
        }
      }
      localFaceBoxes = found;
    } catch (_) {
      localFaceBoxes = [];
    }
  }

  function playChime(freq, dur) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq || 880;
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (dur || 0.1));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (dur || 0.1));
    } catch (_) {}
  }

  function initDrag() {
    const header = document.getElementById('camViewerHeader');
    if (!header || !winEl) return;
    let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
    header.addEventListener('mousedown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      const rect = winEl.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY;
      ox = rect.left; oy = rect.top;
      winEl.style.right = 'auto';
      winEl.style.bottom = 'auto';
      winEl.style.left = ox + 'px';
      winEl.style.top = oy + 'px';
      e.preventDefault();
    });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const nx = Math.max(8, Math.min(window.innerWidth - 160, ox + (e.clientX - sx)));
      const ny = Math.max(8, Math.min(window.innerHeight - 60, oy + (e.clientY - sy)));
      winEl.style.left = nx + 'px';
      winEl.style.top = ny + 'px';
    });
    window.addEventListener('mouseup', () => { dragging = false; });
  }

  function setWifiUrl(url, autoSwitch) {
    if (!url) return;
    if (wifiInput) wifiInput.value = url;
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
    const btnOpen = document.getElementById('btnCameraPreview');
    if (btnOpen) btnOpen.classList.add('active');
    if (targetMode === 'usb' || targetMode === 'wifi') setMode(targetMode);
    ensurePicoLoaded();
    if (!lastImg && !demoRunning) drawIdleScreen();
  }

  function close() {
    if (!winEl) return;
    isOpen = false;
    winEl.classList.remove('open');
    winEl.setAttribute('aria-hidden', 'true');
    const btnOpen = document.getElementById('btnCameraPreview');
    if (btnOpen) btnOpen.classList.remove('active');
    stopDemo();
    stopRecording();
    stopDatasetBurst();
  }

  function setMode(newMode) {
    mode = newMode === 'wifi' ? 'wifi' : 'usb';
    const btnUsb = document.getElementById('btnCamModeUsb');
    const btnWifi = document.getElementById('btnCamModeWifi');
    if (btnUsb) btnUsb.classList.toggle('active', mode === 'usb');
    if (btnWifi) btnWifi.classList.toggle('active', mode === 'wifi');
    if (wifiBar) wifiBar.hidden = (mode !== 'wifi');
    if (mode === 'usb') {
      if (mjpegImg) { mjpegImg.hidden = true; mjpegImg.removeAttribute('src'); }
      if (canvas) canvas.hidden = false;
      setStatus('USB 串口图传就绪：运行视觉/AI 案例后实时显示画面与识别框');
    } else {
      stopDemo();
      setStatus('WiFi 高帧率模式：运行 WiFi 案例自动填入地址，或手动输入后点「连接」');
    }
  }

  function setStatus(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

  function updateDetBadge() {
    if (!detBadgeEl) return;
    const activeBoxes = getActiveBoxes();
    if (!activeBoxes.length) {
      detBadgeEl.hidden = true;
      return;
    }
    const first = activeBoxes[0];
    const lbl = first.label || '目标';
    const sc = first.score != null ? ` ${Math.round(first.score * 100)}%` : '';
    detBadgeEl.textContent = `${lbl} ×${activeBoxes.length}${sc}`;
    detBadgeEl.hidden = false;
    if (soundEnabled) {
      const now = performance.now();
      if (now - lastChimeMs > 2500) {
        lastChimeMs = now;
        playChime(920, 0.09);
      }
    }
  }

  function getActiveBoxes() {
    const hwFresh = aiBoxes.length > 0 && (performance.now() - lastAiBoxTime < 1500);
    if (hwFresh) return aiBoxes;
    return localFaceEnabled ? localFaceBoxes : [];
  }

  function drawIdleScreen() {
    if (!ctx || !canvas) return;
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.fillStyle = '#f1f5f9';
    ctx.font = 'bold 15px "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CanMV K230 实时视觉与 AI 监视窗', w / 2, h / 2 - 18);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px "Microsoft YaHei UI", sans-serif';
    ctx.fillText('运行左侧「📡 实时视觉案例」实时查看画面与人脸/物体框', w / 2, h / 2 + 10);
    ctx.fillStyle = '#60a5fa';
    ctx.fillText('支持 LAB 二值化调参 · WebM 录屏 · AI 数据集连拍打包', w / 2, h / 2 + 34);
  }

  function drawOverlays() {
    if (!ctx || !canvas) return;
    const w = canvas.width, h = canvas.height;
    const boxes = getActiveBoxes();
    boxes.forEach((box) => {
      const bx = box.norm ? box.x * w : box.x;
      const by = box.norm ? box.y * h : box.y;
      const bw = box.norm ? box.w * w : box.w;
      const bh = box.norm ? box.h * h : box.h;
      const col = box.color || '#22c55e';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, bw, bh);
      const cl = Math.min(14, bw / 4, bh / 4);
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(bx, by + cl); ctx.lineTo(bx, by); ctx.lineTo(bx + cl, by);
      ctx.moveTo(bx + bw - cl, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + cl);
      ctx.moveTo(bx, by + bh - cl); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + cl, by + bh);
      ctx.moveTo(bx + bw - cl, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + bh - cl);
      ctx.stroke();

      const tag = box.label ? (box.score != null ? `${box.label} ${Math.round(box.score * 100)}%` : box.label) : '';
      if (tag) {
        ctx.font = 'bold 11.5px "Microsoft YaHei UI", sans-serif';
        const tw = ctx.measureText(tag).width + 12;
        const ty = Math.max(20, by);
        ctx.fillStyle = col;
        ctx.fillRect(bx, ty - 20, tw, 20);
        ctx.fillStyle = '#0b1120';
        ctx.textAlign = 'left';
        ctx.fillText(tag, bx + 6, ty - 6);
      }
    });

    if (roiRect && roiRect.w > 4 && roiRect.h > 4) {
      ctx.save();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(roiRect.x, roiRect.y, roiRect.w, roiRect.h);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.12)';
      ctx.fillRect(roiRect.x, roiRect.y, roiRect.w, roiRect.h);
      ctx.restore();
    }
  }

  function redraw() {
    if (!ctx || !canvas) return;
    if (!lastImg) {
      if (!demoRunning) drawIdleScreen();
      return;
    }
    const w = canvas.width, h = canvas.height;
    ctx.save();
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    if (mirrorX) ctx.scale(-1, 1);
    ctx.rotate((rotation * Math.PI) / 180);
    const dw = (rotation % 180 === 0) ? w : h;
    const dh = (rotation % 180 === 0) ? h : w;
    ctx.drawImage(lastImg, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
    if (labPanelOpen) applyLabFilterOnCanvas();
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
    if (imgW && imgH) {
      lastImgW = imgW;
      lastImgH = imgH;
      if (resEl) resEl.textContent = `${imgW}×${imgH}`;
    }
  }

  function onFrame(base64Jpeg) {
    if (!base64Jpeg || paused) return;
    stopDemo();
    if (!isOpen) open('usb');
    const img = new Image();
    img.onload = () => {
      lastImg = img;
      updateFps(img.naturalWidth, img.naturalHeight);
      const hwFresh = aiBoxes.length > 0 && (performance.now() - lastAiBoxTime < 1500);
      if (!hwFresh && localFaceEnabled) runLocalFaceDetect();
      updateDetBadge();
      redraw();
      setStatus(`USB 实时图传中 · ${currentFps || '...'} FPS`);
    };
    img.src = 'data:image/jpeg;base64,' + base64Jpeg.trim();
  }

  function onAiBoxes(boxes) {
    if (paused) return;
    aiBoxes = Array.isArray(boxes) ? boxes : [];
    if (aiBoxes.length > 0) lastAiBoxTime = performance.now();
    updateDetBadge();
    if (lastImg) redraw();
  }

  // ==================== RGB -> CIE LAB 换算与 ROI 阈值统计 ====================
  function rgbToLab(r, g, b) {
    let R = r / 255, G = g / 255, B = b / 255;
    R = R > 0.04045 ? Math.pow((R + 0.055) / 1.055, 2.4) : R / 12.92;
    G = G > 0.04045 ? Math.pow((G + 0.055) / 1.055, 2.4) : G / 12.92;
    B = B > 0.04045 ? Math.pow((B + 0.055) / 1.055, 2.4) : B / 12.92;
    let X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
    let Y = (R * 0.2126 + G * 0.7152 + B * 0.0722) / 1.00000;
    let Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
    const f = (t) => (t > 0.008856 ? Math.cbrt(t) : (7.787 * t) + 16 / 116);
    const L = Math.round(116 * f(Y) - 16);
    const A = Math.round(500 * (f(X) - f(Y)));
    const Bb = Math.round(200 * (f(Y) - f(Z)));
    return [L, A, Bb];
  }

  function onCanvasClick(e) {
    if (!ctx || !canvas) return;
    const { x, y } = getCanvasPoint(e);
    const p = ctx.getImageData(x, y, 1, 1).data;
    const [r, g, b] = [p[0], p[1], p[2]];
    const [L, A, Bb] = rgbToLab(r, g, b);
    if (colorSwatchEl) colorSwatchEl.style.background = `rgb(${r},${g},${b})`;
    if (colorReadoutEl) colorReadoutEl.textContent = `RGB(${r},${g},${b}) · LAB(${L}, ${A}, ${Bb})`;
  }

  function analyzeRoiRect() {
    if (!ctx || !canvas || !roiRect) return;
    const savedRoi = roiRect;
    roiRect = null;
    if (lastImg) {
      const w = canvas.width, h = canvas.height;
      ctx.save();
      ctx.fillStyle = '#0b1120';
      ctx.fillRect(0, 0, w, h);
      ctx.translate(w / 2, h / 2);
      if (mirrorX) ctx.scale(-1, 1);
      ctx.rotate((rotation * Math.PI) / 180);
      const dw = (rotation % 180 === 0) ? w : h;
      const dh = (rotation % 180 === 0) ? h : w;
      ctx.drawImage(lastImg, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    }
    const rx = Math.max(0, Math.floor(savedRoi.x));
    const ry = Math.max(0, Math.floor(savedRoi.y));
    const rw = Math.max(1, Math.min(canvas.width - rx, Math.floor(savedRoi.w)));
    const rh = Math.max(1, Math.min(canvas.height - ry, Math.floor(savedRoi.h)));
    const data = ctx.getImageData(rx, ry, rw, rh).data;
    const Ls = [], As = [], Bs = [];
    const stride = Math.max(1, Math.floor((rw * rh) / 600));
    for (let i = 0; i < rw * rh; i += stride) {
      const off = i * 4;
      const [L, A, B] = rgbToLab(data[off], data[off + 1], data[off + 2]);
      Ls.push(L); As.push(A); Bs.push(B);
    }
    Ls.sort((a, b) => a - b);
    As.sort((a, b) => a - b);
    Bs.sort((a, b) => a - b);
    const pct = (arr, p) => arr[Math.min(arr.length - 1, Math.max(0, Math.floor(arr.length * p)))];
    const lMin = pct(Ls, 0.1), lMax = pct(Ls, 0.9);
    const aMin = pct(As, 0.1), aMax = pct(As, 0.9);
    const bMin = pct(Bs, 0.1), bMax = pct(Bs, 0.9);
    lastRoiLabObj = { lMin, lMax, aMin, aMax, bMin, bMax };
    lastLabTuple = `(${lMin}, ${lMax}, ${aMin}, ${aMax}, ${bMin}, ${bMax})`;

    const kx = Math.round(rx * lastImgW / canvas.width);
    const ky = Math.round(ry * lastImgH / canvas.height);
    const kw = Math.round(rw * lastImgW / canvas.width);
    const kh = Math.round(rh * lastImgH / canvas.height);

    roiRect = savedRoi;
    if (roiInfoEl) roiInfoEl.textContent = `ROI(${kx},${ky},${kw},${kh}) · LAB${lastLabTuple}`;
    if (roiBarEl) roiBarEl.hidden = false;
  }

  function clearRoi() {
    roiRect = null;
    lastLabTuple = '';
    lastRoiLabObj = null;
    if (roiBarEl) roiBarEl.hidden = true;
    redraw();
  }

  function saveRoiCrop() {
    if (!canvas || !roiRect || !lastImg) return;
    const savedRoi = roiRect;
    roiRect = null;
    redraw();
    const tmp = document.createElement('canvas');
    tmp.width = Math.max(1, Math.round(savedRoi.w));
    tmp.height = Math.max(1, Math.round(savedRoi.h));
    tmp.getContext('2d').drawImage(canvas, savedRoi.x, savedRoi.y, savedRoi.w, savedRoi.h, 0, 0, tmp.width, tmp.height);
    const a = document.createElement('a');
    a.href = tmp.toDataURL('image/png');
    a.download = `K230_ROI_${Date.now()}.png`;
    a.click();
    roiRect = savedRoi;
    redraw();
    setStatus('已裁剪并保存选区 PNG');
  }

  function saveSnapshot() {
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `K230_Snapshot_${Date.now()}.png`;
    a.click();
    setStatus('已保存当前视觉画面 PNG');
  }

  // ==================== 离线 AI 模拟演示 ====================
  function startDemo() {
    if (demoRunning) return;
    setMode('usb');
    demoRunning = true;
    const btnDemo = document.getElementById('btnCamDemo');
    if (btnDemo) { btnDemo.textContent = '停止演示'; btnDemo.classList.add('active'); }
    setStatus('离线 AI 视觉模拟演示中（支持开启 LAB 调参 / 录制 / 数据集采集）');
    const step = () => {
      if (!demoRunning || !ctx || !canvas) return;
      demoT += 0.025;
      const w = canvas.width, h = canvas.height;
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(148,163,184,0.08)';
      for (let x = 0; x < w; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

      const fx = 0.25 + Math.sin(demoT) * 0.12;
      const fy = 0.22 + Math.cos(demoT * 0.7) * 0.06;
      const cx = (fx + 0.13) * w, cy = (fy + 0.18) * h;
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(cx - 14, cy - 8, 5, 0, Math.PI * 2); ctx.arc(cx + 14, cy - 8, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy + 6, 15, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

      const bx = 0.66 + Math.cos(demoT * 1.1) * 0.08;
      const by = 0.56 + Math.sin(demoT * 1.3) * 0.08;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.roundRect(bx * w, by * h, 64, 52, 10); ctx.fill();

      if (labPanelOpen) applyLabFilterOnCanvas();

      aiBoxes = [
        { norm: true, x: fx, y: fy, w: 0.26, h: 0.36, label: 'KPU 人脸', score: 0.96, color: '#22c55e' },
        { norm: true, x: bx - 0.01, y: by - 0.01, w: 0.16, h: 0.19, label: '红色色块', score: 0.91, color: '#f59e0b' }
      ];
      lastAiBoxTime = performance.now();
      drawOverlays();
      updateDetBadge();
      if (fpsEl) fpsEl.textContent = '30.0 FPS';
      if (resEl) resEl.textContent = '480×320';
      demoRaf = requestAnimationFrame(step);
    };
    demoRaf = requestAnimationFrame(step);
  }

  function stopDemo() {
    if (!demoRunning) return;
    demoRunning = false;
    if (demoRaf) cancelAnimationFrame(demoRaf);
    demoRaf = null;
    const btnDemo = document.getElementById('btnCamDemo');
    if (btnDemo) { btnDemo.textContent = '模拟演示'; btnDemo.classList.remove('active'); }
  }

  function wrapCodeWithPreviewHook(pyCode) {
    if (!isOpen || !streamEnabled || mode !== 'usb') return pyCode;
    if (pyCode.includes('k230_usb_send_img') || pyCode.includes('k230_ai_usb_send') || pyCode.includes('k230_start_wifi_mjpeg')) return pyCode;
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
                _jpg = img.to_jpeg(quality=38) if hasattr(img, 'to_jpeg') else img.compress(quality=38)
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

  window.K230CameraViewer = {
    init,
    open,
    close,
    onFrame,
    onAiBoxes,
    startDemo,
    stopDemo,
    setWifiUrl,
    isStreamEnabled: () => isOpen && streamEnabled && mode === 'usb',
    wrapCodeWithPreviewHook,
    _test: {
      rgbToLab,
      crc32,
      buildZipUint8Array,
      applyLabThresholdToRgba
    }
  };
})();
