/**
 * 🎬 商业级交互式动图演示小窗口引擎 (修复 textAlign 泄漏与高分屏对齐，60fps 流畅播放)
 */
window.K230DemoAnimator = (function () {
  'use strict';

  const SCENE_DURATION = 4.0;
  const SCENES = [
    { id: 0, label: '① Type-C 插线亮灯' },
    { id: 1, label: '② 串口握手通流' },
    { id: 2, label: '③ 运行与烧录自启' },
    { id: 3, label: '④ SD卡文件读写' }
  ];

  class DemoAnimator {
    constructor(canvasEl, onSceneChange) {
      this.canvas = canvasEl;
      this.ctx = canvasEl.getContext('2d');
      this.onSceneChange = onSceneChange;
      this.running = false;
      this.elapsed = 0;
      this.lastTs = 0;
      this.lastSceneIdx = -1;
      this.rafId = null;
    }

    start(sceneIndex) {
      if (typeof sceneIndex === 'number') this.elapsed = sceneIndex * SCENE_DURATION;
      if (this.running) return;
      this.running = true;
      this.lastTs = performance.now();
      this._tick(this.lastTs);
    }

    jumpTo(sceneIndex) {
      this.elapsed = sceneIndex * SCENE_DURATION + 0.01;
      if (!this.running) this.start(sceneIndex);
    }

    stop() {
      this.running = false;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    _tick(now) {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.lastTs) / 1000);
      this.lastTs = now;
      this.elapsed = (this.elapsed + dt) % (SCENE_DURATION * SCENES.length);
      const sceneIdx = Math.floor(this.elapsed / SCENE_DURATION);
      const localT = (this.elapsed - sceneIdx * SCENE_DURATION) / SCENE_DURATION;

      if (sceneIdx !== this.lastSceneIdx) {
        this.lastSceneIdx = sceneIdx;
        if (this.onSceneChange) this.onSceneChange(sceneIdx);
      }
      this._render(sceneIdx, localT, this.elapsed);
      this.rafId = requestAnimationFrame((ts) => this._tick(ts));
    }

    _rr(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    _easeOut(x) {
      const c = Math.max(0, Math.min(1, x));
      return 1 - Math.pow(1 - c, 3);
    }

    _drawMiniBoard(ctx, bx, by, bw, bh, opts) {
      ctx.save();
      this._rr(ctx, bx, by + 4, bw, bh, 12);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
      ctx.fill();

      this._rr(ctx, bx, by, bw, bh, 12);
      const g = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
      g.addColorStop(0, '#163563');
      g.addColorStop(1, '#0a1933');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(148,163,184,0.45)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // 40-Pin 排针
      this._rr(ctx, bx + 32, by + 10, bw - 64, 18, 3);
      ctx.fillStyle = '#090e18';
      ctx.fill();
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = i < 2 ? '#f87171' : '#fbbf24';
        ctx.fillRect(bx + 40 + i * 9.3, by + 14, 3.4, 3.4);
        ctx.fillRect(bx + 40 + i * 9.3, by + 20, 3.4, 3.4);
      }

      // K230 芯片
      const cx = bx + bw * 0.46, cy = by + bh * 0.50;
      this._rr(ctx, cx - 26, cy - 22, 52, 48, 6);
      ctx.fillStyle = '#141a26';
      ctx.fill();
      ctx.strokeStyle = opts.chipGlow ? '#38bdf8' : '#475569';
      ctx.lineWidth = opts.chipGlow ? 2 : 1.1;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 12px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('K230', cx, cy - 3);
      ctx.fillStyle = '#38bdf8';
      ctx.font = '700 8px monospace';
      ctx.fillText('CanMV', cx, cy + 12);

      // SD 卡槽
      this._rr(ctx, bx + bw - 42, by + bh - 44, 34, 32, 4);
      ctx.fillStyle = opts.sdGlow ? '#38bdf8' : '#cbd5e1';
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 8.5px sans-serif';
      ctx.fillText('SD', bx + bw - 25, by + bh - 28);

      // Type-C 接口
      const tcx = bx - 5, tcy = by + bh * 0.42;
      if (opts.typecGlow > 0) {
        const r = 24 + Math.sin(opts.time * 5) * 5;
        const tg = ctx.createRadialGradient(tcx + 8, tcy + 14, 3, tcx + 8, tcy + 14, r);
        tg.addColorStop(0, `rgba(52,211,153,${0.9 * opts.typecGlow})`);
        tg.addColorStop(1, 'rgba(16,185,129,0)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(tcx + 8, tcy + 14, r, 0, Math.PI * 2);
        ctx.fill();
      }
      this._rr(ctx, tcx, tcy, 22, 28, 4);
      ctx.fillStyle = '#e2e8f0';
      ctx.fill();
      ctx.strokeStyle = opts.typecGlow > 0 ? '#34d399' : '#475569';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // PWR 红灯 & IO52 蓝灯
      ctx.beginPath();
      ctx.arc(bx + 30, by + 48, 4, 0, Math.PI * 2);
      ctx.fillStyle = opts.pwrOn ? '#ef4444' : '#475569';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(bx + 30, by + 64, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = opts.blueOn ? '#38bdf8' : '#334155';
      ctx.fill();
      ctx.restore();
    }

    _drawLaptop(ctx, x, y, active) {
      ctx.save();
      this._rr(ctx, x, y, 108, 74, 9);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      ctx.strokeStyle = active ? '#38bdf8' : '#475569';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      this._rr(ctx, x + 6, y + 6, 96, 60, 5);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ['#2563EB', '#10B981', '#F59E0B', '#F43F5E'].forEach((c, i) => {
        this._rr(ctx, x + 13, y + 14 + i * 11, 38 + (i % 2) * 20, 7, 3.5);
        ctx.fillStyle = c;
        ctx.fill();
      });
      this._rr(ctx, x - 12, y + 75, 132, 8, 4);
      ctx.fillStyle = '#cbd5e1';
      ctx.fill();
      ctx.restore();
    }

    _render(sceneIdx, t, absT) {
      const ctx = this.ctx;
      const W = 560, H = 264;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (this.canvas.width !== W * dpr || this.canvas.height !== H * dpr) {
        this.canvas.width = W * dpr;
        this.canvas.height = H * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 背景
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#0f172a');
      bg.addColorStop(1, '#172554');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const lapX = 38, lapY = 92;
      const brdX = 304, brdY = 62, brdW = 220, brdH = 146;
      const cableY = brdY + brdH * 0.42 + 14;

      if (sceneIdx === 0) {
        const slide = this._easeOut(Math.min(1, t / 0.45));
        const plugged = t >= 0.44;
        const glow = plugged ? this._easeOut((t - 0.44) / 0.25) : 0;

        this._drawLaptop(ctx, lapX, lapY, plugged);

        const plugTipX = 170 + slide * 129;
        ctx.save();
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(lapX + 108, cableY);
        ctx.lineTo(plugTipX - 24, cableY);
        ctx.stroke();
        this._rr(ctx, plugTipX - 28, cableY - 11, 28, 22, 5);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.strokeStyle = plugged ? '#34d399' : '#94a3b8';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();

        this._drawMiniBoard(ctx, brdX, brdY, brdW, brdH, {
          typecGlow: glow, pwrOn: plugged, blueOn: plugged && t > 0.62, chipGlow: false, sdGlow: false, time: absT
        });

        ctx.save();
        this._rr(ctx, 175, 16, 210, 28, 14);
        ctx.fillStyle = plugged ? 'rgba(16,185,129,0.22)' : 'rgba(148,163,184,0.16)';
        ctx.fill();
        ctx.strokeStyle = plugged ? '#34d399' : '#64748b';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = plugged ? '#6ee7b7' : '#cbd5e1';
        ctx.font = '700 12px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(plugged ? 'Type-C 已插入并点亮指示灯' : '将 Type-C 数据线接入主板...', 280, 30);
        ctx.restore();

      } else if (sceneIdx === 1) {
        this._drawLaptop(ctx, lapX, lapY, true);
        ctx.save();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(lapX + 108, cableY);
        ctx.lineTo(brdX - 4, cableY);
        ctx.stroke();
        for (let p = 0; p < 5; p++) {
          const px = lapX + 112 + (((absT * 125) + p * 34) % (brdX - lapX - 118));
          ctx.beginPath();
          ctx.arc(px, cableY, 3.8, 0, Math.PI * 2);
          ctx.fillStyle = '#34d399';
          ctx.fill();
        }
        ctx.restore();

        this._drawMiniBoard(ctx, brdX, brdY, brdW, brdH, {
          typecGlow: 1, pwrOn: true, blueOn: true, chipGlow: t > 0.45, sdGlow: false, time: absT
        });

        const pop = this._easeOut(Math.min(1, t / 0.2));
        ctx.save();
        ctx.translate(215, 42);
        ctx.scale(pop, pop);
        this._rr(ctx, -84, -22, 168, 44, 12);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 11px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('USB 串行设备 (COM3)', 0, -8);
        this._rr(ctx, -68, 2, 136, 15, 7.5);
        ctx.fillStyle = t > 0.45 ? '#10b981' : '#2563eb';
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 9.5px sans-serif';
        ctx.fillText(t > 0.45 ? 'Raw REPL 握手成功' : '正在连接 115200 bps...', 0, 9.5);
        ctx.restore();

      } else if (sceneIdx === 2) {
        this._drawLaptop(ctx, lapX, lapY, true);
        ctx.save();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(lapX + 108, cableY);
        ctx.lineTo(brdX - 4, cableY);
        ctx.stroke();

        const cols = ['#2563EB', '#10B981', '#F59E0B', '#F43F5E'];
        for (let i = 0; i < 4; i++) {
          const prog = ((t * 1.6) + i * 0.25) % 1;
          const bx = lapX + 108 + prog * (brdX - lapX - 114);
          const by = cableY - 14 - Math.sin(prog * Math.PI) * 24;
          this._rr(ctx, bx - 10, by - 5, 20, 10, 5);
          ctx.fillStyle = cols[i];
          ctx.fill();
        }
        ctx.restore();

        const pct = Math.min(100, Math.round(t * 135));
        const done = pct >= 100;
        this._drawMiniBoard(ctx, brdX, brdY, brdW, brdH, {
          typecGlow: 1, pwrOn: true, blueOn: done ? (Math.sin(absT * 12) > 0) : true, chipGlow: true, sdGlow: done, time: absT
        });

        ctx.save();
        this._rr(ctx, 156, 16, 248, 28, 14);
        ctx.fillStyle = 'rgba(15,23,42,0.85)';
        ctx.fill();
        ctx.strokeStyle = done ? '#34d399' : '#38bdf8';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        this._rr(ctx, 161, 21, (238 * pct) / 100, 18, 9);
        ctx.fillStyle = done ? '#10b981' : '#0284c7';
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 11px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(done ? '已写入 /sdcard/main.py 断电自启' : `分块校验写入 /sdcard/main.py  ${pct}%`, 280, 30);
        ctx.restore();

      } else {
        this._drawMiniBoard(ctx, 38, 60, 220, 146, {
          typecGlow: 1, pwrOn: true, blueOn: true, chipGlow: false, sdGlow: true, time: absT
        });

        ctx.save();
        ctx.strokeStyle = 'rgba(56,189,248,0.65)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.lineDashOffset = -absT * 28;
        ctx.beginPath();
        ctx.moveTo(250, 174);
        ctx.lineTo(302, 132);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        this._rr(ctx, 302, 34, 226, 192, 14);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = '800 12px -apple-system, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('SD 卡目录  /sdcard', 318, 56);

        const files = [
          { name: 'main.py', tag: '自启', col: '#10b981' },
          { name: 'data.csv', tag: '下载', col: '#2563eb' },
          { name: 'lib/', tag: '目录', col: '#f59e0b' },
          { name: 'buffer.jsonl', tag: '编辑', col: '#8b5cf6' }
        ];
        files.forEach((f, idx) => {
          const appear = this._easeOut(Math.max(0, Math.min(1, (t - idx * 0.14) / 0.24)));
          const fy = 74 + idx * 35 + (1 - appear) * 10;
          ctx.save();
          ctx.globalAlpha = appear;
          this._rr(ctx, 314, fy, 202, 28, 8);
          ctx.fillStyle = Math.floor(t * 4) === idx ? '#eff6ff' : '#f8fafc';
          ctx.fill();
          ctx.strokeStyle = Math.floor(t * 4) === idx ? '#3b82f6' : '#e2e8f0';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = '#0f172a';
          ctx.font = '600 11.5px monospace';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(f.name, 326, fy + 14);

          this._rr(ctx, 470, fy + 5, 38, 18, 6);
          ctx.fillStyle = f.col;
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 9.5px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(f.tag, 489, fy + 14);
          ctx.restore();
        });
        ctx.restore();
      }

      // 底部总进度细条
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(0, H - 4, W, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(0, H - 4, W * ((sceneIdx + t) / SCENES.length), 4);
    }
  }

  DemoAnimator.SCENES = SCENES;
  return DemoAnimator;
})();
