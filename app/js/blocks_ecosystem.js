/**
 * Mind+ / Gravity / 中小学 STEM 常用传感器与执行器生态积木库 (24 个积木)
 * 全部集成：
 * - field_k230_pin (40-Pin 可视化针脚示意图选择器)
 * - field_slider (苹果风数值滑动器，防止学生乱输入越界值)
 */
(function () {
  'use strict';

  const C_ENV = '#0EA5E9';     // 环境与气象传感器 (天蓝)
  const C_INTERACT = '#14B8A6';// 距离与交互传感器 (青碧)
  const C_ACTUATOR = '#F97316';// 灯光与声光执行器 (活力橙)

  Blockly.defineBlocksWithJsonArray([
    // ==================== 一、环境与气象传感器 ====================
    {
      type: 'eco_dht_read',
      message0: '🌡️ 读取 %1 传感器  引脚 %2  获取 %3',
      args0: [
        { type: 'field_dropdown', name: 'MODEL', options: [['DHT11 温湿度', 'DHT11'], ['DHT22 高精度温湿度', 'DHT22']] },
        { type: 'field_k230_pin', name: 'PIN', value: '2', mode: 'GPIO' },
        { type: 'field_dropdown', name: 'METRIC', options: [['温度 (℃)', 'temp'], ['相对湿度 (%)', 'hum']] }
      ],
      output: 'Number',
      colour: '#10B981',
      tooltip: '读取 DHT11/DHT22 温湿度传感器（Mind+ / Gravity 通用单总线接口）'
    },
    {
      type: 'eco_ds18b20_read',
      message0: '💧 读取 DS18B20 防水温度探头  引脚 %1 (℃)',
      args0: [
        { type: 'field_k230_pin', name: 'PIN', value: '5', mode: 'GPIO' }
      ],
      output: 'Number',
      colour: '#10B981',
      tooltip: '单总线读取 DS18B20 防水温度传感器，适合水温/土壤温度测量'
    },
    {
      type: 'eco_bmp280_read',
      message0: '⛰️ 读取 BMP280 气压传感器  地址 %1  获取 %2',
      args0: [
        { type: 'field_dropdown', name: 'ADDR', options: [['0x76 (常用)', '0x76'], ['0x77 (备用)', '0x77']] },
        { type: 'field_dropdown', name: 'METRIC', options: [['气压 (hPa)', 'pressure'], ['温度 (℃)', 'temp']] }
      ],
      output: 'Number',
      colour: '#10B981',
      tooltip: '读取 I2C 接口 BMP280 传感器的气压或温度，支持自由切换 0x76 / 0x77 模块地址。'
    },
    {
      type: 'eco_bh1750_read',
      message0: '☀️ 读取 BH1750 数字光照强度 (Lux)  地址 %1',
      args0: [
        { type: 'field_dropdown', name: 'ADDR', options: [['0x23 (常用)', '0x23'], ['0x5C (备用)', '0x5C']] }
      ],
      output: 'Number',
      colour: '#10B981',
      tooltip: '读取 BH1750 数字光强传感器（单位 Lux），支持自由切换 0x23 / 0x5C 地址。'
    },
    {
      type: 'eco_mq_gas_read',
      message0: '💨 读取 %1 气体传感器  模拟通道 %2  返回 %3',
      args0: [
        { type: 'field_dropdown', name: 'GAS', options: [['MQ-2 烟雾/可燃气', 'MQ2'], ['MQ-135 空气质量', 'MQ135'], ['MQ-3 酒精', 'MQ3'], ['MQ-7 一氧化碳', 'MQ7']] },
        { type: 'field_k230_pin', name: 'CH', value: '0', mode: 'ADC' },
        { type: 'field_dropdown', name: 'MODE', options: [['相对浓度 (0-100%)', 'pct'], ['原始 ADC 值 (0-4095)', 'raw']] }
      ],
      output: 'Number',
      colour: '#10B981',
      tooltip: '读取 Mind+ / STEM 常用 MQ 系列气体传感器的模拟量输出'
    },
    {
      type: 'eco_env_analog_read',
      message0: '🌿 读取 %1 模拟传感器  通道 %2  返回 %3',
      args0: [
        { type: 'field_dropdown', name: 'KIND', options: [['火焰强度', 'flame'], ['雨滴/水滴', 'rain'], ['水位高度', 'water'], ['声音响度', 'sound'], ['紫外线 UV', 'uv'], ['模拟光线', 'light']] },
        { type: 'field_k230_pin', name: 'CH', value: '0', mode: 'ADC' },
        { type: 'field_dropdown', name: 'MODE', options: [['百分比 (0-100%)', 'pct'], ['原始值 (0-4095)', 'raw']] }
      ],
      output: 'Number',
      colour: '#10B981',
      tooltip: '统一适配各类 3Pin Gravity / STEM 模拟量传感器'
    },
    {
      type: 'eco_env_digital_read',
      message0: '🔔 检测 %1 数字传感器触发？ 引脚 %2',
      args0: [
        { type: 'field_dropdown', name: 'KIND', options: [['火焰报警', 'flame'], ['雨滴检测', 'rain'], ['声音触发', 'sound'], ['烟雾报警', 'smoke']] },
        { type: 'field_k230_pin', name: 'PIN', value: '32', mode: 'GPIO' }
      ],
      output: 'Boolean',
      colour: '#10B981',
      tooltip: '读取带比较器 DO 口的数字报警传感器，触发时返回 True'
    },

    // ==================== 二、距离、人体与交互传感器 ====================
    {
      type: 'eco_hcsr04_read',
      message0: '📏 HC-SR04 超声波测距 (cm)',
      message1: 'Trig %1  Echo %2',
      args1: [
        { type: 'field_k230_pin', name: 'TRIG', value: '32', mode: 'GPIO' },
        { type: 'field_k230_pin', name: 'ECHO', value: '33', mode: 'GPIO' }
      ],
      output: 'Number',
      colour: '#059669',
      tooltip: '测量前方障碍物距离，范围约 2~400 厘米，超时返回 -1'
    },
    {
      type: 'eco_pir_read',
      message0: '🚶 PIR 人体红外传感器检测到有人？ 引脚 %1',
      args0: [
        { type: 'field_k230_pin', name: 'PIN', value: '34', mode: 'GPIO' }
      ],
      output: 'Boolean',
      colour: '#059669',
      tooltip: '检测到人体移动时返回 True，常用于智能楼道灯与安防报警'
    },
    {
      type: 'eco_ir_obstacle_read',
      message0: '🚧 红外 %1 传感器触发？ 引脚 %2',
      args0: [
        { type: 'field_dropdown', name: 'KIND', options: [['避障 (前方有障碍)', 'obstacle'], ['巡线 (检测到黑线)', 'line']] },
        { type: 'field_k230_pin', name: 'PIN', value: '32', mode: 'GPIO' }
      ],
      output: 'Boolean',
      colour: '#059669',
      tooltip: '智能小车必备：红外避障或红外寻迹传感器'
    },
    {
      type: 'eco_touch_tilt_read',
      message0: '👆 检测到 %1 被触发？ 引脚 %2',
      args0: [
        { type: 'field_dropdown', name: 'KIND', options: [['电容触摸按键', 'touch'], ['震动传感器', 'vib'], ['干簧管磁铁靠近', 'reed'], ['倾斜开关', 'tilt'], ['碰撞微动开关', 'crash']] },
        { type: 'field_k230_pin', name: 'PIN', value: '21', mode: 'GPIO' }
      ],
      output: 'Boolean',
      colour: '#059669',
      tooltip: '适配 Mind+ / Gravity 常见数字开关类交互模块'
    },
    {
      type: 'eco_rotary_knob_read',
      message0: '🎛️ 读取 %1  通道 %2  映射范围 0 ~ %3',
      args0: [
        { type: 'field_dropdown', name: 'KIND', options: [['旋转电位器旋钮', 'knob'], ['摇杆 X/Y 轴', 'joy']] },
        { type: 'field_k230_pin', name: 'CH', value: '1', mode: 'ADC' },
        { type: 'field_slider', name: 'MAX_VAL', value: 100, min: 10, max: 255, precision: 1, unit: '' }
      ],
      output: 'Number',
      colour: '#059669',
      tooltip: '读取旋钮或摇杆的模拟角度，自动映射到指定数值范围'
    },
    {
      type: 'eco_mpu6050_read',
      message0: '🧭 读取 MPU6050 六轴姿态  地址 %1  方向 %2',
      args0: [
        { type: 'field_dropdown', name: 'ADDR', options: [['0x68 (常用)', '0x68'], ['0x69 (备用)', '0x69']] },
        { type: 'field_dropdown', name: 'AXIS', options: [['X 轴加速度', 'ax'], ['Y 轴加速度', 'ay'], ['Z 轴加速度', 'az'], ['X 轴倾角', 'pitch'], ['Y 轴倾角', 'roll']] }
      ],
      output: 'Number',
      colour: '#059669',
      tooltip: '读取 MPU6050 六轴陀螺仪加速度或倾角，支持自由切换 0x68 / 0x69 地址。'
    },
    {
      type: 'eco_rfid_read',
      message0: '💳 读取 RFID / NFC 门禁刷卡卡号  串口 %1',
      args0: [
        { type: 'field_dropdown', name: 'UART_ID', options: [['UART1 (Pin8/10 推荐)', '1'], ['UART2 (Pin3/5)', '2']] }
      ],
      output: 'String',
      colour: '#059669',
      tooltip: '读取串口 RFID / NFC 刷卡模块的卡号字符串，可自由切换 UART1 或 UART2 接口。'
    },

    // ==================== 三、OLED 显示、RGB 灯光与声光执行器 ====================
    {
      type: 'eco_oled_init',
      message0: '🖥️ 初始化 OLED 屏幕：尺寸 %1  I2C地址 0x%2',
      args0: [
        { type: 'field_dropdown', name: 'SIZE', options: [['128×64 (0.96寸常用)', '64'], ['128×32 (0.91寸窄屏)', '32']] },
        { type: 'field_input', name: 'ADDR', text: '3C' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#0284C7',
      tooltip: '初始化 SSD1306 OLED 小屏幕（I2C2），可自由切换 128×64 / 128×32 尺寸与 I2C 地址（默认 0x3C）。'
    },
    {
      type: 'eco_oled_text',
      message0: '✏️ OLED 显示文字 %1  横坐标 X %2  纵坐标 Y %3',
      args0: [
        { type: 'input_value', name: 'TEXT' },
        { type: 'field_slider', name: 'X', value: 0, min: 0, max: 120, precision: 4, unit: 'px' },
        { type: 'field_slider', name: 'Y', value: 0, min: 0, max: 56, precision: 8, unit: 'px' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#0284C7',
      tooltip: '在 SSD1306 OLED 屏幕指定坐标显示英文或数字并自动刷新'
    },
    {
      type: 'eco_oled_clear',
      message0: '🧹 清空 OLED 屏幕显示',
      previousStatement: null,
      nextStatement: null,
      colour: '#0284C7',
      tooltip: '将 OLED 屏幕全部清黑'
    },
    {
      type: 'eco_rgb_led_set',
      message0: '🎨 三色 RGB 引脚  R %1 G %2 B %3',
      args0: [
        { type: 'field_k230_pin', name: 'PR', value: '42', mode: 'PWM' },
        { type: 'field_k230_pin', name: 'PG', value: '43', mode: 'PWM' },
        { type: 'field_k230_pin', name: 'PB', value: '46', mode: 'PWM' }
      ],
      message1: '调色亮度  R %1 G %2 B %3',
      args1: [
        { type: 'field_slider', name: 'VR', value: 255, min: 0, max: 255, precision: 1, unit: '', swatch: 'R' },
        { type: 'field_slider', name: 'VG', value: 120, min: 0, max: 255, precision: 1, unit: '', swatch: 'G' },
        { type: 'field_slider', name: 'VB', value: 60, min: 0, max: 255, precision: 1, unit: '', swatch: 'B' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#F59E0B',
      tooltip: '使用 0~255 滑动器精确调色，驱动共阴极三色 RGB LED 模块'
    },
    {
      type: 'eco_traffic_light_set',
      message0: '🚦 交通信号灯  切换为 %1',
      args0: [
        { type: 'field_dropdown', name: 'STATE', options: [['红灯亮 (停)', 'RED'], ['黄灯亮 (等)', 'YELLOW'], ['绿灯亮 (行)', 'GREEN'], ['全部熄灭', 'OFF']] }
      ],
      message1: '红 %1 黄 %2 绿 %3',
      args1: [
        { type: 'field_k230_pin', name: 'R_PIN', value: '32', mode: 'GPIO' },
        { type: 'field_k230_pin', name: 'Y_PIN', value: '33', mode: 'GPIO' },
        { type: 'field_k230_pin', name: 'G_PIN', value: '34', mode: 'GPIO' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#F59E0B',
      tooltip: '一键控制红绿灯交通模块，避免同时亮起多个灯'
    },
    {
      type: 'eco_digital_actuator',
      message0: '⚡ 控制 %1  引脚 %2  设为 %3',
      args0: [
        { type: 'field_dropdown', name: 'KIND', options: [['激光发射头', 'laser'], ['电磁铁模块', 'magnet'], ['雾化加湿器', 'humidifier'], ['振动马达', 'vibrator'], ['声光警示灯', 'alarm']] },
        { type: 'field_k230_pin', name: 'PIN', value: '4', mode: 'GPIO' },
        { type: 'field_dropdown', name: 'STATE', options: [['开启 (ON)', '1'], ['关闭 (OFF)', '0']] }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#F43F5E',
      tooltip: '统一控制 Mind+ / STEM 各类数字开关执行器'
    },
    {
      type: 'eco_dfplayer_init',
      message0: '🎵 初始化 DFPlayer MP3 语音模块  串口 %1',
      args0: [
        { type: 'field_dropdown', name: 'UART_ID', options: [['UART1 (Pin8/10 推荐)', '1'], ['UART2 (Pin3/5)', '2']] }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#D97706',
      tooltip: '初始化 DFPlayer Mini MP3 语音模块（9600 波特率），可自由选择连接 UART1 或 UART2 串口。'
    },
    {
      type: 'eco_dfplayer_play',
      message0: '▶️ MP3 播放第 %1 首曲目  音量 %2',
      args0: [
        { type: 'field_slider', name: 'TRACK', value: 1, min: 1, max: 99, precision: 1, unit: '首' },
        { type: 'field_slider', name: 'VOL', value: 20, min: 0, max: 30, precision: 1, unit: '' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#D97706',
      tooltip: '播放 TF 卡中指定编号的 MP3 音频，并设置 0~30 安全音量'
    },
    {
      type: 'eco_tts_speak',
      message0: '🗣️ 语音合成模块朗读中文 %1  语速 %2',
      args0: [
        { type: 'input_value', name: 'TEXT' },
        { type: 'field_slider', name: 'SPEED', value: 5, min: 0, max: 9, precision: 1, unit: '' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#D97706',
      tooltip: '驱动 Gravity I2C 中文语音合成模块（地址 0x40）直接播报中文句子'
    },
    {
      type: 'eco_generic_i2c_read',
      message0: '🧩 通用扩展 I2C 传感器  设备地址 0x%1  读取 %2 字节',
      args0: [
        { type: 'field_input', name: 'ADDR', text: '3C' },
        { type: 'field_slider', name: 'LEN', value: 2, min: 1, max: 16, precision: 1, unit: 'B' }
      ],
      output: null,
      colour: '#0EA5E9',
      tooltip: '万能扩展接口：可自由读取任意新接入的 STEM / Gravity I2C 传感器原始字节'
    }
  ]);
})();
