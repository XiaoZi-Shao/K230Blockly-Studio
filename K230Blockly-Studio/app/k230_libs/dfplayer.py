# -*- coding: utf-8 -*-
# DFPlayer Mini MP3 语音播报模块 (UART 9600) — 适配 CanMV K230
import time

class DFPlayer:
    def __init__(self, uart):
        self.uart = uart

    def _send(self, cmd, p1=0, p2=0):
        ck = -(0xFF + 0x06 + cmd + 0x00 + p1 + p2) & 0xFFFF
        pkt = bytes([0x7E, 0xFF, 0x06, cmd, 0x00, p1, p2, (ck >> 8) & 0xFF, ck & 0xFF, 0xEF])
        self.uart.write(pkt)
        time.sleep_ms(50)

    def set_volume(self, vol):
        vol = max(0, min(30, int(vol)))
        self._send(0x06, 0, vol)

    def play_track(self, num):
        n = max(1, int(num))
        self._send(0x03, (n >> 8) & 0xFF, n & 0xFF)

    def stop(self):
        self._send(0x16, 0, 0)
