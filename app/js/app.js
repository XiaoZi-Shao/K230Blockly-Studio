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

  const TOOLBOX = {
    kind: 'categoryToolbox',
    contents: [
      // ==================== 第一层：中小学最基础通用积木（硬件 IO + 传感 + 执行 + 基础语法） ====================
      {
        kind: 'category', name: '🚀 开始与基础', colour: '#475569',
        contents: [
          { kind: 'block', type: 'k230_program_start' },
          { kind: 'block', type: 'k230_print', inputs: { TEXT: TXT('Hello CanMV K230!') } },
          { kind: 'block', type: 'k230_sleep', inputs: { DURATION: NUM(1) } },
          { kind: 'block', type: 'k230_interval_task', inputs: { INTERVAL: NUM(10) } },
          { kind: 'block', type: 'mp_comment' },
          { kind: 'block', type: 'k230_time_now' }
        ]
      },
      {
        kind: 'category', name: '🔌 引脚输入输出', colour: '#2563EB',
        contents: [
          { kind: 'block', type: 'k230_pin_write' },
          { kind: 'block', type: 'k230_pin_read' },
          { kind: 'block', type: 'k230_adc_read_raw' },
          { kind: 'block', type: 'k230_adc_read_v' },
          { kind: 'block', type: 'k230_pwm_set', inputs: { FREQ: NUM(1000), DUTY: NUM(50) } },
          { kind: 'block', type: 'k230_pwm_deinit' },
          { kind: 'block', type: 'k230_led_set' },
          { kind: 'block', type: 'k230_key_pressed' },
          { kind: 'block', type: 'k230_fpioa_set' }
        ]
      },
      {
        kind: 'category', name: '🌡️ 环境与传感', colour: '#10B981',
        contents: [
          { kind: 'block', type: 'eco_dht_read' },
          { kind: 'block', type: 'eco_ds18b20_read' },
          { kind: 'block', type: 'eco_hcsr04_read' },
          { kind: 'block', type: 'eco_pir_read' },
          { kind: 'block', type: 'eco_ir_obstacle_read' },
          { kind: 'block', type: 'eco_touch_tilt_read' },
          { kind: 'block', type: 'eco_rotary_knob_read' },
          { kind: 'block', type: 'eco_bh1750_read' },
          { kind: 'block', type: 'eco_bmp280_read' },
          { kind: 'block', type: 'eco_mq_gas_read' },
          { kind: 'block', type: 'eco_env_analog_read' },
          { kind: 'block', type: 'eco_env_digital_read' },
          { kind: 'block', type: 'eco_mpu6050_read' },
          { kind: 'block', type: 'eco_rfid_read' },
          { kind: 'block', type: 'k230_scd4x_init' },
          { kind: 'block', type: 'k230_scd4x_measure' },
          { kind: 'block', type: 'k230_scd4x_value' },
          { kind: 'block', type: 'k230_touch_read' },
          { kind: 'block', type: 'k230_touch_info' }
        ]
      },
      {
        kind: 'category', name: '💡 灯光与声音', colour: '#F59E0B',
        contents: [
          { kind: 'block', type: 'eco_rgb_led_set' },
          { kind: 'block', type: 'eco_traffic_light_set' },
          { kind: 'block', type: 'k230_neopixel_init' },
          { kind: 'block', type: 'k230_neopixel_fill_slider' },
          { kind: 'block', type: 'k230_neopixel_fill', inputs: { R: NUM(255), G: NUM(0), B: NUM(0) } },
          { kind: 'block', type: 'k230_neopixel_pixel', inputs: { IDX: NUM(0), R: NUM(0), G: NUM(255), B: NUM(0) } },
          { kind: 'block', type: 'k230_neopixel_write' },
          { kind: 'block', type: 'k230_neopixel_clear' },
          { kind: 'block', type: 'eco_oled_init' },
          { kind: 'block', type: 'eco_oled_text', inputs: { TEXT: TXT('Hello K230!') } },
          { kind: 'block', type: 'eco_oled_clear' },
          { kind: 'block', type: 'k230_buzzer_note', inputs: { MS: NUM(300) } },
          { kind: 'block', type: 'k230_buzzer_freq', inputs: { FREQ: NUM(440) } },
          { kind: 'block', type: 'k230_buzzer_stop' },
          { kind: 'block', type: 'k230_audio_play_wav' },
          { kind: 'block', type: 'eco_dfplayer_init' },
          { kind: 'block', type: 'eco_dfplayer_play' },
          { kind: 'block', type: 'eco_tts_speak', inputs: { TEXT: TXT('你好，欢迎来到人工智能课堂') } }
        ]
      },
      {
        kind: 'category', name: '⚙️ 电机与执行', colour: '#F43F5E',
        contents: [
          { kind: 'block', type: 'k230_servo_angle_slider' },
          { kind: 'block', type: 'k230_servo_angle', inputs: { ANGLE: NUM(0) } },
          { kind: 'block', type: 'k230_relay_set' },
          { kind: 'block', type: 'eco_digital_actuator' },
          { kind: 'block', type: 'k230_pymotors_dc', inputs: { IDX: NUM(0), SPD: NUM(3000) } },
          { kind: 'block', type: 'k230_pymotors_servo', inputs: { IDX: NUM(0), DEG: NUM(90) } },
          { kind: 'block', type: 'k230_pymotors_brake', inputs: { IDX: NUM(0) } },
          { kind: 'block', type: 'k230_car_move', inputs: { SPEED: NUM(3000) } },
          { kind: 'block', type: 'k230_pymotors_stepper', inputs: { STEPS: NUM(100) } }
        ]
      },
      {
        kind: 'category', name: '🔀 逻辑', colour: '#4C97FF',
        contents: [
          { kind: 'block', type: 'controls_if' },
          { kind: 'block', type: 'logic_compare' },
          { kind: 'block', type: 'logic_operation' },
          { kind: 'block', type: 'logic_negate' },
          { kind: 'block', type: 'logic_boolean' },
          { kind: 'block', type: 'logic_ternary' }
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
          { kind: 'block', type: 'math_modulo' },
          { kind: 'block', type: 'math_single' },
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
          { kind: 'block', type: 'mp_str_find', inputs: { STR: TXT('hello'), SUB: TXT('e') } }
        ]
      },
      { kind: 'category', name: '📦 变量', colour: '#FF8C1A', custom: 'VARIABLE' },

      { kind: 'sep' },

      // ==================== 第二层：进阶功能（网络、视觉、存储、通信、数据结构、底层） ====================
      {
        kind: 'category', name: '📶 网络与物联网', colour: '#6366F1',
        contents: [
          { kind: 'block', type: 'k230_wifi_config' },
          { kind: 'block', type: 'k230_wifi_connect' },
          { kind: 'block', type: 'k230_wifi_isconnected' },
          { kind: 'block', type: 'k230_wifi_ip' },
          { kind: 'block', type: 'k230_wifi_reconnect_check' },
          { kind: 'block', type: 'k230_ntp_sync' },
          { kind: 'block', type: 'k230_mqtt_connect' },
          { kind: 'block', type: 'k230_mqtt_publish', inputs: { TOPIC: TXT('/public/01Studio/1'), MSG: TXT('Hello 01Studio!') } },
          { kind: 'block', type: 'k230_mqtt_subscribe', inputs: { TOPIC: TXT('/public/01Studio/2') } },
          { kind: 'block', type: 'k230_http_request', inputs: { PATH: TXT('/api/commands?device_id=kp05') } },
          { kind: 'block', type: 'k230_socket_tcp_send', inputs: { IP: TXT('192.168.1.100'), PORT: NUM(8080), DATA: TXT('Hello K230') } }
        ]
      },
      {
        kind: 'category', name: '📷 视觉与图像', colour: '#06B6D4',
        contents: [
          { kind: 'block', type: 'k230_cam_init' },
          { kind: 'block', type: 'k230_cam_snapshot' },
          { kind: 'block', type: 'k230_disp_show' },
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
          { kind: 'block', type: 'k230_ai_detected' },
          { kind: 'block', type: 'k230_ai_result_count' },
          { kind: 'block', type: 'k230_ai_cleanup' }
        ]
      },
      {
        kind: 'category', name: '💾 存储与时钟', colour: '#14B8A6',
        contents: [
          { kind: 'block', type: 'k230_rtc_get_str' },
          { kind: 'block', type: 'k230_rtc_get_part' },
          { kind: 'block', type: 'k230_rtc_recover' },
          { kind: 'block', type: 'k230_rtc_save' },
          { kind: 'block', type: 'mp_file_write', inputs: { PATH: TXT('/sdcard/log.txt'), CONTENT: TXT('hello\n') } },
          { kind: 'block', type: 'mp_file_read', inputs: { PATH: TXT('/sdcard/log.txt') } },
          { kind: 'block', type: 'k230_file_exists', inputs: { PATH: TXT('/sdcard/data.csv') } },
          { kind: 'block', type: 'mp_file_readlines', inputs: { PATH: TXT('/sdcard/log.txt') } },
          { kind: 'block', type: 'mp_os_listdir', inputs: { PATH: TXT('/sdcard') } },
          { kind: 'block', type: 'mp_os_op', inputs: { PATH: TXT('/sdcard/tmp.txt') } }
        ]
      },
      {
        kind: 'category', name: '📡 串口与总线', colour: '#0EA5E9',
        contents: [
          { kind: 'block', type: 'k230_i2c_init' },
          { kind: 'block', type: 'eco_generic_i2c_read' },
          { kind: 'block', type: 'k230_uart_init' },
          { kind: 'block', type: 'k230_uart_write', inputs: { DATA: TXT('Hello 01Studio!') } },
          { kind: 'block', type: 'k230_uart_read' },
          { kind: 'block', type: 'k230_chip_id' },
          { kind: 'block', type: 'k230_chip_temp' }
        ]
      },
      {
        kind: 'category', name: '📋 列表与字典', colour: '#7C3AED',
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
          { kind: 'block', type: 'mp_tuple_pair', inputs: { A: NUM(0), B: NUM(0) } },
          { kind: 'block', type: 'mp_set_from' },
          { kind: 'block', type: 'mp_dict_empty' },
          { kind: 'block', type: 'mp_dict_set', inputs: { KEY: TXT('temp'), VAL: NUM(25) } },
          { kind: 'block', type: 'mp_dict_get', inputs: { KEY: TXT('temp'), DEF: NUM(0) } },
          { kind: 'block', type: 'mp_dict_del', inputs: { KEY: TXT('temp') } },
          { kind: 'block', type: 'mp_dict_view' },
          { kind: 'block', type: 'mp_json_dumps' },
          { kind: 'block', type: 'mp_json_loads', inputs: { TEXT: TXT('{"id":"pump1","action":"on"}') } }
        ]
      },
      { kind: 'category', name: '🧩 函数', colour: '#FF6680', custom: 'PROCEDURE' },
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
          { kind: 'block', type: 'mp_ticks_diff' },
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

      // ==================== 第三层：专属课题项目积木（单独归类排在最后） ====================
      {
        kind: 'category', name: '🌱 专题与案例', colour: '#059669',
        contents: [
          { kind: 'label', text: '📚 18套官方与教学案例（点击一键载入）', 'web-class': 'k230-flyout-section-label' },
          { kind: 'button', text: '▶ ① 入门：板载蓝灯闪烁 (GPIO52)', callbackKey: 'load_ex_blink_led', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ② 入门：十字路口红绿灯', callbackKey: 'load_ex_traffic_light', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ③ 声光：按键控制蜂鸣器与彩灯', callbackKey: 'load_ex_neopixel_buzzer', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ④ 传感：超声波感应垃圾桶 (舵机)', callbackKey: 'load_ex_smart_trashbin', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑤ 传感：人体红外感应夜灯 (RGB)', callbackKey: 'load_ex_pir_nightlight', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑥ 传感：OLED 桌面温湿度气象站', callbackKey: 'load_ex_oled_weather', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑦ 语音：智能中文播报电子门铃', callbackKey: 'load_ex_voice_doorbell', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑧ 小车：超声波智能避障四驱车', callbackKey: 'load_ex_smart_car', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑨ 物联网：WiFi + MQTT 远程上报', callbackKey: 'load_ex_mqtt_iot', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑩ AI视觉：摄像头识别二维码', callbackKey: 'load_ex_vision_qrcode', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑪ AI视觉：摄像头红色追踪报警', callbackKey: 'load_ex_vision_color', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑫ 综合专题：智慧农业全自动监测', callbackKey: 'load_ex_smart_farm', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑬ AI视觉：KPU 实时人脸检测', callbackKey: 'load_ex_ai_face_detect', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑭ AI视觉：KPU 老人跌倒检测报警', callbackKey: 'load_ex_ai_falldown_alarm', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑮ AI视觉：KPU 手掌检测蓝灯交互', callbackKey: 'load_ex_ai_hand_gesture', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑯ AI视觉：KPU 车牌检测识别', callbackKey: 'load_ex_ai_licence_plate', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑰ AI视觉：YOLOv8n 物体实时检测', callbackKey: 'load_ex_ai_yolov8_object', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'button', text: '▶ ⑱ 基础实验：芯片温度与 WAV 播报', callbackKey: 'load_ex_audio_temp_monitor', 'web-class': 'k230-example-flyout-btn' },
          { kind: 'label', text: '🌱 智慧农业专用积木', 'web-class': 'k230-flyout-section-label' },
          { kind: 'block', type: 'k230_cloud_config' },
          { kind: 'block', type: 'k230_cloud_upload_sensor' },
          { kind: 'block', type: 'k230_cloud_poll_commands' },
          { kind: 'block', type: 'k230_soil_humidity_pct' },
          { kind: 'block', type: 'k230_soil_voltage' },
          { kind: 'block', type: 'k230_light_voltage' },
          { kind: 'block', type: 'k230_motor6612_init' },
          { kind: 'block', type: 'k230_pump_water_sec', inputs: { SEC: NUM(3) } },
          { kind: 'block', type: 'k230_pump_control', inputs: { DUTY: NUM(80), DUR: NUM(3) } },
          { kind: 'block', type: 'k230_fan_control', inputs: { DUTY: NUM(100), DUR: NUM(0) } },
          { kind: 'block', type: 'k230_process_auto_off' },
          { kind: 'block', type: 'k230_motor_cleanup' },
          { kind: 'block', type: 'k230_hardware_control', inputs: { TARGET: TXT('pump1'), ACTION: TXT('on'), DUR: NUM(5) } },
          { kind: 'block', type: 'k230_strategy_config' },
          { kind: 'block', type: 'k230_strategy_levels' },
          { kind: 'block', type: 'k230_strategy_run' },
          { kind: 'block', type: 'k230_csv_init' },
          { kind: 'block', type: 'k230_csv_append_sensor' },
          { kind: 'block', type: 'k230_buffer_resend' }
        ]
      }
    ]
  };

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
    toolbox: TOOLBOX,
    renderer: 'apple_glass',
    theme: lightTheme,
    media: 'vendor/blockly/media/',
    grid: { spacing: 22, length: 2, colour: '#cbd5e1', snap: true },
    zoom: { controls: true, wheel: true, startScale: 1.15, maxScale: 1.8, minScale: 0.4, scaleSpeed: 1.12 },
    trashcan: true,
    move: { scrollbars: true, drag: true, wheel: true }
  });


  // v3.7: 商业级左侧分类栏（精确同色系柔光高亮，高对比度文字永不被遮挡）
  (function enhanceToolboxCategoryPills() {
    function hexToRgb(hex) {
      const m = (hex || '#3b82f6').replace('#', '');
      const n = parseInt(m.length === 3 ? m.split('').map(c => c + c).join('') : m, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const catMeta = (TOOLBOX.contents || []).filter(c => c.kind === 'category');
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
      if (!el.querySelector('.k230-cat-dot')) {
        const dot = document.createElement('span');
        dot.className = 'k230-cat-dot';
        dot.style.backgroundColor = col;
        el.insertBefore(dot, el.firstChild);
      }
    });
  })();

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
      #blocklyDiv svg .blocklyEditableField text,
      #blocklyDiv svg .blocklyEditableField > text.blocklyText,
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
# Generated by K230Blockly Studio v3.9 (01Studio CanMV K230)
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
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function loadExample(key) {
    const ex = window.K230_EXAMPLES && window.K230_EXAMPLES[key];
    if (!ex) return;
    workspace.clear();
    Blockly.serialization.workspaces.load(ex.workspace, workspace);
    workspace.scrollCenter();
    refreshCode();
    showToast('已加载例程：' + ex.title);
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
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

  // v3.8: 悬浮于积木抽屉右上角的钉住/隐藏图标（实时对齐抽屉位置）
  let flyoutPinned = false;
  const flyoutPinDock = document.getElementById('flyoutPinDock');
  const btnPinFlyout = document.getElementById('btnPinFlyout');
  const btnHideFlyout = document.getElementById('btnHideFlyout');

  function syncFlyoutPinDockPosition() {
    if (!flyoutPinDock) return;
    if (editorMode === 'code') {
      flyoutPinDock.classList.remove('visible');
      return;
    }
    const tb = workspace.getToolbox();
    const flyout = tb ? tb.getFlyout() : null;
    const isOpen = !!(flyout && flyout.isVisible && flyout.isVisible());
    if (!isOpen) {
      flyoutPinDock.classList.remove('visible');
      flyoutPinDock.setAttribute('aria-hidden', 'true');
      return;
    }
    const paneRect = document.getElementById('mainEditorPane').getBoundingClientRect();
    const flySvg = document.querySelector('#blocklyDiv svg.blocklyFlyout');
    if (flySvg) {
      const r = flySvg.getBoundingClientRect();
      if (r.width > 30) {
        const dockW = Math.max(106, flyoutPinDock.offsetWidth || 108);
        const leftPos = Math.max(150, Math.min((r.right - paneRect.left) - dockW - 14, paneRect.width - dockW - 12));
        flyoutPinDock.style.left = leftPos + 'px';
        flyoutPinDock.style.top = '10px';
        flyoutPinDock.classList.add('visible');
        flyoutPinDock.setAttribute('aria-hidden', 'false');
        return;
      }
    }
    flyoutPinDock.classList.remove('visible');
  }

  function applyFlyoutPinState(pinned) {
    flyoutPinned = !!pinned;
    const tb = workspace.getToolbox();
    const flyout = tb ? tb.getFlyout() : null;
    if (flyout) {
      flyout.autoClose = !flyoutPinned;
    }
    if (btnPinFlyout) {
      btnPinFlyout.classList.toggle('pinned', flyoutPinned);
      btnPinFlyout.title = flyoutPinned ? '已钉住积木区（点击恢复自动收起）' : '钉住积木区常驻显示';
      const txtEl = document.getElementById('pinFlyoutText');
      if (txtEl) txtEl.textContent = flyoutPinned ? '已钉住' : '钉住';
    }
    setTimeout(syncFlyoutPinDockPosition, 30);
  }

  if (btnPinFlyout) {
    btnPinFlyout.addEventListener('click', (e) => {
      e.stopPropagation();
      applyFlyoutPinState(!flyoutPinned);
      showToast(flyoutPinned ? '已钉住积木区（常驻显示）' : '已取消钉住（自动收起）');
    });
  }

  if (btnHideFlyout) {
    btnHideFlyout.addEventListener('click', (e) => {
      e.stopPropagation();
      if (flyoutPinned) applyFlyoutPinState(false);
      const tb = workspace.getToolbox();
      if (tb) {
        tb.clearSelection();
        const flyout = tb.getFlyout();
        if (flyout && flyout.hide) flyout.hide();
      }
      syncFlyoutPinDockPosition();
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
    statusPill.textContent = isConnected ? ('✅ ' + statusText) : '未连接电脑';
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
    errorDoctorBox.innerHTML = diagnoses.map((d) => {
      const steps = String(d.tips || '').split('\n').filter(Boolean);
      return `
      <div class="doc-card">
        <div class="doc-card-head">
          <span class="doc-card-title">🩺 中英报错诊断：${escapeHtml(d.zh)}</span>
        </div>
        <div class="doc-card-en">英文原文 (EN)：${escapeHtml(d.en)}</div>
        <div style="font-weight:600;margin-bottom:2px;">排查步骤指引：</div>
        <div style="color:var(--text-secondary);line-height:1.5;">
          ${steps.map((s) => `<div>${escapeHtml(s)}</div>`).join('')}
        </div>
      </div>`;
    }).join('');
  }

  K230Serial.init({
    onLog(text) {
      serialLog.textContent += text;
      serialLog.scrollTop = serialLog.scrollHeight;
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
      btnDemoConnect.textContent = '🎬 动画演示';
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
      await K230Serial.runCode(currentCode);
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
      if (sp) sp.textContent = side === 'back' ? '翻正面' : '翻背面';
    });
  }

  const btnDemoConnectMenu = document.getElementById('btnDemoConnectMenu');
  if (btnDemoConnectMenu) btnDemoConnectMenu.addEventListener('click', () => openDemoAnim());

  const btnCheckCodeMenu = document.getElementById('btnCheckCodeMenu');
  if (btnCheckCodeMenu) btnCheckCodeMenu.addEventListener('click', () => document.getElementById('btnCheckCode')?.click());

  const btnDeployLibsMenu = document.getElementById('btnDeployLibsMenu');
  if (btnDeployLibsMenu) btnDeployLibsMenu.addEventListener('click', () => document.getElementById('btnFsDeployLibs')?.click());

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

  // 启动时应用已保存的软件配置
  applyIdeSettings(loadIdeSettings());

  loadExample('smart_farm');
  updateCheckerBadge();
})();
