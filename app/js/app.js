/**
 * K230Blockly Studio v3.0 主应用控制器
 * 面向中小学教学的分层积木排序：
 *   第一层（最常用）：快速开始 → 声光与元件 → 传感器 → 水泵风扇与小车 → 逻辑/循环/数学/文本/变量
 *   第二层（项目实战）：WiFi与物联网 → 云平台 → 智能浇水策略 → SD卡与时钟 → 摄像头与视觉
 *   第三层（进阶选修，排在最后）：列表集合 → 字典JSON → 自定义函数 → 进阶硬件通信 → 进阶MicroPython底层
 */
(function () {
  'use strict';

  const NUM = (n) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
  const TXT = (s) => ({ shadow: { type: 'text', fields: { TEXT: s } } });

  // v4.0: 左侧基础积木箱（仅保留 CanMV K230 主板板载能力 + MicroPython 核心语法 + 教学案例）
  // 外接电子元器件模块已全部迁入「电子元器件扩展中心」，按需添加后在左侧生成以该元器件命名的专属分区
  const BASE_TOOLBOX_CONTENTS = [
      // ==================== 第一层：CanMV K230 板载基础 ====================
      {
        kind: 'category', name: '🚀 开始与基础', colour: '#475569',
        contents: [
          { kind: 'block', type: 'k230_program_start' },
          { kind: 'block', type: 'k230_print', inputs: { TEXT: TXT('Hello CanMV K230!') } },
          { kind: 'block', type: 'mp_print_end', inputs: { TEXT: TXT('OK') } },
          { kind: 'block', type: 'mp_input_prompt', inputs: { PROMPT: TXT('请输入指令: ') } },
          { kind: 'block', type: 'k230_sleep', inputs: { DURATION: NUM(1) } },
          { kind: 'block', type: 'k230_interval_task', inputs: { INTERVAL: NUM(10) } },
          { kind: 'block', type: 'mp_comment' },
          { kind: 'block', type: 'k230_time_now' },
          { kind: 'block', type: 'mp_sys_exit' }
        ]
      },
      {
        kind: 'category', name: '🔌 板载引脚 IO', colour: '#2563EB',
        contents: [
          { kind: 'block', type: 'k230_led_set' },
          { kind: 'block', type: 'k230_key_pressed' },
          { kind: 'block', type: 'k230_pin_write' },
          { kind: 'block', type: 'k230_pin_read' },
          { kind: 'block', type: 'k230_adc_read_raw' },
          { kind: 'block', type: 'k230_adc_read_v' },
          { kind: 'block', type: 'k230_pwm_set', inputs: { FREQ: NUM(1000), DUTY: NUM(50) } },
          { kind: 'block', type: 'k230_pwm_deinit' },
          { kind: 'block', type: 'k230_fpioa_set' },
          { kind: 'block', type: 'k230_audio_play_wav' },
          { kind: 'block', type: 'k230_chip_temp' },
          { kind: 'block', type: 'k230_chip_id' }
        ]
      },

      { kind: 'sep' },

      // ==================== 第二层：编程逻辑与基础语法 ====================
      {
        kind: 'category', name: '🔀 逻辑', colour: '#4C97FF',
        contents: [
          { kind: 'block', type: 'controls_if' },
          { kind: 'block', type: 'logic_compare' },
          { kind: 'block', type: 'logic_operation' },
          { kind: 'block', type: 'logic_negate' },
          { kind: 'block', type: 'logic_boolean' },
          { kind: 'block', type: 'logic_ternary' },
          { kind: 'block', type: 'mp_chain_compare', inputs: { LOW: NUM(0), VAL: NUM(50), HIGH: NUM(100) } },
          { kind: 'block', type: 'mp_none_literal' },
          { kind: 'block', type: 'mp_is_none' },
          { kind: 'block', type: 'mp_in_container' }
        ]
      },
      {
        kind: 'category', name: '🔁 循环', colour: '#FFAB19',
        contents: [
          { kind: 'block', type: 'mp_while_true' },
          { kind: 'block', type: 'k230_interval_task' },
          { kind: 'block', type: 'controls_repeat_ext', inputs: { TIMES: NUM(10) } },
          { kind: 'block', type: 'controls_whileUntil' },
          { kind: 'block', type: 'mp_for_range', inputs: { START: NUM(0), STOP: NUM(10), STEP: NUM(1) } },
          { kind: 'block', type: 'controls_forEach' },
          { kind: 'block', type: 'mp_enumerate' },
          { kind: 'block', type: 'controls_flow_statements' },
          { kind: 'block', type: 'mp_pass' }
        ]
      },
      {
        kind: 'category', name: '🔢 数学', colour: '#59C059',
        contents: [
          { kind: 'block', type: 'math_number', fields: { NUM: 0 } },
          { kind: 'block', type: 'math_arithmetic' },
          { kind: 'block', type: 'mp_round_digits', inputs: { VAL: NUM(3.1415), DIGITS: NUM(2) } },
          { kind: 'block', type: 'math_random_int', inputs: { FROM: NUM(1), TO: NUM(100) } },
          { kind: 'block', type: 'mp_map_range', inputs: { VAL: NUM(512), IN_MIN: NUM(0), IN_MAX: NUM(1023), OUT_MIN: NUM(0), OUT_MAX: NUM(100) } },
          { kind: 'block', type: 'mp_min_max', inputs: { A: NUM(0), B: NUM(100) } },
          { kind: 'block', type: 'math_constrain', inputs: { LOW: NUM(0), HIGH: NUM(100) } },
          { kind: 'block', type: 'mp_type_cast', inputs: { VAL: NUM(0) } },
          { kind: 'block', type: 'mp_int_div', inputs: { A: NUM(7), B: NUM(2) } },
          { kind: 'block', type: 'math_modulo' },
          { kind: 'block', type: 'mp_abs_pow', inputs: { VAL: NUM(-10) } },
          { kind: 'block', type: 'math_single' },
          { kind: 'block', type: 'mp_math_const' },
          { kind: 'block', type: 'mp_math_trig', inputs: { VAL: NUM(0) } },
          { kind: 'block', type: 'mp_base_convert', inputs: { VAL: NUM(255) } },
          { kind: 'block', type: 'mp_random_float', inputs: { A: NUM(0), B: NUM(1) } }
        ]
      },
      {
        kind: 'category', name: '📝 文本', colour: '#9966FF',
        contents: [
          { kind: 'block', type: 'text' },
          { kind: 'block', type: 'text_join' },
          { kind: 'block', type: 'text_length' },
          { kind: 'block', type: 'mp_str_format', inputs: { FMT: TXT('温度: {:.1f}C'), ARG: NUM(25.5) } },
          { kind: 'block', type: 'mp_str_method', inputs: { STR: TXT(' hello ') } },
          { kind: 'block', type: 'mp_str_replace', inputs: { STR: TXT('hello'), OLD: TXT('h'), NEW: TXT('H') } },
          { kind: 'block', type: 'mp_str_split', inputs: { STR: TXT('a,b,c'), SEP: TXT(',') } },
          { kind: 'block', type: 'mp_str_join', inputs: { SEP: TXT(',') } },
          { kind: 'block', type: 'mp_str_starts_ends', inputs: { STR: TXT('kp05'), SUB: TXT('kp') } },
          { kind: 'block', type: 'mp_str_find', inputs: { STR: TXT('hello'), SUB: TXT('e') } },
          { kind: 'block', type: 'mp_str_index', inputs: { STR: TXT('K230'), IDX: NUM(0) } },
          { kind: 'block', type: 'mp_slice', inputs: { START: NUM(0), END: NUM(4) } },
          { kind: 'block', type: 'mp_str_encode', inputs: { STR: TXT('Hello K230') } },
          { kind: 'block', type: 'mp_chr_ord', inputs: { VAL: NUM(65) } }
        ]
      },
      { kind: 'category', name: '📦 变量', colour: '#FF8C1A', custom: 'K230_VARIABLE' },
      { kind: 'category', name: '🧩 函数', colour: '#FF6680', custom: 'PROCEDURE' },

      { kind: 'sep' },

      // ==================== 第三层：板载 AI 视觉、WiFi、时钟、存储与总线 ====================
      {
        kind: 'category', name: '📷 机器视觉', colour: '#06B6D4',
        contents: [
          { kind: 'block', type: 'k230_cam_init' },
          { kind: 'block', type: 'k230_cam_snapshot' },
          { kind: 'block', type: 'k230_disp_show' },
          { kind: 'block', type: 'k230_usb_stream_send' },
          { kind: 'block', type: 'k230_wifi_mjpeg_server' },
          { kind: 'block', type: 'k230_img_draw_text', inputs: { X: NUM(10), Y: NUM(10), TEXT: TXT('CanMV K230') } },
          { kind: 'block', type: 'k230_img_draw_rect', inputs: { X: NUM(50), Y: NUM(50), W: NUM(120), H: NUM(80) } },
          { kind: 'block', type: 'k230_vision_find_color' },
          { kind: 'block', type: 'k230_vision_color_result' },
          { kind: 'block', type: 'k230_vision_qrcode' },
          { kind: 'block', type: 'k230_vision_code_text' },
          { kind: 'block', type: 'k230_vision_find_shape' },
          { kind: 'block', type: 'k230_cam_cleanup' }
        ]
      },
      {
        kind: 'category', name: '🤖 AI视觉(KPU)', colour: '#0891B2',
        contents: [
          { kind: 'block', type: 'k230_ai_pipeline_init' },
          { kind: 'block', type: 'k230_ai_load_model' },
          { kind: 'block', type: 'k230_ai_run_frame' },
          { kind: 'block', type: 'k230_ai_usb_stream' },
          { kind: 'block', type: 'k230_ai_detected' },
          { kind: 'block', type: 'k230_ai_result_count' },
          { kind: 'block', type: 'k230_ai_cleanup' }
        ]
      },
      {
        kind: 'category', name: '📶 WiFi 与物联网', colour: '#6366F1',
        contents: [
          { kind: 'block', type: 'k230_wifi_config' },
          { kind: 'block', type: 'k230_wifi_connect' },
          { kind: 'block', type: 'k230_wifi_isconnected' },
          { kind: 'block', type: 'k230_wifi_ip' },
          { kind: 'block', type: 'k230_wifi_reconnect_check' },
          { kind: 'block', type: 'k230_mqtt_connect' },
          { kind: 'block', type: 'k230_mqtt_publish', inputs: { TOPIC: TXT('/public/01Studio/1'), MSG: TXT('Hello 01Studio!') } },
          { kind: 'block', type: 'k230_mqtt_subscribe', inputs: { TOPIC: TXT('/public/01Studio/2') } },
          { kind: 'block', type: 'k230_http_request', inputs: { PATH: TXT('/api/commands?device_id=kp05') } },
          { kind: 'block', type: 'k230_socket_tcp_send', inputs: { IP: TXT('192.168.1.100'), PORT: NUM(8080), DATA: TXT('Hello K230') } }
        ]
      },
      {
        kind: 'category', name: '🕐 时钟与对时', colour: '#0D9488',
        contents: [
          { kind: 'block', type: 'k230_ntp_sync' },
          { kind: 'block', type: 'k230_rtc_get_str' },
          { kind: 'block', type: 'k230_rtc_get_part' },
          { kind: 'block', type: 'k230_rtc_recover' },
          { kind: 'block', type: 'k230_rtc_save' }
        ]
      },
      {
        kind: 'category', name: '💾 文件与存储', colour: '#14B8A6',
        contents: [
          { kind: 'block', type: 'mp_file_write', inputs: { PATH: TXT('/sdcard/log.txt'), CONTENT: TXT('hello\n') } },
          { kind: 'block', type: 'mp_file_read', inputs: { PATH: TXT('/sdcard/log.txt') } },
          { kind: 'block', type: 'k230_file_exists', inputs: { PATH: TXT('/sdcard/data.csv') } },
          { kind: 'block', type: 'mp_file_readlines', inputs: { PATH: TXT('/sdcard/log.txt') } },
          { kind: 'block', type: 'mp_os_listdir', inputs: { PATH: TXT('/sdcard') } },
          { kind: 'block', type: 'mp_os_op', inputs: { PATH: TXT('/sdcard/tmp.txt') } }
        ]
      },
      {
        kind: 'category', name: '🔌 串口与总线', colour: '#0EA5E9',
        contents: [
          { kind: 'block', type: 'k230_i2c_init' },
          { kind: 'block', type: 'eco_generic_i2c_read' },
          { kind: 'block', type: 'k230_uart_init' },
          { kind: 'block', type: 'k230_uart_write', inputs: { DATA: TXT('Hello 01Studio!') } },
          { kind: 'block', type: 'k230_uart_read' }
        ]
      },
      {
        kind: 'category', name: '📋 列表与集合', colour: '#7C3AED',
        contents: [
          { kind: 'block', type: 'mp_list_empty' },
          { kind: 'block', type: 'lists_create_with' },
          { kind: 'block', type: 'lists_length' },
          { kind: 'block', type: 'lists_getIndex' },
          { kind: 'block', type: 'lists_setIndex' },
          { kind: 'block', type: 'mp_list_append' },
          { kind: 'block', type: 'mp_list_insert', inputs: { IDX: NUM(0) } },
          { kind: 'block', type: 'mp_list_pop', inputs: { IDX: NUM(-1) } },
          { kind: 'block', type: 'mp_list_remove' },
          { kind: 'block', type: 'mp_list_sort' },
          { kind: 'block', type: 'mp_list_stats' },
          { kind: 'block', type: 'mp_list_index_count', inputs: { ITEM: NUM(0) } },
          { kind: 'block', type: 'mp_list_clear' },
          { kind: 'block', type: 'mp_slice', inputs: { START: NUM(0), END: NUM(4) } },
          { kind: 'block', type: 'mp_tuple_pair', inputs: { A: NUM(0), B: NUM(0) } },
          { kind: 'block', type: 'mp_set_from' }
        ]
      },
      {
        kind: 'category', name: '🗂️ 字典与 JSON', colour: '#6D28D9',
        contents: [
          { kind: 'block', type: 'mp_dict_empty' },
          { kind: 'block', type: 'mp_dict_set', inputs: { KEY: TXT('temp'), VAL: NUM(25) } },
          { kind: 'block', type: 'mp_dict_get', inputs: { KEY: TXT('temp'), DEF: NUM(0) } },
          { kind: 'block', type: 'mp_dict_has_key', inputs: { KEY: TXT('temp') } },
          { kind: 'block', type: 'mp_dict_del', inputs: { KEY: TXT('temp') } },
          { kind: 'block', type: 'mp_dict_clear' },
          { kind: 'block', type: 'mp_dict_view' },
          { kind: 'block', type: 'mp_json_dumps' },
          { kind: 'block', type: 'mp_json_loads', inputs: { TEXT: TXT('{"id":"pump1","action":"on"}') } }
        ]
      },
      {
        kind: 'category', name: '🧰 底层系统', colour: '#0F766E',
        contents: [
          { kind: 'block', type: 'mp_bitwise', inputs: { A: NUM(1), B: NUM(8) } },
          { kind: 'block', type: 'mp_bit_not', inputs: { VAL: NUM(0) } },
          { kind: 'block', type: 'mp_bytes_literal' },
          { kind: 'block', type: 'mp_bytes_decode' },
          { kind: 'block', type: 'mp_bytes_to_int' },
          { kind: 'block', type: 'mp_bytearray_new', inputs: { LEN: NUM(48) } },
          { kind: 'block', type: 'mp_slice', inputs: { START: NUM(0), END: NUM(4) } },
          { kind: 'block', type: 'mp_none_literal' },
          { kind: 'block', type: 'mp_is_none' },
          { kind: 'block', type: 'mp_in_container' },
          { kind: 'block', type: 'mp_isinstance' },
          { kind: 'block', type: 'mp_enumerate' },
          { kind: 'block', type: 'mp_import' },
          { kind: 'block', type: 'mp_from_import' },
          { kind: 'block', type: 'mp_global_var' },
          { kind: 'block', type: 'mp_gc_collect' },
          { kind: 'block', type: 'mp_gc_mem_free' },
          { kind: 'block', type: 'mp_ticks_ms' },
          { kind: 'block', type: 'mp_ticks_us' },
          { kind: 'block', type: 'mp_ticks_diff' },
          { kind: 'block', type: 'mp_machine_reset' },
          { kind: 'block', type: 'mp_timer_periodic', inputs: { PERIOD: NUM(1000) } },
          { kind: 'block', type: 'mp_thread_start' },
          { kind: 'block', type: 'mp_wdt_init' },
          { kind: 'block', type: 'mp_wdt_feed' },
          { kind: 'block', type: 'k230_try_except' },
          { kind: 'block', type: 'mp_try_except_finally' },
          { kind: 'block', type: 'mp_raise_err', inputs: { MSG: TXT('发生错误') } },
          { kind: 'block', type: 'k230_raw_code' }
        ]
      },

      { kind: 'sep' },

      // ==================== 第四层：官方教学案例库 ====================
      {
        kind: 'category', name: '📚 教学案例库', colour: '#059669',
        contents: [
          { kind: 'label', text: '🤖 AI 视觉与板载实验（免外接元器件）', 'web-class': 'k230-flyout-section-label' },
          { kind: 'button', text: '▶ ⑬ AI视觉：KPU 实时人脸检测', callbackKey: 'load_ex_ai_face_detect', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑭ AI视觉：KPU 老人跌倒检测报警', callbackKey: 'load_ex_ai_falldown_alarm', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑮ AI视觉：KPU 手掌检测蓝灯交互', callbackKey: 'load_ex_ai_hand_gesture', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑯ AI视觉：KPU 车牌检测识别', callbackKey: 'load_ex_ai_licence_plate', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑰ AI视觉：YOLOv8n 物体实时检测', callbackKey: 'load_ex_ai_yolov8_object', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑱ 基础实验：芯片温度与 WAV 播报', callbackKey: 'load_ex_audio_temp_monitor', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ① 入门：板载蓝灯闪烁 (GPIO52)', callbackKey: 'load_ex_blink_led', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑨ 物联网：WiFi + MQTT 远程上报', callbackKey: 'load_ex_mqtt_iot', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑩ 视觉：摄像头识别二维码', callbackKey: 'load_ex_vision_qrcode', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑪ 视觉：摄像头红色追踪报警', callbackKey: 'load_ex_vision_color', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'label', text: '🧩 传感器综合案例（载入时自动加载对应扩展）', 'web-class': 'k230-flyout-section-label' },
          { kind: 'button', text: '▶ ② 入门：十字路口红绿灯', callbackKey: 'load_ex_traffic_light', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ③ 声光：按键控制蜂鸣器与彩灯', callbackKey: 'load_ex_neopixel_buzzer', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ④ 传感：超声波感应垃圾桶 (舵机)', callbackKey: 'load_ex_smart_trashbin', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑤ 传感：人体红外感应夜灯 (RGB)', callbackKey: 'load_ex_pir_nightlight', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑥ 传感：OLED 桌面温湿度气象站', callbackKey: 'load_ex_oled_weather', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑦ 语音：智能中文播报电子门铃', callbackKey: 'load_ex_voice_doorbell', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑧ 小车：超声波智能避障四驱车', callbackKey: 'load_ex_smart_car', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑫ 综合专题：智慧农业全自动监测', callbackKey: 'load_ex_smart_farm', 'web-class': 'k230-example-flyout-btn' }
        ]
      },
      {
        kind: 'category', name: '📡 实时视觉案例', colour: '#6366F1',
        contents: [
          { kind: 'button', text: '▶ ① USB 图传：红色目标追踪回传（免模型）', callbackKey: 'load_ex_usb_cam_stream', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ② WiFi 图传：局域网高清 MJPEG 视频流', callbackKey: 'load_ex_wifi_mjpeg_stream', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ③ USB AI：KPU 实时人脸检测', callbackKey: 'load_ex_usb_ai_face', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ④ USB AI：KPU 老人跌倒检测报警', callbackKey: 'load_ex_usb_ai_falldown', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑤ USB AI：KPU 手掌与手势蓝灯交互', callbackKey: 'load_ex_usb_ai_hand', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑥ USB AI：KPU 车牌检测识别', callbackKey: 'load_ex_usb_ai_plate', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑦ USB AI：YOLOv8n 万物实时识别 (80类)', callbackKey: 'load_ex_usb_ai_yolov8', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑧ USB AI：人体骨骼姿态检测 (Pose)', callbackKey: 'load_ex_usb_ai_pose', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑨ USB AI：人脸关键点与表情趣味互动', callbackKey: 'load_ex_usb_ai_emotion', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑩ USB AI：口罩佩戴检测（需自备模型）', callbackKey: 'load_ex_usb_ai_mask', 'web-class': 'k230-example-flyout-btn' }
        ]
      }
  ];

  // v4.0: 动态扩展持久化与按需构建积木箱
  const EXT_STORAGE_KEY = 'k230_enabled_extensions_v1';
  let enabledExtensions = [];

  function loadEnabledExtensions() {
    try {
      const raw = localStorage.getItem(EXT_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed) && window.K230_EXTENSIONS) {
        enabledExtensions = parsed.filter((id) => !!window.K230_EXTENSIONS.byId(id));
        return;
      }
    } catch (_) {}
    enabledExtensions = [];
  }

  function saveEnabledExtensions() {
    try {
      localStorage.setItem(EXT_STORAGE_KEY, JSON.stringify(enabledExtensions));
    } catch (_) {}
  }

  function buildToolbox() {
    const contents = BASE_TOOLBOX_CONTENTS.slice();
    if (window.K230_EXTENSIONS && enabledExtensions.length > 0) {
      contents.push({ kind: 'sep' });
      enabledExtensions.forEach((id) => {
        const ext = window.K230_EXTENSIONS.byId(id);
        if (ext) {
          contents.push({
            kind: 'category',
            name: ext.categoryName,
            colour: ext.colour,
            contents: ext.blocks
          });
        }
      });
    }
    return { kind: 'categoryToolbox', contents };
  }

  loadEnabledExtensions();
  let activeToolbox = buildToolbox();

  // 自定义高颜值亮色 & 暗色 Zelos 主题
  const lightTheme = Blockly.Theme.defineTheme('k230Light', {
    base: Blockly.Themes.Zelos,
    blockStyles: {
      logic_blocks:     { colourPrimary: '#4C97FF', colourSecondary: '#7AB4FF', colourTertiary: '#3373CC' },
      loop_blocks:      { colourPrimary: '#FFAB19', colourSecondary: '#FFC154', colourTertiary: '#CF8B17' },
      math_blocks:      { colourPrimary: '#59C059', colourSecondary: '#7FD17F', colourTertiary: '#389438' },
      text_blocks:      { colourPrimary: '#9966FF', colourSecondary: '#B38CFF', colourTertiary: '#774DCB' },
      list_blocks:      { colourPrimary: '#7C3AED', colourSecondary: '#9D6CF2', colourTertiary: '#5B21B6' },
      variable_blocks:  { colourPrimary: '#FF8C1A', colourSecondary: '#FFA954', colourTertiary: '#DB6E00' },
      procedure_blocks: { colourPrimary: '#FF6680', colourSecondary: '#FF8CA0', colourTertiary: '#FF3355' }
    },
    componentStyles: {
      workspaceBackgroundColour: '#f4f6fa',
      toolboxBackgroundColour: '#ffffff',
      toolboxForegroundColour: '#1e293b',
      flyoutBackgroundColour: '#f8fafc',
      flyoutForegroundColour: '#1e293b',
      flyoutOpacity: 0.96,
      scrollbarColour: '#cbd5e1',
      insertionMarkerColour: '#3b82f6',
      insertionMarkerOpacity: 0.35
    },
    fontStyle: {
      family: '"Microsoft YaHei UI", "PingFang SC", sans-serif',
      weight: '600',
      size: 14
    }
  });

  const darkTheme = Blockly.Theme.defineTheme('k230Dark', {
    base: Blockly.Themes.Zelos,
    blockStyles: {
      logic_blocks:     { colourPrimary: '#4C97FF', colourSecondary: '#7AB4FF', colourTertiary: '#3373CC' },
      loop_blocks:      { colourPrimary: '#FFAB19', colourSecondary: '#FFC154', colourTertiary: '#CF8B17' },
      math_blocks:      { colourPrimary: '#59C059', colourSecondary: '#7FD17F', colourTertiary: '#389438' },
      text_blocks:      { colourPrimary: '#9966FF', colourSecondary: '#B38CFF', colourTertiary: '#774DCB' },
      list_blocks:      { colourPrimary: '#7C3AED', colourSecondary: '#9D6CF2', colourTertiary: '#5B21B6' },
      variable_blocks:  { colourPrimary: '#FF8C1A', colourSecondary: '#FFA954', colourTertiary: '#DB6E00' },
      procedure_blocks: { colourPrimary: '#FF6680', colourSecondary: '#FF8CA0', colourTertiary: '#FF3355' }
    },
    componentStyles: {
      workspaceBackgroundColour: '#0b1120',
      toolboxBackgroundColour: '#111827',
      toolboxForegroundColour: '#e2e8f0',
      flyoutBackgroundColour: '#1e293b',
      flyoutForegroundColour: '#e2e8f0',
      flyoutOpacity: 0.96,
      scrollbarColour: '#334155',
      insertionMarkerColour: '#38bdf8',
      insertionMarkerOpacity: 0.4
    },
    fontStyle: {
      family: '"Microsoft YaHei UI", "PingFang SC", sans-serif',
      weight: '600',
      size: 14
    }
  });

  // 注入 Blockly 工作区 (Zelos 现代圆润积木)
  const workspace = Blockly.inject('blocklyDiv', {
    toolbox: activeToolbox,
    renderer: 'apple_glass',
    theme: lightTheme,
    media: 'vendor/blockly/media/',
    grid: { spacing: 22, length: 2, colour: '#cbd5e1', snap: true },
    zoom: { controls: true, wheel: true, startScale: 1.15, maxScale: 1.8, minScale: 0.4, scaleSpeed: 1.12 },
    trashcan: true,
    move: { scrollbars: true, drag: true, wheel: true }
  });


  // v4.0: 商业级左侧分类栏（支持动态添加/移除元器件扩展后即时重绘同色系圆点与高亮）
  function enhanceToolboxCategoryPills(tbConfig) {
    function hexToRgb(hex) {
      const m = (hex || '#3b82f6').replace('#', '');
      const n = parseInt(m.length === 3 ? m.split('').map(c => c + c).join('') : m, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const catMeta = ((tbConfig || activeToolbox).contents || []).filter(c => c.kind === 'category');
    const domCats = document.querySelectorAll('.blocklyToolboxCategory');
    domCats.forEach((el, idx) => {
      const col = (catMeta[idx] && catMeta[idx].colour) ? catMeta[idx].colour : '#3b82f6';
      const [r, g, b] = hexToRgb(col);
      el.style.setProperty('--cat-color', col);
      el.style.setProperty('--cat-bg-hover', `rgba(${r}, ${g}, ${b}, 0.13)`);
      el.style.setProperty('--cat-bg-active', `rgba(${r}, ${g}, ${b}, 0.22)`);
      el.style.setProperty('--cat-bg-active-dark', `rgba(${r}, ${g}, ${b}, 0.30)`);
      el.style.setProperty('--cat-border-active', `rgba(${r}, ${g}, ${b}, 0.65)`);
      el.style.setProperty('--cat-dot-glow', `rgba(${r}, ${g}, ${b}, 0.24)`);
      el.style.borderLeft = 'none';
      let dot = el.querySelector('.k230-cat-dot');
      if (!dot) {
        dot = document.createElement('span');
        dot.className = 'k230-cat-dot';
        el.insertBefore(dot, el.firstChild);
      }
      dot.style.backgroundColor = col;
    });
  }
  enhanceToolboxCategoryPills(activeToolbox);

  // v4.2: 现代化自定义输入/确认弹窗（替代 WinXP 原生 prompt/confirm/alert）
  const k230Dialog = (() => {
    const modal = document.getElementById('k230DialogModal');
    const iconEl = document.getElementById('k230DialogIcon');
    const titleEl = document.getElementById('k230DialogTitle');
    const descEl = document.getElementById('k230DialogDesc');
    const chipsEl = document.getElementById('k230DialogChips');
    const inputWrap = document.getElementById('k230DialogInputWrap');
    const inputEl = document.getElementById('k230DialogInput');
    const errEl = document.getElementById('k230DialogError');
    const okBtn = document.getElementById('k230DialogOk');
    const cancelBtn = document.getElementById('k230DialogCancel');
    let resolver = null;

    function close(val) {
      if (!modal) return;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      const fn = resolver;
      resolver = null;
      if (fn) fn(val);
    }

    function open(opts) {
      return new Promise((resolve) => {
        if (!modal) { resolve(opts.mode === 'prompt' ? opts.defaultValue || '' : true); return; }
        resolver = resolve;
        const mode = opts.mode || 'prompt';
        iconEl.textContent = opts.icon || (mode === 'confirm' ? '🗑️' : mode === 'alert' ? 'ℹ️' : '📦');
        titleEl.textContent = opts.title || '输入';
        descEl.textContent = opts.desc || '';
        descEl.style.display = opts.desc ? '' : 'none';
        errEl.hidden = true;
        okBtn.textContent = opts.okText || '确定';
        okBtn.classList.toggle('danger', !!opts.danger);
        cancelBtn.style.display = mode === 'alert' ? 'none' : '';

        if (opts.chips && opts.chips.length) {
          chipsEl.hidden = false;
          chipsEl.innerHTML = '';
          opts.chips.forEach((name) => {
            const c = document.createElement('button');
            c.type = 'button';
            c.className = 'k230-dialog-chip' + (name === opts.defaultValue ? ' active' : '');
            c.textContent = name;
            c.addEventListener('click', () => {
              inputEl.value = name;
              chipsEl.querySelectorAll('.k230-dialog-chip').forEach((x) => x.classList.toggle('active', x === c));
              inputEl.focus();
            });
            chipsEl.appendChild(c);
          });
        } else {
          chipsEl.hidden = true;
          chipsEl.innerHTML = '';
        }

        if (mode === 'prompt') {
          inputWrap.style.display = '';
          inputEl.value = opts.defaultValue || '';
          inputEl.placeholder = opts.placeholder || '请输入名称...';
        } else {
          inputWrap.style.display = 'none';
        }

        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        setTimeout(() => {
          if (mode === 'prompt') { inputEl.focus(); inputEl.select(); }
          else okBtn.focus();
        }, 20);
      });
    }

    if (okBtn) {
      okBtn.addEventListener('click', () => {
        if (inputWrap.style.display !== 'none') {
          const val = inputEl.value.trim();
          if (!val) {
            errEl.textContent = '名称不能为空';
            errEl.hidden = false;
            inputEl.focus();
            return;
          }
          close(val);
        } else {
          close(true);
        }
      });
    }
    if (cancelBtn) cancelBtn.addEventListener('click', () => close(inputWrap.style.display !== 'none' ? null : false));
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) close(inputWrap.style.display !== 'none' ? null : false); });
    if (inputEl) {
      inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); okBtn.click(); }
        else if (e.key === 'Escape') { e.preventDefault(); cancelBtn.click(); }
      });
    }
    return { open };
  })();

  if (Blockly.dialog) {
    if (Blockly.dialog.setPrompt) {
      Blockly.dialog.setPrompt((message, defaultValue, callback) => {
        k230Dialog.open({
          mode: 'prompt',
          icon: '📦',
          title: '创建变量',
          desc: message || '请输入变量名称（推荐使用英文字母或中文）',
          defaultValue: defaultValue || '',
          placeholder: '例如：count、temp、speed'
        }).then((val) => { if (callback) callback(val); });
      });
    }
    if (Blockly.dialog.setConfirm) {
      Blockly.dialog.setConfirm((message, callback) => {
        k230Dialog.open({
          mode: 'confirm',
          icon: '⚠️',
          title: '请确认',
          desc: message || '',
          okText: '确定',
          danger: /删除/.test(message || '')
        }).then((ok) => { if (callback) callback(!!ok); });
      });
    }
    if (Blockly.dialog.setAlert) {
      Blockly.dialog.setAlert((message, callback) => {
        k230Dialog.open({
          mode: 'alert',
          icon: 'ℹ️',
          title: '提示',
          desc: message || ''
        }).then(() => { if (callback) callback(); });
      });
    }
  }

  // v4.2: 极简「📦 变量」动态抽屉（兼容 Blockly 13 getVariableMap API，无多余文字指引）
  function getWsVars(ws) {
    const vm = ws && ws.getVariableMap ? ws.getVariableMap() : null;
    if (vm && vm.getAllVariables) return vm.getAllVariables();
    if (ws && ws.getAllVariables) return ws.getAllVariables();
    return [];
  }

  workspace.registerButtonCallback('k230_var_create', () => {
    Blockly.Variables.createVariableButtonHandler(workspace);
  });
  workspace.registerButtonCallback('k230_var_rename', async () => {
    const vars = getWsVars(workspace);
    if (!vars.length) { showToast('当前还没有变量'); return; }
    const names = vars.map((v) => v.name);
    let target = vars[0];
    if (vars.length > 1) {
      const pick = await k230Dialog.open({
        mode: 'prompt', icon: '✏️', title: '选择要重命名的变量',
        desc: '点击下方变量标签或输入变量名', chips: names, defaultValue: names[0], okText: '下一步'
      });
      if (!pick) return;
      target = vars.find((v) => v.name === pick.trim());
      if (!target) { showToast('未找到变量：' + pick.trim()); return; }
    }
    const oldName = target.name;
    const nextName = await k230Dialog.open({
      mode: 'prompt', icon: '✏️', title: '重命名变量',
      desc: `将变量「${oldName}」修改为新名称`, defaultValue: oldName, okText: '保存'
    });
    if (!nextName || !nextName.trim() || nextName.trim() === oldName) return;
    const vm = workspace.getVariableMap();
    if (vm && vm.renameVariable) vm.renameVariable(target, nextName.trim());
    else if (workspace.renameVariableById) workspace.renameVariableById(target.getId(), nextName.trim());
    const tb = workspace.getToolbox();
    if (tb && tb.refreshSelection) tb.refreshSelection();
    showToast(`已将变量「${oldName}」重命名为「${nextName.trim()}」`);
  });
  workspace.registerButtonCallback('k230_var_delete', async () => {
    const vars = getWsVars(workspace);
    if (!vars.length) { showToast('当前没有可删除的变量'); return; }
    const names = vars.map((v) => v.name);
    let target = vars[0];
    if (vars.length > 1) {
      const pick = await k230Dialog.open({
        mode: 'prompt', icon: '🗑️', title: '选择要删除的变量',
        desc: '点击下方变量标签选择要删除的变量', chips: names, defaultValue: names[names.length - 1], okText: '下一步', danger: true
      });
      if (!pick) return;
      target = vars.find((v) => v.name === pick.trim());
      if (!target) { showToast('未找到变量：' + pick.trim()); return; }
    }
    const delName = target.name;
    const ok = await k230Dialog.open({
      mode: 'confirm', icon: '🗑️', title: '删除变量',
      desc: `确定删除变量「${delName}」及其在画布中的全部引用吗？`, okText: '确认删除', danger: true
    });
    if (!ok) return;
    const vm = workspace.getVariableMap();
    if (vm && vm.deleteVariable) vm.deleteVariable(target);
    else if (workspace.deleteVariableById) workspace.deleteVariableById(target.getId());
    const tb = workspace.getToolbox();
    if (tb && tb.refreshSelection) tb.refreshSelection();
    showToast(`已删除变量「${delName}」`);
  });

  workspace.registerToolboxCategoryCallback('K230_VARIABLE', (ws) => {
    const list = [
      { kind: 'button', text: '   ＋ 创建新变量   ', callbackKey: 'k230_var_create', 'web-class': 'k230-var-btn' }
    ];
    const vars = getWsVars(ws);
    if (vars.length > 0) {
      list.push({ kind: 'button', text: '   重命名变量   ', callbackKey: 'k230_var_rename', 'web-class': 'k230-var-sec-btn' });
      list.push({ kind: 'button', text: '   删除变量   ', callbackKey: 'k230_var_delete', 'web-class': 'k230-var-del-btn' });
      const firstVar = vars[0];
      list.push({ kind: 'block', type: 'variables_set', fields: { VAR: { id: firstVar.getId(), name: firstVar.name } }, inputs: { VALUE: NUM(0) } });
      list.push({ kind: 'block', type: 'math_change', fields: { VAR: { id: firstVar.getId(), name: firstVar.name } }, inputs: { DELTA: NUM(1) } });
      list.push({ kind: 'block', type: 'mp_var_aug_assign', fields: { VAR: { id: firstVar.getId(), name: firstVar.name } }, inputs: { VAL: NUM(1) } });
      list.push({ kind: 'block', type: 'mp_var_del', fields: { VAR: { id: firstVar.getId(), name: firstVar.name } } });
      list.push({ kind: 'block', type: 'mp_global_var', fields: { VAR: { id: firstVar.getId(), name: firstVar.name } } });
      vars.forEach((v) => {
        list.push({ kind: 'block', type: 'variables_get', fields: { VAR: { id: v.getId(), name: v.name } } });
      });
    }
    list.push({ kind: 'block', type: 'mp_type_of' });
    list.push({ kind: 'block', type: 'mp_isinstance' });
    list.push({ kind: 'block', type: 'mp_type_cast', inputs: { VAL: NUM(0) } });
    return list;
  });

  // v3.6: 在 Blockly.inject() 之后动态插入最高优先级样式表（#blocklyDiv ID 权重 + 小写主题类名），彻底终结白底白字
  (function injectPostBlocklyContrastFix() {
    if (typeof document === 'undefined' || !document.head) return;
    const st = document.createElement('style');
    st.id = 'k230-post-blockly-contrast-fix';
    st.textContent = `
      #blocklyDiv svg .blocklyDropdownText,
      #blocklyDiv svg .blocklyDropdownText tspan,
      #blocklyDiv svg .blocklyDropdownField text,
      #blocklyDiv svg .blocklyDropdownField > text.blocklyText,
      #blocklyDiv svg g:not(.math_number):not(.text) > .blocklyEditableField text,
      #blocklyDiv svg g:not(.math_number):not(.text) > .blocklyEditableField > text.blocklyText,
      #blocklyDiv svg .blocklyEditableText text,
      #blocklyDiv svg .blocklyField > rect ~ text,
      #blocklyDiv svg rect.blocklyFieldRect ~ text,
      #blocklyDiv svg rect.blocklyDropdownRect ~ text,
      #blocklyDiv svg rect ~ text.blocklyText,
      #blocklyDiv svg rect ~ text,
      #blocklyDiv .apple_glass-renderer.k230light-theme .blocklyDropdownText,
      #blocklyDiv .apple_glass-renderer.k230dark-theme .blocklyDropdownText,
      #blocklyDiv svg .blocklyDropdownField .blocklyDropdownArrow,
      #blocklyDiv svg .blocklyDropdownField tspan {
        fill: #0f172a !important;
        color: #0f172a !important;
        font-weight: 700 !important;
      }
      #blocklyDiv svg .blocklyDropdownField image {
        filter: brightness(0.22) contrast(1.4) !important;
      }
      #blocklyDiv svg .blocklyField > rect.blocklyFieldRect,
      #blocklyDiv svg .blocklyDropdownRect,
      #blocklyDiv svg .blocklyEditableField > rect,
      #blocklyDiv svg .blocklyEditableText > rect {
        fill: #ffffff !important;
        fill-opacity: 0.96 !important;
        stroke: rgba(15, 23, 42, 0.22) !important;
        stroke-width: 1.2px !important;
      }
      html body .blocklyDropDownDiv .blocklyMenuItemContent,
      html body .apple_glass-renderer.k230light-theme .blocklyDropDownDiv .blocklyMenuItemContent,
      html body .apple_glass-renderer .blocklyDropDownDiv .blocklyMenuItemContent {
        color: #0f172a !important;
      }
      html[data-theme="dark"] body .blocklyDropDownDiv .blocklyMenuItemContent,
      html[data-theme="dark"] body .apple_glass-renderer.k230dark-theme .blocklyDropDownDiv .blocklyMenuItemContent {
        color: #f8fafc !important;
      }
    `;
    document.head.appendChild(st);
  })();

  let currentCode = '';

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function highlightPython(code) {
    const escaped = escapeHtml(code);
    return escaped.split('\n').map((line) => {
      const cmtIdx = line.indexOf('#');
      let body = line, cmt = '';
      if (cmtIdx !== -1 && !line.slice(0, cmtIdx).includes('"') && !line.slice(0, cmtIdx).includes("'")) {
        body = line.slice(0, cmtIdx);
        cmt = `<span class="py-cmt">${line.slice(cmtIdx)}</span>`;
      }
      body = body.replace(
        /(&quot;[^&]*?&quot;|'[^']*?'|"[^"]*?")|\b(import|from|as|def|class|if|elif|else|while|for|in|try|except|finally|raise|return|pass|break|continue|and|or|not|is|True|False|None|global|with|del|lambda)\b|\b(\d+(?:\.\d+)?)\b/g,
        (m, strTok, kwTok, numTok) => {
          if (strTok) return `<span class="py-str">${strTok}</span>`;
          if (kwTok) return `<span class="py-kw">${kwTok}</span>`;
          if (numTok) return `<span class="py-num">${numTok}</span>`;
          return m;
        }
      );
      return body + cmt;
    }).join('\n');
  }

  function refreshCode() {
    const header =
`# -*- coding: utf-8 -*-
# Generated by K230Blockly Studio v4.2 (01Studio CanMV K230)
# 教程参考: https://wiki.01studio.cc/docs/canmv_k230

`;
    const body = python.pythonGenerator.workspaceToCode(workspace);
    currentCode = header + body;
    document.getElementById('codeOutput').innerHTML = highlightPython(currentCode);
    const lines = currentCode.split('\n').length;
    document.getElementById('codeStats').textContent = `${lines} 行 · CanMV K230 MicroPython`;
  }

  workspace.addChangeListener(refreshCode);

  function showToast(msg) {
    window.showToast = showToast;
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function loadExample(key) {
    const ex = window.K230_EXAMPLES && window.K230_EXAMPLES[key];
    if (!ex) return;
    const autoAdded = ensureExtensionsForWorkspace(ex.workspace);
    workspace.clear();
    Blockly.serialization.workspaces.load(ex.workspace, workspace);
    workspace.scrollCenter();
    refreshCode();
    if (autoAdded.length > 0) {
      showToast('已加载例程：' + ex.title + '（已自动启用 ' + autoAdded.join('、') + ' 扩展）');
    } else {
      showToast('已加载例程：' + ex.title);
    }
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
    if (key.startsWith('usb_') && window.K230CameraViewer) {
      window.K230CameraViewer.open('usb');
    } else if (key === 'wifi_mjpeg_stream' && window.K230CameraViewer) {
      window.K230CameraViewer.open('wifi');
    }
  }

  // 顶部按钮事件
  // v3.7: 将全部 12 套教学案例注册为左侧「🌱 专题与案例」抽屉一键载入按钮
  Object.keys(window.K230_EXAMPLES || {}).forEach((exKey) => {
    workspace.registerButtonCallback('load_ex_' + exKey, () => {
      loadExample(exKey);
      if (!flyoutPinned) {
        const tb = workspace.getToolbox();
        if (tb) tb.clearSelection();
      }
    });
  });

  // v3.9: 统一顶部二级下拉菜单交互（文件 ▾ / 资料库 ▾ / 工具 ▾）
  const allDropdownPairs = [
    { wrap: document.getElementById('fileMenuDropdown'), btn: document.getElementById('btnFileMenu'), menu: document.getElementById('fileDropdownMenu') },
    { wrap: document.getElementById('docsMenuDropdown'), btn: document.getElementById('btnDocsMenu'), menu: document.getElementById('docsDropdownMenu') },
    { wrap: document.getElementById('toolsMenuDropdown'), btn: document.getElementById('btnToolsMenu'), menu: document.getElementById('toolsDropdownMenu') }
  ].filter(p => p.wrap && p.btn && p.menu);

  function closeAllTopDropdowns(exceptWrap) {
    allDropdownPairs.forEach(p => {
      if (p.wrap !== exceptWrap) p.wrap.classList.remove('open');
    });
  }

  allDropdownPairs.forEach(({ wrap, btn, menu }) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !wrap.classList.contains('open');
      closeAllTopDropdowns(wrap);
      if (willOpen) {
        const r = btn.getBoundingClientRect();
        menu.style.top = (r.bottom + 8) + 'px';
        menu.style.left = Math.min(r.left, window.innerWidth - 220) + 'px';
      }
      wrap.classList.toggle('open', willOpen);
    });
    wrap.querySelectorAll('.tb-menu-item').forEach((item) => {
      item.addEventListener('click', () => wrap.classList.remove('open'));
    });
  });
  document.addEventListener('click', (e) => {
    if (!allDropdownPairs.some(p => p.wrap.contains(e.target))) {
      closeAllTopDropdowns(null);
    }
  });

  // v4.2: 极简单图钉图标（精准内嵌于二级菜单右上角）
  let flyoutPinned = false;
  const flyoutPinDock = document.getElementById('flyoutPinDock');
  const btnPinFlyout = document.getElementById('btnPinFlyout');
  const mainEditorPaneEl = document.getElementById('mainEditorPane');

  function syncFlyoutPinDockPosition() {
    if (!flyoutPinDock || !mainEditorPaneEl) return;
    if (editorMode === 'code') {
      flyoutPinDock.classList.remove('visible');
      mainEditorPaneEl.classList.remove('flyout-header-open');
      return;
    }
    const tb = workspace.getToolbox();
    const flyout = tb ? tb.getFlyout() : null;
    const isOpen = !!(flyout && flyout.isVisible && flyout.isVisible());
    if (!isOpen) {
      flyoutPinDock.classList.remove('visible');
      flyoutPinDock.setAttribute('aria-hidden', 'true');
      mainEditorPaneEl.classList.remove('flyout-header-open');
      return;
    }
    const paneRect = mainEditorPaneEl.getBoundingClientRect();
    const flySvg = document.querySelector('#blocklyDiv svg.blocklyFlyout');
    if (flySvg) {
      const r = flySvg.getBoundingClientRect();
      if (r.width > 40) {
        const rightInPane = Math.min(r.right - paneRect.left, paneRect.width - 6);
        const leftPos = Math.max(8, rightInPane - 38);
        flyoutPinDock.style.left = leftPos + 'px';
        flyoutPinDock.style.top = '6px';
        flyoutPinDock.classList.add('visible');
        flyoutPinDock.setAttribute('aria-hidden', 'false');
        mainEditorPaneEl.classList.add('flyout-header-open');
        return;
      }
    }
    flyoutPinDock.classList.remove('visible');
    mainEditorPaneEl.classList.remove('flyout-header-open');
  }

  function applyFlyoutPinState(pinned) {
    flyoutPinned = !!pinned;
    const tb = workspace.getToolbox();
    const flyout = tb ? tb.getFlyout() : null;
    if (flyout) flyout.autoClose = !flyoutPinned;
    if (btnPinFlyout) {
      btnPinFlyout.classList.toggle('pinned', flyoutPinned);
      btnPinFlyout.title = flyoutPinned ? '已钉住积木区（点击恢复自动收起）' : '钉住积木区';
    }
    setTimeout(syncFlyoutPinDockPosition, 30);
  }

  if (flyoutPinDock) {
    ['pointerdown', 'mousedown', 'touchstart'].forEach((evtName) => {
      flyoutPinDock.addEventListener(evtName, (e) => e.stopPropagation());
    });
  }
  if (btnPinFlyout) {
    btnPinFlyout.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      applyFlyoutPinState(!flyoutPinned);
      showToast(flyoutPinned ? '已钉住积木区' : '已取消钉住');
    });
  }

  workspace.addChangeListener((ev) => {
    if (ev && (ev.type === Blockly.Events.TOOLBOX_ITEM_SELECT || ev.type === Blockly.Events.CLICK || ev.type === Blockly.Events.VIEWPORT_CHANGE)) {
      setTimeout(syncFlyoutPinDockPosition, 25);
    }
  });
  window.addEventListener('resize', () => setTimeout(syncFlyoutPinDockPosition, 40));

  // v3.8: 图形化积木 <-> MicroPython 代码双模式无缝切换
  let editorMode = 'blocks'; // 'blocks' | 'code'
  let codeManuallyEdited = false;
  const btnModeBlocks = document.getElementById('btnModeBlocks');
  const btnModeCode = document.getElementById('btnModeCode');
  const blocklyDivEl = document.getElementById('blocklyDiv');
  const codeEditorPane = document.getElementById('codeEditorPane');
  const codeEditorTextarea = document.getElementById('codeEditorTextarea');
  const codeEditorLines = document.getElementById('codeEditorLines');
  const ceSyncBadge = document.getElementById('ceSyncBadge');
  const statusModeLabel = document.getElementById('statusModeLabel');

  function updateCodeEditorGutter() {
    if (!codeEditorTextarea || !codeEditorLines) return;
    const count = Math.max(1, (codeEditorTextarea.value || '').split('\n').length);
    let out = '';
    for (let i = 1; i <= count; i++) out += i + (i < count ? '\n' : '');
    codeEditorLines.textContent = out;
  }

  function syncBlocksToCodeEditor(force) {
    if (!codeEditorTextarea) return;
    if (force || !codeManuallyEdited) {
      codeEditorTextarea.value = currentCode || '';
      codeManuallyEdited = false;
      updateCodeEditorGutter();
      if (ceSyncBadge) {
        ceSyncBadge.textContent = '已与积木同步';
        ceSyncBadge.classList.remove('modified');
      }
    }
  }

  function setEditorMode(mode) {
    editorMode = mode === 'code' ? 'code' : 'blocks';
    const isCode = editorMode === 'code';
    if (btnModeBlocks) btnModeBlocks.classList.toggle('active', !isCode);
    if (btnModeCode) btnModeCode.classList.toggle('active', isCode);
    if (blocklyDivEl) blocklyDivEl.style.visibility = isCode ? 'hidden' : 'visible';
    const extDockBtn = document.getElementById('btnOpenExtensionsDock');
    if (extDockBtn) extDockBtn.hidden = isCode;
    if (codeEditorPane) codeEditorPane.hidden = !isCode;
    if (statusModeLabel) statusModeLabel.textContent = isCode ? '代码编写模式' : '图形化模式';

    if (isCode) {
      if (flyoutPinDock) flyoutPinDock.classList.remove('visible');
      syncBlocksToCodeEditor(false);
      currentCode = codeEditorTextarea ? codeEditorTextarea.value : currentCode;
      codeOutput.textContent = currentCode;
      codeStats.textContent = `${currentCode.split('\n').length} 行 · 代码模式`;
      if (codeEditorTextarea) codeEditorTextarea.focus();
    } else {
      Blockly.svgResize(workspace);
      refreshCode();
      setTimeout(syncFlyoutPinDockPosition, 40);
    }
  }

  if (btnModeBlocks) btnModeBlocks.addEventListener('click', () => setEditorMode('blocks'));
  if (btnModeCode) btnModeCode.addEventListener('click', () => setEditorMode('code'));

  if (codeEditorTextarea) {
    codeEditorTextarea.addEventListener('input', () => {
      codeManuallyEdited = true;
      currentCode = codeEditorTextarea.value;
      codeOutput.textContent = currentCode;
      codeStats.textContent = `${currentCode.split('\n').length} 行 · 代码模式`;
      updateCodeEditorGutter();
      if (ceSyncBadge) {
        ceSyncBadge.textContent = '已手动编辑';
        ceSyncBadge.classList.add('modified');
      }
    });
    codeEditorTextarea.addEventListener('scroll', () => {
      if (codeEditorLines) codeEditorLines.scrollTop = codeEditorTextarea.scrollTop;
    });
    codeEditorTextarea.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = codeEditorTextarea.selectionStart;
        const end = codeEditorTextarea.selectionEnd;
        const v = codeEditorTextarea.value;
        codeEditorTextarea.value = v.substring(0, s) + '    ' + v.substring(end);
        codeEditorTextarea.selectionStart = codeEditorTextarea.selectionEnd = s + 4;
        codeEditorTextarea.dispatchEvent(new Event('input'));
      }
    });
  }

  const btnSyncFromBlocks = document.getElementById('btnSyncFromBlocks');
  if (btnSyncFromBlocks) {
    btnSyncFromBlocks.addEventListener('click', () => {
      const fromBlocks = Blockly.Python.workspaceToCode(workspace);
      currentCode = fromBlocks;
      syncBlocksToCodeEditor(true);
      codeOutput.textContent = currentCode;
      codeStats.textContent = `${currentCode.split('\n').length} 行 · 代码模式`;
      showToast('已从图形化积木重新同步代码');
    });
  }

  const btnFormatIndent = document.getElementById('btnFormatIndent');
  if (btnFormatIndent && codeEditorTextarea) {
    btnFormatIndent.addEventListener('click', () => {
      codeEditorTextarea.value = codeEditorTextarea.value.replace(/\t/g, '    ');
      codeEditorTextarea.dispatchEvent(new Event('input'));
      showToast('已将缩进统一为 4 空格');
    });
  }

  const btnClearEditor = document.getElementById('btnClearEditor');
  if (btnClearEditor && codeEditorTextarea) {
    btnClearEditor.addEventListener('click', () => {
      if (confirm('确定清空当前代码编辑器内容吗？')) {
        codeEditorTextarea.value = '';
        codeEditorTextarea.dispatchEvent(new Event('input'));
      }
    });
  }

  document.getElementById('btnNew').addEventListener('click', () => {
    if (confirm('确定清空当前画布并新建空白工程吗？')) {
      workspace.clear();
      refreshCode();
      showToast('已新建空白画布');
    }
  });

  document.getElementById('btnSave').addEventListener('click', () => {
    const state = Blockly.serialization.workspaces.save(workspace);
    downloadFile('k230_project.k230', JSON.stringify(state, null, 2), 'application/json');
    showToast('已导出图形化工程 k230_project.k230');
  });

  document.getElementById('btnOpen').addEventListener('click', () => {
    document.getElementById('fileInput').click();
  });

  document.getElementById('fileInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (file.name.toLowerCase().endsWith('.py')) {
        setEditorMode('code');
        if (codeEditorTextarea) {
          codeEditorTextarea.value = String(reader.result || '');
          codeEditorTextarea.dispatchEvent(new Event('input'));
        }
        showToast('已打开 Python 脚本：' + file.name);
        return;
      }
      try {
        const json = JSON.parse(reader.result);
        setEditorMode('blocks');
        ensureExtensionsForWorkspace(json);
        workspace.clear();
        Blockly.serialization.workspaces.load(json, workspace);
        refreshCode();
        showToast('已打开工程：' + file.name);
      } catch (err) {
        alert('工程文件格式无效：' + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  function exportPy() {
    downloadFile('main.py', currentCode, 'text/x-python;charset=utf-8');
    showToast('已导出 MicroPython 脚本 main.py');
  }

  document.getElementById('btnExportPy').addEventListener('click', exportPy);
  document.getElementById('btnDownloadPy2').addEventListener('click', exportPy);

  document.getElementById('btnCopyCode').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      showToast('代码已复制到剪贴板');
    } catch {
      showToast('复制失败，请手动选中代码复制');
    }
  });

  // 主题切换
  let isDark = false;
  document.getElementById('btnTheme').addEventListener('click', () => {
    isDark = !isDark;
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    workspace.setTheme(isDark ? darkTheme : lightTheme);
    document.getElementById('btnTheme').textContent = isDark ? '☀️' : '🌙';
  });

  // 右侧 Tab 切换
  document.querySelectorAll('.side-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.side-tab').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('panel-' + btn.dataset.tab).classList.add('active');
    });
  });

  // 拖拽调整右侧宽度
  const resizer = document.getElementById('resizer');
  const sidePane = document.getElementById('sidePane');
  // v4.2: 右侧栏上下拖拽分隔条（自由拉大主板图以看清排针孔位）
  (function initSideVerticalResizer() {
    const vResizer = document.getElementById('sideVResizer');
    const stageEl = document.getElementById('boardStage');
    const spEl = document.getElementById('sidePane');
    if (!vResizer || !stageEl || !spEl) return;
    try {
      const savedH = parseInt(localStorage.getItem('k230_board_stage_h') || '', 10);
      if (savedH >= 170 && savedH <= 640) stageEl.style.height = savedH + 'px';
    } catch (_) {}
    let vDrag = false;
    vResizer.addEventListener('mousedown', (e) => {
      e.preventDefault();
      vDrag = true;
      vResizer.classList.add('dragging');
      document.body.style.cursor = 'row-resize';
    });
    window.addEventListener('mousemove', (e) => {
      if (!vDrag) return;
      const rect = spEl.getBoundingClientRect();
      const maxH = Math.max(260, rect.height - 170);
      const nextH = Math.max(170, Math.min(maxH, Math.round(e.clientY - rect.top)));
      stageEl.style.height = nextH + 'px';
    });
    window.addEventListener('mouseup', () => {
      if (!vDrag) return;
      vDrag = false;
      vResizer.classList.remove('dragging');
      document.body.style.cursor = '';
      try { localStorage.setItem('k230_board_stage_h', String(parseInt(stageEl.style.height, 10) || 290)); } catch (_) {}
      window.dispatchEvent(new Event('resize'));
    });
  })();

  // v4.2: 电子基础动画课弹窗控制（资料库 ▾ → ⚡ 电子基础动画课）
  (function initElectronicsLabModal() {
    const btnOpen = document.getElementById('btnElectronicsLab');
    const modal = document.getElementById('electronicsModal');
    const btnClose = document.getElementById('btnCloseElectronics');
    if (!btnOpen || !modal) return;
    let ctrl = null;
    function openLab() {
      if (typeof closeAllDropdowns === 'function') closeAllDropdowns();
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      if (!ctrl && window.K230ElectronicsLab && window.K230ElectronicsLab.LabController) {
        ctrl = new window.K230ElectronicsLab.LabController({
          navEl: document.getElementById('elabNav'),
          canvas: document.getElementById('elabCanvas'),
          titleEl: document.getElementById('elabTitle'),
          analogyEl: document.getElementById('elabAnalogy'),
          summaryEl: document.getElementById('elabSummary'),
          takeawayEl: document.getElementById('elabTakeaway'),
          controlsEl: document.getElementById('elabControls')
        });
      }
      if (ctrl && ctrl.start) ctrl.start();
    }
    function closeLab() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      if (ctrl && ctrl.stop) ctrl.stop();
    }
    btnOpen.addEventListener('click', openLab);
    if (btnClose) btnClose.addEventListener('click', closeLab);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeLab(); });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeLab();
    });
  })();

  let dragging = false;
  resizer.addEventListener('mousedown', () => { dragging = true; document.body.style.cursor = 'col-resize'; });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const w = Math.max(300, Math.min(window.innerWidth * 0.6, window.innerWidth - e.clientX));
    sidePane.style.width = w + 'px';
    Blockly.svgResize(workspace);
  });
  window.addEventListener('mouseup', () => {
    if (dragging) { dragging = false; document.body.style.cursor = ''; Blockly.svgResize(workspace); }
  });
  window.addEventListener('resize', () => Blockly.svgResize(workspace));

  // ==================== 右上角：真实感 3D K230 主板舞台 & Web Serial 联动 ====================
  const serialLog = document.getElementById('serialLog');
  const errorDoctorBox = document.getElementById('errorDoctorBox');
  const statusPill = document.getElementById('serialStatus');
  const btnConnect = document.getElementById('btnConnect');
  const boardStage = document.getElementById('boardStage');
  const boardTip = document.getElementById('boardTip');
  const btnDemoConnect = document.getElementById('btnDemoConnect');
  let demoConnected = false;
  let serialBuffer = '';
  let lastDiagnosedKey = '';

  let board3d = null;
  try { if (window.K230Board3D) board3d = new window.K230Board3D(document.getElementById('board3dContainer')); } catch (e) { console.error('Board init error:', e); }

  // 3D 视角预设按钮
  document.querySelectorAll('.view-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.view-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (board3d) board3d.setView(btn.dataset.view);
    });
  });

  function updateBoardVisual(isConnected, statusText) {
    boardStage.setAttribute('data-connected', isConnected ? 'true' : 'false');
    statusPill.textContent = isConnected ? '已连接' : '未连接';
    statusPill.title = isConnected ? statusText : '尚未连接主板';
    statusPill.className = 'stage-pill ' + (isConnected ? 'pill-on' : 'pill-off');
    btnConnect.textContent = isConnected && K230Serial.isConnected() ? '🔌 断开主板' : '🔌 连接主板';
    btnConnect.classList.toggle('connected', isConnected);
    if (board3d) board3d.setConnected(isConnected);
    if (isConnected) {
      boardTip.textContent = '✅ CanMV K230 Type-C 已接入并点亮！点击顶部「▶ 运行」或「⚡ 烧录自启」即可执行。';
    } else {
      boardTip.textContent = '🖱️ 拖拽 360° 旋转主板、滚轮缩放；选针脚时对应 3D 金针会自动脉冲高亮！';
    }
  }

  function renderErrorDoctor(diagnoses) {
    if (!errorDoctorBox) return;
    if (!diagnoses || diagnoses.length === 0) {
      errorDoctorBox.hidden = true;
      errorDoctorBox.innerHTML = '';
      return;
    }
    errorDoctorBox.hidden = false;
    errorDoctorBox.innerHTML = diagnoses.slice(-2).map((d) => {
      const steps = String(d.tips || '').split('\n').filter(Boolean);
      const actBtn = d.action
        ? `<button type="button" class="doc-action-btn" data-doc-action="${escapeHtml(d.action.type)}">${escapeHtml(d.action.label)}</button>`
        : '';
      return `
      <div class="doc-card">
        <div class="doc-card-head">
          <span class="doc-card-title">🩺 报错诊断：${escapeHtml(d.zh)}</span>
          <button type="button" class="doc-dismiss-btn" title="关闭诊断提示">✕</button>
        </div>
        <div class="doc-card-en">${escapeHtml(d.en)}</div>
        <div class="doc-steps">
          ${steps.map((s) => `<div>${escapeHtml(s)}</div>`).join('')}
        </div>
        ${actBtn ? `<div class="doc-actions-row">${actBtn}</div>` : ''}
      </div>`;
    }).join('');

    errorDoctorBox.querySelectorAll('.doc-dismiss-btn').forEach((b) => {
      b.addEventListener('click', () => {
        errorDoctorBox.hidden = true;
        errorDoctorBox.innerHTML = '';
        lastDiagnosedKey = '';
      });
    });
    errorDoctorBox.querySelectorAll('.doc-action-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const act = b.dataset.docAction;
        if (act === 'deploy_libs') document.getElementById('btnFsDeployLibs')?.click();
        else if (act === 'soft_reset') { K230Serial.sendCtrlC(); setTimeout(() => K230Serial.sendCtrlD(), 180); showToast('🔄 已发送软复位清理主板内存'); }
        else if (act === 'kmodel_check') window.__k230OpenKmodelModal?.();
        else if (act === 'run_checker') document.getElementById('btnCheckCode')?.click();
      });
    });
  }

  K230Serial.init({
    onLog(text) {
      serialLog.textContent += text;
      serialLog.scrollTop = serialLog.scrollHeight;
      if (window.K230SerialPlotter && window.K230SerialPlotter.feedText) {
        window.K230SerialPlotter.feedText(text);
      }
      serialBuffer = (serialBuffer + text).slice(-2500);
      if (window.K230Checker && window.K230Checker.diagnoseSerialText) {
        const diags = window.K230Checker.diagnoseSerialText(serialBuffer);
        if (diags.length > 0) {
          const key = diags.map((d) => d.zh).join('|');
          if (key !== lastDiagnosedKey) {
            lastDiagnosedKey = key;
            renderErrorDoctor(diags);
            showToast('🩺 检测到英文报错，已自动生成中英对照排查指导！');
          }
        }
      }
    },
    onStatus(connected, label) {
      demoConnected = false;
      // keep compact SVG + 演示 label
      updateBoardVisual(connected, label || '已连接 (115200)');
      if (connected) { showToast('🎉 K230 主板已接入！Type-C 已点亮，可运行、烧录并管理板载文件'); refreshFileList(); }
    }
  });

  // 🎬 动图演示小窗口控制（60fps 循环动画 + 可一键进入互动体验模式）
  const demoAnimModal = document.getElementById('demoAnimModal');
  const demoAnimCanvas = document.getElementById('demoAnimCanvas');
  const demoScenePills = document.querySelectorAll('#demoScenePills .pf-pill');
  const demoAnimator = (window.K230DemoAnimator && demoAnimCanvas)
    ? new window.K230DemoAnimator(demoAnimCanvas, (idx) => {
        demoScenePills.forEach((b) => b.classList.toggle('active', Number(b.dataset.scene) === idx));
      })
    : null;

  function openDemoAnim() {
    demoAnimModal.classList.add('open');
    demoAnimModal.setAttribute('aria-hidden', 'false');
    if (demoAnimator) demoAnimator.start(0);
  }

  function closeDemoAnim() {
    demoAnimModal.classList.remove('open');
    demoAnimModal.setAttribute('aria-hidden', 'true');
    if (demoAnimator) demoAnimator.stop();
  }

  btnDemoConnect.addEventListener('click', openDemoAnim);
  document.getElementById('btnCloseDemoAnim').addEventListener('click', closeDemoAnim);
  document.getElementById('btnCloseDemoAnim2').addEventListener('click', closeDemoAnim);
  demoAnimModal.addEventListener('click', (e) => { if (e.target === demoAnimModal) closeDemoAnim(); });
  demoScenePills.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (demoAnimator) demoAnimator.jumpTo(Number(btn.dataset.scene));
    });
  });


  // ==================== 📌 专用 40-Pin 排针排序与功能浏览器 ====================
  const pinVisualGrid = document.getElementById('pinoutVisualGrid');
  const pinDetailCard = document.getElementById('pinoutDetailCard');
  const pinTableList = document.getElementById('pinoutTableList');
  const pinSearchInput = document.getElementById('pinSearchInput');
  let activePinFilter = 'ALL';
  let selectedPinNum = null;

  function matchesPinFilter(p, filter, kw) {
    if (filter === 'PWR') {
      if (p.type !== 'PWR5' && p.type !== 'PWR33' && p.type !== 'GND') return false;
    } else if (filter !== 'ALL') {
      const ok = p.type === filter || (p.alt && p.alt.includes(filter));
      if (!ok) return false;
    }
    if (kw) {
      const hay = `pin${p.pin} ${p.pin} ${p.label} ${p.role} ${p.warn || ''}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  }

  function selectPinDetail(p) {
    selectedPinNum = p.pin;
    if (board3d) board3d.highlightPin(p.pin);
    boardTip.textContent = `📌 3D 定位 Pin ${p.pin} (${p.label})：${p.role}`;
    pinDetailCard.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
        <span class="pt-badge" style="background:${window.K230_PINOUT.TYPE_COLORS[p.type] || '#64748b'}">Pin ${p.pin}</span>
        <strong>${escapeHtml(p.label)}</strong>
        <span style="font-size:11px;color:var(--text-muted)">${p.pin % 2 === 1 ? '左列(奇数)' : '右列(偶数)'}</span>
      </div>
      <div><strong>主要作用：</strong>${escapeHtml(p.role)}</div>
      ${p.warn ? `<div style="color:#dc2626;font-weight:600;margin-top:3px;">⚠️ 安全提醒：${escapeHtml(p.warn)}</div>` : ''}
    `;
    document.querySelectorAll('.pv-item').forEach((el) => {
      el.classList.toggle('active', Number(el.dataset.pin) === p.pin);
    });
  }

  function renderPinoutPanel() {
    if (!window.K230_PINOUT || !pinVisualGrid) return;
    const kw = (pinSearchInput.value || '').trim().toLowerCase();
    const pins = window.K230_PINOUT.PINS;
    const colors = window.K230_PINOUT.TYPE_COLORS;

    pinVisualGrid.innerHTML = '';
    pinTableList.innerHTML = '';

    pins.forEach((p) => {
      const matched = matchesPinFilter(p, activePinFilter, kw);
      const col = colors[p.type] || '#64748b';

      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = `pv-item ${matched ? '' : 'dim'} ${selectedPinNum === p.pin ? 'active' : ''}`;
      cell.dataset.pin = p.pin;
      cell.innerHTML = `<span class="pin-num">${p.pin}</span><span class="pin-dot" style="background:${col}"></span><span class="pin-lbl">${escapeHtml(p.label)}</span>`;
      cell.addEventListener('click', () => selectPinDetail(p));
      cell.addEventListener('mouseenter', () => {
        if (board3d) board3d.highlightPin(p.pin);
      });
      pinVisualGrid.appendChild(cell);

      if (matched) {
        const row = document.createElement('div');
        row.className = 'pt-row';
        row.innerHTML = `
          <span class="pt-badge" style="background:${col}">Pin ${p.pin}</span>
          <div>
            <div><strong>${escapeHtml(p.label)}</strong></div>
            <div style="color:var(--text-secondary)">${escapeHtml(p.role)}</div>
          </div>
        `;
        row.addEventListener('click', () => selectPinDetail(p));
        pinTableList.appendChild(row);
      }
    });
  }

  document.querySelectorAll('#pinFilterPills .pf-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#pinFilterPills .pf-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activePinFilter = btn.dataset.type;
      renderPinoutPanel();
    });
  });
  if (pinSearchInput) pinSearchInput.addEventListener('input', renderPinoutPanel);

  // ==================== 📌 商业级「结合主板实物」40-Pin 引脚图弹窗 ====================
  const pinoutModal = document.getElementById('pinoutModal');
  const pinoutModalLegend = document.getElementById('pinoutModalLegend');
  const pinoutModalDiagram = document.getElementById('pinoutModalDiagram');
  const pinoutModalFooter = document.getElementById('pinoutModalFooter');
  let modalPinFilter = 'ALL';
  let modalSelectedPin = null;

  function renderPinoutModal() {
    if (!window.K230PinoutDiagram || !pinoutModalDiagram) return;
    if (pinoutModalLegend && !pinoutModalLegend.dataset.ready) {
      pinoutModalLegend.dataset.ready = '1';
      window.K230PinoutDiagram.LEGEND.forEach((lg) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pinout-legend-pill' + (lg.key === modalPinFilter ? ' active' : '');
        b.dataset.key = lg.key;
        b.innerHTML = `<span class="pin-dot" style="background:${lg.color}"></span>${lg.label}`;
        b.addEventListener('click', () => {
          modalPinFilter = lg.key;
          pinoutModalLegend.querySelectorAll('.pinout-legend-pill').forEach((el) => {
            el.classList.toggle('active', el.dataset.key === modalPinFilter);
          });
          renderPinoutModal();
        });
        pinoutModalLegend.appendChild(b);
      });
    }
    window.K230PinoutDiagram.render(pinoutModalDiagram, {
      filter: modalPinFilter,
      selectedPin: modalSelectedPin,
      onSelect(info, isClick) {
        if (isClick) {
          modalSelectedPin = info.pin;
          if (board3d) board3d.highlightPin(info.pin);
          renderPinoutModal();
        }
        const col = (window.K230_PINOUT && window.K230_PINOUT.TYPE_COLORS[info.type]) || '#334155';
        pinoutModalFooter.innerHTML = `
          <div>
            <span class="pt-badge" style="background:${col};margin-right:8px;">Pin ${info.pin}</span>
            <strong>${escapeHtml(info.label)}</strong>（${info.pin % 2 === 1 ? '左列 · 奇数' : '右列 · 偶数'}）— ${escapeHtml(info.role)}
            ${info.warn ? `<span style="color:#dc2626;font-weight:700;margin-left:8px;">⚠️ ${escapeHtml(info.warn)}</span>` : ''}
          </div>
        `;
      }
    });
  }

  document.getElementById('btnPinoutModal').addEventListener('click', () => {
    renderPinoutModal();
    pinoutModal.classList.add('open');
    pinoutModal.setAttribute('aria-hidden', 'false');
  });
  function closePinoutModal() {
    pinoutModal.classList.remove('open');
    pinoutModal.setAttribute('aria-hidden', 'true');
  }
  document.getElementById('btnClosePinoutModal').addEventListener('click', closePinoutModal);
  pinoutModal.addEventListener('click', (e) => { if (e.target === pinoutModal) closePinoutModal(); });

  // ==================== 🛡️ 严谨排错体检引擎（运行/烧录前拦截） ====================
  const btnCheckCode = document.getElementById('btnCheckCode');
  const checkerModal = document.getElementById('checkerModal');
  const checkerBody = document.getElementById('checkerBody');
  const checkerTitle = document.getElementById('checkerTitle');
  const checkerSubtitle = document.getElementById('checkerSubtitle');
  const checkerIcon = document.getElementById('checkerIcon');
  const btnCheckerForce = document.getElementById('btnCheckerForce');
  let pendingAction = null;

  function updateCheckerBadge() {
    if (!window.K230Checker || !btnCheckCode) return;
    const res = window.K230Checker.checkWorkspace(workspace);
    btnCheckCode.classList.remove('check-ok', 'check-warn', 'check-err');
    if (res.errors.length > 0) {
      btnCheckCode.classList.add('check-err');
      btnCheckCode.textContent = `🛑 发现 ${res.errors.length} 处漏配`;
    } else if (res.warnings.length > 0) {
      btnCheckCode.classList.add('check-warn');
      btnCheckCode.textContent = `⚠️ ${res.warnings.length} 条建议`;
    } else {
      btnCheckCode.classList.add('check-ok');
      btnCheckCode.textContent = '🛡️ 体检通过';
    }
  }

  let checkDebounce = null;
  workspace.addChangeListener(() => {
    clearTimeout(checkDebounce);
    checkDebounce = setTimeout(updateCheckerBadge, 220);
  });

  function openCheckerModal(res, blockedActionFn) {
    pendingAction = blockedActionFn || null;
    const hasErr = res.errors.length > 0;
    checkerIcon.textContent = hasErr ? '🛑' : (res.warnings.length > 0 ? '⚠️' : '✅');
    checkerTitle.textContent = hasErr
      ? `已拦截运行：发现 ${res.errors.length} 处必改问题`
      : (res.warnings.length > 0 ? `体检完成：有 ${res.warnings.length} 条优化建议` : '太棒了！积木体检全部通过');
    checkerSubtitle.textContent = hasErr
      ? '为避免主板报错，请先按下方中文指引补齐缺少的固定搭配积木：'
      : '没有发现漏配前置积木或引脚冲突，可以放心运行！';

    let html = '';
    res.errors.forEach((e) => {
      html += `
        <div class="chk-item err">
          <h4>❌ ${escapeHtml(e.title)}</h4>
          <p>${escapeHtml(e.detail)}</p>
          <div class="chk-fix">🛠️ 修复方法：${escapeHtml(e.fix)}</div>
        </div>`;
    });
    res.warnings.forEach((w) => {
      html += `
        <div class="chk-item warn">
          <h4>⚠️ ${escapeHtml(w.title)}</h4>
          <p>${escapeHtml(w.detail)}</p>
          <div class="chk-fix">💡 建议：${escapeHtml(w.fix)}</div>
        </div>`;
    });
    if (!hasErr && res.warnings.length === 0) {
      html = `
        <div class="chk-item ok">
          <h4>✅ 逻辑结构与硬件搭配完整</h4>
          <p>所有已使用的传感器、执行器、WiFi/云端或视觉模块均已正确完成初始化前置搭配，未检测到引脚冲突。</p>
        </div>`;
    }
    checkerBody.innerHTML = html;
    btnCheckerForce.hidden = !(hasErr && pendingAction);
    checkerModal.classList.add('open');
    checkerModal.setAttribute('aria-hidden', 'false');
  }

  function closeCheckerModal() {
    checkerModal.classList.remove('open');
    checkerModal.setAttribute('aria-hidden', 'true');
    pendingAction = null;
  }

  btnCheckCode.addEventListener('click', () => {
    const res = window.K230Checker.checkWorkspace(workspace);
    openCheckerModal(res, null);
  });
  document.getElementById('btnCloseChecker').addEventListener('click', closeCheckerModal);
  document.getElementById('btnCheckerClose2').addEventListener('click', closeCheckerModal);
  checkerModal.addEventListener('click', (e) => { if (e.target === checkerModal) closeCheckerModal(); });
  btnCheckerForce.addEventListener('click', async () => {
    const fn = pendingAction;
    closeCheckerModal();
    if (fn) await fn();
  });

  // ==================== 📖 面向中小学生的积木中文教程弹窗 ====================
  const tutorialModal = document.getElementById('tutorialModal');
  const tutorialNav = document.getElementById('tutorialNav');
  const tutorialContent = document.getElementById('tutorialContent');
  const tutorialSearch = document.getElementById('tutorialSearch');
  let activeTutId = (window.K230_TUTORIALS && window.K230_TUTORIALS[0].id) || 'start';

  function renderTutorialNav() {
    tutorialNav.innerHTML = '';
    (window.K230_TUTORIALS || []).forEach((sec) => {
      const btn = document.createElement('button');
      btn.className = 'tut-nav-btn' + (sec.id === activeTutId ? ' active' : '');
      btn.textContent = sec.name;
      btn.addEventListener('click', () => {
        activeTutId = sec.id;
        tutorialSearch.value = '';
        renderTutorialNav();
        renderTutorialBody();
      });
      tutorialNav.appendChild(btn);
    });
  }

  function renderTutorialBody(keyword) {
    const kw = (keyword || '').trim().toLowerCase();
    const list = window.K230_TUTORIALS || [];
    if (kw) {
      let cardsHtml = '';
      let count = 0;
      list.forEach((sec) => {
        sec.blocks.forEach((b) => {
          const hay = (b.title + b.desc + b.example + b.code + sec.name).toLowerCase();
          if (hay.includes(kw)) {
            count++;
            cardsHtml += buildTutCard(b, sec.color);
          }
        });
      });
      tutorialContent.innerHTML = count > 0
        ? `<p style="font-size:13px;margin-top:0;">🔍 共找到 <strong>${count}</strong> 条与“${escapeHtml(keyword)}”相关的积木说明：</p>${cardsHtml}`
        : `<p style="font-size:13px;">😅 没有找到与“${escapeHtml(keyword)}”相关的积木，试试搜索：蓝灯、超声波、OLED、RGB、水泵、WiFi。</p>`;
      return;
    }

    const sec = list.find((s) => s.id === activeTutId) || list[0];
    if (!sec) return;
    const cards = sec.blocks.map((b) => buildTutCard(b, sec.color)).join('');
    tutorialContent.innerHTML = `<p style="font-size:13.5px;margin-top:0;"><strong>${sec.name}</strong>：${sec.intro}</p>${cards}`;
  }

  function buildTutCard(b, color) {
    return `
      <div class="tut-card">
        <div class="tut-card-head">
          <span class="tut-pill" style="background:${color}">${escapeHtml(b.title)}</span>
        </div>
        <p>${escapeHtml(b.desc)}</p>
        <div class="tut-tip">💡 <strong>怎么用：</strong>${escapeHtml(b.example)}</div>
        ${b.svg ? `<div class="tut-svg-wrap">${b.svg}</div>` : ''}
      </div>
    `;
  }

  document.getElementById('btnTutorial').addEventListener('click', () => {
    renderTutorialNav();
    renderTutorialBody();
    tutorialModal.classList.add('open');
    tutorialModal.setAttribute('aria-hidden', 'false');
  });

  function closeTutorial() {
    tutorialModal.classList.remove('open');
    tutorialModal.setAttribute('aria-hidden', 'true');
  }
  document.getElementById('btnCloseTutorial').addEventListener('click', closeTutorial);
  tutorialModal.addEventListener('click', (e) => {
    if (e.target === tutorialModal) closeTutorial();
  });
  tutorialSearch.addEventListener('input', (e) => renderTutorialBody(e.target.value));

  btnConnect.addEventListener('click', async () => {
    if (K230Serial.isConnected()) {
      await K230Serial.disconnect();
    } else {
      await K230Serial.connect();
    }
  });

  function switchToSerialTab() {
    document.querySelector('.side-tab[data-tab="serial"]').click();
  }

  function runWithGate(actionFn) {
    if (editorMode === 'code') { actionFn(); return; }
    const res = window.K230Checker ? window.K230Checker.checkWorkspace(workspace) : { errors: [], warnings: [] };
    if (res.errors.length > 0) {
      openCheckerModal(res, actionFn);
      return;
    }
    actionFn();
  }

  document.getElementById('btnRunBoard').addEventListener('click', () => {
    runWithGate(async () => {
      serialBuffer = '';
      lastDiagnosedKey = '';
      renderErrorDoctor([]);
      switchToSerialTab();
      await K230Serial.runCode((window.K230CameraViewer && window.K230CameraViewer.wrapCodeWithPreviewHook) ? window.K230CameraViewer.wrapCodeWithPreviewHook(currentCode) : currentCode);
    });
  });

  document.getElementById('btnFlashMain').addEventListener('click', () => {
    runWithGate(async () => {
      if (confirm('将把当前生成的代码烧录至 /sdcard/main.py（上电自动运行），继续吗？')) {
        serialBuffer = '';
        lastDiagnosedKey = '';
        renderErrorDoctor([]);
        switchToSerialTab();
        await K230Serial.uploadToMainPy(currentCode);
      }
    });
  });

  document.getElementById('btnCtrlC').addEventListener('click', () => K230Serial.sendCtrlC());
  document.getElementById('btnCtrlD').addEventListener('click', () => K230Serial.sendCtrlD());
  document.getElementById('btnClearLog').addEventListener('click', () => {
    serialLog.textContent = '';
    serialBuffer = '';
    lastDiagnosedKey = '';
    renderErrorDoctor([]);
  });

  async function sendReplInput() {
    const inp = document.getElementById('serialInput');
    if (!inp.value.trim()) return;
    await K230Serial.writeRaw(inp.value + '\r\n');
    inp.value = '';
  }
  document.getElementById('btnSendRepl').addEventListener('click', sendReplInput);
  document.getElementById('serialInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendReplInput();
  });


  // ==================== 📂 板载文件系统 & SD 卡完整增删改查管理器 ====================
  const fsListContainer = document.getElementById('fsListContainer');
  const fsCurrentPathEl = document.getElementById('fsCurrentPath');
  const fsFreeSpaceEl = document.getElementById('fsFreeSpace');
  const fileEditorModal = document.getElementById('fileEditorModal');
  const fileEditorTitle = document.getElementById('fileEditorTitle');
  const fileEditorPath = document.getElementById('fileEditorPath');
  const fileEditorTextarea = document.getElementById('fileEditorTextarea');
  let fsCurrentPath = '/sdcard';
  let editingRemotePath = '';

  function formatBytes(n) {
    if (!n) return '0 B';
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1048576).toFixed(2) + ' MB';
  }

  function fileIcon(item) {
    if (item.isDir) return '📁';
    const n = item.name.toLowerCase();
    if (n.endsWith('.py')) return '🐍';
    if (n.endsWith('.csv') || n.endsWith('.jsonl') || n.endsWith('.json')) return '📊';
    if (n.endsWith('.txt') || n.endsWith('.md')) return '📄';
    if (n.endsWith('.jpg') || n.endsWith('.png') || n.endsWith('.bmp')) return '🖼️';
    return '📦';
  }

  async function refreshFileList(targetPath) {
    if (targetPath) fsCurrentPath = targetPath;
    if (fsCurrentPathEl) fsCurrentPathEl.textContent = fsCurrentPath;
    document.querySelectorAll('.fs-root-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.path === fsCurrentPath);
    });

    if (!K230Serial.isConnected() && !K230Serial.isDemoMode()) {
      fsFreeSpaceEl.textContent = '未连接';
      fsListContainer.innerHTML = '<div class="fs-empty">🔌 请先点击顶部「连接主板」浏览和管理 K230 根目录、/sdcard 与 /data 文件夹。</div>';
      return;
    }

    fsListContainer.innerHTML = '<div class="fs-empty">⏳ 正在读取主板目录 ' + escapeHtml(fsCurrentPath) + ' ...</div>';
    try {
      const data = await K230Serial.fsListDir(fsCurrentPath);
      fsFreeSpaceEl.textContent = data.freeMB || (K230Serial.isDemoMode() ? '演示模式' : '已连接');
      if (!data.items || data.items.length === 0) {
        fsListContainer.innerHTML = '<div class="fs-empty">📭 当前文件夹是空的，可点击上方按钮新建或上传文件。</div>';
        return;
      }
      fsListContainer.innerHTML = '';
      data.items.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'fs-row';
        const isPy = !item.isDir && item.name.toLowerCase().endsWith('.py');
        row.innerHTML = `
          <div class="fs-row-main">
            <span class="fs-icon">${fileIcon(item)}</span>
            <div class="fs-meta">
              <div class="fs-name">${escapeHtml(item.name)}</div>
              <div class="fs-size">${item.isDir ? '文件夹 · 点击进入' : formatBytes(item.size)}</div>
            </div>
          </div>
          <div class="fs-row-actions">
            ${isPy ? '<button class="fs-act-btn act-run" title="在主板运行此脚本">▶</button>' : ''}
            ${!item.isDir ? '<button class="fs-act-btn act-edit" title="查看或编辑内容">👁️</button>' : ''}
            ${!item.isDir ? '<button class="fs-act-btn act-dl" title="下载到电脑本地">⬇️</button>' : ''}
            <button class="fs-act-btn act-ren" title="重命名">✏️</button>
            <button class="fs-act-btn danger act-del" title="删除">🗑️</button>
          </div>
        `;

        row.querySelector('.fs-row-main').addEventListener('click', () => {
          if (item.isDir) refreshFileList(item.path);
          else openRemoteFileEditor(item.path);
        });
        const btnRun = row.querySelector('.act-run');
        if (btnRun) {
          btnRun.addEventListener('click', async () => {
            switchToSerialTab();
            await K230Serial.fsRunFile(item.path);
          });
        }
        const btnEdit = row.querySelector('.act-edit');
        if (btnEdit) btnEdit.addEventListener('click', () => openRemoteFileEditor(item.path));

        const btnDl = row.querySelector('.act-dl');
        if (btnDl) {
          btnDl.addEventListener('click', async () => {
            try {
              showToast('⬇️ 正在从主板读取 ' + item.name + ' ...');
              const res = await K230Serial.fsReadFile(item.path);
              const blob = new Blob([res.bytes], { type: 'application/octet-stream' });
              const a = document.createElement('a');
              a.href = URL.createObjectURL(blob);
              a.download = item.name;
              a.click();
              URL.revokeObjectURL(a.href);
              showToast('✅ 已下载到电脑：' + item.name);
            } catch (e) {
              alert('下载失败：' + e.message);
            }
          });
        }

        row.querySelector('.act-ren').addEventListener('click', async () => {
          const newName = prompt('请输入新的名称：', item.name);
          if (!newName || newName.trim() === item.name) return;
          const parent = fsCurrentPath === '/' ? '' : fsCurrentPath;
          try {
            await K230Serial.fsRename(item.path, parent + '/' + newName.trim());
            showToast('✅ 已重命名为 ' + newName.trim());
            refreshFileList();
          } catch (e) {
            alert('重命名失败：' + e.message);
          }
        });

        row.querySelector('.act-del').addEventListener('click', async () => {
          const warn = item.path === '/sdcard/main.py' ? '\n⚠️ 注意：main.py 是主板开机自启程序！' : '';
          if (!confirm(`确定要从 K230 主板永久删除「${item.path}」吗？${warn}`)) return;
          try {
            await K230Serial.fsDelete(item.path);
            showToast('🗑️ 已删除 ' + item.name);
            refreshFileList();
          } catch (e) {
            alert('删除失败：' + e.message);
          }
        });

        fsListContainer.appendChild(row);
      });
    } catch (err) {
      fsListContainer.innerHTML = `<div class="fs-empty">❌ 读取目录失败：${escapeHtml(err.message)}<br/>请确认 K230 已插入 SD 卡且串口空闲，然后点击「🔄 刷新」。</div>`;
    }
  }

  async function openRemoteFileEditor(path) {
    try {
      showToast('📖 正在读取 ' + path + ' ...');
      const res = await K230Serial.fsReadFile(path);
      editingRemotePath = path;
      fileEditorTitle.textContent = '查看 / 编辑：' + path.split('/').pop();
      fileEditorPath.textContent = path;
      fileEditorTextarea.value = res.text;
      fileEditorModal.classList.add('open');
      fileEditorModal.setAttribute('aria-hidden', 'false');
    } catch (e) {
      alert('读取文件失败：' + e.message);
    }
  }

  function closeFileEditor() {
    fileEditorModal.classList.remove('open');
    fileEditorModal.setAttribute('aria-hidden', 'true');
  }
  document.getElementById('btnCloseFileEditor').addEventListener('click', closeFileEditor);
  document.getElementById('btnFileEditorCancel').addEventListener('click', closeFileEditor);
  document.getElementById('btnFileEditorSave').addEventListener('click', async () => {
    if (!editingRemotePath) return;
    try {
      await K230Serial.fsWriteFile(editingRemotePath, fileEditorTextarea.value);
      showToast('✅ 已保存修改到主板：' + editingRemotePath);
      closeFileEditor();
      refreshFileList();
    } catch (e) {
      alert('保存失败：' + e.message);
    }
  });

  document.querySelectorAll('.fs-root-btn').forEach((btn) => {
    btn.addEventListener('click', () => refreshFileList(btn.dataset.path));
  });
  document.getElementById('btnFsRefresh').addEventListener('click', () => refreshFileList());
  document.getElementById('btnFsUp').addEventListener('click', () => {
    if (fsCurrentPath === '/') return;
    const parts = fsCurrentPath.split('/').filter(Boolean);
    parts.pop();
    refreshFileList(parts.length ? '/' + parts.join('/') : '/');
  });

  document.getElementById('btnFsNewDir').addEventListener('click', async () => {
    const name = prompt('请输入新建文件夹名称（建议英文或数字，如 lib 或 my_project）：');
    if (!name || !name.trim()) return;
    const parent = fsCurrentPath === '/' ? '' : fsCurrentPath;
    try {
      await K230Serial.fsMkdir(parent + '/' + name.trim());
      showToast('📁 已创建文件夹 ' + name.trim());
      refreshFileList();
    } catch (e) {
      alert('创建文件夹失败：' + e.message);
    }
  });

  document.getElementById('btnFsNewFile').addEventListener('click', async () => {
    const name = prompt('请输入新建文件名（例如 test.py 或 config.txt）：', 'test.py');
    if (!name || !name.trim()) return;
    const parent = fsCurrentPath === '/' ? '' : fsCurrentPath;
    const target = parent + '/' + name.trim();
    try {
      await K230Serial.fsWriteFile(target, '# New file created in K230Blockly Studio\n');
      showToast('📄 已创建文件 ' + name.trim());
      await refreshFileList();
      openRemoteFileEditor(target);
    } catch (e) {
      alert('创建文件失败：' + e.message);
    }
  });

  document.getElementById('btnFsUpload').addEventListener('click', () => {
    document.getElementById('fsUploadInput').click();
  });
  document.getElementById('fsUploadInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const parent = fsCurrentPath === '/' ? '' : fsCurrentPath;
    const target = parent + '/' + file.name;
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      showToast(`⬆️ 正在上传 ${file.name} 到 ${fsCurrentPath} ...`);
      await K230Serial.fsWriteFile(target, buf);
      showToast(`✅ 已上传 ${file.name} (${formatBytes(buf.length)})`);
      refreshFileList();
    } catch (err) {
      alert('上传失败：' + err.message);
    }
    e.target.value = '';
  });

  document.getElementById('btnFsSaveBlocks').addEventListener('click', async () => {
    const name = prompt('将当前积木生成的 Python 代码保存到 ' + fsCurrentPath + '，请输入文件名：', 'main.py');
    if (!name || !name.trim()) return;
    const parent = fsCurrentPath === '/' ? '' : fsCurrentPath;
    try {
      await K230Serial.fsWriteFile(parent + '/' + name.trim(), currentCode);
      showToast('💾 已保存当前积木代码到 ' + parent + '/' + name.trim());
      refreshFileList();
    } catch (err) {
      alert('保存失败：' + err.message);
    }
  });

  // 切换到「主板文件」Tab 时自动刷新列表
  document.querySelector('.side-tab[data-tab="files"]').addEventListener('click', () => {
    refreshFileList();
  });


  // v3.1: 右下角 40Pin 面板一键打开主板实物大图
  const btnOpenPinoutFromPanel = document.getElementById('btnOpenPinoutFromPanel');
  if (btnOpenPinoutFromPanel) {
    btnOpenPinoutFromPanel.addEventListener('click', () => {
      renderPinoutModal();
      pinoutModal.classList.add('open');
      pinoutModal.setAttribute('aria-hidden', 'false');
    });
  }

  // v3.1: 一键部署内置 10 个离线传感器驱动库到 /sdcard/lib
  const btnFsDeployLibs = document.getElementById('btnFsDeployLibs');
  if (btnFsDeployLibs) {
    btnFsDeployLibs.addEventListener('click', async () => {
      const libs = window.K230_OFFLINE_LIBS || [];
      if (!libs.length) return;
      if (!K230Serial.isConnected() && !K230Serial.isDemoMode()) {
        alert('请先点击顶部「🔌 连接主板」，再一键部署驱动库！');
        return;
      }
      if (!confirm(`将一键把内置的 ${libs.length} 个常用传感器 MicroPython 驱动（OLED/超声波/光照/气压/六轴/CO2/MP3/TTS/MQTT/RFID）写入 /sdcard/lib/ 目录，继续吗？`)) return;
      try {
        showToast('📚 正在创建 /sdcard/lib 并推送驱动库...');
        try { await K230Serial.fsMkdir('/sdcard/lib'); } catch (_) {}
        for (let i = 0; i < libs.length; i++) {
          const item = libs[i];
          showToast(`📚 推送中 (${i + 1}/${libs.length})：${item.file}`);
          await K230Serial.fsWriteFile('/sdcard/lib/' + item.file, item.code);
        }
        showToast(`✅ 全部 ${libs.length} 个驱动库已成功部署到 /sdcard/lib/！`);
        refreshFileList('/sdcard/lib');
      } catch (err) {
        alert('驱动库部署中断：' + err.message);
      }
    });
  }

  // 初始化 40Pin 排针浏览器 + 加载默认智慧农业例程 + 首次体检
  renderPinoutPanel();

  // ==================== v3.9: 实拍主板翻转、二级菜单代理、积木缩放防截断与软件配置 ====================
  const btnBoardFlip = document.getElementById('btnBoardFlip');
  if (btnBoardFlip && board3d) {
    btnBoardFlip.addEventListener('click', () => {
      const side = board3d.toggleSide();
      const sp = btnBoardFlip.querySelector('span');
      if (sp) sp.textContent = side === 'back' ? '正面' : '背面';
    });
  }

  const btnDemoConnectMenu = document.getElementById('btnDemoConnectMenu');
  if (btnDemoConnectMenu) btnDemoConnectMenu.addEventListener('click', () => openDemoAnim());

  const btnCheckCodeMenu = document.getElementById('btnCheckCodeMenu');
  if (btnCheckCodeMenu) btnCheckCodeMenu.addEventListener('click', () => document.getElementById('btnCheckCode')?.click());

  const btnDeployLibsMenu = document.getElementById('btnDeployLibsMenu');
  if (btnDeployLibsMenu) btnDeployLibsMenu.addEventListener('click', () => document.getElementById('btnFsDeployLibs')?.click());
  // v4.2.1: 一键清理主板崩溃程序 (/sdcard/main.py) 与已部署驱动库 (/sdcard/lib/)
  const btnBoardRescueMenu = document.getElementById('btnBoardRescueMenu');
  if (btnBoardRescueMenu) {
    btnBoardRescueMenu.addEventListener('click', async () => {
      if (typeof closeAllDropdowns === 'function') closeAllDropdowns();
      if (!K230Serial.isConnected() && !K230Serial.isDemoMode()) {
        await k230Dialog.open({
          mode: 'alert', icon: '🔌', title: '请先连接主板',
          desc: '点击顶部「连接主板」后，即可一键停止死循环程序并清理 /sdcard/main.py 或已部署的驱动库。'
        });
        return;
      }
      const cleanMain = await k230Dialog.open({
        mode: 'confirm', icon: '🛠️', title: '清理主板自启程序（救砖）',
        desc: '将强制停止当前运行中的脚本，并删除 /sdcard/main.py（解除开机死循环/崩溃）。是否继续？',
        okText: '清理 main.py', danger: true
      });
      if (cleanMain) {
        try {
          if (K230Serial.sendCtrlC) await K230Serial.sendCtrlC();
          await K230Serial.fsDelete('/sdcard/main.py');
          showToast('已清理 /sdcard/main.py，主板已恢复干净状态');
        } catch (err) {
          showToast('清理完成（或主板原本无 main.py）');
        }
      }
      const cleanLibs = await k230Dialog.open({
        mode: 'confirm', icon: '📦', title: '是否同时删除已部署的 10 个驱动库？',
        desc: '若不再需要 /sdcard/lib/ 中的外接传感器驱动文件，可点击确认一并清理释放空间；保留也不影响主板运行。',
        okText: '一并删除驱动库', danger: true
      });
      if (cleanLibs) {
        const libs = window.K230_OFFLINE_LIBS || [];
        let removed = 0;
        for (const item of libs) {
          try { await K230Serial.fsDelete('/sdcard/lib/' + item.file); removed++; } catch (_) {}
        }
        showToast(`已从 /sdcard/lib/ 清理 ${removed} 个驱动文件`);
      }
      if (typeof refreshFileList === 'function') refreshFileList('/sdcard');
    });
  }

  // v4.2.1: 软件一键恢复出厂设置（清空本地配置/扩展/画布缓存 + 清除热更新缓存并重启）
  async function runFactoryReset() {
    if (typeof closeAllDropdowns === 'function') closeAllDropdowns();
    const ok = await k230Dialog.open({
      mode: 'confirm', icon: '🔄', title: '一键恢复出厂设置',
      desc: '将重置所有界面偏好、窗口高度、已添加扩展与本地缓存，并恢复到出厂默认状态（不会删除你已保存的 .k230 工程文件）。确定继续吗？',
      okText: '立即恢复出厂', danger: true
    });
    if (!ok) return;
    try { localStorage.clear(); } catch (_) {}
    try { sessionStorage.clear(); } catch (_) {}
    try { await fetch('/api/update/reset-hot', { method: 'POST' }); } catch (_) {}
    try {
      const r = await fetch('/api/update/reload', { method: 'POST' });
      if (r && r.ok) return;
    } catch (_) {}
    window.location.reload();
  }
  const btnFactoryResetMenu = document.getElementById('btnFactoryResetMenu');
  const btnFactoryReset = document.getElementById('btnFactoryReset');
  if (btnFactoryResetMenu) btnFactoryResetMenu.addEventListener('click', runFactoryReset);
  if (btnFactoryReset) btnFactoryReset.addEventListener('click', runFactoryReset);
  // v4.2.2: 关于与历代更新日志弹窗控制
  (function initAboutModal() {
    const btn = document.getElementById('btnAboutModal');
    const modal = document.getElementById('aboutModal');
    const closeBtn = document.getElementById('btnCloseAbout');
    if (!btn || !modal) return;
    const open = () => {
      if (typeof closeAllDropdowns === 'function') closeAllDropdowns();
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    };
    const close = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    };
    btn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
  })();



  // 点击左侧积木分类时额外做一次延迟对齐，确保悬浮钉住按钮紧贴展开的抽屉右上角
  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('.blocklyTreeRow')) {
      setTimeout(syncFlyoutPinDockPosition, 60);
      setTimeout(syncFlyoutPinDockPosition, 160);
    }
  });

  // 软件配置读写与即时生效
  const SETTINGS_KEY = 'k230_ide_settings_v1';
  const DEFAULT_SETTINGS = {
    baudRate: '115200',
    flyoutScale: '0.86',
    codeFontSize: '13',
    themeMode: 'light',
    defaultPin: false,
    autoUpdate: true
  };

  function loadIdeSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      return Object.assign({}, DEFAULT_SETTINGS, raw ? JSON.parse(raw) : {});
    } catch (_) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  function applyIdeSettings(cfg) {
    window.K230_IDE_SETTINGS = cfg;
    // 1) 积木抽屉缩放（防止宽积木在笔记本屏幕上截断）
    try {
      const tb = workspace.getToolbox();
      const flyout = tb ? tb.getFlyout() : null;
      const fws = flyout && flyout.getWorkspace ? flyout.getWorkspace() : null;
      if (fws && fws.setScale) {
        fws.setScale(parseFloat(cfg.flyoutScale) || 0.86);
      }
    } catch (_) {}
    // 2) 代码编辑器字号
    const fs = (parseInt(cfg.codeFontSize, 10) || 13) + 'px';
    const ceArea = document.getElementById('codeEditorTextarea');
    const ceLines = document.getElementById('codeEditorLines');
    const ceOut = document.getElementById('codeOutput');
    if (ceArea) ceArea.style.fontSize = fs;
    if (ceLines) ceLines.style.fontSize = fs;
    if (ceOut) ceOut.style.fontSize = fs;
    // 3) 串口波特率显示与默认波特率
    if (window.k230Serial) window.k230Serial.defaultBaudRate = parseInt(cfg.baudRate, 10) || 115200;
    const baudMeta = document.querySelector('#panel-serial .meta-label');
    if (baudMeta) baudMeta.textContent = `${cfg.baudRate} bps · REPL 终端`;
    // 4) 主题同步
    const curTheme = document.documentElement.getAttribute('data-theme') || 'light';
    if (cfg.themeMode && cfg.themeMode !== curTheme) {
      document.getElementById('btnTheme')?.click();
    }
    // 5) 默认钉住积木抽屉
    applyFlyoutPinState(!!cfg.defaultPin);
  }

  const settingsModal = document.getElementById('settingsModal');
  const btnSettingsModal = document.getElementById('btnSettingsModal');
  const btnCloseSettings = document.getElementById('btnCloseSettings');
  const btnSaveSettings = document.getElementById('btnSaveSettings');
  const btnResetSettings = document.getElementById('btnResetSettings');

  function openSettingsModal() {
    if (!settingsModal) return;
    const cfg = loadIdeSettings();
    cfg.themeMode = document.documentElement.getAttribute('data-theme') || 'light';
    document.getElementById('cfgBaudRate').value = String(cfg.baudRate);
    document.getElementById('cfgFlyoutScale').value = String(cfg.flyoutScale);
    document.getElementById('cfgCodeFontSize').value = String(cfg.codeFontSize);
    document.getElementById('cfgThemeMode').value = cfg.themeMode;
    document.getElementById('cfgDefaultPin').checked = !!cfg.defaultPin;
    document.getElementById('cfgAutoUpdate').checked = cfg.autoUpdate !== false;
    settingsModal.classList.add('open');
    settingsModal.setAttribute('aria-hidden', 'false');
  }
  function closeSettingsModal() {
    if (!settingsModal) return;
    settingsModal.classList.remove('open');
    settingsModal.setAttribute('aria-hidden', 'true');
  }

  if (btnSettingsModal) btnSettingsModal.addEventListener('click', openSettingsModal);
  if (btnCloseSettings) btnCloseSettings.addEventListener('click', closeSettingsModal);
  if (settingsModal) {
    settingsModal.addEventListener('click', (e) => { if (e.target === settingsModal) closeSettingsModal(); });
  }
  if (btnSaveSettings) {
    btnSaveSettings.addEventListener('click', () => {
      const cfg = {
        baudRate: document.getElementById('cfgBaudRate').value,
        flyoutScale: document.getElementById('cfgFlyoutScale').value,
        codeFontSize: document.getElementById('cfgCodeFontSize').value,
        themeMode: document.getElementById('cfgThemeMode').value,
        defaultPin: document.getElementById('cfgDefaultPin').checked,
        autoUpdate: document.getElementById('cfgAutoUpdate').checked
      };
      try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(cfg)); } catch (_) {}
      applyIdeSettings(cfg);
      closeSettingsModal();
      showToast('软件配置已保存并立即生效');
    });
  }
  if (btnResetSettings) {
    btnResetSettings.addEventListener('click', () => {
      try { localStorage.removeItem(SETTINGS_KEY); } catch (_) {}
      applyIdeSettings(Object.assign({}, DEFAULT_SETTINGS));
      openSettingsModal();
      showToast('已恢复默认配置');
    });
  }

  // ==================== v4.0: 电子元器件扩展中心（按需加载外接传感器/屏幕/电机分区） ====================
  const extensionModal = document.getElementById('extensionModal');
  const extSearchInput = document.getElementById('extSearchInput');
  const extGroupTabs = document.getElementById('extGroupTabs');
  const extCardGrid = document.getElementById('extCardGrid');
  const extModalCountText = document.getElementById('extModalCountText');
  const extDockCount = document.getElementById('extDockCount');
  const btnClearAllExts = document.getElementById('btnClearAllExts');
  let activeExtGroup = 'all';

  function syncExtensionBadges() {
    const cnt = enabledExtensions.length;
    if (extDockCount) {
      extDockCount.textContent = String(cnt);
      extDockCount.classList.toggle('has-ext', cnt > 0);
    }
    if (extModalCountText) {
      extModalCountText.textContent = `当前已添加 ${cnt} / ${(window.K230_EXTENSIONS ? window.K230_EXTENSIONS.CATALOG.length : 22)} 个外接元器件扩展`;
    }
    if (btnClearAllExts) {
      btnClearAllExts.hidden = cnt === 0;
    }
  }

  function refreshToolbox() {
    activeToolbox = buildToolbox();
    workspace.updateToolbox(activeToolbox);
    enhanceToolboxCategoryPills(activeToolbox);
    // 重新应用抽屉缩放比例与钉住状态
    try {
      const cfg = window.K230_IDE_SETTINGS || loadIdeSettings();
      const tb = workspace.getToolbox();
      const flyout = tb ? tb.getFlyout() : null;
      const fws = flyout && flyout.getWorkspace ? flyout.getWorkspace() : null;
      if (fws && fws.setScale) fws.setScale(parseFloat(cfg.flyoutScale) || 0.86);
      if (flyout) flyout.autoClose = !flyoutPinned;
    } catch (_) {}
    syncExtensionBadges();
    setTimeout(syncFlyoutPinDockPosition, 40);
  }

  function ensureExtensionsForWorkspace(wsJson) {
    if (!window.K230_EXTENSIONS || !wsJson) return [];
    const needed = window.K230_EXTENSIONS.detectExtensionsInWorkspaceJson(wsJson);
    const addedNames = [];
    needed.forEach((id) => {
      if (!enabledExtensions.includes(id)) {
        enabledExtensions.push(id);
        const ext = window.K230_EXTENSIONS.byId(id);
        if (ext) addedNames.push(ext.name);
      }
    });
    if (addedNames.length > 0) {
      saveEnabledExtensions();
      refreshToolbox();
    }
    return addedNames;
  }

  function toggleExtension(extId) {
    if (!window.K230_EXTENSIONS) return;
    const ext = window.K230_EXTENSIONS.byId(extId);
    if (!ext) return;
    const idx = enabledExtensions.indexOf(extId);
    if (idx === -1) {
      enabledExtensions.push(extId);
      saveEnabledExtensions();
      refreshToolbox();
      showToast(`已添加「${ext.categoryName}」积木分区到左侧工具栏`);
    } else {
      enabledExtensions.splice(idx, 1);
      saveEnabledExtensions();
      refreshToolbox();
      showToast(`已移除「${ext.name}」扩展分区`);
    }
    renderExtensionModal();
  }

  function renderExtensionGroupTabs() {
    if (!extGroupTabs || !window.K230_EXTENSIONS) return;
    extGroupTabs.innerHTML = '';
    window.K230_EXTENSIONS.GROUPS.forEach((grp) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ext-group-tab' + (grp.id === activeExtGroup ? ' active' : '');
      const total = grp.id === 'all'
        ? window.K230_EXTENSIONS.CATALOG.length
        : window.K230_EXTENSIONS.CATALOG.filter((c) => c.group === grp.id).length;
      btn.textContent = `${grp.label || grp.name} (${total})`;
      btn.addEventListener('click', () => {
        activeExtGroup = grp.id;
        renderExtensionGroupTabs();
        renderExtensionCards();
      });
      extGroupTabs.appendChild(btn);
    });
  }

  function renderExtensionCards() {
    if (!extCardGrid || !window.K230_EXTENSIONS) return;
    const kw = (extSearchInput ? extSearchInput.value : '').trim().toLowerCase();
    const list = window.K230_EXTENSIONS.CATALOG.filter((ext) => {
      if (activeExtGroup !== 'all' && ext.group !== activeExtGroup) return false;
      if (kw) {
        const hay = `${ext.name} ${ext.categoryName} ${ext.model} ${ext.bus} ${ext.desc}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });

    if (list.length === 0) {
      extCardGrid.innerHTML = `<div class="ext-empty-state">没有找到匹配“${escapeHtml(kw)}”的电子元器件，试试搜索 DHT11、HC-SR04、OLED、SG90、MPU6050 或 RFID。</div>`;
      return;
    }

    extCardGrid.innerHTML = '';
    list.forEach((ext) => {
      const isAdded = enabledExtensions.includes(ext.id);
      const card = document.createElement('div');
      card.className = 'ext-card' + (isAdded ? ' added' : '');
      card.innerHTML = `
        <div class="ext-card-media">
          <img src="${ext.img}" alt="${escapeHtml(ext.name)} (${escapeHtml(ext.model)})" loading="lazy" />
          ${isAdded ? '<span class="ext-added-ribbon">✓ 已添加</span>' : ''}
          <span class="ext-bus-chip">${escapeHtml(ext.bus)}</span>
        </div>
        <div class="ext-card-body">
          <div class="ext-card-top">
            <h4 class="ext-card-title">${escapeHtml(ext.name)}</h4>
          </div>
          <span class="ext-card-model">型号：${escapeHtml(ext.model)}</span>
          <p class="ext-card-desc">${escapeHtml(ext.desc)}</p>
          <div class="ext-card-foot">
            <span class="ext-block-count">含 ${ext.blocks.length} 个专用积木</span>
            <button type="button" class="ext-toggle-btn ${isAdded ? 'added' : ''}" data-ext-id="${ext.id}">
              ${isAdded ? '✓ 已添加（点击移除）' : '＋ 添加到积木区'}
            </button>
          </div>
        </div>
      `;
      card.querySelector('.ext-toggle-btn').addEventListener('click', () => toggleExtension(ext.id));
      extCardGrid.appendChild(card);
    });
  }

  function renderExtensionModal() {
    syncExtensionBadges();
    renderExtensionGroupTabs();
    renderExtensionCards();
  }

  function openExtensionModal() {
    if (!extensionModal) return;
    renderExtensionModal();
    extensionModal.classList.add('open');
    extensionModal.setAttribute('aria-hidden', 'false');
    if (extSearchInput) extSearchInput.focus();
  }

  function closeExtensionModal() {
    if (!extensionModal) return;
    extensionModal.classList.remove('open');
    extensionModal.setAttribute('aria-hidden', 'true');
  }

  const btnOpenExtensionsDock = document.getElementById('btnOpenExtensionsDock');
  const btnExtensionsMenu = document.getElementById('btnExtensionsMenu');
  const btnCloseExtensions = document.getElementById('btnCloseExtensions');
  if (btnOpenExtensionsDock) btnOpenExtensionsDock.addEventListener('click', openExtensionModal);
  if (btnExtensionsMenu) btnExtensionsMenu.addEventListener('click', openExtensionModal);
  if (btnCloseExtensions) btnCloseExtensions.addEventListener('click', closeExtensionModal);
  if (extensionModal) {
    extensionModal.addEventListener('click', (e) => { if (e.target === extensionModal) closeExtensionModal(); });
  }
  if (extSearchInput) {
    extSearchInput.addEventListener('input', renderExtensionCards);
  }
  if (btnClearAllExts) {
    btnClearAllExts.addEventListener('click', () => {
      if (enabledExtensions.length === 0) return;
      enabledExtensions = [];
      saveEnabledExtensions();
      refreshToolbox();
      renderExtensionModal();
      showToast('已清空全部外接元器件扩展，左侧积木区恢复板载精简状态');
    });
  }

  // 启动时应用已保存的软件配置，并默认载入免外接元器件的 KPU 人脸检测示例（保持初次启动左侧积木区清爽）
  syncExtensionBadges();
  applyIdeSettings(loadIdeSettings());

  if (window.K230CameraViewer && window.K230CameraViewer.init) window.K230CameraViewer.init();
  if (window.K230SerialPlotter && window.K230SerialPlotter.init) window.K230SerialPlotter.init();

  // ==================== v5.0.0: SD 卡 .kmodel AI 模型体检与一键上传 ====================
  (function initKmodelHealthCheck() {
    const MODELS = [
      { file: 'face_detection_320.kmodel', dir: '/sdcard/examples/kmodel', name: '人脸检测 (Face Det)', sizeHint: '~1.2 MB' },
      { file: 'prior_data_320.bin',        dir: '/sdcard/examples/utils',  name: '人脸先验锚框数据',   sizeHint: '~67 KB' },
      { file: 'yolov8n_320.kmodel',        dir: '/sdcard/examples/kmodel', name: 'YOLOv8n 万物识别',   sizeHint: '~4.5 MB' },
      { file: 'yolov8n-pose.kmodel',       dir: '/sdcard/examples/kmodel', name: 'YOLOv8n 骨骼姿态',   sizeHint: '~4.8 MB' },
      { file: 'yolov5n-falldown.kmodel',   dir: '/sdcard/examples/kmodel', name: '老人跌倒检测',       sizeHint: '~2.4 MB' },
      { file: 'hand_det.kmodel',           dir: '/sdcard/examples/kmodel', name: '手掌检测交互',       sizeHint: '~1.6 MB' },
      { file: 'LPD_640.kmodel',            dir: '/sdcard/examples/kmodel', name: '车牌定位识别',       sizeHint: '~1.5 MB' },
      { file: 'face_mask.kmodel',          dir: '/sdcard/examples/kmodel', name: '口罩佩戴检测',       sizeHint: '~1.4 MB' },
      { file: 'ocr_det_int16.kmodel',      dir: '/sdcard/examples/kmodel', name: 'OCR 文字检测',       sizeHint: '~2.0 MB' }
    ];

    const modal = document.getElementById('kmodelModal');
    const bodyEl = document.getElementById('kmodelListBody');
    const subEl = document.getElementById('kmodelModalSub');
    const progWrap = document.getElementById('kmodelProgressWrap');
    const progText = document.getElementById('kmodelProgressText');
    const progPct = document.getElementById('kmodelProgressPct');
    const progBar = document.getElementById('kmodelProgressBar');
    const uploadInput = document.getElementById('kmodelUploadInput');
    const btnOpenFs = document.getElementById('btnFsKmodelCheck');
    const btnOpenMenu = document.getElementById('btnKmodelCheckMenu');
    const btnRescan = document.getElementById('btnKmodelRescan');
    const btnClose1 = document.getElementById('btnCloseKmodelModal');
    const btnClose2 = document.getElementById('btnCloseKmodelModal2');

    if (!modal || !bodyEl) return;
    let pendingTarget = null;

    function closeModal() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }

    async function scanModels() {
      bodyEl.innerHTML = '<div class="fs-empty">🔍 正在扫描主板 SD 卡模型目录...</div>';
      const connected = K230Serial.isConnected() || K230Serial.isDemoMode();
      const foundMap = new Map();

      if (connected) {
        const dirs = ['/sdcard/examples/kmodel', '/sdcard/examples/utils'];
        for (const d of dirs) {
          try {
            const res = await K230Serial.fsListDir(d);
            (res.items || []).forEach((it) => {
              if (!it.isDir) foundMap.set(d + '/' + it.name, it.size || 0);
            });
          } catch (_) {}
        }
      }

      let readyCount = 0;
      const rowsHtml = MODELS.map((m, idx) => {
        const fullPath = m.dir + '/' + m.file;
        const exists = foundMap.has(fullPath);
        if (exists) readyCount++;
        const sz = exists ? ((foundMap.get(fullPath) / 1024).toFixed(1) + ' KB') : m.sizeHint;
        const badge = !connected
          ? '<span class="km-badge km-warn">未连接主板</span>'
          : (exists ? '<span class="km-badge km-ok">✅ 已就绪</span>' : '<span class="km-badge km-miss">❌ 缺失</span>');
        return `
          <div class="km-row">
            <div class="km-info">
              <div class="km-title"><strong>${escapeHtml(m.name)}</strong> ${badge}</div>
              <div class="km-path">${escapeHtml(fullPath)} · ${escapeHtml(sz)}</div>
            </div>
            <button type="button" class="mini-btn km-upload-btn" data-idx="${idx}">${exists ? '覆盖上传' : '⬆️ 上传'}</button>
          </div>`;
      }).join('');

      if (subEl) {
        subEl.textContent = connected
          ? `扫描完成：${readyCount} / ${MODELS.length} 款官方 AI 模型已就绪（点击右侧按钮可直接上传本地 .kmodel）`
          : '请先连接 CanMV K230 主板以实时扫描 SD 卡，或开启演示模式预览';
      }
      bodyEl.innerHTML = rowsHtml;

      bodyEl.querySelectorAll('.km-upload-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!K230Serial.isConnected() && !K230Serial.isDemoMode()) {
            showToast('请先点击顶部「连接主板」后再上传模型');
            return;
          }
          pendingTarget = MODELS[Number(btn.dataset.idx)];
          if (uploadInput) { uploadInput.value = ''; uploadInput.click(); }
        });
      });
    }

    if (uploadInput) {
      uploadInput.addEventListener('change', async () => {
        const file = uploadInput.files && uploadInput.files[0];
        if (!file || !pendingTarget) return;
        const targetDir = pendingTarget.dir;
        const remotePath = targetDir + '/' + pendingTarget.file;
        try {
          if (progWrap) progWrap.hidden = false;
          if (progText) progText.textContent = `正在上传 ${pendingTarget.file} (${(file.size / 1024).toFixed(1)} KB)...`;
          if (progPct) progPct.textContent = '10%';
          if (progBar) progBar.style.width = '10%';

          // 确保父目录存在
          try { await K230Serial.fsMkdir('/sdcard/examples'); } catch (_) {}
          try { await K230Serial.fsMkdir(targetDir); } catch (_) {}

          const buf = await file.arrayBuffer();
          const bytes = new Uint8Array(buf);
          if (progPct) progPct.textContent = '45%';
          if (progBar) progBar.style.width = '45%';

          await K230Serial.fsWriteFile(remotePath, bytes);

          if (progPct) progPct.textContent = '100%';
          if (progBar) progBar.style.width = '100%';
          if (progText) progText.textContent = `✅ ${pendingTarget.file} 上传完成！`;
          showToast(`✅ AI 模型 ${pendingTarget.file} 已写入 SD 卡`);
          setTimeout(() => { if (progWrap) progWrap.hidden = true; scanModels(); }, 800);
        } catch (err) {
          if (progWrap) progWrap.hidden = true;
          showToast('❌ 模型上传失败：' + (err && err.message ? err.message : err));
        }
      });
    }

    function openModal() {
      if (typeof closeAllDropdowns === 'function') closeAllDropdowns();
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      scanModels();
    }

    window.__k230OpenKmodelModal = openModal;
    if (btnOpenFs) btnOpenFs.addEventListener('click', openModal);
    if (btnOpenMenu) btnOpenMenu.addEventListener('click', openModal);
    if (btnRescan) btnRescan.addEventListener('click', scanModels);
    if (btnClose1) btnClose1.addEventListener('click', closeModal);
    if (btnClose2) btnClose2.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  })();
  loadExample('ai_face_detect');
  updateCheckerBadge();

  // ==================== v4.4.0 统一 Apple 液态玻璃风格串口设备选择弹窗 ====================
  window.__k230ShowSerialPortPicker = function (portList) {
    return new Promise((resolve) => {
      const modal = document.getElementById('serialPortModal');
      const body = document.getElementById('serialPickerBody');
      const titleEl = document.getElementById('serialPickerTitle');
      const subEl = document.getElementById('serialPickerSubtitle');
      const btnClose = document.getElementById('btnCloseSerialPicker');
      const btnCancel = document.getElementById('btnCancelSerialPicker');
      if (!modal || !body) { resolve(''); return; }

      const ports = Array.isArray(portList) ? portList : [];
      const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      const knownVids = new Set(['1209', '29f1', '1a86', '10c4', '0403', '303a']);

      if (ports.length === 0) {
        if (titleEl) titleEl.textContent = '未检测到串口设备';
        if (subEl) subEl.textContent = '未发现已连接的 CanMV K230 主板或 USB 串口';
        if (btnCancel) btnCancel.textContent = '知道了';
        body.innerHTML = `
          <div class="serial-empty-box">
            <strong>请按以下 3 点快速排查：</strong>
            <ul>
              <li>使用带<strong>数据传输功能</strong>的 Type-C 线连接 K230 到电脑；</li>
              <li>确认主板电源灯已正常亮起；</li>
              <li>确认串口未被 CanMV IDE / Thonny / 串口助手占用。</li>
            </ul>
          </div>`;
      } else {
        if (titleEl) titleEl.textContent = `选择 CanMV K230 串口设备（共 ${ports.length} 个）`;
        if (subEl) subEl.textContent = '连接后将自动校验 MicroPython 通信握手，选错非 K230 设备会自动断开';
        if (btnCancel) btnCancel.textContent = '取消连接';
        body.innerHTML = ports.map((p) => {
          const comName = esc(p.portName || p.portId || 'COM');
          const desc = esc(p.displayName || 'USB 串行设备');
          const vidRaw = String(p.vendorId || '').toLowerCase();
          const pidRaw = String(p.productId || '').toLowerCase();
          const isRec = knownVids.has(vidRaw) || /k230|canmv|ch340|cp210|usb/i.test(desc);
          const meta = [vidRaw ? `VID:${vidRaw.toUpperCase()}` : '', pidRaw ? `PID:${pidRaw.toUpperCase()}` : ''].filter(Boolean).join(' · ') || '标准串口设备';
          return `
            <button type="button" class="serial-port-item" data-port-id="${esc(p.portId)}">
              <div class="serial-port-left">
                <span class="serial-com-badge">${comName}</span>
                <div class="serial-port-info">
                  <span class="serial-port-name">${desc}${isRec ? '<span class="serial-rec-tag">推荐</span>' : ''}</span>
                  <span class="serial-port-meta">${meta}</span>
                </div>
              </div>
              <span class="serial-port-arrow">›</span>
            </button>`;
        }).join('');
      }

      let done = false;
      const finish = (portId) => {
        if (done) return;
        done = true;
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        document.removeEventListener('keydown', onKey);
        modal.removeEventListener('click', onBackdrop);
        if (btnClose) btnClose.onclick = null;
        if (btnCancel) btnCancel.onclick = null;
        resolve(portId || '');
      };

      const onKey = (e) => { if (e.key === 'Escape') finish(''); };
      const onBackdrop = (e) => { if (e.target === modal) finish(''); };

      body.querySelectorAll('.serial-port-item').forEach((btn) => {
        btn.addEventListener('click', () => finish(btn.getAttribute('data-port-id') || ''));
      });
      if (btnClose) btnClose.onclick = () => finish('');
      if (btnCancel) btnCancel.onclick = () => finish('');
      document.addEventListener('keydown', onKey);
      modal.addEventListener('click', onBackdrop);

      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    });
  };

})();
