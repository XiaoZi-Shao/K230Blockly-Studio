# -*- coding: utf-8 -*-
# MFRC522 RFID / NFC 刷卡模块轻量工具 — 适配 CanMV K230
class MFRC522Helper:
    def __init__(self, i2c_or_spi, addr=0x28):
        self.bus = i2c_or_spi
        self.addr = addr

    def read_uid_hex(self):
        try:
            raw = self.bus.readfrom(self.addr, 4)
            return ':'.join('{:02X}'.format(b) for b in raw)
        except Exception:
            return ''
