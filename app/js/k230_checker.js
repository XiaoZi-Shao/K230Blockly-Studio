/**
 * 面向中小学的严谨排错引擎 + 中英对照实时报错翻译器
 * 1) 运行/烧录前静态检查：拦截漏配固定搭配、引脚冲突与散落积木，给出明确中文修复指引
 * 2) 串口运行时中英对照翻译：自动识别 MicroPython 英文报错并输出中文解释与排查步骤
 */
window.K230Checker = (function () {
  'use strict';

  /**
   * 静态积木语法与硬件搭配检查
   * @returns {{ errors: Array<{title, detail, fix}>, warnings: Array<{title, detail, fix}> }}
   */
  function checkWorkspace(workspace) {
    const errors = [];
    const warnings = [];
    const allBlocks = workspace.getAllBlocks(false);
    const types = new Set(allBlocks.map((b) => b.type));

    if (allBlocks.length === 0) {
      errors.push({
        title: '画布还是空的哦',
        detail: '目前还没有搭建任何积木，无法生成有效程序。',
        fix: '请先从左侧「🚀 快速开始」拖入「CanMV K230 主程序启动」，或直接加载顶部教学例程。'
      });
      return { errors, warnings };
    }

    // 1. 检查固定前置搭配（漏配则阻止运行并提示）
    const RULES = [
      {
        used: ['k230_wifi_connect', 'k230_wifi_reconnect_check'],
        req: ['k230_wifi_config'],
        title: '缺少「配置 WiFi」积木',
        detail: '你使用了 WiFi 连接积木，但还没有填写 WiFi 名称和密码。',
        fix: '请从「📶 WiFi 物联网」拖入「📶 配置 WiFi (仅2.4G)」放到初始化区。'
      },
      {
        used: ['k230_cloud_upload_sensor', 'k230_cloud_poll_commands'],
        req: ['k230_cloud_config'],
        title: '缺少「云端平台配置」积木',
        detail: '上传传感器数据或轮询云端指令前，必须先填写服务器地址和设备 ID。',
        fix: '请从「☁️ 云端平台」拖入「☁️ 云端平台配置」放到初始化区。'
      },
      {
        used: ['k230_cloud_upload_sensor', 'k230_cloud_poll_commands', 'k230_ntp_sync', 'k230_mqtt_connect'],
        req: ['k230_wifi_connect'],
        title: '忘记连接 WiFi 就联网了',
        detail: '你使用了云端上传、NTP 对时或 MQTT 积木，但程序中还没有「连接 WiFi」步骤。',
        fix: '请在初始化区先放入「📶 配置 WiFi」和「📶 连接 WiFi」。'
      },
      {
        used: ['k230_mqtt_publish', 'k230_mqtt_subscribe'],
        req: ['k230_mqtt_connect'],
        title: '缺少「连接 MQTT 服务器」积木',
        detail: '发送或订阅 MQTT 消息前，必须先连接到 MQTT 服务器。',
        fix: '请从「📶 WiFi 物联网」拖入「📡 连接 MQTT 服务器」放到 WiFi 连接之后。'
      },
      {
        used: ['k230_pump_control', 'k230_pump_water_sec', 'k230_fan_control', 'k230_hardware_control'],
        req: ['k230_motor6612_init'],
        title: '缺少「初始化 TB6612 双路驱动」积木',
        detail: '控制水泵或风扇前，需要先初始化 TB6612 电机驱动引脚和默认功率。',
        fix: '请从「⚙️ 水泵与小车」拖入「⚙️ 初始化 TB6612 双路驱动」放到初始化区。'
      },
      {
        used: ['k230_scd4x_measure', 'k230_scd4x_value'],
        req: ['k230_scd4x_init'],
        title: '缺少「初始化 SCD4x 传感器」积木',
        detail: '读取空气温湿度/二氧化碳前，需要先发送唤醒指令初始化 SCD4x。',
        fix: '请从「🌿 常用传感器」拖入「🌿 初始化 SCD4x」放到初始化区。'
      },
      {
        used: ['k230_scd4x_value'],
        req: ['k230_scd4x_measure'],
        title: '读取 SCD4x 数值前未触发测量',
        detail: '如果不先触发单次测量，读出来的温度、湿度和 CO2 将永远是 0。',
        fix: '请在读取数值前放入「🌿 触发 SCD4x 单次测量并刷新数据」。'
      },
      {
        used: ['k230_neopixel_fill', 'k230_neopixel_fill_slider', 'k230_neopixel_pixel', 'k230_neopixel_write'],
        req: ['k230_neopixel_init'],
        title: '缺少「初始化 NeoPixel 彩灯带」积木',
        detail: '点亮彩虹灯带前，需要先告诉主板灯带插在哪个针脚、一共有多少颗灯珠。',
        fix: '请从「💡 声光与元件」拖入「🌈 初始化 NeoPixel 彩灯带」放到初始化区。'
      },
      {
        used: ['k230_neopixel_pixel'],
        req: ['k230_neopixel_write'],
        title: '设置单颗彩灯后忘了刷新显示',
        detail: '单独设置灯珠颜色只会写入缓存，如果不调用 np.write()，灯带不会亮！',
        fix: '请在设置完灯珠后加上「🌈 刷新彩灯带显示 np.write()」。'
      },
      {
        used: ['k230_cam_snapshot', 'k230_disp_show', 'k230_vision_find_color', 'k230_vision_qrcode'],
        req: ['k230_cam_init'],
        title: '缺少「初始化摄像头与显示」积木',
        detail: '使用摄像头拍照、识别颜色或扫码前，必须先初始化摄像头和屏幕。',
        fix: '请从「📷 摄像头视觉」拖入「📷 初始化摄像头与显示」放到初始化区。'
      },
      {
        used: ['k230_strategy_run'],
        req: ['k230_strategy_config'],
        title: '缺少「浇水策略配置」积木',
        detail: '执行智能浇水大脑前，建议先明确配置每日监测时间和复检达标湿度。',
        fix: '请从「🧠 浇水策略」拖入「🧠 浇水策略配置」和「🧠 阶梯浇水算法」放到初始化区。'
      },
      {
        used: ['eco_oled_text', 'eco_oled_clear'],
        req: ['eco_oled_init'],
        title: '缺少「初始化 OLED 屏幕」积木',
        detail: '在 0.96 寸 OLED 屏幕上显示文字前，必须先初始化屏幕。',
        fix: '请从「🧩 Mind+ 生态模块」拖入「🖥️ 初始化 OLED 屏幕」放到初始化区。'
      },
      {
        used: ['eco_dfplayer_play'],
        req: ['eco_dfplayer_init'],
        title: '缺少「初始化 DFPlayer MP3 语音模块」积木',
        detail: '播放 MP3 曲目前，必须先初始化 UART1 串口与语音模块通信。',
        fix: '请从「🧩 Mind+ 生态模块」拖入「🎵 初始化 DFPlayer MP3 语音播放模块」放到初始化区。'
      }
    ];

    RULES.forEach((r) => {
      const hasUsed = r.used.some((t) => types.has(t));
      const hasReq = r.req.some((t) => types.has(t));
      if (hasUsed && !hasReq) {
        errors.push({ title: r.title, detail: r.detail, fix: r.fix });
      }
    });

    // 2. 检查是否有使用水泵/风扇定时关闭却漏了 process_auto_off
    if ((types.has('k230_pump_control') || types.has('k230_fan_control')) && !types.has('k230_process_auto_off')) {
      warnings.push({
        title: '建议在主循环加入「到期自动关闭检查」',
        detail: '你使用了水泵或风扇控制积木，但主循环中未检测到 process_auto_off()。',
        fix: '从「⚙️ 水泵与小车」拖入「⏱️ 检查并执行到期自动关闭」放入主循环，定时关闭才会生效。'
      });
    }

    // 3. 检查画布上是否有未拼接到主程序的孤立顶层积木
    const topBlocks = workspace.getTopBlocks(false);
    const hasMain = types.has('k230_program_start');
    if (hasMain) {
      const orphans = topBlocks.filter(
        (b) => b.type !== 'k230_program_start' && !b.type.startsWith('procedures_def') && b.type !== 'mp_comment'
      );
      if (orphans.length > 0) {
        warnings.push({
          title: `发现 ${orphans.length} 块未拼接进主程序的散落积木`,
          detail: '散落在「主程序启动」外面的积木可能导致运行顺序混乱或根本不会在循环里执行。',
          fix: '请把散落的积木拖进「初始化配置」或「主循环」卡槽内，不用的积木拖入垃圾桶。'
        });
      }
    }

    // 4. 引脚冲突检查（例如同一 GPIO 同时接了继电器和按键）
    const pinUsage = {};
    allBlocks.forEach((b) => {
      const pinField = b.getFieldValue('PIN');
      if (pinField && /^\d+$/.test(String(pinField))) {
        const key = String(pinField);
        if (!pinUsage[key]) pinUsage[key] = new Set();
        pinUsage[key].add(b.type);
      }
    });
    Object.entries(pinUsage).forEach(([gpio, usedTypes]) => {
      if (usedTypes.size >= 2 && !(usedTypes.has('k230_pin_write') && usedTypes.has('k230_fpioa_set'))) {
        const hasConflict =
          (usedTypes.has('k230_relay_set') && usedTypes.has('k230_key_pressed')) ||
          (usedTypes.has('k230_neopixel_init') && usedTypes.has('k230_pwm_set')) ||
          (usedTypes.has('eco_dht_read') && usedTypes.has('k230_relay_set'));
        if (hasConflict) {
          warnings.push({
            title: `引脚 GPIO${gpio} 可能存在复用冲突`,
            detail: `你在多个不同元件上都选择了 GPIO${gpio}，硬件接线时只能插一个设备。`,
            fix: `请点击积木上的针脚编号，在 40Pin 示意图中为其中一个元件换一个空闲针脚。`
          });
        }
      }
    });

    return { errors, warnings };
  }

  // ==================== 中英对照实时报错翻译与排查库 ====================
  const ERROR_RULES = [
    {
      re: /(?:kmodel|prior_data_320\.bin).*(?:ENOENT|not found|open.*fail|load.*fail)|(?:ENOENT|open.*fail).*\.kmodel/i,
      zh: () => 'SD 卡缺少 AI 模型文件 (.kmodel)',
      tips: () => '1. 请确认 SD 卡 /sdcard/examples/kmodel/ 目录下已放置对应的 .kmodel 文件；\n2. 点击下方「AI 模型体检」可一键扫描并上传缺失模型。',
      action: { type: 'kmodel_check', label: '🧠 打开 AI 模型体检' }
    },
    {
      re: /(?:MediaManager|vb_init|sensor_init|Display\.init).*(?:busy|fail|already|error|RuntimeError)/i,
      zh: () => '摄像头 / 显示媒体缓冲区被占用',
      tips: () => '1. 上一次视觉脚本异常中断未释放 MediaManager 内存；\n2. 点击下方「软复位清理内存」即可一键释放缓冲区后重新运行。',
      action: { type: 'soft_reset', label: '🔄 软复位清理内存' }
    },
    {
      re: /(?:ImportError|ModuleNotFoundError):\s*no module named ['"]([^'"]+)['"]/i,
      zh: (m) => `找不到驱动库模块 "${m[1]}"`,
      tips: (m) => `1. 尚未把 ${m[1]}.py 驱动库写入主板 /sdcard/lib/ 目录；\n2. 点击下方「一键部署驱动库」即可自动补齐常用外设驱动。`,
      action: { type: 'deploy_libs', label: '📚 一键部署驱动库' }
    },
    {
      re: /OSError:\s*\[Errno 19\]\s*ENODEV/i,
      zh: () => '找不到硬件设备 / I2C 传感器无响应 (ENODEV)',
      tips: () => '1. 检查传感器 I2C 线是否插牢（SCL=Pin5/GPIO11，SDA=Pin3/GPIO12）；\n2. 检查 3.3V 电源和 GND 地线有没有接反或松动。'
    },
    {
      re: /OSError:\s*\[Errno 2\]\s*ENOENT/i,
      zh: () => '找不到指定的文件或文件夹 (ENOENT)',
      tips: () => '1. 检查 TF/SD 卡是否插紧到 K230 卡槽里；\n2. 确认文件路径拼写正确（SD 卡路径必须以 /sdcard/ 开头）。'
    },
    {
      re: /OSError:\s*(\-202|EAI_FAIL|getaddrinfo failed)/i,
      zh: () => '域名解析失败 / 无法访问网络',
      tips: () => '1. 确认 K230 连接的是 2.4GHz WiFi（不支持 5G WiFi）；\n2. 检查教室 WiFi 密码是否正确、路由器是否能正常上网。'
    },
    {
      re: /OSError:\s*(\[Errno 110\]|ETIMEDOUT|timed out)/i,
      zh: () => '网络连接或硬件通信超时 (Timeout)',
      tips: () => '1. 检查服务器地址和端口是否正确；\n2. 检查 WiFi 信号是否太弱，可把主板靠近路由器重试。'
    },
    {
      re: /OSError:\s*(\[Errno 111\]|ECONNREFUSED)/i,
      zh: () => '服务器拒绝连接 (Connection Refused)',
      tips: () => '1. 确认目标服务器或 MQTT 服务已经启动；\n2. 核对端口号是否填写错误（HTTP 默认 80，MQTT 常用 1883/18830）。'
    },
    {
      re: /NameError:\s*name ['"]([^'"]+)['"] isn'?t defined/i,
      zh: (m) => `变量或对象 "${m[1]}" 未定义`,
      tips: (m) => `1. 使用 "${m[1]}" 前忘记先初始化对应硬件或给变量赋初值；\n2. 点击下方「积木体检」查看缺少哪块初始化积木。`,
      action: { type: 'run_checker', label: '🛡️ 积木体检' }
    },
    {
      re: /SyntaxError:\s*(.*)/i,
      zh: () => 'Python 语法格式错误 (SyntaxError)',
      tips: () => '1. 如果使用了“自定义 Python 代码”积木，请检查括号、引号和冒号是否成对且为英文符号；\n2. 避免在数字输入框中填入中文文字。'
    },
    {
      re: /IndentationError/i,
      zh: () => '代码缩进对齐错误 (IndentationError)',
      tips: () => '1. 检查“自定义 Python 代码”积木前是否多打了空格；\n2. 尽量直接用图形化积木拼接，不要手写不规范缩进。'
    },
    {
      re: /ZeroDivisionError/i,
      zh: () => '数学运算除以零错误 (ZeroDivisionError)',
      tips: () => '1. 检查除法或取余积木的分母是不是变成了 0；\n2. 在做除法前加一个“如果 分母 != 0”判断。'
    },
    {
      re: /TypeError:\s*(.*)/i,
      zh: () => '数据类型不匹配 (TypeError)',
      tips: () => '1. 常见原因：把文字和数字直接相加（例如 "温度:" + 25）；\n2. 请用「类型转换 str()」把数字转成文本，或改用「格式化文本」积木。'
    },
    {
      re: /ValueError:\s*(.*)/i,
      zh: () => '参数数值超出允许范围或格式错误 (ValueError)',
      tips: () => '1. 检查针脚号、占空比(0~100)、舵机角度(-90~90)或 RGB(0~255)是否合法；\n2. 使用积木自带滑动器可避免输错数值。'
    },
    {
      re: /MemoryError/i,
      zh: () => '主板运行内存不足 (MemoryError)',
      tips: () => '1. 摄像头分辨率过高或循环中创建了太多大列表；\n2. 尝试降低分辨率或点击下方软复位释放内存。',
      action: { type: 'soft_reset', label: '🔄 软复位清理内存' }
    },
    {
      re: /IndexError/i,
      zh: () => '列表/元组索引越界 (IndexError)',
      tips: () => '1. 试图访问列表中不存在的第 N 项（例如空列表取第 0 项）；\n2. 访问前先判断「列表长度 > 0」。'
    },
    {
      re: /KeyError:\s*(.*)/i,
      zh: (m) => `字典中不存在键 ${m[1]} (KeyError)`,
      tips: () => '1. 云端返回的 JSON 数据里缺少该字段；\n2. 建议改用「字典安全读取 .get(键, 默认值)」积木，防止报错崩溃。'
    },
    {
      re: /AttributeError:\s*(.*)/i,
      zh: () => '对象没有该属性或方法 (AttributeError)',
      tips: () => '1. 检查变量是不是变成了 None（空值），例如串口没读到数据时直接调用 decode()；\n2. 先用「不是 None」判断后再操作。'
    }
  ];

  function diagnoseSerialText(chunk) {
    const lines = chunk.split(/\r?\n/);
    const hits = [];
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      for (const rule of ERROR_RULES) {
        const m = line.match(rule.re);
        if (m) {
          hits.push({
            en: line,
            zh: rule.zh(m),
            tips: rule.tips(m),
            action: rule.action || null
          });
          break;
        }
      }
    }
    return hits;
  }

  return {
    checkWorkspace,
    diagnoseSerialText
  };
})();
