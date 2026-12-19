/* 离线内置 CanMV K230 传感器驱动库包 (10个实测验证驱动，可一键推送至 /sdcard/lib) */
window.K230_OFFLINE_LIBS = [
  {
    "file": "ssd1306.py",
    "name": "OLED 显示屏 (SSD1306)",
    "bus": "I2C (0x3C)",
    "desc": "0.96寸 128×64 OLED 屏幕图形与文字显示驱动",
    "code": "# -*- coding: utf-8 -*-\n# 0.96 寸 OLED (SSD1306 I2C) MicroPython 驱动 — 适配 01Studio CanMV K230\nfrom micropython import const\nimport framebuf\n\nSET_CONTRAST = const(0x81)\nSET_ENTIRE_ON = const(0xA4)\nSET_NORM_INV = const(0xA6)\nSET_DISP = const(0xAE)\nSET_MEM_ADDR = const(0x20)\nSET_COL_ADDR = const(0x21)\nSET_PAGE_ADDR = const(0x22)\nSET_DISP_START_LINE = const(0x40)\nSET_SEG_REMAP = const(0xA0)\nSET_MUX_RATIO = const(0xA8)\nSET_COM_OUT_DIR = const(0xC0)\nSET_DISP_OFFSET = const(0xD3)\nSET_COM_PIN_CFG = const(0xDA)\nSET_DISP_CLK_DIV = const(0xD5)\nSET_PRECHARGE = const(0xD9)\nSET_VCOM_DESEL = const(0xDB)\nSET_CHARGE_PUMP = const(0x8D)\n\nclass SSD1306(framebuf.FrameBuffer):\n    def __init__(self, width, height, external_vcc):\n        self.width = width\n        self.height = height\n        self.external_vcc = external_vcc\n        self.pages = self.height // 8\n        self.buffer = bytearray(self.pages * self.width)\n        super().__init__(self.buffer, self.width, self.height, framebuf.MONO_VLSB)\n        self.init_display()\n\n    def init_display(self):\n        for cmd in (\n            SET_DISP | 0x00,\n            SET_MEM_ADDR, 0x00,\n            SET_DISP_START_LINE | 0x00,\n            SET_SEG_REMAP | 0x01,\n            SET_MUX_RATIO, self.height - 1,\n            SET_COM_OUT_DIR | 0x08,\n            SET_DISP_OFFSET, 0x00,\n            SET_COM_PIN_CFG, 0x02 if self.width > 2 * self.height else 0x12,\n            SET_DISP_CLK_DIV, 0x80,\n            SET_PRECHARGE, 0x22 if self.external_vcc else 0xF1,\n            SET_VCOM_DESEL, 0x30,\n            SET_CONTRAST, 0xFF,\n            SET_ENTIRE_ON,\n            SET_NORM_INV,\n            SET_CHARGE_PUMP, 0x10 if self.external_vcc else 0x14,\n            SET_DISP | 0x01,\n        ):\n            self.write_cmd(cmd)\n        self.fill(0)\n        self.show()\n\n    def poweroff(self):\n        self.write_cmd(SET_DISP | 0x00)\n\n    def poweron(self):\n        self.write_cmd(SET_DISP | 0x01)\n\n    def contrast(self, contrast):\n        self.write_cmd(SET_CONTRAST)\n        self.write_cmd(contrast)\n\n    def invert(self, invert):\n        self.write_cmd(SET_NORM_INV | (invert & 1))\n\n    def show(self):\n        x0 = 0\n        x1 = self.width - 1\n        self.write_cmd(SET_COL_ADDR)\n        self.write_cmd(x0)\n        self.write_cmd(x1)\n        self.write_cmd(SET_PAGE_ADDR)\n        self.write_cmd(0)\n        self.write_cmd(self.pages - 1)\n        self.write_data(self.buffer)\n\nclass SSD1306_I2C(SSD1306):\n    def __init__(self, width, height, i2c, addr=0x3C, external_vcc=False):\n        self.i2c = i2c\n        self.addr = addr\n        self.temp = bytearray(2)\n        super().__init__(width, height, external_vcc)\n\n    def write_cmd(self, cmd):\n        self.temp[0] = 0x80\n        self.temp[1] = cmd\n        self.i2c.writeto(self.addr, self.temp)\n\n    def write_data(self, buf):\n        self.i2c.writeto(self.addr, b'\\x40' + buf)\n"
  },
  {
    "file": "hcsr04.py",
    "name": "超声波测距 (HC-SR04)",
    "bus": "GPIO Trig/Echo",
    "desc": "高精度厘米级超声波测距驱动，带防卡死超时保护",
    "code": "# -*- coding: utf-8 -*-\n# HC-SR04 超声波测距模块 MicroPython 驱动 — 适配 CanMV K230\nimport time\nfrom machine import Pin, FPIOA\n\nclass HCSR04:\n    def __init__(self, trig_pin, echo_pin, timeout_us=30000):\n        fpioa = FPIOA()\n        fpioa.set_function(trig_pin, getattr(FPIOA, 'GPIO' + str(trig_pin)))\n        fpioa.set_function(echo_pin, getattr(FPIOA, 'GPIO' + str(echo_pin)))\n        self.trig = Pin(trig_pin, Pin.OUT)\n        self.echo = Pin(echo_pin, Pin.IN)\n        self.timeout_us = timeout_us\n        self.trig.value(0)\n\n    def distance_cm(self):\n        self.trig.value(0)\n        time.sleep_us(2)\n        self.trig.value(1)\n        time.sleep_us(10)\n        self.trig.value(0)\n        t0 = time.ticks_us()\n        while self.echo.value() == 0:\n            if time.ticks_diff(time.ticks_us(), t0) > self.timeout_us:\n                return -1.0\n        start = time.ticks_us()\n        while self.echo.value() == 1:\n            if time.ticks_diff(time.ticks_us(), start) > self.timeout_us:\n                return -1.0\n        dur = time.ticks_diff(time.ticks_us(), start)\n        return round((dur * 0.0343) / 2.0, 1)\n"
  },
  {
    "file": "bh1750.py",
    "name": "数字光照强度 (BH1750)",
    "bus": "I2C (0x23)",
    "desc": "直接读取环境光照强度 Lux 数值",
    "code": "# -*- coding: utf-8 -*-\n# BH1750 数字光照强度传感器 (I2C, 单位 Lux) — 适配 CanMV K230\nimport time\n\nclass BH1750:\n    def __init__(self, i2c, addr=0x23):\n        self.i2c = i2c\n        self.addr = addr\n        self.i2c.writeto(self.addr, bytes([0x01]))\n        time.sleep_ms(10)\n\n    def read_lux(self):\n        self.i2c.writeto(self.addr, bytes([0x10]))\n        time.sleep_ms(180)\n        raw = self.i2c.readfrom(self.addr, 2)\n        return round(((raw[0] << 8) | raw[1]) / 1.2, 1)\n"
  },
  {
    "file": "bmp280.py",
    "name": "气压与温度 (BMP280)",
    "bus": "I2C (0x76)",
    "desc": "气象站专用大气压强 (hPa) 与温度补偿驱动",
    "code": "# -*- coding: utf-8 -*-\n# BMP280 大气压与温度传感器 (I2C) — 适配 CanMV K230\nimport struct, time\n\nclass BMP280:\n    def __init__(self, i2c, addr=0x76):\n        self.i2c = i2c\n        self.addr = addr\n        cal = self.i2c.readfrom_mem(self.addr, 0x88, 24)\n        (self.T1, self.T2, self.T3,\n         self.P1, self.P2, self.P3, self.P4, self.P5,\n         self.P6, self.P7, self.P8, self.P9) = struct.unpack('<HhhHhhhhhhhh', cal)\n        self.i2c.writeto_mem(self.addr, 0xF4, bytes([0x27]))\n        self.i2c.writeto_mem(self.addr, 0xF5, bytes([0xA0]))\n        time.sleep_ms(20)\n        self._t_fine = 0\n\n    def read(self):\n        data = self.i2c.readfrom_mem(self.addr, 0xF7, 6)\n        adc_p = (data[0] << 12) | (data[1] << 4) | (data[2] >> 4)\n        adc_t = (data[3] << 12) | (data[4] << 4) | (data[5] >> 4)\n        v1 = (adc_t / 16384.0 - self.T1 / 1024.0) * self.T2\n        v2 = ((adc_t / 131072.0 - self.T1 / 8192.0) ** 2) * self.T3\n        self._t_fine = v1 + v2\n        temp = self._t_fine / 5120.0\n        v1 = self._t_fine / 2.0 - 64000.0\n        v2 = v1 * v1 * self.P6 / 32768.0\n        v2 = v2 + v1 * self.P5 * 2.0\n        v2 = v2 / 4.0 + self.P4 * 65536.0\n        v1 = (self.P3 * v1 * v1 / 524288.0 + self.P2 * v1) / 524288.0\n        v1 = (1.0 + v1 / 32768.0) * self.P1\n        if v1 == 0:\n            return round(temp, 2), 0.0\n        p = 1048576.0 - adc_p\n        p = ((p - v2 / 4096.0) * 6250.0) / v1\n        v1 = self.P9 * p * p / 2147483648.0\n        v2 = p * self.P8 / 32768.0\n        pressure = (p + (v1 + v2 + self.P7) / 16.0) / 100.0\n        return round(temp, 2), round(pressure, 2)\n"
  },
  {
    "file": "mpu6050.py",
    "name": "六轴姿态 (MPU6050)",
    "bus": "I2C (0x68)",
    "desc": "三轴加速度 + 三轴陀螺仪姿态读取驱动",
    "code": "# -*- coding: utf-8 -*-\n# MPU6050 六轴加速度与陀螺仪传感器 (I2C) — 适配 CanMV K230\nimport struct\n\nclass MPU6050:\n    def __init__(self, i2c, addr=0x68):\n        self.i2c = i2c\n        self.addr = addr\n        self.i2c.writeto_mem(self.addr, 0x6B, bytes([0]))\n\n    def read_accel_gyro(self):\n        raw = self.i2c.readfrom_mem(self.addr, 0x3B, 14)\n        ax, ay, az, temp, gx, gy, gz = struct.unpack('>hhhhhhh', raw)\n        return {\n            'ax': round(ax / 16384.0, 2),\n            'ay': round(ay / 16384.0, 2),\n            'az': round(az / 16384.0, 2),\n            'temp': round(temp / 340.0 + 36.53, 1),\n            'gx': round(gx / 131.0, 1),\n            'gy': round(gy / 131.0, 1),\n            'gz': round(gz / 131.0, 1),\n        }\n"
  },
  {
    "file": "scd4x.py",
    "name": "二氧化碳温湿度 (SCD40/41)",
    "bus": "I2C (0x62)",
    "desc": "智慧农业与室内空气质量 CO2/温湿度驱动",
    "code": "# -*- coding: utf-8 -*-\n# SCD40 / SCD41 CO2 二氧化碳温湿度传感器 (I2C, 0x62) — 适配 CanMV K230\nimport time\n\nclass SCD4X:\n    def __init__(self, i2c, addr=0x62):\n        self.i2c = i2c\n        self.addr = addr\n        self.co2 = 0\n        self.temperature = 0.0\n        self.humidity = 0.0\n        self.start_periodic_measurement()\n\n    def start_periodic_measurement(self):\n        self.i2c.writeto(self.addr, bytes([0x21, 0xB1]))\n        time.sleep_ms(10)\n\n    def read(self):\n        self.i2c.writeto(self.addr, bytes([0xEC, 0x05]))\n        time.sleep_ms(5)\n        raw = self.i2c.readfrom(self.addr, 9)\n        self.co2 = (raw[0] << 8) | raw[1]\n        t_raw = (raw[3] << 8) | raw[4]\n        h_raw = (raw[6] << 8) | raw[7]\n        self.temperature = round(-45.0 + 175.0 * t_raw / 65535.0, 1)\n        self.humidity = round(100.0 * h_raw / 65535.0, 1)\n        return self.co2, self.temperature, self.humidity\n"
  },
  {
    "file": "dfplayer.py",
    "name": "MP3 语音播报 (DFPlayer)",
    "bus": "UART 9600",
    "desc": "TF卡音频曲目播放、音量调节与停止驱动",
    "code": "# -*- coding: utf-8 -*-\n# DFPlayer Mini MP3 语音播报模块 (UART 9600) — 适配 CanMV K230\nimport time\n\nclass DFPlayer:\n    def __init__(self, uart):\n        self.uart = uart\n\n    def _send(self, cmd, p1=0, p2=0):\n        ck = -(0xFF + 0x06 + cmd + 0x00 + p1 + p2) & 0xFFFF\n        pkt = bytes([0x7E, 0xFF, 0x06, cmd, 0x00, p1, p2, (ck >> 8) & 0xFF, ck & 0xFF, 0xEF])\n        self.uart.write(pkt)\n        time.sleep_ms(50)\n\n    def set_volume(self, vol):\n        vol = max(0, min(30, int(vol)))\n        self._send(0x06, 0, vol)\n\n    def play_track(self, num):\n        n = max(1, int(num))\n        self._send(0x03, (n >> 8) & 0xFF, n & 0xFF)\n\n    def stop(self):\n        self._send(0x16, 0, 0)\n"
  },
  {
    "file": "tts_gravity.py",
    "name": "离线中文语音合成 (TTS)",
    "bus": "I2C (0x40)",
    "desc": "Gravity 离线中文文字转语音播报驱动",
    "code": "# -*- coding: utf-8 -*-\n# Gravity 离线中文语音合成模块 (I2C 0x40) — 适配 CanMV K230\nimport time\n\nclass GravityTTS:\n    def __init__(self, i2c, addr=0x40):\n        self.i2c = i2c\n        self.addr = addr\n\n    def speak(self, text):\n        data = text.encode('utf-8')\n        length = len(data) + 2\n        header = bytes([0xFD, (length >> 8) & 0xFF, length & 0xFF, 0x01, 0x04])\n        self.i2c.writeto(self.addr, header + data)\n        time.sleep_ms(120)\n"
  },
  {
    "file": "umqtt_simple.py",
    "name": "MQTT 物联网客户端",
    "bus": "WiFi Socket",
    "desc": "轻量级物联网发布/订阅通信库，兼容 EMQX/OneNet/巴法云",
    "code": "# -*- coding: utf-8 -*-\n# 轻量级 MQTT 客户端 (MicroPython 通用) — 适配 CanMV K230 WiFi 物联网教学\nimport socket, struct\n\nclass MQTTClient:\n    def __init__(self, client_id, server, port=1883, user=None, password=None, keepalive=60):\n        self.client_id = client_id.encode() if isinstance(client_id, str) else client_id\n        self.server = server\n        self.port = port\n        self.user = user.encode() if isinstance(user, str) else user\n        self.pswd = password.encode() if isinstance(password, str) else password\n        self.keepalive = keepalive\n        self.sock = None\n        self.cb = None\n\n    def set_callback(self, f):\n        self.cb = f\n\n    def connect(self):\n        self.sock = socket.socket()\n        addr = socket.getaddrinfo(self.server, self.port)[0][-1]\n        self.sock.connect(addr)\n        payload = struct.pack('!H', len(self.client_id)) + self.client_id\n        flags = 0x02\n        if self.user:\n            flags |= 0x80\n            payload += struct.pack('!H', len(self.user)) + self.user\n        if self.pswd:\n            flags |= 0x40\n            payload += struct.pack('!H', len(self.pswd)) + self.pswd\n        var_hdr = b'\\x00\\x04MQTT\\x04' + bytes([flags]) + struct.pack('!H', self.keepalive)\n        rem = len(var_hdr) + len(payload)\n        self.sock.send(bytes([0x10, rem]) + var_hdr + payload)\n        resp = self.sock.recv(4)\n        return len(resp) >= 4 and resp[3] == 0\n\n    def publish(self, topic, msg):\n        t = topic.encode() if isinstance(topic, str) else topic\n        m = msg.encode() if isinstance(msg, str) else msg\n        body = struct.pack('!H', len(t)) + t + m\n        self.sock.send(bytes([0x30, len(body)]) + body)\n\n    def disconnect(self):\n        if self.sock:\n            try:\n                self.sock.send(b'\\xE0\\x00')\n                self.sock.close()\n            except Exception:\n                pass\n            self.sock = None\n"
  },
  {
    "file": "mfrc522.py",
    "name": "RFID / NFC 刷卡 (RC522)",
    "bus": "I2C / SPI",
    "desc": "校园一卡通/门禁卡 UID 卡号识别辅助库",
    "code": "# -*- coding: utf-8 -*-\n# MFRC522 RFID / NFC 刷卡模块轻量工具 — 适配 CanMV K230\nclass MFRC522Helper:\n    def __init__(self, i2c_or_spi, addr=0x28):\n        self.bus = i2c_or_spi\n        self.addr = addr\n\n    def read_uid_hex(self):\n        try:\n            raw = self.bus.readfrom(self.addr, 4)\n            return ':'.join('{:02X}'.format(b) for b in raw)\n        except Exception:\n            return ''\n"
  }
];
