/**
 * Mind+ / Gravity / STEM 生态传感器与执行器 MicroPython 代码生成器
 */
(function () {
  'use strict';

  const py = python.pythonGenerator;
  const ORDER = python.Order;

  function parseGpio(val) {
    const m = String(val || '2').match(/\d+/);
    return m ? m[0] : '2';
  }

  function parseAdc(val) {
    const m = String(val || '0').match(/\d+/);
    return m ? m[0] : '0';
  }

  function pwmChOfGpio(gpioStr) {
    const map = { '42': 0, '43': 1, '46': 2, '47': 3 };
    return map[gpioStr] !== undefined ? map[gpioStr] : 0;
  }

  function ensureI2C2Helper() {
    py.definitions_['import_i2c_eco'] = 'from machine import I2C, Pin, FPIOA';
    py.definitions_['eco_i2c2_fn'] = [
      '_eco_i2c2 = None',
      'def _get_eco_i2c2():',
      '    global _eco_i2c2',
      '    if _eco_i2c2 is None:',
      '        _f = FPIOA()',
      '        _f.set_function(11, FPIOA.IIC2_SCL)',
      '        _f.set_function(12, FPIOA.IIC2_SDA)',
      '        _eco_i2c2 = I2C(2, scl=Pin(11), sda=Pin(12), freq=100000)',
      '    return _eco_i2c2'
    ].join('\n');
  }

  // 1. DHT11 / DHT22
  py.forBlock['eco_dht_read'] = function (block) {
    const model = block.getFieldValue('MODEL');
    const pin = parseGpio(block.getFieldValue('PIN'));
    const metric = block.getFieldValue('METRIC');
    py.definitions_['import_dht'] = 'import dht\nfrom machine import Pin, FPIOA';
    py.definitions_['eco_dht_fn'] = [
      '_eco_dhts = {}',
      'def _eco_read_dht(model, pin_num, metric):',
      '    key = (model, pin_num)',
      '    if key not in _eco_dhts:',
      '        FPIOA().set_function(pin_num, getattr(FPIOA, f"GPIO{pin_num}"))',
      '        cls = dht.DHT11 if model == "DHT11" else dht.DHT22',
      '        _eco_dhts[key] = cls(Pin(pin_num))',
      '    try:',
      '        _eco_dhts[key].measure()',
      '        return _eco_dhts[key].temperature() if metric == "temp" else _eco_dhts[key].humidity()',
      '    except Exception:',
      '        return 0'
    ].join('\n');
    return [`_eco_read_dht("${model}", ${pin}, "${metric}")`, ORDER.FUNCTION_CALL];
  };

  // 2. DS18B20
  py.forBlock['eco_ds18b20_read'] = function (block) {
    const pin = parseGpio(block.getFieldValue('PIN'));
    py.definitions_['import_ds18'] = 'import onewire, ds18x20, time\nfrom machine import Pin, FPIOA';
    py.definitions_['eco_ds18_fn'] = [
      'def _eco_read_ds18b20(pin_num):',
      '    try:',
      '        FPIOA().set_function(pin_num, getattr(FPIOA, f"GPIO{pin_num}"))',
      '        ds = ds18x20.DS18X20(onewire.OneWire(Pin(pin_num)))',
      '        roms = ds.scan()',
      '        if not roms:',
      '            return 0.0',
      '        ds.convert_temp()',
      '        time.sleep_ms(750)',
      '        return round(ds.read_temp(roms[0]), 1)',
      '    except Exception:',
      '        return 0.0'
    ].join('\n');
    return [`_eco_read_ds18b20(${pin})`, ORDER.FUNCTION_CALL];
  };

  // 3. BMP280
  py.forBlock['eco_bmp280_read'] = function (block) {
    const addr = block.getFieldValue('ADDR') || '0x76';
    const metric = block.getFieldValue('METRIC') || 'pressure';
    ensureI2C2Helper();
    py.definitions_['eco_bmp280_fn'] = [
      'def _eco_read_bmp280(metric, addr=0x76):',
      '    try:',
      '        i2c = _get_eco_i2c2()',
      '        i2c.writeto_mem(addr, 0xF4, b"\\x27")',
      '        raw = i2c.readfrom_mem(addr, 0xF7, 6)',
      '        p_raw = (raw[0] << 12) | (raw[1] << 4) | (raw[2] >> 4)',
      '        t_raw = (raw[3] << 12) | (raw[4] << 4) | (raw[5] >> 4)',
      '        return round(t_raw / 16384.0, 1) if metric == "temp" else round(p_raw / 256.0, 1)',
      '    except Exception:',
      '        return 0.0'
    ].join('\n');
    return [`_eco_read_bmp280("${metric}", ${addr})`, python.Order.FUNCTION_CALL];
  };

  // 4. BH1750
  py.forBlock['eco_bh1750_read'] = function (block) {
    const addr = block.getFieldValue('ADDR') || '0x23';
    ensureI2C2Helper();
    py.definitions_['import_time'] = 'import time';
    py.definitions_['eco_bh1750_fn'] = [
      'def _eco_read_bh1750(addr=0x23):',
      '    try:',
      '        i2c = _get_eco_i2c2()',
      '        i2c.writeto(addr, b"\\x10")',
      '        time.sleep_ms(180)',
      '        d = i2c.readfrom(addr, 2)',
      '        return round(((d[0] << 8) | d[1]) / 1.2, 1)',
      '    except Exception:',
      '        return 0.0'
    ].join('\n');
    return [`_eco_read_bh1750(${addr})`, python.Order.FUNCTION_CALL];
  };

  // 5. MQ 气体 & 6. 通用模拟传感器
  function ensureEcoAdcHelper() {
    py.definitions_['import_adc'] = 'from machine import ADC';
    py.definitions_['eco_adc_fn'] = [
      '_eco_adcs = {}',
      'def _eco_read_adc(ch, mode):',
      '    if ch not in _eco_adcs:',
      '        _eco_adcs[ch] = ADC(ch)',
      '    val = _eco_adcs[ch].read_u16() >> 4',
      '    return round(val / 4095.0 * 100.0, 1) if mode == "pct" else val'
    ].join('\n');
  }

  py.forBlock['eco_mq_gas_read'] = function (block) {
    const ch = parseAdc(block.getFieldValue('CH'));
    const mode = block.getFieldValue('MODE');
    ensureEcoAdcHelper();
    return [`_eco_read_adc(${ch}, "${mode}")`, ORDER.FUNCTION_CALL];
  };

  py.forBlock['eco_env_analog_read'] = function (block) {
    const ch = parseAdc(block.getFieldValue('CH'));
    const mode = block.getFieldValue('MODE');
    ensureEcoAdcHelper();
    return [`_eco_read_adc(${ch}, "${mode}")`, ORDER.FUNCTION_CALL];
  };

  // 7. 通用数字传感器 / PIR / 红外 / 触摸开关
  function ensureEcoDinHelper() {
    py.definitions_['import_pin_eco'] = 'from machine import Pin, FPIOA';
    py.definitions_['eco_din_fn'] = [
      '_eco_dins = {}',
      'def _eco_read_din(pin_num, active_low=False):',
      '    if pin_num not in _eco_dins:',
      '        FPIOA().set_function(pin_num, getattr(FPIOA, f"GPIO{pin_num}"))',
      '        _eco_dins[pin_num] = Pin(pin_num, Pin.IN, Pin.PULL_UP if active_low else Pin.PULL_DOWN)',
      '    v = _eco_dins[pin_num].value()',
      '    return (v == 0) if active_low else (v == 1)'
    ].join('\n');
  }

  py.forBlock['eco_env_digital_read'] = function (block) {
    const pin = parseGpio(block.getFieldValue('PIN'));
    ensureEcoDinHelper();
    return [`_eco_read_din(${pin}, True)`, ORDER.FUNCTION_CALL];
  };

  py.forBlock['eco_pir_read'] = function (block) {
    const pin = parseGpio(block.getFieldValue('PIN'));
    ensureEcoDinHelper();
    return [`_eco_read_din(${pin}, False)`, ORDER.FUNCTION_CALL];
  };

  py.forBlock['eco_ir_obstacle_read'] = function (block) {
    const pin = parseGpio(block.getFieldValue('PIN'));
    ensureEcoDinHelper();
    return [`_eco_read_din(${pin}, True)`, ORDER.FUNCTION_CALL];
  };

  py.forBlock['eco_touch_tilt_read'] = function (block) {
    const kind = block.getFieldValue('KIND');
    const pin = parseGpio(block.getFieldValue('PIN'));
    ensureEcoDinHelper();
    const activeLow = (kind === 'crash' || kind === 'reed') ? 'True' : 'False';
    return [`_eco_read_din(${pin}, ${activeLow})`, ORDER.FUNCTION_CALL];
  };

  // 8. HC-SR04 超声波测距
  py.forBlock['eco_hcsr04_read'] = function (block) {
    const trig = parseGpio(block.getFieldValue('TRIG'));
    const echo = parseGpio(block.getFieldValue('ECHO'));
    py.definitions_['import_time_pulse'] = 'import time\nfrom machine import Pin, FPIOA, time_pulse_us';
    py.definitions_['eco_hcsr04_fn'] = [
      'def _eco_read_hcsr04(trig_p, echo_p):',
      '    f = FPIOA()',
      '    f.set_function(trig_p, getattr(FPIOA, f"GPIO{trig_p}"))',
      '    f.set_function(echo_p, getattr(FPIOA, f"GPIO{echo_p}"))',
      '    t_pin = Pin(trig_p, Pin.OUT)',
      '    e_pin = Pin(echo_p, Pin.IN)',
      '    t_pin.value(0)',
      '    time.sleep_us(2)',
      '    t_pin.value(1)',
      '    time.sleep_us(10)',
      '    t_pin.value(0)',
      '    dur = time_pulse_us(e_pin, 1, 30000)',
      '    return round(dur * 0.0343 / 2.0, 1) if dur > 0 else -1'
    ].join('\n');
    return [`_eco_read_hcsr04(${trig}, ${echo})`, ORDER.FUNCTION_CALL];
  };

  // 9. 旋钮 / 摇杆
  py.forBlock['eco_rotary_knob_read'] = function (block) {
    const ch = parseAdc(block.getFieldValue('CH'));
    const maxVal = Number(block.getFieldValue('MAX_VAL')) || 100;
    ensureEcoAdcHelper();
    return [`int(_eco_read_adc(${ch}, "raw") * ${maxVal} / 4095)`, ORDER.FUNCTION_CALL];
  };

  // 10. MPU6050
  py.forBlock['eco_mpu6050_read'] = function (block) {
    const addr = block.getFieldValue('ADDR') || '0x68';
    const axis = block.getFieldValue('AXIS') || 'ax';
    ensureI2C2Helper();
    py.definitions_['import_math'] = 'import math, struct';
    py.definitions_['eco_mpu6050_fn'] = [
      '_eco_mpu_inited = False',
      'def _eco_read_mpu6050(axis, addr=0x68):',
      '    global _eco_mpu_inited',
      '    try:',
      '        i2c = _get_eco_i2c2()',
      '        if not _eco_mpu_inited:',
      '            i2c.writeto_mem(addr, 0x6B, b"\\x00")',
      '            _eco_mpu_inited = True',
      '        d = i2c.readfrom_mem(addr, 0x3B, 6)',
      '        ax, ay, az = [v / 16384.0 for v in struct.unpack(">hhh", d)]',
      '        if axis == "ax": return round(ax, 2)',
      '        if axis == "ay": return round(ay, 2)',
      '        if axis == "az": return round(az, 2)',
      '        if axis == "pitch": return round(math.degrees(math.atan2(ax, math.sqrt(ay*ay + az*az))), 1)',
      '        return round(math.degrees(math.atan2(ay, math.sqrt(ax*ax + az*az))), 1)',
      '    except Exception:',
      '        return 0.0'
    ].join('\n');
    return [`_eco_read_mpu6050("${axis}", ${addr})`, python.Order.FUNCTION_CALL];
  };

  // 11. RFID
  py.forBlock['eco_rfid_read'] = function (block) {
    const uid = Number(block.getFieldValue('UART_ID') || 1);
    const tx = uid === 2 ? 11 : 3;
    const rx = uid === 2 ? 12 : 4;
    py.definitions_['import_uart_eco'] = 'from machine import UART, FPIOA';
    py.definitions_['eco_rfid_fn'] = [
      '_eco_rfid_uart = None',
      'def _eco_read_rfid(uid=1, tx=3, rx=4):',
      '    global _eco_rfid_uart',
      '    if _eco_rfid_uart is None:',
      '        f = FPIOA()',
      '        f.set_function(tx, getattr(FPIOA, "UART" + str(uid) + "_TXD"))',
      '        f.set_function(rx, getattr(FPIOA, "UART" + str(uid) + "_RXD"))',
      '        _eco_rfid_uart = UART(getattr(UART, "UART" + str(uid)), baudrate=9600)',
      '    if _eco_rfid_uart.any():',
      '        d = _eco_rfid_uart.read()',
      '        return "".join(["{:02X}".format(b) for b in d]) if d else ""',
      '    return ""'
    ].join('\n');
    return [`_eco_read_rfid(${uid}, ${tx}, ${rx})`, python.Order.FUNCTION_CALL];
  };

  // 12. SSD1306 OLED
  py.forBlock['eco_oled_init'] = function (block) {
    const h = Number(block.getFieldValue('SIZE') || 64);
    const addrHex = (block.getFieldValue('ADDR') || '3C').replace(/^0x/i, '').trim() || '3C';
    ensureI2C2Helper();
    py.definitions_['eco_oled_drv'] = [
      '_eco_oled = None',
      'def _eco_oled_init(height=64, addr=0x3C):',
      '    global _eco_oled',
      '    from ssd1306 import SSD1306_I2C',
      '    _eco_oled = SSD1306_I2C(128, height, _get_eco_i2c2(), addr=addr)',
      '    _eco_oled.fill(0)',
      '    _eco_oled.show()'
    ].join('\n');
    return `_eco_oled_init(${h}, 0x${addrHex})
`;
  };

  py.forBlock['eco_oled_text'] = function (block) {
    const txt = py.valueToCode(block, 'TEXT', ORDER.NONE) || '""';
    const x = Number(block.getFieldValue('X')) || 0;
    const y = Number(block.getFieldValue('Y')) || 0;
    return `if _eco_oled:\n    _eco_oled.text(str(${txt}), ${x}, ${y})\n    _eco_oled.show()\n`;
  };

  py.forBlock['eco_oled_clear'] = function () {
    return 'if _eco_oled:\n    _eco_oled.fill(0)\n    _eco_oled.show()\n';
  };

  // 13. RGB LED (0~255 滑动器 -> PWM 占空比)
  py.forBlock['eco_rgb_led_set'] = function (block) {
    const pr = parseGpio(block.getFieldValue('PIN_R'));
    const pg = parseGpio(block.getFieldValue('PIN_G'));
    const pb = parseGpio(block.getFieldValue('PIN_B'));
    const r = Number(block.getFieldValue('R')) || 0;
    const g = Number(block.getFieldValue('G')) || 0;
    const b = Number(block.getFieldValue('B')) || 0;
    py.definitions_['import_pwm_eco'] = 'from machine import PWM, FPIOA';
    py.definitions_['eco_rgb_fn'] = [
      '_eco_pwms = {}',
      'def _eco_set_pwm_255(gpio_num, ch, val255):',
      '    if ch not in _eco_pwms:',
      '        FPIOA().set_function(gpio_num, getattr(FPIOA, f"PWM{ch}"))',
      '        _eco_pwms[ch] = PWM(ch, freq=1000, duty=0, enable=True)',
      '    _eco_pwms[ch].duty(round(max(0, min(255, val255)) / 255.0 * 100.0, 1))'
    ].join('\n');
    return (
      `_eco_set_pwm_255(${pr}, ${pwmChOfGpio(pr)}, ${r})\n` +
      `_eco_set_pwm_255(${pg}, ${pwmChOfGpio(pg)}, ${g})\n` +
      `_eco_set_pwm_255(${pb}, ${pwmChOfGpio(pb)}, ${b})\n`
    );
  };

  // 14. 交通信号灯
  py.forBlock['eco_traffic_light_set'] = function (block) {
    const pr = parseGpio(block.getFieldValue('PIN_R'));
    const pyPin = parseGpio(block.getFieldValue('PIN_Y'));
    const pg = parseGpio(block.getFieldValue('PIN_G'));
    const st = block.getFieldValue('STATE');
    py.definitions_['import_pin_eco'] = 'from machine import Pin, FPIOA';
    py.definitions_['eco_dout_fn'] = [
      '_eco_douts = {}',
      'def _eco_set_dout(pin_num, val):',
      '    if pin_num not in _eco_douts:',
      '        FPIOA().set_function(pin_num, getattr(FPIOA, f"GPIO{pin_num}"))',
      '        _eco_douts[pin_num] = Pin(pin_num, Pin.OUT)',
      '    _eco_douts[pin_num].value(1 if val else 0)'
    ].join('\n');
    const r = st === 'red' ? 1 : 0;
    const y = st === 'yellow' ? 1 : 0;
    const g = st === 'green' ? 1 : 0;
    return `_eco_set_dout(${pr}, ${r})\n_eco_set_dout(${pyPin}, ${y})\n_eco_set_dout(${pg}, ${g})\n`;
  };

  // 15. 通用数字执行器
  py.forBlock['eco_digital_actuator'] = function (block) {
    const pin = parseGpio(block.getFieldValue('PIN'));
    const st = block.getFieldValue('STATE');
    py.definitions_['import_pin_eco'] = 'from machine import Pin, FPIOA';
    py.definitions_['eco_dout_fn'] = [
      '_eco_douts = {}',
      'def _eco_set_dout(pin_num, val):',
      '    if pin_num not in _eco_douts:',
      '        FPIOA().set_function(pin_num, getattr(FPIOA, f"GPIO{pin_num}"))',
      '        _eco_douts[pin_num] = Pin(pin_num, Pin.OUT)',
      '    _eco_douts[pin_num].value(1 if val else 0)'
    ].join('\n');
    return `_eco_set_dout(${pin}, ${st})\n`;
  };

  // 16. DFPlayer MP3
  py.forBlock['eco_dfplayer_init'] = function (block) {
    const uid = Number(block.getFieldValue('UART_ID') || 1);
    const tx = uid === 2 ? 11 : 3;
    const rx = uid === 2 ? 12 : 4;
    py.definitions_['import_uart_eco'] = 'from machine import UART, FPIOA';
    py.definitions_['eco_dfplayer_fn'] = [
      '_eco_mp3 = None',
      'def _eco_mp3_cmd(cmd, p1=0, p2=0):',
      '    if _eco_mp3 is None:',
      '        return',
      '    chk = -(0xFF + 0x06 + cmd + 0x00 + p1 + p2) & 0xFFFF',
      '    frame = bytes([0x7E, 0xFF, 0x06, cmd, 0x00, p1, p2, (chk >> 8) & 0xFF, chk & 0xFF, 0xEF])',
      '    _eco_mp3.write(frame)'
    ].join('\n');
    return `_f = FPIOA(); _f.set_function(${tx}, FPIOA.UART${uid}_TXD); _f.set_function(${rx}, FPIOA.UART${uid}_RXD)
_eco_mp3 = UART(UART.UART${uid}, baudrate=9600)
`;
  };

  py.forBlock['eco_dfplayer_play'] = function (block) {
    const track = Number(block.getFieldValue('TRACK')) || 1;
    const vol = Number(block.getFieldValue('VOL')) || 20;
    return `_eco_mp3_cmd(0x06, 0, ${vol})\n_eco_mp3_cmd(0x03, 0, ${track})\n`;
  };

  // 17. Gravity TTS 语音合成
  py.forBlock['eco_tts_speak'] = function (block) {
    const txt = py.valueToCode(block, 'TEXT', ORDER.NONE) || '"你好"';
    const spd = Number(block.getFieldValue('SPEED')) || 5;
    ensureI2C2Helper();
    py.definitions_['eco_tts_fn'] = [
      'def _eco_tts_speak(text, speed=5):',
      '    try:',
      '        data = f"[s{speed}]{text}".encode("utf-8")',
      '        n = len(data) + 2',
      '        frame = bytes([0xFD, (n >> 8) & 0xFF, n & 0xFF, 0x01, 0x04]) + data',
      '        _get_eco_i2c2().writeto(0x40, frame)',
      '    except Exception as e:',
      '        print("TTS 播报失败:", e)'
    ].join('\n');
    return `_eco_tts_speak(str(${txt}), ${spd})\n`;
  };

  // 18. 通用 I2C 扩展传感器读取
  py.forBlock['eco_generic_i2c_read'] = function (block) {
    const addrHex = String(block.getFieldValue('ADDR') || '3C').replace(/^0x/i, '');
    const len = Number(block.getFieldValue('LEN')) || 2;
    ensureI2C2Helper();
    return [`_get_eco_i2c2().readfrom(0x${addrHex}, ${len})`, ORDER.FUNCTION_CALL];
  };
})();
