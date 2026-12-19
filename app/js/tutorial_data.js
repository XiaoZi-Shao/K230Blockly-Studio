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
    return `<svg viewBox="0 0 410 ${h}" style="width:100%;max-width:440px;height:auto;display:block;margin-top:8px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;" xmlns="http://www.w3.org/2000/svg">
      <text x="83" y="16" fill="#0284c7" font-size="11" font-weight="800" text-anchor="middle">CanMV K230 排针</text>
      <text x="330" y="16" fill="#059669" font-size="11" font-weight="800" text-anchor="middle">${sensorTitle}</text>
      ${rows}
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
  ];
})();
