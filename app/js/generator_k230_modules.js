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

  py.forBlock['k230_usb_stream_send'] = function (block, g) {
    addImport(g, 'time', 'import time');
    addImport(g, 'ubinascii', 'import ubinascii');
    const q = block.getFieldValue('QUALITY') || 45;
    const iv = block.getFieldValue('INTERVAL') || 180;
    g.definitions_['fn_k230_usb_stream'] =
`_k230_usb_last_ms = 0
def k230_usb_send_img(frame_img, quality=45, interval_ms=180):
    global _k230_usb_last_ms
    now = time.ticks_ms()
    if time.ticks_diff(now, _k230_usb_last_ms) < interval_ms:
        return
    _k230_usb_last_ms = now
    try:
        jpg = frame_img.to_jpeg(quality=quality)
        b64 = ubinascii.b2a_base64(jpg).decode().replace("\\n", "")
        print("@@K230_CAM_START@@" + b64 + "@@K230_CAM_END@@")
    except Exception:
        try:
            jpg = frame_img.compress(quality=quality)
            b64 = ubinascii.b2a_base64(jpg).decode().replace("\\n", "")
            print("@@K230_CAM_START@@" + b64 + "@@K230_CAM_END@@")
        except Exception:
            pass
`;
    return `k230_usb_send_img(img, quality=${q}, interval_ms=${iv})\n`;
  };

  py.forBlock['k230_wifi_mjpeg_server'] = function (block, g) {
    addImport(g, 'socket', 'import socket');
    addImport(g, 'network', 'import network');
    addImport(g, 'time', 'import time');
    const port = block.getFieldValue('PORT') || 8080;
    const q = block.getFieldValue('QUALITY') || 60;
    g.definitions_['fn_k230_wifi_mjpeg'] =
`def k230_start_wifi_mjpeg(port=8080, quality=60):
    sta = network.WLAN(network.STA_IF)
    ip = sta.ifconfig()[0] if sta.isconnected() else "0.0.0.0"
    url = "http://" + ip + ":" + str(port) + "/stream"
    print("WiFi 视频流服务已启动，请在软件「画面」窗口切换到 WiFi 模式并连接：")
    print(url)
    print("@@K230_WIFI_URL@@" + url + "@@")
    srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    srv.bind(("0.0.0.0", port))
    srv.listen(2)
    try:
        while True:
            conn, addr = srv.accept()
            print("客户端已接入视频流:", addr)
            try:
                conn.recv(1024)
                conn.send(b"HTTP/1.1 200 OK\\r\\nContent-Type: multipart/x-mixed-replace; boundary=frame\\r\\nCache-Control: no-cache\\r\\nConnection: close\\r\\n\\r\\n")
                while True:
                    frame = sensor.snapshot()
                    try:
                        jpg = frame.to_jpeg(quality=quality)
                    except Exception:
                        jpg = frame.compress(quality=quality)
                    hdr = b"--frame\\r\\nContent-Type: image/jpeg\\r\\nContent-Length: " + str(len(jpg)).encode() + b"\\r\\n\\r\\n"
                    conn.send(hdr)
                    conn.send(jpg)
                    conn.send(b"\\r\\n")
            except Exception:
                pass
            finally:
                try:
                    conn.close()
                except Exception:
                    pass
    finally:
        try:
            srv.close()
        except Exception:
            pass
`;
    return `k230_start_wifi_mjpeg(port=${port}, quality=${q})\n`;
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

  // ==================== 01Studio 官方 AI 视觉 (KPU) 代码生成 ====================
  py.forBlock['k230_ai_pipeline_init'] = function (block, g) {
    const disp = block.getFieldValue('DISP') || 'lcd3_5';
    const res = parseInt(block.getFieldValue('RES') || '320', 10);
    addImport(g, 'gc', 'import gc');
    addImport(g, 'media_sensor', 'from media.sensor import *');
    addImport(g, 'ai_pipeline', 'from libs.PipeLine import PipeLine');
    addImport(g, 'media_mgr', 'from media.media import *');
    addImport(g, 'ai_base', 'from libs.AIBase import AIBase');
    addImport(g, 'ai_2d', 'from libs.AI2D import Ai2d');
    addImport(g, 'ulab_np', 'import ulab.numpy as np');
    const dispMode = disp === 'hdmi' ? 'hdmi' : (disp === 'virt' ? 'virt' : 'st7701');
    const dispSize = disp === 'hdmi' ? '[1920, 1080]' : ((disp === 'lcd2_4' || disp === 'virt') ? '[640, 480]' : '[800, 480]');
    const rgbSize = disp === 'virt' ? '[640, 480]' : `[${res}, ${res}]`;
    const createLine = disp === 'virt' ? '_ai_pl.create(Sensor(width=640, height=480))' : '_ai_pl.create()';
    g.definitions_['ai_state'] = `_ai_pl = None\n_ai_app = None\n_ai_res = []\n_ai_labels = []`;
    return (
`_ai_pl = PipeLine(rgb888p_size=${rgbSize}, display_size=${dispSize}, display_mode="${dispMode}")
${createLine}
`
    );
  };

  py.forBlock['k230_ai_load_model'] = function (block, g) {
    const model = block.getFieldValue('MODEL') || 'face_det';
    const conf = (parseInt(block.getFieldValue('CONF') || '50', 10) / 100).toFixed(2);
    addImport(g, 'gc', 'import gc');
    addImport(g, 'os', 'import os');
    addImport(g, 'media_mgr', 'from media.media import *');
    addImport(g, 'ai_base', 'from libs.AIBase import AIBase');
    addImport(g, 'ai_2d', 'from libs.AI2D import Ai2d');
    addImport(g, 'nncase_rt', 'import nncase_runtime as nn');
    addImport(g, 'ulab_np', 'import ulab.numpy as np');

    const modelMap = {
      face_det: {
        path: '/sdcard/examples/kmodel/face_detection_320.kmodel',
        input: '[320, 320]',
        labels: '["人脸"]',
        post: 'face_det',
        color: '#22c55e'
      },
      falldown: {
        path: '/sdcard/examples/kmodel/yolov5n-falldown.kmodel',
        input: '[640, 640]',
        labels: '["跌倒警报", "正常"]',
        post: 'anchor_det',
        color: '#ef4444'
      },
      hand_det: {
        path: '/sdcard/examples/kmodel/hand_det.kmodel',
        input: '[512, 512]',
        labels: '["手掌"]',
        post: 'anchor_det',
        color: '#38bdf8'
      },
      licence_det: {
        path: '/sdcard/examples/kmodel/LPD_640.kmodel',
        input: '[640, 640]',
        labels: '["车牌"]',
        post: 'licence_det',
        color: '#f59e0b'
      },
      yolov8n: {
        path: '/sdcard/examples/kmodel/yolov8n_320.kmodel',
        input: '[320, 320]',
        labels: '["人","自行车","汽车","摩托车","飞机","公交车","火车","卡车","船","红绿灯","消防栓","停车牌","停车表","长凳","鸟","猫","狗","马","羊","牛","大象","熊","斑马","长颈鹿","背包","雨伞","手提包","领带","行李箱","飞盘","滑雪板","雪板","运动球","风筝","棒球棒","手套","滑板","冲浪板","网球拍","水瓶","酒杯","杯子","叉子","刀","勺子","碗","香蕉","苹果","三明治","橙子","西兰花","胡萝卜","热狗","披萨","甜甜圈","蛋糕","椅子","沙发","盆栽","床","餐桌","马桶","电视","笔记本","鼠标","遥控器","键盘","手机","微波炉","烤箱","烤面包机","水槽","冰箱","书","时钟","花瓶","剪刀","泰迪熊","吹风机","牙刷"]',
        post: 'yolov8',
        color: '#a855f7'
      },
      pose: {
        path: '/sdcard/examples/kmodel/yolov8n-pose.kmodel',
        input: '[320, 320]',
        labels: '["人体姿态"]',
        post: 'yolov8',
        color: '#06b6d4'
      },
      face_landmark: {
        path: '/sdcard/examples/kmodel/face_detection_320.kmodel',
        input: '[320, 320]',
        labels: '["人脸表情"]',
        post: 'face_det',
        color: '#ec4899'
      },
      ocr_det: {
        path: '/sdcard/examples/kmodel/ocr_det_int16.kmodel',
        input: '[640, 640]',
        labels: '["文字区域"]',
        post: 'yolov8',
        color: '#14b8a6'
      },
      face_mask: {
        path: '/sdcard/examples/kmodel/face_mask.kmodel',
        input: '[320, 320]',
        labels: '["已戴口罩", "未戴口罩"]',
        post: 'yolov8',
        color: '#22c55e'
      }
    };
    const cfg = modelMap[model] || modelMap.face_det;
    if (cfg.post === 'face_det' || cfg.post === 'licence_det') {
      addImport(g, 'aidemo', 'import aidemo');
    } else if (cfg.post === 'anchor_det') {
      addImport(g, 'aicube', 'import aicube');
    }

    g.definitions_['cls_k230_ai_runner'] =
`class _K230AIRunner(AIBase):
    def __init__(self, kmodel_path, model_input_size, labels, rgb888p_size, display_size, conf=0.5, mode="face_det", box_color="#22c55e"):
        try:
            os.stat(kmodel_path)
        except Exception:
            print("⚠️ SD卡缺少模型文件:", kmodel_path, "请放入 /sdcard/examples/kmodel/")
            raise
        super().__init__(kmodel_path, model_input_size, rgb888p_size, debug_mode=0)
        self.labels = labels
        self.conf = conf
        self.nms_thresh = 0.25
        self.mode = mode
        self.box_color = box_color
        self.model_input_size = model_input_size
        self.rgb888p_size = [ALIGN_UP(rgb888p_size[0], 16), rgb888p_size[1]]
        self.display_size = [ALIGN_UP(display_size[0], 16), display_size[1]]
        self.x_factor = float(self.rgb888p_size[0]) / self.model_input_size[0]
        self.y_factor = float(self.rgb888p_size[1]) / self.model_input_size[1]
        self.anchors = None
        if self.mode == "face_det":
            try:
                self.anchors = np.fromfile("/sdcard/examples/utils/prior_data_320.bin", dtype=np.float).reshape((4200, 4))
            except Exception as e:
                print("⚠️ 缺少 prior_data_320.bin:", e)
        elif self.mode == "anchor_det":
            self.anchors = [26, 27, 53, 52, 75, 71, 80, 99, 106, 82, 99, 134, 140, 113, 161, 172, 245, 276]
        self.ai2d = Ai2d(0)
        self.ai2d.set_ai2d_dtype(nn.ai2d_format.NCHW_FMT, nn.ai2d_format.NCHW_FMT, np.uint8, np.uint8)
        self.config_preprocess()
        print("🤖 AI 模型已就绪:", kmodel_path)

    def _pad_param(self):
        dw_t, dh_t = self.model_input_size[0], self.model_input_size[1]
        rw, rh = self.rgb888p_size[0], self.rgb888p_size[1]
        ratio = min(dw_t / rw, dh_t / rh)
        nw, nh = int(ratio * rw), int(ratio * rh)
        dw, dh = (dw_t - nw) / 2.0, (dh_t - nh) / 2.0
        return 0, int(round(dh * 2 + 0.1)), 0, int(round(dw * 2 - 0.1))

    def config_preprocess(self, input_image_size=None):
        sz = input_image_size if input_image_size else self.rgb888p_size
        if self.mode in ("face_det", "anchor_det"):
            top, bottom, left, right = self._pad_param()
            self.ai2d.pad([0, 0, 0, 0, top, bottom, left, right], 0, [104, 117, 123])
        self.ai2d.resize(nn.interp_method.tf_bilinear, nn.interp_mode.half_pixel)
        self.ai2d.build([1, 3, sz[1], sz[0]], [1, 3, self.model_input_size[1], self.model_input_size[0]])

    def _nms(self, boxes, scores, thresh):
        x1, y1, x2, y2 = boxes[:, 0], boxes[:, 1], boxes[:, 2], boxes[:, 3]
        areas = (x2 - x1 + 1) * (y2 - y1 + 1)
        order = np.argsort(scores, axis=0)[::-1]
        keep = []
        while order.size > 0:
            i = int(order[0])
            keep.append(i)
            if order.size == 1:
                break
            rem = order[1:]
            xx1 = np.maximum(x1[i], np.array([x1[int(k)] for k in rem]))
            yy1 = np.maximum(y1[i], np.array([y1[int(k)] for k in rem]))
            xx2 = np.minimum(x2[i], np.array([x2[int(k)] for k in rem]))
            yy2 = np.minimum(y2[i], np.array([y2[int(k)] for k in rem]))
            w = np.maximum(0.0, xx2 - xx1 + 1)
            h = np.maximum(0.0, yy2 - yy1 + 1)
            inter = w * h
            rem_a = np.array([areas[int(k)] for k in rem])
            ovr = inter / (areas[i] + rem_a - inter + 1e-6)
            order = np.array([int(rem[j]) for j in range(len(ovr)) if ovr[j] < thresh], dtype=np.uint8)
        return keep

    def postprocess(self, results):
        dets = []
        try:
            if self.mode == "face_det" and self.anchors is not None:
                post_ret = aidemo.face_det_post_process(self.conf, self.nms_thresh, self.model_input_size[1], self.anchors, self.rgb888p_size, results)
                if post_ret and len(post_ret) > 0:
                    for d in post_ret[0]:
                        if len(d) >= 4:
                            sc = float(d[4]) if len(d) >= 5 else 0.9
                            dets.append([float(d[0]), float(d[1]), float(d[2]), float(d[3]), sc, 0])
            elif self.mode == "yolov8":
                r0 = results[0]
                r0 = r0.reshape((r0.shape[0] * r0.shape[1], r0.shape[2])).transpose()
                b_ori = r0[:, 0:4]
                s_ori = r0[:, 4:]
                confs = np.max(s_ori, axis=-1)
                inds = np.argmax(s_ori, axis=-1)
                boxes, scores, cids = [], [], []
                for i in range(len(b_ori)):
                    if confs[i] > self.conf:
                        cx, cy, bw, bh = b_ori[i, 0], b_ori[i, 1], b_ori[i, 2], b_ori[i, 3]
                        x1 = int((cx - 0.5 * bw) * self.x_factor)
                        y1 = int((cy - 0.5 * bh) * self.y_factor)
                        x2 = int((cx + 0.5 * bw) * self.x_factor)
                        y2 = int((cy + 0.5 * bh) * self.y_factor)
                        boxes.append([x1, y1, x2, y2])
                        scores.append(float(confs[i]))
                        cids.append(int(inds[i]))
                if boxes:
                    keep = self._nms(np.array(boxes), np.array(scores), self.nms_thresh)
                    for ki in keep[:15]:
                        x1, y1, x2, y2 = boxes[ki]
                        dets.append([float(x1), float(y1), float(max(1, x2 - x1)), float(max(1, y2 - y1)), scores[ki], cids[ki]])
            elif self.mode == "anchor_det":
                raw = aicube.anchorbasedet_post_process(results[0], results[1], results[2], self.model_input_size, self.rgb888p_size, [8, 16, 32], len(self.labels), self.conf, self.nms_thresh, self.anchors, False)
                if raw:
                    for d in raw[:15]:
                        if len(d) >= 6:
                            x1, y1, x2, y2 = float(d[2]), float(d[3]), float(d[4]), float(d[5])
                            dets.append([x1, y1, max(1.0, x2 - x1), max(1.0, y2 - y1), float(d[1]), int(d[0])])
            elif self.mode == "licence_det":
                raw = aidemo.licence_det_post_process(results, self.rgb888p_size, self.model_input_size, self.conf, self.nms_thresh)
                if raw:
                    for d in raw[:10]:
                        if len(d) >= 4:
                            dets.append([float(d[0]), float(d[1]), float(d[2]), float(d[3]), 0.9, 0])
        except Exception as e:
            print("AI postprocess err:", e)
        return dets

    def draw_result(self, pl, dets):
        pl.osd_img.clear()
        rw, rh = max(1, self.rgb888p_size[0]), max(1, self.rgb888p_size[1])
        dw, dh = self.display_size[0], self.display_size[1]
        for d in dets:
            x = int(d[0] * dw // rw)
            y = int(d[1] * dh // rh)
            w = int(d[2] * dw // rw)
            h = int(d[3] * dh // rh)
            pl.osd_img.draw_rectangle(x, y, w, h, color=(255, 0, 255, 0), thickness=3)
            ci = int(d[5]) if len(d) >= 6 else 0
            lbl = self.labels[ci] if 0 <= ci < len(self.labels) else (self.labels[0] if self.labels else "AI")
            pl.osd_img.draw_string_advanced(x, max(0, y - 28), 24, str(lbl), color=(255, 255, 255, 0))`;
    g.definitions_['ai_state'] = `_ai_pl = None\n_ai_app = None\n_ai_res = []\n_ai_labels = ${cfg.labels}`;
    return (
`_ai_labels = ${cfg.labels}
_ai_app = _K230AIRunner("${cfg.path}", ${cfg.input}, _ai_labels, _ai_pl.rgb888p_size, _ai_pl.display_size, conf=${conf}, mode="${cfg.post}", box_color="${cfg.color}")
`
    );
  };

  py.forBlock['k230_ai_run_frame'] = function (block, g) {
    g.definitions_['ai_state'] = g.definitions_['ai_state'] || '_ai_pl = None\n_ai_app = None\n_ai_res = []\n_ai_labels = []';
    return (
`_ai_img = _ai_pl.get_frame()
_ai_res = _ai_app.run(_ai_img) or []
_ai_app.draw_result(_ai_pl, _ai_res)
_ai_pl.show_image()
gc.collect()
`
    );
  };

  py.forBlock['k230_ai_usb_stream'] = function (block, g) {
    addImport(g, 'time', 'import time');
    addImport(g, 'ubinascii', 'import ubinascii');
    addImport(g, 'ujson', 'import ujson');
    const q = Math.min(40, parseInt(block.getFieldValue('QUALITY') || '35', 10));
    const iv = block.getFieldValue('INTERVAL') || 220;
    g.definitions_['fn_k230_ai_usb_stream'] =
`_k230_ai_usb_last = 0
_k230_ai_log_last = 0
def k230_ai_usb_send(pl, app, dets, labels, quality=35, interval_ms=220):
    global _k230_ai_usb_last, _k230_ai_log_last
    now = time.ticks_ms()
    if time.ticks_diff(now, _k230_ai_usb_last) < interval_ms:
        return
    _k230_ai_usb_last = now
    try:
        rw = app.rgb888p_size[0] if app and hasattr(app, "rgb888p_size") else 640
        rh = app.rgb888p_size[1] if app and hasattr(app, "rgb888p_size") else 480
        col = app.box_color if app and hasattr(app, "box_color") else "#22c55e"
        boxes = []
        summary = []
        if dets:
            for d in dets[:12]:
                if len(d) >= 4:
                    ci = int(d[5]) if len(d) >= 6 else 0
                    lbl = labels[ci] if 0 <= ci < len(labels) else (labels[0] if labels else "AI")
                    sc = round(float(d[4]), 2) if len(d) >= 5 else 0.9
                    nx = round(max(0.0, min(1.0, float(d[0]) / max(1, rw))), 4)
                    ny = round(max(0.0, min(1.0, float(d[1]) / max(1, rh))), 4)
                    nw = round(max(0.01, min(1.0, float(d[2]) / max(1, rw))), 4)
                    nh = round(max(0.01, min(1.0, float(d[3]) / max(1, rh))), 4)
                    boxes.append({"norm": True, "x": nx, "y": ny, "w": nw, "h": nh, "label": str(lbl), "score": sc, "color": col})
                    summary.append(str(lbl) + " " + str(int(sc * 100)) + "%")
        frame = None
        try:
            frame = pl.sensor.snapshot(chn=0)
        except Exception:
            try:
                frame = pl.sensor.snapshot()
            except Exception:
                frame = pl.osd_img
        if frame is not None:
            if boxes:
                fw, fh = frame.width(), frame.height()
                for b in boxes:
                    try:
                        frame.draw_rectangle(int(b["x"] * fw), int(b["y"] * fh), int(b["w"] * fw), int(b["h"] * fh), color=(0, 255, 100), thickness=3)
                    except Exception:
                        pass
            try:
                jpg = frame.to_jpeg(quality=quality)
            except Exception:
                jpg = frame.compress(quality=quality)
            b64 = ubinascii.b2a_base64(jpg).decode().replace("\\n", "")
            print("@@K230_CAM_START@@" + b64 + "@@K230_CAM_END@@")
        print("@@K230_AI_BOX@@" + ujson.dumps(boxes) + "@@")
        if summary and time.ticks_diff(now, _k230_ai_log_last) >= 1000:
            _k230_ai_log_last = now
            print("✅ 实时识别到", len(summary), "个目标:", ", ".join(summary[:4]))
    except Exception as e:
        print("USB stream err:", e)
`;
    return `k230_ai_usb_send(_ai_pl, _ai_app, _ai_res, _ai_labels, quality=${q}, interval_ms=${iv})\n`;
  };

  py.forBlock['k230_ai_detected'] = function (block, g) {
    const label = (block.getFieldValue('LABEL') || '').trim();
    g.definitions_['ai_state'] = g.definitions_['ai_state'] || '_ai_pl = None\n_ai_app = None\n_ai_res = []\n_ai_labels = []';
    if (!label) {
      return ['(len(_ai_res) > 0)', Order.RELATIONAL];
    }
    return [`any("${label}" in str(x) for x in _ai_res)`, Order.FUNCTION_CALL];
  };

  py.forBlock['k230_ai_result_count'] = function (block, g) {
    g.definitions_['ai_state'] = g.definitions_['ai_state'] || '_ai_pl = None\n_ai_app = None\n_ai_res = []\n_ai_labels = []';
    return ['len(_ai_res)', Order.FUNCTION_CALL];
  };

  py.forBlock['k230_ai_cleanup'] = function (block, g) {
    addImport(g, 'gc', 'import gc');
    return (
`try:
    if _ai_app is not None:
        _ai_app.deinit()
    if _ai_pl is not None:
        _ai_pl.destroy()
    gc.collect()
except Exception:
    pass
`
    );
  };

  py.forBlock['k230_vision_find_shape'] = function (block, g) {
    const shape = block.getFieldValue('SHAPE') || 'circles';
    if (shape === 'circles') {
      return (
`for _c in img.find_circles(threshold=3500, x_margin=10, y_margin=10, r_margin=10, r_min=10, r_max=100, r_step=2):
    img.draw_circle(_c.x(), _c.y(), _c.r(), color=(255, 0, 0), thickness=2)
`
      );
    }
    if (shape === 'rects') {
      return (
`for _r in img.find_rects(threshold=10000):
    img.draw_rectangle(_r.rect(), color=(0, 255, 0), thickness=2)
`
      );
    }
    return (
`for _l in img.find_line_segments(merge_distance=10, max_theta_diff=15):
    img.draw_line(_l.line(), color=(0, 180, 255), thickness=2)
`
    );
  };

  py.forBlock['k230_audio_play_wav'] = function (block, g) {
    const path = (block.getFieldValue('PATH') || '/sdcard/examples/utils/wozai.wav').replace(/"/g, '\\"');
    const vol = parseInt(block.getFieldValue('VOL') || '85', 10);
    addImport(g, 'media_all', 'from media.media import MediaManager');
    addImport(g, 'pyaudio_all', 'from media.pyaudio import PyAudio');
    addImport(g, 'media_wave', 'import media.wave as wave');
    g.definitions_['fn_play_wav'] =
`def _k230_play_wav(filename, vol=85):
    try:
        wf = wave.open(filename, "rb")
        chunk = int(wf.get_framerate() / 25)
        p = PyAudio()
        p.initialize(chunk)
        MediaManager.init()
        stream = p.open(format=p.get_format_from_width(wf.get_sampwidth()),
                        channels=wf.get_channels(),
                        rate=wf.get_framerate(),
                        output=True,
                        frames_per_buffer=chunk)
        stream.volume(vol=int(vol))
        data = wf.read_frames(chunk)
        while data:
            stream.write(data)
            data = wf.read_frames(chunk)
        stream.stop_stream()
        stream.close()
        p.terminate()
        wf.close()
    except Exception as _e:
        print("WAV 播放失败:", _e)`;
    return `_k230_play_wav("${path}", ${vol})\n`;
  };

  py.forBlock['k230_chip_temp'] = function (block, g) {
    addImport(g, 'machine', 'import machine');
    return ['round(machine.temperature(), 1)', Order.FUNCTION_CALL];
  };

})();
