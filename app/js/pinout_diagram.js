/**
 * 01Studio CanMV K230 商业级「结合主板实物的 40-Pin 引脚图」渲染器
 * 居中绘制真实比例的 CanMV K230 主板轮廓与 2x20 物理排针，
 * 左侧引出奇数针脚 (Pin 1, 3, 5 ... 39)，右侧引出偶数针脚 (Pin 2, 4, 6 ... 40)，
 * 彩色功能标签 + 引线一一对应，支持类型筛选、点击/悬停高亮与电气安全提示。
 */
window.K230PinoutDiagram = (function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const LEGEND = [
    { key: 'ALL',   label: '全部 40Pin', color: '#334155' },
    { key: 'PWR5',  label: '5V 电源',    color: '#ef4444' },
    { key: 'PWR33', label: '3.3V 电源',  color: '#f97316' },
    { key: 'GND',   label: 'GND 地线',   color: '#475569' },
    { key: 'GPIO',  label: '数字 GPIO',  color: '#10b981' },
    { key: 'PWM',   label: 'PWM 调速',   color: '#a855f7' },
    { key: 'ADC',   label: 'ADC 模拟',   color: '#d97706' },
    { key: 'I2C',   label: 'I2C 总线',   color: '#0284c7' },
    { key: 'UART',  label: 'UART 串口',  color: '#2563eb' },
    { key: 'SPI',   label: 'SPI 总线',   color: '#0d9488' }
  ];

  function shortTag(p) {
    if (p.type === 'PWR5') return '5V 电源';
    if (p.type === 'PWR33') return '3.3V 电源';
    if (p.type === 'GND') return 'GND 地线';
    if (p.type === 'ADC') return p.label + (p.adcCh === '2' || p.adcCh === '3' ? ' (≤1.8V)' : ' (≤3.6V)');
    if (p.type === 'PWM') return `PWM${p.pwmCh} · ${p.label}`;
    if (p.type === 'I2C') return p.pin === 3 ? 'I2C2_SDA · IO12' : 'I2C2_SCL · IO11';
    if (p.type === 'UART') return p.pin === 8 ? 'UART1_TX · IO3' : 'UART1_RX · IO4';
    if (p.type === 'SPI') return p.role.split('/')[0].trim() + ' · ' + p.label;
    return p.label;
  }

  function matchesFilter(p, filter) {
    if (!filter || filter === 'ALL') return true;
    if (p.type === filter) return true;
    return Array.isArray(p.alt) && p.alt.includes(filter);
  }

  /**
   * 在指定容器中渲染完整的“主板实物 + 两侧引线 40-Pin 引脚图”
   */
  function render(containerEl, opts = {}) {
    if (!containerEl || !window.K230_PINOUT) return;
    const data = window.K230_PINOUT;
    const pins = data.PINS;
    const colors = data.TYPE_COLORS;
    const onSelect = opts.onSelect || null;
    const activeFilter = opts.filter || 'ALL';
    const selectedPin = opts.selectedPin || null;

    // SVG 逻辑画布：宽 820，高 610（20行，每行 26px，居中为竖置 K230 主板轮廓与 2x20 排针）
    const W = 820, H = 600;
    const rowH = 26;
    const startY = 46;
    const cx = W / 2; // 410

    // 主板实物轮廓（竖向展示，排针居于主板左侧/中央便于左右对称引线）
    const pcbX = cx - 96, pcbY = 20, pcbW = 192, pcbH = 556;
    const hdrX = cx - 32, hdrY = 30, hdrW = 64, hdrH = 532;

    let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="${SVG_NS}" style="width:100%;height:auto;max-height:100%;display:block;user-select:none;">
      <defs>
        <linearGradient id="pdPcbGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#17335c" />
          <stop offset="100%" stop-color="#0a1830" />
        </linearGradient>
        <linearGradient id="pdMetal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e2e8f0" />
          <stop offset="100%" stop-color="#94a3b8" />
        </linearGradient>
      </defs>`;

    // 1. 中央 CanMV K230 实物轮廓背景
    svg += `
      <rect x="${pcbX}" y="${pcbY}" width="${pcbW}" height="${pcbH}" rx="18" fill="url(#pdPcbGrad)" stroke="#334155" stroke-width="2" />
      <rect x="${pcbX + 8}" y="${pcbY + 8}" width="${pcbW - 16}" height="${pcbH - 16}" rx="12" fill="none" stroke="rgba(226,232,240,0.16)" stroke-width="1" />
      <!-- 四角镀金安装孔 -->
      <circle cx="${pcbX + 18}" cy="${pcbY + 18}" r="6" fill="#f59e0b" /><circle cx="${pcbX + 18}" cy="${pcbY + 18}" r="3" fill="#0f172a" />
      <circle cx="${pcbX + pcbW - 18}" cy="${pcbY + 18}" r="6" fill="#f59e0b" /><circle cx="${pcbX + pcbW - 18}" cy="${pcbY + 18}" r="3" fill="#0f172a" />
      <circle cx="${pcbX + 18}" cy="${pcbY + pcbH - 18}" r="6" fill="#f59e0b" /><circle cx="${pcbX + 18}" cy="${pcbY + pcbH - 18}" r="3" fill="#0f172a" />
      <circle cx="${pcbX + pcbW - 18}" cy="${pcbY + pcbH - 18}" r="6" fill="#f59e0b" /><circle cx="${pcbX + pcbW - 18}" cy="${pcbY + pcbH - 18}" r="3" fill="#0f172a" />

      <!-- 顶部 Type-C 接口方位示意（帮学生一眼分清 Pin 1 在哪一端！） -->
      <rect x="${cx - 24}" y="${pcbY - 5}" width="48" height="14" rx="4" fill="url(#pdMetal)" stroke="#475569" stroke-width="1.2" />
      <text x="${cx}" y="${pcbY - 9}" fill="#64748b" font-size="10" font-weight="700" text-anchor="middle" font-family="-apple-system,sans-serif">▲ 靠近 Type-C 接口端 (Pin 1 / Pin 2 起始)</text>

      <!-- 主板右侧元件剪影（K230 芯片与 SD 卡方位参考） -->
      <rect x="${pcbX + pcbW - 48}" y="${pcbY + 190}" width="32" height="64" rx="5" fill="#111827" stroke="#475569" stroke-width="1" opacity="0.85" />
      <text x="${pcbX + pcbW - 32}" y="${pcbY + 226}" fill="#38bdf8" font-size="9" font-weight="800" text-anchor="middle" font-family="monospace">K230</text>
      <rect x="${pcbX + pcbW - 44}" y="${pcbY + 420}" width="28" height="44" rx="4" fill="url(#pdMetal)" opacity="0.7" />
      <text x="${pcbX + pcbW - 30}" y="${pcbY + 445}" fill="#0f172a" font-size="8.5" font-weight="800" text-anchor="middle">SD</text>

      <!-- 中央 2x20 黑色物理排针座 -->
      <rect x="${hdrX}" y="${hdrY}" width="${hdrW}" height="${hdrH}" rx="7" fill="#090e18" stroke="#475569" stroke-width="1.4" />
    `;

    // 2. 绘制 20 行 × 左右双列（共 40 根针脚 + 引线 + 彩色功能胶囊）
    for (let row = 0; row < 20; row++) {
      const cy = startY + row * rowH;
      const oddP = pins[row * 2];     // 1, 3, 5 ... 39（左侧）
      const evenP = pins[row * 2 + 1];// 2, 4, 6 ... 40（右侧）

      // --- 左侧奇数针脚 ---
      const oddMatch = matchesFilter(oddP, activeFilter);
      const oddCol = colors[oddP.type] || '#64748b';
      const oddSel = selectedPin === oddP.pin;
      const oddOpacity = oddMatch ? '1' : '0.22';
      const oddPinX = cx - 14;
      const oddPillW = 196;
      const oddPillX = 16;

      svg += `
        <g class="pd-pin-group" data-pin="${oddP.pin}" opacity="${oddOpacity}" style="cursor:pointer;">
          <!-- 引线 -->
          <line x1="${oddPillX + oddPillW}" y1="${cy}" x2="${oddPinX - 7}" y2="${cy}" stroke="${oddSel ? '#007aff' : oddCol}" stroke-width="${oddSel ? 2.4 : 1.4}" stroke-dasharray="${oddSel ? '' : '3 2'}" />
          <!-- 左侧彩色标签胶囊 -->
          <rect x="${oddPillX}" y="${cy - 10}" width="${oddPillW}" height="20" rx="10" fill="${oddSel ? '#007aff' : '#ffffff'}" stroke="${oddSel ? '#007aff' : oddCol}" stroke-width="${oddSel ? 2 : 1.3}" />
          <!-- 左侧功能色块条 -->
          <rect x="${oddPillX + oddPillW - 32}" y="${cy - 10}" width="32" height="20" rx="10" fill="${oddCol}" />
          <text x="${oddPillX + oddPillW - 16}" y="${cy + 3.8}" fill="#ffffff" font-size="10.5" font-weight="800" text-anchor="middle" font-family="monospace">${oddP.pin}</text>
          <text x="${oddPillX + oddPillW - 40}" y="${cy + 3.8}" fill="${oddSel ? '#ffffff' : '#0f172a'}" font-size="11" font-weight="700" text-anchor="end" font-family="-apple-system,PingFang SC,sans-serif">${shortTag(oddP)}</text>
          <!-- 物理镀金排针 -->
          <circle cx="${oddPinX}" cy="${cy}" r="${oddSel ? 7.5 : 6}" fill="${oddSel ? '#38bdf8' : oddCol}" stroke="#ffffff" stroke-width="${oddSel ? 2 : 1}" />
          <rect x="${oddPinX - 2}" y="${cy - 2}" width="4" height="4" rx="0.8" fill="#fef08a" />
        </g>`;

      // --- 右侧偶数针脚 ---
      const evenMatch = matchesFilter(evenP, activeFilter);
      const evenCol = colors[evenP.type] || '#64748b';
      const evenSel = selectedPin === evenP.pin;
      const evenOpacity = evenMatch ? '1' : '0.22';
      const evenPinX = cx + 14;
      const evenPillW = 196;
      const evenPillX = W - 16 - evenPillW;

      svg += `
        <g class="pd-pin-group" data-pin="${evenP.pin}" opacity="${evenOpacity}" style="cursor:pointer;">
          <!-- 引线 -->
          <line x1="${evenPinX + 7}" y1="${cy}" x2="${evenPillX}" y2="${cy}" stroke="${evenSel ? '#007aff' : evenCol}" stroke-width="${evenSel ? 2.4 : 1.4}" stroke-dasharray="${evenSel ? '' : '3 2'}" />
          <!-- 右侧彩色标签胶囊 -->
          <rect x="${evenPillX}" y="${cy - 10}" width="${evenPillW}" height="20" rx="10" fill="${evenSel ? '#007aff' : '#ffffff'}" stroke="${evenSel ? '#007aff' : evenCol}" stroke-width="${evenSel ? 2 : 1.3}" />
          <!-- 右侧序号色块 -->
          <rect x="${evenPillX}" y="${cy - 10}" width="32" height="20" rx="10" fill="${evenCol}" />
          <text x="${evenPillX + 16}" y="${cy + 3.8}" fill="#ffffff" font-size="10.5" font-weight="800" text-anchor="middle" font-family="monospace">${evenP.pin}</text>
          <text x="${evenPillX + 40}" y="${cy + 3.8}" fill="${evenSel ? '#ffffff' : '#0f172a'}" font-size="11" font-weight="700" text-anchor="start" font-family="-apple-system,PingFang SC,sans-serif">${shortTag(evenP)}</text>
          <!-- 物理镀金排针 -->
          <circle cx="${evenPinX}" cy="${cy}" r="${evenSel ? 7.5 : 6}" fill="${evenSel ? '#38bdf8' : evenCol}" stroke="#ffffff" stroke-width="${evenSel ? 2 : 1}" />
          <rect x="${evenPinX - 2}" y="${cy - 2}" width="4" height="4" rx="0.8" fill="#fef08a" />
        </g>`;
    }

    svg += '</svg>';
    containerEl.innerHTML = svg;

    // 绑定每根针脚的悬停与点击事件
    containerEl.querySelectorAll('.pd-pin-group').forEach((g) => {
      const pinNum = Number(g.getAttribute('data-pin'));
      const info = data.byPin(pinNum);
      if (!info) return;
      g.addEventListener('click', () => {
        if (onSelect) onSelect(info, true);
      });
      g.addEventListener('mouseenter', () => {
        if (onSelect) onSelect(info, false);
      });
    });
  }

  return {
    LEGEND,
    render
  };
})();
