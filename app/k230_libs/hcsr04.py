# -*- coding: utf-8 -*-
# HC-SR04 超声波测距模块 MicroPython 驱动 — 适配 CanMV K230
import time
from machine import Pin, FPIOA

class HCSR04:
    def __init__(self, trig_pin, echo_pin, timeout_us=30000):
        fpioa = FPIOA()
        fpioa.set_function(trig_pin, getattr(FPIOA, 'GPIO' + str(trig_pin)))
        fpioa.set_function(echo_pin, getattr(FPIOA, 'GPIO' + str(echo_pin)))
        self.trig = Pin(trig_pin, Pin.OUT)
        self.echo = Pin(echo_pin, Pin.IN)
        self.timeout_us = timeout_us
        self.trig.value(0)

    def distance_cm(self):
        self.trig.value(0)
        time.sleep_us(2)
        self.trig.value(1)
        time.sleep_us(10)
        self.trig.value(0)
        t0 = time.ticks_us()
        while self.echo.value() == 0:
            if time.ticks_diff(time.ticks_us(), t0) > self.timeout_us:
                return -1.0
        start = time.ticks_us()
        while self.echo.value() == 1:
            if time.ticks_diff(time.ticks_us(), start) > self.timeout_us:
                return -1.0
        dur = time.ticks_diff(time.ticks_us(), start)
        return round((dur * 0.0343) / 2.0, 1)
