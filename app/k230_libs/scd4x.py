# -*- coding: utf-8 -*-
# SCD40 / SCD41 CO2 二氧化碳温湿度传感器 (I2C, 0x62) — 适配 CanMV K230
import time

class SCD4X:
    def __init__(self, i2c, addr=0x62):
        self.i2c = i2c
        self.addr = addr
        self.co2 = 0
        self.temperature = 0.0
        self.humidity = 0.0
        self.start_periodic_measurement()

    def start_periodic_measurement(self):
        self.i2c.writeto(self.addr, bytes([0x21, 0xB1]))
        time.sleep_ms(10)

    def read(self):
        self.i2c.writeto(self.addr, bytes([0xEC, 0x05]))
        time.sleep_ms(5)
        raw = self.i2c.readfrom(self.addr, 9)
        self.co2 = (raw[0] << 8) | raw[1]
        t_raw = (raw[3] << 8) | raw[4]
        h_raw = (raw[6] << 8) | raw[7]
        self.temperature = round(-45.0 + 175.0 * t_raw / 65535.0, 1)
        self.humidity = round(100.0 * h_raw / 65535.0, 1)
        return self.co2, self.temperature, self.humidity
