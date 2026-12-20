/**
 * K230Blockly Studio v4.0 — 官方电子元器件扩展库注册表
 * 每个外接元器件独立封装为按需加载的积木扩展：
 *  - 未添加时，左侧积木区仅保留 CanMV K230 板载功能与基础语法，清爽无干扰；
 *  - 点击添加后，左侧积木区立即生成以该元器件命名的专属分区及对应积木指令；
 *  - 加载官方案例或打开 .k230 工程时，自动识别并启用该工程所需的扩展模块。
 */
window.K230_EXTENSIONS = (function () {
  'use strict';

  const NUM = (n) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
  const TXT = (s) => ({ shadow: { type: 'text', fields: { TEXT: s } } });

  const CATALOG = [
    // ==================== 环境传感 ====================
    {
      id: 'dht11',
      name: 'DHT11/22 温湿度',
      categoryName: '🌡️ DHT11 温湿度',
      model: 'DHT11 / DHT22',
      group: 'env',
      bus: 'GPIO 单总线',
      colour: '#10B981',
      img: 'assets/ext/dht11.jpg',
      desc: '经典空气温度与相对湿度数字传感器，单引脚读取环境温湿度。',
      blocks: [
        { kind: 'block', type: 'eco_dht_read' }
      ]
    },
    {
      id: 'ds18b20',
      name: 'DS18B20 防水温度',
      categoryName: '🌡️ DS18B20 温度',
      model: 'DS18B20 (不锈钢探头)',
      group: 'env',
      bus: '1-Wire 单总线',
      colour: '#10B981',
      img: 'assets/ext/ds18b20.jpg',
      desc: '高精度防水金属探头温度传感器，适用于水温、土壤温度测量。',
      blocks: [
        { kind: 'block', type: 'eco_ds18b20_read' }
      ]
    },
    {
      id: 'bh1750',
      name: 'BH1750 数字光照',
      categoryName: '☀️ BH1750 光照',
      model: 'GY-302 / BH1750FVI',
      group: 'env',
      bus: 'I2C',
      colour: '#10B981',
      img: 'assets/ext/bh1750.jpg',
      desc: '直接输出标准勒克斯 (Lux) 数值的高精度数字环境光传感器。',
      blocks: [
        { kind: 'block', type: 'eco_bh1750_read' }
      ]
    },
    {
      id: 'bmp280',
      name: 'BMP280 大气压强',
      categoryName: '⛰️ BMP280 气压',
      model: 'GY-BMP280-3.3',
      group: 'env',
      bus: 'I2C',
      colour: '#10B981',
      img: 'assets/ext/bmp280.jpg',
      desc: '测量大气压强 (hPa)、环境温度并自动推算相对海拔高度。',
      blocks: [
        { kind: 'block', type: 'eco_bmp280_read' }
      ]
    },
    {
      id: 'mq_gas',
      name: 'MQ 气体与烟雾',
      categoryName: '💨 MQ-2/135 气体',
      model: 'MQ-2 / MQ-135 / 通用环境',
      group: 'env',
      bus: 'ADC / GPIO',
      colour: '#10B981',
      img: 'assets/ext/mq_gas.jpg',
      desc: '检测可燃气体、烟雾、空气质量及光敏/雨滴/声音等模拟与数字环境量。',
      blocks: [
        { kind: 'block', type: 'eco_mq_gas_read' },
        { kind: 'block', type: 'eco_env_analog_read' },
        { kind: 'block', type: 'eco_env_digital_read' }
      ]
    },
    {
      id: 'scd4x',
      name: 'SCD4x 二氧化碳',
      categoryName: '🌿 SCD4x CO2',
      model: 'Sensirion SCD40 / SCD41',
      group: 'env',
      bus: 'I2C',
      colour: '#10B981',
      img: 'assets/ext/scd4x.jpg',
      desc: '瑞士盛思锐光声 NDIR 二氧化碳、温度、湿度三合一高精度传感器。',
      blocks: [
        { kind: 'block', type: 'k230_scd4x_init' },
        { kind: 'block', type: 'k230_scd4x_measure' },
        { kind: 'block', type: 'k230_scd4x_value' }
      ]
    },

    // ==================== 测距与交互 ====================
    {
      id: 'hcsr04',
      name: 'HC-SR04 超声波测距',
      categoryName: '📏 HC-SR04 超声波',
      model: 'HC-SR04 (3.3V~5V)',
      group: 'interact',
      bus: 'GPIO (Trig/Echo)',
      colour: '#059669',
      img: 'assets/ext/hcsr04.jpg',
      desc: '非接触式超声波测距模块（2~400cm），常用于智能垃圾桶与避障小车。',
      blocks: [
        { kind: 'block', type: 'eco_hcsr04_read' }
      ]
    },
    {
      id: 'pir',
      name: 'HC-SR501 人体红外',
      categoryName: '🏃 HC-SR501 人体',
      model: 'HC-SR501 / AM312 PIR',
      group: 'interact',
      bus: 'GPIO 数字输入',
      colour: '#059669',
      img: 'assets/ext/pir.jpg',
      desc: '热释电人体感应模块，有人经过自动输出高电平，适合感应夜灯与安防。',
      blocks: [
        { kind: 'block', type: 'eco_pir_read' }
      ]
    },
    {
      id: 'ir_obstacle',
      name: '红外避障与开关',
      categoryName: '🚧 红外避障/开关',
      model: 'TCRT5000 / 避障 / 触摸倾斜',
      group: 'interact',
      bus: 'GPIO 数字输入',
      colour: '#059669',
      img: 'assets/ext/ir_obstacle.jpg',
      desc: '红外障碍物/循迹检测以及电容触摸、倾斜、震动、磁簧开关模块。',
      blocks: [
        { kind: 'block', type: 'eco_ir_obstacle_read' },
        { kind: 'block', type: 'eco_touch_tilt_read' }
      ]
    },
    {
      id: 'rotary_knob',
      name: '旋转电位器旋钮',
      categoryName: '🎛️ 旋转电位器',
      model: '10K 模拟旋钮模块',
      group: 'interact',
      bus: 'ADC',
      colour: '#059669',
      img: 'assets/ext/rotary_knob.jpg',
      desc: '平滑输出 0~100% 旋钮比例，适合调节灯光亮度、舵机角度与音量。',
      blocks: [
        { kind: 'block', type: 'eco_rotary_knob_read' }
      ]
    },
    {
      id: 'mpu6050',
      name: 'MPU6050 六轴姿态',
      categoryName: '🧭 MPU6050 姿态',
      model: 'GY-521 / MPU6050',
      group: 'interact',
      bus: 'I2C',
      colour: '#059669',
      img: 'assets/ext/mpu6050.jpg',
      desc: '三轴加速度计 + 三轴陀螺仪，检测开发板倾斜角度、跌落与体感动作。',
      blocks: [
        { kind: 'block', type: 'eco_mpu6050_read' }
      ]
    },
    {
      id: 'rfid',
      name: 'MFRC522 刷卡识别',
      categoryName: '💳 MFRC522 RFID',
      model: 'RFID-RC522 (13.56MHz)',
      group: 'interact',
      bus: 'SPI / I2C',
      colour: '#059669',
      img: 'assets/ext/rfid.jpg',
      desc: '读取校园卡、IC 门禁白卡的唯一 UID 编号，打造智能考勤与门禁系统。',
      blocks: [
        { kind: 'block', type: 'eco_rfid_read' }
      ]
    },

    // ==================== 灯光与显示 ====================
    {
      id: 'oled',
      name: 'SSD1306 OLED 屏幕',
      categoryName: '🖥️ SSD1306 OLED',
      model: '0.96寸 / 1.3寸 I2C OLED',
      group: 'display',
      bus: 'I2C (0x3C)',
      colour: '#0284C7',
      img: 'assets/ext/oled.jpg',
      desc: '128×64 自发光 OLED 显示屏，轻松显示温湿度、IP 地址与传感器数据。',
      blocks: [
        { kind: 'block', type: 'eco_oled_init' },
        { kind: 'block', type: 'eco_oled_text', inputs: { TEXT: TXT('Hello K230!') } },
        { kind: 'block', type: 'eco_oled_clear' }
      ]
    },
    {
      id: 'touch_lcd',
      name: 'MIPI 电容触摸屏',
      categoryName: '👆 MIPI 触摸屏',
      model: '01Studio 2.4寸 / 3.5寸 DSI',
      group: 'display',
      bus: 'MIPI DSI + Touch',
      colour: '#0284C7',
      img: 'assets/ext/touch_lcd.jpg',
      desc: '官方高清电容触摸屏，支持 5 点触控坐标读取与人机交互界面开发。',
      blocks: [
        { kind: 'block', type: 'k230_touch_read' },
        { kind: 'block', type: 'k230_touch_info' }
      ]
    },
    {
      id: 'neopixel',
      name: 'WS2812B 彩灯带',
      categoryName: '🌈 WS2812B 彩灯',
      model: 'WS2812B / NeoPixel',
      group: 'display',
      bus: '单线数字 PWM',
      colour: '#F59E0B',
      img: 'assets/ext/neopixel.jpg',
      desc: '可编程全彩 RGB 灯环/灯带，支持逐颗独立调色与滑块快速配光。',
      blocks: [
        { kind: 'block', type: 'k230_neopixel_init' },
        { kind: 'block', type: 'k230_neopixel_fill_slider' },
        { kind: 'block', type: 'k230_neopixel_fill', inputs: { R: NUM(255), G: NUM(0), B: NUM(0) } },
        { kind: 'block', type: 'k230_neopixel_pixel', inputs: { IDX: NUM(0), R: NUM(0), G: NUM(255), B: NUM(0) } },
        { kind: 'block', type: 'k230_neopixel_write' },
        { kind: 'block', type: 'k230_neopixel_clear' }
      ]
    },
    {
      id: 'rgb_traffic',
      name: '三色 RGB 与红绿灯',
      categoryName: '🚦 RGB / 交通灯',
      model: 'RGB LED / 交通信号灯模块',
      group: 'display',
      bus: 'GPIO / PWM',
      colour: '#F59E0B',
      img: 'assets/ext/rgb_traffic.jpg',
      desc: '共阴/共阳三色 RGB 调光模块与红黄绿三色交通信号灯教学模块。',
      blocks: [
        { kind: 'block', type: 'eco_rgb_led_set' },
        { kind: 'block', type: 'eco_traffic_light_set' }
      ]
    },

    // ==================== 声音与语音 ====================
    {
      id: 'buzzer',
      name: '无源蜂鸣器模块',
      categoryName: '🎵 无源蜂鸣器',
      model: 'Passive Buzzer (PWM)',
      group: 'audio',
      bus: 'PWM',
      colour: '#D97706',
      img: 'assets/ext/buzzer.jpg',
      desc: '通过 PWM 频率驱动无源蜂鸣器演奏 Do-Re-Mi 音乐或发出警报声。',
      blocks: [
        { kind: 'block', type: 'k230_buzzer_note', inputs: { MS: NUM(300) } },
        { kind: 'block', type: 'k230_buzzer_freq', inputs: { FREQ: NUM(440) } },
        { kind: 'block', type: 'k230_buzzer_stop' }
      ]
    },
    {
      id: 'dfplayer',
      name: 'DFPlayer MP3 与语音',
      categoryName: '🔊 MP3 / TTS语音',
      model: 'DFPlayer Mini / SYN6288 TTS',
      group: 'audio',
      bus: 'UART 串口',
      colour: '#D97706',
      img: 'assets/ext/dfplayer.jpg',
      desc: '外接 TF 卡 MP3 语音播放模块与中文文字转语音 (TTS) 播报模块。',
      blocks: [
        { kind: 'block', type: 'eco_dfplayer_init' },
        { kind: 'block', type: 'eco_dfplayer_play' },
        { kind: 'block', type: 'eco_tts_speak', inputs: { TEXT: TXT('你好，欢迎来到人工智能课堂') } }
      ]
    },

    // ==================== 电机与执行 ====================
    {
      id: 'sg90_servo',
      name: 'SG90 舵机模块',
      categoryName: '🦾 SG90 舵机',
      model: 'SG90 / MG90S / MG996R',
      group: 'actuator',
      bus: 'PWM (50Hz)',
      colour: '#F43F5E',
      img: 'assets/ext/sg90_servo.jpg',
      desc: '精准控制 180° 舵机角度（-90°~90°），内置防超限滑块，适合机械臂与云台。',
      blocks: [
        { kind: 'block', type: 'k230_servo_angle_slider' },
        { kind: 'block', type: 'k230_servo_angle', inputs: { ANGLE: NUM(0) } }
      ]
    },
    {
      id: 'relay',
      name: '继电器与数字执行器',
      categoryName: '⚡ 继电器/执行器',
      model: '5V 单路继电器 / 激光 / 电磁锁',
      group: 'actuator',
      bus: 'GPIO 数字输出',
      colour: '#F43F5E',
      img: 'assets/ext/relay.jpg',
      desc: '高低电平控制继电器、加湿雾化片、风扇、电磁锁、激光头等执行模块。',
      blocks: [
        { kind: 'block', type: 'k230_relay_set' },
        { kind: 'block', type: 'eco_digital_actuator' }
      ]
    },
    {
      id: 'pymotors',
      name: 'pyMotors 视觉小车板',
      categoryName: '🚗 pyMotors 小车',
      model: '01Studio pyMotors (PCA9685)',
      group: 'actuator',
      bus: 'I2C2 (GPIO11/12)',
      colour: '#E11D48',
      img: 'assets/ext/pymotors.jpg',
      desc: '官方多路电机扩展板，支持四驱视觉小车、16 路舵机、直流电机与步进电机。',
      blocks: [
        { kind: 'block', type: 'k230_car_move', inputs: { SPEED: NUM(3000) } },
        { kind: 'block', type: 'k230_pymotors_dc', inputs: { IDX: NUM(0), SPD: NUM(3000) } },
        { kind: 'block', type: 'k230_pymotors_servo', inputs: { IDX: NUM(0), DEG: NUM(90) } },
        { kind: 'block', type: 'k230_pymotors_brake', inputs: { IDX: NUM(0) } },
        { kind: 'block', type: 'k230_pymotors_stepper', inputs: { STEPS: NUM(100) } }
      ]
    },

    // ==================== 专题套件 ====================
    {
      id: 'smart_farm',
      name: '智慧农业套件',
      categoryName: '🌱 智慧农业套件',
      model: 'TB6612 水泵风扇 + 土壤/云平台',
      group: 'kit',
      bus: 'PWM + ADC + WiFi',
      colour: '#059669',
      img: 'assets/ext/smart_farm.jpg',
      desc: '完整智慧农业教学套件：土壤湿度、光敏、TB6612 水泵/风扇、阶梯浇水与云端同步。',
      blocks: [
        { kind: 'block', type: 'k230_cloud_config' },
        { kind: 'block', type: 'k230_cloud_upload_sensor' },
        { kind: 'block', type: 'k230_cloud_poll_commands' },
        { kind: 'block', type: 'k230_soil_humidity_pct' },
        { kind: 'block', type: 'k230_soil_voltage' },
        { kind: 'block', type: 'k230_light_voltage' },
        { kind: 'block', type: 'k230_motor6612_init' },
        { kind: 'block', type: 'k230_pump_water_sec', inputs: { SEC: NUM(3) } },
        { kind: 'block', type: 'k230_pump_control', inputs: { DUTY: NUM(80), DUR: NUM(3) } },
        { kind: 'block', type: 'k230_fan_control', inputs: { DUTY: NUM(100), DUR: NUM(0) } },
        { kind: 'block', type: 'k230_process_auto_off' },
        { kind: 'block', type: 'k230_motor_cleanup' },
        { kind: 'block', type: 'k230_hardware_control', inputs: { TARGET: TXT('pump1'), ACTION: TXT('on'), DUR: NUM(5) } },
        { kind: 'block', type: 'k230_strategy_config' },
        { kind: 'block', type: 'k230_strategy_levels' },
        { kind: 'block', type: 'k230_strategy_run' },
        { kind: 'block', type: 'k230_csv_init' },
        { kind: 'block', type: 'k230_csv_append_sensor' },
        { kind: 'block', type: 'k230_buffer_resend' }
      ]
    }
  ];

  // 构建 blockType -> extId 反向索引，便于加载案例或 .k230 工程时自动启用所需扩展
  const blockToExt = {};
  CATALOG.forEach((ext) => {
    ext.blocks.forEach((b) => {
      if (b.type) blockToExt[b.type] = ext.id;
    });
  });

  function detectExtensionsInWorkspaceJson(wsJson) {
    const found = new Set();
    function walk(node) {
      if (!node || typeof node !== 'object') return;
      if (node.type && blockToExt[node.type]) found.add(blockToExt[node.type]);
      if (Array.isArray(node)) {
        node.forEach(walk);
      } else {
        Object.keys(node).forEach((k) => walk(node[k]));
      }
    }
    walk(wsJson);
    return Array.from(found);
  }

  return {
    CATALOG,
    GROUPS: [
      { id: 'all', label: '全部模块' },
      { id: 'env', label: '环境传感' },
      { id: 'interact', label: '测距与交互' },
      { id: 'display', label: '灯光与显示' },
      { id: 'audio', label: '声音与语音' },
      { id: 'actuator', label: '电机与执行' },
      { id: 'kit', label: '专题套件' }
    ],
    byId: (id) => CATALOG.find((e) => e.id === id) || null,
    detectExtensionsInWorkspaceJson
  };
})();
