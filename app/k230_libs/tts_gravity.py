# -*- coding: utf-8 -*-
# Gravity 离线中文语音合成模块 (I2C 0x40) — 适配 CanMV K230
import time

class GravityTTS:
    def __init__(self, i2c, addr=0x40):
        self.i2c = i2c
        self.addr = addr

    def speak(self, text):
        data = text.encode('utf-8')
        length = len(data) + 2
        header = bytes([0xFD, (length >> 8) & 0xFF, length & 0xFF, 0x01, 0x04])
        self.i2c.writeto(self.addr, header + data)
        time.sleep_ms(120)
