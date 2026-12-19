/**
 * 01Studio CanMV K230 40-Pin 物理排针完整定义表 (Pin 1 ~ Pin 40)
 * 用于：积木选针脚可视化示意图弹窗、专用 40Pin 引脚速查面板、3D 主板针脚高亮定位
 */
window.K230_PINOUT = (function () {
  'use strict';

  // 2x20 物理排针（奇数在左列 1,3,5...39，偶数在右列 2,4,6...40）
  const PINS = [
    { pin: 1,  label: '3.3V',   gpio: null, type: 'PWR33', role: '3.3V 电源输出（接传感器 VCC）', warn: '不可短路到 GND' },
    { pin: 2,  label: '5V',     gpio: null, type: 'PWR5',  role: '5V 电源输出（接舵机/继电器供电）', warn: '严禁直接接入 GPIO 信号脚' },
    { pin: 3,  label: 'GPIO12', gpio: '12', type: 'I2C',   role: 'I2C2_SDA / UART2_RXD / 通用 IO', alt: ['GPIO', 'I2C', 'UART'] },
    { pin: 4,  label: '5V',     gpio: null, type: 'PWR5',  role: '5V 电源输出', warn: '电源引脚' },
    { pin: 5,  label: 'GPIO11', gpio: '11', type: 'I2C',   role: 'I2C2_SCL / UART2_TXD / 通用 IO', alt: ['GPIO', 'I2C', 'UART'] },
    { pin: 6,  label: 'GND',    gpio: null, type: 'GND',   role: '电源地线 GND（所有外设必须共地）' },
    { pin: 7,  label: 'GPIO2',  gpio: '2',  type: 'GPIO',  role: '通用 IO（智慧农业：水泵 AIN1 控制脚）', alt: ['GPIO'] },
    { pin: 8,  label: 'GPIO3',  gpio: '3',  type: 'UART',  role: 'UART1_TXD 串口1发送 / 通用 IO', alt: ['GPIO', 'UART'] },
    { pin: 9,  label: 'GND',    gpio: null, type: 'GND',   role: '电源地线 GND' },
    { pin: 10, label: 'GPIO4',  gpio: '4',  type: 'UART',  role: 'UART1_RXD 串口1接收 / 继电器默认脚', alt: ['GPIO', 'UART'] },
    { pin: 11, label: 'GPIO5',  gpio: '5',  type: 'GPIO',  role: '通用 IO（智慧农业：风扇 BIN1 控制脚）', alt: ['GPIO'] },
    { pin: 12, label: 'GPIO32', gpio: '32', type: 'GPIO',  role: 'I2S_CLK / 通用数字 IO', alt: ['GPIO'] },
    { pin: 13, label: 'GPIO42', gpio: '42', type: 'PWM',   role: 'PWM0（水泵 PWMA / 蜂鸣器 / 舵机 / 彩灯）', alt: ['GPIO', 'PWM'], pwmCh: '0' },
    { pin: 14, label: 'GND',    gpio: null, type: 'GND',   role: '电源地线 GND' },
    { pin: 15, label: 'GPIO43', gpio: '43', type: 'PWM',   role: 'PWM1（风扇 PWMB / 舵机 / 蜂鸣器）', alt: ['GPIO', 'PWM'], pwmCh: '1' },
    { pin: 16, label: 'GPIO33', gpio: '33', type: 'GPIO',  role: 'I2S_WS / 通用数字 IO', alt: ['GPIO'] },
    { pin: 17, label: '3.3V',   gpio: null, type: 'PWR33', role: '3.3V 电源输出' },
    { pin: 18, label: 'GPIO34', gpio: '34', type: 'GPIO',  role: 'I2S_DIN / 通用数字 IO', alt: ['GPIO'] },
    { pin: 19, label: 'GPIO16', gpio: '16', type: 'SPI',   role: 'SPI_MOSI / 通用数字 IO', alt: ['GPIO', 'SPI'] },
    { pin: 20, label: 'GND',    gpio: null, type: 'GND',   role: '电源地线 GND' },
    { pin: 21, label: 'GPIO17', gpio: '17', type: 'SPI',   role: 'SPI_MISO / 通用数字 IO', alt: ['GPIO', 'SPI'] },
    { pin: 22, label: 'GPIO35', gpio: '35', type: 'GPIO',  role: 'I2S_DOUT / 通用数字 IO', alt: ['GPIO'] },
    { pin: 23, label: 'GPIO15', gpio: '15', type: 'SPI',   role: 'SPI_SCLK / 通用数字 IO', alt: ['GPIO', 'SPI'] },
    { pin: 24, label: 'GPIO14', gpio: '14', type: 'SPI',   role: 'SPI_CS0 / 通用数字 IO', alt: ['GPIO', 'SPI'] },
    { pin: 25, label: 'GND',    gpio: null, type: 'GND',   role: '电源地线 GND' },
    { pin: 26, label: 'GPIO61', gpio: '61', type: 'SPI',   role: 'SPI_CS1 / 通用数字 IO', alt: ['GPIO', 'SPI'] },
    { pin: 27, label: 'GPIO21', gpio: '21', type: 'GPIO',  role: '板载/外接按键 KEY 默认脚 / 通用 IO', alt: ['GPIO'] },
    { pin: 28, label: 'GPIO60', gpio: '60', type: 'GPIO',  role: '通用数字 IO', alt: ['GPIO'] },
    { pin: 29, label: 'GPIO46', gpio: '46', type: 'PWM',   role: 'PWM2（舵机 / 电机调速 / 蜂鸣器）', alt: ['GPIO', 'PWM'], pwmCh: '2' },
    { pin: 30, label: 'GND',    gpio: null, type: 'GND',   role: '电源地线 GND' },
    { pin: 31, label: 'GPIO47', gpio: '47', type: 'PWM',   role: 'PWM3（舵机 / 电机调速 / 蜂鸣器）', alt: ['GPIO', 'PWM'], pwmCh: '3' },
    { pin: 32, label: 'ADC0',   gpio: '0',  type: 'ADC',   role: 'ADC0 模拟输入（量程 0~3.6V，光照传感器）', alt: ['ADC'], adcCh: '0' },
    { pin: 33, label: 'GPIO52', gpio: '52', type: 'GPIO',  role: '板载蓝色 LED（高电平亮，兼作 WiFi 灯）', alt: ['GPIO'] },
    { pin: 34, label: 'GND',    gpio: null, type: 'GND',   role: '电源地线 GND' },
    { pin: 35, label: 'GPIO26', gpio: '26', type: 'GPIO',  role: '通用数字 IO（可接超声波/红外/DHT）', alt: ['GPIO'] },
    { pin: 36, label: 'ADC1',   gpio: '1',  type: 'ADC',   role: 'ADC1 模拟输入（量程 0~3.6V，土壤湿度）', alt: ['ADC'], adcCh: '1' },
    { pin: 37, label: 'GPIO27', gpio: '27', type: 'GPIO',  role: '通用数字 IO（可接超声波/红外/LED）', alt: ['GPIO'] },
    { pin: 38, label: 'ADC2',   gpio: '2',  type: 'ADC',   role: 'ADC2 模拟输入（⚠️ 量程 0~1.8V，勿超压！）', alt: ['ADC'], adcCh: '2' },
    { pin: 39, label: 'GND',    gpio: null, type: 'GND',   role: '电源地线 GND' },
    { pin: 40, label: 'ADC3',   gpio: '3',  type: 'ADC',   role: 'ADC3 模拟输入（⚠️ 量程 0~1.8V，勿超压！）', alt: ['ADC'], adcCh: '3' }
  ];

  const TYPE_COLORS = {
    PWR5:  '#EF4444',
    PWR33: '#F97316',
    GND:   '#334155',
    GPIO:  '#007AFF',
    PWM:   '#AF52DE',
    I2C:   '#34C759',
    UART:  '#06B6D4',
    SPI:   '#64748B',
    ADC:   '#EAB308'
  };

  function findByValue(val, mode) {
    const v = String(val);
    if (mode === 'ADC') return PINS.find((p) => p.adcCh === v);
    if (mode === 'PWM_CH') return PINS.find((p) => p.pwmCh === v);
    return PINS.find((p) => p.gpio === v && p.type !== 'ADC');
  }

  function byPin(pinNum) {
    const n = Number(pinNum);
    return PINS.find((p) => p.pin === n) || null;
  }

  return {
    PINS,
    TYPE_COLORS,
    findByValue,
    byPin
  };
})();
