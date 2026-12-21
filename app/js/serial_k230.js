/**
 * 01Studio CanMV K230 工业级串口通信与文件系统驱动 (Web Serial API + MicroPython Raw REPL)
 * 对标官方 CanMV for VS Code 通信机制：
 * 1) 稳定直连 CanMV K230 USB-CDC REPL 串口 (COM口)，支持拔线自动检测与端口占用中文诊断
 * 2) 严格指令队列互斥锁 + 三连 Ctrl+C 中断 + Raw REPL (Ctrl+A / Ctrl+D / Ctrl+B) 状态机
 * 3) 128字节安全流控分片 + Base64 分块无损传输（支持大脚本与中文注释零乱码）
 * 4) 两种运行模式：
 *    - 临时运行 (RAM Run)：不覆盖 /sdcard/main.py，实时回传终端日志与中英报错诊断
 *    - 下载长期运行 (Flash /sdcard/main.py)：写入并校验字节大小，支持断电自启
 * 5) 完整板载文件系统 & SD 卡 CRUD（浏览 /、/sdcard、/data，新建文件夹/文件、查看编辑、重命名、删除、上传、下载、直接运行）
 * 6) 离线演示模式自动接管模拟文件系统，插上真实 K230 后自动无缝切换真实主板读写
 */
