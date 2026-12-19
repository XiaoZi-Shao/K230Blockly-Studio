/**
 * K230Blockly Studio v3.2 — 下拉选项鼠标悬停中文讲解气泡
 * 当中小学生把鼠标悬停在积木的下拉菜单选项上时，自动在旁边弹出大白话中文讲解。
 */
(function () {
  'use strict';

  // 关键词 -> { title, desc }（按包含匹配，覆盖所有易混淆的专业术语）
  const OPTION_GUIDE = [
    {
      match: '×2',
      title: '×2（外接传感器分压还原）',
      desc: '01Studio K230 的 ADC0/ADC1 通道内部自带 1/2 保护分压电路，把 0~3.6V 信号减半测量。选「×2」会自动乘 2 还原真实传感器电压，接土壤湿度、光敏等常见 3.3V 模块时默认选这一项！'
    },
    {
      match: '×1',
      title: '×1（原始引脚电压）',
      desc: '不做乘 2 换算，直接返回芯片 ADC 脚测到的原始电压。适合直接测量 0~1.8V 的微弱信号（如 ADC2/ADC3），或你自己已经用电阻做过分压的实验。'
    },
    {
      match: 'PULL_UP',
      title: '上拉输入（PULL_UP）',
      desc: '引脚内部接一个弱电阻连到 3.3V：没按按钮时读到 1（高电平），按下接地时读到 0（低电平）。最适合接普通按键开关，防止引脚悬空乱跳！'
    },
    {
      match: 'PULL_DOWN',
      title: '下拉输入（PULL_DOWN）',
      desc: '引脚内部接一个弱电阻连到 GND：平时没信号时稳定读到 0（低电平），传感器输出高电平时读到 1。适合接人体红外 PIR、触摸开关等高电平触发模块。'
    },
    {
      match: '无上拉',
      title: '无上下拉（浮空输入）',
      desc: '不启用内部电阻，完全由外部传感器模块自己输出高低电平。注意：如果引脚什么都没接，数值可能会随机跳动。'
    },
    {
      match: '高电平',
      title: '高电平（1 / 3.3V / 开启）',
      desc: '让引脚输出 3.3V 电压。通常用来点亮 LED 灯、打开继电器或给模块发送“启动”信号。'
    },
    {
      match: '低电平',
      title: '低电平（0 / 0V / 关闭）',
      desc: '让引脚输出 0V（接地）。通常用来熄灭 LED 灯、关闭继电器或让设备停止工作。'
    },
    {
      match: '65535',
      title: '原始模拟值（0 ~ 65535）',
      desc: '16 位高精度原始数字量：0 表示 0V，65535 表示满量程电压。适合需要精细阈值判断的实验。'
    },
    {
      match: '1023',
      title: 'Arduino 兼容值（0 ~ 1023）',
      desc: '自动换算成传统 10 位模拟量（0~1023），如果你以前学过 Arduino 或 Mind+，选这个数值范围最熟悉！'
    },
    {
      match: '百分比',
      title: '百分比数值（0 ~ 100%）',
      desc: '自动把传感器电压换算成 0%~100% 的直观百分比，小学生写“如果 > 50”判断时最容易理解！'
    },
    {
      match: '0~3.6V',
      title: '安全宽量程通道（0 ~ 3.6V）',
      desc: 'ADC0（Pin 32）和 ADC1（Pin 36）支持 0~3.6V，可以直接接常见的 3.3V 土壤湿度、光敏、旋钮传感器，最推荐中小学生使用！'
    },
    {
      match: '0~1.8V',
      title: '⚠️ 低压通道（仅 0 ~ 1.8V）',
      desc: 'ADC2（Pin 38）和 ADC3（Pin 40）最高只能承受 1.8V！严禁直接接 3.3V 或 5V 传感器，否则可能损坏芯片。'
    },
    {
      match: 'DHT11',
      title: 'DHT11 基础温湿度传感器',
      desc: '蓝色外壳，中小学课堂最常见，测温范围 0~50℃，湿度 20~90%，每次读取建议间隔 1~2 秒。'
    },
    {
      match: 'DHT22',
      title: 'DHT22 高精度温湿度传感器',
      desc: '白色外壳，精度更高（小数点后 1 位），测温范围 -40~80℃，适合气象站进阶实验。'
    },
    {
      match: 'MQ-2',
      title: 'MQ-2 烟雾 / 可燃气体传感器',
      desc: '检测烟雾、液化气、丙烷等可燃气体浓度。通电后需要预热约 20~30 秒读数才稳定。'
    },
    {
      match: 'MQ-135',
      title: 'MQ-135 空气质量传感器',
      desc: '检测氨气、苯、酒精、烟雾等有害气体，用来评估教室或室内空气质量。'
    },
    {
      match: 'IDE',
      title: 'IDE 预览模式',
      desc: '不外接屏幕时选这一项，摄像头画面会传回电脑端显示（适合只有主板和摄像头的课堂场景）。'
    },
    {
      match: '800×480',
      title: '800×480 高清分辨率',
      desc: '适合 01Studio 3.5 寸 MIPI 触摸屏，画面最清晰，但图像处理速度略慢。'
    },
    {
      match: '640×480',
      title: '640×480 标准分辨率（推荐）',
      desc: '清晰度与识别帧率最均衡，适合二维码识别、颜色追踪等大多数 AI 视觉实验。'
    },
    {
      match: '320×240',
      title: '320×240 流畅分辨率',
      desc: '画面尺寸小、识别速度最快，适合巡线小车或高速追踪实验。'
    },
    {
      match: 'UART1',
      title: '硬件串口 UART1（Pin 8/10）',
      desc: '对应 GPIO3 (TX 发送) 和 GPIO4 (RX 接收)，可接 MP3 语音模块、蓝牙模块或 GPS。'
    },
    {
      match: 'UART2',
      title: '硬件串口 UART2（Pin 3/5）',
      desc: '对应 GPIO11 (TX) 和 GPIO12 (RX)。注意：它和 I2C2 共用引脚，不要同时开启！'
    },
    {
      match: 'PWM0',
      title: '硬件 PWM0 通道（Pin 13 / GPIO42）',
      desc: '可精准输出脉冲信号，常用于舵机转角控制、水泵/风扇无级调速或 LED 呼吸灯。'
    },
    {
      match: 'PWM1',
      title: '硬件 PWM1 通道（Pin 15 / GPIO43）',
      desc: '第二路硬件 PWM，智慧农业项目中默认用于控制散热风扇转速。'
    },
    {
      match: 'GREEN',
      title: '绿灯通行状态',
      desc: '自动点亮绿灯，同时熄灭红灯和黄灯。'
    },
    {
      match: 'YELLOW',
      title: '黄灯警示状态',
      desc: '自动点亮黄灯，同时熄灭红灯和绿灯。'
    },
    {
      match: 'RED',
      title: '红灯停行状态',
      desc: '自动点亮红灯，同时熄灭黄灯和绿灯。'
    },
    {
      match: 'FPIOA',
      title: 'FPIOA 引脚功能复用',
      desc: 'K230 芯片的特色功能：同一个物理排针可以通过软件切换成 GPIO、PWM、UART 或 I2C 不同角色。'
    }
  ];

  // 创建悬浮讲解气泡
  let tipEl = null;
  function ensureTipEl() {
    if (tipEl) return tipEl;
    tipEl = document.createElement('div');
    tipEl.id = 'optionHelpTooltip';
    tipEl.className = 'option-help-tooltip';
    tipEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tipEl);
    return tipEl;
  }

  function findGuide(text) {
    if (!text) return null;
    for (let i = 0; i < OPTION_GUIDE.length; i++) {
      if (text.includes(OPTION_GUIDE[i].match)) return OPTION_GUIDE[i];
    }
    return null;
  }

  function showTip(itemEl, guide) {
    const el = ensureTipEl();
    el.innerHTML = `<div class="oht-title">💡 ${guide.title}</div><div class="oht-desc">${guide.desc}</div>`;
    el.style.display = 'block';
    const rect = itemEl.getBoundingClientRect();
    const tipW = 290;
    let left = rect.right + 12;
    if (left + tipW > window.innerWidth - 12) {
      left = Math.max(12, rect.left - tipW - 12);
    }
    let top = rect.top - 6;
    if (top + 120 > window.innerHeight - 12) {
      top = Math.max(12, window.innerHeight - 132);
    }
    el.style.left = left + 'px';
    el.style.top = top + 'px';
  }

  function hideTip() {
    if (tipEl) tipEl.style.display = 'none';
  }

  // 全局事件代理监听所有 Blockly 下拉菜单项的悬停
  document.addEventListener('mouseover', (e) => {
    const item = e.target && e.target.closest ? e.target.closest('.blocklyMenuItem') : null;
    if (!item) {
      hideTip();
      return;
    }
    const text = (item.textContent || '').trim();
    const guide = findGuide(text);
    if (guide) showTip(item, guide);
    else hideTip();
  }, true);

  document.addEventListener('mousedown', hideTip, true);
  document.addEventListener('keydown', hideTip, true);
})();
