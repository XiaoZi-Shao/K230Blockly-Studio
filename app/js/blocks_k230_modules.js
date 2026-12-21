/**
 * 01Studio CanMV K230 官方教程电子元器件、拓展模块、视觉小车与机器视觉积木
 * 参考: https://wiki.01studio.cc/en/docs/canmv_k230
 */
(function () {
  'use strict';

  const C = {
    COMP:   '#F59E0B', // 声光与常用电子元件
    MOTOR:  '#F43F5E', // 电机、水泵、小车与多路模块
    VISION: '#06B6D4', // 摄像头与机器视觉
    ADVHW:  '#3B82F6'  // 进阶硬件与通信
  };

  const NOTES = [
    ['Do (C4 · 262Hz)', '262'],
    ['Re (D4 · 294Hz)', '294'],
    ['Mi (E4 · 330Hz)', '330'],
    ['Fa (F4 · 349Hz)', '349'],
    ['So (G4 · 392Hz)', '392'],
    ['La (A4 · 440Hz)', '440'],
    ['Si (B4 · 494Hz)', '494'],
    ['高音 Do (C5 · 523Hz)', '523']
  ];

  const PWM_CH = [
    ['PWM0 (GPIO42)', '0'],
    ['PWM1 (GPIO43)', '1'],
    ['PWM2 (GPIO46)', '2'],
    ['PWM3 (GPIO47)', '3']
  ];

  Blockly.defineBlocksWithJsonArray([
    // ==================== 常用电子元件（按键、蜂鸣器、继电器、彩灯、舵机、触摸屏） ====================
    {
      type: 'k230_key_pressed',
      message0: '🔘 按键 (GPIO %1) 是否被按下 (自动消抖)',
      args0: [{ type: 'field_k230_pin', name: 'PIN', value: '21', mode: 'GPIO' }],
      output: 'Boolean',
      colour: '#2563EB',
      tooltip: '检测上拉按键是否被按下（低电平有效，内置 10ms 消抖）。01Studio 默认按键示例使用 GPIO21。'
    },
    {
      type: 'k230_buzzer_note',
      message0: '🎵 蜂鸣器 (%1) 播放音符 %2 持续 %3 毫秒',
      args0: [
        { type: 'field_k230_pin', name: 'CH', value: '0', mode: 'PWM_CH' },
        { type: 'field_dropdown', name: 'NOTE', options: NOTES },
        { type: 'input_value', name: 'MS', check: 'Number' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#D97706',
      tooltip: '驱动无源蜂鸣器播放标准音符（默认接 GPIO42 / PWM0）。'
    },
    {
      type: 'k230_buzzer_freq',
      message0: '🔔 蜂鸣器 (%1) 发出频率 %2 Hz 声音',
      args0: [
        { type: 'field_k230_pin', name: 'CH', value: '0', mode: 'PWM_CH' },
        { type: 'input_value', name: 'FREQ', check: 'Number' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#D97706',
      tooltip: '以指定频率（50% 占空比）持续驱动无源蜂鸣器发声。'
    },
    {
      type: 'k230_buzzer_stop',
      message0: '🔇 蜂鸣器 (%1) 停止发声',
      args0: [{ type: 'field_k230_pin', name: 'CH', value: '0', mode: 'PWM_CH' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#D97706',
      tooltip: '将蜂鸣器 PWM 占空比设为 0 静音。'
    },
    {
      type: 'k230_relay_set',
      message0: '⚡ 继电器 (GPIO %1) 设为 %2',
      args0: [
        { type: 'field_k230_pin', name: 'PIN', value: '4', mode: 'GPIO' },
        { type: 'field_dropdown', name: 'STATE', options: [['吸合/开启 (1)', '1'], ['断开/关闭 (0)', '0']] }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#F43F5E',
      tooltip: '控制 3.3V 电平继电器通断（01Studio 教程默认接 GPIO4）。'
    },
    {
      type: 'k230_neopixel_init',
      message0: '🌈 初始化 NeoPixel 彩灯带：引脚 GPIO %1 灯珠数量 %2',
      args0: [
        { type: 'field_k230_pin', name: 'PIN', value: '42', mode: 'PWM' },
        { type: 'field_slider', name: 'COUNT', value: 30, min: 1, max: 120, precision: 1, unit: '颗' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#F59E0B',
      tooltip: '初始化 WS2812B 彩灯带对象（01Studio 默认接 GPIO42，30 颗灯珠）。'
    },
    {
      type: 'k230_neopixel_fill',
      message0: '🌈 彩灯带全部设为颜色 R %1 G %2 B %3 并刷新显示',
      args0: [
        { type: 'input_value', name: 'R', check: 'Number' },
        { type: 'input_value', name: 'G', check: 'Number' },
        { type: 'input_value', name: 'B', check: 'Number' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#F59E0B',
      tooltip: '将所有灯珠设置为指定 RGB 颜色（0~255）并立即写入生效。'
    },
    {
      type: 'k230_neopixel_pixel',
      message0: '🌈 设置第 %1 颗彩灯颜色 R %2 G %3 B %4',
      args0: [
        { type: 'input_value', name: 'IDX', check: 'Number' },
        { type: 'input_value', name: 'R', check: 'Number' },
        { type: 'input_value', name: 'G', check: 'Number' },
        { type: 'input_value', name: 'B', check: 'Number' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#F59E0B',
      tooltip: '设置单颗灯珠颜色（编号从 0 开始），全部设完后需调用“刷新彩灯带显示”。'
    },
    {
      type: 'k230_neopixel_write',
      message0: '🌈 刷新彩灯带显示 np.write()',
      previousStatement: null,
      nextStatement: null,
      colour: '#F59E0B',
      tooltip: '将缓存的颜色数据发送到 WS2812B 灯带显示。'
    },
    {
      type: 'k230_neopixel_clear',
      message0: '🌈 熄灭全部彩灯',
      previousStatement: null,
      nextStatement: null,
      colour: '#F59E0B',
      tooltip: '将所有灯珠设为 (0, 0, 0) 并刷新熄灭。'
    },
    {
      type: 'k230_servo_angle',
      message0: '🦾 SG90 舵机 (%1) 转动到角度 %2 ° (-90° ~ 90°)',
      args0: [
        { type: 'field_k230_pin', name: 'CH', value: '0', mode: 'PWM_CH' },
        { type: 'input_value', name: 'ANGLE', check: 'Number' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#F43F5E',
      tooltip: '按 01Studio 官方 50Hz PWM 脉冲公式控制 180° 舵机角度（-90~90）或 360° 舵机转向速度。'
    },
    {
      type: 'k230_touch_read',
      message0: '👆 刷新电容触摸屏数据 (最多检测 %1 点)',
      args0: [{ type: 'field_slider', name: 'CNT', value: 5, min: 1, max: 5, precision: 1, unit: '点' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#0284C7',
      tooltip: '从 MIPI 电容触摸屏 TOUCH(0) 读取最新触控点列表。'
    },
    {
      type: 'k230_touch_info',
      message0: '👆 获取触摸屏 %1',
      args0: [
        {
          type: 'field_dropdown', name: 'INFO', options: [
            ['是否被触摸 (True/False)', 'touched'],
            ['当前触摸点数量', 'count'],
            ['第1个触摸点 X 坐标', 'x'],
            ['第1个触摸点 Y 坐标', 'y']
          ]
        }
      ],
      output: null,
      colour: '#0284C7',
      tooltip: '获取最近一次刷新后的电容触摸屏状态或坐标。'
    },

    // ==================== 视觉小车 & pyMotors (PCA9685) 多路拓展模块 ====================
    {
      type: 'k230_car_move',
      message0: '🚗 视觉小车 %1 速度 %2 (0~4095)',
      args0: [
        {
          type: 'field_dropdown', name: 'DIR', options: [
            ['前进 ⬆️', 'forward'],
            ['后退 ⬇️', 'backward'],
            ['左转 ⬅️', 'left'],
            ['右转 ➡️', 'right'],
            ['停止 ⏹️', 'stop']
          ]
        },
        { type: 'input_value', name: 'SPEED', check: 'Number' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#E11D48',
      tooltip: '通过 pyMotors (I2C2) 四路差速电机一键控制 01Studio 视觉小车运动。'
    },
    {
      type: 'k230_pymotors_servo',
      message0: '🦾 pyMotors 16路舵机：通道 %1 (0~15) 角度 %2 ° (0~180°)',
      args0: [
        { type: 'input_value', name: 'IDX', check: 'Number' },
        { type: 'input_value', name: 'DEG', check: 'Number' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#E11D48',
      tooltip: '控制 pyMotors (PCA9685) 扩展板上的 0~15 号舵机，需将 servo.py 和 pca9685.py 放入 /sdcard。'
    },
    {
      type: 'k230_pymotors_dc',
      message0: '⚙️ pyMotors 直流电机：通道 %1 (0~3) 速度 %2 (-4095~4095)',
      args0: [
        { type: 'input_value', name: 'IDX', check: 'Number' },
        { type: 'input_value', name: 'SPD', check: 'Number' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#E11D48',
      tooltip: '单独控制 pyMotors 扩展板 M0~M3 直流电机正反转与转速。'
    },
    {
      type: 'k230_pymotors_brake',
      message0: '🛑 pyMotors 直流电机：通道 %1 紧急制动',
      args0: [{ type: 'input_value', name: 'IDX', check: 'Number' }],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#E11D48',
      tooltip: '使指定通道直流电机立即刹车停止。'
    },
    {
      type: 'k230_pymotors_stepper',
      message0: '🔩 pyMotors 步进电机 (%1)：通道 %2 步数 %3 方向 %4',
      args0: [
        { type: 'field_dropdown', name: 'KIND', options: [['42步进电机', 'Steppers'], ['4相5线步进电机', 'Steppers_5W']] },
        { type: 'field_dropdown', name: 'IDX', options: [['通道 0', '0'], ['通道 1', '1']] },
        { type: 'input_value', name: 'STEPS', check: 'Number' },
        { type: 'field_dropdown', name: 'DIR', options: [['正转 (1)', '1'], ['反转 (0)', '0']] }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#E11D48',
      tooltip: '通过 pyMotors 驱动 42 步进电机或 4 相 5 线步进电机转动指定步数。'
    },

    // ==================== 摄像头与机器视觉 (01Studio CanMV K230 特色) ====================
    {
      type: 'k230_cam_init',
      message0: '📷 初始化摄像头与显示：分辨率 %1 显示方式 %2',
      args0: [
        { type: 'field_dropdown', name: 'RES', options: [['800×480 (3.5寸MIPI屏)', '800x480'], ['640×480 (2.4寸屏/通用)', '640x480'], ['320×240 (高速识别)', '320x240']] },
        {
          type: 'field_dropdown', name: 'DISP', options: [
            ['3.5寸/2.4寸 MIPI屏 + IDE', 'ST7701'],
            ['仅 IDE 预览缓冲区 (VIRT)', 'VIRT'],
            ['HDMI 显示器 (LT9611)', 'LT9611']
          ]
        }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#06B6D4',
      tooltip: '按 CanMV K230 官方流程初始化 Sensor、Display 和 MediaManager 并启动摄像头。'
    },
    {
      type: 'k230_cam_snapshot',
      message0: '📸 摄像头拍摄一帧画面 img = sensor.snapshot()',
      previousStatement: null,
      nextStatement: null,
      colour: '#06B6D4',
      tooltip: '采集当前一帧图像保存到全局变量 img，供后续绘图、色块识别或扫码使用。'
    },
    {
      type: 'k230_disp_show',
      message0: '🖥️ 将画面 img 显示到屏幕 Display.show_image(img)',
      previousStatement: null,
      nextStatement: null,
      colour: '#06B6D4',
      tooltip: '将处理/标注后的图像输出到 MIPI 屏、HDMI 或 CanMV IDE。'
    },
    {
      type: 'k230_usb_stream_send',
      message0: '📡 USB 串口回传画面 img 到软件视觉窗：画质 %1 限帧 %2 ms',
      args0: [
        { type: 'field_number', name: 'QUALITY', value: 45, min: 15, max: 85, precision: 5 },
        { type: 'field_number', name: 'INTERVAL', value: 180, min: 80, max: 2000, precision: 20 }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#06B6D4',
      tooltip: '将当前摄像头画面 img 压缩为轻量 JPEG，通过 Type-C 串口实时回传到软件「画面」视觉窗（约 3~8 FPS）。'
    },
    {
      type: 'k230_wifi_mjpeg_server',
      message0: '📶 启动 WiFi 局域网高清视频流服务 (MJPEG)：端口 %1 画质 %2',
      args0: [
        { type: 'field_number', name: 'PORT', value: 8080, min: 80, max: 65535, precision: 1 },
        { type: 'field_number', name: 'QUALITY', value: 60, min: 20, max: 90, precision: 5 }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#06B6D4',
      tooltip: '连接 WiFi 并初始化摄像头后调用：在主板开启 HTTP MJPEG 视频流服务，并在串口自动输出访问地址给软件「画面」窗口（20~30 FPS）。'
    },
    {
      type: 'k230_img_draw_text',
      message0: '✏️ 在画面上写字：坐标 X %1 Y %2 字号 %3 内容 %4',
      args0: [
        { type: 'input_value', name: 'X', check: 'Number' },
        { type: 'input_value', name: 'Y', check: 'Number' },
        { type: 'field_slider', name: 'SIZE', value: 30, min: 10, max: 120, precision: 2, unit: 'px' },
        { type: 'input_value', name: 'TEXT' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#06B6D4',
      tooltip: '使用 img.draw_string_advanced() 在图像上绘制清晰文字（白色）。'
    },
    {
      type: 'k230_img_draw_rect',
      message0: '⬜ 在画面画矩形：X %1 Y %2 宽 %3 高 %4 线宽 %5',
      args0: [
        { type: 'input_value', name: 'X', check: 'Number' },
        { type: 'input_value', name: 'Y', check: 'Number' },
        { type: 'input_value', name: 'W', check: 'Number' },
        { type: 'input_value', name: 'H', check: 'Number' },
        { type: 'field_slider', name: 'THICK', value: 2, min: 1, max: 10, precision: 1, unit: 'px' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#06B6D4',
      tooltip: '在当前画面 img 上绘制绿色矩形框。'
    },
    {
      type: 'k230_vision_find_color',
      message0: '🎨 颜色识别：在画面中寻找 %1 色块并自动画框',
      args0: [
        {
          type: 'field_dropdown', name: 'COLOR', options: [
            ['红色 (Red)', 'red'],
            ['绿色 (Green)', 'green'],
            ['蓝色 (Blue)', 'blue']
          ]
        }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#06B6D4',
      tooltip: '使用内置常用 LAB 颜色阈值调用 img.find_blobs() 识别色块并自动框出最大目标。'
    },
    {
      type: 'k230_vision_color_result',
      message0: '🎨 获取颜色识别结果：%1',
      args0: [
        {
          type: 'field_dropdown', name: 'FIELD', options: [
            ['是否找到目标色块 (True/False)', 'found'],
            ['最大色块中心 X 坐标', 'cx'],
            ['最大色块中心 Y 坐标', 'cy'],
            ['最大色块面积像素数', 'area'],
            ['识别到的色块总数', 'count']
          ]
        }
      ],
      output: null,
      colour: '#06B6D4',
      tooltip: '读取最近一次颜色识别的结果数据，可用于视觉追踪或巡线小车。'
    },
    {
      type: 'k230_vision_qrcode',
      message0: '📱 扫码识别：在画面中识别 %1 并自动画框标注',
      args0: [
        { type: 'field_dropdown', name: 'KIND', options: [['二维码 (QRCode)', 'qr'], ['条形码 (Barcode)', 'bar']] }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#06B6D4',
      tooltip: '在当前画面 img 中识别二维码或条形码，识别到后自动绘制方框与内容文字。'
    },
    {
      type: 'k230_vision_code_text',
      message0: '📱 获取识别到的二维码/条形码内容文本 (无结果为空字符串)',
      output: 'String',
      colour: '#06B6D4',
      tooltip: '返回最近一次扫码识别到的 payload 字符串。'
    },
    {
      type: 'k230_cam_cleanup',
      message0: '🛑 释放摄像头与屏幕媒体资源 (退出清理)',
      previousStatement: null,
      nextStatement: null,
      colour: '#06B6D4',
      tooltip: '安全停止摄像头并释放 Display 和 MediaManager 资源。'
    },

    // ==================== 进阶硬件与网络（芯片 ID、Socket TCP） ====================
    {
      type: 'k230_chip_id',
      message0: '🆔 获取 K230 主控芯片唯一 ID (machine.chipid)',
      output: 'String',
      colour: '#0EA5E9',
      tooltip: '读取 K230 芯片出厂唯一编号。'
    },
    {
      type: 'k230_socket_tcp_send',
      message0: '🔌 Socket TCP 发送：服务器IP %1 端口 %2 发送内容 %3',
      args0: [
        { type: 'input_value', name: 'IP', check: 'String' },
        { type: 'input_value', name: 'PORT', check: 'Number' },
        { type: 'input_value', name: 'DATA' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#6366F1',
      tooltip: '建立 TCP Socket 短连接向指定服务器发送数据并自动关闭。'
    }
  
    // ==================== 滑块快捷版：RGB 彩灯(0~255) & 舵机角度(-90~90°) ====================
    ,{
      type: 'k230_neopixel_fill_slider',
      message0: '🌈 NeoPixel 整条灯带调色',
      message1: 'R %1  G %2  B %3',
      args1: [
        { type: 'field_slider', name: 'R', value: 255, min: 0, max: 255, precision: 1, unit: '', swatch: 'R' },
        { type: 'field_slider', name: 'G', value: 80, min: 0, max: 255, precision: 1, unit: '', swatch: 'G' },
        { type: 'field_slider', name: 'B', value: 180, min: 0, max: 255, precision: 1, unit: '', swatch: 'B' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#F59E0B',
      tooltip: '使用 0~255 苹果风滑动器直观调节整条 WS2812B 彩灯颜色并立即刷新显示'
    },
    {
      type: 'k230_servo_angle_slider',
      message0: '🦾 舵机通道 %1  滑动转到角度 %2',
      args0: [
        { type: 'field_k230_pin', name: 'CH', value: '0', mode: 'PWM_CH' },
        { type: 'field_slider', name: 'ANGLE', value: 0, min: -90, max: 90, precision: 5, unit: '°' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#F43F5E',
      tooltip: '通过 -90° ~ 90° 安全滑动器控制舵机转动，防止超出机械限位损坏齿轮'
    }

    // ==================== 01Studio 官方 AI 视觉 (KPU) 积木 ====================
    ,{
      type: 'k230_ai_pipeline_init',
      message0: '初始化 AI 视觉管线 PipeLine',
      message1: '显示输出 %1  推理尺寸 %2',
      args1: [
        {
          type: 'field_dropdown', name: 'DISP', options: [
            ['3.5寸 LCD (800x480)', 'lcd3_5'],
            ['2.4寸 LCD (640x480)', 'lcd2_4'],
            ['HDMI 屏幕 (1920x1080)', 'hdmi'],
            ['仅 USB/电脑实时预览 (无外接屏)', 'virt']
          ]
        },
        {
          type: 'field_dropdown', name: 'RES', options: [
            ['320x320 (高速)', '320'],
            ['640x640 (高精度)', '640']
          ]
        }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#0891B2',
      tooltip: '初始化 01Studio CanMV K230 官方 AI 视觉 PipeLine（自动配置摄像头 RGB888P 与显示层）。'
    },
    {
      type: 'k230_ai_load_model',
      message0: '加载 KPU 内置模型 %1',
      args0: [
        {
          type: 'field_dropdown', name: 'MODEL', options: [
            ['人脸检测 (face_detection_320)', 'face_det'],
            ['老人跌倒检测 (yolov5n-falldown)', 'falldown'],
            ['手掌检测 (hand_det)', 'hand_det'],
            ['车牌检测 (LPD_640)', 'licence_det'],
            ['YOLOv8n 万物识别 (80类物体)', 'yolov8n'],
            ['人体骨骼姿态检测 (yolov8n-pose)', 'pose'],
            ['人脸关键点与表情互动 (face_landmark)', 'face_landmark'],
            ['文字区域检测 OCR (ocr_det_int16)', 'ocr_det'],
            ['口罩佩戴检测 (需自备 face_mask.kmodel)', 'face_mask']
          ]
        }
      ],
      message1: '置信度阈值 %1',
      args1: [
        { type: 'field_slider', name: 'CONF', value: 50, min: 10, max: 95, precision: 5, unit: '%' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#0891B2',
      tooltip: '加载 K230 SD 卡 /sdcard/examples/kmodel/ 内置官方 AI 模型，无需额外拷贝权重文件。'
    },
    {
      type: 'k230_ai_run_frame',
      message0: 'AI 采集一帧并执行 KPU 推理与画框显示',
      previousStatement: null,
      nextStatement: null,
      colour: '#0891B2',
      tooltip: '从 PipeLine 获取摄像头帧 -> KPU 推理 -> 绘制识别框与标签 -> 输出到屏幕。'
    },
    {
      type: 'k230_ai_usb_stream',
      message0: '📡 USB 串口回传 AI 画面与识别框到电脑：画质 %1 限帧 %2 ms',
      args0: [
        { type: 'field_number', name: 'QUALITY', value: 42, min: 15, max: 85, precision: 5 },
        { type: 'field_number', name: 'INTERVAL', value: 220, min: 100, max: 2000, precision: 20 }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#0891B2',
      tooltip: '将当前 KPU AI 视觉画面与识别结果框通过 Type-C 串口实时回传到软件「实时画面」窗口显示。'
    },
    {
      type: 'k230_ai_detected',
      message0: 'AI 是否检测到目标 (标签筛选 %1)',
      args0: [
        { type: 'field_input', name: 'LABEL', text: '' }
      ],
      output: 'Boolean',
      colour: '#0891B2',
      tooltip: '留空表示检测到任意目标返回 True；填写标签（如 Fall、person）则仅在匹配该类别时返回 True。'
    },
    {
      type: 'k230_ai_result_count',
      message0: 'AI 当前帧检测到的目标数量',
      output: 'Number',
      colour: '#0891B2',
      tooltip: '返回最近一次 KPU 推理识别到的目标个数。'
    },
    {
      type: 'k230_ai_cleanup',
      message0: '释放 AI PipeLine 与 KPU 内存 (退出清理)',
      previousStatement: null,
      nextStatement: null,
      colour: '#0891B2',
      tooltip: '安全销毁 PipeLine、KPU 实例并执行 gc.collect()，防止下次运行报内存不足。'
    },
    {
      type: 'k230_vision_find_shape',
      message0: '几何形状检测：在画面中识别 %1 并标注',
      args0: [
        {
          type: 'field_dropdown', name: 'SHAPE', options: [
            ['圆形 (find_circles)', 'circles'],
            ['矩形 (find_rects)', 'rects'],
            ['线段 (find_line_segments)', 'lines']
          ]
        }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#06B6D4',
      tooltip: '调用 CanMV 经典机器视觉算法检测当前帧中的圆、矩形或线段并画框标注。'
    },
    {
      type: 'k230_audio_play_wav',
      message0: '播放 WAV 音频 %1',
      args0: [
        { type: 'field_input', name: 'PATH', text: '/sdcard/examples/utils/wozai.wav' }
      ],
      message1: '输出音量 %1',
      args1: [
        { type: 'field_slider', name: 'VOL', value: 85, min: 0, max: 100, precision: 5, unit: '%' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#D97706',
      tooltip: '通过 K230 板载 3.5mm 音频口播放 WAV 语音文件（01Studio 官方内置示例 /sdcard/examples/utils/wozai.wav）。'
    },
    {
      type: 'k230_chip_temp',
      message0: '读取 K230 主控芯片温度 (°C)',
      output: 'Number',
      colour: '#0EA5E9',
      tooltip: '调用官方 machine.temperature() 读取 K230 芯片内部实时温度（摄氏度）。'
    }

]);
})();
