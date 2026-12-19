/**
 * 01Studio CanMV K230 MicroPython 代码生成器
 * 自动按需注入 import 与底层辅助函数，生成干净、可直接在 K230 上运行的 MicroPython 代码
 */
(function () {
  'use strict';

  const py = python.pythonGenerator;
  py.INDENT = '    ';
  const Order = python.Order;

  function addImport(g, key, stmt) {
    g.definitions_['imp_' + key] = stmt;
  }

  function ensureFpioa(g) {
    addImport(g, 'machine_fpioa', 'from machine import FPIOA');
    g.definitions_['init_fpioa'] = 'fpioa = FPIOA()';
  }

  function ensureRtc(g) {
    addImport(g, 'machine_rtc', 'from machine import RTC');
    g.definitions_['init_rtc'] = 'rtc = RTC()';
    g.definitions_['fn_get_time_str'] =
`def get_time_str():
    t = rtc.datetime()
    return "{:04d}-{:02d}-{:02d} {:02d}:{:02d}:{:02d}".format(t[0], t[1], t[2], t[4], t[5], t[6])`;
  }

  function ensureFileExists(g) {
    addImport(g, 'os', 'import os');
    g.definitions_['fn_file_exists'] =
`def file_exists(path):
    try:
        os.stat(path)
        return True
    except OSError:
        return False`;
  }

  function ensureWifiLed(g) {
    addImport(g, 'machine_pin', 'from machine import Pin');
    g.definitions_['init_wifi_led'] = 'WIFI_LED = Pin(52, Pin.OUT)';
  }

  function ensureWifiBase(g) {
    addImport(g, 'network', 'import network');
    addImport(g, 'time', 'import time');
    ensureWifiLed(g);
    if (!g.definitions_['cfg_wifi']) {
      g.definitions_['cfg_wifi'] = 'WIFI_SSID = "202教室"\nWIFI_PASSWORD = "kp8888888"';
    }
    g.definitions_['init_wlan'] = 'wlan = network.WLAN(network.STA_IF)\nif not wlan.active():\n    wlan.active(True)';
  }

  function ensureCloudBase(g) {
    if (!g.definitions_['cfg_cloud']) {
      g.definitions_['cfg_cloud'] =
`SERVER_IP = "ai-edu-platform.codemao.cn"
SERVER_PORT = 80
DEVICE_ID = "kp05"
GROUP_ID = "C266G05"
GROUP_NAME = "TestGroup2"`;
    }
  }

  function ensureHttp(g) {
    addImport(g, 'usocket', 'import usocket as socket');
    addImport(g, 'ujson', 'import ujson');
    ensureCloudBase(g);
    g.definitions_['fn_http_request'] =
`def http_request(method, path, payload=None):
    """原生 Socket HTTP 请求，避开 urequests 依赖"""
    try:
        addr = socket.getaddrinfo(SERVER_IP, SERVER_PORT)[0][-1]
        s = socket.socket()
        s.settimeout(5)
        s.connect(addr)
        if method == "POST":
            body = ujson.dumps(payload)
            req = (
                "POST %s HTTP/1.1\\r\\n"
                "Host: %s\\r\\n"
                "Content-Type: application/json\\r\\n"
                "Content-Length: %d\\r\\n"
                "Connection: close\\r\\n\\r\\n%s"
            ) % (path, SERVER_IP, len(body), body)
        else:
            req = (
                "GET %s HTTP/1.1\\r\\n"
                "Host: %s\\r\\n"
                "Connection: close\\r\\n\\r\\n"
            ) % (path, SERVER_IP)
        s.send(req.encode())
        raw = b""
        while True:
            try:
                d = s.recv(512)
            except Exception:
                break
            if not d:
                break
            raw += d
            if len(raw) > 8192:
                break
        s.close()
        text = raw.decode()
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1 and end > start:
            return ujson.loads(text[start:end + 1])
        return None
    except Exception as e:
        print("网络异常:", e)
        return None`;
  }

  function ensureAdcSoilLight(g) {
    addImport(g, 'machine_adc', 'from machine import ADC');
    g.definitions_['init_soil_adc'] = 'soil_adc = ADC(1)';
    g.definitions_['init_light_adc'] = 'light_adc = ADC(0)';
    g.definitions_['fn_soil_hum'] =
`def get_internal_humidity():
    v = (soil_adc.read_uv() / 1000000) * 2
    hum = (1 - (v / 3.3)) * 100
    return max(0, min(100, round(hum, 2)))`;
  }

  function ensureI2c(g, freq) {
    addImport(g, 'machine_i2c', 'from machine import I2C');
    addImport(g, 'machine_pin', 'from machine import Pin');
    const f = freq || 50000;
    g.definitions_['init_i2c'] =
`try:
    i2c = I2C(2, scl=Pin(11), sda=Pin(12), freq=${f})
except Exception:
    i2c = I2C(2, freq=${f})`;
  }

  function ensureScdVars(g) {
    g.definitions_['var_scd'] = '_scd_co2, _scd_temp, _scd_hum = 0, 0.0, 0.0';
  }

  function ensureMotor6612(g, pumpPwr, fanPwr) {
    addImport(g, 'machine_pin', 'from machine import Pin');
    addImport(g, 'machine_pwm', 'from machine import PWM');
    addImport(g, 'time', 'import time');
    ensureFpioa(g);
    const pPwr = pumpPwr !== undefined ? pumpPwr : 80;
    const fPwr = fanPwr !== undefined ? fanPwr : 100;
    if (!g.definitions_['cfg_motor']) {
      g.definitions_['cfg_motor'] = `PUMP_POWER = ${pPwr}\nFAN_POWER = ${fPwr}`;
    }
    g.definitions_['init_motor6612'] =
`fpioa.set_function(2, FPIOA.GPIO2)   # Pin 7 -> AIN1 (水泵)
fpioa.set_function(42, FPIOA.PWM0)  # Pin 13 -> PWMA (水泵)
pump_switch = Pin(2, Pin.OUT)
pump_pwm = PWM(42, freq=1000, duty=0)

fpioa.set_function(5, FPIOA.GPIO5)   # Pin 11 -> BIN1 (风扇)
fpioa.set_function(43, FPIOA.PWM1)  # Pin 15 -> PWMB (风扇)
fan_switch = Pin(5, Pin.OUT)
fan_pwm = PWM(43, freq=1000, duty=0)

auto_off = {}`;
    g.definitions_['fn_motor_helpers'] =
`def water_plant(sec):
    if sec <= 0:
        return
    print("[策略执行] 自动浇水 %s 秒" % sec)
    pump_switch.value(1)
    pump_pwm.duty(PUMP_POWER)
    time.sleep(sec)
    pump_switch.value(0)
    pump_pwm.duty(0)
    if "pump1" in auto_off:
        del auto_off["pump1"]

def _parse_duty(action, default_on):
    a = str(action).strip()
    if a.isdigit():
        d = max(0, min(100, int(a)))
        return (d > 0, d)
    if a == "on":
        return (True, default_on)
    return (False, 0)

def hardware_control(target, action, duration_sec=0):
    if target == "fan1":
        on, duty = _parse_duty(action, FAN_POWER)
        if on:
            fan_switch.value(1)
            fan_pwm.duty(duty)
            print("风扇已开启, duty=%d%%" % duty)
        else:
            fan_switch.value(0)
            fan_pwm.duty(0)
            print("风扇已关闭")
    elif target == "pump1":
        on, duty = _parse_duty(action, PUMP_POWER)
        if on:
            pump_switch.value(1)
            pump_pwm.duty(duty)
            print("水泵已开启, duty=%d%%" % duty)
        else:
            pump_switch.value(0)
            pump_pwm.duty(0)
            print("水泵已关闭")
    else:
        print("未知执行器:", target)
        return
    try:
        d = int(duration_sec or 0)
    except Exception:
        d = 0
    if target == "pump1" and on:
        d = 8 if (d <= 0 or d > 8) else d
    if on and d > 0:
        auto_off[target] = time.time() + d
        print("%s 将在 %d 秒后自动关闭" % (target, d))
    elif target in auto_off:
        del auto_off[target]

def process_auto_off():
    now = time.time()
    for target in list(auto_off.keys()):
        if now >= auto_off[target]:
            print("%s 运行时间到，自动关闭" % target)
            hardware_control(target, "off")`;
  }

  function ensureBufferResend(g) {
    ensureFileExists(g);
    ensureHttp(g);
    g.definitions_['cfg_paths'] =
`SAVE_PATH = "/sdcard/data.csv"
BUFFER_PATH = "/sdcard/buffer.jsonl"
TIME_RECORD_PATH = "/sdcard/last_time.txt"`;
    g.definitions_['fn_resend_buffer'] =
`def resend_buffer_data():
    if not file_exists(BUFFER_PATH):
        return
    print("正在补传离线记录...")
    try:
        with open(BUFFER_PATH, "r") as f:
            lines = f.readlines()
        remaining = []
        for line in lines:
            if not line.strip():
                continue
            data = ujson.loads(line)
            if http_request("POST", "/sensor_csv_data/upload", data):
                print("补传成功一条")
            else:
                remaining.append(line)
        if remaining:
            with open(BUFFER_PATH, "w") as f:
                for r in remaining:
                    f.write(r)
        else:
            os.remove(BUFFER_PATH)
            print("所有离线记录补传完毕")
    except Exception as e:
        print("补传异常:", e)`;
  }

  function ensureStrategy(g) {
    ensureRtc(g);
    ensureAdcSoilLight(g);
    ensureMotor6612(g);
    if (!g.definitions_['cfg_strategy']) {
      g.definitions_['cfg_strategy'] =
`MONITOR_HOUR = 8
CHECK_AFTER_MIN = 10
TARGET_STOP_HUM = 51`;
    }
    if (!g.definitions_['cfg_strategy_levels']) {
      g.definitions_['cfg_strategy_levels'] =
`LEVEL_OK = 55
WATER_SEC_MID = 1
WATER_SEC_LOW = 3
WATER_SEC_CRITICAL = 5`;
    }
    g.definitions_['cls_strategy'] =
`class StrategyManager:
    def __init__(self):
        self.last_water_day = -1
        self.is_waiting_recheck = False
        self.next_recheck_time = 0

    def check_logic(self):
        dt = rtc.datetime()
        day, hour = dt[2], dt[4]
        hum_pct = get_internal_humidity()
        if hour == MONITOR_HOUR and self.last_water_day != day and not self.is_waiting_recheck:
            sec = 0
            if hum_pct > LEVEL_OK:
                self.last_water_day = day
            elif hum_pct >= 40:
                sec = WATER_SEC_MID
            elif hum_pct >= 25:
                sec = WATER_SEC_LOW
            else:
                sec = WATER_SEC_CRITICAL
            if sec > 0:
                water_plant(sec)
                self.is_waiting_recheck = True
                self.next_recheck_time = time.time() + (CHECK_AFTER_MIN * 60)
                print("开始渗透观察，%d 分钟后复检" % CHECK_AFTER_MIN)
        if self.is_waiting_recheck and time.time() >= self.next_recheck_time:
            if hum_pct >= TARGET_STOP_HUM:
                print("复检达标(%.1f%%)，今日监测结束" % hum_pct)
                self.is_waiting_recheck = False
                self.last_water_day = day
            else:
                print("复检未达标(%.1f%%)，继续等待渗透..." % hum_pct)
                self.next_recheck_time = time.time() + (CHECK_AFTER_MIN * 60)

strategy = StrategyManager()`;
  }

  // ==================== 1. 系统与程序结构 ====================
  py.forBlock['k230_program_start'] = function (block, g) {
    addImport(g, 'time', 'import time');
    const setup = g.statementToCode(block, 'SETUP') || (g.INDENT + 'pass\n');
    const loop = g.statementToCode(block, 'LOOP') || (g.INDENT + 'time.sleep(0.1)\n');
    const cleanup = g.statementToCode(block, 'CLEANUP');
    const cleanupBody = cleanup ? g.prefixLines(cleanup, g.INDENT) : (g.INDENT + g.INDENT + 'print("程序已停止")\n');
    const loopIndented = g.prefixLines(loop, g.INDENT);
    return (
`def main():
${setup}
    while True:
${loopIndented}
if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
${cleanupBody}`
    );
  };

  py.forBlock['k230_print'] = function (block, g) {
    const text = g.valueToCode(block, 'TEXT', Order.NONE) || '""';
    return `print(${text})\n`;
  };

  py.forBlock['k230_sleep'] = function (block, g) {
    addImport(g, 'time', 'import time');
    const dur = g.valueToCode(block, 'DURATION', Order.NONE) || '1';
    const unit = block.getFieldValue('UNIT');
    return unit === 'ms' ? `time.sleep_ms(int(${dur}))\n` : `time.sleep(${dur})\n`;
  };

  py.forBlock['k230_time_now'] = function (block, g) {
    addImport(g, 'time', 'import time');
    return ['time.time()', Order.FUNCTION_CALL];
  };

  py.forBlock['k230_interval_task'] = function (block, g) {
    addImport(g, 'time', 'import time');
    const rawName = (block.getFieldValue('TASK_NAME') || 'task').replace(/[^a-zA-Z0-9_]/g, '_');
    const interval = g.valueToCode(block, 'INTERVAL', Order.NONE) || '10';
    const body = g.statementToCode(block, 'DO') || (g.INDENT + 'pass\n');
    g.definitions_['init_timers'] = '_timers = {}';
    return (
`if time.time() - _timers.get("${rawName}", 0) >= ${interval}:
${body}${g.INDENT}_timers["${rawName}"] = time.time()
`
    );
  };

  py.forBlock['k230_try_except'] = function (block, g) {
    const t = g.statementToCode(block, 'TRY') || '    pass\n';
    const e = g.statementToCode(block, 'EXCEPT') || '    pass\n';
    return `try:\n${t}except Exception as _e:\n${e}`;
  };

  py.forBlock['k230_raw_code'] = function (block) {
    const code = block.getFieldValue('CODE') || 'pass';
    return code + '\n';
  };

  // ==================== 2. K230 硬件引脚 ====================
  py.forBlock['k230_fpioa_set'] = function (block, g) {
    ensureFpioa(g);
    const pin = block.getFieldValue('PIN');
    const func = block.getFieldValue('FUNC');
    const fName = func === 'GPIO_AUTO' ? `FPIOA.GPIO${pin}` : `FPIOA.${func}`;
    return `fpioa.set_function(${pin}, ${fName})\n`;
  };

  py.forBlock['k230_led_set'] = function (block, g) {
    ensureFpioa(g);
    ensureWifiLed(g);
    g.definitions_['fpioa_led52'] = 'fpioa.set_function(52, FPIOA.GPIO52)';
    const state = block.getFieldValue('STATE');
    return `WIFI_LED.value(${state})\n`;
  };

  py.forBlock['k230_pin_write'] = function (block, g) {
    ensureFpioa(g);
    addImport(g, 'machine_pin', 'from machine import Pin');
    const pin = block.getFieldValue('PIN');
    const val = block.getFieldValue('VAL');
    g.definitions_[`pin_out_${pin}`] = `fpioa.set_function(${pin}, FPIOA.GPIO${pin})\n_pin_${pin} = Pin(${pin}, Pin.OUT)`;
    return `_pin_${pin}.value(${val})\n`;
  };

  py.forBlock['k230_pin_read'] = function (block, g) {
    ensureFpioa(g);
    addImport(g, 'machine_pin', 'from machine import Pin');
    const pin = block.getFieldValue('PIN');
    const pull = block.getFieldValue('PULL');
    g.definitions_[`pin_in_${pin}`] = `fpioa.set_function(${pin}, FPIOA.GPIO${pin})\n_pin_in_${pin} = Pin(${pin}, Pin.IN, ${pull})`;
    return [`_pin_in_${pin}.value()`, Order.FUNCTION_CALL];
  };

  py.forBlock['k230_pwm_set'] = function (block, g) {
    ensureFpioa(g);
    addImport(g, 'machine_pwm', 'from machine import PWM');
    const pin = block.getFieldValue('PIN');
    const freq = g.valueToCode(block, 'FREQ', Order.NONE) || '1000';
    const duty = g.valueToCode(block, 'DUTY', Order.NONE) || '50';
    const chMap = { '42': 'PWM0', '43': 'PWM1', '46': 'PWM2', '47': 'PWM3' };
    g.definitions_[`pwm_${pin}`] = `fpioa.set_function(${pin}, FPIOA.${chMap[pin]})\n_pwm_${pin} = PWM(${pin}, freq=${freq}, duty=0)`;
    return `_pwm_${pin}.freq(int(${freq}))\n_pwm_${pin}.duty(max(0, min(100, int(${duty}))))\n`;
  };

  py.forBlock['k230_pwm_deinit'] = function (block, g) {
    const pin = block.getFieldValue('PIN');
    return `_pwm_${pin}.deinit()\n`;
  };

  py.forBlock['k230_adc_read_v'] = function (block, g) {
    addImport(g, 'machine_adc', 'from machine import ADC');
    const ch = block.getFieldValue('CH');
    const mult = block.getFieldValue('MULT');
    g.definitions_[`adc_${ch}`] = `_adc_${ch} = ADC(${ch})`;
    return [`round((_adc_${ch}.read_uv() / 1000000) * ${mult}, 2)`, Order.FUNCTION_CALL];
  };

  py.forBlock['k230_i2c_init'] = function (block, g) {
    const freq = block.getFieldValue('FREQ');
    ensureI2c(g, freq);
    return `# I2C2 总线已在初始化区配置 (freq=${freq}Hz)\n`;
  };

  py.forBlock['k230_uart_init'] = function (block, g) {
    ensureFpioa(g);
    addImport(g, 'machine_uart', 'from machine import UART');
    const port = block.getFieldValue('PORT');
    const baud = block.getFieldValue('BAUD');
    if (port === '1') {
      g.definitions_['uart_1'] =
`fpioa.set_function(3, FPIOA.UART1_TXD)
fpioa.set_function(4, FPIOA.UART1_RXD)
uart1 = UART(UART.UART1, ${baud})`;
    } else {
      g.definitions_['uart_2'] =
`fpioa.set_function(11, FPIOA.UART2_TXD)
fpioa.set_function(12, FPIOA.UART2_RXD)
uart2 = UART(UART.UART2, ${baud})`;
    }
    return `# UART${port} 已初始化 (${baud}bps)\n`;
  };

  py.forBlock['k230_uart_write'] = function (block, g) {
    const port = block.getFieldValue('PORT');
    const data = g.valueToCode(block, 'DATA', Order.NONE) || '""';
    return `uart${port}.write(str(${data}))\n`;
  };

  py.forBlock['k230_uart_read'] = function (block) {
    const port = block.getFieldValue('PORT');
    const len = block.getFieldValue('LEN');
    return [`uart${port}.read(${len})`, Order.FUNCTION_CALL];
  };

  // ==================== 3. 传感器模块 ====================
  py.forBlock['k230_scd4x_init'] = function (block, g) {
    const addrHex = (block.getFieldValue('ADDR') || '62').replace(/^0x/i, '').trim() || '62';
    const freq = Number(block.getFieldValue('FREQ') || 50000);
    ensureI2c(g, freq);
    addImport(g, 'time', 'import time');
    ensureScdVars(g);
    return `try:
    i2c.writeto(0x${addrHex}, bytes([0x3F, 0x86]))
    time.sleep(0.5)
except Exception:
    pass
`;
  };

  py.forBlock['k230_scd4x_measure'] = function (block, g) {
    ensureI2c(g, 50000);
    addImport(g, 'time', 'import time');
    ensureScdVars(g);
    g.definitions_['fn_scd4x_measure'] =
`def scd4x_read_all():
    global _scd_co2, _scd_temp, _scd_hum
    _scd_co2, _scd_temp, _scd_hum = 0, 0.0, 0.0
    try:
        i2c.writeto(0x62, b'\\x21\\x9d')
        time.sleep(5)
        raw = i2c.readfrom(0x62, 9)
        _scd_co2 = (raw[0] << 8) | raw[1]
        _scd_temp = round(-45 + 175 * ((raw[3] << 8) | raw[4]) / 65536, 2)
        _scd_hum = round(100 * ((raw[6] << 8) | raw[7]) / 65536, 2)
    except Exception:
        pass`;
    return `scd4x_read_all()\n`;
  };

  py.forBlock['k230_scd4x_value'] = function (block, g) {
    ensureScdVars(g);
    const m = block.getFieldValue('METRIC');
    return [`_scd_${m}`, Order.ATOMIC];
  };

  py.forBlock['k230_soil_humidity_pct'] = function (block, g) {
    const ch = block.getFieldValue('CH') || '1';
    ensureAdcSoilLight(g);
    if (String(ch) === '1') return ['get_internal_humidity()', Order.FUNCTION_CALL];
    return [`round(max(0, min(100, (3.2 - (ADC(${ch}).read_uv() / 1000000) * 2) / (3.2 - 1.2) * 100)), 1)`, Order.FUNCTION_CALL];
  };

  py.forBlock['k230_soil_voltage'] = function (block, g) {
    const ch = block.getFieldValue('CH') || '1';
    ensureAdcSoilLight(g);
    if (String(ch) === '1') return ['round((soil_adc.read_uv() / 1000000) * 2, 2)', Order.FUNCTION_CALL];
    return [`round((ADC(${ch}).read_uv() / 1000000) * 2, 2)`, Order.FUNCTION_CALL];
  };

  py.forBlock['k230_light_voltage'] = function (block, g) {
    const ch = block.getFieldValue('CH') || '0';
    ensureAdcSoilLight(g);
    if (String(ch) === '0') return ['round((light_adc.read_uv() / 1000000) * 2, 2)', Order.FUNCTION_CALL];
    return [`round((ADC(${ch}).read_uv() / 1000000) * 2, 2)`, Order.FUNCTION_CALL];
  };

  // ==================== 4. 执行器与 TB6612 电机驱动 ====================
  py.forBlock['k230_motor6612_init'] = function (block, g) {
    const p = block.getFieldValue('PUMP_PWR');
    const f = block.getFieldValue('FAN_PWR');
    g.definitions_['cfg_motor'] = `PUMP_POWER = ${p}\nFAN_POWER = ${f}`;
    ensureMotor6612(g, p, f);
    return `# TB6612 双路电机已配置 (水泵=${p}%, 风扇=${f}%)\n`;
  };

  py.forBlock['k230_pump_control'] = function (block, g) {
    ensureMotor6612(g);
    const state = block.getFieldValue('STATE');
    const duty = g.valueToCode(block, 'DUTY', Order.NONE) || 'PUMP_POWER';
    const dur = g.valueToCode(block, 'DUR', Order.NONE) || '0';
    const act = state === 'on' ? `str(int(${duty}))` : '"off"';
    return `hardware_control("pump1", ${act}, ${dur})\n`;
  };

  py.forBlock['k230_pump_water_sec'] = function (block, g) {
    ensureMotor6612(g);
    const sec = g.valueToCode(block, 'SEC', Order.NONE) || '3';
    return `water_plant(${sec})\n`;
  };

  py.forBlock['k230_fan_control'] = function (block, g) {
    ensureMotor6612(g);
    const state = block.getFieldValue('STATE');
    const duty = g.valueToCode(block, 'DUTY', Order.NONE) || 'FAN_POWER';
    const dur = g.valueToCode(block, 'DUR', Order.NONE) || '0';
    const act = state === 'on' ? `str(int(${duty}))` : '"off"';
    return `hardware_control("fan1", ${act}, ${dur})\n`;
  };

  py.forBlock['k230_hardware_control'] = function (block, g) {
    ensureMotor6612(g);
    const target = g.valueToCode(block, 'TARGET', Order.NONE) || '"pump1"';
    const action = g.valueToCode(block, 'ACTION', Order.NONE) || '"on"';
    const dur = g.valueToCode(block, 'DUR', Order.NONE) || '0';
    return `hardware_control(${target}, ${action}, ${dur})\n`;
  };

  py.forBlock['k230_process_auto_off'] = function (block, g) {
    ensureMotor6612(g);
    return `process_auto_off()\n`;
  };

  py.forBlock['k230_motor_cleanup'] = function (block, g) {
    ensureMotor6612(g);
    return `pump_pwm.deinit()\nfan_pwm.deinit()\n`;
  };

  // ==================== 5. WiFi 与网络 ====================
  py.forBlock['k230_wifi_config'] = function (block, g) {
    const ssid = JSON.stringify(block.getFieldValue('SSID'));
    const pwd = JSON.stringify(block.getFieldValue('PWD'));
    g.definitions_['cfg_wifi'] = `WIFI_SSID = ${ssid}\nWIFI_PASSWORD = ${pwd}`;
    ensureWifiBase(g);
    return `# WiFi 参数已配置: ${block.getFieldValue('SSID')}\n`;
  };

  py.forBlock['k230_wifi_connect'] = function (block, g) {
    ensureWifiBase(g);
    const timeout = block.getFieldValue('TIMEOUT');
    g.definitions_['fn_connect_wifi'] =
`def connect_wifi(timeout_sec=${timeout}):
    if not wlan.active():
        wlan.active(True)
    if not wlan.isconnected():
        print("正在连接 WiFi...")
        wlan.connect(WIFI_SSID, WIFI_PASSWORD)
        st = time.time()
        while not wlan.isconnected():
            if time.time() - st > timeout_sec:
                break
            time.sleep(1)
    if wlan.isconnected():
        WIFI_LED.value(1)
        print("WiFi 已连接! IP:", wlan.ifconfig()[0])
        return True
    WIFI_LED.value(0)
    print("WiFi 连接超时")
    return False`;
    return `connect_wifi(${timeout})\n`;
  };

  py.forBlock['k230_wifi_isconnected'] = function (block, g) {
    ensureWifiBase(g);
    return ['wlan.isconnected()', Order.FUNCTION_CALL];
  };

  py.forBlock['k230_wifi_ip'] = function (block, g) {
    ensureWifiBase(g);
    return ['wlan.ifconfig()[0]', Order.MEMBER];
  };

  py.forBlock['k230_wifi_reconnect_check'] = function (block, g) {
    ensureWifiBase(g);
    const sec = block.getFieldValue('SEC');
    return (
`if not wlan.isconnected():
    WIFI_LED.value(0)
    if int(time.time()) % ${sec} == 0:
        wlan.connect(WIFI_SSID, WIFI_PASSWORD)
else:
    WIFI_LED.value(1)
`
    );
  };

  py.forBlock['k230_ntp_sync'] = function (block, g) {
    addImport(g, 'usocket', 'import usocket as socket');
    addImport(g, 'time', 'import time');
    ensureRtc(g);
    const host = JSON.stringify(block.getFieldValue('HOST'));
    const tz = block.getFieldValue('TZ');
    g.definitions_['fn_sync_ntp'] =
`def sync_time_ntp(host=${host}, tz_offset=${tz}):
    try:
        addr = socket.getaddrinfo(host, 123)[0][-1]
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.settimeout(2)
        msg = bytearray(48)
        msg[0] = 0x1B
        s.sendto(msg, addr)
        msg = s.recv(48)
        s.close()
        val = int.from_bytes(msg[40:44], "big")
        tm = time.localtime(val - 2208988800 + tz_offset * 3600)
        rtc.datetime((tm[0], tm[1], tm[2], 0, tm[3], tm[4], tm[5], 0))
        print("NTP 时间同步成功:", get_time_str())
        return True
    except Exception:
        print("NTP 对时失败")
        return False`;
    return `sync_time_ntp(${host}, ${tz})\n`;
  };

  py.forBlock['k230_http_request'] = function (block, g) {
    ensureHttp(g);
    const method = block.getFieldValue('METHOD');
    const path = g.valueToCode(block, 'PATH', Order.NONE) || '"/"';
    const payload = g.valueToCode(block, 'PAYLOAD', Order.NONE) || 'None';
    return [`http_request("${method}", ${path}, ${payload})`, Order.FUNCTION_CALL];
  };

  py.forBlock['k230_mqtt_connect'] = function (block, g) {
    addImport(g, 'mqtt', 'from simple import MQTTClient');
    const server = JSON.stringify(block.getFieldValue('SERVER'));
    const port = block.getFieldValue('PORT');
    const cid = JSON.stringify(block.getFieldValue('CID'));
    return `mqtt_client = MQTTClient(${cid}, ${server}, ${port})\nmqtt_client.connect()\n`;
  };

  py.forBlock['k230_mqtt_publish'] = function (block, g) {
    const topic = g.valueToCode(block, 'TOPIC', Order.NONE) || '"/public/01Studio/1"';
    const msg = g.valueToCode(block, 'MSG', Order.NONE) || '"Hello K230"';
    return `mqtt_client.publish(${topic}, str(${msg}))\n`;
  };

  py.forBlock['k230_mqtt_subscribe'] = function (block, g) {
    const topic = g.valueToCode(block, 'TOPIC', Order.NONE) || '"/public/01Studio/2"';
    g.definitions_['fn_mqtt_cb'] =
`def _mqtt_callback(topic, msg):
    print("MQTT 收到 [{}]: {}".format(topic, msg))`;
    return `mqtt_client.set_callback(_mqtt_callback)\nmqtt_client.subscribe(${topic})\n`;
  };

  // ==================== 6. 物联网云平台 ====================
  py.forBlock['k230_cloud_config'] = function (block, g) {
    const host = JSON.stringify(block.getFieldValue('HOST'));
    const port = block.getFieldValue('PORT');
    const dev = JSON.stringify(block.getFieldValue('DEV_ID'));
    const grp = JSON.stringify(block.getFieldValue('GRP_ID'));
    const gname = JSON.stringify(block.getFieldValue('GRP_NAME'));
    g.definitions_['cfg_cloud'] =
`SERVER_IP = ${host}
SERVER_PORT = ${port}
DEVICE_ID = ${dev}
GROUP_ID = ${grp}
GROUP_NAME = ${gname}`;
    return `# 云端平台已配置: ${block.getFieldValue('HOST')}:${port} (${block.getFieldValue('DEV_ID')})\n`;
  };

  py.forBlock['k230_cloud_upload_sensor'] = function (block, g) {
    ensureWifiBase(g);
    ensureRtc(g);
    ensureScdVars(g);
    ensureAdcSoilLight(g);
    ensureBufferResend(g);
    g.definitions_['fn_upload_sensor'] =
`def upload_sensor_bundle():
    soil_v = round((soil_adc.read_uv() / 1000000) * 2, 2)
    light_v = round((light_adc.read_uv() / 1000000) * 2, 2)
    cur_time = get_time_str()
    payload = {
        "device_id": DEVICE_ID,
        "group_id": GROUP_ID,
        "group_name": GROUP_NAME,
        "timestamp": cur_time,
        "sensor_data": {
            "temperature": _scd_temp,
            "air_humidity": _scd_hum,
            "eco2": _scd_co2,
            "soil_voltage": soil_v,
            "light_voltage": light_v
        }
    }
    upload_ok = False
    if wlan.isconnected():
        if http_request("POST", "/sensor_csv_data/upload", payload):
            print("上传成功:", cur_time)
            upload_ok = True
            resend_buffer_data()
    if not upload_ok:
        try:
            with open(BUFFER_PATH, "a") as f:
                f.write(ujson.dumps(payload) + "\\n")
            print("已加入离线补传队列")
        except Exception:
            pass`;
    return `upload_sensor_bundle()\n`;
  };

  py.forBlock['k230_cloud_poll_commands'] = function (block, g) {
    ensureWifiBase(g);
    ensureHttp(g);
    ensureMotor6612(g);
    g.definitions_['fn_poll_commands'] =
`def poll_server_commands():
    if not wlan.isconnected():
        return
    print("检查云端指令...")
    res = http_request("GET", "/api/commands?device_id=" + DEVICE_ID)
    if res and "commands" in res:
        for cmd in res["commands"]:
            target = cmd.get("id")
            action = cmd.get("action")
            duration = cmd.get("duration_sec", 0)
            print("云端指令执行: [%s] -> %s (时长 %ss)" % (target, action, duration))
            hardware_control(target, action, duration)`;
    return `poll_server_commands()\n`;
  };

  // ==================== 7. 智能浇水策略 ====================
  py.forBlock['k230_strategy_config'] = function (block, g) {
    const hr = block.getFieldValue('HOUR');
    const wait = block.getFieldValue('WAIT_MIN');
    const stop = block.getFieldValue('STOP_HUM');
    g.definitions_['cfg_strategy'] =
`MONITOR_HOUR = ${hr}
CHECK_AFTER_MIN = ${wait}
TARGET_STOP_HUM = ${stop}`;
    ensureStrategy(g);
    return `# 浇水监测参数: 每天${hr}点, 渗透等待${wait}分钟, 达标线${stop}%\n`;
  };

  py.forBlock['k230_strategy_levels'] = function (block, g) {
    const ok = block.getFieldValue('LV_OK');
    const m = block.getFieldValue('SEC_MID');
    const l = block.getFieldValue('SEC_LOW');
    const c = block.getFieldValue('SEC_CRIT');
    g.definitions_['cfg_strategy_levels'] =
`LEVEL_OK = ${ok}
WATER_SEC_MID = ${m}
WATER_SEC_LOW = ${l}
WATER_SEC_CRITICAL = ${c}`;
    ensureStrategy(g);
    return `# 阶梯浇水阈值: 舒适>${ok}%, 轻${m}s / 中${l}s / 急${c}s\n`;
  };

  py.forBlock['k230_strategy_run'] = function (block, g) {
    ensureStrategy(g);
    return `strategy.check_logic()\n`;
  };

  // ==================== 8. SD 卡存储与 RTC 时钟 ====================
  py.forBlock['k230_rtc_get_str'] = function (block, g) {
    ensureRtc(g);
    return ['get_time_str()', Order.FUNCTION_CALL];
  };

  py.forBlock['k230_rtc_get_part'] = function (block, g) {
    ensureRtc(g);
    const p = block.getFieldValue('PART');
    return [`rtc.datetime()[${p}]`, Order.MEMBER];
  };

  py.forBlock['k230_rtc_recover'] = function (block, g) {
    const path = (block.getFieldValue('PATH') || '/sdcard/last_time.txt').trim() || '/sdcard/last_time.txt';
    ensureRtc(g);
    ensureFileExists(g);
    g.definitions_['cfg_paths'] =
`SAVE_PATH = "/sdcard/data.csv"
BUFFER_PATH = "/sdcard/buffer.jsonl"
TIME_RECORD_PATH = ${JSON.stringify(path)}`;
    g.definitions_['fn_recover_time'] =
`def recover_time(record_path=TIME_RECORD_PATH):
    try:
        if file_exists(record_path):
            with open(record_path, "r") as f:
                t = [int(x) for x in f.read().strip().split(",")]
                if len(t) == 6:
                    rtc.init((t[0], t[1], t[2], 0, t[3], t[4], t[5], 0))
    except Exception:
        pass`;
    return `recover_time(${JSON.stringify(path)})
`;
  };

  py.forBlock['k230_rtc_save'] = function (block, g) {
    const path = (block.getFieldValue('PATH') || '/sdcard/last_time.txt').trim() || '/sdcard/last_time.txt';
    ensureRtc(g);
    g.definitions_['cfg_paths'] =
`SAVE_PATH = "/sdcard/data.csv"
BUFFER_PATH = "/sdcard/buffer.jsonl"
TIME_RECORD_PATH = ${JSON.stringify(path)}`;
    g.definitions_['fn_save_time'] =
`def save_last_time(record_path=TIME_RECORD_PATH):
    try:
        dt = rtc.datetime()
        with open(record_path, "w") as f:
            f.write("%d,%d,%d,%d,%d,%d" % (dt[0], dt[1], dt[2], dt[4], dt[5], dt[6]))
    except Exception:
        pass`;
    return `save_last_time(${JSON.stringify(path)})
`;
  };

  py.forBlock['k230_csv_init'] = function (block, g) {
    addImport(g, 'os', 'import os');
    const path = JSON.stringify(block.getFieldValue('PATH'));
    const header = JSON.stringify(block.getFieldValue('HEADER') + '\n');
    return (
`try:
    os.stat(${path})
except Exception:
    with open(${path}, "w") as _f:
        _f.write(${header})
`
    );
  };

  py.forBlock['k230_csv_append_sensor'] = function (block, g) {
    const path = (block.getFieldValue('PATH') || '/sdcard/data.csv').trim() || '/sdcard/data.csv';
    ensureRtc(g);
    ensureScdVars(g);
    ensureAdcSoilLight(g);
    return (
`try:
    _sv = round((soil_adc.read_uv() / 1000000) * 2, 2)
    _lv = round((light_adc.read_uv() / 1000000) * 2, 2)
    with open(${JSON.stringify(path)}, "a") as _f:
        _f.write("%s,%.2f,%.2f,%d,%.2f,%.2f\\n" % (get_time_str(), scd_temp, scd_hum, scd_co2, _sv, _lv))
except Exception as _e:
    print("CSV Write Error:", _e)
`
    );
  };

  py.forBlock['k230_buffer_resend'] = function (block, g) {
    const path = (block.getFieldValue('PATH') || '/sdcard/buffer.jsonl').trim() || '/sdcard/buffer.jsonl';
    ensureBufferResend(g);
    return `BUFFER_PATH = ${JSON.stringify(path)}
resend_buffer_data()
`;
  };

  py.forBlock['k230_file_exists'] = function (block, g) {
    ensureFileExists(g);
    const p = g.valueToCode(block, 'PATH', Order.NONE) || '"/sdcard/data.csv"';
    return [`file_exists(${p})`, Order.FUNCTION_CALL];
  };

  py.forBlock['k230_adc_read_raw'] = function (block) {
    const ch = block.getFieldValue('CH') || '0';
    const fmt = block.getFieldValue('FMT') || 'raw';
    py.definitions_['import_adc'] = 'from machine import ADC';
    py.definitions_['k230_adc_raw_fn'] = [
      '_k230_adcs = {}',
      'def _read_adc_val(ch, fmt="raw"):',
      '    if ch not in _k230_adcs:',
      '        _k230_adcs[ch] = ADC(ch)',
      '    v = _k230_adcs[ch].read_u16() >> 4',
      '    return round(v / 4095.0 * 100.0, 1) if fmt == "pct" else v'
    ].join('\n');
    return [`_read_adc_val(${ch}, "${fmt}")`, python.Order.FUNCTION_CALL];
  };
})();
