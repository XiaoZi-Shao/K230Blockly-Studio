/**
 * 01Studio CanMV K230 精雕高清矢量主板舞台（商业级稳定零屏闪版）
 * - 零 WebGL、零常驻 requestAnimationFrame、零滤镜重绘闪烁
 * - 100% 锐利正视图矢量硬件工艺：深蓝哑光 PCB、铜箔走线、贴片阻容、晶振、镀金定位孔、40根独立可交互排针
 * - 接入电脑 Type-C 后平稳滑入插头并点亮翡翠绿指示光环与 PWR/IO52 指示灯
 */
window.K230Board3D = (function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  class K230Board3D {
    constructor(containerEl) {
      this.container = containerEl;
      this.connected = false;
      this.highlightedPin = null;
      this.pinNodes = {};

      K230Board3D._active = this;
      this._init();
    }

    _init() {
      if (!this.container) return;
      this.container.innerHTML = this._buildSvgMarkup();
      this.svg = this.container.querySelector('#k230RefinedSvg');
      this.pinLayer = this.svg.querySelector('#pinInteractiveLayer');
      this.pinHighlightGroup = this.svg.querySelector('#pinHighlightGroup');
      this.pinHaloCircle = this.svg.querySelector('#pinHaloCircle');
      this.pinBadgeRect = this.svg.querySelector('#pinBadgeRect');
      this.pinBadgeText = this.svg.querySelector('#pinBadgeText');

      this._populate40Pins();
      this._bindHotspots();
    }

    _buildSvgMarkup() {
      return `
      <svg id="k230RefinedSvg" class="k230-refined-svg" viewBox="0 0 440 232" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block;user-select:none;">
        <defs>
          <linearGradient id="rfPcbGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#17335c" />
            <stop offset="50%" stop-color="#0f2342" />
            <stop offset="100%" stop-color="#09172e" />
          </linearGradient>
          <linearGradient id="rfChipGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#293445" />
            <stop offset="100%" stop-color="#111827" />
          </linearGradient>
          <linearGradient id="rfMetalGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f1f5f9" />
            <stop offset="40%" stop-color="#cbd5e1" />
            <stop offset="70%" stop-color="#94a3b8" />
            <stop offset="100%" stop-color="#e2e8f0" />
          </linearGradient>
          <linearGradient id="rfGoldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fde047" />
            <stop offset="60%" stop-color="#f59e0b" />
            <stop offset="100%" stop-color="#b45309" />
          </linearGradient>
          <radialGradient id="rfTypecGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#34d399" stop-opacity="0.9" />
            <stop offset="60%" stop-color="#10b981" stop-opacity="0.35" />
            <stop offset="100%" stop-color="#10b981" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="rfBlueGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#60a5fa" stop-opacity="0.95" />
            <stop offset="100%" stop-color="#3b82f6" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="rfRedGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f87171" stop-opacity="0.9" />
            <stop offset="100%" stop-color="#ef4444" stop-opacity="0" />
          </radialGradient>
        </defs>

        <style>
          .rf-cable { transform: translateX(-60px); opacity: 0; transition: transform 0.4s ease-out, opacity 0.3s; }
          .rf-connected .rf-cable { transform: translateX(0); opacity: 1; }
          .rf-typec-halo { opacity: 0; transition: opacity 0.35s; }
          .rf-connected .rf-typec-halo { opacity: 1; }
          .rf-pwr-halo { opacity: 0; transition: opacity 0.3s; }
          .rf-connected .rf-pwr-halo { opacity: 1; }
          .rf-pwr-core { fill: #475569; transition: fill 0.3s; }
          .rf-connected .rf-pwr-core { fill: #ef4444; }
          .rf-blue-halo { opacity: 0; transition: opacity 0.3s; }
          .rf-connected .rf-blue-halo { opacity: 0.9; }
          .rf-blue-core { fill: #334155; transition: fill 0.3s; }
          .rf-connected .rf-blue-core { fill: #38bdf8; }
          .rf-hotspot { cursor: pointer; }
          .rf-pin-hit { cursor: pointer; }
          .rf-pin-hit:hover .rf-pin-sq { stroke: #38bdf8; stroke-width: 1.3; }
        </style>

        <!-- 接入电脑时滑入的白色 Type-C 插头与数据线 -->
        <g class="rf-cable">
          <path d="M 0 116 L 46 116" stroke="#e2e8f0" stroke-width="9" stroke-linecap="round" />
          <path d="M 0 116 L 46 116" stroke="#34d399" stroke-width="2.2" stroke-dasharray="6 4" />
          <rect x="38" y="103" width="28" height="26" rx="6" fill="#f8fafc" stroke="#10b981" stroke-width="1.6" />
          <rect x="46" y="112" width="12" height="8" rx="3" fill="#10b981" />
        </g>

        <!-- PCB 底板（无 SVG filter，杜绝核显重绘屏闪） -->
        <rect x="68" y="21" width="332" height="196" rx="15" fill="rgba(15,23,42,0.22)" />
        <rect x="66" y="17" width="332" height="194" rx="15" fill="url(#rfPcbGrad)" stroke="#334155" stroke-width="1.6" />
        <rect x="74" y="25" width="316" height="178" rx="10" fill="none" stroke="rgba(226,232,240,0.18)" stroke-width="1" />

        <!-- 精细铜箔走线 -->
        <g stroke="rgba(56, 189, 248, 0.14)" stroke-width="1.15" fill="none">
          <path d="M 110 73 L 155 73 L 166 84 L 188 84" />
          <path d="M 110 81 L 150 81 L 161 92 L 188 92" />
          <path d="M 110 89 L 145 89 L 156 100 L 188 100" />
          <path d="M 264 94 L 288 94 L 298 84 L 348 84" />
          <path d="M 264 104 L 292 104 L 302 94 L 348 94" />
          <path d="M 264 127 L 284 127 L 294 137 L 304 137" />
        </g>

        <!-- 四角镀金安装孔 -->
        <g>
          <circle cx="84" cy="35" r="6.8" fill="url(#rfGoldGrad)" /><circle cx="84" cy="35" r="3.6" fill="#0b1528" />
          <circle cx="380" cy="35" r="6.8" fill="url(#rfGoldGrad)" /><circle cx="380" cy="35" r="3.6" fill="#0b1528" />
          <circle cx="84" cy="193" r="6.8" fill="url(#rfGoldGrad)" /><circle cx="84" cy="193" r="3.6" fill="#0b1528" />
          <circle cx="380" cy="193" r="6.8" fill="url(#rfGoldGrad)" /><circle cx="380" cy="193" r="3.6" fill="#0b1528" />
        </g>

        <!-- 顶部 40-Pin (2×20) 排针底座 -->
        <g>
          <rect x="108" y="24" width="248" height="28" rx="4.5" fill="#090e18" stroke="#475569" stroke-width="1.1" />
          <text x="114" y="61" fill="#94a3b8" font-size="7.5" font-weight="700" font-family="monospace">1</text>
          <text x="232" y="61" fill="#94a3b8" font-size="7.5" font-weight="700" text-anchor="middle" font-family="monospace">40-PIN GPIO / PWM / I2C / UART / ADC</text>
          <text x="348" y="61" fill="#94a3b8" font-size="7.5" font-weight="700" text-anchor="end" font-family="monospace">39/40</text>
          <g id="pinInteractiveLayer"></g>
        </g>

        <!-- SMD 贴片阻容与晶振 -->
        <g fill="#b45309" stroke="#cbd5e1" stroke-width="0.6">
          <rect x="164" y="83" width="6" height="3" rx="0.6" />
          <rect x="164" y="91" width="6" height="3" rx="0.6" />
          <rect x="164" y="99" width="6" height="3" rx="0.6" />
          <rect x="164" y="107" width="6" height="3" rx="0.6" />
          <rect x="158" y="127" width="14" height="9" rx="1.5" fill="url(#rfMetalGrad)" stroke="#64748b" stroke-width="0.8" />
        </g>

        <!-- Kendryte K230 BGA AI 主控 -->
        <g class="rf-hotspot" data-tip="Kendryte K230 双核 RISC-V AI 视觉主控芯片：支持 MicroPython 编程、物联网与实时视觉识别">
          <rect x="182" y="74" width="76" height="76" rx="7" fill="url(#rfChipGrad)" stroke="#64748b" stroke-width="1.3" />
          <rect x="189" y="81" width="62" height="62" rx="4.5" fill="#0f172a" stroke="rgba(56,189,248,0.45)" stroke-width="0.9" />
          <circle cx="195" cy="87" r="2.2" fill="#94a3b8" />
          <text x="220" y="108" fill="#f8fafc" font-size="13.5" font-weight="800" text-anchor="middle" font-family="monospace">K230</text>
          <text x="220" y="122" fill="#38bdf8" font-size="8" font-weight="700" text-anchor="middle" font-family="monospace">CanMV AI</text>
          <text x="220" y="134" fill="#64748b" font-size="6.8" font-weight="600" text-anchor="middle">01Studio</text>
        </g>

        <!-- LPDDR4 内存 -->
        <g class="rf-hotspot" data-tip="512MB 高速 LPDDR4 运行内存：保障摄像头视觉算法与多任务程序流畅运行">
          <rect x="268" y="75" width="32" height="44" rx="4" fill="#181f2c" stroke="#475569" stroke-width="1" />
          <text x="284" y="95" fill="#cbd5e1" font-size="6.8" font-weight="700" text-anchor="middle" font-family="monospace">DDR4</text>
          <text x="284" y="105" fill="#64748b" font-size="6" text-anchor="middle" font-family="monospace">512M</text>
        </g>

        <!-- Wi-Fi 2.4GHz 模块 -->
        <g class="rf-hotspot" data-tip="板载 2.4GHz Wi-Fi 无线模块：支持联网、NTP 对时、MQTT 通信与云端平台数据上传">
          <rect x="308" y="75" width="38" height="34" rx="4" fill="url(#rfMetalGrad)" stroke="#64748b" stroke-width="1" />
          <text x="327" y="91" fill="#0f172a" font-size="8" font-weight="800" text-anchor="middle">WiFi</text>
          <text x="327" y="101" fill="#334155" font-size="6.4" font-weight="700" text-anchor="middle" font-family="monospace">2.4G</text>
          <rect x="314" y="112" width="26" height="7" rx="1.8" fill="#f8fafc" stroke="#f59e0b" stroke-width="1" />
        </g>

        <!-- CSI 摄像头接口 -->
        <g class="rf-hotspot" data-tip="MIPI CSI 摄像头接口：直连高清摄像头进行拍照、颜色识别与扫码视觉实验">
          <rect x="364" y="71" width="20" height="62" rx="3" fill="#f1f5f9" stroke="#475569" stroke-width="1.1" />
          <rect x="368" y="76" width="6" height="52" rx="1.2" fill="#1e293b" />
          <text x="360" y="105" fill="#94a3b8" font-size="7" font-weight="700" text-anchor="end" font-family="monospace">CSI</text>
        </g>

        <!-- TF / SD 卡槽 -->
        <g class="rf-hotspot" data-tip="TF / SD 卡槽 (/sdcard)：存放 main.py 自启程序与 data.csv 实验数据，可在下方「主板文件」增删改查">
          <rect x="304" y="137" width="52" height="44" rx="4.5" fill="url(#rfMetalGrad)" stroke="#64748b" stroke-width="1.1" />
          <line x1="308" y1="145" x2="352" y2="145" stroke="rgba(15,23,42,0.18)" stroke-width="1" />
          <text x="330" y="163" fill="#0f172a" font-size="8.5" font-weight="800" text-anchor="middle">SD 卡槽</text>
          <text x="330" y="174" fill="#475569" font-size="6.2" font-weight="700" text-anchor="middle" font-family="monospace">/sdcard</text>
        </g>

        <!-- USB Type-C 接口 -->
        <g class="rf-hotspot" data-tip="USB Type-C 供电与 MicroPython REPL 串口：接入电脑后绿灯点亮，支持临时运行、下载自启和文件管理">
          <circle cx="76" cy="116" r="28" fill="url(#rfTypecGlow)" class="rf-typec-halo" />
          <rect x="59" y="99" width="30" height="34" rx="5.5" fill="url(#rfMetalGrad)" stroke="#475569" stroke-width="1.4" />
          <rect x="64" y="106" width="17" height="20" rx="3" fill="#0f172a" />
          <rect x="69" y="113" width="8" height="6" rx="1.8" fill="#94a3b8" />
          <text x="95" y="119" fill="#e2e8f0" font-size="8" font-weight="800" font-family="monospace">TYPE-C</text>
        </g>

        <!-- PWR 红灯 & IO52 蓝灯 -->
        <g class="rf-hotspot" data-tip="板载电源红灯 PWR 与用户蓝灯 LED (GPIO52)：连接供电后红灯常亮，蓝灯可由积木控制">
          <circle cx="114" cy="148" r="10" fill="url(#rfRedGlow)" class="rf-pwr-halo" />
          <circle cx="114" cy="148" r="4" class="rf-pwr-core" stroke="#64748b" stroke-width="0.8" />
          <text x="123" y="151" fill="#cbd5e1" font-size="7.2" font-weight="700" font-family="monospace">PWR</text>

          <circle cx="114" cy="167" r="11" fill="url(#rfBlueGlow)" class="rf-blue-halo" />
          <circle cx="114" cy="167" r="4.2" class="rf-blue-core" stroke="#60a5fa" stroke-width="0.9" />
          <text x="123" y="170" fill="#93c5fd" font-size="7.2" font-weight="700" font-family="monospace">LED(IO52)</text>
        </g>

        <!-- RST / KEY 按键 -->
        <g class="rf-hotspot" data-tip="物理按键：按 RST 重启主板运行 /sdcard/main.py；KEY 连接 GPIO21">
          <rect x="190" y="171" width="26" height="17" rx="4" fill="#334155" stroke="#94a3b8" stroke-width="1" />
          <circle cx="203" cy="179.5" r="4.2" fill="#f8fafc" />
          <text x="203" y="198" fill="#94a3b8" font-size="7.2" font-weight="700" text-anchor="middle" font-family="monospace">RST</text>

          <rect x="230" y="171" width="26" height="17" rx="4" fill="#334155" stroke="#94a3b8" stroke-width="1" />
          <circle cx="243" cy="179.5" r="4.2" fill="#fbbf24" />
          <text x="243" y="198" fill="#94a3b8" font-size="7.2" font-weight="700" text-anchor="middle" font-family="monospace">KEY</text>
        </g>

        <text x="104" y="197" fill="#94a3b8" font-size="8.2" font-weight="800" font-family="-apple-system, sans-serif">01Studio CanMV-K230</text>

        <!-- 针脚高亮指示层 -->
        <g id="pinHighlightGroup" style="display:none;pointer-events:none;">
          <circle id="pinHaloCircle" cx="0" cy="0" r="7" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="2" />
          <rect id="pinBadgeRect" x="0" y="0" width="46" height="15" rx="7.5" fill="#0284c7" stroke="#e0f2fe" stroke-width="0.9" />
          <text id="pinBadgeText" x="0" y="0" fill="#ffffff" font-size="8.2" font-weight="800" text-anchor="middle" font-family="-apple-system, sans-serif">Pin 1</text>
        </g>
      </svg>`;
    }

    _populate40Pins() {
      if (!this.pinLayer) return;
      const startX = 117.5;
      const stepX = 12.05;
      const rowEvenY = 32.5;
      const rowOddY = 43.5;

      for (let col = 0; col < 20; col++) {
        const px = startX + col * stepX;
        [
          { num: col * 2 + 2, py: rowEvenY },
          { num: col * 2 + 1, py: rowOddY }
        ].forEach(({ num, py }) => {
          const info = window.K230_PINOUT ? window.K230_PINOUT.byPin(num) : null;
          let fill = '#fbbf24';
          if (info && (info.type === 'PWR5' || info.type === 'PWR33')) fill = '#f87171';
          else if (info && info.type === 'GND') fill = '#94a3b8';

          const g = document.createElementNS(SVG_NS, 'g');
          g.setAttribute('class', 'rf-pin-hit');

          const hit = document.createElementNS(SVG_NS, 'circle');
          hit.setAttribute('cx', px);
          hit.setAttribute('cy', py);
          hit.setAttribute('r', '5.5');
          hit.setAttribute('fill', 'transparent');

          const sq = document.createElementNS(SVG_NS, 'rect');
          sq.setAttribute('class', 'rf-pin-sq');
          sq.setAttribute('x', px - 2.6);
          sq.setAttribute('y', py - 2.6);
          sq.setAttribute('width', '5.2');
          sq.setAttribute('height', '5.2');
          sq.setAttribute('rx', '1.1');
          sq.setAttribute('fill', fill);

          g.appendChild(hit);
          g.appendChild(sq);

          g.addEventListener('mouseenter', () => {
            this.highlightPin(num);
            const tip = document.getElementById('boardTip');
            if (info && tip) {
              tip.textContent = `Pin ${info.pin} (${info.label})：${info.role}` + (info.warn ? ` — ${info.warn}` : '');
            }
          });
          this.pinLayer.appendChild(g);
          this.pinNodes[num] = { x: px, y: py, info };
        });
      }
    }

    _bindHotspots() {
      const tip = document.getElementById('boardTip');
      this.svg.querySelectorAll('.rf-hotspot').forEach((el) => {
        el.addEventListener('mouseenter', () => {
          if (tip) tip.textContent = el.getAttribute('data-tip');
        });
        el.addEventListener('mouseleave', () => {
          if (!tip) return;
          tip.textContent = this.connected
            ? 'CanMV K230 已通过 Type-C 接入，可直接临时运行、下载自启或管理板载文件'
            : '悬停主板接口或 40 根排针可查看硬件说明，点击顶部「连接主板」接入设备';
        });
      });
    }

    setConnected(isConnected) {
      this.connected = !!isConnected;
      if (this.svg) this.svg.classList.toggle('rf-connected', this.connected);
    }

    setView() {}

    highlightPin(pinNum) {
      this.highlightedPin = pinNum ? parseInt(pinNum, 10) : null;
      if (!this.pinHighlightGroup) return;
      const node = this.highlightedPin ? this.pinNodes[this.highlightedPin] : null;
      if (!node) {
        this.pinHighlightGroup.style.display = 'none';
        return;
      }
      this.pinHighlightGroup.style.display = 'block';
      this.pinHaloCircle.setAttribute('cx', node.x);
      this.pinHaloCircle.setAttribute('cy', node.y);
      const bw = 46;
      const bx = Math.max(72, Math.min(392 - bw, node.x - bw / 2));
      this.pinBadgeRect.setAttribute('x', bx);
      this.pinBadgeRect.setAttribute('y', 55);
      this.pinBadgeRect.setAttribute('width', bw);
      this.pinBadgeText.setAttribute('x', bx + bw / 2);
      this.pinBadgeText.setAttribute('y', 65.5);
      this.pinBadgeText.textContent = `Pin ${this.highlightedPin}`;
    }

    dispose() {}
  }

  K230Board3D.highlightPin = function (pinNum) {
    if (K230Board3D._active) K230Board3D._active.highlightPin(pinNum);
  };

  return K230Board3D;
})();
