/**
 * 内置 K230 图形化编程例程 (Blockly JSON Serialization 格式)
 */
window.K230_EXAMPLES = {
  smart_farm: {
    title: '🌱 智慧农业：数据采集、云端控制与自动浇水（完整复刻脚本）',
    workspace: {
      blocks: {
        languageVersion: 0,
        blocks: [
          {
            type: 'k230_program_start',
            x: 40,
            y: 30,
            inputs: {
              SETUP: {
                block: {
                  type: 'k230_wifi_config',
                  fields: { SSID: '202教室', PWD: 'kp8888888' },
                  next: {
                    block: {
                      type: 'k230_cloud_config',
                      fields: {
                        HOST: 'ai-edu-platform.codemao.cn',
                        PORT: 80,
                        DEV_ID: 'kp05',
                        GRP_ID: 'C266G05',
                        GRP_NAME: 'TestGroup2'
                      },
                      next: {
                        block: {
                          type: 'k230_motor6612_init',
                          fields: { PUMP_PWR: 80, FAN_PWR: 100 },
                          next: {
                            block: {
                              type: 'k230_strategy_config',
                              fields: { HOUR: 8, WAIT_MIN: 10, STOP_HUM: 51 },
                              next: {
                                block: {
                                  type: 'k230_strategy_levels',
                                  fields: { LV_OK: 55, SEC_MID: 1, SEC_LOW: 3, SEC_CRIT: 5 },
                                  next: {
                                    block: {
                                      type: 'k230_rtc_recover',
                                      next: {
                                        block: {
                                          type: 'k230_csv_init',
                                          fields: {
                                            PATH: '/sdcard/data.csv',
                                            HEADER: 'timestamp,temperature,air_humidity,eco2,soil_voltage,light_voltage'
                                          },
                                          next: {
                                            block: {
                                              type: 'k230_scd4x_init',
                                              next: {
                                                block: {
                                                  type: 'k230_wifi_connect',
                                                  fields: { TIMEOUT: 15 },
                                                  next: {
                                                    block: {
                                                      type: 'controls_if',
                                                      inputs: {
                                                        IF0: { block: { type: 'k230_wifi_isconnected' } },
                                                        DO0: {
                                                          block: {
                                                            type: 'k230_ntp_sync',
                                                            fields: { HOST: 'ntp.aliyun.com', TZ: 8 },
                                                            next: { block: { type: 'k230_rtc_save' } }
                                                          }
                                                        }
                                                      },
                                                      next: {
                                                        block: {
                                                          type: 'k230_print',
                                                          inputs: {
                                                            TEXT: {
                                                              shadow: {
                                                                type: 'text',
                                                                fields: { TEXT: '🚀 全功能智慧农业系统已启动' }
                                                              }
                                                            }
                                                          }
                                                        }
                                                      }
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              },
              LOOP: {
                block: {
                  type: 'k230_wifi_reconnect_check',
                  fields: { SEC: 10 },
                  next: {
                    block: {
                      type: 'k230_process_auto_off',
                      next: {
                        block: {
                          type: 'k230_strategy_run',
                          next: {
                            block: {
                              type: 'k230_interval_task',
                              fields: { TASK_NAME: 'poll' },
                              inputs: {
                                INTERVAL: { shadow: { type: 'math_number', fields: { NUM: 3 } } },
                                DO: { block: { type: 'k230_cloud_poll_commands' } }
                              },
                              next: {
                                block: {
                                  type: 'k230_interval_task',
                                  fields: { TASK_NAME: 'ntp' },
                                  inputs: {
                                    INTERVAL: { shadow: { type: 'math_number', fields: { NUM: 3600 } } },
                                    DO: {
                                      block: {
                                        type: 'controls_if',
                                        inputs: {
                                          IF0: { block: { type: 'k230_wifi_isconnected' } },
                                          DO0: {
                                            block: {
                                              type: 'k230_ntp_sync',
                                              fields: { HOST: 'ntp.aliyun.com', TZ: 8 }
                                            }
                                          }
                                        }
                                      }
                                    }
                                  },
                                  next: {
                                    block: {
                                      type: 'k230_interval_task',
                                      fields: { TASK_NAME: 'upload' },
                                      inputs: {
                                        INTERVAL: { shadow: { type: 'math_number', fields: { NUM: 10 } } },
                                        DO: {
                                          block: {
                                            type: 'k230_rtc_save',
                                            next: {
                                              block: {
                                                type: 'k230_scd4x_measure',
                                                next: {
                                                  block: {
                                                    type: 'k230_cloud_upload_sensor',
                                                    next: { block: { type: 'k230_csv_append_sensor' } }
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      },
                                      next: {
                                        block: {
                                          type: 'k230_sleep',
                                          fields: { UNIT: 's' },
                                          inputs: {
                                            DURATION: { shadow: { type: 'math_number', fields: { NUM: 0.1 } } }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              },
              CLEANUP: {
                block: {
                  type: 'k230_print',
                  inputs: {
                    TEXT: { shadow: { type: 'text', fields: { TEXT: '🛑 系统停止运行，正在释放电机资源' } } }
                  },
                  next: { block: { type: 'k230_motor_cleanup' } }
                }
              }
            }
          }
        ]
      }
    }
  },

  blink_led: {
    title: '💡 基础实验：点亮并闪烁板载蓝灯 (GPIO52)',
    workspace: {
      blocks: {
        languageVersion: 0,
        blocks: [
          {
            type: 'k230_program_start',
            x: 50,
            y: 40,
            inputs: {
              SETUP: {
                block: {
                  type: 'k230_print',
                  inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: '01Studio CanMV K230 LED 闪烁实验启动' } } } }
                }
              },
              LOOP: {
                block: {
                  type: 'k230_led_set',
                  fields: { STATE: '1' },
                  next: {
                    block: {
                      type: 'k230_sleep',
                      fields: { UNIT: 'ms' },
                      inputs: { DURATION: { shadow: { type: 'math_number', fields: { NUM: 500 } } } },
                      next: {
                        block: {
                          type: 'k230_led_set',
                          fields: { STATE: '0' },
                          next: {
                            block: {
                              type: 'k230_sleep',
                              fields: { UNIT: 'ms' },
                              inputs: { DURATION: { shadow: { type: 'math_number', fields: { NUM: 500 } } } }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        ]
      }
    }
  },

  mqtt_iot: {
    title: '📡 物联网实验：WiFi 联网与 MQTT 发布土壤湿度',
    workspace: {
      blocks: {
        languageVersion: 0,
        blocks: [
          {
            type: 'k230_program_start',
            x: 50,
            y: 40,
            inputs: {
              SETUP: {
                block: {
                  type: 'k230_wifi_config',
                  fields: { SSID: '01Studio', PWD: '88888888' },
                  next: {
                    block: {
                      type: 'k230_wifi_connect',
                      fields: { TIMEOUT: 15 },
                      next: {
                        block: {
                          type: 'k230_mqtt_connect',
                          fields: { SERVER: 'mq.tongxinmao.com', PORT: 18830, CID: '01Studio-CanMV-K230' }
                        }
                      }
                    }
                  }
                }
              },
              LOOP: {
                block: {
                  type: 'k230_mqtt_publish',
                  inputs: {
                    TOPIC: { shadow: { type: 'text', fields: { TEXT: '/public/01Studio/soil' } } },
                    MSG: { block: { type: 'k230_soil_humidity_pct' } }
                  },
                  next: {
                    block: {
                      type: 'k230_sleep',
                      fields: { UNIT: 's' },
                      inputs: { DURATION: { shadow: { type: 'math_number', fields: { NUM: 3 } } } }
                    }
                  }
                }
              }
            }
          }
        ]
      }
    }
  },

  neopixel_buzzer: {
    title: '🌈 声光实验：按键控制蜂鸣器与 NeoPixel 彩灯',
    workspace: {
      blocks: {
        languageVersion: 0,
        blocks: [
          {
            type: 'k230_program_start',
            x: 50,
            y: 40,
            inputs: {
              SETUP: {
                block: {
                  type: 'k230_neopixel_init',
                  fields: { PIN: 42, COUNT: 30 }
                }
              },
              LOOP: {
                block: {
                  type: 'controls_if',
                  inputs: {
                    IF0: { block: { type: 'k230_key_pressed', fields: { PIN: 21 } } },
                    DO0: {
                      block: {
                        type: 'k230_neopixel_fill',
                        inputs: {
                          R: { shadow: { type: 'math_number', fields: { NUM: 0 } } },
                          G: { shadow: { type: 'math_number', fields: { NUM: 255 } } },
                          B: { shadow: { type: 'math_number', fields: { NUM: 120 } } }
                        },
                        next: {
                          block: {
                            type: 'k230_buzzer_note',
                            fields: { CH: '1', NOTE: '523' },
                            inputs: { MS: { shadow: { type: 'math_number', fields: { NUM: 200 } } } }
                          }
                        }
                      }
                    }
                  },
                  next: {
                    block: {
                      type: 'k230_sleep',
                      fields: { UNIT: 'ms' },
                      inputs: { DURATION: { shadow: { type: 'math_number', fields: { NUM: 50 } } } }
                    }
                  }
                }
              }
            }
          }
        ]
      }
    }
  },

  vision_qrcode: {
    title: '📷 视觉实验：摄像头扫描二维码并屏幕显示',
    workspace: {
      blocks: {
        languageVersion: 0,
        blocks: [
          {
            type: 'k230_program_start',
            x: 50,
            y: 40,
            inputs: {
              SETUP: {
                block: {
                  type: 'k230_cam_init',
                  fields: { RES: '800x480', DISP: 'ST7701' }
                }
              },
              LOOP: {
                block: {
                  type: 'k230_cam_snapshot',
                  next: {
                    block: {
                      type: 'k230_vision_qrcode',
                      fields: { KIND: 'qr' },
                      next: {
                        block: {
                          type: 'controls_if',
                          inputs: {
                            IF0: {
                              block: {
                                type: 'logic_compare',
                                fields: { OP: 'NEQ' },
                                inputs: {
                                  A: { block: { type: 'k230_vision_code_text' } },
                                  B: { shadow: { type: 'text', fields: { TEXT: '' } } }
                                }
                              }
                            },
                            DO0: {
                              block: {
                                type: 'k230_print',
                                inputs: { TEXT: { block: { type: 'k230_vision_code_text' } } }
                              }
                            }
                          },
                          next: { block: { type: 'k230_disp_show' } }
                        }
                      }
                    }
                  }
                }
              },
              CLEANUP: {
                block: { type: 'k230_cam_cleanup' }
              }
            }
          }
        ]
      }
    }
  }
,
  ai_face_detect: {
    title: '⑬ AI视觉：KPU 实时人脸检测（01Studio 官方）',
    workspace: {
      blocks: {
        languageVersion: 0,
        blocks: [{
          type: 'k230_program_start', x: 40, y: 30,
          inputs: {
            SETUP: {
              block: {
                type: 'k230_ai_pipeline_init', fields: { DISP: 'lcd3_5', RES: '320' },
                next: {
                  block: {
                    type: 'k230_ai_load_model', fields: { MODEL: 'face_det', CONF: 50 },
                    next: {
                      block: {
                        type: 'k230_print',
                        inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'KPU 人脸检测已启动' } } } }
                      }
                    }
                  }
                }
              }
            },
            LOOP: {
              block: {
                type: 'k230_ai_run_frame',
                next: {
                  block: {
                    type: 'controls_if',
                    inputs: {
                      IF0: { block: { type: 'k230_ai_detected', fields: { LABEL: '' } } },
                      DO0: {
                        block: {
                          type: 'k230_led_set', fields: { STATE: '1' },
                          next: {
                            block: {
                              type: 'k230_print',
                              inputs: { TEXT: { block: { type: 'k230_ai_result_count' } } }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            CLEANUP: {
              block: { type: 'k230_ai_cleanup' }
            }
          }
        }]
      }
    }
  },

  ai_falldown_alarm: {
    title: '⑭ AI视觉：KPU 老人跌倒检测与蜂鸣报警（01Studio 官方）',
    workspace: {
      blocks: {
        languageVersion: 0,
        blocks: [{
          type: 'k230_program_start', x: 40, y: 30,
          inputs: {
            SETUP: {
              block: {
                type: 'k230_ai_pipeline_init', fields: { DISP: 'lcd3_5', RES: '640' },
                next: {
                  block: {
                    type: 'k230_ai_load_model', fields: { MODEL: 'falldown', CONF: 50 }
                  }
                }
              }
            },
            LOOP: {
              block: {
                type: 'k230_ai_run_frame',
                next: {
                  block: {
                    type: 'controls_if',
                    inputs: {
                      IF0: { block: { type: 'k230_ai_detected', fields: { LABEL: 'Fall' } } },
                      DO0: {
                        block: {
                          type: 'k230_buzzer_note',
                          fields: { CH: '0', NOTE: '523' },
                          inputs: { MS: { shadow: { type: 'math_number', fields: { NUM: 400 } } } },
                          next: {
                            block: {
                              type: 'k230_print',
                              inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: '警报：检测到人员跌倒！' } } } }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            CLEANUP: {
              block: {
                type: 'k230_buzzer_stop', fields: { CH: '0' },
                next: { block: { type: 'k230_ai_cleanup' } }
              }
            }
          }
        }]
      }
    }
  },

  ai_hand_gesture: {
    title: '⑮ AI视觉：KPU 手掌检测与板载蓝灯交互（01Studio 官方）',
    workspace: {
      blocks: {
        languageVersion: 0,
        blocks: [{
          type: 'k230_program_start', x: 40, y: 30,
          inputs: {
            SETUP: {
              block: {
                type: 'k230_ai_pipeline_init', fields: { DISP: 'lcd3_5', RES: '320' },
                next: {
                  block: { type: 'k230_ai_load_model', fields: { MODEL: 'hand_det', CONF: 50 } }
                }
              }
            },
            LOOP: {
              block: {
                type: 'k230_ai_run_frame',
                next: {
                  block: {
                    type: 'controls_if',
                    extraState: { hasElse: true },
                    inputs: {
                      IF0: { block: { type: 'k230_ai_detected', fields: { LABEL: '' } } },
                      DO0: { block: { type: 'k230_led_set', fields: { STATE: '1' } } },
                      ELSE: { block: { type: 'k230_led_set', fields: { STATE: '0' } } }
                    }
                  }
                }
              }
            },
            CLEANUP: { block: { type: 'k230_ai_cleanup' } }
          }
        }]
      }
    }
  },

  ai_licence_plate: {
    title: '⑯ AI视觉：KPU 车牌检测识别（01Studio 官方）',
    workspace: {
      blocks: {
        languageVersion: 0,
        blocks: [{
          type: 'k230_program_start', x: 40, y: 30,
          inputs: {
            SETUP: {
              block: {
                type: 'k230_ai_pipeline_init', fields: { DISP: 'hdmi', RES: '640' },
                next: {
                  block: { type: 'k230_ai_load_model', fields: { MODEL: 'licence_det', CONF: 50 } }
                }
              }
            },
            LOOP: {
              block: {
                type: 'k230_ai_run_frame',
                next: {
                  block: {
                    type: 'controls_if',
                    inputs: {
                      IF0: { block: { type: 'k230_ai_detected', fields: { LABEL: '' } } },
                      DO0: {
                        block: {
                          type: 'k230_print',
                          inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: '检测到车辆牌照' } } } }
                        }
                      }
                    }
                  }
                }
              }
            },
            CLEANUP: { block: { type: 'k230_ai_cleanup' } }
          }
        }]
      }
    }
  },

  ai_yolov8_object: {
    title: '⑰ AI视觉：YOLOv8n 80类物体实时检测（01Studio 官方）',
    workspace: {
      blocks: {
        languageVersion: 0,
        blocks: [{
          type: 'k230_program_start', x: 40, y: 30,
          inputs: {
            SETUP: {
              block: {
                type: 'k230_ai_pipeline_init', fields: { DISP: 'lcd3_5', RES: '320' },
                next: {
                  block: { type: 'k230_ai_load_model', fields: { MODEL: 'yolov8n', CONF: 45 } }
                }
              }
            },
            LOOP: {
              block: {
                type: 'k230_ai_run_frame',
                next: {
                  block: {
                    type: 'controls_if',
                    inputs: {
                      IF0: { block: { type: 'k230_ai_detected', fields: { LABEL: '' } } },
                      DO0: {
                        block: {
                          type: 'k230_print',
                          inputs: { TEXT: { block: { type: 'k230_ai_result_count' } } }
                        }
                      }
                    }
                  }
                }
              }
            },
            CLEANUP: { block: { type: 'k230_ai_cleanup' } }
          }
        }]
      }
    }
  },

  audio_temp_monitor: {
    title: '⑱ 基础实验：主控芯片温度监测与 WAV 语音播报（01Studio 官方）',
    workspace: {
      blocks: {
        languageVersion: 0,
        blocks: [{
          type: 'k230_program_start', x: 40, y: 30,
          inputs: {
            SETUP: {
              block: {
                type: 'k230_print',
                inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: '开始监测 K230 主控温度与 WAV 语音播报' } } } },
                next: {
                  block: {
                    type: 'k230_audio_play_wav',
                    fields: { PATH: '/sdcard/examples/utils/wozai.wav', VOL: 85 }
                  }
                }
              }
            },
            LOOP: {
              block: {
                type: 'k230_print',
                inputs: { TEXT: { block: { type: 'k230_chip_temp' } } },
                next: {
                  block: {
                    type: 'k230_sleep',
                    fields: { UNIT: 's' },
                    inputs: { DURATION: { shadow: { type: 'math_number', fields: { NUM: 2 } } } }
                  }
                }
              }
            }
          }
        }]
      }
    }
  }

};

Object.assign(window.K230_EXAMPLES, {
  "traffic_light": {
    "title": "traffic_light",
    "workspace": {
      "blocks": {
        "languageVersion": 0,
        "blocks": [
          {
            "type": "k230_program_start",
            "x": 36,
            "y": 24,
            "inputs": {
              "SETUP": {
                "block": {
                  "type": "mp_while_true",
                  "inputs": {
                    "DO": {
                      "block": {
                        "type": "eco_traffic_light_set",
                        "fields": {
                          "PIN_R": "2",
                          "PIN_Y": "5",
                          "PIN_G": "6",
                          "STATE": "GREEN"
                        },
                        "next": {
                          "block": {
                            "type": "k230_sleep",
                            "fields": {
                              "UNIT": "s"
                            },
                            "inputs": {
                              "DURATION": {
                                "block": {
                                  "type": "math_number",
                                  "fields": {
                                    "NUM": 5
                                  }
                                }
                              }
                            },
                            "next": {
                              "block": {
                                "type": "eco_traffic_light_set",
                                "fields": {
                                  "PIN_R": "2",
                                  "PIN_Y": "5",
                                  "PIN_G": "6",
                                  "STATE": "YELLOW"
                                },
                                "next": {
                                  "block": {
                                    "type": "k230_sleep",
                                    "fields": {
                                      "UNIT": "s"
                                    },
                                    "inputs": {
                                      "DURATION": {
                                        "block": {
                                          "type": "math_number",
                                          "fields": {
                                            "NUM": 2
                                          }
                                        }
                                      }
                                    },
                                    "next": {
                                      "block": {
                                        "type": "eco_traffic_light_set",
                                        "fields": {
                                          "PIN_R": "2",
                                          "PIN_Y": "5",
                                          "PIN_G": "6",
                                          "STATE": "RED"
                                        },
                                        "next": {
                                          "block": {
                                            "type": "k230_sleep",
                                            "fields": {
                                              "UNIT": "s"
                                            },
                                            "inputs": {
                                              "DURATION": {
                                                "block": {
                                                  "type": "math_number",
                                                  "fields": {
                                                    "NUM": 5
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        ]
      }
    }
  },
  "smart_trashbin": {
    "title": "smart_trashbin",
    "workspace": {
      "blocks": {
        "languageVersion": 0,
        "blocks": [
          {
            "type": "k230_program_start",
            "x": 36,
            "y": 24,
            "inputs": {
              "SETUP": {
                "block": {
                  "type": "k230_servo_angle_slider",
                  "fields": {
                    "CH": "0",
                    "ANGLE": 0
                  },
                  "next": {
                    "block": {
                      "type": "mp_while_true",
                      "inputs": {
                        "DO": {
                          "block": {
                            "type": "controls_if",
                            "extraState": {
                              "hasElse": true
                            },
                            "inputs": {
                              "IF0": {
                                "block": {
                                  "type": "logic_compare",
                                  "fields": {
                                    "OP": "LT"
                                  },
                                  "inputs": {
                                    "A": {
                                      "block": {
                                        "type": "eco_hcsr04_read",
                                        "fields": {
                                          "TRIG": "2",
                                          "ECHO": "5"
                                        }
                                      }
                                    },
                                    "B": {
                                      "block": {
                                        "type": "math_number",
                                        "fields": {
                                          "NUM": 20
                                        }
                                      }
                                    }
                                  }
                                }
                              },
                              "DO0": {
                                "block": {
                                  "type": "k230_servo_angle_slider",
                                  "fields": {
                                    "CH": "0",
                                    "ANGLE": 90
                                  },
                                  "next": {
                                    "block": {
                                      "type": "k230_print",
                                      "inputs": {
                                        "TEXT": {
                                          "block": {
                                            "type": "text",
                                            "fields": {
                                              "TEXT": "有人靠近，自动开盖！"
                                            }
                                          }
                                        }
                                      },
                                      "next": {
                                        "block": {
                                          "type": "k230_sleep",
                                          "fields": {
                                            "UNIT": "s"
                                          },
                                          "inputs": {
                                            "DURATION": {
                                              "block": {
                                                "type": "math_number",
                                                "fields": {
                                                  "NUM": 3
                                                }
                                              }
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              },
                              "ELSE": {
                                "block": {
                                  "type": "k230_servo_angle_slider",
                                  "fields": {
                                    "CH": "0",
                                    "ANGLE": 0
                                  },
                                  "next": {
                                    "block": {
                                      "type": "k230_sleep",
                                      "fields": {
                                        "UNIT": "ms"
                                      },
                                      "inputs": {
                                        "DURATION": {
                                          "block": {
                                            "type": "math_number",
                                            "fields": {
                                              "NUM": 200
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        ]
      }
    }
  },
  "pir_nightlight": {
    "title": "pir_nightlight",
    "workspace": {
      "blocks": {
        "languageVersion": 0,
        "blocks": [
          {
            "type": "k230_program_start",
            "x": 36,
            "y": 24,
            "inputs": {
              "SETUP": {
                "block": {
                  "type": "mp_while_true",
                  "inputs": {
                    "DO": {
                      "block": {
                        "type": "controls_if",
                        "extraState": {
                          "hasElse": true
                        },
                        "inputs": {
                          "IF0": {
                            "block": {
                              "type": "eco_pir_read",
                              "fields": {
                                "PIN": "2"
                              }
                            }
                          },
                          "DO0": {
                            "block": {
                              "type": "eco_rgb_led_set",
                              "fields": {
                                "PIN_R": "42",
                                "PIN_G": "43",
                                "PIN_B": "46",
                                "R": 255,
                                "G": 210,
                                "B": 120
                              },
                              "next": {
                                "block": {
                                  "type": "k230_sleep",
                                  "fields": {
                                    "UNIT": "s"
                                  },
                                  "inputs": {
                                    "DURATION": {
                                      "block": {
                                        "type": "math_number",
                                        "fields": {
                                          "NUM": 5
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          },
                          "ELSE": {
                            "block": {
                              "type": "eco_rgb_led_set",
                              "fields": {
                                "PIN_R": "42",
                                "PIN_G": "43",
                                "PIN_B": "46",
                                "R": 0,
                                "G": 0,
                                "B": 0
                              },
                              "next": {
                                "block": {
                                  "type": "k230_sleep",
                                  "fields": {
                                    "UNIT": "ms"
                                  },
                                  "inputs": {
                                    "DURATION": {
                                      "block": {
                                        "type": "math_number",
                                        "fields": {
                                          "NUM": 200
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        ]
      }
    }
  },
  "oled_weather": {
    "title": "oled_weather",
    "workspace": {
      "blocks": {
        "languageVersion": 0,
        "blocks": [
          {
            "type": "k230_program_start",
            "x": 36,
            "y": 24,
            "inputs": {
              "SETUP": {
                "block": {
                  "type": "eco_oled_init",
                  "next": {
                    "block": {
                      "type": "mp_while_true",
                      "inputs": {
                        "DO": {
                          "block": {
                            "type": "eco_oled_clear",
                            "next": {
                              "block": {
                                "type": "eco_oled_text",
                                "fields": {
                                  "X": 0,
                                  "Y": 0
                                },
                                "inputs": {
                                  "TEXT": {
                                    "block": {
                                      "type": "text",
                                      "fields": {
                                        "TEXT": "K230 Weather"
                                      }
                                    }
                                  }
                                },
                                "next": {
                                  "block": {
                                    "type": "eco_oled_text",
                                    "fields": {
                                      "X": 0,
                                      "Y": 20
                                    },
                                    "inputs": {
                                      "TEXT": {
                                        "block": {
                                          "type": "eco_dht_read",
                                          "fields": {
                                            "MODEL": "DHT11",
                                            "PIN": "2",
                                            "METRIC": "temp"
                                          }
                                        }
                                      }
                                    },
                                    "next": {
                                      "block": {
                                        "type": "eco_oled_text",
                                        "fields": {
                                          "X": 0,
                                          "Y": 40
                                        },
                                        "inputs": {
                                          "TEXT": {
                                            "block": {
                                              "type": "eco_dht_read",
                                              "fields": {
                                                "MODEL": "DHT11",
                                                "PIN": "2",
                                                "METRIC": "humi"
                                              }
                                            }
                                          }
                                        },
                                        "next": {
                                          "block": {
                                            "type": "k230_sleep",
                                            "fields": {
                                              "UNIT": "s"
                                            },
                                            "inputs": {
                                              "DURATION": {
                                                "block": {
                                                  "type": "math_number",
                                                  "fields": {
                                                    "NUM": 2
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        ]
      }
    }
  },
  "voice_doorbell": {
    "title": "voice_doorbell",
    "workspace": {
      "blocks": {
        "languageVersion": 0,
        "blocks": [
          {
            "type": "k230_program_start",
            "x": 36,
            "y": 24,
            "inputs": {
              "SETUP": {
                "block": {
                  "type": "mp_while_true",
                  "inputs": {
                    "DO": {
                      "block": {
                        "type": "controls_if",
                        "inputs": {
                          "IF0": {
                            "block": {
                              "type": "k230_key_pressed"
                            }
                          },
                          "DO0": {
                            "block": {
                              "type": "k230_led_set",
                              "fields": {
                                "STATE": "1"
                              },
                              "next": {
                                "block": {
                                  "type": "eco_tts_speak",
                                  "fields": {
                                    "SPEED": 5
                                  },
                                  "inputs": {
                                    "TEXT": {
                                      "block": {
                                        "type": "text",
                                        "fields": {
                                          "TEXT": "您好，欢迎光临人工智能实验室"
                                        }
                                      }
                                    }
                                  },
                                  "next": {
                                    "block": {
                                      "type": "k230_sleep",
                                      "fields": {
                                        "UNIT": "s"
                                      },
                                      "inputs": {
                                        "DURATION": {
                                          "block": {
                                            "type": "math_number",
                                            "fields": {
                                              "NUM": 2
                                            }
                                          }
                                        }
                                      },
                                      "next": {
                                        "block": {
                                          "type": "k230_led_set",
                                          "fields": {
                                            "STATE": "0"
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        },
                        "next": {
                          "block": {
                            "type": "k230_sleep",
                            "fields": {
                              "UNIT": "ms"
                            },
                            "inputs": {
                              "DURATION": {
                                "block": {
                                  "type": "math_number",
                                  "fields": {
                                    "NUM": 100
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        ]
      }
    }
  },
  "smart_car": {
    "title": "smart_car",
    "workspace": {
      "blocks": {
        "languageVersion": 0,
        "blocks": [
          {
            "type": "k230_program_start",
            "x": 36,
            "y": 24,
            "inputs": {
              "SETUP": {
                "block": {
                  "type": "mp_while_true",
                  "inputs": {
                    "DO": {
                      "block": {
                        "type": "controls_if",
                        "extraState": {
                          "hasElse": true
                        },
                        "inputs": {
                          "IF0": {
                            "block": {
                              "type": "logic_compare",
                              "fields": {
                                "OP": "LT"
                              },
                              "inputs": {
                                "A": {
                                  "block": {
                                    "type": "eco_hcsr04_read",
                                    "fields": {
                                      "TRIG": "2",
                                      "ECHO": "5"
                                    }
                                  }
                                },
                                "B": {
                                  "block": {
                                    "type": "math_number",
                                    "fields": {
                                      "NUM": 25
                                    }
                                  }
                                }
                              }
                            }
                          },
                          "DO0": {
                            "block": {
                              "type": "k230_car_move",
                              "fields": {
                                "DIR": "right"
                              },
                              "inputs": {
                                "SPEED": {
                                  "block": {
                                    "type": "math_number",
                                    "fields": {
                                      "NUM": 2400
                                    }
                                  }
                                }
                              },
                              "next": {
                                "block": {
                                  "type": "k230_sleep",
                                  "fields": {
                                    "UNIT": "ms"
                                  },
                                  "inputs": {
                                    "DURATION": {
                                      "block": {
                                        "type": "math_number",
                                        "fields": {
                                          "NUM": 500
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          },
                          "ELSE": {
                            "block": {
                              "type": "k230_car_move",
                              "fields": {
                                "DIR": "forward"
                              },
                              "inputs": {
                                "SPEED": {
                                  "block": {
                                    "type": "math_number",
                                    "fields": {
                                      "NUM": 3000
                                    }
                                  }
                                }
                              },
                              "next": {
                                "block": {
                                  "type": "k230_sleep",
                                  "fields": {
                                    "UNIT": "ms"
                                  },
                                  "inputs": {
                                    "DURATION": {
                                      "block": {
                                        "type": "math_number",
                                        "fields": {
                                          "NUM": 100
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        ]
      }
    }
  },
  "vision_color": {
    "title": "vision_color",
    "workspace": {
      "blocks": {
        "languageVersion": 0,
        "blocks": [
          {
            "type": "k230_program_start",
            "x": 36,
            "y": 24,
            "inputs": {
              "SETUP": {
                "block": {
                  "type": "k230_cam_init",
                  "fields": {
                    "RES": "640x480",
                    "DISP": "IDE"
                  },
                  "next": {
                    "block": {
                      "type": "mp_while_true",
                      "inputs": {
                        "DO": {
                          "block": {
                            "type": "k230_cam_snapshot",
                            "next": {
                              "block": {
                                "type": "k230_vision_find_color",
                                "fields": {
                                  "COLOR": "red"
                                },
                                "next": {
                                  "block": {
                                    "type": "controls_if",
                                    "extraState": {
                                      "hasElse": true
                                    },
                                    "inputs": {
                                      "IF0": {
                                        "block": {
                                          "type": "k230_vision_color_result",
                                          "fields": {
                                            "FIELD": "found"
                                          }
                                        }
                                      },
                                      "DO0": {
                                        "block": {
                                          "type": "k230_led_set",
                                          "fields": {
                                            "STATE": "1"
                                          },
                                          "next": {
                                            "block": {
                                              "type": "k230_print",
                                              "inputs": {
                                                "TEXT": {
                                                  "block": {
                                                    "type": "text",
                                                    "fields": {
                                                      "TEXT": "发现红色目标！"
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      },
                                      "ELSE": {
                                        "block": {
                                          "type": "k230_led_set",
                                          "fields": {
                                            "STATE": "0"
                                          }
                                        }
                                      }
                                    },
                                    "next": {
                                      "block": {
                                        "type": "k230_disp_show"
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        ]
      }
    }
  }
});

Object.assign(window.K230_EXAMPLES, {
  usb_cam_stream: {
    title: '📡 实时图传：USB 串口画面 + 红色目标检测回传',
    workspace: {
  "blocks": {
    "languageVersion": 0,
    "blocks": [
      {
        "type": "k230_program_start",
        "x": 36,
        "y": 24,
        "inputs": {
          "SETUP": {
            "block": {
              "type": "k230_cam_init",
              "fields": {
                "RES": "320x240",
                "DISP": "VIRT"
              },
              "next": {
                "block": {
                  "type": "mp_while_true",
                  "inputs": {
                    "DO": {
                      "block": {
                        "type": "k230_cam_snapshot",
                        "next": {
                          "block": {
                            "type": "k230_vision_find_color",
                            "fields": {
                              "COLOR": "RED"
                            },
                            "next": {
                              "block": {
                                "type": "k230_usb_stream_send",
                                "fields": {
                                  "QUALITY": 45,
                                  "INTERVAL": 180
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    ]
  }
}
  },
  wifi_mjpeg_stream: {
    title: '📶 实时图传：WiFi 局域网高清 MJPEG 视频流',
    workspace: {
  "blocks": {
    "languageVersion": 0,
    "blocks": [
      {
        "type": "k230_program_start",
        "x": 36,
        "y": 24,
        "inputs": {
          "SETUP": {
            "block": {
              "type": "k230_wifi_config",
              "fields": {
                "SSID": "你的WiFi名称",
                "PWD": "你的WiFi密码"
              },
              "next": {
                "block": {
                  "type": "k230_wifi_connect",
                  "fields": {
                    "TIMEOUT": 15
                  },
                  "next": {
                    "block": {
                      "type": "k230_cam_init",
                      "fields": {
                        "RES": "640x480",
                        "DISP": "VIRT"
                      },
                      "next": {
                        "block": {
                          "type": "k230_wifi_mjpeg_server",
                          "fields": {
                            "PORT": 8080,
                            "QUALITY": 60
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    ]
  }
}
  }
});

Object.assign(window.K230_EXAMPLES, {
  usb_ai_face: {
    title: "📡 USB 实时 AI：KPU 人脸检测与画框回传",
    workspace: {
  "blocks": {
    "languageVersion": 0,
    "blocks": [
      {
        "type": "k230_program_start",
        "x": 36,
        "y": 24,
        "inputs": {
          "SETUP": {
            "block": {
              "type": "k230_ai_pipeline_init",
              "fields": {
                "DISP": "virt",
                "RES": "320"
              },
              "next": {
                "block": {
                  "type": "k230_ai_load_model",
                  "fields": {
                    "MODEL": "face_det",
                    "CONF": 50
                  },
                  "next": {
                    "block": {
                      "type": "mp_while_true",
                      "inputs": {
                        "DO": {
                          "block": {
                            "type": "k230_ai_run_frame",
                            "next": {
                              "block": {
                                "type": "k230_ai_usb_stream",
                                "fields": {
                                  "QUALITY": 42,
                                  "INTERVAL": 220
                                },
                                "next": {
                                  "block": {
                                    "type": "controls_if",
                                    "extraState": {
                                      "hasElse": true
                                    },
                                    "inputs": {
                                      "IF0": {
                                        "block": {
                                          "type": "k230_ai_detected",
                                          "fields": {
                                            "LABEL": ""
                                          }
                                        }
                                      },
                                      "DO0": {
                                        "block": {
                                          "type": "k230_led_set",
                                          "fields": {
                                            "STATE": "1"
                                          },
                                          "next": {
                                            "block": {
                                              "type": "k230_print",
                                              "inputs": {
                                                "TEXT": {
                                                  "block": {
                                                    "type": "text",
                                                    "fields": {
                                                      "TEXT": "检测到人脸！"
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      },
                                      "ELSE": {
                                        "block": {
                                          "type": "k230_led_set",
                                          "fields": {
                                            "STATE": "0"
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    ]
  }
}
  },
  usb_ai_falldown: {
    title: "📡 USB 实时 AI：KPU 老人跌倒检测报警",
    workspace: {
  "blocks": {
    "languageVersion": 0,
    "blocks": [
      {
        "type": "k230_program_start",
        "x": 36,
        "y": 24,
        "inputs": {
          "SETUP": {
            "block": {
              "type": "k230_ai_pipeline_init",
              "fields": {
                "DISP": "virt",
                "RES": "640"
              },
              "next": {
                "block": {
                  "type": "k230_ai_load_model",
                  "fields": {
                    "MODEL": "falldown",
                    "CONF": 45
                  },
                  "next": {
                    "block": {
                      "type": "mp_while_true",
                      "inputs": {
                        "DO": {
                          "block": {
                            "type": "k230_ai_run_frame",
                            "next": {
                              "block": {
                                "type": "k230_ai_usb_stream",
                                "fields": {
                                  "QUALITY": 42,
                                  "INTERVAL": 220
                                },
                                "next": {
                                  "block": {
                                    "type": "controls_if",
                                    "extraState": {
                                      "hasElse": true
                                    },
                                    "inputs": {
                                      "IF0": {
                                        "block": {
                                          "type": "k230_ai_detected",
                                          "fields": {
                                            "LABEL": ""
                                          }
                                        }
                                      },
                                      "DO0": {
                                        "block": {
                                          "type": "k230_led_set",
                                          "fields": {
                                            "STATE": "1"
                                          },
                                          "next": {
                                            "block": {
                                              "type": "k230_print",
                                              "inputs": {
                                                "TEXT": {
                                                  "block": {
                                                    "type": "text",
                                                    "fields": {
                                                      "TEXT": "⚠️ 检测到跌倒风险！"
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      },
                                      "ELSE": {
                                        "block": {
                                          "type": "k230_led_set",
                                          "fields": {
                                            "STATE": "0"
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    ]
  }
}
  },
  usb_ai_hand: {
    title: "📡 USB 实时 AI：KPU 手掌与手势蓝灯交互",
    workspace: {
  "blocks": {
    "languageVersion": 0,
    "blocks": [
      {
        "type": "k230_program_start",
        "x": 36,
        "y": 24,
        "inputs": {
          "SETUP": {
            "block": {
              "type": "k230_ai_pipeline_init",
              "fields": {
                "DISP": "virt",
                "RES": "320"
              },
              "next": {
                "block": {
                  "type": "k230_ai_load_model",
                  "fields": {
                    "MODEL": "hand_det",
                    "CONF": 50
                  },
                  "next": {
                    "block": {
                      "type": "mp_while_true",
                      "inputs": {
                        "DO": {
                          "block": {
                            "type": "k230_ai_run_frame",
                            "next": {
                              "block": {
                                "type": "k230_ai_usb_stream",
                                "fields": {
                                  "QUALITY": 42,
                                  "INTERVAL": 220
                                },
                                "next": {
                                  "block": {
                                    "type": "controls_if",
                                    "extraState": {
                                      "hasElse": true
                                    },
                                    "inputs": {
                                      "IF0": {
                                        "block": {
                                          "type": "k230_ai_detected",
                                          "fields": {
                                            "LABEL": ""
                                          }
                                        }
                                      },
                                      "DO0": {
                                        "block": {
                                          "type": "k230_led_set",
                                          "fields": {
                                            "STATE": "1"
                                          },
                                          "next": {
                                            "block": {
                                              "type": "k230_print",
                                              "inputs": {
                                                "TEXT": {
                                                  "block": {
                                                    "type": "text",
                                                    "fields": {
                                                      "TEXT": "检测到手掌，点亮蓝灯！"
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      },
                                      "ELSE": {
                                        "block": {
                                          "type": "k230_led_set",
                                          "fields": {
                                            "STATE": "0"
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    ]
  }
}
  },
  usb_ai_plate: {
    title: "📡 USB 实时 AI：KPU 车牌检测识别回传",
    workspace: {
  "blocks": {
    "languageVersion": 0,
    "blocks": [
      {
        "type": "k230_program_start",
        "x": 36,
        "y": 24,
        "inputs": {
          "SETUP": {
            "block": {
              "type": "k230_ai_pipeline_init",
              "fields": {
                "DISP": "virt",
                "RES": "640"
              },
              "next": {
                "block": {
                  "type": "k230_ai_load_model",
                  "fields": {
                    "MODEL": "licence_det",
                    "CONF": 50
                  },
                  "next": {
                    "block": {
                      "type": "mp_while_true",
                      "inputs": {
                        "DO": {
                          "block": {
                            "type": "k230_ai_run_frame",
                            "next": {
                              "block": {
                                "type": "k230_ai_usb_stream",
                                "fields": {
                                  "QUALITY": 42,
                                  "INTERVAL": 220
                                },
                                "next": {
                                  "block": {
                                    "type": "controls_if",
                                    "inputs": {
                                      "IF0": {
                                        "block": {
                                          "type": "k230_ai_detected",
                                          "fields": {
                                            "LABEL": ""
                                          }
                                        }
                                      },
                                      "DO0": {
                                        "block": {
                                          "type": "k230_print",
                                          "inputs": {
                                            "TEXT": {
                                              "block": {
                                                "type": "text",
                                                "fields": {
                                                  "TEXT": "发现车牌目标！"
                                                }
                                              }
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    ]
  }
}
  },
  usb_ai_yolov8: {
    title: "📡 USB 实时 AI：YOLOv8n 万物实时识别 (80类)",
    workspace: {
  "blocks": {
    "languageVersion": 0,
    "blocks": [
      {
        "type": "k230_program_start",
        "x": 36,
        "y": 24,
        "inputs": {
          "SETUP": {
            "block": {
              "type": "k230_ai_pipeline_init",
              "fields": {
                "DISP": "virt",
                "RES": "320"
              },
              "next": {
                "block": {
                  "type": "k230_ai_load_model",
                  "fields": {
                    "MODEL": "yolov8n",
                    "CONF": 45
                  },
                  "next": {
                    "block": {
                      "type": "mp_while_true",
                      "inputs": {
                        "DO": {
                          "block": {
                            "type": "k230_ai_run_frame",
                            "next": {
                              "block": {
                                "type": "k230_ai_usb_stream",
                                "fields": {
                                  "QUALITY": 42,
                                  "INTERVAL": 220
                                },
                                "next": {
                                  "block": {
                                    "type": "controls_if",
                                    "inputs": {
                                      "IF0": {
                                        "block": {
                                          "type": "k230_ai_detected",
                                          "fields": {
                                            "LABEL": ""
                                          }
                                        }
                                      },
                                      "DO0": {
                                        "block": {
                                          "type": "k230_print",
                                          "inputs": {
                                            "TEXT": {
                                              "block": {
                                                "type": "text",
                                                "fields": {
                                                  "TEXT": "识别到日常物体！"
                                                }
                                              }
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    ]
  }
}
  },
  usb_ai_pose: {
    title: "📡 USB 实时 AI：人体骨骼姿态检测 (Pose)",
    workspace: {
  "blocks": {
    "languageVersion": 0,
    "blocks": [
      {
        "type": "k230_program_start",
        "x": 36,
        "y": 24,
        "inputs": {
          "SETUP": {
            "block": {
              "type": "k230_ai_pipeline_init",
              "fields": {
                "DISP": "virt",
                "RES": "320"
              },
              "next": {
                "block": {
                  "type": "k230_ai_load_model",
                  "fields": {
                    "MODEL": "pose",
                    "CONF": 40
                  },
                  "next": {
                    "block": {
                      "type": "mp_while_true",
                      "inputs": {
                        "DO": {
                          "block": {
                            "type": "k230_ai_run_frame",
                            "next": {
                              "block": {
                                "type": "k230_ai_usb_stream",
                                "fields": {
                                  "QUALITY": 42,
                                  "INTERVAL": 220
                                },
                                "next": {
                                  "block": {
                                    "type": "controls_if",
                                    "extraState": {
                                      "hasElse": true
                                    },
                                    "inputs": {
                                      "IF0": {
                                        "block": {
                                          "type": "k230_ai_detected",
                                          "fields": {
                                            "LABEL": ""
                                          }
                                        }
                                      },
                                      "DO0": {
                                        "block": {
                                          "type": "k230_led_set",
                                          "fields": {
                                            "STATE": "1"
                                          },
                                          "next": {
                                            "block": {
                                              "type": "k230_print",
                                              "inputs": {
                                                "TEXT": {
                                                  "block": {
                                                    "type": "text",
                                                    "fields": {
                                                      "TEXT": "检测到人体姿态！"
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      },
                                      "ELSE": {
                                        "block": {
                                          "type": "k230_led_set",
                                          "fields": {
                                            "STATE": "0"
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    ]
  }
}
  },
  usb_ai_emotion: {
    title: "📡 USB 实时 AI：人脸106关键点与表情互动",
    workspace: {
  "blocks": {
    "languageVersion": 0,
    "blocks": [
      {
        "type": "k230_program_start",
        "x": 36,
        "y": 24,
        "inputs": {
          "SETUP": {
            "block": {
              "type": "k230_ai_pipeline_init",
              "fields": {
                "DISP": "virt",
                "RES": "320"
              },
              "next": {
                "block": {
                  "type": "k230_ai_load_model",
                  "fields": {
                    "MODEL": "face_landmark",
                    "CONF": 50
                  },
                  "next": {
                    "block": {
                      "type": "mp_while_true",
                      "inputs": {
                        "DO": {
                          "block": {
                            "type": "k230_ai_run_frame",
                            "next": {
                              "block": {
                                "type": "k230_ai_usb_stream",
                                "fields": {
                                  "QUALITY": 42,
                                  "INTERVAL": 220
                                },
                                "next": {
                                  "block": {
                                    "type": "controls_if",
                                    "inputs": {
                                      "IF0": {
                                        "block": {
                                          "type": "k230_ai_detected",
                                          "fields": {
                                            "LABEL": ""
                                          }
                                        }
                                      },
                                      "DO0": {
                                        "block": {
                                          "type": "k230_print",
                                          "inputs": {
                                            "TEXT": {
                                              "block": {
                                                "type": "text",
                                                "fields": {
                                                  "TEXT": "正在追踪人脸关键点与表情变化！"
                                                }
                                              }
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    ]
  }
}
  },
  usb_ai_mask: {
    title: "📡 USB 实时 AI：口罩佩戴检测（需自备 kmodel）",
    workspace: {
  "blocks": {
    "languageVersion": 0,
    "blocks": [
      {
        "type": "k230_program_start",
        "x": 36,
        "y": 24,
        "inputs": {
          "SETUP": {
            "block": {
              "type": "k230_ai_pipeline_init",
              "fields": {
                "DISP": "virt",
                "RES": "320"
              },
              "next": {
                "block": {
                  "type": "k230_ai_load_model",
                  "fields": {
                    "MODEL": "face_mask",
                    "CONF": 50
                  },
                  "next": {
                    "block": {
                      "type": "mp_while_true",
                      "inputs": {
                        "DO": {
                          "block": {
                            "type": "k230_ai_run_frame",
                            "next": {
                              "block": {
                                "type": "k230_ai_usb_stream",
                                "fields": {
                                  "QUALITY": 42,
                                  "INTERVAL": 220
                                },
                                "next": {
                                  "block": {
                                    "type": "controls_if",
                                    "extraState": {
                                      "hasElse": true
                                    },
                                    "inputs": {
                                      "IF0": {
                                        "block": {
                                          "type": "k230_ai_detected",
                                          "fields": {
                                            "LABEL": ""
                                          }
                                        }
                                      },
                                      "DO0": {
                                        "block": {
                                          "type": "k230_led_set",
                                          "fields": {
                                            "STATE": "1"
                                          },
                                          "next": {
                                            "block": {
                                              "type": "k230_print",
                                              "inputs": {
                                                "TEXT": {
                                                  "block": {
                                                    "type": "text",
                                                    "fields": {
                                                      "TEXT": "已完成口罩佩戴状态检测！"
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      },
                                      "ELSE": {
                                        "block": {
                                          "type": "k230_led_set",
                                          "fields": {
                                            "STATE": "0"
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    ]
  }
}
  }
});
