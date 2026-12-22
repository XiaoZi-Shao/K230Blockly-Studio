/**
 * K230Blockly Studio v3.3 — 面向中小学生的积木中文图文教程数据
 * 已与软件左侧 18 大商业分类 100% 同步（内置彩色 SVG 硬件接线图谱）
 */
(function () {
  'use strict';

  function makeWiringSvg(sensorTitle, wires) {
    const h = 42 + wires.length * 30;
    const rows = wires.map((w, i) => {
      const y = 34 + i * 30;
      return `
        <rect x="12" y="${y - 11}" width="142" height="22" rx="6" fill="#0f172a"/>
        <text x="83" y="${y + 4}" fill="#f8fafc" font-size="11" font-weight="700" text-anchor="middle">${w.k230}</text>
        <path d="M 154 ${y} C 200 ${y}, 216 ${y}, 262 ${y}" stroke="${w.color}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle cx="154" cy="${y}" r="4" fill="${w.color}"/>
        <circle cx="262" cy="${y}" r="4" fill="${w.color}"/>
        <rect x="262" y="${y - 11}" width="136" height="22" rx="6" fill="#1e293b"/>
        <text x="330" y="${y + 4}" fill="#e2e8f0" font-size="11" font-weight="700" text-anchor="middle">${w.sensor}</text>
      `;
    }).join('');
    return `<svg width="410" height="${h}" viewBox="0 0 410 ${h}" style="width:100%;max-width:440px;height:auto;display:block;margin-top:8px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;" xmlns="http://www.w3.org/2000/svg">
      <text x="83" y="16" fill="#0284c7" font-size="11" font-weight="800" text-anchor="middle">CanMV K230 排针</text>
      <text x="330" y="16" fill="#059669" font-size="11" font-weight="800" text-anchor="middle">${sensorTitle}</text>
      ${rows}
    </svg>`;
  }

  
  function makeFlowSvg(title, steps) {
    const bw = 92, gap = 14, padX = 14;
    const totalW = Math.max(410, padX * 2 + steps.length * bw + (steps.length - 1) * gap);
    const items = steps.map((s, i) => {
      const x = padX + i * (bw + gap);
      const arrow = i < steps.length - 1
        ? `<line x1="${x + bw + 2}" y1="52" x2="${x + bw + gap - 3}" y2="52" stroke="#64748b" stroke-width="2"/><polygon points="${x + bw + gap - 2},52 ${x + bw + gap - 7},48 ${x + bw + gap - 7},56" fill="#64748b"/>`
        : '';
      return `
        <rect x="${x}" y="28" width="${bw}" height="48" rx="9" fill="#0f172a" stroke="${s.color || '#38bdf8'}" stroke-width="1.6"/>
        <text x="${x + bw / 2}" y="48" fill="#f8fafc" font-size="11" font-weight="700" text-anchor="middle">${s.title}</text>
        <text x="${x + bw / 2}" y="65" fill="#94a3b8" font-size="9.5" text-anchor="middle">${s.sub || ''}</text>
        ${arrow}
      `;
    }).join('');
    return `<svg width="${totalW}" height="90" viewBox="0 0 ${totalW} 90" style="width:100%;max-width:480px;height:auto;display:block;margin-top:8px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;" xmlns="http://www.w3.org/2000/svg">
      <text x="14" y="17" fill="#0284c7" font-size="11" font-weight="800">${title}</text>
      ${items}
    </svg>`;
  }

  window.K230_TUTORIALS = [
    {
      id: 'wiring_guides',
      name: '🔌 常用接线图谱',
      color: '#0284c7',
      intro: '动手接传感器前先看彩线图！红线接电源、黑线接地线 GND、彩色线接信号脚，防接反防烧板。',
      blocks: [
        {
          title: 'I2C 通用接线（OLED / SCD40 / BH1750 / BMP280 / MPU6050 / TTS）',
          desc: '所有 I2C 模块只需 4 根杜邦线！多个 I2C 传感器还可以并联到同一组 I2C2 接口上同时使用。',
          example: '默认使用 I2C2：SCL 接 Pin 3 (GPIO11)，SDA 接 Pin 5 (GPIO12)，供电接 Pin 1 (3.3V) 和 Pin 6 (GND)。',
          code: 'I2C(2, scl=Pin(11), sda=Pin(12))',
          svg: makeWiringSvg('I2C 传感器 / OLED', [
            { k230: 'Pin 1 · 3.3V', sensor: 'VCC (+)', color: '#ef4444' },
            { k230: 'Pin 6 · GND',  sensor: 'GND (-)', color: '#334155' },
            { k230: 'Pin 3 · GPIO11 (SCL)', sensor: 'SCL 时钟', color: '#22c55e' },
            { k230: 'Pin 5 · GPIO12 (SDA)', sensor: 'SDA 数据', color: '#3b82f6' }
          ])
        },
        {
          title: 'HC-SR04 超声波测距模块接线',
          desc: '超声波发射端 Trig 与接收端 Echo 分别接任意两根普通数字 GPIO 引脚即可。',
          example: '推荐 Trig 接 Pin 7 (GPIO2)，Echo 接 Pin 11 (GPIO5)，供电接 5V 与 GND。',
          code: 'HCSR04(trig=2, echo=5)',
          svg: makeWiringSvg('HC-SR04 超声波', [
            { k230: 'Pin 2 · 5V',   sensor: 'VCC (5V)', color: '#ef4444' },
            { k230: 'Pin 6 · GND',  sensor: 'GND',      color: '#334155' },
            { k230: 'Pin 7 · GPIO2', sensor: 'Trig 触发', color: '#f59e0b' },
            { k230: 'Pin 11 · GPIO5', sensor: 'Echo 回响', color: '#8b5cf6' }
          ])
        },
        {
          title: 'SG90 舵机 / PWM 调速接线',
          desc: '舵机需要硬件 PWM 脉冲控制角度（0°~180°）。CanMV K230 共有 4 路硬件 PWM：PWM0(Pin13/IO42)、PWM1(Pin15/IO43)、PWM2(Pin16/IO46)、PWM3(Pin18/IO47)。',
          example: '舵机橙/黄信号线接 Pin 13 (PWM0)，红线接 Pin 2 (5V)，棕/黑线接 Pin 6 (GND)。',
          code: 'PWM(0, freq=50, duty=7.5)',
          svg: makeWiringSvg('SG90 180° 舵机', [
            { k230: 'Pin 2 · 5V', sensor: '红线 VCC (5V)', color: '#ef4444' },
            { k230: 'Pin 6 · GND', sensor: '棕线 GND', color: '#334155' },
            { k230: 'Pin 13 · PWM0 (IO42)', sensor: '橙线 信号 SIG', color: '#a855f7' }
          ])
        },
        {
          title: '模拟传感器安全接线（土壤湿度 / 光敏 / 旋钮 / 气体）',
          desc: '⚠️ 重要安全提示：ADC0 (Pin 32) 和 ADC1 (Pin 36) 支持 0~3.6V；ADC2 (Pin 38) 和 ADC3 (Pin 40) 仅支持 0~1.8V，严禁直接接 3.3V/5V 传感器！',
          example: '中小学实验优先用 ADC0 (Pin 32) 和 ADC1 (Pin 36)，供电一律接 Pin 1 (3.3V) 避免超压。',
          code: 'ADC(0).read_u16() / ADC(1).read_uv()',
          svg: makeWiringSvg('土壤/光敏 模拟传感器', [
            { k230: 'Pin 1 · 3.3V', sensor: 'VCC (3.3V)', color: '#ef4444' },
            { k230: 'Pin 34 · GND', sensor: 'GND', color: '#334155' },
            { k230: 'Pin 32 · ADC0 (3.6V)', sensor: 'AO 模拟输出', color: '#eab308' }
          ])
        },
        {
          title: 'TB6612 电机驱动（水泵 / 风扇）接线',
          desc: '水泵和风扇电流较大，严禁直接插在 GPIO 上！必须通过 TB6612 驱动板连接。',
          example: '智慧农业标准接线：水泵方向 GPIO2 (Pin 7) + 调速 PWM0 (Pin 13)；风扇方向 GPIO5 (Pin 11) + 调速 PWM1 (Pin 15)。',
          code: 'Pump: IO2+PWM0 | Fan: IO5+PWM1',
          svg: makeWiringSvg('TB6612 水泵/风扇驱动', [
            { k230: 'Pin 7 · GPIO2', sensor: 'AIN1 水泵方向', color: '#0ea5e9' },
            { k230: 'Pin 13 · PWM0 (IO42)', sensor: 'PWMA 水泵调速', color: '#a855f7' },
            { k230: 'Pin 11 · GPIO5', sensor: 'BIN1 风扇方向', color: '#10b981' },
            { k230: 'Pin 15 · PWM1 (IO43)', sensor: 'PWMB 风扇调速', color: '#f97316' }
          ])
        }
      ]
    },
    {
      id: 'start',
      name: '🚀 开始与基础',
      color: '#475569',
      intro: '每个 K230 程序的起点！包含程序启动帽、串口打印、延时等待和定时执行任务。',
      blocks: [
        {
          title: '当 CanMV K230 上电启动时',
          desc: '所有程序从这块帽子积木开始往下顺序执行，就像 Scratch 里的“当绿旗被点击”。',
          example: '把初始化、亮灯、循环监测等积木依次拼在它下面即可。',
          code: '# 程序主入口'
        },
        {
          title: '串口打印输出',
          desc: '把文字或传感器读数发送到电脑右下角「串口排错」窗口，方便观察程序运行状态和调试。',
          example: '每隔 1 秒打印一次当前温度、湿度或超声波距离。',
          code: 'print("Hello CanMV K230!")'
        },
        {
          title: '等待（秒 / 毫秒）',
          desc: '让主板暂停一会儿再执行下一块积木。1 秒 = 1000 毫秒。',
          example: '开灯 → 等待 0.5 秒 → 关灯 → 等待 0.5 秒，就能做出闪烁效果！',
          code: 'time.sleep(1) / time.sleep_ms(500)'
        },
        {
          title: '每隔 N 秒执行（非阻塞定时）',
          desc: '不用卡死整个程序就能定时执行某件事，适合一边监测按键一边定时上报数据。',
          example: '在重复执行循环里，每隔 10 秒读取一次传感器并上传。',
          code: 'if time.time() - last >= 10: ...'
        }
      ]
    },
    {
      id: 'gpio_io',
      name: '🔌 引脚输入输出',
      color: '#2563EB',
      intro: '最核心的基础电子积木！控制高低电平、读取开关信号、读取模拟量（ADC）和输出 PWM 调光调速。',
      blocks: [
        {
          title: '设置数字引脚输出高/低电平',
          desc: '向任意选定的 GPIO 引脚输出高电平（3.3V，亮/开）或低电平（0V，灭/关）。点击引脚可弹出 40Pin 选针示意图！',
          example: '外接 LED 灯、有源蜂鸣器或普通继电器时直接用这块积木。',
          code: 'Pin(2, Pin.OUT).value(1)'
        },
        {
          title: '读取数字引脚电平（上拉/下拉/无）',
          desc: '读取引脚当前是高电平 (1) 还是低电平 (0)。上拉（PULL_UP）适合普通按键（没按为 1、按下为 0）；下拉（PULL_DOWN）适合人体红外等高电平触发模块（平时为 0、触发为 1）。',
          example: '配合「如果」积木判断：如果按键引脚 == 0，就点亮蓝灯。',
          code: 'Pin(21, Pin.IN, Pin.PULL_UP).value()'
        },
        {
          title: '读取模拟信号数值 (ADC)',
          desc: '直接读取模拟传感器的连续变化数值，支持 3 种格式：原始值 (0~65535)、Arduino 兼容 (0~1023)、百分比 (0~100%)。',
          example: '接旋钮电位器、光敏电阻、土壤湿度、雨滴传感器时，选「0~100% 百分比」小学生最容易做阈值判断！',
          code: 'ADC(0).read_u16()'
        },
        {
          title: '读取模拟输入电压 (V) · ×2 / ×1 分压倍率说明',
          desc: '读取传感器真实电压（单位 V）。01Studio K230 的 ADC0/ADC1 内部自带 1/2 保护分压电路，接 3.3V 传感器时选「×2 还原真实电压」；若直接测芯片原始脚（如 0~1.8V 的 ADC2/ADC3），则选「×1 原始引脚电压」。',
          example: '接光敏/土壤模块到 ADC0/ADC1 时保持默认「×2 还原真实电压」即可。',
          code: 'round(ADC(0).read_uv() / 1e6 * 2, 2)'
        },
        {
          title: '设置硬件 PWM 频率与占空比',
          desc: '通过快速开关脉冲调节平均电压，实现 LED 呼吸灯亮度调节、无源蜂鸣器发声或直流电机调速（K230 共 4 路：PWM0~PWM3）。',
          example: '频率设 1000Hz，占空比从 0% 渐变到 100%，LED 就会柔和渐亮。',
          code: 'PWM(0, freq=1000, duty=50)'
        },
        {
          title: '板载蓝灯 (GPIO52) 与用户按键 (GPIO21)',
          desc: '主板自带的贴片蓝色 LED 和实体按键，不需要接任何杜邦线，插上 Type-C 就能立刻做第一个互动实验！',
          example: '如果板载按键被按下 → 点亮板载蓝灯，否则熄灭。',
          code: 'Pin(52, Pin.OUT).value(1)'
        }
      ]
    },
    {
      id: 'sensors',
      name: '🌡️ 环境与传感',
      color: '#10B981',
      intro: '整合温湿度、超声波、红外、光照、气压、气体、六轴姿态、RFID 刷卡与 CO2 传感器，即插即用。',
      blocks: [
        {
          title: 'DHT11 / DHT22 温湿度 & DS18B20 防水温度',
          desc: '读取教室环境温度（℃）和空气湿度（%），DS18B20 还支持放入水中测量水温。',
          example: '搭配 OLED 屏幕做桌面气象站，或温度 > 30℃ 时自动开启散热风扇。',
          code: 'dht.DHT11(Pin(2)).temperature()'
        },
        {
          title: 'HC-SR04 超声波测距 (cm)',
          desc: '像蝙蝠一样发出超声波并计算回声时间，精准测量前方障碍物距离（2~400 厘米）。',
          example: '当距离 < 20 cm 时，控制舵机旋转 90° 自动打开智能垃圾桶盖！',
          code: 'hcsr04.distance_cm()'
        },
        {
          title: '人体红外 (PIR) / 红外避障 / 触摸与倾斜开关',
          desc: '判断有没有人经过、前方有没有障碍物、手指是否触摸或装置是否倾斜，返回真/假。',
          example: '检测到有人经过走廊 → 点亮 RGB 暖白夜灯 5 秒后自动熄灭。',
          code: 'Pin(2, Pin.IN).value() == 1'
        },
        {
          title: 'BH1750 光照 / BMP280 气压 / MPU6050 六轴 / SCD4x 二氧化碳',
          desc: 'I2C 高精度数字传感器家族，只需 4 根线接入 I2C2 (Pin3/Pin5) 即可读取 Lux 光照、大气压、三轴倾角或 CO2 浓度。',
          example: '注意：使用内置驱动的模块，可先在右下角「主板文件」点击「📚 部署10个驱动库」一键同步到 SD 卡。',
          code: 'i2c = I2C(2, scl=Pin(11), sda=Pin(12))'
        },
        {
          title: 'MQ-2 烟雾 / MQ-135 空气质量 / 旋钮电位器 / RFID 刷卡',
          desc: '覆盖烟雾报警、空气质量监测、旋钮调速以及校园一卡通 UID 卡号读取。',
          example: '烟雾数值超标时触发蜂鸣器报警并亮红灯；刷卡成功时舵机开门。',
          code: 'ADC(0).read_u16() / mfrc522.read_uid_hex()'
        }
      ]
    },
    {
      id: 'light_sound',
      name: '💡 灯光与声音',
      color: '#F59E0B',
      intro: '让作品会发光、会显示、会唱歌、还会说中文！滑动器直接拖动 0~255 配色。',
      blocks: [
        {
          title: '三色 RGB LED 与红绿灯模块',
          desc: '拖动滑块调节红(R)、绿(G)、蓝(B)亮度混合出任意颜色；红绿灯模块可一键切换绿灯/黄灯/红灯状态。',
          example: '用 3 个延时积木拼出“绿灯 5 秒 → 黄灯 2 秒 → 红灯 5 秒”的模拟十字路口。',
          code: 'RGB PWM / Traffic Light'
        },
        {
          title: 'WS2812 彩虹灯带 (NeoPixel)',
          desc: '一根信号线就能串联控制多颗全彩灯珠！记得先放「初始化 WS2812」积木，改完颜色后放「刷新显示」。',
          example: '用滑动器一键调出暖黄、天蓝、极光紫，还能逐颗点亮做流水灯。',
          code: 'np.fill((255, 0, 0)); np.write()'
        },
        {
          title: '0.96 寸 OLED 显示屏 (I2C)',
          desc: '在 128×64 像素小屏幕上显示文字和传感器数值，先放「初始化 OLED」，每次更新前建议先清屏。',
          example: '第 0 行显示标题，第 20 行显示温度，第 40 行显示湿度。',
          code: 'oled.text("Hello K230!", 0, 0); oled.show()'
        },
        {
          title: '蜂鸣器音符 / DFPlayer MP3 / Gravity 中文语音合成 (TTS)',
          desc: '蜂鸣器可演奏 Do-Re-Mi 音符；DFPlayer 可播报 TF 卡里的 MP3 音乐；Gravity TTS 直接把中文文字读出来！',
          example: '按下门铃按键 → 自动播报“您好，欢迎光临人工智能实验室”。',
          code: 'tts.speak("你好，欢迎来到人工智能课堂")'
        }
      ]
    },
    {
      id: 'motors',
      name: '⚙️ 电机与执行',
      color: '#F43F5E',
      intro: '驱动舵机转角、继电器开关、四驱小车底盘与步进电机，让创意作品真正“动”起来！',
      blocks: [
        {
          title: 'SG90 舵机滑块控制角度 (0° ~ 180°)',
          desc: '拖动滑动器直接设定角度，0° 到 180° 精准定位，适合垃圾桶开盖、道闸抬杆、机械爪。',
          example: '红外感应有人 → 舵机转到 90° 开门 → 等待 3 秒 → 转回 0° 关门。',
          code: 'pwm.duty(2.5 + angle / 18.0)'
        },
        {
          title: '继电器开关与通用数字执行器',
          desc: '用弱电安全控制大功率设备（如电磁锁、加湿器、风扇、电磁阀、LED 补光灯条）。',
          example: '土壤太干时吸合继电器打开电磁阀自动浇水。',
          code: 'Pin(4, Pin.OUT).value(1)'
        },
        {
          title: '小车方向控制（前进 / 后退 / 左转 / 右转 / 停止）',
          desc: '配合 01Studio pyMotors 电机驱动板，一块积木就能控制四驱智能小车全向运动。',
          example: '结合超声波测距积木：前方小于 25cm 自动右转避障，否则全速前进！',
          code: 'car_move("forward", 3000)'
        }
      ]
    },
    {
      id: 'basic_logic',
      name: '🔀 逻辑、循环、数学与文本',
      color: '#4C97FF',
      intro: '所有编程的通用基本功：条件判断、重复执行、数值映射与字符串拼接。',
      blocks: [
        {
          title: '如果...那么...否则 (if / else)',
          desc: '让主板学会“做决定”。条件成立就执行上面的积木，不成立就执行下面的积木。',
          example: '如果「温度 > 30」那么「打开风扇」，否则「关闭风扇」。',
          code: 'if temp > 30: ... else: ...'
        },
        {
          title: '一直重复执行 (while True) 与重复 N 次',
          desc: '让监测任务永不停歇地循环运行，或精准重复指定次数。',
          example: '把传感器读取和判断放进「一直重复执行」，并在末尾加 0.2 秒延时防过快刷屏。',
          code: 'while True: ...'
        },
        {
          title: '数值映射 (map) 与保留小数 (round)',
          desc: '把一个范围的数等比例换算到另一个范围（如把 0~65535 映射成 0~100%），或保留 1~2 位小数让显示更整洁。',
          example: '把旋钮数值 0~1023 映射到舵机角度 0~180°。',
          code: 'round(val, 2)'
        }
      ]
    },
    {
      id: 'iot',
      name: '📶 网络与物联网',
      color: '#6366F1',
      intro: '连上 2.4G WiFi，实现网络校时 (NTP)、MQTT 远程数据上报与 HTTP 接口通信。',
      blocks: [
        {
          title: '配置 WiFi（仅 2.4G）并连接网络',
          desc: '先填好教室或家里的 2.4G WiFi 名称和密码，再调用连接积木（K230 暂不支持 5G 频段 WiFi）。',
          example: '连上 WiFi 后可自动点亮板载蓝灯提示联网成功。',
          code: 'wlan.connect(SSID, PASSWORD)'
        },
        {
          title: 'MQTT 连接 / 发布消息 / 订阅主题',
          desc: '物联网最常用的消息协议，可以把温湿度发到巴法云、EMQX、OneNet 或手机 App 上查看。',
          example: '每 5 秒向主题 /k230/temp 发布一次温度字符串。',
          code: 'mqtt.publish(topic, msg)'
        },
        {
          title: 'NTP 网络授时与 HTTP 请求',
          desc: '联网后自动同步北京时间，或向 Web 平台发送 GET/POST 请求获取控制指令。',
          example: '搭配 SD 卡记录数据时，每条数据都能带上准确的年月日时分秒！',
          code: 'ntptime.settime()'
        }
      ]
    },
    {
      id: 'vision',
      name: '📷 视觉与图像',
      color: '#06B6D4',
      intro: '发挥 CanMV K230 强大的 AI 视觉算力！拍照显示、画框写字、颜色追踪、二维码识别一应俱全。',
      blocks: [
        {
          title: '初始化摄像头与显示输出',
          desc: '使用视觉积木前必须先放这块积木！无外接屏选「IDE 预览」，有 3.5 寸 MIPI 屏选「800×480」。',
          example: '日常课堂推荐 640×480 分辨率，清晰又流畅。',
          code: 'sensor.run(); Display.init(...)'
        },
        {
          title: '抓拍一帧图像 & 在屏幕显示图像',
          desc: '在「一直重复执行」循环开头放「抓拍一帧」，中间做识别或画框，末尾放「显示图像」即可形成实时视频流。',
          example: '抓拍 → 识别二维码 → 在画面上画字 → 显示图像。',
          code: 'img = sensor.snapshot(); Display.show_image(img)'
        },
        {
          title: '识别颜色色块 & 识别二维码',
          desc: '自动找出画面中的红/绿/蓝目标坐标，或直接读出二维码/条形码里的文字内容。',
          example: '识别到红色目标时点亮报警灯，或扫出学号二维码自动语音播报欢迎！',
          code: 'img.find_blobs(...) / img.find_qrcodes()'
        }
      ]
    },
    {
      id: 'storage_bus',
      name: '💾 存储、总线与底层',
      color: '#14B8A6',
      intro: 'SD 卡文件读写、RTC 断电时钟接力、I2C/UART 通信与 MicroPython 进阶底层积木。',
      blocks: [
        {
          title: 'SD 卡文件读写与目录操作',
          desc: '把实验数据永久保存到 /sdcard/ 目录里，拔电也不会丢失；也能在软件右下角「📂 主板文件」直接在线查看和下载！',
          example: '每次测完数据追加一行到 /sdcard/log.txt。',
          code: 'with open("/sdcard/log.txt", "a") as f: ...'
        },
        {
          title: 'I2C / UART 硬件总线初始化',
          desc: '当需要对接更复杂的自定义串口模块（如蓝牙、GPS、激光雷达）或通用 I2C 芯片寄存器时使用。',
          example: 'UART1 使用 Pin 8/10 (IO3/IO4)，与 I2C2 (Pin 3/5) 互不冲突。',
          code: 'UART(UART.UART1, baudrate=115200)'
        },
        {
          title: 'try / except 异常捕获与自定义 Python 代码',
          desc: '防止某个传感器偶然接触不良导致整个程序崩溃，也支持高年级同学直接嵌入任意 MicroPython 原生代码。',
          example: '把网络上报包在 try/except 里，断网时也不会死机。',
          code: 'try: ... except Exception as e: ...'
        }
      ]
    },
    {
      id: 'smart_farm',
      name: '🌱 专题：智慧农业',
      color: '#059669',
      intro: '面向智慧农业项目式学习（PBL）的专属积木套装，一键复现完整的自动监测、阶梯浇水与云端上报系统。',
      blocks: [
        {
          title: '云端平台配置 / 上报数据 / 拉取远程指令',
          desc: '配置服务器地址、设备 ID 与分组信息，自动把温度、湿度、CO2、土壤湿度与光照打包上报，并接收网页端远程开关水泵指令。',
          example: '对应顶部教学例程「⑫ 综合专题：智慧农业全自动监测」。',
          code: 'upload_sensor_data() / poll_commands()'
        },
        {
          title: 'TB6612 水泵与风扇定时控制（自动停止）',
          desc: '设定功率百分比（0~100%）和运行秒数，到时间自动停泵，彻底防止“忘记关水泵导致水溢出”！',
          example: '在主循环里放上「检查水泵/风扇到期自动停止」积木即可实现非阻塞定时停机。',
          code: 'pump_control(duty=80, duration=3)'
        },
        {
          title: '阶梯浇水策略 & CSV 断网缓存重传',
          desc: '根据土壤湿度分三档自动决定浇水时长（轻微口渴 / 明显缺水 / 紧急干旱），断网时数据暂存 /sdcard/buffer.jsonl，联网后自动补传！',
          example: '配合顶部「🛡️ 体检」功能，漏放初始化积木会自动中文提醒补齐。',
          code: 'run_watering_strategy() / resend_buffer()'
        }
      ]
    }
    ,
    {
      id: 'k230_arch_boot',
      name: '🧠 K230 架构与启动原理',
      color: '#0ea5e9',
      intro: '深入理解 01Studio CanMV K230 双核 RISC-V 处理器、6TOPS 等效 KPU 神经网络加速器、临时运行与断电自启机制。',
      blocks: [
        {
          title: '双核异构架构：大核跑 MicroPython + 小核与 KPU 跑 AI 加速',
          desc: 'K230 内部集成 1.6GHz RISC-V 大核（执行 CanMV MicroPython 与 OpenCV 视觉）、800MHz 小核（实时控制）以及专用 KPU 与 AI2D 硬件图像缩放引擎。图像缩放与卷积计算均由硬件独立完成，不卡主程序。',
          example: '当同时运行人脸检测 + OLED 显示 + 舵机追踪时，画面仍能保持 25~30 FPS 流畅度。',
          code: 'from media.sensor import Sensor; from media.media import MediaManager',
          svg: makeFlowSvg('CanMV K230 硬件协同流水线', [
            { title: 'CSI 摄像头', sub: 'GC2093/OV5647', color: '#3b82f6' },
            { title: 'AI2D 缩放', sub: '硬件零拷贝', color: '#a855f7' },
            { title: 'KPU 推理', sub: 'Int8 卷积加速', color: '#f59e0b' },
            { title: '输出执行', sub: '屏幕/USB/舵机', color: '#22c55e' }
          ])
        },
        {
          title: '「▶ 运行」与「⚡ 下载自启」的本质区别',
          desc: '「运行」把代码经 Raw REPL 送入内存(RAM)临时执行，断电即消失，适合边改边测且自动支持视觉窗 USB 回传；「下载自启」会将代码写入 /sdcard/main.py，拔掉电脑线插充电宝通电即可脱机独立运行！',
          example: '比赛或作品展示前，先用「运行」调通，最后点「下载自启」写入 SD 卡。',
          code: '# 脱机自启文件固定路径：/sdcard/main.py'
        },
        {
          title: 'SD 卡目录结构与 /sdcard/lib 驱动库机制',
          desc: 'CanMV K230 启动时会自动把 /sdcard 与 /sdcard/lib 加入 Python 模块搜索路径 (sys.path)。外接传感器的 .py 驱动文件统一存放在 /sdcard/lib/，AI 模型权重存放在 /sdcard/examples/kmodel/。',
          example: '点击文件栏「📚 部署10个驱动库」或「🧠 AI 模型体检」即可一键核验 SD 卡环境。',
          code: 'import sys; sys.path.append("/sdcard/lib")'
        },
        {
          title: 'MediaManager 媒体内存池释放与防卡死规范',
          desc: 'K230 摄像头、屏幕显示和视频编解码共用硬件 VB（Video Buffer）内存池。每次程序退出必须在 finally 块中按顺序停止传感器、反初始化屏幕并调用 MediaManager.deinit()，否则下次运行会报缓冲区占用。',
          example: '若运行中途强制断电或异常卡死，点击串口栏「复位 (Ctrl+D)」即可一键释放全部媒体缓冲区。',
          code: 'sensor.stop(); Display.deinit(); MediaManager.deinit()'
        }
      ]
    },
    {
      id: 'live_stream_lab',
      name: '📡 实时图传与 LAB 调参',
      color: '#6366f1',
      intro: '掌握 USB 串口实时画面回传、WiFi 局域网高帧率 MJPEG 视频流，以及商业级 LAB 色彩空间可视化二值化调参工作流。',
      blocks: [
        {
          title: 'USB 串口图传 vs WiFi MJPEG 视频流怎么选？',
          desc: 'USB 串口图传只需一根 Type-C 线，无需路由器、教室零配置即插即看（约 4~8 FPS，适合 AI 框选教学与调参）；WiFi MJPEG 走局域网 HTTP 推流，帧率高达 20~30 FPS，适合高清流畅展示与远程无线巡检。',
          example: '在左侧「📡 实时视觉案例」中，①⑨~②⑧ 号案例已内置完整 USB 与 WiFi 图传模板。',
          code: 'print("@@K230_CAM_START@@" + b64 + "@@K230_CAM_END@@")',
          svg: makeFlowSvg('K230 → 电脑实时视觉窗传输链路', [
            { title: 'K230 抓帧', sub: 'RGB565→JPEG', color: '#38bdf8' },
            { title: '协议封包', sub: 'USB / WiFi', color: '#6366f1' },
            { title: '电脑解码', sub: '2D Canvas', color: '#22c55e' },
            { title: '交互分析', sub: 'ROI/LAB/录屏', color: '#f59e0b' }
          ])
        },
        {
          title: '为什么机器视觉推荐用 CIE LAB 而不是 RGB？',
          desc: '在 RGB 空间里，教室灯光变暗或有阴影时，R/G/B 三个值会同时剧烈变化导致色块丢失；CIE LAB 将亮度 L (0~100) 与色度 A (绿-128~红+127)、B (蓝-128~黄+127) 解耦，只需放宽 L 范围即可抗阴影稳定追踪！',
          example: '红色物体 A 值明显大于 25；绿色物体 A 值小于 -18；蓝色物体 B 值小于 -22；黄色物体 B 值大于 28。',
          code: 'img.find_blobs([(20, 85, 25, 110, 5, 85)], pixels_threshold=150)'
        },
        {
          title: '可视化 LAB 二值化编辑器 3 步极速调参法',
          desc: '① 打开「画面」并运行 USB 图传案例；② 点「框选 ROI」在目标物体上拖一个框，再点「LAB 调参 → 从 ROI 填充」；③ 拖动 6 根滑条直到黑白二值画面中只有目标物体呈纯白色、背景全黑，点「复制 LAB」粘贴回积木！',
          example: '开启「绿幕叠加」模式可以边看彩色原图边核对绿色高亮掩膜是否完全贴合目标边缘。',
          code: '# 复制格式：(L_min, L_max, A_min, A_max, B_min, B_max)'
        },
        {
          title: '双引擎人脸框选：KPU 硬件框 + 内置 pico.js 离线框',
          desc: '当主板运行 KPU AI 案例时，视觉窗优先绘制 K230 硬件推理回传的绿色高精度框（含类别与置信度）；当主板只跑普通摄像头图传时，软件内置的 MIT 开源 pico.js 引擎会在电脑端自动实时框选出人脸（天蓝色框），实现零配置趣味交互。',
          example: '还可以点击视觉窗顶栏「录制」直接把带 AI 识别框的画面保存为 WebM 短视频用于汇报展示！',
          code: '@@K230_AI_BOX@@[{"x":0.2,"y":0.2,"w":0.3,"h":0.4,"label":"人脸","score":0.95}]@@'
        }
      ]
    },
    {
      id: 'kpu_ai_guide',
      name: '🤖 KPU AI 模型与数据集',
      color: '#ec4899',
      intro: '系统掌握 01Studio CanMV K230 全部 9 款官方 AI 模型路径、后处理原理，以及如何用本软件采集数据集并部署自训练 .kmodel。',
      blocks: [
        {
          title: '常用 .kmodel 模型路径与适用场景速查表',
          desc: '人脸检测：face_detection_320.kmodel（需配 prior_data_320.bin）；万物识别：yolov8n_320.kmodel（80 类常见物体）；姿态骨骼：yolov8n-pose.kmodel；跌倒报警：yolov5n-falldown.kmodel；手掌检测：hand_det.kmodel；车牌识别：LPD_640.kmodel。',
          example: '在右侧「文件」页点击「🧠 AI 模型体检」，可自动扫描 SD 卡列出缺失模型并一键上传！',
          code: '/sdcard/examples/kmodel/yolov8n_320.kmodel'
        },
        {
          title: 'AI 识别置信度阈值 (Confidence) 与 NMS 调优',
          desc: '置信度阈值决定“有多确定才算识别到”：调高（如 0.7）可减少误报，但远距离目标可能漏检；调低（如 0.4）更灵敏但容易出现误框。NMS（非极大值抑制）负责把同一个目标周围重叠的多个框合并为最准的那一个。',
          example: '教室强光或逆光环境下，建议把人脸检测置信度设为 0.55，并避免镜头正对窗户。',
          code: 'aidemo.face_det_post_process(0.55, 0.2, [320,320], [320,240], ...)'
        },
        {
          title: '用视觉窗「采集」工具制作专属 AI 训练数据集',
          desc: '想让 K230 识别你的水杯、校徽、垃圾分类或定制卡片？打开视觉窗「采集」面板，输入类别名（如 apple / bottle），切换不同角度点击「连拍」采集 50~100 张图片，点「导出 ZIP」即可得到带 labels.txt 的标准训练集！',
          example: '勾选「仅裁 ROI」配合框选工具，可以快速裁剪干净的局部目标样本，大幅提升训练准确率。',
          code: '# 导出结构：K230_Dataset_<类别>.zip -> <label>/<label>_0001.jpg + labels.txt'
        },
        {
          title: '自训练模型转 .kmodel 与上线部署 4 步走',
          desc: '① 使用本软件导出多类别图片 ZIP；② 上传至 01Studio / 嘉楠 AI 训练平台完成云端训练并导出 K230 专用 .kmodel；③ 用本软件「AI 模型体检」或文件管理器上传到 /sdcard/examples/kmodel/；④ 在积木中选择自定义模型路径即可实时推理。',
          example: '训练每个类别建议采集不同光线、不同背景下的 60~150 张样本，防止过拟合。',
          code: 'kpu = nn.kpu(); kpu.load_kmodel("/sdcard/examples/kmodel/my_model.kmodel")'
        }
      ]
    },
    {
      id: 'plotter_debug',
      name: '📈 串口波形与调试实战',
      color: '#10b981',
      intro: '学会使用串口实时波形绘图器 (Serial Plotter) 观察传感器动态变化曲线、调节 PID 参数，并导出 CSV 做科学实验数据分析。',
      blocks: [
        {
          title: '串口波形绘图器支持的 3 种打印数据格式',
          desc: '在「串口」标签页点击「波形」开启多通道示波器。主板只需正常 print() 以下任意格式，软件就会自动分离通道并实时画曲线：① 键值对 temp:25.4, hum:60.2；② 等号格式 ax=0.12 ay=-0.98；③ 纯数字逗号分隔 120, 240, 360。',
          example: '点击波形上方任意通道胶囊可单独隐藏/显示该曲线，方便对比多组传感器趋势。',
          code: 'print("temp:", round(t, 1), "hum:", round(h, 1))'
        },
        {
          title: '用波形图调试超声波滤波与巡线 PID 控制',
          desc: '超声波偶发跳变尖峰？把原始值 raw 与中位滤波值 filtered 同时打印到波形图，一眼就能看清滤波前后平滑度对比！做智能小车巡线或云台追踪人脸时，把误差值 err 与舵机输出 out 同屏绘制，调参效率翻倍。',
          example: '采样间隔建议设为 30ms~100ms（time.sleep_ms(50)），既流畅又不会撑爆串口缓冲。',
          code: 'print("err:", err, "pwm:", out)'
        },
        {
          title: '导出 CSV 数据用于科学实验报告与 Excel 作图',
          desc: '点击波形绘图器右上角「导出 CSV」，软件会自动将带毫秒时间戳的多通道采样记录保存为 UTF-8 CSV 文件，直接用 Excel 或 WPS 打开即可生成论文/竞赛级实验折线图！',
          example: '非常适合物理/生物跨学科探究实验（如植物光合作用 CO2 曲线、冷却降温曲线）。',
          code: '# 导出列格式：index, time, CH1, CH2, ...'
        }
      ]
    },
    {
      id: 'error_troubleshooting',
      name: '🩺 报错排查与救砖手册',
      color: '#ef4444',
      intro: '遇到英文红色报错别慌张！本软件内置实时中文报错诊断条与一键修复按钮，这里汇总了 10 大高频问题与标准解决流程。',
      blocks: [
        {
          title: 'ImportError / ModuleNotFoundError（缺少驱动库）',
          desc: '原因是程序 import 了外接传感器驱动（如 ssd1306、hcsr04、mpu6050），但 SD 卡的 /sdcard/lib/ 目录里还没有对应的 .py 文件。',
          example: '直接点击串口诊断条里的「📚 一键部署驱动库」，3 秒钟自动补齐全部 10 个内置传感器驱动。',
          code: 'ImportError: no module named "ssd1306"'
        },
        {
          title: 'OSError: [Errno 19] ENODEV（I2C 传感器无响应）',
          desc: '说明 K230 沿着 I2C 线喊话但没收到传感器应答。90% 是因为：① SCL/SDA 接反了（K230 默认 Pin3=SCL, Pin5=SDA）；② 杜邦线松动虚接；③ 忘记接 3.3V 或 GND。',
          example: '可在串口 REPL 输入 i2c.scan()，若返回空列表 [] 说明线路未通，正常应返回如 [60] (0x3C)。',
          code: 'from machine import I2C; print(I2C(2).scan())'
        },
        {
          title: 'OSError: [Errno 2] ENOENT（找不到文件或 .kmodel）',
          desc: '通常是 TF/SD 卡未插紧、文件名大小写不匹配，或运行 AI 案例时 SD 卡缺少对应的 .kmodel 模型文件。',
          example: '点击诊断条「🧠 打开 AI 模型体检」一键扫描缺失模型，或到「文件」页检查 /sdcard 路径。',
          code: 'OSError: [Errno 2] ENOENT: /sdcard/examples/kmodel/...'
        },
        {
          title: '主板卡死 / 死循环无法连接（一键救砖流程）',
          desc: '如果把没有延时的死循环或崩溃代码下载到了 /sdcard/main.py，通电后主板会一直卡死占用串口。救砖方法：点击顶部「工具 ▾ → 清理主板程序 / 驱动」，软件会自动连发 Ctrl+C 强行打断并清理损坏的 main.py！',
          example: '写主循环时养成好习惯：在 while True 里至少加一个 10ms~50ms 延时，防止独占 CPU。',
          code: 'while True: ...; time.sleep_ms(20)'
        }
      ]
    },
    {
      id: 'advanced_hardware',
      name: '⚙️ 进阶外设与避坑指南',
      color: '#f59e0b',
      intro: '从点亮 LED 迈向综合机器人系统：掌握舵机抖动消除、电机电源隔离、UART 串口协议解析与非阻塞多任务编程技巧。',
      blocks: [
        {
          title: '舵机为什么会疯狂抖动或导致 K230 重启？',
          desc: 'SG90/MG996R 舵机堵转瞬间电流可达 500mA~1.5A，如果直接从电脑 USB 口供电会把 K230 电压拉低导致重启。正确做法：用独立 5V 2A 电池盒给舵机供电，并把电池盒的 GND 与 K230 的 GND 用黑线连在一起（共地）！',
          example: '可在「电子基础动画课 → 🛡️ 电源域、共地原则与防烧板课」里直观看到共地回路动画。',
          code: 'PWM(0, freq=50, duty=7.5) # 90° 中位'
        },
        {
          title: '告别 time.sleep() 死等：用 ticks_ms() 实现多任务并行',
          desc: '如果在循环里写了 time.sleep(5)，这 5 秒内按键按了也没反应、屏幕也不会刷新！改用 time.ticks_ms() 记录上次执行时间，就能同时做到“每 50ms 扫一次按键 + 每 1000ms 读一次温湿度 + 实时刷新 OLED”。',
          example: '时间差计算务必使用 time.ticks_diff(now, last)，避免系统运行久了计数器溢出。',
          code: 'if time.ticks_diff(time.ticks_ms(), last) >= 1000: ...'
        },
        {
          title: 'ADC 模拟采样抗干扰：滑动平均与中位滤波',
          desc: '土壤湿度、电位器、光敏电阻的原始 ADC 读数常伴随 ±30 的电源纹波抖动。连续采样 9 次排序后取中间值（中位滤波）或去掉最大最小值求平均，即可得到丝滑稳定的读数。',
          example: '记得优先使用支持 0~3.6V 的 ADC0 (Pin32) 和 ADC1 (Pin36)，远离 1.8V 上限的 ADC2/3！',
          code: 'vals = sorted([adc.read_u16() for _ in range(9)]); mid = vals[4]'
        }
      ]
    }

    ,
    {
      id: 'vision_projects',
      name: '🏆 视觉竞赛与巡线实战',
      color: '#8b5cf6',
      intro: '面向全国青少年科创赛、电赛与机器人竞赛的 CanMV K230 视觉算法实战：多段 ROI 巡线、二维码/AprilTag 定位、舵机云台人脸追踪。',
      blocks: [
        {
          title: '多段 ROI 权重巡线算法（智能车高速弯道不丢线）',
          desc: '把画面纵向切成上、中、下 3 条水平 ROI（如 y=40/100/160），分别用 img.find_blobs() 找到黑线中心 X 坐标，给下方近处 ROI 赋高权重 (0.6)、上方远处赋前瞻权重 (0.2)，即可提前预判急转弯！',
          example: '配合串口波形绘图器实时打印 line_err 与 turn_pwm，5 分钟即可把 PID 参数调顺滑。',
          code: 'blobs = img.find_blobs([(0, 35, -15, 15, -15, 15)], roi=(0, 140, 320, 40))',
          svg: makeFlowSvg('多段 ROI 前瞻巡线控制闭环', [
            { title: '3段 ROI 采样', sub: '远/中/近黑线', color: '#8b5cf6' },
            { title: '加权质心', sub: '计算偏移 err', color: '#38bdf8' },
            { title: 'PD 转向控制', sub: 'Kp·err+Kd·Δe', color: '#f59e0b' },
            { title: '差速电机', sub: '左右轮调速', color: '#22c55e' }
          ])
        },
        {
          title: '二维码 (QRCode) 与条形码极速识别技巧',
          desc: '识别二维码时，镜头与二维码距离保持 15~30cm，避免强光反光导致局部过曝；适当把分辨率设为 320×240 可在保持高识别率的同时实现 20+ FPS 极速解码。',
          example: '可用于智能分拣小车、无人超市扫码结算、图书自动归位等创新作品。',
          code: 'for qr in img.find_qrcodes(): print(qr.payload())'
        },
        {
          title: '二自由度舵机云台 + KPU 人脸自动追踪',
          desc: '读取 KPU 人脸框中心坐标 (cx, cy)，与画面中心 (160, 120) 计算偏差 dx, dy；当 |dx| > 15 时让水平舵机微调 1°~3°，当 |dy| > 15 时微调俯仰舵机，即可实现丝滑的人脸跟随相机！',
          example: '记得加入死区判断（如 ±15 像素内不动），避免云台在目标静止时来回抖动。',
          code: 'dx = face_cx - 160; pan_angle = max(0, min(180, pan_angle - dx * 0.03))'
        },
        {
          title: '颜色形状联合识别（色块 + 圆度/矩形度过滤）',
          desc: '单靠颜色容易把背景杂物当成目标。通过 blob.density()（填充率）与 blob.roundness()（圆度）二次过滤：圆形小球圆度接近 0.8~1.0，矩形卡片填充率接近 0.85~1.0，误识别率直降 90%！',
          example: '在红球追踪中同时要求 pixels > 200 且 roundness > 0.65，可彻底忽略红色衣服背景。',
          code: 'if b.pixels() > 200 and b.roundness() > 0.65: ...'
        }
      ]
    },
    {
      id: 'iot_cloud_guide',
      name: '☁️ 物联网与远程控制',
      color: '#14b8a6',
      intro: '将 CanMV K230 接入局域网与互联网：2.4GHz WiFi 稳定重连机制、HTTP JSON 接口调用、MQTT 双向远程控制与断网本地缓存。',
      blocks: [
        {
          title: '2.4GHz WiFi 连接与自动断线重连模板',
          desc: 'CanMV K230 内置 2.4GHz WiFi 模块（不支持 5GHz 频段，手机开热点时请打开“最大兼容性/2.4GHz”）。在主循环中定期检测 wlan.isconnected()，断线后自动重连，确保长时间无人值守稳定在线。',
          example: '如果路由器信号弱，可通过 wlan.status("rssi") 查看信号强度（大于 -70 dBm 为佳）。',
          code: 'if not wlan.isconnected(): wlan.connect(ssid, pwd)'
        },
        {
          title: 'HTTP GET/POST 请求与 JSON 数据解析',
          desc: '使用 urequests 库可向天气 API、校园物联网平台或自建 Flask 服务器发送 JSON 数据；请求完成后务必调用 res.close() 释放 Socket 套接字，否则连续请求 20 次后会报内存或连接耗尽！',
          example: '用 try/except 包裹网络请求，即使暂时断网也不会让 K230 停止采集传感器。',
          code: 'res = urequests.post(url, json={"temp": 25.6}); res.close()'
        },
        {
          title: 'MQTT 双向控制：远程开关灯光、水泵与告警推送',
          desc: '订阅控制主题（如 /k230/cmd）并在主循环调用 client.check_msg() 接收手机指令；同时在检测到人脸、跌倒或温湿度超标时立即 client.publish() 推送告警消息到手机端。',
          example: '推荐使用 QoS=0 保证高频传感器上报零阻塞，心跳间隔 keepalive 设为 60 秒。',
          code: 'client.publish(b"/k230/alarm", b"fall_detected")'
        }
      ]
    },
    {
      id: 'micropython_tips',
      name: '🐍 MicroPython 进阶技巧',
      color: '#3b82f6',
      intro: '从图形化积木平滑过渡到专业 MicroPython 代码编写：内存管理、函数封装、状态机设计与离线数据持久化存储。',
      blocks: [
        {
          title: '内存体检与垃圾回收 gc.collect() 最佳实践',
          desc: '在长时间运行视觉或网络脚本时，字符串拼接和图像临时对象会产生内存碎片。定期调用 gc.collect() 并用 gc.mem_free() 监控剩余内存，可让 K230 连续稳定运行数天不崩溃。',
          example: '在串口终端输入 import gc; print(gc.mem_free()) 可随时查看当前可用字节数。',
          code: 'import gc; gc.collect(); print("free:", gc.mem_free())'
        },
        {
          title: '用字典与状态机写出清晰不乱的复杂逻辑',
          desc: '当作品有“待机 → 识别中 → 播报语音 → 复位”多个阶段时，不要嵌套 5 层 if/else！用一个变量 state 记录当前状态，配合函数拆分每个阶段逻辑，代码可读性提升 10 倍。',
          example: '善用顶部「积木 / 代码」双模式切换，先搭积木框架再切代码模式精细优化。',
          code: 'STATE_IDLE, STATE_TRACK, STATE_ALARM = 0, 1, 2'
        },
        {
          title: 'CSV 数据记录与配置文件持久化到 /sdcard',
          desc: '把校准好的 LAB 阈值、WiFi 密码或传感器历史记录存成 /sdcard/config.json 或 /sdcard/log.csv，断电重启后自动读取，作品立刻拥有商用产品的专业体验！',
          example: '写文件一律使用 with open(...) as f: 语法，确保写完自动刷盘关闭，防止 SD 卡数据损坏。',
          code: 'import json; json.dump({"lab": [20,85,25,110,5,85]}, open("/sdcard/cfg.json","w"))'
        }
      ]
    }

  ];
})();
