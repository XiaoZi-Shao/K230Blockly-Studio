/**
 * K230Blockly Studio v5.0.0 — 串口实时多通道波形绘图器 (Serial Plotter)
 * 纯 2D Canvas 商业级示波器：
 *   - 自动解析 `key:val`、`key=val`、CSV 逗号分隔、空格分隔多通道数值
 *   - 自动过滤 @@K230_CAM_START@@ 等图传协议帧与普通文本日志
 *   - 自适应 Y 轴量程、网格刻度、多通道图例开关、暂停/清屏/窗口点数/导出 CSV
 */
window.K230SerialPlotter = (function () {
  'use strict';

  const COLORS = [
    '#38bdf8', '#22c55e', '#f59e0b', '#f43f5e',
    '#a855f7', '#14b8a6', '#fb7185', '#eab308'
  ];

  let wrapEl = null;
  let canvas = null;
  let ctx = null;
  let legendEl = null;
  let metaEl = null;
  let btnToggle = null;
  let btnPause = null;
  let btnClear = null;
  let btnExport = null;
  let selWindow = null;

  let isOpen = false;
  let paused = false;
  let maxPoints = 200;
  let lineBuf = '';
  let sampleIndex = 0;
  let rafId = null;
  let dirty = true;

  // channels: Map<name, { name, color, visible, data: number[], last: number }>
  const channels = new Map();
  let csvRows = []; // [{ idx, time, values: {ch: val} }]

  function getOrCreateChannel(name) {
    if (!channels.has(name)) {
      const idx = channels.size % COLORS.length;
      channels.set(name, {
        name,
        color: COLORS[idx],
        visible: true,
        data: [],
        last: 0
      });
      renderLegend();
    }
    return channels.get(name);
  }

  /**
   * 解析单行串口文本，返回 { key: number } 或 null
   */
  function parseLine(rawLine) {
    if (!rawLine || typeof rawLine !== 'string') return null;
    const line = rawLine.trim();
    if (!line || line.length > 400) return null;
    // 忽略协议帧、REPL 提示符、报错堆栈、纯中文提示
    if (line.includes('@@K230_') || line.startsWith('>>>') || line.startsWith('Traceback') || line.startsWith('File ')) {
      return null;
    }

    const out = {};
    let count = 0;

    // 1) 优先匹配 key:val 或 key=val 键值对（支持中文或英文键名）
    const kvRe = /([A-Za-z_\u4e00-\u9fa5][A-Za-z0-9_\-\u4e00-\u9fa5]{0,18})\s*[:=]\s*([-+]?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?)/g;
    let m;
    while ((m = kvRe.exec(line)) !== null) {
      const val = parseFloat(m[2]);
      if (Number.isFinite(val)) {
        out[m[1]] = val;
        count++;
      }
    }
    if (count > 0) return out;

    // 2) 纯数值 CSV / 空格 / 制表符分隔（如 "24.5, 58.2, 612" 或 "100 200"）
    if (/^[-+]?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?(?:\s*[,;\t ]\s*[-+]?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?){0,7}$/.test(line)) {
      const parts = line.split(/[,;\t ]+/).filter(Boolean);
      for (let i = 0; i < parts.length; i++) {
        const val = parseFloat(parts[i]);
        if (Number.isFinite(val)) {
          out['CH' + (i + 1)] = val;
          count++;
        }
      }
      if (count > 0) return out;
    }

    return null;
  }

  function pushSample(kv) {
    if (!kv || paused) return;
    sampleIndex++;
    const keys = Object.keys(kv);
    for (const k of keys) {
      const ch = getOrCreateChannel(k);
      ch.last = kv[k];
      ch.data.push(kv[k]);
      if (ch.data.length > maxPoints) {
        ch.data.splice(0, ch.data.length - maxPoints);
      }
    }
    csvRows.push({
      idx: sampleIndex,
      t: new Date().toISOString().slice(11, 23),
      values: { ...kv }
    });
    if (csvRows.length > 2000) csvRows.shift();
    dirty = true;
    updateLegendValues();
    if (metaEl) metaEl.textContent = `${channels.size} 通道 · ${sampleIndex} 帧`;
  }

  function feedText(chunk) {
    if (!chunk || typeof chunk !== 'string') return;
    lineBuf += chunk;
    if (lineBuf.length > 8192) lineBuf = lineBuf.slice(-4096);
    const lines = lineBuf.split(/\r?\n/);
    lineBuf = lines.pop() || '';
    for (const line of lines) {
      const parsed = parseLine(line);
      if (parsed) pushSample(parsed);
    }
  }

  function renderLegend() {
    if (!legendEl) return;
    if (channels.size === 0) {
      legendEl.innerHTML = '<span class="plotter-empty-hint">发送如 <code>temp:25.3, hum:60</code> 或纯数字即可绘制实时波形</span>';
      return;
    }
    const frag = document.createDocumentFragment();
    channels.forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'plotter-ch-pill' + (ch.visible ? ' active' : ' muted');
      btn.dataset.ch = ch.name;
      btn.innerHTML = `<span class="plotter-ch-dot" style="background:${ch.color}"></span><span class="plotter-ch-name">${escapeHtml(ch.name)}</span><strong class="plotter-ch-val">${formatNum(ch.last)}</strong>`;
      btn.addEventListener('click', () => {
        ch.visible = !ch.visible;
        btn.classList.toggle('active', ch.visible);
        btn.classList.toggle('muted', !ch.visible);
        dirty = true;
      });
      frag.appendChild(btn);
    });
    legendEl.innerHTML = '';
    legendEl.appendChild(frag);
  }

  function updateLegendValues() {
    if (!legendEl) return;
    channels.forEach((ch) => {
      const el = legendEl.querySelector(`.plotter-ch-pill[data-ch="${CSS.escape ? CSS.escape(ch.name) : ch.name}"] .plotter-ch-val`);
      if (el) el.textContent = formatNum(ch.last);
    });
  }

  function formatNum(v) {
    if (!Number.isFinite(v)) return '0';
    return Math.abs(v) >= 100 ? v.toFixed(1) : v.toFixed(2).replace(/\.00$/, '');
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function draw() {
    if (!canvas || !ctx || !isOpen) return;
    if (!dirty) return;
    dirty = false;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(240, Math.round(rect.width || 360));
    const cssH = Math.max(130, Math.round(rect.height || 156));
    if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
      canvas.width = cssW * dpr;
      canvas.height = cssH * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    const w = cssW, h = cssH;

    // 深色示波器背景
    ctx.fillStyle = '#0b1220';
    ctx.fillRect(0, 0, w, h);

    const padL = 42, padR = 10, padT = 12, padB = 18;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    // 计算当前可见通道的全局 Y 范围
    let minY = Infinity, maxY = -Infinity;
    let hasData = false;
    channels.forEach((ch) => {
      if (!ch.visible || !ch.data.length) return;
      hasData = true;
      for (let i = 0; i < ch.data.length; i++) {
        const v = ch.data[i];
        if (v < minY) minY = v;
        if (v > maxY) maxY = v;
      }
    });
    if (!hasData) {
      minY = 0; maxY = 100;
    } else if (Math.abs(maxY - minY) < 1e-6) {
      minY -= 1; maxY += 1;
    } else {
      const span = maxY - minY;
      minY -= span * 0.1;
      maxY += span * 0.1;
    }

    // 网格与 Y 轴刻度
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px "Consolas", "Microsoft YaHei UI", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const ySteps = 4;
    for (let i = 0; i <= ySteps; i++) {
      const ratio = i / ySteps;
      const y = padT + plotH * ratio;
      const val = maxY - (maxY - minY) * ratio;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(formatNum(val), padL - 5, y);
    }

    const xSteps = 6;
    for (let i = 0; i <= xSteps; i++) {
      const x = padL + (plotW * i) / xSteps;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
    }

    // 绘制各通道曲线
    if (!hasData) {
      ctx.fillStyle = '#64748b';
      ctx.font = '11.5px "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('等待串口数值数据（如 print("temp:", 26.5, "hum:", 58)）', padL + plotW / 2, padT + plotH / 2);
    } else {
      channels.forEach((ch) => {
        if (!ch.visible || ch.data.length === 0) return;
        const arr = ch.data;
        const n = arr.length;
        ctx.save();
        ctx.strokeStyle = ch.color;
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const x = padL + (n === 1 ? plotW : (i / Math.max(1, maxPoints - 1)) * plotW + ((maxPoints - n) / Math.max(1, maxPoints - 1)) * plotW);
          const y = padT + ((maxY - arr[i]) / (maxY - minY)) * plotH;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // 最新点高亮发光圆点
        const lx = padL + plotW;
        const ly = padT + ((maxY - arr[n - 1]) / (maxY - minY)) * plotH;
        ctx.fillStyle = ch.color;
        ctx.beginPath();
        ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    // 底部状态标尺
    ctx.fillStyle = '#64748b';
    ctx.font = '10px "Consolas", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`窗口: ${maxPoints} 点${paused ? ' · 已暂停' : ''}`, padL, h - 6);
    ctx.restore();
  }

  function loop() {
    if (!isOpen) {
      rafId = null;
      return;
    }
    draw();
    rafId = requestAnimationFrame(loop);
  }

  function setOpen(open) {
    isOpen = !!open;
    if (wrapEl) wrapEl.hidden = !isOpen;
    if (btnToggle) btnToggle.classList.toggle('active', isOpen);
    dirty = true;
    if (isOpen && !rafId) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function clear() {
    channels.clear();
    csvRows = [];
    sampleIndex = 0;
    lineBuf = '';
    dirty = true;
    renderLegend();
    if (metaEl) metaEl.textContent = '0 通道 · 0 帧';
  }

  function exportCsv() {
    if (!csvRows.length) return;
    const chNames = Array.from(channels.keys());
    const header = ['index', 'time', ...chNames].join(',');
    const body = csvRows.map((r) => [r.idx, r.t, ...chNames.map((k) => (r.values[k] !== undefined ? r.values[k] : ''))].join(','));
    const csv = '\uFEFF' + [header, ...body].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `K230_Plotter_${Date.now()}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function init() {
    wrapEl = document.getElementById('serialPlotterWrap');
    canvas = document.getElementById('serialPlotterCanvas');
    ctx = canvas ? canvas.getContext('2d') : null;
    legendEl = document.getElementById('plotterLegend');
    metaEl = document.getElementById('plotterMeta');
    btnToggle = document.getElementById('btnTogglePlotter');
    btnPause = document.getElementById('btnPlotterPause');
    btnClear = document.getElementById('btnPlotterClear');
    btnExport = document.getElementById('btnPlotterExport');
    selWindow = document.getElementById('selPlotterWindow');

    if (btnToggle) {
      btnToggle.addEventListener('click', () => setOpen(!isOpen));
    }
    if (btnPause) {
      btnPause.addEventListener('click', () => {
        paused = !paused;
        btnPause.textContent = paused ? '继续' : '暂停';
        btnPause.classList.toggle('active', paused);
        dirty = true;
      });
    }
    if (btnClear) btnClear.addEventListener('click', clear);
    if (btnExport) btnExport.addEventListener('click', exportCsv);
    if (selWindow) {
      selWindow.addEventListener('change', () => {
        maxPoints = Math.max(50, Math.min(1000, parseInt(selWindow.value, 10) || 200));
        channels.forEach((ch) => {
          if (ch.data.length > maxPoints) ch.data.splice(0, ch.data.length - maxPoints);
        });
        dirty = true;
      });
    }
    renderLegend();
  }

  function getStats() {
    const chList = [];
    channels.forEach((ch) => chList.push({ name: ch.name, count: ch.data.length, last: ch.last, visible: ch.visible }));
    return { isOpen, paused, sampleIndex, maxPoints, channels: chList };
  }

  return {
    init,
    feedText,
    parseLine,
    setOpen,
    isOpen: () => isOpen,
    clear,
    exportCsv,
    getStats
  };
})();
