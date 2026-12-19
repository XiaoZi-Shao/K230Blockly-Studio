/**
 * 01Studio CanMV K230 电子元器件、拓展模块、视觉小车与机器视觉代码生成器
 */
(function () {
  'use strict';

  const py = python.pythonGenerator;
  const Order = python.Order;

  function addImport(g, key, stmt) {
    g.definitions_['imp_' + key] = stmt;
  }

  function ensureFpioa(g) {
    addImport(g, 'machine_fpioa', 'from machine import FPIOA');
    g.definitions_['init_fpioa'] = 'fpioa = FPIOA()';
  }

  function ensureI2c2PyMotors(g) {
    ensureFpioa(g);
    addImport(g, 'machine_i2c', 'from machine import I2C');
    g.definitions_['init_i2c2_pm'] =
`fpioa.set_function(11, FPIOA.IIC2_SCL)
fpioa.set_function(12, FPIOA.IIC2_SDA)
_pm_i2c = I2C(2)`;
  }

  const PWM_PIN_MAP = { '0': 42, '1': 43, '2': 46, '3': 47 };

  // ==================== 常用电子元件 ====================
  py.forBlock['k230_key_pressed'] = function (block, g) {
    ensureFpioa(g);
    addImport(g, 'machine_pin', 'from machine import Pin');
    addImport(g, 'time', 'import time');
    const pin = block.getFieldValue('PIN');
    g.definitions_[`key_pin_${pin}`] =
`fpioa.set_function(${pin}, FPIOA.GPIO${pin})
_key_${pin} = Pin(${pin}, Pin.IN, Pin.PULL_UP)`;
    g.definitions_['fn_key_check'] =
`def _is_key_pressed(k):
    if k.value() == 0:
        time.sleep_ms(10)
        if k.value() == 0:
            return True
    return False`;
    return [`_is_key_pressed(_key_${pin})`, Order.FUNCTION_CALL];
  };

  function ensureBuzzer(g, ch) {
    ensureFpioa(g);
    addImport(g, 'machine_pwm', 'from machine import PWM');
    const pin = PWM_PIN_MAP[ch] || 42;
    g.definitions_[`buzzer_${ch}`] =
`fpioa.set_function(${pin}, FPIOA.PWM${ch})
_beep_${ch} = PWM(${ch}, freq=262, duty=0)`;
  }

  py.forBlock['k230_buzzer_note'] = function (block, g) {
    addImport(g, 'time', 'import time');
    const ch = block.getFieldValue('CH');
    const note = block.getFieldValue('NOTE');
    const ms = g.valueToCode(block, 'MS', Order.NONE) || '300';
    ensureBuzzer(g, ch);
    return `_beep_${ch}.freq(${note})\n_beep_${ch}.duty(50)\ntime.sleep_ms(int(${ms}))\n_beep_${ch}.duty(0)\n`;
  };

  py.forBlock['k230_buzzer_freq'] = function (block, g) {
    const ch = block.getFieldValue('CH');
    const freq = g.valueToCode(block, 'FREQ', Order.NONE) || '440';
    ensureBuzzer(g, ch);
    return `_beep_${ch}.freq(int(${freq}))\n_beep_${ch}.duty(50)\n`;
  };

  py.forBlock['k230_buzzer_stop'] = function (block, g) {
    const ch = block.getFieldValue('CH');
    ensureBuzzer(g, ch);
    return `_beep_${ch}.duty(0)\n`;
  };

  py.forBlock['k230_relay_set'] = function (block, g) {
    ensureFpioa(g);
    addImport(g, 'machine_pin', 'from machine import Pin');
    const pin = block.getFieldValue('PIN');
    const state = block.getFieldValue('STATE');
    g.definitions_[`relay_${pin}`] =
`fpioa.set_function(${pin}, FPIOA.GPIO${pin})
_relay_${pin} = Pin(${pin}, Pin.OUT)`;
    return `_relay_${pin}.value(${state})\n`;
  };

  py.forBlock['k230_neopixel_init'] = function (block, g) {
    addImport(g, 'machine_pin', 'from machine import Pin');
    addImport(g, 'neopixel', 'from neopixel import NeoPixel');
    const pin = block.getFieldValue('PIN');
    const count = block.getFieldValue('COUNT');
    g.definitions_['init_neopixel'] = `np = NeoPixel(Pin(${pin}), ${count})`;
    return `# NeoPixel 彩灯带已初始化 (GPIO${pin}, ${count}颗灯珠)\n`;
  };

  py.forBlock['k230_neopixel_fill'] = function (block, g) {
    addImport(g, 'machine_pin', 'from machine import Pin');
    addImport(g, 'neopixel', 'from neopixel import NeoPixel');
    if (!g.definitions_['init_neopixel']) {
      g.definitions_['init_neopixel'] = 'np = NeoPixel(Pin(42), 30)';
    }
    const r = g.valueToCode(block, 'R', Order.NONE) || '255';
    const gr = g.valueToCode(block, 'G', Order.NONE) || '0';
    const b = g.valueToCode(block, 'B', Order.NONE) || '0';
    return `np.fill((int(${r}), int(${gr}), int(${b})))\nnp.write()\n`;
  };

  py.forBlock['k230_neopixel_pixel'] = function (block, g) {
    addImport(g, 'machine_pin', 'from machine import Pin');
    addImport(g, 'neopixel', 'from neopixel import NeoPixel');
    if (!g.definitions_['init_neopixel']) {
      g.definitions_['init_neopixel'] = 'np = NeoPixel(Pin(42), 30)';
    }
    const idx = g.valueToCode(block, 'IDX', Order.NONE) || '0';
    const r = g.valueToCode(block, 'R', Order.NONE) || '255';
    const gr = g.valueToCode(block, 'G', Order.NONE) || '0';
    const b = g.valueToCode(block, 'B', Order.NONE) || '0';
    return `np[int(${idx})] = (int(${r}), int(${gr}), int(${b}))\n`;
  };

  py.forBlock['k230_neopixel_write'] = function () {
    return 'np.write()\n';
  };

  py.forBlock['k230_neopixel_clear'] = function () {
    return 'np.fill((0, 0, 0))\nnp.write()\n';
  };

  py.forBlock['k230_servo_angle'] = function (block, g) {
    ensureFpioa(g);
    addImport(g, 'machine_pwm', 'from machine import PWM');
    const ch = block.getFieldValue('CH');
    const pin = PWM_PIN_MAP[ch] || 42;
    const angle = g.valueToCode(block, 'ANGLE', Order.NONE) || '0';
    g.definitions_[`servo_pwm_${ch}`] =
`fpioa.set_function(${pin}, FPIOA.PWM${ch})
_servo_${ch} = PWM(${ch}, freq=50, duty_ns=0)`;
    g.definitions_['fn_servo_set'] =
`def _set_servo(servo, angle):
    angle = max(-90, min(90, angle))
    servo.duty_ns(int((angle + 90) / 180 * 2000000 + 500000))`;
    return `_set_servo(_servo_${ch}, ${angle})\n`;
  };

  py.forBlock['k230_touch_read'] = function (block, g) {
    addImport(g, 'machine_touch', 'from machine import TOUCH');
    g.definitions_['init_touch'] = '_tp = TOUCH(0)\n_tp_pts = ()';
    const cnt = block.getFieldValue('CNT');
    return `_tp_pts = _tp.read(${cnt})\n`;
  };

  py.forBlock['k230_touch_info'] = function (block, g) {
    addImport(g, 'machine_touch', 'from machine import TOUCH');
    if (!g.definitions_['init_touch']) {
      g.definitions_['init_touch'] = '_tp = TOUCH(0)\n_tp_pts = ()';
    }
    const info = block.getFieldValue('INFO');
    if (info === 'touched') return ['(len(_tp_pts) > 0)', Order.RELATIONAL];
    if (info === 'count') return ['len(_tp_pts)', Order.FUNCTION_CALL];
    if (info === 'x') return ['(_tp_pts[0].x if len(_tp_pts) > 0 else -1)', Order.CONDITIONAL];
    return ['(_tp_pts[0].y if len(_tp_pts) > 0 else -1)', Order.CONDITIONAL];
  };

  // ==================== 视觉小车 & pyMotors ====================
  py.forBlock['k230_car_move'] = function (block, g) {
    ensureI2c2PyMotors(g);
    addImport(g, 'pymotors_dc', 'from motor import Motors');
    g.definitions_['init_pm_motors'] = '_car_m = Motors(_pm_i2c)';
    g.definitions_['fn_car_move'] =
`def _car_drive(direction, spd=3000):
    spd = max(0, min(4095, int(spd)))
    if direction == "forward":
        vals = (spd, spd, spd, spd)
    elif direction == "backward":
        vals = (-spd, -spd, -spd, -spd)
    elif direction == "left":
        vals = (-spd, -spd, spd, spd)
    elif direction == "right":
        vals = (spd, spd, -spd, -spd)
    else:
        vals = (0, 0, 0, 0)
    for _i in range(4):
        _car_m.speed(_i, vals[_i])`;
    const dir = block.getFieldValue('DIR');
    const spd = g.valueToCode(block, 'SPEED', Order.NONE) || '3000';
    return `_car_drive("${dir}", ${spd})\n`;
  };

  py.forBlock['k230_pymotors_servo'] = function (block, g) {
    ensureI2c2PyMotors(g);
    addImport(g, 'pymotors_servo', 'from servo import Servos');
    g.definitions_['init_pm_servos'] = '_pm_servos = Servos(_pm_i2c)';
    const idx = g.valueToCode(block, 'IDX', Order.NONE) || '0';
    const deg = g.valueToCode(block, 'DEG', Order.NONE) || '90';
    return `_pm_servos.position(int(${idx}), int(${deg}))\n`;
  };

  py.forBlock['k230_pymotors_dc'] = function (block, g) {
    ensureI2c2PyMotors(g);
    addImport(g, 'pymotors_dc', 'from motor import Motors');
    g.definitions_['init_pm_motors'] = '_car_m = Motors(_pm_i2c)';
    const idx = g.valueToCode(block, 'IDX', Order.NONE) || '0';
    const spd = g.valueToCode(block, 'SPD', Order.NONE) || '2000';
    return `_car_m.speed(int(${idx}), int(${spd}))\n`;
  };

  py.forBlock['k230_pymotors_brake'] = function (block, g) {
    ensureI2c2PyMotors(g);
    addImport(g, 'pymotors_dc', 'from motor import Motors');
    g.definitions_['init_pm_motors'] = '_car_m = Motors(_pm_i2c)';
    const idx = g.valueToCode(block, 'IDX', Order.NONE) || '0';
    return `_car_m.brake(int(${idx}))\n`;
  };

  py.forBlock['k230_pymotors_stepper'] = function (block, g) {
    ensureI2c2PyMotors(g);
    const kind = block.getFieldValue('KIND');
    const idx = block.getFieldValue('IDX');
    const steps = g.valueToCode(block, 'STEPS', Order.NONE) || '100';
    const dir = block.getFieldValue('DIR');
    addImport(g, 'pymotors_step_' + kind, `from stepper import ${kind}`);
    g.definitions_['init_pm_step_' + kind] = `_pm_${kind} = ${kind}(_pm_i2c)`;
    return `_pm_${kind}.Step(${idx}, steps=int(${steps}), direction=${dir})\n`;
  };

  // ==================== 摄像头与机器视觉 ====================
  py.forBlock['k230_cam_init'] = function (block, g) {
    addImport(g, 'media_sensor', 'from media.sensor import *');
    addImport(g, 'media_display', 'from media.display import *');
    addImport(g, 'media_mgr', 'from media.media import *');
    const res = block.getFieldValue('RES');
    const [w, h] = res.split('x');
    const disp = block.getFieldValue('DISP');
    const dispLine = disp === 'VIRT'
      ? `Display.init(Display.VIRT, width=${w}, height=${h})`
      : `Display.init(Display.${disp}, width=${w}, height=${h}, to_ide=True)`;
    return (
`sensor = Sensor()
sensor.reset()
sensor.set_framesize(width=${w}, height=${h})
sensor.set_pixformat(Sensor.RGB565)
${dispLine}
MediaManager.init()
sensor.run()
`
    );
  };

  py.forBlock['k230_cam_snapshot'] = function () {
    return 'img = sensor.snapshot()\n';
  };

  py.forBlock['k230_disp_show'] = function () {
    return 'Display.show_image(img)\n';
  };

  py.forBlock['k230_img_draw_text'] = function (block, g) {
    const x = g.valueToCode(block, 'X', Order.NONE) || '0';
    const y = g.valueToCode(block, 'Y', Order.NONE) || '0';
    const sz = block.getFieldValue('SIZE');
    const txt = g.valueToCode(block, 'TEXT', Order.NONE) || '"Hello"';
    return `img.draw_string_advanced(int(${x}), int(${y}), ${sz}, str(${txt}), color=(255, 255, 255))\n`;
  };

  py.forBlock['k230_img_draw_rect'] = function (block, g) {
    const x = g.valueToCode(block, 'X', Order.NONE) || '10';
    const y = g.valueToCode(block, 'Y', Order.NONE) || '10';
    const w = g.valueToCode(block, 'W', Order.NONE) || '100';
    const h = g.valueToCode(block, 'H', Order.NONE) || '100';
    const thick = block.getFieldValue('THICK');
    return `img.draw_rectangle(int(${x}), int(${y}), int(${w}), int(${h}), color=(0, 255, 0), thickness=${thick})\n`;
  };

  py.forBlock['k230_vision_find_color'] = function (block, g) {
    const color = block.getFieldValue('COLOR');
    const threshMap = {
      red: '(30, 80, 25, 80, 10, 60)',
      green: '(30, 80, -70, -20, 10, 60)',
      blue: '(20, 75, -10, 40, -75, -20)'
    };
    g.definitions_['var_blob_res'] = '_blob_res = {"found": False, "cx": 0, "cy": 0, "area": 0, "count": 0}';
    return (
`_blobs = img.find_blobs([${threshMap[color]}], pixels_threshold=200, area_threshold=200, merge=True)
_blob_res["count"] = len(_blobs)
if len(_blobs) > 0:
    _max_b = max(_blobs, key=lambda b: b.pixels())
    _blob_res["found"] = True
    _blob_res["cx"] = _max_b.cx()
    _blob_res["cy"] = _max_b.cy()
    _blob_res["area"] = _max_b.pixels()
    img.draw_rectangle(_max_b.rect(), color=(0, 255, 0), thickness=2)
    img.draw_cross(_max_b.cx(), _max_b.cy(), color=(255, 0, 0))
else:
    _blob_res["found"] = False
`
    );
  };

  py.forBlock['k230_vision_color_result'] = function (block, g) {
    g.definitions_['var_blob_res'] = '_blob_res = {"found": False, "cx": 0, "cy": 0, "area": 0, "count": 0}';
    const field = block.getFieldValue('FIELD');
    return [`_blob_res["${field}"]`, Order.MEMBER];
  };

  py.forBlock['k230_vision_qrcode'] = function (block, g) {
    g.definitions_['var_code_txt'] = '_scan_text = ""';
    const kind = block.getFieldValue('KIND');
    const fn = kind === 'qr' ? 'find_qrcodes' : 'find_barcodes';
    return (
`_codes = img.${fn}()
if len(_codes) > 0:
    _scan_text = _codes[0].payload()
    img.draw_rectangle(_codes[0].rect(), thickness=2)
    img.draw_string_advanced(0, 0, 30, _scan_text, color=(255, 255, 255))
else:
    _scan_text = ""
`
    );
  };

  py.forBlock['k230_vision_code_text'] = function (block, g) {
    g.definitions_['var_code_txt'] = '_scan_text = ""';
    return ['_scan_text', Order.ATOMIC];
  };

  py.forBlock['k230_cam_cleanup'] = function () {
    return (
`try:
    sensor.stop()
    Display.deinit()
    MediaManager.deinit()
except Exception:
    pass
`
    );
  };

  // ==================== 进阶硬件与网络 ====================
  py.forBlock['k230_chip_id'] = function (block, g) {
    addImport(g, 'machine', 'import machine');
    return ['str(machine.chipid())', Order.FUNCTION_CALL];
  };

  py.forBlock['k230_socket_tcp_send'] = function (block, g) {
    addImport(g, 'usocket', 'import usocket as socket');
    g.definitions_['fn_tcp_send'] =
`def _tcp_send(ip, port, data):
    try:
        s = socket.socket()
        s.settimeout(5)
        s.connect((ip, int(port)))
        s.send(str(data).encode())
        s.close()
    except Exception as _e:
        print("TCP 发送失败:", _e)`;
    const ip = g.valueToCode(block, 'IP', Order.NONE) || '"192.168.1.100"';
    const port = g.valueToCode(block, 'PORT', Order.NONE) || '8080';
    const data = g.valueToCode(block, 'DATA', Order.NONE) || '"Hello 01Studio!"';
    return `_tcp_send(${ip}, ${port}, ${data})\n`;
  };

  py.forBlock['k230_neopixel_fill_slider'] = function (block) {
    const r = Number(block.getFieldValue('R')) || 0;
    const g = Number(block.getFieldValue('G')) || 0;
    const b = Number(block.getFieldValue('B')) || 0;
    return `if _np is not None:\n    _np.fill((${r}, ${g}, ${b}))\n    _np.write()\n`;
  };

  py.forBlock['k230_servo_angle_slider'] = function (block) {
    const ch = block.getFieldValue('CH') || '0';
    const angle = Number(block.getFieldValue('ANGLE')) || 0;
    py.definitions_['import_pwm_servo'] = 'from machine import PWM, FPIOA';
    py.definitions_['k230_servo_helper'] = [
      '_k230_servos = {}',
      '_PWM_GPIO_MAP = {0: 42, 1: 43, 2: 46, 3: 47}',
      'def _set_servo_angle(ch, angle):',
      '    angle = max(-90, min(90, angle))',
      '    if ch not in _k230_servos:',
      '        FPIOA().set_function(_PWM_GPIO_MAP.get(ch, 42), getattr(FPIOA, f"PWM{ch}"))',
      '        _k230_servos[ch] = PWM(ch, freq=50, duty_ns=0, enable=True)',
      '    _k230_servos[ch].duty_ns(int((angle + 90) / 180.0 * 2000000 + 500000))'
    ].join('\n');
    return `_set_servo_angle(${ch}, ${angle})\n`;
  };
})();