window.K230Serial = (function () {
  'use strict';

  let port = null;
  let reader = null;
  let writer = null;
  let keepReading = false;
  let demoMode = false;
  let onLogCallback = null;
  let onStatusCallback = null;

  // Raw REPL 内部接收缓冲与捕获钩子
  let captureActive = false;
  let captureBuf = '';
  let captureResolver = null;
  let captureMatcher = null;

  // 串口操作互斥锁，防止并发指令冲突
  let opQueue = Promise.resolve();

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  function log(msg, type = 'info') {
    if (onLogCallback) onLogCallback(msg, type);
  }

  function setStatus(connected, label) {
    if (onStatusCallback) onStatusCallback(connected, label);
  }

  function isSupported() {
    return 'serial' in navigator;
  }

  function withLock(fn) {
    const next = opQueue.then(fn, fn);
    opQueue = next.catch(() => {});
    return next;
  }

  // ==================== 离线演示模拟文件系统（未插板时也可完整体验增删改查） ====================
  const demoFS = {
    '/': { isDir: true },
    '/sdcard': { isDir: true },
    '/sdcard/lib': { isDir: true },
    '/sdcard/main.py': {
      isDir: false,
      content: '# CanMV K230 脱机自启程序 (演示模式)\nfrom machine import Pin, FPIOA\nimport time\n\nFPIOA().set_function(52, FPIOA.GPIO52)\nled = Pin(52, Pin.OUT)\nwhile True:\n    led.value(1)\n    time.sleep(0.5)\n    led.value(0)\n    time.sleep(0.5)\n'
    },
    '/sdcard/data.csv': {
      isDir: false,
      content: 'timestamp,temp,hum,co2,soil,light\n2026-12-19 08:00:00,24.5,58.2,612,48.5,1.82\n2026-12-19 08:00:10,24.6,58.0,615,49.1,1.84\n'
    },
    '/sdcard/buffer.jsonl': { isDir: false, content: '' },
    '/sdcard/last_time.txt': { isDir: false, content: '2026-12-19 08:00:10' },
    '/sdcard/lib/simple.py': { isDir: false, content: '# MQTT simple client library placeholder\n' },
    '/data': { isDir: true },
    '/data/readme.txt': { isDir: false, content: 'CanMV K230 板载 /data 分区，用于存放固件配置或模型文件。\n' }
  };

  function normPath(p) {
    if (!p || p === '/') return '/';
    let s = String(p).replace(/\\/g, '/').replace(/\/+/g, '/');
    if (!s.startsWith('/')) s = '/' + s;
    if (s.length > 1 && s.endsWith('/')) s = s.slice(0, -1);
    return s;
  }

  // ==================== 1. 串口连接、热插拔监测与基础读写 ====================
  if (typeof navigator !== 'undefined' && navigator.serial && navigator.serial.addEventListener) {
    navigator.serial.addEventListener('disconnect', (ev) => {
      if (port && ev.target === port) {
        log('\n⚠️ 检测到 Type-C 数据线已拔出，K230 串口已自动断开。\n', 'error');
        disconnect();
      }
    });
  }

  async function verifyK230Handshake(timeoutMs = 2000) {
    return new Promise((resolve) => {
      let done = false;
      const finish = (ok, detail) => {
        if (done) return;
        done = true;
        captureActive = false;
        captureResolver = null;
        captureMatcher = null;
        resolve({ ok, detail });
      };
      captureBuf = '';
      captureActive = true;
      captureMatcher = (buf) => buf.includes('__K230_OK__') || buf.includes('>>>') || /CanMV|MicroPython|K230/i.test(buf);
      captureResolver = (buf) => finish(true, buf);
      setTimeout(() => {
        const hit = captureBuf && (captureBuf.includes('__K230_OK__') || captureBuf.includes('>>>') || /CanMV|MicroPython|K230/i.test(captureBuf));
        finish(!!hit, captureBuf);
      }, timeoutMs);
      (async () => {
        try {
          // 中断可能正在运行的脚本并发送轻量 MicroPython 握手探针
          await writeRaw('\x03\x03\r\n');
          await new Promise((r) => setTimeout(r, 220));
          await writeRaw("print('__K230_OK__')\r\n");
        } catch (_) {
          finish(false, '');
        }
      })();
    });
  }

  async function connect() {
    if (!isSupported()) {
      log('⚠️ 当前环境不支持 Web Serial API。\n', 'error');
      return false;
    }
    try {
      port = await navigator.serial.requestPort();
      await port.open({ baudRate: 115200, bufferSize: 8192 });
      writer = port.writable.getWriter();
      keepReading = true;
      demoMode = false;
      const info = port.getInfo ? port.getInfo() : {};
      const vidStr = info.usbVendorId ? `VID:0x${info.usbVendorId.toString(16)}` : 'USB-CDC';
      setStatus(false, '校验主板中...');
      log(`🔍 已打开串口 (${vidStr})，正在校验 CanMV K230 MicroPython 握手...\n`, 'sys');
      readLoop();

      // v4.2.2: 强制握手校验，杜绝误连电脑自带无效 COM 口
      const probe = await verifyK230Handshake(2000);
      if (!probe.ok) {
        log('❌ 主板校验失败：该串口未返回 CanMV K230 MicroPython 响应！\n👉 已自动断开连接。请确认：\n  1) 选择的是 CanMV K230 对应的 USB 串口（非电脑自带 COM1 / 蓝牙串口）；\n  2) 主板已通过 Type-C 数据线正常供电并开机。\n', 'error');
        await disconnect();
        if (typeof window.showToast === 'function') {
          window.showToast('未检测到 CanMV K230 响应，已自动断开，请重新选择正确串口');
        }
        return false;
      }

      setStatus(true, `已连接 K230 (${vidStr})`);
      log(`✅ 校验通过！已稳定连接到 CanMV K230 串口 (115200 bps · ${vidStr})\n`, 'sys');
      log('💡 提示：支持「▶ 运行」、「⚡ 下载自启 (/sdcard/main.py)」以及「📂 主板文件管理」。\n', 'sys');
      return true;
    } catch (err) {
      const msg = String(err && err.message || err);
      if (msg.includes('No port selected')) {
        log('ℹ️ 已取消串口选择。\n', 'sys');
      } else if (msg.includes('Failed to open') || msg.includes('in use') || msg.includes('Access')) {
        log('❌ 串口打开失败：该 COM 口正被其他软件占用！\n👉 请先关闭 CanMV IDE、Thonny、VS Code 或串口助手后再重试。\n', 'error');
      } else {
        log('❌ 串口连接失败：' + msg + '\n👉 请确认已安装 USB 驱动，且数据线支持数据传输。\n', 'error');
      }
      setStatus(false, '未连接');
      return false;
    }
  }

  let camStreamBuf = '';
  function processLiveStreamChunk(chunk) {
    if (!camStreamBuf && !chunk.includes('@')) {
      log(chunk, 'rx');
      return;
    }
    camStreamBuf += chunk;
    // 1. 解析摄像头 JPEG 帧: @@K230_CAM_START@@<b64>@@K230_CAM_END@@
    while (true) {
      // 0. 自动识别 WiFi MJPEG 视频流地址: @@K230_WIFI_URL@@http://...@@
      let wIdx = camStreamBuf.indexOf('@@K230_WIFI_URL@@');
      while (wIdx !== -1) {
        const wEnd = camStreamBuf.indexOf('@@', wIdx + 17);
        if (wEnd === -1) break;
        const url = camStreamBuf.slice(wIdx + 17, wEnd).trim();
        if (url && window.K230CameraViewer && window.K230CameraViewer.setWifiUrl) {
          window.K230CameraViewer.setWifiUrl(url, true);
        }
        camStreamBuf = camStreamBuf.slice(0, wIdx) + camStreamBuf.slice(wEnd + 2);
        wIdx = camStreamBuf.indexOf('@@K230_WIFI_URL@@');
      }
      const sIdx = camStreamBuf.indexOf('@@K230_CAM_START@@');
      const aIdx = camStreamBuf.indexOf('@@K230_AI_BOX@@');
      const nextIdx = (sIdx === -1) ? aIdx : (aIdx === -1 ? sIdx : Math.min(sIdx, aIdx));
      if (nextIdx === -1) {
        // 保留尾部可能被截断的标记前缀（从末尾 18 字节内第一个 '@' 起保留，防 @@K230_CAM_START@ 拆包泄露）
        const tailStart = Math.max(0, camStreamBuf.length - 18);
        const keep = camStreamBuf.indexOf('@', tailStart);
        if (keep !== -1) {
          const safeOut = camStreamBuf.slice(0, keep);
          if (safeOut) log(safeOut, 'rx');
          camStreamBuf = camStreamBuf.slice(keep);
        } else {
          if (camStreamBuf) log(camStreamBuf, 'rx');
          camStreamBuf = '';
        }
        break;
      }
      if (nextIdx > 0) {
        log(camStreamBuf.slice(0, nextIdx), 'rx');
        camStreamBuf = camStreamBuf.slice(nextIdx);
      }
      if (camStreamBuf.startsWith('@@K230_CAM_START@@')) {
        const eIdx = camStreamBuf.indexOf('@@K230_CAM_END@@', 18);
        if (eIdx === -1) {
          if (camStreamBuf.length > 180000) camStreamBuf = ''; // 防止异常残帧占内存
          break;
        }
        const b64 = camStreamBuf.slice(18, eIdx);
        camStreamBuf = camStreamBuf.slice(eIdx + 16).replace(/^\r?\n/, '');
        if (window.K230CameraViewer && window.K230CameraViewer.onFrame) {
          window.K230CameraViewer.onFrame(b64);
        }
      } else if (camStreamBuf.startsWith('@@K230_AI_BOX@@')) {
        const eIdx = camStreamBuf.indexOf('@@', 15);
        if (eIdx === -1) {
          if (camStreamBuf.length > 16000) camStreamBuf = '';
          break;
        }
        const rawJson = camStreamBuf.slice(15, eIdx);
        camStreamBuf = camStreamBuf.slice(eIdx + 2).replace(/^\r?\n/, '');
        try {
          const boxes = JSON.parse(rawJson);
          if (window.K230CameraViewer && window.K230CameraViewer.onAiBoxes) {
            window.K230CameraViewer.onAiBoxes(boxes);
          }
        } catch (_) {}
      }
    }
  }

  async function readLoop() {
    try {
      while (port && port.readable && keepReading) {
        reader = port.readable.getReader();
        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value) {
              const text = decoder.decode(value, { stream: true });
              if (captureActive) {
                captureBuf += text;
                if (captureMatcher && captureMatcher(captureBuf)) {
                  const res = captureResolver;
                  const out = captureBuf;
                  captureResolver = null;
                  captureMatcher = null;
                  if (res) res(out);
                }
              } else {
                processLiveStreamChunk(text);
              }
            }
          }
        } finally {
          reader.releaseLock();
        }
      }
    } catch (err) {
      if (keepReading) {
        log('\n⚠️ 串口通信中断：' + (err.message || err) + '\n', 'error');
      }
    } finally {
      if (port) {
        try { if (writer) writer.releaseLock(); } catch {}
        try { await port.close(); } catch {}
      }
      port = null;
      writer = null;
      reader = null;
      keepReading = false;
      captureActive = false;
      setStatus(false, '未连接');
    }
  }

  async function disconnect() {
    keepReading = false;
    captureActive = false;
    try { if (reader) { await reader.cancel(); reader = null; } } catch {}
    try { if (writer) { writer.releaseLock(); writer = null; } } catch {}
    try { if (port) { await port.close(); port = null; } } catch {}
    log('\n🔌 已断开 K230 串口连接。\n', 'sys');
    setStatus(false, '未连接');
  }

  async function writeBytesRaw(bytes) {
    if (!writer) throw new Error('尚未连接 K230 串口');
    const chunkSize = 128;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      await writer.write(bytes.slice(i, i + chunkSize));
      await sleep(10);
    }
  }

  async function writeRaw(str) {
    if (!writer) {
      log('⚠️ 请先点击顶部「🔌 连接主板」选择 CanMV K230 的 COM 口。\n', 'error');
      return false;
    }
    await writeBytesRaw(encoder.encode(str));
    return true;
  }

  function waitForPattern(matcherFn, timeoutMs = 4000) {
    return new Promise((resolve, reject) => {
      if (matcherFn(captureBuf)) {
        resolve(captureBuf);
        return;
      }
      const timer = setTimeout(() => {
        captureMatcher = null;
        captureResolver = null;
        reject(new Error('等待主板响应超时，请确认主板已上电且处于 MicroPython 固件模式（可按一下板上 RST 键重试）'));
      }, timeoutMs);

      captureMatcher = matcherFn;
      captureResolver = (buf) => {
        clearTimeout(timer);
        resolve(buf);
      };
    });
  }

  // ==================== 2. 工业级 MicroPython Raw REPL 协议引擎 ====================
  // v4.2.3: 参照 MicroPython 官方 mpremote/pyboard.py 的工业级 Raw REPL 切入序列
  // 彻底解决 K230 第二遍下发时因仍在 Raw REPL 或 PipeLine/MediaManager 正在 finally 释放导致无法进入 Raw REPL 的问题
  async function enterRawRepl() {
    captureActive = true;
    captureBuf = '';
    for (let attempt = 0; attempt < 4; attempt++) {
      // Step 1: 连续发送 Ctrl+C 中断当前运行中的脚本（含 while True / AI 视觉循环）
      await writeBytesRaw(new Uint8Array([0x0d, 0x03, 0x03]));
      await sleep(attempt === 0 ? 280 : 500);

      // Step 2: 若上次停留在 Raw REPL 状态，先发 Ctrl+B 退回普通 REPL，并再次 Ctrl+C 等待 K230 finally 清理完毕
      await writeBytesRaw(new Uint8Array([0x02]));
      await sleep(140);
      await writeBytesRaw(new Uint8Array([0x03, 0x03, 0x0d]));
      await sleep(attempt === 0 ? 260 : 450);

      // Step 3: 清空缓冲后发送 CR + Ctrl+A 切入 Raw REPL
      captureBuf = '';
      await writeBytesRaw(new Uint8Array([0x0d, 0x01]));
      try {
        await waitForPattern((b) => b.includes('raw REPL; CTRL-B to exit') && b.includes('>'), 2200);
        captureBuf = '';
        return;
      } catch {
        // 第 3 次仍未响应时，尝试发一次软复位 Ctrl+D（普通 REPL 下）释放卡死的媒体/视觉管线
        if (attempt === 2) {
          await writeBytesRaw(new Uint8Array([0x02, 0x0d, 0x04]));
          await sleep(900);
        }
      }
    }
    captureActive = false;
    throw new Error('无法进入 K230 Raw REPL，请检查是否选择了正确的 REPL COM 口，或按主板 RST 键后重试');
  }

  async function exitRawRepl() {
    try {
      await writeBytesRaw(new Uint8Array([0x02])); // Ctrl+B 回到普通 REPL
      await sleep(60);
    } finally {
      captureActive = false;
      captureBuf = '';
    }
  }

  /**
   * 在 Raw REPL 中执行一段短指令并精确分离 stdout / stderr（不会弄乱用户终端）
   */
  async function execRaw(pyCode, timeoutMs = 8000) {
    captureBuf = '';
    await writeBytesRaw(encoder.encode(pyCode));
    await writeBytesRaw(new Uint8Array([0x04])); // Ctrl+D 执行

    // Raw REPL 响应格式: OK<stdout>\x04<stderr>\x04>
    const raw = await waitForPattern((b) => {
      const idxOk = b.indexOf('OK');
      if (idxOk === -1) return false;
      const rest = b.slice(idxOk + 2);
      const firstEot = rest.indexOf('\x04');
      if (firstEot === -1) return false;
      const secondEot = rest.indexOf('\x04', firstEot + 1);
      return secondEot !== -1;
    }, timeoutMs);

    const idxOk = raw.indexOf('OK');
    const rest = raw.slice(idxOk + 2);
    const firstEot = rest.indexOf('\x04');
    const secondEot = rest.indexOf('\x04', firstEot + 1);
    const stdout = rest.slice(0, firstEot);
    const stderr = rest.slice(firstEot + 1, secondEot);
    captureBuf = '';
    if (stderr && stderr.trim()) {
      throw new Error(stderr.trim());
    }
    return stdout;
  }

  // ==================== 3. 临时运行 (RAM) & 长期运行 (烧录 /sdcard/main.py) ====================
  async function sendCtrlC() {
    captureActive = false;
    await writeRaw('\x03\x03');
    log('\n⏹ [已发送 Ctrl+C 停止主板当前程序]\n', 'sys');
  }

  async function sendCtrlD() {
    captureActive = false;
    await writeRaw('\x04');
    log('\n🔄 [已发送 Ctrl+D 软复位重启主板]\n', 'sys');
  }

  /**
   * 临时运行（RAM Run）：不覆盖 /sdcard/main.py，通过 Raw REPL 精准投递后立即切回实时日志流
   */
  async function runCode(code) {
    if (demoMode && !writer) {
      log('\n✨ [演示模式] 模拟在 CanMV K230 RAM 中临时运行程序（未修改 /sdcard/main.py）...\nHello CanMV K230!\n', 'sys');
      return;
    }
    if (!writer) {
      log('⚠️ 请先点击顶部「🔌 连接主板」连接 CanMV K230 串口后再运行。\n', 'error');
      return;
    }
    return withLock(async () => {
      log('\n🚀 [临时运行] 正在通过 Raw REPL 下发程序到 K230 内存执行（不修改 main.py）...\n', 'sys');
      try {
        await enterRawRepl();
        const payload = encoder.encode(code);
        for (let off = 0; off < payload.length; off += 256) {
          await writeBytesRaw(payload.subarray(off, off + 256));
          if (off + 256 < payload.length) await sleep(8);
        }
        // 解除静默捕获，让主板运行时的实时 print() 和任何英文报错直接流入串口终端与中英排错医生！
        captureActive = false;
        captureBuf = '';
        await writeBytesRaw(new Uint8Array([0x04])); // Ctrl+D 立即执行
        log('▶️ 程序已启动！实时输出如下（点击「⏹ 停止」可随时中断）：\n', 'sys');
      } catch (err) {
        captureActive = false;
        log('❌ 下发运行失败：' + err.message + '\n', 'error');
      }
    });
  }

  function bytesToBase64(uint8) {
    let bin = '';
    const step = 0x8000;
    for (let i = 0; i < uint8.length; i += step) {
      bin += String.fromCharCode.apply(null, uint8.subarray(i, i + step));
    }
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const clean = b64.replace(/\s+/g, '');
    const bin = atob(clean);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  /**
   * 写入任意文件到 K230（Base64 分块无损写入 + 字节数强校验 + 进度回调）
   */
  async function fsWriteFile(remotePath, dataOrString, onProgress) {
    const path = normPath(remotePath);
    const bytes = typeof dataOrString === 'string' ? encoder.encode(dataOrString) : new Uint8Array(dataOrString);

    if (demoMode && !writer) {
      demoFS[path] = { isDir: false, content: typeof dataOrString === 'string' ? dataOrString : decoder.decode(bytes) };
      if (onProgress) onProgress(100);
      return { ok: true, size: bytes.length };
    }
    if (!writer) throw new Error('请先连接 CanMV K230 主板串口');

    return withLock(async () => {
      await enterRawRepl();
      try {
        const pyPath = JSON.stringify(path);
        // 打开目标文件
        await execRaw(`import ubinascii, os\n_kf = open(${pyPath}, "wb")\n`);
        const chunkBytes = 512; // 每次 512 字节原数据 -> 684 字节 Base64，安全不溢出
        const total = Math.max(1, bytes.length);
        for (let offset = 0; offset < bytes.length; offset += chunkBytes) {
          const slice = bytes.subarray(offset, offset + chunkBytes);
          const b64 = bytesToBase64(slice);
          await execRaw(`_kf.write(ubinascii.a2b_base64("${b64}"))\n`, 6000);
          if (onProgress) onProgress(Math.min(99, Math.round(((offset + slice.length) / total) * 100)));
        }
        // 关闭并同步刷盘 + 校验文件大小
        const statOut = await execRaw(
          `_kf.close()\ntry:\n    os.sync()\nexcept Exception:\n    pass\nprint(os.stat(${pyPath})[6])\n`
        );
        const writtenSize = parseInt(statOut.trim(), 10);
        if (onProgress) onProgress(100);
        if (!isNaN(writtenSize) && writtenSize !== bytes.length) {
          throw new Error(`写入校验不一致（期望 ${bytes.length}B，实际 ${writtenSize}B），请检查 SD 卡空间`);
        }
        return { ok: true, size: bytes.length };
      } finally {
        await exitRawRepl();
      }
    });
  }

  /**
   * 烧录到 /sdcard/main.py 实现断电长期自动运行
   */
  async function uploadToMainPy(code, autoReboot = true) {
    if (demoMode && !writer) {
      demoFS['/sdcard/main.py'] = { isDir: false, content: code };
      log('\n✨ [演示模式] 已模拟将代码写入 /sdcard/main.py（共 ' + encoder.encode(code).length + ' 字节）！\n', 'sys');
      return true;
    }
    if (!writer) {
      log('⚠️ 请先点击顶部「🔌 连接主板」连接 CanMV K230 串口后再烧录。\n', 'error');
      return false;
    }
    log('\n⚡ [下载长期运行] 正在分块无损写入 /sdcard/main.py ...\n', 'sys');
    try {
      let lastPct = -1;
      const res = await fsWriteFile('/sdcard/main.py', code, (pct) => {
        if (pct === 100 || pct - lastPct >= 25) {
          lastPct = pct;
          log(`   ↳ 写入进度：${pct}%\n`, 'sys');
        }
      });
      log(`✅ 已成功烧录并校验 /sdcard/main.py（${res.size} 字节）！断电重新上电也会自动运行。\n`, 'sys');
      if (autoReboot) {
        log('🔄 正在软复位 K230 并自动启动 main.py ...\n', 'sys');
        await writeRaw('\x04');
      }
      return true;
    } catch (err) {
      log('❌ 烧录 /sdcard/main.py 失败：' + err.message + '\n', 'error');
      return false;
    }
  }

  // ==================== 4. 板载文件系统 & SD 卡完整 CRUD API ====================
  async function fsListDir(dirPath = '/sdcard') {
    const path = normPath(dirPath);

    if (demoMode && !writer) {
      const items = [];
      const prefix = path === '/' ? '/' : path + '/';
      const seen = new Set();
      for (const [k, v] of Object.entries(demoFS)) {
        if (k === path || !k.startsWith(prefix)) continue;
        const rest = k.slice(prefix.length);
        if (!rest || rest.includes('/')) continue;
        if (seen.has(rest)) continue;
        seen.add(rest);
        items.push({
          name: rest,
          path: k,
          isDir: !!v.isDir,
          size: v.isDir ? 0 : encoder.encode(v.content || '').length
        });
      }
      items.sort((a, b) => (a.isDir === b.isDir ? a.name.localeCompare(b.name) : a.isDir ? -1 : 1));
      return { path, items, freeMB: '14820.5 MB (演示SD卡)' };
    }

    if (!writer) throw new Error('尚未连接 CanMV K230 主板');

    return withLock(async () => {
      await enterRawRepl();
      try {
        const pyPath = JSON.stringify(path);
        const script = `
import os, json
_p = ${pyPath}
_res = []
for _n in os.listdir(_p):
    _fp = (_p.rstrip('/') + '/' + _n) if _p != '/' else ('/' + _n)
    try:
        _st = os.stat(_fp)
        _is_dir = bool(_st[0] & 0x4000)
        _sz = 0 if _is_dir else _st[6]
    except Exception:
        _is_dir = False
        _sz = 0
    _res.append({"name": _n, "path": _fp, "isDir": _is_dir, "size": _sz})
_free = ""
try:
    _sv = os.statvfs(_p)
    _free = "{:.1f} MB 可用".format((_sv[0] * _sv[3]) / 1048576.0)
except Exception:
    pass
print(json.dumps({"path": _p, "items": _res, "freeMB": _free}))
`;
        const out = await execRaw(script, 8000);
        const parsed = JSON.parse(out.trim());
        parsed.items.sort((a, b) => (a.isDir === b.isDir ? a.name.localeCompare(b.name) : a.isDir ? -1 : 1));
        return parsed;
      } finally {
        await exitRawRepl();
      }
    });
  }

  async function fsReadFile(remotePath) {
    const path = normPath(remotePath);
    if (demoMode && !writer) {
      const entry = demoFS[path];
      if (!entry || entry.isDir) throw new Error('演示文件不存在：' + path);
      const bytes = encoder.encode(entry.content || '');
      return { path, bytes, text: entry.content || '' };
    }
    if (!writer) throw new Error('尚未连接 CanMV K230 主板');

    return withLock(async () => {
      await enterRawRepl();
      try {
        const pyPath = JSON.stringify(path);
        const script = `
import ubinascii
with open(${pyPath}, "rb") as _f:
    while True:
        _b = _f.read(576)
        if not _b:
            break
        print(ubinascii.b2a_base64(_b).decode().strip())
`;
        const out = await execRaw(script, 15000);
        const bytes = base64ToBytes(out);
        let text = '';
        try { text = decoder.decode(bytes); } catch { text = '[二进制文件，请下载到电脑查看]'; }
        return { path, bytes, text };
      } finally {
        await exitRawRepl();
      }
    });
  }

  async function fsMkdir(remotePath) {
    const path = normPath(remotePath);
    if (demoMode && !writer) {
      demoFS[path] = { isDir: true };
      return true;
    }
    if (!writer) throw new Error('尚未连接 CanMV K230 主板');
    return withLock(async () => {
      await enterRawRepl();
      try {
        await execRaw(`import os\nos.mkdir(${JSON.stringify(path)})\n`);
        return true;
      } finally {
        await exitRawRepl();
      }
    });
  }

  async function fsRename(oldPath, newPath) {
    const o = normPath(oldPath), n = normPath(newPath);
    if (demoMode && !writer) {
      if (!demoFS[o]) throw new Error('源文件不存在');
      demoFS[n] = demoFS[o];
      delete demoFS[o];
      // 若为文件夹则同步迁移子项
      const prefix = o + '/';
      for (const k of Object.keys(demoFS)) {
        if (k.startsWith(prefix)) {
          demoFS[n + k.slice(o.length)] = demoFS[k];
          delete demoFS[k];
        }
      }
      return true;
    }
    if (!writer) throw new Error('尚未连接 CanMV K230 主板');
    return withLock(async () => {
      await enterRawRepl();
      try {
        await execRaw(`import os\nos.rename(${JSON.stringify(o)}, ${JSON.stringify(n)})\n`);
        return true;
      } finally {
        await exitRawRepl();
      }
    });
  }

  async function fsDelete(remotePath) {
    const path = normPath(remotePath);
    if (path === '/' || path === '/sdcard' || path === '/data') {
      throw new Error('为保护系统，不允许删除根目录、/sdcard 或 /data 挂载点');
    }
    if (demoMode && !writer) {
      delete demoFS[path];
      const prefix = path + '/';
      for (const k of Object.keys(demoFS)) {
        if (k.startsWith(prefix)) delete demoFS[k];
      }
      return true;
    }
    if (!writer) throw new Error('尚未连接 CanMV K230 主板');
    return withLock(async () => {
      await enterRawRepl();
      try {
        const script = `
import os
def _rm_r(p):
    st = os.stat(p)
    if st[0] & 0x4000:
        for fn in os.listdir(p):
            _rm_r(p.rstrip('/') + '/' + fn)
        os.rmdir(p)
    else:
        os.remove(p)
_rm_r(${JSON.stringify(path)})
`;
        await execRaw(script, 10000);
        return true;
      } finally {
        await exitRawRepl();
      }
    });
  }

  async function fsRunFile(remotePath) {
    const path = normPath(remotePath);
    if (demoMode && !writer) {
      log(`\n✨ [演示模式] 模拟运行主板文件 ${path} ...\n`, 'sys');
      return;
    }
    if (!writer) throw new Error('尚未连接 CanMV K230 主板');
    return withLock(async () => {
      log(`\n▶️ 正在主板运行文件：${path} ...\n`, 'sys');
      await enterRawRepl();
      const cmd = `exec(open(${JSON.stringify(path)}, "r").read(), {"__name__": "__main__"})\n`;
      await writeBytesRaw(encoder.encode(cmd));
      captureActive = false;
      captureBuf = '';
      await writeBytesRaw(new Uint8Array([0x04]));
    });
  }

  return {
    init(opts) {
      onLogCallback = opts.onLog;
      onStatusCallback = opts.onStatus;
    },
    setDemoMode(flag) {
      demoMode = !!flag;
    },
    isDemoMode: () => demoMode && !writer,
    isSupported,
    isConnected: () => !!writer,
    connect,
    disconnect,
    writeRaw,
    sendCtrlC,
    sendCtrlD,
    runCode,
    uploadToMainPy,
    fsListDir,
    fsReadFile,
    fsWriteFile,
    fsMkdir,
    fsRename,
    fsDelete,
    fsRunFile
  };
})();
