# -*- coding: utf-8 -*-
# 轻量级 MQTT 客户端 (MicroPython 通用) — 适配 CanMV K230 WiFi 物联网教学
import socket, struct

class MQTTClient:
    def __init__(self, client_id, server, port=1883, user=None, password=None, keepalive=60):
        self.client_id = client_id.encode() if isinstance(client_id, str) else client_id
        self.server = server
        self.port = port
        self.user = user.encode() if isinstance(user, str) else user
        self.pswd = password.encode() if isinstance(password, str) else password
        self.keepalive = keepalive
        self.sock = None
        self.cb = None

    def set_callback(self, f):
        self.cb = f

    def connect(self):
        self.sock = socket.socket()
        addr = socket.getaddrinfo(self.server, self.port)[0][-1]
        self.sock.connect(addr)
        payload = struct.pack('!H', len(self.client_id)) + self.client_id
        flags = 0x02
        if self.user:
            flags |= 0x80
            payload += struct.pack('!H', len(self.user)) + self.user
        if self.pswd:
            flags |= 0x40
            payload += struct.pack('!H', len(self.pswd)) + self.pswd
        var_hdr = b'\x00\x04MQTT\x04' + bytes([flags]) + struct.pack('!H', self.keepalive)
        rem = len(var_hdr) + len(payload)
        self.sock.send(bytes([0x10, rem]) + var_hdr + payload)
        resp = self.sock.recv(4)
        return len(resp) >= 4 and resp[3] == 0

    def publish(self, topic, msg):
        t = topic.encode() if isinstance(topic, str) else topic
        m = msg.encode() if isinstance(msg, str) else msg
        body = struct.pack('!H', len(t)) + t + m
        self.sock.send(bytes([0x30, len(body)]) + body)

    def disconnect(self):
        if self.sock:
            try:
                self.sock.send(b'\xE0\x00')
                self.sock.close()
            except Exception:
                pass
            self.sock = None
