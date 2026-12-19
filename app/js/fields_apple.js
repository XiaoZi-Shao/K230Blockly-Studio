/**
 * Apple 2026 Liquid Glass 自定义积木渲染器 + 苹果风滑动器字段 + 40Pin 可视化选针脚字段
 */
(function () {
  'use strict';

  // ==================== 1. Apple 2026 Liquid Glass 自定义渲染器 ====================
  class AppleGlassConstants extends Blockly.zelos.ConstantProvider {
    constructor() {
      super();
      this.CORNER_RADIUS = 14;
      this.NOTCH_WIDTH = 42;
      this.NOTCH_HEIGHT = 8;
      this.MIN_BLOCK_HEIGHT = 54;
      this.FIELD_TEXT_FONTSIZE = 15;
      this.FIELD_TEXT_FONTWEIGHT = '600';
      this.FIELD_TEXT_FONTFAMILY = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei UI", sans-serif';
      this.FIELD_BORDER_RECT_RADIUS = 11;
      this.FIELD_BORDER_RECT_X_PADDING = 13;
      this.FIELD_BORDER_RECT_Y_PADDING = 7;
      this.MEDIUM_PADDING = 14;
      this.LARGE_PADDING = 18;
    }
  }

  class AppleGlassRenderer extends Blockly.zelos.Renderer {
    constructor(name) {
      super(name);
    }
    makeConstants_() {
      return new AppleGlassConstants();
    }
  }

  Blockly.blockRendering.register('apple_glass', AppleGlassRenderer);

  // ==================== 2. Apple iOS 风格数值滑动器字段 (field_slider) ====================
  class FieldSlider extends Blockly.FieldNumber {
    constructor(value, min, max, precision, unit, swatchType) {
      super(value, min, max, precision);
      this.unit_ = unit || '';
      this.swatchType_ = swatchType || '';
    }

    static fromJson(options) {
      return new FieldSlider(
        options.value,
        options.min,
        options.max,
        options.precision || 1,
        options.unit || '',
        options.swatch || ''
      );
    }

    getText_() {
      const v = this.getValue();
      return (v === null || v === undefined || v === '') ? '0' : String(v);
    }

    showEditor_(e) {
      // 同时允许键盘输入并弹出苹果风磨砂玻璃滑动器面板
      super.showEditor_(e, true);
      const min = isFinite(this.min_) ? this.min_ : 0;
      const max = isFinite(this.max_) ? this.max_ : 100;
      const step = this.precision_ > 0 ? this.precision_ : 1;
      const cur = Number(this.getValue()) || min;

      const wrap = document.createElement('div');
      wrap.className = 'apple-slider-popover';

      const header = document.createElement('div');
      header.className = 'apple-slider-header';

      const valBadge = document.createElement('span');
      valBadge.className = 'apple-slider-value';
      valBadge.textContent = `${cur}${this.unit_}`;

      const rangeHint = document.createElement('span');
      rangeHint.className = 'apple-slider-range';
      rangeHint.textContent = `范围 ${min} ~ ${max}${this.unit_}`;

      header.appendChild(valBadge);
      header.appendChild(rangeHint);

      const input = document.createElement('input');
      input.type = 'range';
      input.className = 'apple-range-input';
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      input.value = String(cur);

      const updateSwatch = (v) => {
        if (!this.swatchType_) return;
        const pct = Math.max(0, Math.min(255, Math.round(v)));
        if (this.swatchType_ === 'R') input.style.accentColor = `rgb(${pct}, 45, 45)`;
        else if (this.swatchType_ === 'G') input.style.accentColor = `rgb(30, ${pct}, 70)`;
        else if (this.swatchType_ === 'B') input.style.accentColor = `rgb(40, 90, ${pct})`;
      };
      updateSwatch(cur);

      input.addEventListener('input', () => {
        const v = Number(input.value);
        this.setValue(v);
        valBadge.textContent = `${v}${this.unit_}`;
        updateSwatch(v);
        if (this.htmlInput_) this.htmlInput_.value = String(v);
      });

      // 快捷预设点按钮（最小 / 中间 / 最大）
      const presets = document.createElement('div');
      presets.className = 'apple-slider-presets';
      [min, Math.round((min + max) / 2), max].forEach((pv) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'apple-preset-btn';
        b.textContent = `${pv}${this.unit_}`;
        b.addEventListener('click', () => {
          input.value = String(pv);
          this.setValue(pv);
          valBadge.textContent = `${pv}${this.unit_}`;
          updateSwatch(pv);
          if (this.htmlInput_) this.htmlInput_.value = String(pv);
        });
        presets.appendChild(b);
      });

      wrap.appendChild(header);
      wrap.appendChild(input);
      wrap.appendChild(presets);

      Blockly.DropDownDiv.clearContent();
      const contentDiv = Blockly.DropDownDiv.getContentDiv();
      contentDiv.appendChild(wrap);
      Blockly.DropDownDiv.setColour('rgba(255,255,255,0.92)', '#d1d5db');
      Blockly.DropDownDiv.showPositionedByField(this, () => {});
    }
  }

  Blockly.fieldRegistry.register('field_slider', FieldSlider);

  // ==================== 3. 40Pin 物理排针可视化示意图选择器 (field_k230_pin) ====================
  class FieldK230Pin extends Blockly.Field {
    constructor(value, mode) {
      super(String(value));
      this.mode_ = mode || 'GPIO'; // 'GPIO' | 'PWM' | 'PWM_CH' | 'ADC'
      this.SERIALIZABLE = true;
    }

    static fromJson(options) {
      return new FieldK230Pin(options.value || '52', options.mode || 'GPIO');
    }

    getText_() {
      const val = String(this.getValue());
      const info = window.K230_PINOUT && window.K230_PINOUT.findByValue(val, this.mode_);
      if (!info) return `IO${val}`;
      if (this.mode_ === 'ADC') return `Pin${info.pin} · ADC${val}`;
      if (this.mode_ === 'PWM_CH') return `Pin${info.pin} · PWM${val}(IO${info.gpio})`;
      return `Pin${info.pin} · ${info.label}`;
    }

    isPinAllowed_(p) {
      if (!p.alt) return false;
      if (this.mode_ === 'ADC') return p.alt.includes('ADC');
      if (this.mode_ === 'PWM' || this.mode_ === 'PWM_CH') return p.alt.includes('PWM');
      return p.alt.includes('GPIO');
    }

    getValueForPin_(p) {
      if (this.mode_ === 'ADC') return p.adcCh;
      if (this.mode_ === 'PWM_CH') return p.pwmCh;
      return p.gpio;
    }

    showEditor_() {
      const data = window.K230_PINOUT;
      if (!data) return;

      const wrap = document.createElement('div');
      wrap.className = 'pin-picker-popover';

      const title = document.createElement('div');
      title.className = 'pin-picker-title';
      const modeName = {
        GPIO: '数字 GPIO 排针',
        PWM: '硬件 PWM 排针 (4路)',
        PWM_CH: '硬件 PWM 通道 (4路)',
        ADC: '模拟输入 ADC 排针 (4路)'
      }[this.mode_] || '排针选择';
      title.innerHTML = `<strong>📌 CanMV K230 40-Pin 选针脚示意图</strong><span>当前筛选：${modeName}</span>`;

      const tipBar = document.createElement('div');
      tipBar.className = 'pin-picker-tip';
      tipBar.textContent = '高亮针脚可直接点击选用，悬停可查看物理序号与用途（已联动 3D 主板高亮）';

      const grid = document.createElement('div');
      grid.className = 'pin-picker-grid';

      const curVal = String(this.getValue());

      data.PINS.forEach((p) => {
        const allowed = this.isPinAllowed_(p);
        const pVal = this.getValueForPin_(p);
        const isSelected = allowed && String(pVal) === curVal;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `pin-cell ${allowed ? 'allowed' : 'disabled'} ${isSelected ? 'selected' : ''}`;
        const color = data.TYPE_COLORS[p.type] || '#64748b';
        btn.innerHTML = `
          <span class="pin-num">${p.pin}</span>
          <span class="pin-dot" style="background:${color}"></span>
          <span class="pin-lbl">${p.label}</span>
        `;
        btn.addEventListener('mouseenter', () => {
          tipBar.textContent = `Pin ${p.pin} (${p.label})：${p.role}` + (p.warn ? ` ⚠️ ${p.warn}` : '');
          if (window.K230Board3D && window.K230Board3D.highlightPin) {
            window.K230Board3D.highlightPin(p.pin);
          }
        });
        if (allowed) {
          btn.addEventListener('click', () => {
            this.setValue(String(pVal));
            if (window.K230Board3D && window.K230Board3D.highlightPin) {
              window.K230Board3D.highlightPin(p.pin);
            }
            Blockly.DropDownDiv.hideIfOwner(this);
          });
        }
        grid.appendChild(btn);
      });

      wrap.appendChild(title);
      wrap.appendChild(tipBar);
      wrap.appendChild(grid);

      Blockly.DropDownDiv.clearContent();
      Blockly.DropDownDiv.getContentDiv().appendChild(wrap);
      Blockly.DropDownDiv.setColour('rgba(255,255,255,0.96)', '#cbd5e1');
      Blockly.DropDownDiv.showPositionedByField(this, () => {
        if (window.K230Board3D && window.K230Board3D.highlightPin) {
          window.K230Board3D.highlightPin(null);
        }
      });
    }
  }

  Blockly.fieldRegistry.register('field_k230_pin', FieldK230Pin);
})();
