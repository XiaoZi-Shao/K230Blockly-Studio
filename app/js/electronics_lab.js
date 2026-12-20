/**
 * K230Blockly Studio v4.2 — 电子基础卡通动画交互课 (纯 2D Canvas，全平台 CPU 流畅 60fps)
 * 6 大核心电子与通信概念，全部配形象卡通比喻 + 实时可互动动画演示：
 *   1. 电压、电流与电阻（水上滑梯与水压小人）
 *   2. 数字 IO 与 PWM 调光（教室“超级手速”开关灯）
 *   3. 什么是传感器？（机器人的五官与蝙蝠声呐）
 *   4. 什么是 I2C 总线？（两根线的“老师点名课堂”）
 *   5. 什么是 UART 串口？（对讲机与“嘴对耳交叉接线”）
 *   6. 什么是 ADC 模数转换？（刻度尺量水杯高度）
 */
window.K230ElectronicsLab = (function () {
  'use strict';

  const LESSONS = [
    {
      id: 'ohm',
      icon: '⚡',
      title: '电压、电流与电阻',
      analogy: '形象比喻：水上乐园的滑梯',
      summary: '电池像“电梯”把水珠小人（电子）举高，高度就是电压(V)；滑梯上水流快慢就是电流(A)；半路放的海绵障碍就是电阻(Ω)。',
      takeaway: '记住口诀：电压越高推得越猛，电阻越大挤得越慢，小灯泡就会跟着变亮或变暗！',
      controls: [
        { key: 'voltage', label: '电池电压 (滑梯高度)', min: 1, max: 12, value: 6, unit: 'V' },
        { key: 'resistor', label: '电阻大小 (海绵阻力)', min: 1, max: 10, value: 3, unit: 'Ω' }
      ]
    },
    {
      id: 'pwm',
      icon: '💡',
      title: '数字 IO 与 PWM 调光',
      analogy: '形象比喻：教室里的“超级手速”开关灯',
      summary: '数字引脚只有“开(1)”和“关(0)”两种状态。如果用超快手速每秒开关 1000 次，人眼来不及眨眼，开的时间占比(占空比)越大，灯看起来就越亮！',
      takeaway: 'K230 用 PWM 既能让 LED 呼吸渐亮，也能控制电机转速和舵机角度。',
      controls: [
        { key: 'duty', label: 'PWM 占空比 (亮灯时间比例)', min: 0, max: 100, value: 60, unit: '%' }
      ]
    },
    {
      id: 'sensor',
      icon: '🤖',
      title: '什么是传感器？',
      analogy: '形象比喻：给机器人装上“五官”',
      summary: '主板本身看不见也听不到。传感器就像机器人的眼睛(摄像头/光照)、耳朵(超声波蝙蝠声呐)、皮肤(温湿度)和鼻子(气体)，把现实世界翻译成电信号送进 K230 大脑！',
      takeaway: '写程序其实就是“传感器感知 → K230 思考判断 → 舵机/灯光/屏幕做出动作”。',
      modes: [
        { key: 'sonar', label: '🦇 超声波测距' },
        { key: 'temp', label: '🌡️ 温湿度皮肤' },
        { key: 'light', label: '👁️ 光照眼睛' }
      ]
    },
    {
      id: 'i2c',
      icon: '🔗',
      title: '什么是 I2C 总线？',
      analogy: '形象比喻：两根线的“老师点名课堂”',
      summary: 'I2C 只需要两根线就能同时接十几个模块！SCL 是老师手里敲节奏的“节拍器”，SDA 是传话纸条。老师喊出学号(地址)，只有被叫到的同学举手回答“到(ACK)”！',
      takeaway: '所以 OLED(0x3C)、气压计(0x76)、光照计(0x23) 可以全部并联在 K230 同一个 I2C 口上不打架。',
      modes: [
        { key: '0x3C', label: '呼叫 0x3C (OLED屏)' },
        { key: '0x76', label: '呼叫 0x76 (气压计)' },
        { key: '0x23', label: '呼叫 0x23 (光照计)' }
      ]
    },
    {
      id: 'uart',
      icon: '📻',
      title: '什么是 UART 串口？',
      analogy: '形象比喻：两人对讲机与“嘴对耳”交叉接线',
      summary: 'TX 是“嘴巴(发送)”，RX 是“耳朵(接收)”。两个设备聊天，必须把我的 TX 接到你的 RX、你的 TX 接到我的 RX！如果嘴对嘴接反了，谁也听不见。',
      takeaway: '接串口模块（如语音播报、GPS、蓝牙）报错无响应时，90% 都是 TX/RX 没交叉！',
      modes: [
        { key: 'cross', label: '✅ 正确：TX ↔ RX 交叉' },
        { key: 'wrong', label: '❌ 错误：TX ↔ TX 接反' }
      ]
    },
    {
      id: 'adc',
      icon: '📏',
      title: '什么是 ADC 模数转换？',
      analogy: '形象比喻：用刻度尺量水杯里的水',
      summary: '自然界的温度、亮度、旋钮电压是连续变化的“模拟量”(像水杯里不断上涨的水)；K230 芯片只认识整数，ADC 就像一把 4096 格精细刻度尺，把 0~1.8V 电压量成 0~4095 的数字！',
      takeaway: 'CanMV K230 的 ADC 为 12 位精度（0~4095），测量电压请勿超过 1.8V。',
      controls: [
        { key: 'water', label: '模拟电压水位 (0.00V ~ 1.80V)', min: 0, max: 100, value: 55, unit: '%' }
      ]
    }
  ];

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCuteFace(ctx, cx, cy, r, happy) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx - r * 0.32, cy - r * 0.12, Math.max(1.8, r * 0.12), 0, Math.PI * 2);
    ctx.arc(cx + r * 0.32, cy - r * 0.12, Math.max(1.8, r * 0.12), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(1.6, r * 0.1);
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (happy) {
      ctx.arc(cx, cy + r * 0.05, r * 0.28, 0.15 * Math.PI, 0.85 * Math.PI);
    } else {
      ctx.arc(cx, cy + r * 0.38, r * 0.24, 1.15 * Math.PI, 1.85 * Math.PI);
    }
    ctx.stroke();
  }

  class LabController {
    constructor(opts) {
      this.navEl = opts.navEl;
      this.canvas = opts.canvas;
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.titleEl = opts.titleEl;
      this.analogyEl = opts.analogyEl;
      this.summaryEl = opts.summaryEl;
      this.takeawayEl = opts.takeawayEl;
      this.controlsEl = opts.controlsEl;
      this.activeId = LESSONS[0].id;
      this.state = {
        voltage: 6,
        resistor: 3,
        duty: 60,
        sensorMode: 'sonar',
        i2cTarget: '0x3C',
        uartMode: 'cross',
        water: 55
      };
      this.rafId = null;
      this.t = 0;
      this.renderNav();
      this.selectLesson(LESSONS[0].id);
    }

    renderNav() {
      if (!this.navEl) return;
      this.navEl.innerHTML = '';
      LESSONS.forEach((ls) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tut-nav-btn' + (ls.id === this.activeId ? ' active' : '');
        btn.textContent = `${ls.icon} ${ls.title}`;
        btn.addEventListener('click', () => this.selectLesson(ls.id));
        this.navEl.appendChild(btn);
      });
    }

    selectLesson(id) {
      const ls = LESSONS.find((l) => l.id === id) || LESSONS[0];
      this.activeId = ls.id;
      this.t = 0;
      this.renderNav();
      if (this.titleEl) this.titleEl.textContent = `${ls.icon} ${ls.title}`;
      if (this.analogyEl) this.analogyEl.textContent = ls.analogy;
      if (this.summaryEl) this.summaryEl.textContent = ls.summary;
      if (this.takeawayEl) this.takeawayEl.textContent = ls.takeaway;
      this.renderControls(ls);
    }

    renderControls(ls) {
      if (!this.controlsEl) return;
      this.controlsEl.innerHTML = '';
      if (ls.controls) {
        ls.controls.forEach((ctrl) => {
          const wrap = document.createElement('label');
          wrap.className = 'elab-slider-row';
          const cur = this.state[ctrl.key];
          wrap.innerHTML = `
            <span class="elab-slider-lbl">${ctrl.label}</span>
            <input type="range" min="${ctrl.min}" max="${ctrl.max}" value="${cur}" />
            <strong class="elab-slider-val">${cur}${ctrl.unit}</strong>
          `;
          const inp = wrap.querySelector('input');
          const valEl = wrap.querySelector('.elab-slider-val');
          inp.addEventListener('input', () => {
            const v = Number(inp.value);
            this.state[ctrl.key] = v;
            valEl.textContent = v + ctrl.unit;
          });
          this.controlsEl.appendChild(wrap);
        });
      }
      if (ls.modes) {
        const bar = document.createElement('div');
        bar.className = 'elab-mode-bar';
        const stateKey = ls.id === 'sensor' ? 'sensorMode' : (ls.id === 'i2c' ? 'i2cTarget' : 'uartMode');
        ls.modes.forEach((m) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'elab-mode-pill' + (this.state[stateKey] === m.key ? ' active' : '');
          b.textContent = m.label;
          b.addEventListener('click', () => {
            this.state[stateKey] = m.key;
            this.t = 0;
            this.renderControls(ls);
          });
          bar.appendChild(b);
        });
        this.controlsEl.appendChild(bar);
      }
    }

    start() {
      if (this.rafId) return;
      const loop = () => {
        this.t += 0.016;
        this.draw();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    draw() {
      if (!this.ctx || !this.canvas) return;
      const ctx = this.ctx;
      const W = this.canvas.width;
      const H = this.canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Soft studio cartoon background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#f0f9ff');
      bg.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      if (this.activeId === 'ohm') this.drawOhm(ctx, W, H);
      else if (this.activeId === 'pwm') this.drawPwm(ctx, W, H);
      else if (this.activeId === 'sensor') this.drawSensor(ctx, W, H);
      else if (this.activeId === 'i2c') this.drawI2c(ctx, W, H);
      else if (this.activeId === 'uart') this.drawUart(ctx, W, H);
      else if (this.activeId === 'adc') this.drawAdc(ctx, W, H);
    }

    // 1. 水上滑梯：电压、电流与电阻
    drawOhm(ctx, W, H) {
      const V = this.state.voltage;
      const R = this.state.resistor;
      const I = V / R; // 电流大小
      const speed = Math.min(2.6, Math.max(0.25, I * 0.45));
      const topY = 128 - (V - 1) * 6.5; // 电压越高，滑梯起点越高

      // 电池电梯塔（左侧）
      ctx.fillStyle = '#334155';
      roundRect(ctx, 56, topY - 12, 66, (250 - topY) + 12, 12);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      roundRect(ctx, 74, topY - 22, 30, 12, 4);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 14px "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`电池电梯`, 89, topY + 22);
      ctx.font = 'bold 18px "Microsoft YaHei UI", sans-serif';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`${V}V`, 89, topY + 46);

      // 水上滑梯管道（闭合回路）
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(122, topY + 14);
      ctx.lineTo(350, topY + 14);
      ctx.lineTo(540, 145);
      ctx.lineTo(540, 240);
      ctx.lineTo(122, 240);
      ctx.stroke();

      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 14;
      ctx.stroke();

      // 电阻海绵窄门（中间上段）
      const squeeze = 2 + R * 0.8;
      ctx.fillStyle = '#fb923c';
      roundRect(ctx, 225, topY - 10, 74, 48, 10);
      ctx.fill();
      ctx.strokeStyle = '#c2410c';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px "Microsoft YaHei UI", sans-serif';
      ctx.fillText(`电阻海绵`, 262, topY + 11);
      ctx.fillText(`${R} Ω (阻力)`, 262, topY + 28);

      // 小灯泡（右侧）
      const glow = Math.min(1, I / 2.2);
      if (glow > 0.05) {
        const rad = ctx.createRadialGradient(540, 145, 8, 540, 145, 58 + glow * 32);
        rad.addColorStop(0, `rgba(250, 204, 21, ${0.85 * glow})`);
        rad.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = rad;
        ctx.beginPath();
        ctx.arc(540, 145, 58 + glow * 32, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = glow > 0.2 ? `rgb(${Math.round(220 + 35 * glow)}, ${Math.round(190 + 55 * glow)}, ${Math.round(90 - 50 * glow)})` : '#cbd5e1';
      ctx.beginPath();
      ctx.arc(540, 145, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      drawCuteFace(ctx, 540, 145, 24, glow > 0.35);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 13px "Microsoft YaHei UI", sans-serif';
      ctx.fillText(`小灯泡 (${glow > 0.8 ? '超亮!' : glow > 0.35 ? '亮起' : '微弱'})`, 540, 192);

      // 卡通小蓝电子沿着路径循环奔跑
      const pts = [
        [122, topY + 14], [350, topY + 14], [540, 145], [540, 240], [122, 240], [122, topY + 14]
      ];
      const segLens = [];
      let totalLen = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        segLens.push(d);
        totalLen += d;
      }
      const numElectrons = 10;
      for (let k = 0; k < numElectrons; k++) {
        let dist = ((this.t * 140 * speed) + (k * totalLen / numElectrons)) % totalLen;
        let x = pts[0][0], y = pts[0][1];
        for (let i = 0; i < segLens.length; i++) {
          if (dist <= segLens[i]) {
            const frac = dist / segLens[i];
            x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * frac;
            y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * frac;
            break;
          }
          dist -= segLens[i];
        }
        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('e⁻', x, y + 4);
      }

      // 右上角实时欧姆定律仪表面板
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      roundRect(ctx, 415, 16, 228, 66, 12);
      ctx.fill();
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#0369a1';
      ctx.font = 'bold 13px "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`欧姆定律实时计算：I = V ÷ R`, 430, 38);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 16px ui-monospace, Consolas, monospace';
      ctx.fillText(`${V}V ÷ ${R}Ω = ${I.toFixed(2)} A`, 430, 66);
      ctx.textAlign = 'center';
    }

    // 2. 教室超级手速开关灯：PWM 占空比
    drawPwm(ctx, W, H) {
      const duty = this.state.duty;
      const phase = (this.t * 2.2) % 1;
      const isOn = (phase * 100) < duty;

      // 左侧：卡通开关按钮
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, 44, 58, 150, 168, 16);
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.font = 'bold 13px "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('K230 超级手速开关', 119, 86);

      ctx.fillStyle = isOn ? '#22c55e' : '#94a3b8';
      roundRect(ctx, 79, 106, 80, 74, 12);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px "Microsoft YaHei UI", sans-serif';
      ctx.fillText(isOn ? '开 (1)' : '关 (0)', 119, 150);
      ctx.fillStyle = '#64748b';
      ctx.font = '12px "Microsoft YaHei UI", sans-serif';
      ctx.fillText(`每周期亮 ${duty}% 时间`, 119, 206);

      // 中间：实时滚动方波示波器
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, 218, 44, 240, 196, 14);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 12px "Microsoft YaHei UI", sans-serif';
      ctx.fillText(`实时 PWM 方波 (占空比 ${duty}%)`, 338, 68);

      // 网格线
      ctx.strokeStyle = 'rgba(148,163,184,0.18)';
      ctx.lineWidth = 1;
      for (let gx = 240; gx < 450; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, 80); ctx.lineTo(gx, 218); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(230, 115); ctx.lineTo(446, 115); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(230, 195); ctx.lineTo(446, 195); ctx.stroke();

      // 滚动方波
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const periodPx = 68;
      const offsetPx = (this.t * 85) % periodPx;
      for (let px = 0; px <= 212; px++) {
        const p = ((px + offsetPx) % periodPx) / periodPx;
        const y = (p * 100 < duty) ? 115 : 195;
        if (px === 0) ctx.moveTo(232 + px, y);
        else ctx.lineTo(232 + px, y);
      }
      ctx.stroke();

      // 右侧：人眼看到的平滑亮度 LED
      const br = duty / 100;
      if (br > 0.02) {
        const rad = ctx.createRadialGradient(556, 136, 8, 556, 136, 30 + br * 58);
        rad.addColorStop(0, `rgba(250, 204, 21, ${0.95 * br})`);
        rad.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = rad;
        ctx.beginPath();
        ctx.arc(556, 136, 30 + br * 58, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = `rgb(${Math.round(180 + 75 * br)}, ${Math.round(180 + 48 * br)}, ${Math.round(190 - 140 * br)})`;
      ctx.beginPath();
      ctx.arc(556, 136, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      drawCuteFace(ctx, 556, 136, 28, br >= 0.25);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 13px "Microsoft YaHei UI", sans-serif';
      ctx.fillText(`人眼看到的亮度`, 556, 198);
      ctx.fillStyle = '#0284c7';
      ctx.font = 'bold 15px "Microsoft YaHei UI", sans-serif';
      ctx.fillText(`${duty}% 亮度`, 556, 220);
    }

    // 3. 什么是传感器：机器人五官与蝙蝠声呐
    drawSensor(ctx, W, H) {
      const mode = this.state.sensorMode;
      // 左侧：传感器/环境互动场景
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, 32, 34, 340, 220, 16);
      ctx.fill();
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 2;
      ctx.stroke();

      let signalLabel = '距离: 24 cm';
      if (mode === 'sonar') {
        // 卡通超声波小蝙蝠/测距眼 + 声波弹回障碍物
        const obsX = 278 + Math.sin(this.t * 1.4) * 34;
        const distCm = Math.round((obsX - 115) * 0.2);
        signalLabel = `距离: ${distCm} cm`;

        // 传感器模块
        ctx.fillStyle = '#2563eb';
        roundRect(ctx, 64, 112, 54, 62, 10);
        ctx.fill();
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath(); ctx.arc(91, 130, 11, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(91, 156, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 12px "Microsoft YaHei UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('HC-SR04 声呐', 91, 194);

        // 声波脉冲（发射青色，反射橙色）
        const waveP = (this.t * 1.6) % 2;
        if (waveP < 1) {
          const wx = 122 + waveP * (obsX - 128);
          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(wx, 143, 14, -0.7, 0.7); ctx.stroke();
        } else {
          const wx = obsX - (waveP - 1) * (obsX - 128);
          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(wx, 143, 14, Math.PI - 0.7, Math.PI + 0.7); ctx.stroke();
        }

        // 障碍物纸箱
        ctx.fillStyle = '#f59e0b';
        roundRect(ctx, obsX, 98, 44, 90, 8);
        ctx.fill();
        drawCuteFace(ctx, obsX + 22, 140, 18, true);
        ctx.fillStyle = '#78350f';
        ctx.font = 'bold 11px "Microsoft YaHei UI", sans-serif';
        ctx.fillText('障碍物', obsX + 22, 206);
      } else if (mode === 'temp') {
        const temp = Math.round(24 + Math.sin(this.t * 1.2) * 8);
        signalLabel = `温度: ${temp} °C`;
        // 卡通太阳/雪花温度计
        ctx.fillStyle = temp > 26 ? '#ef4444' : '#38bdf8';
        ctx.beginPath(); ctx.arc(120, 140, 38, 0, Math.PI * 2); ctx.fill();
        drawCuteFace(ctx, 120, 140, 26, true);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 14px "Microsoft YaHei UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(temp > 26 ? '☀️ 环境变热' : '❄️ 环境变凉', 120, 202);
        ctx.fillStyle = '#0ea5e9';
        roundRect(ctx, 236, 102, 74, 82, 12);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px "Microsoft YaHei UI", sans-serif';
        ctx.fillText('DHT11', 273, 138);
        ctx.fillText(`${temp}°C`, 273, 164);
      } else {
        const lux = Math.round(500 + Math.sin(this.t * 1.5) * 450);
        signalLabel = `光照: ${lux} Lux`;
        ctx.fillStyle = `rgba(250, 204, 21, ${0.25 + (lux / 1000) * 0.75})`;
        ctx.beginPath(); ctx.arc(120, 134, 44, 0, Math.PI * 2); ctx.fill();
        drawCuteFace(ctx, 120, 134, 26, lux > 400);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 13px "Microsoft YaHei UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lux > 400 ? '☀️ 阳光充足' : '🌙 天黑啦', 120, 202);
        ctx.fillStyle = '#10b981';
        roundRect(ctx, 236, 106, 76, 74, 12);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillText('光照眼睛', 274, 138);
        ctx.fillText(`${lux} Lux`, 274, 162);
      }

      // 飞行电信号信封 → 送往右侧 K230 大脑
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(372, 144); ctx.lineTo(486, 144); ctx.stroke();
      ctx.setLineDash([]);

      const envX = 380 + ((this.t * 90) % 92);
      ctx.fillStyle = '#10b981';
      roundRect(ctx, envX - 24, 124, 48, 28, 6);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('0101', envX, 142);

      // 右侧：CanMV K230 芯片大脑
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, 488, 72, 144, 144, 18);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 15px "Microsoft YaHei UI", sans-serif';
      ctx.fillText('K230 芯片大脑', 560, 108);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 14px "Microsoft YaHei UI", sans-serif';
      ctx.fillText('收到数值：', 560, 142);
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 16px ui-monospace, monospace';
      ctx.fillText(signalLabel, 560, 172);
    }

    // 4. I2C 两根线的“点名课堂”动画
    drawI2c(ctx, W, H) {
      const target = this.state.i2cTarget;
      const pulse = Math.sin(this.t * 8) > 0;

      // 左侧：K230 老师
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, 28, 74, 126, 138, 16);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 14px "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👨‍🏫 K230 老师', 91, 104);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px "Microsoft YaHei UI", sans-serif';
      ctx.fillText(`正在点名：`, 91, 134);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 18px ui-monospace, monospace';
      ctx.fillText(target, 91, 164);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px "Microsoft YaHei UI", sans-serif';
      ctx.fillText(pulse ? '🎵 敲节拍 SCL=1' : '🎵 敲节拍 SCL=0', 91, 192);

      // 两根共享总线：SCL (蓝) + SDA (橙)
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(154, 114); ctx.lineTo(626, 114); ctx.stroke();
      ctx.fillStyle = '#1d4ed8';
      ctx.font = 'bold 11px "Microsoft YaHei UI", sans-serif';
      ctx.fillText('SCL 节拍线 (时钟)', 225, 104);

      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(154, 152); ctx.lineTo(626, 152); ctx.stroke();
      ctx.fillStyle = '#c2410c';
      ctx.fillText('SDA 纸条线 (喊学号+传数据)', 242, 170);

      // 传话纸条飞向被点名的同学
      const students = [
        { addr: '0x3C', name: 'OLED 屏幕', x: 340, color: '#0284c7' },
        { addr: '0x76', name: 'BMP280 气压', x: 465, color: '#10b981' },
        { addr: '0x23', name: 'BH1750 光照', x: 590, color: '#8b5cf6' }
      ];
      const activeStu = students.find((s) => s.addr === target) || students[0];
      const packetX = 166 + ((this.t * 150) % (activeStu.x - 166));
      ctx.fillStyle = '#f97316';
      roundRect(ctx, packetX - 24, 138, 48, 26, 6);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px ui-monospace, monospace';
      ctx.fillText(target, packetX, 155);

      // 三个学生模块并联在总线上
      students.forEach((s) => {
        const isHit = s.addr === target;
        // 垂直接线
        ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(s.x - 12, 114); ctx.lineTo(s.x - 12, 198); ctx.stroke();
        ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(s.x + 12, 152); ctx.lineTo(s.x + 12, 198); ctx.stroke();

        // 同学卡片
        ctx.fillStyle = isHit ? s.color : '#ffffff';
        roundRect(ctx, s.x - 50, 198, 100, 68, 12);
        ctx.fill();
        ctx.strokeStyle = isHit ? '#0f172a' : '#cbd5e1';
        ctx.lineWidth = isHit ? 2.5 : 1.5;
        ctx.stroke();

        ctx.fillStyle = isHit ? '#ffffff' : '#334155';
        ctx.font = 'bold 12px "Microsoft YaHei UI", sans-serif';
        ctx.fillText(s.name, s.x, 222);
        ctx.font = 'bold 12px ui-monospace, monospace';
        ctx.fillText(`学号 ${s.addr}`, s.x, 242);
        ctx.font = 'bold 11px "Microsoft YaHei UI", sans-serif';
        ctx.fillStyle = isHit ? '#fef08a' : '#94a3b8';
        ctx.fillText(isHit ? '🙋 到! (ACK)' : '🤫 没叫我', s.x, 258);
      });
    }

    // 5. UART 串口：对讲机交叉接线
    drawUart(ctx, W, H) {
      const ok = this.state.uartMode === 'cross';
      // 左设备 K230
      ctx.fillStyle = '#1e293b';
      roundRect(ctx, 42, 66, 148, 160, 16);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('K230 主板', 116, 98);
      // TX / RX 标签
      ctx.fillStyle = '#3b82f6'; roundRect(ctx, 114, 118, 68, 30, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('👄 TX 发', 148, 138);
      ctx.fillStyle = '#10b981'; roundRect(ctx, 114, 170, 68, 30, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText('👂 RX 收', 148, 190);

      // 右设备 串口模块
      ctx.fillStyle = '#0f766e';
      roundRect(ctx, 474, 66, 148, 160, 16);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px "Microsoft YaHei UI", sans-serif';
      ctx.fillText('语音/蓝牙模块', 548, 98);
      ctx.fillStyle = '#3b82f6'; roundRect(ctx, 482, 118, 68, 30, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('👄 TX 发', 516, 138);
      ctx.fillStyle = '#10b981'; roundRect(ctx, 482, 170, 68, 30, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText('👂 RX 收', 516, 190);

      if (ok) {
        // 交叉接线：左TX(182,133) -> 右RX(482,185)，右TX(482,133) -> 左RX(182,185)
        ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(182, 133); ctx.lineTo(482, 185); ctx.stroke();
        ctx.strokeStyle = '#10b981'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(482, 133); ctx.lineTo(182, 185); ctx.stroke();

        // 畅通的数据包
        const p1 = (this.t * 0.7) % 1;
        const x1 = 182 + (482 - 182) * p1, y1 = 133 + (185 - 133) * p1;
        ctx.fillStyle = '#2563eb'; roundRect(ctx, x1 - 24, y1 - 12, 48, 24, 6); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('你好!', x1, y1 + 4);

        const p2 = (this.t * 0.7 + 0.5) % 1;
        const x2 = 482 + (182 - 482) * p2, y2 = 133 + (185 - 133) * p2;
        ctx.fillStyle = '#059669'; roundRect(ctx, x2 - 24, y2 - 12, 48, 24, 6); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillText('收到!', x2, y2 + 4);

        ctx.fillStyle = '#15803d';
        ctx.font = 'bold 14px "Microsoft YaHei UI", sans-serif';
        ctx.fillText('✅ 嘴巴对耳朵：双方通信畅通无阻！', W / 2, 258);
      } else {
        // 错误平行接法：TX 对 TX 撞车！
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(182, 133); ctx.lineTo(482, 133); ctx.stroke();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(182, 185); ctx.lineTo(482, 185); ctx.stroke();

        const p = (this.t * 1.1) % 1;
        const xl = 182 + 135 * p;
        const xr = 482 - 135 * p;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(xl, 133, 12, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(xr, 133, 12, 0, Math.PI * 2); ctx.fill();
        if (p > 0.8) {
          ctx.font = 'bold 22px sans-serif';
          ctx.fillText('💥', W / 2, 126);
        }
        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 14px "Microsoft YaHei UI", sans-serif';
        ctx.fillText('❌ 嘴巴对嘴巴撞车了！两边都在说，耳朵啥也听不见！', W / 2, 258);
      }
    }

    // 6. ADC 模数转换：刻度尺量水杯
    drawAdc(ctx, W, H) {
      const pct = this.state.water;
      const volts = (pct / 100) * 1.8;
      const adcVal = Math.round((pct / 100) * 4095);

      // 左侧：透明玻璃水杯（模拟量连续水位）
      const cupX = 95, cupY = 48, cupW = 136, cupH = 190;
      const fillH = (pct / 100) * (cupH - 12);
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, cupX, cupY, cupW, cupH, 12);
      ctx.fill();
      if (fillH > 2) {
        const wg = ctx.createLinearGradient(0, cupY + cupH - fillH, 0, cupY + cupH);
        wg.addColorStop(0, '#38bdf8');
        wg.addColorStop(1, '#0284c7');
        ctx.fillStyle = wg;
        roundRect(ctx, cupX + 6, cupY + cupH - fillH - 4, cupW - 12, fillH, 8);
        ctx.fill();
      }
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      roundRect(ctx, cupX, cupY, cupW, cupH, 12);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 13px "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`连续模拟电压：${volts.toFixed(2)} V`, cupX + cupW / 2, cupY + cupH + 24);

      // 中间：12位 ADC 刻度尺
      const rulerX = 264;
      ctx.fillStyle = '#fef3c7';
      roundRect(ctx, rulerX, cupY, 54, cupH, 6);
      ctx.fill();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.font = '10px ui-monospace, monospace';
      ctx.textAlign = 'right';
      for (let i = 0; i <= 4; i++) {
        const y = cupY + cupH - 8 - (i / 4) * (cupH - 16);
        ctx.beginPath(); ctx.moveTo(rulerX, y); ctx.lineTo(rulerX + 14, y); ctx.stroke();
        ctx.fillText(String(Math.round(i * 4095 / 4)), rulerX + 48, y + 3);
      }
      // 红色液面指示虚线
      const levelY = cupY + cupH - 6 - fillH;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(cupX + cupW, levelY); ctx.lineTo(390, levelY); ctx.stroke();
      ctx.setLineDash([]);

      // 右侧：K230 数字读数显示器
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, 392, 62, 232, 162, 16);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 12px "Microsoft YaHei UI", sans-serif';
      ctx.fillText('K230 读取到的 12 位数字值', 508, 96);
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 40px ui-monospace, Consolas, monospace';
      ctx.fillText(String(adcVal), 508, 152);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 13px ui-monospace, monospace';
      ctx.fillText(`ADC.read_u12() → ${adcVal} / 4095`, 508, 194);
    }
  }

  return { LESSONS, LabController };
})();
