/**
 * 01Studio CanMV K230 实拍级正反面交互式硬件舞台 (v3.9)
 * - 基于真实 01Studio CanMV K230 正面/背面高清硬件渲染图 + 精准交互热区叠加
 * - 支持一键翻转正面/背面视图，悬停任意接口、芯片或 40-Pin 物理排针即时显示引脚定义
 * - 接入 Type-C 后自动点亮电源红灯、GPIO52 蓝灯与 Type-C 翡翠绿连接光环
 */
window.K230Board3D = (function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  class K230Board3D {
    constructor(containerEl) {
      this.container = containerEl;
      this.connected = false;
      this.side = 'front';
      this.highlightedPin = null;
      this.pinNodes = {};

      K230Board3D._active = this;
      this._init();
    }

    _init() {
      if (!this.container) return;
      this.container.innerHTML = this._buildMarkup();
      this.svg = this.container.querySelector('#k230PhotoSvg');
      this.frontLayer = this.svg.querySelector('#layerFront');
      this.backLayer = this.svg.querySelector('#layerBack');
      this.pinLayer = this.svg.querySelector('#pinInteractiveLayer');
      this.pinHighlightGroup = this.svg.querySelector('#pinHighlightGroup');
      this.pinHaloCircle = this.svg.querySelector('#pinHaloCircle');
      this.pinBadgeRect = this.svg.querySelector('#pinBadgeRect');
      this.pinBadgeText = this.svg.querySelector('#pinBadgeText');

      this._populate40Pins();
      this._bindHotspots();
    }

    _buildMarkup() {
      return `
      <svg id="k230PhotoSvg" class="k230-photo-svg" viewBox="84 96 732 488" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block;user-select:none;">
        <defs>
          <radialGradient id="phTypecGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#34d399" stop-opacity="0.95" />
            <stop offset="55%" stop-color="#10b981" stop-opacity="0.4" />
            <stop offset="100%" stop-color="#10b981" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="phBlueGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#60a5fa" stop-opacity="0.98" />
            <stop offset="100%" stop-color="#3b82f6" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="phRedGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f87171" stop-opacity="0.95" />
            <stop offset="100%" stop-color="#ef4444" stop-opacity="0" />
          </radialGradient>
        </defs>

        <style>
          .ph-hotspot { fill: transparent; stroke: transparent; stroke-width: 2.2; cursor: pointer; transition: fill 0.15s, stroke 0.15s; rx: 8; }
          .ph-hotspot:hover { fill: rgba(56, 189, 248, 0.18); stroke: rgba(56, 189, 248, 0.92); }
          .ph-pin-hit { cursor: pointer; }
          .ph-pin-sq { fill: transparent; stroke: transparent; stroke-width: 1.8; transition: stroke 0.12s, fill 0.12s; }
          .ph-pin-hit:hover .ph-pin-sq { fill: rgba(56, 189, 248, 0.35); stroke: #38bdf8; }
          .ph-led-halo { opacity: 0; transition: opacity 0.35s ease; pointer-events: none; }
          .rf-connected .ph-led-halo { opacity: 1; }
          .ph-side-layer { transition: opacity 0.22s ease; }
        </style>

        <!-- ==================== 正面视图 ==================== -->
        <g id="layerFront" class="ph-side-layer">
          <image href="assets/k230_front.jpg" x="0" y="0" width="900" height="675" preserveAspectRatio="xMidYMid meet" />

          <!-- 连接电脑后亮起的真实状态指示光环 -->
          <g class="ph-led-halo">
            <!-- Type-C 接入绿光 -->
            <circle cx="766" cy="326" r="46" fill="url(#phTypecGlow)" />
            <!-- PWR 电源红灯 -->
            <circle cx="754" cy="274" r="14" fill="url(#phRedGlow)" />
            <circle cx="754" cy="274" r="4" fill="#ef4444" />
            <!-- LED (GPIO52) 板载蓝灯 -->
            <circle cx="619" cy="465" r="18" fill="url(#phBlueGlow)" />
            <circle cx="619" cy="465" r="4.5" fill="#60a5fa" />
          </g>

          <!-- 正面真实硬件交互热区 -->
          <rect class="ph-hotspot" x="174" y="114" width="68" height="42" data-tip="KEY 用户按键：默认低电平有效（板载可编程按键）" />
          <rect class="ph-hotspot" x="262" y="116" width="136" height="66" data-tip="MIPI CSI1 接口：2-Lane 高速摄像头扩展排线座" />
          <rect class="ph-hotspot" x="412" y="116" width="82" height="142" data-tip="MIPI CSI2 (GC2093)：板载 200 万像素高清摄像头，支持机器视觉与 KPU AI 推理" />
          <rect class="ph-hotspot" x="506" y="116" width="136" height="66" data-tip="MIPI CSI0 接口：2-Lane 摄像头扩展排线座" />
          <rect class="ph-hotspot" x="660" y="114" width="68" height="42" data-tip="RST 硬件复位按键：按下立即重启 CanMV K230 系统" />

          <rect class="ph-hotspot" x="103" y="172" width="106" height="128" data-tip="HDMI 高清视频输出：最高支持 1080P@60fps 实时画面与 AI 识别框输出" />
          <rect class="ph-hotspot" x="106" y="314" width="122" height="122" data-tip="USB 2.0 HOST 接口：可外接 U 盘、键盘、鼠标或 USB 摄像头" />
          <rect class="ph-hotspot" x="108" y="450" width="128" height="62" data-tip="3.5mm 音频接口：支持 WAV 语音播报输出与麦克风音频采集" />
          <rect class="ph-hotspot" x="168" y="520" width="42" height="42" data-tip="板载麦克风 (Mic)：支持 16kHz 语音录制与声学实验" />

          <rect class="ph-hotspot" x="630" y="172" width="110" height="106" data-tip="Fn-Link 2.4G Wi-Fi 模块：支持 STA/AP 模式、HTTP、MQTT 与云端同步" />
          <rect class="ph-hotspot" x="762" y="190" width="38" height="68" data-tip="2.4G 陶瓷天线：提供稳定的 2.4GHz Wi-Fi 无线连接" />
          <rect class="ph-hotspot" x="722" y="286" width="76" height="82" data-tip="Type-C 接口：5V 供电 + USB 虚拟串口 (115200 bps) 连接电脑运行与烧录" />
          <rect class="ph-hotspot" x="656" y="380" width="128" height="128" data-tip="MicroSD 卡槽：存放 CanMV 固件、main.py 自启程序、.kmodel AI 模型与 WAV 音频" />

          <rect class="ph-hotspot" x="342" y="288" width="88" height="124" data-tip="1GB LPDDR4 高速内存：保障多路摄像头与 AI 神经网络流畅推理" />
          <rect class="ph-hotspot" x="472" y="294" width="112" height="114" data-tip="Canaan Kendryte K230：双核 RISC-V (1.6GHz + 800MHz) + 第三代 KPU AI 加速器" />
          <rect class="ph-hotspot" x="488" y="460" width="94" height="40" data-tip="BOOT 启动模式按键：按住上电可进入固件刷机模式" />
          <rect class="ph-hotspot" x="598" y="454" width="44" height="48" data-tip="板载蓝灯 LED (GPIO52)：支持积木直接点亮、闪烁或指示 Wi-Fi 状态" />
          <rect class="ph-hotspot" x="246" y="518" width="70" height="48" data-tip="UART Debug 6-Pin：CPU0 / CPU1 底层调试串口" />

          <!-- 40-Pin 物理排针交互层 -->
          <g id="pinInteractiveLayer"></g>

          <!-- 选中排针高亮光环与浮动标签 -->
          <g id="pinHighlightGroup" style="display:none;pointer-events:none;">
            <circle id="pinHaloCircle" cx="0" cy="0" r="14" fill="rgba(56, 189, 248, 0.35)" stroke="#38bdf8" stroke-width="2.5" />
            <rect id="pinBadgeRect" x="0" y="484" width="68" height="24" rx="12" fill="#0ea5e9" stroke="#ffffff" stroke-width="1.5" />
            <text id="pinBadgeText" x="0" y="500" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700" font-family="system-ui, sans-serif">Pin 1</text>
          </g>
        </g>

        <!-- ==================== 背面视图 ==================== -->
        <g id="layerBack" class="ph-side-layer" style="display:none;">
          <image href="assets/k230_back.jpg" x="0" y="0" width="900" height="675" preserveAspectRatio="xMidYMid meet" />

          <rect class="ph-hotspot" x="684" y="182" width="62" height="112" data-tip="MIPI DSI (4-Lane) + 电容触摸接口：直连 01Studio 2.4寸 / 3.5寸 触摸屏" />
          <rect class="ph-hotspot" x="106" y="404" width="66" height="94" data-tip="UART / I2C XH-1.25-4P 接口：含 GND、3V3、GPIO12(RX2/SDA)、GPIO11(TX2/SCL)" />
          <rect class="ph-hotspot" x="166" y="514" width="420" height="48" data-tip="40-Pin 背面焊盘阵列：对应正面 1~40 号标准双排针" />
          <rect class="ph-hotspot" x="580" y="482" width="84" height="36" data-tip="UART Debug 背面丝印：TX3/RX3/GND 与 TX0/RX0/GND" />
        </g>
      </svg>`;
    }

    _populate40Pins() {
      if (!this.pinLayer) return;
      // 真实 CanMV K230 正面底部 40-Pin 排针：右侧为 Pin 1(上)/Pin 2(下)，向左依次到 Pin 39(上)/Pin 40(下)
      const rightStartX = 729;
      const stepX = 20.65;
      const rowOddY = 531;  // 上排：1, 3, 5 ... 39
      const rowEvenY = 553; // 下排：2, 4, 6 ... 40

      for (let col = 0; col < 20; col++) {
        const px = rightStartX - col * stepX;
        [
          { num: col * 2 + 1, py: rowOddY },
          { num: col * 2 + 2, py: rowEvenY }
        ].forEach(({ num, py }) => {
          const info = window.K230_PINOUT ? window.K230_PINOUT.byPin(num) : null;
          const g = document.createElementNS(SVG_NS, 'g');
          g.setAttribute('class', 'ph-pin-hit');

          const sq = document.createElementNS(SVG_NS, 'rect');
          sq.setAttribute('class', 'ph-pin-sq');
          sq.setAttribute('x', (px - 9.2).toFixed(1));
          sq.setAttribute('y', (py - 9.2).toFixed(1));
          sq.setAttribute('width', '18.4');
          sq.setAttribute('height', '18.4');
          sq.setAttribute('rx', '3');

          g.appendChild(sq);
          g.addEventListener('mouseenter', () => {
            this.highlightPin(num);
            const tip = document.getElementById('boardTip');
            if (info && tip) {
              tip.textContent = `Pin ${info.pin} (${info.label})：${info.role}` + (info.warn ? ` — ${info.warn}` : '');
            }
          });
          g.addEventListener('mouseleave', () => {
            this.highlightPin(null);
            this._resetTip();
          });
          this.pinLayer.appendChild(g);
          this.pinNodes[num] = { x: px, y: py, info };
        });
      }
    }

    _resetTip() {
      const tip = document.getElementById('boardTip');
      if (!tip) return;
      tip.textContent = this.connected
        ? 'CanMV K230 已连接，支持运行、下载自启与文件管理'
        : '悬停主板接口或 40-Pin 排针查看引脚定义';
    }

    _bindHotspots() {
      const tip = document.getElementById('boardTip');
      this.svg.querySelectorAll('.ph-hotspot').forEach((el) => {
        el.addEventListener('mouseenter', () => {
          if (tip) tip.textContent = el.getAttribute('data-tip');
        });
        el.addEventListener('mouseleave', () => {
          this._resetTip();
        });
      });
      this.svg.addEventListener('mouseleave', () => {
        this.highlightPin(null);
        this._resetTip();
      });
    }

    setSide(side) {
      this.side = side === 'back' ? 'back' : 'front';
      if (this.frontLayer) this.frontLayer.style.display = this.side === 'front' ? 'block' : 'none';
      if (this.backLayer) this.backLayer.style.display = this.side === 'back' ? 'block' : 'none';
      const tip = document.getElementById('boardTip');
      if (tip) {
        tip.textContent = this.side === 'back'
          ? '背面视图：可查看 MIPI DSI 触摸屏接口与 UART/I2C XH-1.25-4P 接口'
          : '正面视图：悬停任意接口、主控芯片或底部 40-Pin 排针查看定义';
      }
    }

    toggleSide() {
      this.setSide(this.side === 'front' ? 'back' : 'front');
      return this.side;
    }

    setConnected(isConnected) {
      this.connected = !!isConnected;
      if (this.svg) this.svg.classList.toggle('rf-connected', this.connected);
    }

    setView() {}

    highlightPin(pinNum) {
      this.highlightedPin = pinNum ? parseInt(pinNum, 10) : null;
      if (!this.pinHighlightGroup) return;
      if (this.highlightedPin && this.side !== 'front') {
        this.setSide('front');
        const flipBtn = document.getElementById('btnBoardFlip');
        if (flipBtn) flipBtn.querySelector('span').textContent = '翻背面';
      }
      const node = this.highlightedPin ? this.pinNodes[this.highlightedPin] : null;
      if (!node) {
        this.pinHighlightGroup.style.display = 'none';
        return;
      }
      this.pinHighlightGroup.style.display = 'block';
      this.pinHaloCircle.setAttribute('cx', node.x.toFixed(1));
      this.pinHaloCircle.setAttribute('cy', node.y.toFixed(1));
      const bw = 68;
      const bx = Math.max(120, Math.min(760 - bw, node.x - bw / 2));
      this.pinBadgeRect.setAttribute('x', bx.toFixed(1));
      this.pinBadgeRect.setAttribute('y', '484');
      this.pinBadgeText.setAttribute('x', (bx + bw / 2).toFixed(1));
      this.pinBadgeText.setAttribute('y', '500');
      this.pinBadgeText.textContent = `Pin ${this.highlightedPin}`;
    }

    dispose() {}
  }

  K230Board3D.highlightPin = function (pinNum) {
    if (K230Board3D._active) K230Board3D._active.highlightPin(pinNum);
  };

  return K230Board3D;
})();
