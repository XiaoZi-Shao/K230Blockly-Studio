# -*- coding: utf-8 -*-
# BH1750 数字光照强度传感器 (I2C, 单位 Lux) — 适配 CanMV K230
import time

class BH1750:
    def __init__(self, i2c, addr=0x23):
        self.i2c = i2c
        self.addr = addr
        self.i2c.writeto(self.addr, bytes([0x01]))
        time.sleep_ms(10)

    def read_lux(self):
        self.i2c.writeto(self.addr, bytes([0x10]))
        time.sleep_ms(180)
        raw = self.i2c.readfrom(self.addr, 2)
        return round(((raw[0] << 8) | raw[1]) / 1.2, 1)
