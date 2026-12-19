# -*- coding: utf-8 -*-
# MPU6050 六轴加速度与陀螺仪传感器 (I2C) — 适配 CanMV K230
import struct

class MPU6050:
    def __init__(self, i2c, addr=0x68):
        self.i2c = i2c
        self.addr = addr
        self.i2c.writeto_mem(self.addr, 0x6B, bytes([0]))

    def read_accel_gyro(self):
        raw = self.i2c.readfrom_mem(self.addr, 0x3B, 14)
        ax, ay, az, temp, gx, gy, gz = struct.unpack('>hhhhhhh', raw)
        return {
            'ax': round(ax / 16384.0, 2),
            'ay': round(ay / 16384.0, 2),
            'az': round(az / 16384.0, 2),
            'temp': round(temp / 340.0 + 36.53, 1),
            'gx': round(gx / 131.0, 1),
            'gy': round(gy / 131.0, 1),
            'gz': round(gz / 131.0, 1),
        }
