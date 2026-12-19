# -*- coding: utf-8 -*-
# BMP280 大气压与温度传感器 (I2C) — 适配 CanMV K230
import struct, time

class BMP280:
    def __init__(self, i2c, addr=0x76):
        self.i2c = i2c
        self.addr = addr
        cal = self.i2c.readfrom_mem(self.addr, 0x88, 24)
        (self.T1, self.T2, self.T3,
         self.P1, self.P2, self.P3, self.P4, self.P5,
         self.P6, self.P7, self.P8, self.P9) = struct.unpack('<HhhHhhhhhhhh', cal)
        self.i2c.writeto_mem(self.addr, 0xF4, bytes([0x27]))
        self.i2c.writeto_mem(self.addr, 0xF5, bytes([0xA0]))
        time.sleep_ms(20)
        self._t_fine = 0

    def read(self):
        data = self.i2c.readfrom_mem(self.addr, 0xF7, 6)
        adc_p = (data[0] << 12) | (data[1] << 4) | (data[2] >> 4)
        adc_t = (data[3] << 12) | (data[4] << 4) | (data[5] >> 4)
        v1 = (adc_t / 16384.0 - self.T1 / 1024.0) * self.T2
        v2 = ((adc_t / 131072.0 - self.T1 / 8192.0) ** 2) * self.T3
        self._t_fine = v1 + v2
        temp = self._t_fine / 5120.0
        v1 = self._t_fine / 2.0 - 64000.0
        v2 = v1 * v1 * self.P6 / 32768.0
        v2 = v2 + v1 * self.P5 * 2.0
        v2 = v2 / 4.0 + self.P4 * 65536.0
        v1 = (self.P3 * v1 * v1 / 524288.0 + self.P2 * v1) / 524288.0
        v1 = (1.0 + v1 / 32768.0) * self.P1
        if v1 == 0:
            return round(temp, 2), 0.0
        p = 1048576.0 - adc_p
        p = ((p - v2 / 4096.0) * 6250.0) / v1
        v1 = self.P9 * p * p / 2147483648.0
        v2 = p * self.P8 / 32768.0
        pressure = (p + (v1 + v2 + self.P7) / 16.0) / 100.0
        return round(temp, 2), round(pressure, 2)
