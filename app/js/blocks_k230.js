/**
 * 01Studio CanMV K230 图形化编程积木定义
 * 涵盖: K230 基础硬件 (FPIOA/GPIO/PWM/ADC/I2C/UART/RTC)、传感器 (SCD4x/土壤/光照)、
 *       执行器 (TB6612 水泵/风扇/防淹安全)、WiFi与网络 (NTP/HTTP/MQTT/Socket)、
 *       物联网云平台、智能阶梯浇水策略、SD卡存储与离线缓存补传
 */
(function () {
  'use strict';

  const C = {
    SYS:      '#475569',
    HARDWARE: '#0EA5E9',
    SENSOR:   '#10B981',
    ACTUATOR: '#F43F5E',
    NETWORK:  '#6366F1',
    CLOUD:    '#8B5CF6',
    STRATEGY: '#EC4899',
    STORAGE:  '#14B8A6'
  };

  const GPIO_OPTIONS = [
    ['GPIO52 (板载蓝灯)', '52'],
    ['GPIO2 (Pin7 / 水泵AIN1)', '2'],
    ['GPIO5 (Pin11 / 风扇BIN1)', '5'],
    ['GPIO3 (UART1_TX)', '3'],
    ['GPIO4 (UART1_RX)', '4'],
    ['GPIO11 (I2C2_SCL / UART2_TX)', '11'],
    ['GPIO12 (I2C2_SDA / UART2_RX)', '12'],
    ['GPIO14 (SPI_CS0)', '14'],
    ['GPIO15 (SPI_SCLK)', '15'],
    ['GPIO16 (SPI_MOSI)', '16'],
    ['GPIO17 (SPI_MISO)', '17'],
    ['GPIO21 (按键/通用IO)', '21'],
    ['GPIO42 (PWM0 / Pin13)', '42'],
    ['GPIO43 (PWM1 / Pin15)', '43'],
    ['GPIO46 (PWM2)', '46'],
    ['GPIO47 (PWM3)', '47']
  ];

  const PWM_OPTIONS = [
    ['PWM0 (GPIO42 / 水泵PWMA)', '42'],
    ['PWM1 (GPIO43 / 风扇PWMB)', '43'],
    ['PWM2 (GPIO46)', '46'],
    ['PWM3 (GPIO47)', '47']
  ];

  const ADC_OPTIONS = [
    ['ADC0 (光照 / 0~3.6V)', '0'],
    ['ADC1 (土壤 / 0~3.6V)', '1'],
    ['ADC2 (排针38 / 0~1.8V)', '2'],
    ['ADC3 (排针40 / 0~1.8V)', '3']
  ];

  Blockly.defineBlocksWithJsonArray([
    // ==================== 1. 系统与程序结构 ====================
    {
      type: 'k230_program_start',
      message0: '🚀 CanMV K230 主程序启动 %1 初始化配置 (仅运行一次) %2 主循环 while True (持续运行) %3 退出时安全清理 (KeyboardInterrupt) %4',
      args0: [
        { type: 'input_dummy' },
        { type: 'input_statement', name: 'SETUP' },
        { type: 'input_statement', name: 'LOOP' },
        { type: 'input_statement', name: 'CLEANUP' }
      ],
      colour: '#475569',
      tooltip: 'CanMV K230 标准程序结构：上电先执行初始化区，随后进入主循环，按 Ctrl+C 退出时自动执行安全清理。'
    },
    {
      type: 'k230_print',
      message0: '串口打印 %1',
      args0: [{ type: 'input_value', name: 'TEXT' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#475569',
      tooltip: '通过 K230 REPL 串口终端打印调试信息。'
    },
    {
      type: 'k230_sleep',
      message0: '延时等待 %1 %2',
      args0: [
        { type: 'input_value', name: 'DURATION', check: 'Number' },
        { type: 'field_dropdown', name: 'UNIT', options: [['秒 (s)', 's'], ['毫秒 (ms)', 'ms']] }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#475569',
      tooltip: '暂停程序执行指定时间。'
    },
    {
      type: 'k230_time_now',
      message0: '当前系统时间戳 time.time() (秒)',
      output: 'Number',
      colour: '#475569',
      tooltip: '返回当前时间秒数，常用于非阻塞定时任务间隔判断。'
    },
    {
      type: 'k230_interval_task',
      message0: '⏱️ 非阻塞定时任务 [名称 %1] 每隔 %2 秒执行 %3 %4',
      args0: [
        { type: 'field_input', name: 'TASK_NAME', text: 'upload' },
        { type: 'input_value', name: 'INTERVAL', check: 'Number' },
        { type: 'input_dummy' },
        { type: 'input_statement', name: 'DO' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#475569',
      tooltip: '无需 sleep 阻塞主循环，每隔指定秒数自动触发一次内部积木（如数据上传、指令轮询、NTP 对时）。'
    },
    {
      type: 'k230_try_except',
      message0: '异常保护 尝试执行 %1 出错时执行 %2',
      args0: [
        { type: 'input_statement', name: 'TRY' },
        { type: 'input_statement', name: 'EXCEPT' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#0F766E',
      tooltip: '捕获硬件读写或网络超时异常，防止主循环崩溃退出。'
    },
    {
      type: 'k230_raw_code',
      message0: '自定义 Python 代码 %1',
      args0: [{ type: 'field_input', name: 'CODE', text: 'pass' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#0F766E',
      tooltip: '插入一行原生 MicroPython 代码。'
    },

    // ==================== 2. K230 硬件引脚 ====================
    {
      type: 'k230_fpioa_set',
      message0: 'FPIOA 引脚复用：将引脚 %1 设为 %2',
      args0: [
        { type: 'field_k230_pin', name: 'PIN', value: '52', mode: 'GPIO' },
        {
          type: 'field_dropdown', name: 'FUNC', options: [
            ['普通 GPIO (自动匹配)', 'GPIO_AUTO'],
            ['PWM0 (GPIO42)', 'PWM0'],
            ['PWM1 (GPIO43)', 'PWM1'],
            ['PWM2 (GPIO46)', 'PWM2'],
            ['PWM3 (GPIO47)', 'PWM3'],
            ['UART1_TXD (GPIO3)', 'UART1_TXD'],
            ['UART1_RXD (GPIO4)', 'UART1_RXD'],
            ['UART2_TXD (GPIO11)', 'UART2_TXD'],
            ['UART2_RXD (GPIO12)', 'UART2_RXD']
          ]
        }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#2563EB',
      tooltip: 'K230 现场可编程 IO 阵列 (FPIOA) 引脚功能映射。'
    },
    {
      type: 'k230_led_set',
      message0: '💡 板载蓝灯 (GPIO52) 设为 %1',
      args0: [
        { type: 'field_dropdown', name: 'STATE', options: [['点亮 (高电平)', '1'], ['熄灭 (低电平)', '0']] }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#2563EB',
      tooltip: '01Studio CanMV K230 板载蓝色 LED 位于 GPIO52，高电平点亮。'
    },
    {
      type: 'k230_pin_write',
      message0: '设置数字引脚 %1 输出 %2',
      args0: [
        { type: 'field_k230_pin', name: 'PIN', value: '52', mode: 'GPIO' },
        { type: 'field_dropdown', name: 'VAL', options: [['高电平 (1 / 3.3V)', '1'], ['低电平 (0 / 0V)', '0']] }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#2563EB',
      tooltip: '自动通过 FPIOA 将引脚设为 GPIO 输出模式并输出指定电平。'
    },
    {
      type: 'k230_pin_read',
      message0: '读取数字引脚 %1 电平 (上下拉 %2)',
      args0: [
        { type: 'field_k230_pin', name: 'PIN', value: '52', mode: 'GPIO' },
        { type: 'field_dropdown', name: 'PULL', options: [['上拉 PULL_UP', 'Pin.PULL_UP'], ['下拉 PULL_DOWN', 'Pin.PULL_DOWN'], ['无', 'None']] }
      ],
      output: 'Number',
      colour: '#2563EB',
      tooltip: '读取指定 GPIO 引脚的高低电平（返回 0 或 1），可用于按键检测。'
    },
    {
      type: 'k230_pwm_set',
      message0: '设置 PWM %1 频率 %2 Hz 占空比 %3 %',
      args0: [
        { type: 'field_k230_pin', name: 'PIN', value: '42', mode: 'PWM' },
        { type: 'input_value', name: 'FREQ', check: 'Number' },
        { type: 'input_value', name: 'DUTY', check: 'Number' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#2563EB',
      tooltip: '配置并输出 K230 硬件 PWM（PWM0=GPIO42, PWM1=GPIO43, PWM2=GPIO46, PWM3=GPIO47），占空比 0~100%。'
    },
    {
      type: 'k230_pwm_deinit',
      message0: '停止并释放 PWM %1',
      args0: [{ type: 'field_k230_pin', name: 'PIN', value: '42', mode: 'PWM' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#2563EB',
      tooltip: '注销指定 PWM 通道并释放硬件资源。'
    },
    {
      type: 'k230_adc_read_raw',
      message0: '📊 读取模拟信号  通道 %1  格式 %2',
      args0: [
        { type: 'field_k230_pin', name: 'CH', value: '0', mode: 'ADC' },
        { type: 'field_dropdown', name: 'FMT', options: [['原始值 (0~4095)', 'raw'], ['百分比 (0~100%)', 'pct']] }
      ],
      output: 'Number',
      colour: '#2563EB',
      tooltip: '直接读取模拟输入引脚 (ADC0~3) 的数值（0~4095 或 0~100%），适配所有模拟传感器'
    },
    {
      type: 'k230_adc_read_v',
      message0: '读取模拟输入 %1 电压 (V) 分压倍率 %2',
      args0: [
        { type: 'field_k230_pin', name: 'CH', value: '0', mode: 'ADC' },
        { type: 'field_dropdown', name: 'MULT', options: [['×2 还原真实电压 (常用)', '2'], ['×1 原始引脚电压', '1']] }
      ],
      output: 'Number',
      colour: '#2563EB',
      tooltip: '读取 K230 模拟引脚电压（单位 V）。\n• ×2 还原真实电压：ADC0/ADC1 内部有 1/2 保护分压，接 3.3V 土壤/光敏模块时选 ×2 才能得到真实电压；\n• ×1 原始电压：直接读取芯片脚电压（ADC2/ADC3 最高 1.8V，严禁超压）。'
    },
    {
      type: 'k230_i2c_init',
      message0: '初始化 I2C 总线 %1 频率 %2 Hz',
      args0: [
        { type: 'field_dropdown', name: 'BUS', options: [['I2C2 (SCL=GPIO11, SDA=GPIO12)', '2']] },
        { type: 'field_number', name: 'FREQ', value: 50000, min: 10000, max: 400000 }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#0EA5E9',
      tooltip: '初始化 K230 硬件 I2C2 总线（带兼容回退处理），用于连接 SCD4x、OLED 等传感器。'
    },
    {
      type: 'k230_uart_init',
      message0: '初始化串口 %1 波特率 %2',
      args0: [
        { type: 'field_dropdown', name: 'PORT', options: [['UART1 (TX=GPIO3, RX=GPIO4)', '1'], ['UART2 (TX=GPIO11, RX=GPIO12)', '2']] },
        { type: 'field_dropdown', name: 'BAUD', options: [['115200', '115200'], ['9600', '9600'], ['57600', '57600']] }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#0EA5E9',
      tooltip: '自动映射 FPIOA 并初始化 K230 串口。'
    },
    {
      type: 'k230_uart_write',
      message0: '串口 %1 发送 %2',
      args0: [
        { type: 'field_dropdown', name: 'PORT', options: [['UART1', '1'], ['UART2', '2']] },
        { type: 'input_value', name: 'DATA' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#0EA5E9',
      tooltip: '向指定串口发送文本或字节数据。'
    },
    {
      type: 'k230_uart_read',
      message0: '串口 %1 读取 %2 字节',
      args0: [
        { type: 'field_dropdown', name: 'PORT', options: [['UART1', '1'], ['UART2', '2']] },
        { type: 'field_number', name: 'LEN', value: 128, min: 1, max: 2048 }
      ],
      output: 'String',
      colour: '#0EA5E9',
      tooltip: '读取串口缓冲区数据，无数据时返回 None。'
    },

    // ==================== 3. 传感器模块 ====================
    {
      type: 'k230_scd4x_init',
      message0: '🌿 初始化 SCD4x 气体温湿度传感器：地址 0x%1  频率 %2',
      args0: [
        { type: 'field_input', name: 'ADDR', text: '62' },
        { type: 'field_dropdown', name: 'FREQ', options: [['50kHz (稳定推荐)', '50000'], ['100kHz (标准)', '100000']] }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#10B981',
      tooltip: '初始化 I2C2 并向 SCD40/SCD41 气体传感器发送软复位，可自由修改 I2C 地址（默认 0x62）与总线频率。'
    },
    {
      type: 'k230_scd4x_measure',
      message0: '🌿 触发 SCD4x 单次测量并刷新数据 (等待 5 秒)',
      previousStatement: null,
      nextStatement: null,
      colour: '#10B981',
      tooltip: '发送单次测量命令 0x219d，延时 5 秒后读取 9 字节并解析出 eCO2、温度和空气湿度。'
    },
    {
      type: 'k230_scd4x_value',
      message0: 'SCD4x 传感器 %1',
      args0: [
        {
          type: 'field_dropdown', name: 'METRIC', options: [
            ['温度 (°C)', 'temp'],
            ['空气湿度 (%)', 'hum'],
            ['二氧化碳 eCO2 (ppm)', 'co2']
          ]
        }
      ],
      output: 'Number',
      colour: '#10B981',
      tooltip: '获取最近一次 SCD4x 测量解析出的温度、空气湿度或 eCO2 数值。'
    },
    {
      type: 'k230_soil_humidity_pct',
      message0: '🌱 读取土壤湿度百分比 通道 %1 (0~100%)',
      args0: [{ type: 'field_k230_pin', name: 'CH', value: '1', mode: 'ADC' }],
      output: 'Number',
      colour: '#059669',
      tooltip: '读取指定 ADC 通道（默认 ADC1）的土壤湿度百分比（0=极干，100=极湿），可点击引脚自由更换通道。'
    },
    {
      type: 'k230_soil_voltage',
      message0: '🌱 读取土壤传感器电压 通道 %1 (V)',
      args0: [{ type: 'field_k230_pin', name: 'CH', value: '1', mode: 'ADC' }],
      output: 'Number',
      colour: '#059669',
      tooltip: '读取指定 ADC 通道的土壤传感器电压（单位 V，保留 2 位小数），可点击引脚自由切换通道。'
    },
    {
      type: 'k230_light_voltage',
      message0: '☀️ 读取光照传感器电压 通道 %1 (V)',
      args0: [{ type: 'field_k230_pin', name: 'CH', value: '0', mode: 'ADC' }],
      output: 'Number',
      colour: '#059669',
      tooltip: '读取指定 ADC 通道的光照传感器电压（单位 V，保留 2 位小数），可点击引脚自由切换通道。'
    },

    // ==================== 4. 执行器与 TB6612 电机驱动 ====================
    {
      type: 'k230_motor6612_init',
      message0: '⚙️ 初始化 TB6612 双路驱动：水泵默认功率 %1 % | 风扇默认功率 %2 %',
      args0: [
        { type: 'field_slider', name: 'PUMP_PWR', value: 80, min: 0, max: 100, precision: 5, unit: '%' },
        { type: 'field_slider', name: 'FAN_PWR', value: 100, min: 0, max: 100, precision: 5, unit: '%' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '配置 TB6612 驱动引脚：水泵(GPIO2 + PWM0/GPIO42)、风扇(GPIO5 + PWM1/GPIO43)，并注册默认功率与防淹保护。'
    },
    {
      type: 'k230_pump_control',
      message0: '💧 控制水泵 %1 功率 %2 % 定时关闭 %3 秒 (防淹≤8s)',
      args0: [
        { type: 'field_dropdown', name: 'STATE', options: [['开启', 'on'], ['关闭', 'off']] },
        { type: 'input_value', name: 'DUTY', check: 'Number' },
        { type: 'input_value', name: 'DUR', check: 'Number' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '控制水泵开关与 PWM 转速，开启时内置单次最长 8 秒防淹保护，到点自动关闭。'
    },
    {
      type: 'k230_pump_water_sec',
      message0: '💧 执行自动浇水 %1 秒 (阻塞完成后自动关泵)',
      args0: [{ type: 'input_value', name: 'SEC', check: 'Number' }],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '以默认水泵功率立即浇水指定秒数，结束后自动关闭水泵。'
    },
    {
      type: 'k230_fan_control',
      message0: '🌬️ 控制风扇 %1 功率 %2 % 定时关闭 %3 秒 (0=常开)',
      args0: [
        { type: 'field_dropdown', name: 'STATE', options: [['开启', 'on'], ['关闭', 'off']] },
        { type: 'input_value', name: 'DUTY', check: 'Number' },
        { type: 'input_value', name: 'DUR', check: 'Number' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '控制风扇开关与 PWM 转速，支持设置自动关闭倒计时（0 表示常开）。'
    },
    {
      type: 'k230_hardware_control',
      message0: '⚙️ 通用执行器控制：目标 %1 动作 %2 时长(秒) %3',
      args0: [
        { type: 'input_value', name: 'TARGET', check: 'String' },
        { type: 'input_value', name: 'ACTION', check: 'String' },
        { type: 'input_value', name: 'DUR', check: 'Number' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '按服务端协议控制执行器：target 为 "pump1"/"fan1"，action 支持 "on"/"off" 或转速数字字符串如 "65"。'
    },
    {
      type: 'k230_process_auto_off',
      message0: '⏱️ 检查并执行到期自动关闭 process_auto_off()',
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '主循环每轮调用一次，非阻塞自动关闭已到达设定运行时间的水泵或风扇。'
    },
    {
      type: 'k230_motor_cleanup',
      message0: '🛑 释放水泵和风扇 PWM 资源 (退出清理)',
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '程序停止时调用 pump_pwm.deinit() 和 fan_pwm.deinit()，确保执行器安全断电。'
    },

    // ==================== 5. WiFi 与网络通信 ====================
    {
      type: 'k230_wifi_config',
      message0: '📶 配置 WiFi (仅2.4G)：名称 %1 密码 %2',
      args0: [
        { type: 'field_input', name: 'SSID', text: '202教室' },
        { type: 'field_input', name: 'PWD', text: 'kp8888888' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#6366F1',
      tooltip: '设置 K230 板载 WiFi 账号与密码（注意 K230 仅支持 2.4GHz 频段）。'
    },
    {
      type: 'k230_wifi_connect',
      message0: '📶 连接 WiFi (超时 %1 秒，GPIO52 蓝灯指示状态)',
      args0: [{ type: 'field_slider', name: 'TIMEOUT', value: 15, min: 3, max: 60, precision: 1, unit: 's' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#6366F1',
      tooltip: '激活 STA 模式并连接已配置的 WiFi，成功点亮 GPIO52 蓝灯并打印 IP。'
    },
    {
      type: 'k230_wifi_isconnected',
      message0: 'WiFi 是否已连接',
      output: 'Boolean',
      colour: '#6366F1',
      tooltip: '返回当前 WiFi 连接状态 (True / False)。'
    },
    {
      type: 'k230_wifi_ip',
      message0: '获取本机 WiFi IP 地址',
      output: 'String',
      colour: '#6366F1',
      tooltip: '返回当前分配到的局域网 IP 字符串。'
    },
    {
      type: 'k230_wifi_reconnect_check',
      message0: '📶 保持 WiFi 在线：断网时每 %1 秒自动重连并同步蓝灯',
      args0: [{ type: 'field_slider', name: 'SEC', value: 10, min: 3, max: 120, precision: 1, unit: 's' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#6366F1',
      tooltip: '主循环中调用：实时同步 GPIO52 联网指示灯，断网后自动间隔重连。'
    },
    {
      type: 'k230_ntp_sync',
      message0: '⏰ NTP 网络对时：服务器 %1 时区 UTC+ %2',
      args0: [
        { type: 'field_input', name: 'HOST', text: 'ntp.aliyun.com' },
        { type: 'field_number', name: 'TZ', value: 8, min: -12, max: 14 }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#6366F1',
      tooltip: '通过 UDP 123 端口向 NTP 服务器对时并写入 K230 硬件 RTC 时钟。'
    },
    {
      type: 'k230_http_request',
      message0: '🌐 原生 Socket HTTP %1 请求 路径 %2 载荷(可选) %3',
      args0: [
        { type: 'field_dropdown', name: 'METHOD', options: [['GET', 'GET'], ['POST', 'POST']] },
        { type: 'input_value', name: 'PATH', check: 'String' },
        { type: 'input_value', name: 'PAYLOAD' }
      ],
      inputsInline: true,
      output: null,
      colour: '#6366F1',
      tooltip: '基于 usocket 的轻量级 HTTP/1.1 请求（无需 urequests 依赖），自动解析返回的 JSON 对象。'
    },
    {
      type: 'k230_mqtt_connect',
      message0: '📡 连接 MQTT 服务器 %1 端口 %2 客户端ID %3',
      args0: [
        { type: 'field_input', name: 'SERVER', text: 'mq.tongxinmao.com' },
        { type: 'field_number', name: 'PORT', value: 18830, min: 1, max: 65535 },
        { type: 'field_input', name: 'CID', text: '01Studio-CanMV-K230' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#6366F1',
      tooltip: '使用 01Studio simple.py 的 MQTTClient 连接到物联网 MQTT Broker。'
    },
    {
      type: 'k230_mqtt_publish',
      message0: '📡 MQTT 发布消息：主题 %1 内容 %2',
      args0: [
        { type: 'input_value', name: 'TOPIC', check: 'String' },
        { type: 'input_value', name: 'MSG' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#6366F1',
      tooltip: '向指定 MQTT 主题发布消息。'
    },
    {
      type: 'k230_mqtt_subscribe',
      message0: '📡 MQTT 订阅主题 %1 收到消息时打印并处理',
      args0: [{ type: 'input_value', name: 'TOPIC', check: 'String' }],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#6366F1',
      tooltip: '订阅指定 MQTT 主题（需在主循环配合检查消息）。'
    },

    // ==================== 6. 物联网云平台 ====================
    {
      type: 'k230_cloud_config',
      message0: '☁️ 云端平台配置 %1 服务器 %2 端口 %3 %4 设备ID %5 分组ID %6 组名 %7',
      args0: [
        { type: 'input_dummy' },
        { type: 'field_input', name: 'HOST', text: 'ai-edu-platform.codemao.cn' },
        { type: 'field_number', name: 'PORT', value: 80, min: 1, max: 65535 },
        { type: 'input_dummy' },
        { type: 'field_input', name: 'DEV_ID', text: 'kp05' },
        { type: 'field_input', name: 'GRP_ID', text: 'C266G05' },
        { type: 'field_input', name: 'GRP_NAME', text: 'TestGroup2' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '配置物联网教学云平台地址、端口以及设备与小组标识。'
    },
    {
      type: 'k230_cloud_upload_sensor',
      message0: '📤 上传传感器数据到云端 (失败自动缓存 / 成功补传离线队列)',
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '按标准格式打包温度、空气湿度、eCO2、土壤电压、光照电压 POST 到 /sensor_csv_data/upload；断网自动写入 /sdcard/buffer.jsonl，联网自动补传。'
    },
    {
      type: 'k230_cloud_poll_commands',
      message0: '🔎 轮询云端下行控制指令 (/api/commands) 并自动执行',
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '向云端查询当前设备待执行指令列表，自动调用 hardware_control 执行水泵/风扇控制。'
    },

    // ==================== 7. 智能浇水策略大脑 ====================
    {
      type: 'k230_strategy_config',
      message0: '🧠 浇水策略配置：每日 %1 点监测 | 渗透观察 %2 分钟 | 复检达标线 %3 %',
      args0: [
        { type: 'field_slider', name: 'HOUR', value: 8, min: 0, max: 23, precision: 1, unit: '点' },
        { type: 'field_slider', name: 'WAIT_MIN', value: 10, min: 1, max: 180, precision: 1, unit: '分' },
        { type: 'field_slider', name: 'STOP_HUM', value: 51, min: 0, max: 100, precision: 1, unit: '%' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '设置每日自动监测小时、浇水后等待水分渗透的观察分钟数、以及复检达标停止湿度百分比。'
    },
    {
      type: 'k230_strategy_levels',
      message0: '🧠 阶梯浇水算法 %1 舒适不浇 > %2 % %3 轻微口渴(≥40%) 浇 %4 秒 | 明显缺水(≥25%) 浇 %5 秒 | 紧急干旱(<25%) 浇 %6 秒',
      args0: [
        { type: 'input_dummy' },
        { type: 'field_slider', name: 'LV_OK', value: 55, min: 0, max: 100, precision: 1, unit: '%' },
        { type: 'input_dummy' },
        { type: 'field_slider', name: 'SEC_MID', value: 1, min: 0, max: 8, precision: 1, unit: 's' },
        { type: 'field_slider', name: 'SEC_LOW', value: 3, min: 0, max: 8, precision: 1, unit: 's' },
        { type: 'field_slider', name: 'SEC_CRIT', value: 5, min: 0, max: 8, precision: 1, unit: 's' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '根据土壤口渴程度分级决定浇水时长（等级 A 舒适 / B 轻微 / C 明显 / D 紧急干旱）。'
    },
    {
      type: 'k230_strategy_run',
      message0: '🧠 执行智能浇水策略检查 strategy.check_logic()',
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '主循环每轮调用，自动判断定时监测与渗透复检状态并触发对应阶梯浇水。'
    },

    // ==================== 8. SD 卡存储与 RTC 时钟 ====================
    {
      type: 'k230_rtc_get_str',
      message0: '🕐 获取 RTC 时间字符串 (YYYY-MM-DD HH:MM:SS)',
      output: 'String',
      colour: '#14B8A6',
      tooltip: '返回格式化后的当前日期时间字符串。'
    },
    {
      type: 'k230_rtc_get_part',
      message0: '🕐 获取 RTC 当前 %1',
      args0: [
        {
          type: 'field_dropdown', name: 'PART', options: [
            ['年', '0'], ['月', '1'], ['日', '2'], ['时 (24h)', '4'], ['分', '5'], ['秒', '6']
          ]
        }
      ],
      output: 'Number',
      colour: '#14B8A6',
      tooltip: '读取硬件 RTC 时钟的单个时间分量。'
    },
    {
      type: 'k230_rtc_recover',
      message0: '💾 断电重启从文件 %1 恢复历史接力时间',
      args0: [{ type: 'field_input', name: 'PATH', text: '/sdcard/last_time.txt' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#14B8A6',
      tooltip: '开机时从指定文档路径（默认 /sdcard/last_time.txt，可自由修改文件名或子目录）恢复上次保存的 RTC 时间。'
    },
    {
      type: 'k230_rtc_save',
      message0: '💾 保存当前 RTC 时间戳到文件 %1',
      args0: [{ type: 'field_input', name: 'PATH', text: '/sdcard/last_time.txt' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#14B8A6',
      tooltip: '把当前 RTC 年月日时分秒写入你指定的文档路径（默认 /sdcard/last_time.txt，可自由修改），便于断电后接力计时。'
    },
    {
      type: 'k230_csv_init',
      message0: '📝 初始化 SD 卡 CSV 文件 %1 表头 %2',
      args0: [
        { type: 'field_input', name: 'PATH', text: '/sdcard/data.csv' },
        { type: 'field_input', name: 'HEADER', text: 'timestamp,temperature,air_humidity,eco2,soil_voltage,light_voltage' }
      ],
      inputsInline: false,
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '若 SD 卡中尚无该 CSV 文件，则自动创建并写入首行表头。'
    },
    {
      type: 'k230_csv_append_sensor',
      message0: '📝 追加保存当前传感器数据到 CSV 文件 %1',
      args0: [{ type: 'field_input', name: 'PATH', text: '/sdcard/data.csv' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '将当前时间戳、温湿度、CO2、土壤电压、光照电压追加写入指定的 CSV 文档（可自由修改路径）。'
    },
    {
      type: 'k230_buffer_resend',
      message0: '🔄 联网补传离线缓存文件 %1',
      args0: [{ type: 'field_input', name: 'PATH', text: '/sdcard/buffer.jsonl' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#059669',
      tooltip: '联网成功后，自动读取你指定的离线缓存文档（默认 /sdcard/buffer.jsonl）逐条补传到云端并清空成功记录。'
    },
    {
      type: 'k230_file_exists',
      message0: 'SD 卡文件是否存在 %1',
      args0: [{ type: 'input_value', name: 'PATH', check: 'String' }],
      output: 'Boolean',
      colour: '#14B8A6',
      tooltip: '通过 os.stat 判断文件是否存在。'
    }
  ]);
})();
