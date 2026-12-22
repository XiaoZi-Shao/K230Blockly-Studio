/**
 * K230Blockly Studio v5.0.0 — 商业级互动电子与 AI 视觉物理动画实验室
 * 纯 2D Canvas 高清 HiDPI 矢量渲染引擎（全平台 CPU 流畅 60fps，零 GPU 黑块风险）
 * 特点：
 *   - 12 节深度互动课程（覆盖电路基础、通信协议、电机驱动、LAB 色彩、KPU AI 流水线、物联网与安全供电）
 *   - 精密工业矢量美学（Apple / Brilliant.org 风格暗色工程画布、多段渐变、柔光脉冲、实时示波器与仪表盘）
 *   - 舒适慢节奏默认播放速度（delta-time 稳定驱动）+ 播放/暂停 + 0.5× / 1× / 1.5× 倍速 + 重播控制
 */
window.K230ElectronicsLab = (function () {
  'use strict';

  const LESSONS = [
    {
      id: 'ohm',
      group: '电路基础',
      icon: '⚡',
      title: '电压、电流与电阻（欧姆定律）',
      analogy: '核心公式：I = U / R · P = U × I',
      summary: '电源在正负极间建立电势差（电压 U），驱动自由电子沿导线定向漂移形成电流（I）；电阻（R）通过晶格散射阻碍电子通行，并将部分电能转化为热能。',
      takeaway: '记住口诀：电压决定推力，电阻决定阻力；给 LED 串联 220Ω~330Ω 限流电阻可防止电流过大烧毁！',
      controls: [
        { key: 'voltage', label: '电源电压 U', min: 1.5, max: 12, step: 0.5, value: 5.0, unit: 'V' },
        { key: 'resistor', label: '限流电阻 R', min: 100, max: 1000, step: 50, value: 300, unit: 'Ω' }
      ]
    },
    {
      id: 'pwm',
      group: '电路基础',
      icon: '💡',
      title: '数字 IO 与 PWM 占空比调光',
      analogy: '高频开关的平均能量等效',
      summary: '数字引脚只输出 0V(低) 或 3.3V(高)。当以 1000Hz 高速周期切换时，高电平所占时间比例（占空比 Duty）决定了等效平均电压，从而平滑控制 LED 亮度或电机转速。',
      takeaway: 'CanMV K230 提供 4 路硬件 PWM（Pin 13/15/16/18），不占用 CPU 即可输出精准方波。',
      controls: [
        { key: 'duty', label: '占空比 Duty', min: 0, max: 100, step: 1, value: 55, unit: '%' }
      ]
    },
    {
      id: 'pullup_debounce',
      group: '电路基础',
      icon: '🔘',
      title: '上拉电阻与按键软件防抖',
      analogy: '消除浮空干扰与机械弹跳',
      summary: '未接上拉电阻的输入引脚处于“浮空”状态，极易受电磁干扰乱跳；启用内部上拉电阻后默认稳定为高电平(3.3V)。按下按键瞬间金属弹片会产生 5~15ms 抖动，需软件延时 20ms 确认。',
      takeaway: '在 K230 上读取按键时，务必配置 Pin.PULL_UP 并在检测到低电平后延时 20ms 二次确认！',
      modes: [
        { key: 'pullup', label: '✅ 启用上拉 + 20ms 防抖' },
        { key: 'floating', label: '❌ 引脚浮空（干扰误触发）' }
      ]
    },
    {
      id: 'power_safety',
      group: '电路基础',
      icon: '🛡️',
      title: '电源域、共地原则与防烧板课',
      analogy: '3.3V / 5V / 1.8V 安全边界与 GND 回路',
      summary: 'K230 芯片 GPIO 耐压为 3.3V，ADC2/ADC3 仅支持 1.8V；驱动舵机、水泵等大电流负载需使用外部 5V/12V 电源，且外部电源的 GND 必须与 K230 的 GND 相连（共地）才能形成信号参考回路。',
      takeaway: '黄金安全法则：外接电源必须共地(GND)；严禁将 5V 直接接入 GPIO 或 1.8V ADC 引脚！',
      modes: [
        { key: 'safe', label: '✅ 正确：独立供电 + 共地 GND' },
        { key: 'nognd', label: '⚠️ 漏接共地（信号漂移乱动）' }
      ]
    },
    {
      id: 'sensor',
      group: '感知与执行',
      icon: '📡',
      title: '传感器物理感知全景',
      analogy: '将物理量转化为电信号',
      summary: '传感器是机器人的感官：超声波利用声波往返时间 (d = v·t / 2) 测距；光敏电阻随光照增强阻值骤降从而改变分压；温湿度芯片通过电容介质变化输出数字温湿度。',
      takeaway: '任何智能硬件程序都遵循闭环：传感器采集 → K230 算法判断 → 执行器反馈动作。',
      modes: [
        { key: 'sonar', label: '超声波 ToF 测距' },
        { key: 'light', label: '光敏分压桥' },
        { key: 'temp', label: '红外热释电感知' }
      ]
    },
    {
      id: 'servo_motor',
      group: '感知与执行',
      icon: '⚙️',
      title: '舵机脉宽控制与电机 H 桥驱动',
      analogy: '50Hz 精准控角 · H 桥四管换向',
      summary: 'SG90 舵机通过 20ms 周期内的 0.5ms~2.5ms 高电平脉宽精确对应 0°~180° 角度；直流电机则由 H 桥的 4 颗开关管对角导通（Q1+Q4 正转，Q2+Q3 反转）改变电流方向。',
      takeaway: '驱动直流电机绝对不能直接插 K230 GPIO，必须通过 L298N / TB6612 等 H 桥驱动芯片！',
      controls: [
        { key: 'angle', label: '舵机目标角度', min: 0, max: 180, step: 5, value: 90, unit: '°' }
      ],
      modes: [
        { key: 'servo', label: 'SG90 舵机脉宽' },
        { key: 'hbridge_fwd', label: 'H 桥正转 (Q1+Q4)' },
        { key: 'hbridge_rev', label: 'H 桥反转 (Q2+Q3)' }
      ]
    },
    {
      id: 'i2c',
      group: '通信与转换',
      icon: '🔗',
      title: 'I2C 双线总线通信协议',
      analogy: 'SCL 同步时钟 + 7 位地址寻址',
      summary: 'I2C 仅需 SCL（时钟）和 SDA（双向数据）两根线即可并联挂载数十个外设。主机先发起始信号与 7 位器件地址，匹配地址的从机在第 9 个时钟周期拉低 SDA 回复 ACK 应答。',
      takeaway: 'OLED(0x3C)、BMP280(0x76)、BH1750(0x23) 可全部并联在同一组 I2C2 (Pin3/Pin5) 上。',
      modes: [
        { key: '0x3C', label: '寻址 0x3C (OLED 屏)' },
        { key: '0x76', label: '寻址 0x76 (气压计)' },
        { key: '0x23', label: '寻址 0x23 (光照计)' }
      ]
    },
    {
      id: 'uart',
      group: '通信与转换',
      icon: '📻',
      title: 'UART 异步串口通信帧',
      analogy: 'TX ↔ RX 交叉接线与 8N1 数据帧',
      summary: 'UART 无需时钟线，双方约定相同波特率（如 115200 bps）。发送端 TX 必须连接接收端 RX，每字节数据按「1 位起始位(0) → 8 位数据位(LSB 先行) → 1 位停止位(1)」顺序串行传输。',
      takeaway: '串口模块无响应时，先检查三要素：TX/RX 是否交叉、波特率是否一致、是否共地！',
      modes: [
        { key: 'cross', label: '✅ 正确：TX ↔ RX 交叉' },
        { key: 'wrong', label: '❌ 错误：TX ↔ TX 冲突' }
      ]
    },
    {
      id: 'adc',
      group: '通信与转换',
      icon: '📏',
      title: 'ADC 模数转换与 12 位量化',
      analogy: '连续模拟波 → 阶梯采样 → 0~4095',
      summary: '自然界的电压连续变化，数字芯片只能处理离散二进制数。ADC 以固定频率对模拟波形采样保持，再按 12 位分辨率（4096 级台阶）量化为整数码值。',
      takeaway: 'K230 ADC0/1 量程 0~3.6V，ADC2/3 量程 0~1.8V，量化步进约 0.44mV/LSB。',
      controls: [
        { key: 'amp', label: '模拟信号幅值', min: 15, max: 95, step: 5, value: 70, unit: '%' }
      ]
    },
    {
      id: 'color_lab',
      group: 'AI 与视觉',
      icon: '🎨',
      title: '摄像头成像与 CIE LAB 色彩空间',
      analogy: '亮度与色度解耦的抗光照色块追踪',
      summary: 'RGB 三个通道同时受光照强弱影响，阴影下极易误识别；CIE LAB 将亮度 L 与红绿轴 A、黄蓝轴 B 彻底分离。设定 (L, A, B) 区间后，符合条件的像素变为白色，其余为黑色（二值化）。',
      takeaway: '在 K230 实时视觉窗打开「LAB 调参」，拖动 6 根滑条即可实时看到黑白二值化掩膜！',
      controls: [
        { key: 'aMin', label: 'A 通道下限 (红度阈值)', min: -40, max: 70, step: 2, value: 22, unit: '' }
      ]
    },
    {
      id: 'kpu_pipeline',
      group: 'AI 与视觉',
      icon: '🧠',
      title: 'AI 神经网络与 K230 KPU 推理流水线',
      analogy: 'Camera → AI2D 缩放 → KPU 卷积 → NMS',
      summary: 'CanMV K230 内置新一代 6TOPS 等效 KPU 神经网络加速器：摄像头捕获画面后，先由 AI2D 硬件单元极速缩放裁剪，再送入 KPU 执行多层卷积特征提取，最后经 NMS 去除重叠框输出高精度坐标。',
      takeaway: '所有 AI 算法依赖 SD 卡中的 .kmodel 权重文件，可在文件栏点「AI 模型体检」一键核验。',
      modes: [
        { key: 'face', label: '人脸检测 (320×320)' },
        { key: 'yolo', label: 'YOLOv8n 万物识别' }
      ]
    },
    {
      id: 'wifi_mqtt',
      group: 'AI 与视觉',
      icon: '🌐',
      title: 'WiFi 视频流与 MQTT 物联网通信',
      analogy: '发布/订阅主题路由与 MJPEG 帧流',
      summary: 'MQTT 采用轻量级发布/订阅架构：K230 将温湿度或 AI 告警发布到指定主题（Topic），云端 Broker 瞬间转发给所有订阅该主题的手机或电脑；局域网视频流则通过 HTTP MJPEG 连续推送 JPEG 帧。',
      takeaway: 'CanMV K230 仅支持 2.4GHz WiFi 频段；局域网图传需确保电脑与主板连在同一路由器下。',
      modes: [
        { key: 'mqtt', label: 'MQTT 主题发布/订阅' },
        { key: 'mjpeg', label: 'HTTP MJPEG 实时图传' }
      ]
    }
  ];

  // ==================== 精密商业级矢量绘图原语库 ====================
  const PAL = {
    bg0: '#090f1d',
    bg1: '#0f172a',
    cardBg: '#131d31',
    cardBorder: 'rgba(148, 163, 184, 0.22)',
    grid: 'rgba(148, 163, 184, 0.08)',
    text: '#f1f5f9',
    muted: '#94a3b8',
    cyan: '#38bdf8',
    blue: '#3b82f6',
    green: '#22c55e',
    amber: '#f59e0b',
    rose: '#f43f5e',
    purple: '#a855f7',
    teal: '#14b8a6'
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function easeInOut(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

  function rrect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawStudioBackdrop(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, PAL.bg0);
    g.addColorStop(1, PAL.bg1);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // 柔和顶部光晕
    const rad = ctx.createRadialGradient(w * 0.5, 0, 10, w * 0.5, 0, w * 0.7);
    rad.addColorStop(0, 'rgba(56, 189, 248, 0.09)');
    rad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);

    // 精密工程点阵网格
    ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
    for (let x = 20; x < w; x += 28) {
      for (let y = 20; y < h; y += 28) {
        ctx.fillRect(x, y, 1.2, 1.2);
      }
    }
  }

  function drawCard(ctx, x, y, w, h, title, accent) {
    ctx.save();
    rrect(ctx, x, y, w, h, 12);
    ctx.fillStyle = PAL.cardBg;
    ctx.fill();
    ctx.strokeStyle = accent ? accent : PAL.cardBorder;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    if (title) {
      ctx.fillStyle = accent || PAL.muted;
      ctx.font = '600 11px "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(title, x + 12, y + 9);
    }
    ctx.restore();
  }

  function drawPill(ctx, cx, cy, text, bg, fg) {
    ctx.save();
    ctx.font = '600 11px "Microsoft YaHei UI", sans-serif';
    const tw = ctx.measureText(text).width + 18;
    rrect(ctx, cx - tw / 2, cy - 11, tw, 22, 11);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.fillStyle = fg || '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5);
    ctx.restore();
  }

  function drawGlowDot(ctx, x, y, r, color) {
    ctx.save();
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2);
    g.addColorStop(0, color);
    g.addColorStop(0.4, color + '88');
    g.addColorStop(1, color + '00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawChip(ctx, x, y, w, h, title, sub, accent) {
    ctx.save();
    // 金属引脚
    ctx.fillStyle = '#94a3b8';
    const pinCount = Math.max(3, Math.floor(h / 18));
    for (let i = 0; i < pinCount; i++) {
      const py = y + 12 + (i * (h - 24)) / Math.max(1, pinCount - 1);
      ctx.fillRect(x - 6, py - 2, 6, 4);
      ctx.fillRect(x + w, py - 2, 6, 4);
    }
    rrect(ctx, x, y, w, h, 10);
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#1e293b');
    g.addColorStop(1, '#0f172a');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = accent || PAL.cyan;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // 芯片 1 号脚缺口标记
    ctx.fillStyle = accent || PAL.cyan;
    ctx.beginPath();
    ctx.arc(x + 12, y + 12, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PAL.text;
    ctx.font = '700 13px "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, x + w / 2, y + h / 2 - (sub ? 8 : 0));
    if (sub) {
      ctx.fillStyle = PAL.muted;
      ctx.font = '10.5px "Consolas", "Microsoft YaHei UI", monospace';
      ctx.fillText(sub, x + w / 2, y + h / 2 + 10);
    }
    ctx.restore();
  }

  function drawWireParticles(ctx, pts, t, count, speed, color, radius) {
    // 计算折线总长度
    let total = 0;
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1][0] - pts[i][0];
      const dy = pts[i + 1][1] - pts[i][1];
      const len = Math.hypot(dx, dy);
      segs.push({ x0: pts[i][0], y0: pts[i][1], dx, dy, len, start: total });
      total += len;
    }
    if (total <= 0) return;

    // 底层导线
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.stroke();

    // 发光粒子
    for (let i = 0; i < count; i++) {
      let d = (((t * speed) + (i / count)) % 1 + 1) % 1 * total;
      for (const s of segs) {
        if (d <= s.start + s.len) {
          const r = (d - s.start) / Math.max(1e-6, s.len);
          drawGlowDot(ctx, s.x0 + s.dx * r, s.y0 + s.dy * r, radius || 3.4, color);
          break;
        }
      }
    }
    ctx.restore();
  }

  function drawGauge(ctx, cx, cy, r, pct, valueText, label, color) {
    ctx.save();
    const startA = Math.PI * 0.78;
    const endA = Math.PI * 2.22;
    const curA = startA + (endA - startA) * clamp(pct, 0, 1);

    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.beginPath();
    ctx.arc(cx, cy, r, startA, endA);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, startA, curA);
    ctx.stroke();

    ctx.fillStyle = PAL.text;
    ctx.font = '700 14px "Consolas", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(valueText, cx, cy - 2);

    ctx.fillStyle = PAL.muted;
    ctx.font = '10.5px "Microsoft YaHei UI", sans-serif';
    ctx.fillText(label, cx, cy + 16);
    ctx.restore();
  }

  // ==================== 12 节商业级动画场景渲染函数 ====================

  // 1. 欧姆定律精密电路
  function renderOhm(ctx, w, h, t, st) {
    const U = st.voltage ?? 5.0;
    const R = st.resistor ?? 300;
    const I_mA = (U / R) * 1000;
    const P_mW = U * I_mA;
    const normI = clamp(I_mA / 50, 0.05, 1.0);

    // 闭合精密回路导线
    const loopPts = [
      [110, 115], [110, 62], [295, 62], [470, 62],
      [470, 170], [470, 295], [110, 295], [110, 235]
    ];
    drawWireParticles(ctx, loopPts, t, 14, 0.06 + normI * 0.24, PAL.cyan, 3.6);

    // 左侧精密直流电源模块
    drawCard(ctx, 48, 115, 124, 120, 'DC 稳压电源', PAL.blue);
    ctx.fillStyle = PAL.cyan;
    ctx.font = '700 22px "Consolas", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(U.toFixed(1) + ' V', 110, 178);
    ctx.fillStyle = PAL.rose;
    ctx.font = '700 12px "Consolas", monospace';
    ctx.fillText('+ 正极', 110, 142);
    ctx.fillStyle = PAL.muted;
    ctx.fillText('- 负极 GND', 110, 214);

    // 顶部精密碳膜电阻（锯齿符号 + 热晕）
    drawCard(ctx, 230, 34, 150, 56, null, PAL.amber);
    const heat = clamp((P_mW / 400), 0, 1);
    if (heat > 0.1) {
      const hg = ctx.createRadialGradient(305, 62, 4, 305, 62, 46);
      hg.addColorStop(0, `rgba(245, 158, 11, ${heat * 0.35})`);
      hg.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = hg;
      ctx.fillRect(235, 36, 140, 52);
    }
    ctx.strokeStyle = PAL.amber;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(245, 62);
    for (let i = 0; i < 6; i++) {
      ctx.lineTo(255 + i * 16, i % 2 === 0 ? 50 : 74);
    }
    ctx.lineTo(360, 62);
    ctx.stroke();
    drawPill(ctx, 305, 102, `限流电阻 R = ${R} Ω`, 'rgba(245,158,11,0.2)', '#fcd34d');

    // 右侧精密 LED 发光体
    const ledX = 470, ledY = 178;
    const glowR = 26 + normI * 44;
    const lg = ctx.createRadialGradient(ledX, ledY, 4, ledX, ledY, glowR);
    lg.addColorStop(0, `rgba(56, 189, 248, ${0.35 + normI * 0.6})`);
    lg.addColorStop(0.5, `rgba(34, 197, 94, ${normI * 0.35})`);
    lg.addColorStop(1, 'rgba(34, 197, 94, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(ledX, ledY, glowR, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = normI > 0.75 ? PAL.rose : PAL.green;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(ledX, ledY, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = `rgba(34, 197, 94, ${0.25 + normI * 0.75})`;
    ctx.beginPath(); ctx.arc(ledX, ledY, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '700 11px "Consolas", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('LED', ledX, ledY + 4);
    if (I_mA > 35) {
      drawPill(ctx, ledX, ledY + 38, '⚠ 电流过大', 'rgba(244,63,94,0.35)', '#fda4af');
    } else {
      drawPill(ctx, ledX, ledY + 38, '安全发光', 'rgba(34,197,94,0.22)', '#86efac');
    }

    // 右侧实时双仪表盘
    drawCard(ctx, 540, 34, 156, 270, '实时电气仪表', PAL.cardBorder);
    drawGauge(ctx, 618, 108, 38, clamp(I_mA / 50, 0, 1), I_mA.toFixed(1) + 'mA', '回路电流 I', PAL.cyan);
    drawGauge(ctx, 618, 214, 38, clamp(P_mW / 500, 0, 1), P_mW.toFixed(0) + 'mW', '消耗功率 P', PAL.amber);
    ctx.fillStyle = PAL.muted;
    ctx.font = '10.5px "Consolas", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('I = U / R', 618, 286);
  }

  // 2. PWM 占空比精密双踪示波器
  function renderPwm(ctx, w, h, t, st) {
    const duty = clamp(st.duty ?? 55, 0, 100);
    const ratio = duty / 100;
    const vAvg = (3.3 * ratio).toFixed(2);

    // 左侧示波器面板
    drawCard(ctx, 28, 28, 430, 290, 'PWM 硬件方波示波器 (1000 Hz · 3.3V 逻辑)', PAL.cyan);
    const ox = 52, oy = 74, ow = 384, oh = 160;

    // 网格
    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = oy + (oh * i) / 4;
      ctx.beginPath(); ctx.moveTo(ox, y); ctx.lineTo(ox + ow, y); ctx.stroke();
    }
    for (let i = 0; i <= 8; i++) {
      const x = ox + (ow * i) / 8;
      ctx.beginPath(); ctx.moveTo(x, oy); ctx.lineTo(x, oy + oh); ctx.stroke();
    }

    // 高低电平标注
    ctx.fillStyle = PAL.muted;
    ctx.font = '10px "Consolas", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('3.3V', ox - 6, oy + 14);
    ctx.fillText('0.0V', ox - 6, oy + oh - 8);

    // 滚动 PWM 方波
    const period = 96;
    const highY = oy + 16;
    const lowY = oy + oh - 16;
    const scroll = (t * 42) % period;

    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, ow, oh);
    ctx.clip();

    // 高电平填充阴影
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    for (let k = -1; k <= Math.ceil(ow / period) + 1; k++) {
      const x0 = ox + k * period - scroll;
      const hw = period * ratio;
      if (hw > 0.5) ctx.fillRect(x0, highY, hw, lowY - highY);
    }

    // 方波主线
    ctx.strokeStyle = PAL.cyan;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    let started = false;
    for (let k = -1; k <= Math.ceil(ow / period) + 1; k++) {
      const x0 = ox + k * period - scroll;
      const xMid = x0 + period * ratio;
      const x1 = x0 + period;
      if (ratio <= 0.005) {
        if (!started) { ctx.moveTo(x0, lowY); started = true; }
        ctx.lineTo(x1, lowY);
      } else if (ratio >= 0.995) {
        if (!started) { ctx.moveTo(x0, highY); started = true; }
        ctx.lineTo(x1, highY);
      } else {
        if (!started) { ctx.moveTo(x0, lowY); started = true; }
        ctx.lineTo(x0, highY);
        ctx.lineTo(xMid, highY);
        ctx.lineTo(xMid, lowY);
        ctx.lineTo(x1, lowY);
      }
    }
    ctx.stroke();

    // 等效平均电压虚线
    const avgY = lowY - (lowY - highY) * ratio;
    ctx.strokeStyle = PAL.amber;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(ox, avgY);
    ctx.lineTo(ox + ow, avgY);
    ctx.stroke();
    ctx.restore();

    drawPill(ctx, ox + ow - 72, avgY - 14, `等效 ${vAvg}V`, 'rgba(245,158,11,0.28)', '#fde68a');

    // 底部参数栏
    ctx.fillStyle = PAL.muted;
    ctx.font = '11px "Consolas", "Microsoft YaHei UI", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`高电平占比: ${duty}%`, ox, 266);
    ctx.fillText(`低电平占比: ${100 - duty}%`, ox + 135, 266);
    ctx.fillStyle = PAL.cyan;
    ctx.fillText(`PWM(0, freq=1000, duty=${duty})`, ox, 292);

    // 右侧 LED 视觉积分亮度对比
    drawCard(ctx, 480, 28, 212, 290, 'LED 人眼视觉积分效果', PAL.green);
    const lx = 586, ly = 148;
    const gr = 24 + ratio * 58;
    const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, gr);
    g.addColorStop(0, `rgba(250, 204, 21, ${0.15 + ratio * 0.85})`);
    g.addColorStop(0.5, `rgba(245, 158, 11, ${ratio * 0.4})`);
    g.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(lx, ly, gr, 0, Math.PI * 2); ctx.fill();

    // 精密 LED 封装外壳
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(lx, ly, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = `rgba(254, 240, 138, ${0.12 + ratio * 0.88})`;
    ctx.beginPath(); ctx.arc(lx, ly, 16, 0, Math.PI * 2); ctx.fill();

    drawGauge(ctx, 586, 254, 34, ratio, `${duty}%`, '感知亮度', PAL.amber);
  }

  // 3. 上拉电阻与按键软件防抖
  function renderPullup(ctx, w, h, t, st) {
    const isPullup = (st.mode || 'pullup') === 'pullup';
    const cycle = t % 6.0;
    const pressed = cycle > 2.2 && cycle < 4.4;
    const bouncing = (cycle > 2.2 && cycle < 2.6) || (cycle > 4.4 && cycle < 4.75);

    // 左侧电路图
    drawCard(ctx, 28, 28, 280, 292, isPullup ? '内部 10kΩ 上拉稳态电路' : '浮空悬空引脚（危险）', isPullup ? PAL.green : PAL.rose);
    // 3.3V -> 电阻 -> GPIO -> 按键 -> GND
    if (isPullup) {
      drawPill(ctx, 118, 72, '3.3V VCC', 'rgba(244,63,94,0.28)', '#fda4af');
      ctx.strokeStyle = PAL.amber;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(118, 84); ctx.lineTo(118, 102);
      for (let i = 0; i < 4; i++) ctx.lineTo(i % 2 === 0 ? 108 : 128, 108 + i * 8);
      ctx.lineTo(118, 144);
      ctx.stroke();
      ctx.fillStyle = '#fcd34d';
      ctx.font = '10.5px "Consolas", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('R_up 10kΩ', 136, 122);
    } else {
      ctx.fillStyle = PAL.rose;
      ctx.font = '11px "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('无上拉电阻 → 引脚悬空', 132, 102);
      ctx.fillStyle = PAL.muted;
      ctx.fillText('像天线一样吸收周围电磁杂波', 148, 122);
    }

    // GPIO 节点
    ctx.strokeStyle = pressed ? PAL.cyan : (isPullup ? PAL.green : PAL.rose);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(118, 144); ctx.lineTo(118, 198);
    ctx.moveTo(118, 168); ctx.lineTo(220, 168);
    ctx.stroke();
    drawChip(ctx, 212, 142, 78, 52, 'GPIO', pressed ? 'LOW 0' : (isPullup ? 'HIGH 1' : '???'), isPullup ? PAL.green : PAL.rose);

    // 机械按键
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(118, 202, 4, 0, Math.PI * 2);
    ctx.arc(118, 242, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = pressed ? PAL.cyan : '#e2e8f0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(118, 202);
    if (pressed) ctx.lineTo(118, 242);
    else ctx.lineTo(138, 232);
    ctx.stroke();
    drawPill(ctx, 118, 274, 'GND (0V)', 'rgba(148,163,184,0.2)', '#cbd5e1');
    drawPill(ctx, 198, 224, pressed ? '按键已按下' : '按键松开', pressed ? 'rgba(56,189,248,0.28)' : 'rgba(148,163,184,0.16)', pressed ? '#7dd3fc' : '#cbd5e1');

    // 右侧电平波形与 20ms 防抖窗口
    drawCard(ctx, 326, 28, 366, 292, 'GPIO 实时电平采样与 20ms 防抖窗', PAL.cyan);
    const gx = 348, gy = 78, gw = 322, gh = 152;
    ctx.strokeStyle = 'rgba(148,163,184,0.14)';
    ctx.lineWidth = 1;
    ctx.strokeRect(gx, gy, gw, gh);
    ctx.beginPath(); ctx.moveTo(gx, gy + gh / 2); ctx.lineTo(gx + gw, gy + gh / 2); ctx.stroke();

    // 绘制实时波形
    ctx.strokeStyle = isPullup ? PAL.cyan : PAL.rose;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const px = gx + (i / 160) * gw;
      const localT = (t - (1 - i / 160) * 3.0) % 6.0;
      const lt = localT < 0 ? localT + 6.0 : localT;
      let v = 1;
      if (!isPullup) {
        v = 0.5 + 0.42 * Math.sin(lt * 17.3) * Math.cos(lt * 9.7);
      } else {
        if (lt > 2.2 && lt < 2.55) v = (Math.sin(lt * 90) > 0 ? 0.92 : 0.08);
        else if (lt >= 2.55 && lt <= 4.4) v = 0.06;
        else if (lt > 4.4 && lt < 4.7) v = (Math.sin(lt * 90) > 0 ? 0.92 : 0.08);
        else v = 0.94;
      }
      const py = gy + gh - v * (gh - 20) - 10;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // 高亮 20ms 消抖窗口
    if (isPullup) {
      ctx.fillStyle = 'rgba(34, 197, 94, 0.16)';
      ctx.fillRect(gx + gw * 0.52, gy, 36, gh);
      ctx.strokeStyle = PAL.green;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(gx + gw * 0.52, gy, 36, gh);
      ctx.setLineDash([]);
      ctx.fillStyle = '#86efac';
      ctx.font = '10.5px "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('20ms 稳定期确认', gx + gw * 0.52 + 18, gy + 16);
    }

    ctx.fillStyle = PAL.muted;
    ctx.font = '11.5px "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      isPullup
        ? (bouncing ? '⚡ 检测到机械弹片微抖动，软件防抖已自动过滤' : '✅ 电平干净稳定，每次按下仅触发一次事件')
        : '⚠ 未启用上拉电阻：环境杂波导致 GPIO 持续随机误触发！',
      gx, 260
    );
  }

  // 4. 电源域与共地原则
  function renderPowerSafety(ctx, w, h, t, st) {
    const safe = (st.mode || 'safe') === 'safe';

    drawCard(ctx, 28, 28, 210, 292, 'CanMV K230 电压安全域', PAL.cyan);
    const rails = [
      { label: 'USB / 5V 排针', val: '5.0V', col: PAL.rose, note: '仅给外设供电，严禁回灌 GPIO' },
      { label: 'GPIO / I2C / UART', val: '3.3V', col: PAL.green, note: '标准数字逻辑电平安全区' },
      { label: 'ADC2 / ADC3', val: '1.8V', col: PAL.amber, note: '严禁接 3.3V/5V，会永久损坏' }
    ];
    rails.forEach((r, idx) => {
      const ry = 66 + idx * 82;
      rrect(ctx, 44, ry, 178, 68, 9);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.fill();
      ctx.strokeStyle = r.col;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = r.col;
      ctx.font = '700 13px "Consolas", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(r.val, 56, ry + 22);
      ctx.fillStyle = PAL.text;
      ctx.font = '600 11.5px "Microsoft YaHei UI", sans-serif';
      ctx.fillText(r.label, 98, ry + 22);
      ctx.fillStyle = PAL.muted;
      ctx.font = '10px "Microsoft YaHei UI", sans-serif';
      ctx.fillText(r.note, 56, ry + 48);
    });

    // 右侧共地原理动态回路
    drawCard(ctx, 256, 28, 436, 292, safe ? '大电流外设独立供电 + 共地 GND 完整回路' : '缺少共地线 GND（信号基准漂移）', safe ? PAL.green : PAL.amber);

    drawChip(ctx, 286, 92, 108, 96, 'K230 主板', '3.3V 逻辑域', PAL.cyan);
    drawChip(ctx, 548, 92, 114, 96, '舵机 / 电机', '外接 5V 电源', PAL.amber);

    // 控制信号线 (PWM)
    drawWireParticles(ctx, [[394, 120], [548, 120]], t, 5, 0.25, safe ? PAL.cyan : PAL.rose, 3.2);
    ctx.fillStyle = PAL.cyan;
    ctx.font = '10.5px "Consolas", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PWM 控制信号线', 471, 108);

    // 共地 GND 线
    if (safe) {
      drawWireParticles(ctx, [[548, 166], [394, 166]], t, 5, 0.25, PAL.green, 3.2);
      drawPill(ctx, 471, 192, '✅ 共地线 GND 已连通（0V 基准一致）', 'rgba(34,197,94,0.22)', '#86efac');
    } else {
      ctx.strokeStyle = PAL.rose;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(394, 166); ctx.lineTo(454, 166);
      ctx.moveTo(488, 166); ctx.lineTo(548, 166);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = PAL.rose;
      ctx.font = '700 18px sans-serif';
      ctx.fillText('✕', 471, 172);
      drawPill(ctx, 471, 192, '⚠ 未共地：舵机疯狂抖动或无反应', 'rgba(244,63,94,0.28)', '#fda4af');
    }

    // 外部 5V 电源
    drawCard(ctx, 466, 226, 200, 74, '外部 5V 2A 独立电池盒', PAL.amber);
    ctx.fillStyle = PAL.muted;
    ctx.font = '10.5px "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('大电流由外接电池承担，保护 K230', 478, 266);
    ctx.fillText('USB 口不重启、芯片不过载', 478, 282);
  }

  // 5. 传感器物理感知全景
  function renderSensor(ctx, w, h, t, st) {
    const mode = st.mode || 'sonar';

    if (mode === 'sonar') {
      drawCard(ctx, 28, 28, 664, 292, 'HC-SR04 超声波飞行时间 (ToF) 测距原理', PAL.cyan);
      drawChip(ctx, 64, 128, 110, 92, 'HC-SR04', 'Trig / Echo', PAL.cyan);

      const objX = 480 + Math.sin(t * 0.7) * 70;
      const distCm = ((objX - 174) / 14).toFixed(1);

      // 目标障碍物
      rrect(ctx, objX, 96, 36, 156, 8);
      ctx.fillStyle = '#334155';
      ctx.fill();
      ctx.strokeStyle = PAL.amber;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.font = '600 11px "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('障碍物', objX + 18, 86);

      // 发射波与反射波弧线
      const phase = (t * 0.55) % 2;
      if (phase < 1) {
        const wx = 180 + easeInOut(phase) * (objX - 190);
        for (let k = 0; k < 3; k++) {
          ctx.strokeStyle = `rgba(56, 189, 248, ${0.85 - k * 0.25})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(wx - k * 14, 174, 22 + k * 6, -0.45, 0.45);
          ctx.stroke();
        }
        drawPill(ctx, wx, 122, '40kHz 发射声波 →', 'rgba(56,189,248,0.22)', '#7dd3fc');
      } else {
        const p2 = phase - 1;
        const wx = objX - 10 - easeInOut(p2) * (objX - 190);
        for (let k = 0; k < 3; k++) {
          ctx.strokeStyle = `rgba(34, 197, 94, ${0.85 - k * 0.25})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(wx + k * 14, 174, 22 + k * 6, Math.PI - 0.45, Math.PI + 0.45);
          ctx.stroke();
        }
        drawPill(ctx, wx, 232, '← 回波 Echo 返回', 'rgba(34,197,94,0.22)', '#86efac');
      }

      drawPill(ctx, 360, 286, `实时距离 d = (340m/s × Δt) / 2 = ${distCm} cm`, 'rgba(15,23,42,0.85)', '#38bdf8');
    } else if (mode === 'light') {
      drawCard(ctx, 28, 28, 664, 292, '光敏电阻 (LDR) 分压电桥与亮度感知', PAL.amber);
      const luxPct = 0.5 + 0.45 * Math.sin(t * 0.8);
      const vOut = (3.3 * luxPct).toFixed(2);

      // 太阳光源
      const sx = 148, sy = 156;
      const sg = ctx.createRadialGradient(sx, sy, 8, sx, sy, 38 + luxPct * 42);
      sg.addColorStop(0, `rgba(250, 204, 21, ${0.35 + luxPct * 0.6})`);
      sg.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, sy, 38 + luxPct * 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(sx, sy, 22, 0, Math.PI * 2); ctx.fill();

      // 光子流向右飞向光敏电阻
      drawWireParticles(ctx, [[174, 156], [340, 156]], t, 6, 0.25, PAL.amber, 3.2);
      drawChip(ctx, 340, 114, 118, 84, '光敏 LDR', `阻值 ${Math.round(20 - luxPct * 17)}kΩ`, PAL.amber);
      drawWireParticles(ctx, [[458, 156], [548, 156]], t, 4, 0.25, PAL.cyan, 3.0);
      drawGauge(ctx, 608, 162, 44, luxPct, vOut + 'V', '输出分压 ADC', PAL.cyan);
    } else {
      drawCard(ctx, 28, 28, 664, 292, 'PIR 红外热释电人体感应原理', PAL.rose);
      const px = 160 + Math.sin(t * 0.65) * 90;
      const inZone = Math.abs(px - 220) < 68;
      // 扇形红外探测区
      ctx.fillStyle = inZone ? 'rgba(244, 63, 94, 0.16)' : 'rgba(56, 189, 248, 0.09)';
      ctx.beginPath();
      ctx.moveTo(430, 174);
      ctx.arc(430, 174, 230, Math.PI - 0.42, Math.PI + 0.42);
      ctx.closePath();
      ctx.fill();

      // 热源目标（抽象矢量热力圆环）
      const hg = ctx.createRadialGradient(px, 174, 4, px, 174, 34);
      hg.addColorStop(0, 'rgba(244, 63, 94, 0.85)');
      hg.addColorStop(0.6, 'rgba(245, 158, 11, 0.35)');
      hg.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.arc(px, 174, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '700 11px "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('36.5°C', px, 178);

      drawChip(ctx, 430, 128, 120, 92, 'HC-SR501', inZone ? 'OUT = 1 (有人)' : 'OUT = 0 (无人)', inZone ? PAL.rose : PAL.cyan);
      drawPill(ctx, 490, 256, inZone ? '触发高电平 → 点亮照明灯' : '等待红外热量变化...', inZone ? 'rgba(244,63,94,0.28)' : 'rgba(148,163,184,0.16)', inZone ? '#fda4af' : '#cbd5e1');
    }
  }

  // 6. 舵机脉宽控制 & H 桥正反转
  function renderServoMotor(ctx, w, h, t, st) {
    const mode = st.mode || 'servo';
    if (mode === 'servo') {
      const deg = clamp(st.angle ?? 90, 0, 180);
      const pulseMs = (0.5 + (deg / 180) * 2.0).toFixed(2);

      // 左：20ms 脉宽示波器
      drawCard(ctx, 28, 28, 354, 292, 'SG90 控制脉冲 (周期 20ms · 50Hz)', PAL.purple);
      const ox = 52, oy = 96, ow = 306, oh = 110;
      ctx.strokeStyle = 'rgba(148,163,184,0.14)';
      ctx.strokeRect(ox, oy, ow, oh);
      const pw = (parseFloat(pulseMs) / 4.0) * 140; // 放大展示高电平脉宽
      ctx.strokeStyle = PAL.purple;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ox + 10, oy + oh - 16);
      ctx.lineTo(ox + 36, oy + oh - 16);
      ctx.lineTo(ox + 36, oy + 18);
      ctx.lineTo(ox + 36 + pw, oy + 18);
      ctx.lineTo(ox + 36 + pw, oy + oh - 16);
      ctx.lineTo(ox + ow - 10, oy + oh - 16);
      ctx.stroke();

      ctx.fillStyle = 'rgba(168, 85, 247, 0.22)';
      ctx.fillRect(ox + 36, oy + 18, pw, oh - 34);
      drawPill(ctx, ox + 36 + pw / 2, oy + oh + 22, `高电平脉宽 = ${pulseMs} ms`, 'rgba(168,85,247,0.28)', '#e9d5ff');
      ctx.fillStyle = PAL.muted;
      ctx.font = '11px "Consolas", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('0.5ms → 0°  |  1.5ms → 90°  |  2.5ms → 180°', ox, 274);

      // 右：精密舵机机械臂动画
      drawCard(ctx, 400, 28, 292, 292, 'SG90 舵机摆臂实时角度', PAL.cyan);
      const cx = 546, cy = 204;
      // 刻度半圆
      ctx.strokeStyle = 'rgba(148,163,184,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 86, Math.PI, 0); ctx.stroke();
      for (let a = 0; a <= 180; a += 30) {
        const rad = Math.PI + (a * Math.PI) / 180;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(rad) * 78, cy + Math.sin(rad) * 78);
        ctx.lineTo(cx + Math.cos(rad) * 88, cy + Math.sin(rad) * 88);
        ctx.stroke();
      }
      // 舵机摆臂
      const rad = Math.PI + (deg * Math.PI) / 180;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rad);
      rrect(ctx, -10, -10, 92, 20, 10);
      ctx.fillStyle = PAL.cyan;
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.arc(70, 0, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      drawPill(ctx, cx, 266, `当前角度：${deg}°`, 'rgba(56,189,248,0.22)', '#7dd3fc');
    } else {
      const fwd = mode === 'hbridge_fwd';
      drawCard(ctx, 28, 28, 664, 292, fwd ? 'H 桥驱动：Q1 + Q4 导通 → 电机顺时针正转' : 'H 桥驱动：Q2 + Q3 导通 → 电机逆时针反转', fwd ? PAL.green : PAL.amber);

      const path = fwd
        ? [[360, 68], [210, 68], [210, 174], [510, 174], [510, 278], [360, 278]]
        : [[360, 68], [510, 68], [510, 174], [210, 174], [210, 278], [360, 278]];
      drawWireParticles(ctx, path, t, 12, 0.22, fwd ? PAL.green : PAL.amber, 3.6);

      drawPill(ctx, 360, 68, '+12V 电源', 'rgba(244,63,94,0.28)', '#fda4af');
      drawPill(ctx, 360, 278, 'GND 负极', 'rgba(148,163,184,0.22)', '#cbd5e1');

      // 4 颗开关管
      const sw = [
        { x: 170, y: 102, name: 'Q1', on: fwd },
        { x: 470, y: 102, name: 'Q2', on: !fwd },
        { x: 170, y: 214, name: 'Q3', on: !fwd },
        { x: 470, y: 214, name: 'Q4', on: fwd }
      ];
      sw.forEach((s) => {
        drawChip(ctx, s.x, s.y, 80, 40, s.name, s.on ? '导通 ON' : '截止 OFF', s.on ? PAL.green : '#475569');
      });

      // 中央旋转电机转子
      const mx = 360, my = 174;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = fwd ? PAL.green : PAL.amber;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(mx, my, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(t * (fwd ? 2.4 : -2.4));
      ctx.strokeStyle = fwd ? PAL.green : PAL.amber;
      ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(24, 0); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 7. I2C 总线双线协议与地址寻址
  function renderI2c(ctx, w, h, t, st) {
    const target = st.mode || '0x3C';
    drawCard(ctx, 28, 28, 664, 292, `I2C 总线寻址动画：主机 K230 正在呼叫地址 ${target}`, PAL.cyan);

    drawChip(ctx, 50, 96, 114, 116, 'K230 主机', 'I2C2 Master', PAL.cyan);

    // 两条公共总线 SCL & SDA
    drawWireParticles(ctx, [[164, 126], [648, 126]], t, 10, 0.22, PAL.amber, 2.8);
    drawWireParticles(ctx, [[164, 176], [648, 176]], t, 10, 0.16, PAL.cyan, 3.2);
    ctx.fillStyle = PAL.amber;
    ctx.font = '700 10.5px "Consolas", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('SCL (Pin3 · 时钟)', 176, 116);
    ctx.fillStyle = PAL.cyan;
    ctx.fillText('SDA (Pin5 · 数据)', 176, 166);

    const slaves = [
      { addr: '0x3C', name: 'OLED 屏', x: 256 },
      { addr: '0x76', name: 'BMP280 气压', x: 404 },
      { addr: '0x23', name: 'BH1750 光照', x: 552 }
    ];
    slaves.forEach((s) => {
      const active = s.addr === target;
      // 垂直分支线
      ctx.strokeStyle = active ? PAL.green : 'rgba(148,163,184,0.3)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x + 36, 126); ctx.lineTo(s.x + 36, 212);
      ctx.moveTo(s.x + 68, 176); ctx.lineTo(s.x + 68, 212);
      ctx.stroke();
      drawChip(ctx, s.x, 212, 104, 72, s.name, active ? `${s.addr} · ACK ✓` : `${s.addr} · 静默`, active ? PAL.green : '#475569');
    });

    // 顶部迷你 SCL/SDA 时序脉冲条
    const bits = target === '0x3C' ? '01111000' : (target === '0x76' ? '11101100' : '01000110');
    const bx0 = 338, by0 = 56, bw = 26;
    for (let i = 0; i < 8; i++) {
      const bit = bits[i] === '1';
      const activeIdx = Math.floor((t * 3.0) % 9);
      const isCur = i === activeIdx;
      rrect(ctx, bx0 + i * (bw + 4), by0, bw, 28, 6);
      ctx.fillStyle = isCur ? 'rgba(56,189,248,0.35)' : 'rgba(15,23,42,0.85)';
      ctx.fill();
      ctx.strokeStyle = isCur ? PAL.cyan : 'rgba(148,163,184,0.28)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = bit ? PAL.green : PAL.muted;
      ctx.font = '700 12px "Consolas", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(bits[i], bx0 + i * (bw + 4) + bw / 2, by0 + 18);
    }
    drawPill(ctx, bx0 + 8 * 30 + 26, by0 + 14, 'ACK', 'rgba(34,197,94,0.28)', '#86efac');
  }

  // 8. UART 异步串口与 8N1 比特帧
  function renderUart(ctx, w, h, t, st) {
    const cross = (st.mode || 'cross') === 'cross';
    drawCard(ctx, 28, 28, 664, 292, cross ? 'UART 正确交叉接线 (TX ↔ RX) 与 8N1 帧传输' : 'UART 接线错误 (TX ↔ TX 碰撞，无法通信)', cross ? PAL.green : PAL.rose);

    drawChip(ctx, 56, 98, 126, 126, 'K230 主板', 'UART2', PAL.cyan);
    drawChip(ctx, 536, 98, 126, 126, '串口外设', '蓝牙 / GPS', PAL.purple);

    drawPill(ctx, 198, 130, 'TX', 'rgba(56,189,248,0.25)', '#7dd3fc');
    drawPill(ctx, 198, 194, 'RX', 'rgba(34,197,94,0.25)', '#86efac');
    drawPill(ctx, 520, 130, 'TX', 'rgba(56,189,248,0.25)', '#7dd3fc');
    drawPill(ctx, 520, 194, 'RX', 'rgba(34,197,94,0.25)', '#86efac');

    if (cross) {
      drawWireParticles(ctx, [[216, 130], [320, 130], [400, 194], [502, 194]], t, 6, 0.22, PAL.cyan, 3.4);
      drawWireParticles(ctx, [[502, 130], [400, 130], [320, 194], [216, 194]], t, 6, 0.22, PAL.green, 3.4);
    } else {
      drawWireParticles(ctx, [[216, 130], [358, 130]], t, 3, 0.25, PAL.rose, 3.4);
      drawWireParticles(ctx, [[502, 130], [362, 130]], t, 3, 0.25, PAL.rose, 3.4);
      drawPill(ctx, 360, 130, '⚡ TX 信号冲突', 'rgba(244,63,94,0.45)', '#fff');
      ctx.strokeStyle = 'rgba(148,163,184,0.3)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(216, 194); ctx.lineTo(502, 194); ctx.stroke();
      ctx.setLineDash([]);
    }

    // 底部 8N1 字节帧结构图
    const frame = [
      { t: 'START', v: '0', c: PAL.amber },
      { t: 'D0', v: '1', c: PAL.cyan }, { t: 'D1', v: '0', c: PAL.cyan },
      { t: 'D2', v: '0', c: PAL.cyan }, { t: 'D3', v: '0', c: PAL.cyan },
      { t: 'D4', v: '1', c: PAL.cyan }, { t: 'D5', v: '0', c: PAL.cyan },
      { t: 'D6', v: '1', c: PAL.cyan }, { t: 'D7', v: '0', c: PAL.cyan },
      { t: 'STOP', v: '1', c: PAL.green }
    ];
    const activeBit = Math.floor((t * 3.5) % frame.length);
    const fx0 = 80;
    frame.forEach((b, idx) => {
      const fx = fx0 + idx * 56;
      rrect(ctx, fx, 246, 50, 48, 7);
      ctx.fillStyle = (cross && idx === activeBit) ? 'rgba(56,189,248,0.28)' : 'rgba(15,23,42,0.85)';
      ctx.fill();
      ctx.strokeStyle = b.c;
      ctx.lineWidth = (cross && idx === activeBit) ? 2 : 1;
      ctx.stroke();
      ctx.fillStyle = b.c;
      ctx.font = '700 10px "Consolas", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(b.t, fx + 25, 261);
      ctx.fillStyle = PAL.text;
      ctx.font = '700 14px "Consolas", monospace';
      ctx.fillText(b.v, fx + 25, 282);
    });
  }

  // 9. ADC 模数转换与 12 位量化
  function renderAdc(ctx, w, h, t, st) {
    const amp = clamp(st.amp ?? 70, 15, 95) / 100;
    drawCard(ctx, 28, 28, 434, 292, '模拟连续信号 → 采样保持 → 12 位阶梯量化', PAL.cyan);
    const ox = 52, oy = 74, ow = 386, oh = 186;

    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    for (let i = 0; i <= 4; i++) {
      const y = oy + (oh * i) / 4;
      ctx.beginPath(); ctx.moveTo(ox, y); ctx.lineTo(ox + ow, y); ctx.stroke();
    }

    // 连续模拟正弦波
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= ow; i += 2) {
      const ph = (i / ow) * Math.PI * 2.4 - t * 1.1;
      const norm = 0.5 + 0.44 * amp * Math.sin(ph);
      const y = oy + oh - norm * oh;
      if (i === 0) ctx.moveTo(ox + i, y);
      else ctx.lineTo(ox + i, y);
    }
    ctx.stroke();

    // 阶梯量化波形
    const steps = 16;
    const stepW = ow / steps;
    let latestNorm = 0.5;
    ctx.strokeStyle = PAL.cyan;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let s = 0; s < steps; s++) {
      const sx = ox + s * stepW;
      const ph = ((s * stepW) / ow) * Math.PI * 2.4 - t * 1.1;
      const raw = 0.5 + 0.44 * amp * Math.sin(ph);
      const q = Math.round(raw * 12) / 12;
      if (s === steps - 1) latestNorm = raw;
      const y = oy + oh - q * oh;
      if (s === 0) ctx.moveTo(sx, y);
      else ctx.lineTo(sx, y);
      ctx.lineTo(sx + stepW, y);
    }
    ctx.stroke();

    const volt = (latestNorm * 1.8).toFixed(2);
    const code12 = Math.round(latestNorm * 4095);
    const binStr = code12.toString(2).padStart(12, '0');

    // 右侧 12-bit 二进制输出卡片
    drawCard(ctx, 480, 28, 212, 292, 'K230 12-Bit ADC 实时码值', PAL.green);
    drawGauge(ctx, 586, 116, 42, latestNorm, volt + 'V', '输入模拟电压', PAL.amber);
    drawPill(ctx, 586, 196, `十进制：${code12} / 4095`, 'rgba(56,189,248,0.22)', '#7dd3fc');
    ctx.fillStyle = PAL.muted;
    ctx.font = '10.5px "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('12 位二进制寄存器', 586, 232);
    rrect(ctx, 498, 246, 176, 36, 8);
    ctx.fillStyle = '#090f1d';
    ctx.fill();
    ctx.strokeStyle = PAL.green;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#86efac';
    ctx.font = '700 13px "Consolas", monospace';
    ctx.fillText(binStr, 586, 268);
  }

  // 10. 摄像头成像与 CIE LAB 二值化掩膜
  function renderColorLab(ctx, w, h, t, st) {
    const aMin = st.aMin ?? 22;
    drawCard(ctx, 28, 28, 204, 292, '① 摄像头 RGB 原始画面', PAL.cyan);
    drawCard(ctx, 252, 28, 216, 292, '② CIE LAB 色彩投影过滤', PAL.purple);
    drawCard(ctx, 488, 28, 204, 292, '③ 二值化黑白掩膜', PAL.green);

    // 原始画面中的红/绿/蓝三个运动物体
    const objs = [
      { name: '红球', col: '#ef4444', aVal: 58, x: 130 + Math.sin(t * 0.9) * 34, y: 120 },
      { name: '绿块', col: '#22c55e', aVal: -48, x: 112 + Math.cos(t * 0.8) * 30, y: 196 },
      { name: '蓝块', col: '#3b82f6', aVal: 6, x: 158 + Math.sin(t * 1.1) * 24, y: 254 }
    ];
    objs.forEach((o) => {
      ctx.fillStyle = o.col;
      ctx.beginPath(); ctx.arc(o.x, o.y, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '700 10px "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(o.name, o.x, o.y + 4);
    });

    // 中间 LAB A 轴过滤滑窗
    const ax0 = 278, aw = 164, ay = 166;
    const grad = ctx.createLinearGradient(ax0, ay, ax0 + aw, ay);
    grad.addColorStop(0, '#22c55e');
    grad.addColorStop(0.5, '#64748b');
    grad.addColorStop(1, '#ef4444');
    rrect(ctx, ax0, ay - 10, aw, 20, 10);
    ctx.fillStyle = grad;
    ctx.fill();

    // A_min 阈值线
    const threshX = ax0 + ((aMin + 80) / 160) * aw;
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(threshX, ay - 36); ctx.lineTo(threshX, ay + 36); ctx.stroke();
    drawPill(ctx, threshX, ay - 46, `A_min = ${aMin}`, 'rgba(250,204,21,0.25)', '#fde047');

    // 在 A 轴上标注三物体的位置
    objs.forEach((o) => {
      const ox = ax0 + ((o.aVal + 80) / 160) * aw;
      const hit = o.aVal >= aMin;
      ctx.fillStyle = o.col;
      ctx.strokeStyle = hit ? '#fff' : '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ox, ay, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    ctx.fillStyle = PAL.muted;
    ctx.font = '10.5px "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('绿 (-A)  ◀──── 色彩轴 ────▶  红 (+A)', 360, 224);
    ctx.fillText('仅保留阈值线右侧的像素', 360, 250);

    // 右侧黑白二值化掩膜结果
    rrect(ctx, 504, 66, 172, 230, 8);
    ctx.fillStyle = '#050811';
    ctx.fill();
    objs.forEach((o) => {
      const hit = o.aVal >= aMin;
      const mx = 590 + (o.x - 130) * 0.85;
      if (hit) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(mx, o.y, 20, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = PAL.green;
        ctx.lineWidth = 2;
        ctx.strokeRect(mx - 24, o.y - 24, 48, 48);
      } else {
        ctx.strokeStyle = 'rgba(148,163,184,0.18)';
        ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.arc(mx, o.y, 18, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
    });
  }

  // 11. K230 KPU AI 推理流水线
  function renderKpuPipeline(ctx, w, h, t, st) {
    const isFace = (st.mode || 'face') === 'face';
    drawCard(ctx, 28, 28, 664, 292, isFace ? 'CanMV K230 KPU 人脸检测端到端硬件流水线' : 'CanMV K230 YOLOv8n 80类万物识别流水线', PAL.cyan);

    const stages = [
      { x: 50,  w: 118, title: '① Sensor', sub: 'CSI 原始帧', col: PAL.blue },
      { x: 204, w: 118, title: '② AI2D',   sub: '硬件缩放 320²', col: PAL.purple },
      { x: 358, w: 132, title: '③ KPU 卷积', sub: isFace ? 'face_det.kmodel' : 'yolov8n.kmodel', col: PAL.amber },
      { x: 526, w: 142, title: '④ NMS 输出', sub: isFace ? '人脸框 + 置信度' : '类别 + 坐标框', col: PAL.green }
    ];

    // 阶段连线与流动张量粒子
    for (let i = 0; i < stages.length - 1; i++) {
      const x1 = stages[i].x + stages[i].w;
      const x2 = stages[i + 1].x;
      drawWireParticles(ctx, [[x1, 152], [x2, 152]], t - i * 0.25, 3, 0.45, stages[i + 1].col, 3.2);
    }

    const activeStage = Math.floor((t * 1.2) % 4);
    stages.forEach((s, idx) => {
      const isAct = idx === activeStage;
      drawChip(ctx, s.x, 102, s.w, 100, s.title, s.sub, isAct ? s.col : 'rgba(148,163,184,0.35)');
      if (isAct) {
        drawPill(ctx, s.x + s.w / 2, 224, '⚡ 硬件加速中', s.col + '33', s.col);
      }
    });

    // 底部性能指标条
    drawPill(ctx, 180, 276, 'AI2D 零 CPU 拷贝', 'rgba(168,85,247,0.2)', '#d8b4fe');
    drawPill(ctx, 360, 276, isFace ? '推理耗时 ≈ 8 ms (30 FPS)' : '推理耗时 ≈ 18 ms (25 FPS)', 'rgba(245,158,11,0.22)', '#fde68a');
    drawPill(ctx, 548, 276, '实时回传电脑视觉窗', 'rgba(34,197,94,0.22)', '#86efac');
  }

  // 12. WiFi MJPEG & MQTT 物联网通信
  function renderWifiMqtt(ctx, w, h, t, st) {
    const isMqtt = (st.mode || 'mqtt') === 'mqtt';
    if (isMqtt) {
      drawCard(ctx, 28, 28, 664, 292, 'MQTT 物联网发布/订阅 (Pub/Sub) 路由架构', PAL.teal);
      drawChip(ctx, 54, 122, 126, 100, 'CanMV K230', '发布者 Publisher', PAL.cyan);
      drawChip(ctx, 294, 108, 134, 128, 'MQTT Broker', '主题路由器', PAL.teal);
      drawChip(ctx, 542, 74, 126, 78, '手机 App', '订阅 /k230/temp', PAL.green);
      drawChip(ctx, 542, 194, 126, 78, '云端大屏', '订阅 /k230/ai', PAL.purple);

      drawWireParticles(ctx, [[180, 172], [294, 172]], t, 5, 0.25, PAL.cyan, 3.4);
      drawWireParticles(ctx, [[428, 152], [542, 113]], t, 4, 0.25, PAL.green, 3.2);
      drawWireParticles(ctx, [[428, 192], [542, 233]], t, 4, 0.25, PAL.purple, 3.2);

      drawPill(ctx, 237, 144, 'Publish JSON', 'rgba(56,189,248,0.22)', '#7dd3fc');
      drawPill(ctx, 361, 266, '解耦通信：设备只需知道 Broker 地址与 Topic 主题名', 'rgba(20,184,166,0.2)', '#99f6e4');
    } else {
      drawCard(ctx, 28, 28, 664, 292, 'WiFi 局域网 HTTP MJPEG 高帧率实时视频流', PAL.blue);
      drawChip(ctx, 58, 118, 134, 106, 'CanMV K230', 'HTTP :8080/stream', PAL.cyan);
      drawChip(ctx, 304, 128, 112, 86, '2.4GHz 路由器', '同一局域网', PAL.amber);
      drawChip(ctx, 526, 118, 138, 106, '电脑视觉窗', '20~30 FPS 解码', PAL.green);

      drawWireParticles(ctx, [[192, 171], [304, 171]], t, 6, 0.3, PAL.cyan, 3.4);
      drawWireParticles(ctx, [[416, 171], [526, 171]], t, 6, 0.3, PAL.green, 3.4);
      drawPill(ctx, 248, 142, 'JPEG 帧流', 'rgba(56,189,248,0.22)', '#7dd3fc');
      drawPill(ctx, 471, 142, 'multipart/x-mixed', 'rgba(34,197,94,0.22)', '#86efac');
      drawPill(ctx, 360, 272, '比 USB 串口快 5~8 倍，适合高清流畅演示与远程监控', 'rgba(59,130,246,0.2)', '#93c5fd');
    }
  }

  const RENDERERS = {
    ohm: renderOhm,
    pwm: renderPwm,
    pullup_debounce: renderPullup,
    power_safety: renderPowerSafety,
    sensor: renderSensor,
    servo_motor: renderServoMotor,
    i2c: renderI2c,
    uart: renderUart,
    adc: renderAdc,
    color_lab: renderColorLab,
    kpu_pipeline: renderKpuPipeline,
    wifi_mqtt: renderWifiMqtt
  };

  // ==================== 互动控制器（含慢速稳定时钟 + 播放控制条） ====================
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

      this.currentIndex = 0;
      this.state = {};
      this.rafId = null;
      this.running = false;
      this.paused = false;
      this.speed = 1.0; // 1.0 已校准为舒适慢节奏（旧版速度的 ~0.42 倍）
      this.simTime = 0;
      this.lastFrameMs = 0;

      this.buildNav();
      this.selectLesson(0);
    }

    buildNav() {
      if (!this.navEl) return;
      this.navEl.innerHTML = '';
      let lastGroup = '';
      LESSONS.forEach((ls, idx) => {
        if (ls.group !== lastGroup) {
          lastGroup = ls.group;
          const gh = document.createElement('div');
          gh.className = 'elab-nav-group';
          gh.textContent = ls.group;
          this.navEl.appendChild(gh);
        }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tut-nav-btn' + (idx === 0 ? ' active' : '');
        btn.dataset.idx = String(idx);
        btn.innerHTML = `<span class="elab-nav-ico">${ls.icon}</span><span>${ls.title}</span>`;
        btn.addEventListener('click', () => this.selectLesson(idx));
        this.navEl.appendChild(btn);
      });
    }

    selectLesson(idx) {
      this.currentIndex = clamp(idx, 0, LESSONS.length - 1);
      const ls = LESSONS[this.currentIndex];
      this.state = {};
      if (ls.controls) ls.controls.forEach((c) => { this.state[c.key] = c.value; });
      if (ls.modes && ls.modes.length) this.state.mode = ls.modes[0].key;
      this.simTime = 0;

      if (this.navEl) {
        this.navEl.querySelectorAll('.tut-nav-btn').forEach((b) => {
          b.classList.toggle('active', Number(b.dataset.idx) === this.currentIndex);
        });
      }
      if (this.titleEl) this.titleEl.textContent = `${ls.icon} ${ls.title}`;
      if (this.analogyEl) this.analogyEl.textContent = ls.analogy;
      if (this.summaryEl) this.summaryEl.textContent = ls.summary;
      if (this.takeawayEl) this.takeawayEl.textContent = ls.takeaway;

      this.buildControls(ls);
      this.renderOnce();
    }

    buildControls(ls) {
      if (!this.controlsEl) return;
      this.controlsEl.innerHTML = '';

      // 1) 商业级播放控制条（暂停/播放 + 0.5× / 1× / 1.5× 倍速 + 重播）
      const transport = document.createElement('div');
      transport.className = 'elab-transport-bar';

      const btnPlay = document.createElement('button');
      btnPlay.type = 'button';
      btnPlay.className = 'elab-tr-btn';
      btnPlay.textContent = this.paused ? '▶ 继续播放' : '⏸ 暂停动画';
      btnPlay.addEventListener('click', () => {
        this.paused = !this.paused;
        btnPlay.textContent = this.paused ? '▶ 继续播放' : '⏸ 暂停动画';
        btnPlay.classList.toggle('active', this.paused);
      });
      transport.appendChild(btnPlay);

      [0.5, 1.0, 1.5].forEach((sp) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'elab-tr-btn' + (this.speed === sp ? ' active' : '');
        b.textContent = sp === 0.5 ? '0.5× 慢放' : (sp === 1.0 ? '1× 标准' : '1.5× 加快');
        b.addEventListener('click', () => {
          this.speed = sp;
          transport.querySelectorAll('.elab-speed-btn').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
        });
        b.classList.add('elab-speed-btn');
        transport.appendChild(b);
      });

      const btnReset = document.createElement('button');
      btnReset.type = 'button';
      btnReset.className = 'elab-tr-btn';
      btnReset.textContent = '↺ 重播';
      btnReset.addEventListener('click', () => { this.simTime = 0; this.renderOnce(); });
      transport.appendChild(btnReset);

      this.controlsEl.appendChild(transport);

      // 2) 模式切换按钮
      if (ls.modes && ls.modes.length) {
        const modeRow = document.createElement('div');
        modeRow.className = 'elab-mode-row';
        ls.modes.forEach((m) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'pf-pill' + (this.state.mode === m.key ? ' active' : '');
          b.textContent = m.label;
          b.addEventListener('click', () => {
            this.state.mode = m.key;
            modeRow.querySelectorAll('.pf-pill').forEach((x) => x.classList.remove('active'));
            b.classList.add('active');
            this.renderOnce();
          });
          modeRow.appendChild(b);
        });
        this.controlsEl.appendChild(modeRow);
      }

      // 3) 物理参数滑块
      if (ls.controls && ls.controls.length) {
        const sliderWrap = document.createElement('div');
        sliderWrap.className = 'elab-sliders-row';
        ls.controls.forEach((c) => {
          const item = document.createElement('label');
          item.className = 'elab-slider-item';
          const valSpan = document.createElement('strong');
          valSpan.textContent = `${c.value} ${c.unit}`;
          const head = document.createElement('div');
          head.className = 'elab-slider-head';
          head.innerHTML = `<span>${c.label}</span>`;
          head.appendChild(valSpan);

          const inp = document.createElement('input');
          inp.type = 'range';
          inp.min = String(c.min);
          inp.max = String(c.max);
          inp.step = String(c.step || 1);
          inp.value = String(c.value);
          inp.addEventListener('input', () => {
            const v = parseFloat(inp.value);
            this.state[c.key] = v;
            valSpan.textContent = `${v} ${c.unit}`;
            this.renderOnce();
          });
          item.appendChild(head);
          item.appendChild(inp);
          sliderWrap.appendChild(item);
        });
        this.controlsEl.appendChild(sliderWrap);
      }
    }

    renderOnce() {
      if (!this.canvas || !this.ctx) return;
      const logicalW = 720, logicalH = 348;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (this.canvas.width !== logicalW * dpr || this.canvas.height !== logicalH * dpr) {
        this.canvas.width = logicalW * dpr;
        this.canvas.height = logicalH * dpr;
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);
      drawStudioBackdrop(ctx, logicalW, logicalH);

      const ls = LESSONS[this.currentIndex];
      const fn = RENDERERS[ls.id];
      if (fn) fn(ctx, logicalW, logicalH, this.simTime, this.state);

      ctx.restore();
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastFrameMs = performance.now();
      const tick = (now) => {
        if (!this.running) return;
        const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameMs) / 1000));
        this.lastFrameMs = now;
        if (!this.paused) {
          this.simTime += dt * this.speed;
        }
        this.renderOnce();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }
  }

  return {
    LESSONS,
    RENDERERS,
    LabController
  };
})();
