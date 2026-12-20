/**
 * MicroPython 全面基础语法与标准库积木定义
 * 涵盖：控制流增强、数学与位运算、类型转换、字符串与Bytes字节操作、
 *       列表/元组/集合、字典与JSON、系统/内存/文件/定时器/线程/看门狗
 */
(function () {
  'use strict';

  const C = {
    LOGIC: '#4C97FF',
    LOOP:  '#FFAB19',
    MATH:  '#59C059',
    TEXT:  '#9966FF',
    LIST:  '#7C3AED',
    DICT:  '#D97706',
    SYS:   '#0F766E'
  };

  Blockly.defineBlocksWithJsonArray([
    // ==================== 逻辑与控制流增强 ====================
    {
      type: 'mp_is_none',
      message0: '%1 %2 None (空值)',
      args0: [
        { type: 'input_value', name: 'VAL' },
        { type: 'field_dropdown', name: 'OP', options: [['是 (is)', 'is'], ['不是 (is not)', 'is not']] }
      ],
      inputsInline: true,
      output: 'Boolean',
      colour: '#0F766E',
      tooltip: '判断对象是否为 None（常用于判断串口读取或函数返回是否为空）。'
    },
    {
      type: 'mp_in_container',
      message0: '%1 %2 %3 中',
      args0: [
        { type: 'input_value', name: 'ITEM' },
        { type: 'field_dropdown', name: 'OP', options: [['在 (in)', 'in'], ['不在 (not in)', 'not in']] },
        { type: 'input_value', name: 'CONTAINER' }
      ],
      inputsInline: true,
      output: 'Boolean',
      colour: '#0F766E',
      tooltip: '判断元素是否存在于列表、字典键、元组或字符串中。'
    },
    {
      type: 'mp_isinstance',
      message0: '判断 %1 的类型是 %2',
      args0: [
        { type: 'input_value', name: 'VAL' },
        {
          type: 'field_dropdown', name: 'TYPE', options: [
            ['整数 int', 'int'],
            ['小数 float', 'float'],
            ['字符串 str', 'str'],
            ['布尔 bool', 'bool'],
            ['列表 list', 'list'],
            ['字典 dict', 'dict'],
            ['字节 bytes', 'bytes']
          ]
        }
      ],
      inputsInline: true,
      output: 'Boolean',
      colour: '#0F766E',
      tooltip: '使用 isinstance() 判断变量的数据类型。'
    },
    {
      type: 'mp_none_literal',
      message0: 'None (空值)',
      output: null,
      colour: '#0F766E',
      tooltip: 'Python 空对象 None。'
    },
    {
      type: 'mp_while_true',
      message0: '♾️ 无限循环 while True %1 %2',
      args0: [
        { type: 'input_dummy' },
        { type: 'input_statement', name: 'DO' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#FFAB19',
      tooltip: 'MicroPython 常用的死循环结构 while True:，可配合 break 跳出。'
    },
    {
      type: 'mp_for_range',
      message0: '计数循环 for %1 in range( 起始 %2 , 结束 %3 , 步长 %4 ) %5 %6',
      args0: [
        { type: 'field_variable', name: 'VAR', variable: 'i' },
        { type: 'input_value', name: 'START', check: 'Number' },
        { type: 'input_value', name: 'STOP', check: 'Number' },
        { type: 'input_value', name: 'STEP', check: 'Number' },
        { type: 'input_dummy' },
        { type: 'input_statement', name: 'DO' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#FFAB19',
      tooltip: '标准 Python range() 循环，左闭右开区间 [起始, 结束)。'
    },
    {
      type: 'mp_enumerate',
      message0: '带索引遍历 for %1 , %2 in enumerate( %3 ) %4 %5',
      args0: [
        { type: 'field_variable', name: 'IDX', variable: 'idx' },
        { type: 'field_variable', name: 'ITEM', variable: 'item' },
        { type: 'input_value', name: 'ITER' },
        { type: 'input_dummy' },
        { type: 'input_statement', name: 'DO' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#0F766E',
      tooltip: '同时获取序号和元素值遍历列表或元组。'
    },
    {
      type: 'mp_pass',
      message0: '空操作 pass',
      previousStatement: null,
      nextStatement: null,
      colour: '#FFAB19',
      tooltip: '占位空语句，不做任何操作。'
    },

    // ==================== 数学、位运算与类型转换 ====================
    {
      type: 'mp_type_cast',
      message0: '类型转换 %1 ( %2 )',
      args0: [
        {
          type: 'field_dropdown', name: 'FN', options: [
            ['转整数 int', 'int'],
            ['转小数 float', 'float'],
            ['转字符串 str', 'str'],
            ['转布尔 bool', 'bool'],
            ['绝对值 abs', 'abs'],
            ['十六进制 hex', 'hex'],
            ['二进制 bin', 'bin'],
            ['八进制 oct', 'oct'],
            ['ASCII码转字符 chr', 'chr'],
            ['字符转ASCII码 ord', 'ord'],
            ['取长度 len', 'len']
          ]
        },
        { type: 'input_value', name: 'VAL' }
      ],
      inputsInline: true,
      output: null,
      colour: '#59C059',
      tooltip: 'Python 常用内置类型转换与数值函数。'
    },
    {
      type: 'mp_round_digits',
      message0: '四舍五入 round( %1 , 保留 %2 位小数 )',
      args0: [
        { type: 'input_value', name: 'VAL', check: 'Number' },
        { type: 'input_value', name: 'DIGITS', check: 'Number' }
      ],
      inputsInline: true,
      output: 'Number',
      colour: '#59C059',
      tooltip: '将浮点数四舍五入保留指定小数位数。'
    },
    {
      type: 'mp_min_max',
      message0: '取 %1 ( %2 , %3 )',
      args0: [
        { type: 'field_dropdown', name: 'FN', options: [['最大值 max', 'max'], ['最小值 min', 'min']] },
        { type: 'input_value', name: 'A', check: 'Number' },
        { type: 'input_value', name: 'B', check: 'Number' }
      ],
      inputsInline: true,
      output: 'Number',
      colour: '#59C059',
      tooltip: '返回两个数中的最大值或最小值。'
    },
    {
      type: 'mp_bitwise',
      message0: '位运算 %1 %2 %3',
      args0: [
        { type: 'input_value', name: 'A', check: 'Number' },
        {
          type: 'field_dropdown', name: 'OP', options: [
            ['& (按位与)', '&'],
            ['| (按位或)', '|'],
            ['^ (按位异或)', '^'],
            ['<< (左移)', '<<'],
            ['>> (右移)', '>>'],
            ['// (整除)', '//'],
            ['** (乘方)', '**']
          ]
        },
        { type: 'input_value', name: 'B', check: 'Number' }
      ],
      inputsInline: true,
      output: 'Number',
      colour: '#0F766E',
      tooltip: '嵌入式传感器寄存器解析必备位运算（如 (raw[0] << 8) | raw[1]）及整除/乘方。'
    },
    {
      type: 'mp_bit_not',
      message0: '按位取反 ~ %1',
      args0: [{ type: 'input_value', name: 'VAL', check: 'Number' }],
      inputsInline: true,
      output: 'Number',
      colour: '#0F766E',
      tooltip: '整数按位取反运算。'
    },
    {
      type: 'mp_map_range',
      message0: '数值映射：将 %1 从 [ %2 ~ %3 ] 映射到 [ %4 ~ %5 ]',
      args0: [
        { type: 'input_value', name: 'VAL', check: 'Number' },
        { type: 'input_value', name: 'IN_MIN', check: 'Number' },
        { type: 'input_value', name: 'IN_MAX', check: 'Number' },
        { type: 'input_value', name: 'OUT_MIN', check: 'Number' },
        { type: 'input_value', name: 'OUT_MAX', check: 'Number' }
      ],
      inputsInline: true,
      output: 'Number',
      colour: '#59C059',
      tooltip: '线性区间映射函数（类似 Arduino/Mixly 的 map 函数），常用于 ADC 电压转百分比或舵机角度。'
    },
    {
      type: 'mp_random_float',
      message0: '随机小数 random.uniform( %1 , %2 )',
      args0: [
        { type: 'input_value', name: 'A', check: 'Number' },
        { type: 'input_value', name: 'B', check: 'Number' }
      ],
      inputsInline: true,
      output: 'Number',
      colour: '#59C059',
      tooltip: '生成指定范围内的随机浮点数。'
    },

    // ==================== 字符串与 Bytes 字节处理 ====================
    {
      type: 'mp_str_format',
      message0: '格式化文本 %1 .format( %2 )',
      args0: [
        { type: 'input_value', name: 'FMT', check: 'String' },
        { type: 'input_value', name: 'ARG' }
      ],
      inputsInline: true,
      output: 'String',
      colour: '#9966FF',
      tooltip: '使用 Python .format() 格式化字符串，例如 "温度: {:.1f}C"。'
    },
    {
      type: 'mp_str_method',
      message0: '文本 %1 执行 %2',
      args0: [
        { type: 'input_value', name: 'STR', check: 'String' },
        {
          type: 'field_dropdown', name: 'OP', options: [
            ['去除首尾空白 strip()', 'strip()'],
            ['转为大写 upper()', 'upper()'],
            ['转为小写 lower()', 'lower()'],
            ['是否纯数字 isdigit()', 'isdigit()'],
            ['编码为字节 encode()', 'encode()']
          ]
        }
      ],
      inputsInline: true,
      output: null,
      colour: '#9966FF',
      tooltip: '常用字符串处理方法。'
    },
    {
      type: 'mp_str_split',
      message0: '拆分文本 %1 分隔符 %2',
      args0: [
        { type: 'input_value', name: 'STR', check: 'String' },
        { type: 'input_value', name: 'SEP', check: 'String' }
      ],
      inputsInline: true,
      output: 'Array',
      colour: '#9966FF',
      tooltip: '按指定分隔符（如逗号）将字符串拆分为列表。'
    },
    {
      type: 'mp_str_join',
      message0: '用分隔符 %1 合并列表 %2 为字符串',
      args0: [
        { type: 'input_value', name: 'SEP', check: 'String' },
        { type: 'input_value', name: 'LIST' }
      ],
      inputsInline: true,
      output: 'String',
      colour: '#9966FF',
      tooltip: '将列表元素以分隔符连接成单个字符串（常用于拼接 CSV 行）。'
    },
    {
      type: 'mp_str_replace',
      message0: '文本 %1 将 %2 替换为 %3',
      args0: [
        { type: 'input_value', name: 'STR', check: 'String' },
        { type: 'input_value', name: 'OLD', check: 'String' },
        { type: 'input_value', name: 'NEW', check: 'String' }
      ],
      inputsInline: true,
      output: 'String',
      colour: '#9966FF',
      tooltip: '替换字符串中的指定子串。'
    },
    {
      type: 'mp_str_find',
      message0: '在文本 %1 中查找 %2 的位置 (找不到返回-1)',
      args0: [
        { type: 'input_value', name: 'STR', check: 'String' },
        { type: 'input_value', name: 'SUB', check: 'String' }
      ],
      inputsInline: true,
      output: 'Number',
      colour: '#9966FF',
      tooltip: '查找子串首次出现的索引位置。'
    },
    {
      type: 'mp_str_starts_ends',
      message0: '文本 %1 %2 %3',
      args0: [
        { type: 'input_value', name: 'STR', check: 'String' },
        { type: 'field_dropdown', name: 'OP', options: [['以...开头 startswith', 'startswith'], ['以...结尾 endswith', 'endswith']] },
        { type: 'input_value', name: 'SUB', check: 'String' }
      ],
      inputsInline: true,
      output: 'Boolean',
      colour: '#9966FF',
      tooltip: '判断字符串前缀或后缀。'
    },
    {
      type: 'mp_slice',
      message0: '切片 %1 [ %2 : %3 ]',
      args0: [
        { type: 'input_value', name: 'OBJ' },
        { type: 'input_value', name: 'START', check: 'Number' },
        { type: 'input_value', name: 'END', check: 'Number' }
      ],
      inputsInline: true,
      output: null,
      colour: '#0F766E',
      tooltip: '对字符串、列表或字节串进行区间切片 [start:end]。'
    },
    {
      type: 'mp_bytes_literal',
      message0: '字节串 b\' %1 \'',
      args0: [{ type: 'field_input', name: 'HEX', text: '\\x21\\x9d' }],
      output: null,
      colour: '#0F766E',
      tooltip: '创建 MicroPython 字节字面量（常用于 I2C/UART/Socket 协议指令发送）。'
    },
    {
      type: 'mp_bytes_decode',
      message0: '字节 %1 解码为 UTF-8 字符串',
      args0: [{ type: 'input_value', name: 'DATA' }],
      inputsInline: true,
      output: 'String',
      colour: '#0F766E',
      tooltip: '将串口或网络收到的 bytes 字节数据解码为文本。'
    },
    {
      type: 'mp_bytes_to_int',
      message0: '字节 %1 转整数 (字节序 %2 )',
      args0: [
        { type: 'input_value', name: 'DATA' },
        { type: 'field_dropdown', name: 'ENDIAN', options: [['大端 big', 'big'], ['小端 little', 'little']] }
      ],
      inputsInline: true,
      output: 'Number',
      colour: '#0F766E',
      tooltip: '使用 int.from_bytes() 将多字节原始数据转为整数（如 NTP 时间戳解析）。'
    },
    {
      type: 'mp_bytearray_new',
      message0: '创建长度为 %1 的字节数组 bytearray',
      args0: [{ type: 'input_value', name: 'LEN', check: 'Number' }],
      inputsInline: true,
      output: null,
      colour: '#0F766E',
      tooltip: '创建可变字节缓冲区 bytearray(n)。'
    },

    // ==================== 列表、元组与集合增强 ====================
    {
      type: 'mp_list_empty',
      message0: '创建空列表 []',
      output: 'Array',
      colour: '#7C3AED',
      tooltip: '创建一个空的 Python 列表。'
    },
    {
      type: 'mp_list_append',
      message0: '列表 %1 末尾追加 %2',
      args0: [
        { type: 'input_value', name: 'LIST' },
        { type: 'input_value', name: 'ITEM' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#7C3AED',
      tooltip: '调用 list.append() 在末尾添加元素。'
    },
    {
      type: 'mp_list_insert',
      message0: '列表 %1 在索引 %2 处插入 %3',
      args0: [
        { type: 'input_value', name: 'LIST' },
        { type: 'input_value', name: 'IDX', check: 'Number' },
        { type: 'input_value', name: 'ITEM' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#7C3AED',
      tooltip: '在列表指定位置插入元素。'
    },
    {
      type: 'mp_list_pop',
      message0: '列表 %1 弹出并返回索引 %2 的元素',
      args0: [
        { type: 'input_value', name: 'LIST' },
        { type: 'input_value', name: 'IDX', check: 'Number' }
      ],
      inputsInline: true,
      output: null,
      colour: '#7C3AED',
      tooltip: '弹出列表指定索引的元素（-1 表示最后一个）。'
    },
    {
      type: 'mp_list_remove',
      message0: '列表 %1 移除值 %2',
      args0: [
        { type: 'input_value', name: 'LIST' },
        { type: 'input_value', name: 'ITEM' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#7C3AED',
      tooltip: '从列表中移除第一个匹配的值。'
    },
    {
      type: 'mp_list_sort',
      message0: '列表 %1 执行 %2',
      args0: [
        { type: 'input_value', name: 'LIST' },
        {
          type: 'field_dropdown', name: 'OP', options: [
            ['升序排序 sort()', 'sort()'],
            ['降序排序 sort(reverse=True)', 'sort(reverse=True)'],
            ['原地反转 reverse()', 'reverse()'],
            ['清空列表 clear()', 'clear()']
          ]
        }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#7C3AED',
      tooltip: '对列表原地排序、反转或清空。'
    },
    {
      type: 'mp_tuple_pair',
      message0: '创建元组 ( %1 , %2 )',
      args0: [
        { type: 'input_value', name: 'A' },
        { type: 'input_value', name: 'B' }
      ],
      inputsInline: true,
      output: null,
      colour: '#7C3AED',
      tooltip: '创建不可变二元组 (a, b)。'
    },
    {
      type: 'mp_set_from',
      message0: '转为去重集合 set( %1 )',
      args0: [{ type: 'input_value', name: 'ITER' }],
      inputsInline: true,
      output: null,
      colour: '#7C3AED',
      tooltip: '将列表或序列转换为去重集合。'
    },

    // ==================== 字典与 JSON 数据 ====================
    {
      type: 'mp_dict_empty',
      message0: '创建空字典 {}',
      output: null,
      colour: '#7C3AED',
      tooltip: '创建一个空的 Python 字典，常用于构建传感器 JSON 载荷或状态表。'
    },
    {
      type: 'mp_dict_set',
      message0: '字典 %1 设置键 %2 的值为 %3',
      args0: [
        { type: 'input_value', name: 'DICT' },
        { type: 'input_value', name: 'KEY' },
        { type: 'input_value', name: 'VAL' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#7C3AED',
      tooltip: '写入或更新字典中的键值对 dict[key] = value。'
    },
    {
      type: 'mp_dict_get',
      message0: '字典 %1 读取键 %2 (不存在则返回 %3 )',
      args0: [
        { type: 'input_value', name: 'DICT' },
        { type: 'input_value', name: 'KEY' },
        { type: 'input_value', name: 'DEF' }
      ],
      inputsInline: true,
      output: null,
      colour: '#7C3AED',
      tooltip: '安全获取字典键对应的值 dict.get(key, default)。'
    },
    {
      type: 'mp_dict_del',
      message0: '删除字典 %1 中的键 %2',
      args0: [
        { type: 'input_value', name: 'DICT' },
        { type: 'input_value', name: 'KEY' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#7C3AED',
      tooltip: '从字典中删除指定键（安全判断存在后再删）。'
    },
    {
      type: 'mp_dict_view',
      message0: '获取字典 %1 的 %2 列表',
      args0: [
        { type: 'input_value', name: 'DICT' },
        {
          type: 'field_dropdown', name: 'VIEW', options: [
            ['所有键 keys()', 'keys()'],
            ['所有值 values()', 'values()'],
            ['所有键值对 items()', 'items()']
          ]
        }
      ],
      inputsInline: true,
      output: 'Array',
      colour: '#7C3AED',
      tooltip: '将字典的键、值或键值对转为列表。'
    },
    {
      type: 'mp_json_dumps',
      message0: 'JSON 编码：对象 %1 转为 JSON 字符串',
      args0: [{ type: 'input_value', name: 'OBJ' }],
      inputsInline: true,
      output: 'String',
      colour: '#7C3AED',
      tooltip: '使用 ujson.dumps() 将字典或列表序列化为 JSON 字符串。'
    },
    {
      type: 'mp_json_loads',
      message0: 'JSON 解析：字符串 %1 转为 Python 对象',
      args0: [{ type: 'input_value', name: 'TEXT', check: 'String' }],
      inputsInline: true,
      output: null,
      colour: '#7C3AED',
      tooltip: '使用 ujson.loads() 将 JSON 文本解析为字典或列表。'
    },

    // ==================== MicroPython 系统、文件与并发 ====================
    {
      type: 'mp_comment',
      message0: '💬 注释 # %1',
      args0: [{ type: 'field_input', name: 'TEXT', text: '在此填写代码说明' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#475569',
      tooltip: '生成一行 Python 注释，不影响运行。'
    },
    {
      type: 'mp_import',
      message0: '导入模块 import %1',
      args0: [{ type: 'field_input', name: 'MOD', text: 'math' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#0F766E',
      tooltip: '导入 MicroPython 内置或自定义模块。'
    },
    {
      type: 'mp_from_import',
      message0: '从模块 %1 导入 %2',
      args0: [
        { type: 'field_input', name: 'MOD', text: 'machine' },
        { type: 'field_input', name: 'NAMES', text: 'Pin, PWM' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#0F766E',
      tooltip: '从指定模块导入特定类或函数。'
    },
    {
      type: 'mp_global_var',
      message0: '声明全局变量 global %1',
      args0: [{ type: 'field_variable', name: 'VAR', variable: 'x' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#0F766E',
      tooltip: '在函数内部修改外部全局变量前需先声明 global。'
    },
    {
      type: 'mp_gc_collect',
      message0: '🧹 执行内存垃圾回收 gc.collect()',
      previousStatement: null,
      nextStatement: null,
      colour: '#0F766E',
      tooltip: '主动释放 MicroPython 未使用的堆内存，防止长时间运行内存碎片化。'
    },
    {
      type: 'mp_gc_mem_free',
      message0: '查询剩余可用内存 gc.mem_free() (字节)',
      output: 'Number',
      colour: '#0F766E',
      tooltip: '返回当前 MicroPython 堆中可用字节数。'
    },
    {
      type: 'mp_ticks_ms',
      message0: '高精度毫秒计数 time.ticks_ms()',
      output: 'Number',
      colour: '#0F766E',
      tooltip: '返回单调递增的毫秒计数值，适合精确测量耗时。'
    },
    {
      type: 'mp_ticks_diff',
      message0: '计算毫秒时间差 ticks_diff( 新 %1 , 旧 %2 )',
      args0: [
        { type: 'input_value', name: 'NEW', check: 'Number' },
        { type: 'input_value', name: 'OLD', check: 'Number' }
      ],
      inputsInline: true,
      output: 'Number',
      colour: '#0F766E',
      tooltip: '安全计算两个 ticks_ms() 之间的差值（自动处理溢出回绕）。'
    },
    {
      type: 'mp_file_write',
      message0: '写入文件 路径 %1 模式 %2 内容 %3',
      args0: [
        { type: 'input_value', name: 'PATH', check: 'String' },
        { type: 'field_dropdown', name: 'MODE', options: [['覆盖写入 (w)', 'w'], ['末尾追加 (a)', 'a']] },
        { type: 'input_value', name: 'CONTENT' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#14B8A6',
      tooltip: '使用 with open(...) 安全写入或追加文本到文件。'
    },
    {
      type: 'mp_file_read',
      message0: '读取文件全部文本 路径 %1',
      args0: [{ type: 'input_value', name: 'PATH', check: 'String' }],
      inputsInline: true,
      output: 'String',
      colour: '#14B8A6',
      tooltip: '读取指定路径文件的全部内容为字符串。'
    },
    {
      type: 'mp_file_readlines',
      message0: '按行读取文件为列表 路径 %1',
      args0: [{ type: 'input_value', name: 'PATH', check: 'String' }],
      inputsInline: true,
      output: 'Array',
      colour: '#14B8A6',
      tooltip: '读取文件每一行并返回字符串列表。'
    },
    {
      type: 'mp_os_op',
      message0: '文件系统操作 %1 路径 %2',
      args0: [
        {
          type: 'field_dropdown', name: 'OP', options: [
            ['删除文件 os.remove', 'remove'],
            ['创建目录 os.mkdir', 'mkdir'],
            ['删除空目录 os.rmdir', 'rmdir']
          ]
        },
        { type: 'input_value', name: 'PATH', check: 'String' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#14B8A6',
      tooltip: '执行删除文件或创建/删除目录操作。'
    },
    {
      type: 'mp_os_listdir',
      message0: '列出目录文件列表 os.listdir( %1 )',
      args0: [{ type: 'input_value', name: 'PATH', check: 'String' }],
      inputsInline: true,
      output: 'Array',
      colour: '#14B8A6',
      tooltip: '返回指定目录（如 /sdcard）下的所有文件名列表。'
    },
    {
      type: 'mp_timer_periodic',
      message0: '⏲️ 启动软件定时器 Timer(-1) 周期 %1 ms 回调函数 %2',
      args0: [
        { type: 'input_value', name: 'PERIOD', check: 'Number' },
        { type: 'field_input', name: 'CB', text: 'on_timer' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#0F766E',
      tooltip: '按 01Studio CanMV K230 规范创建 RTOS 周期定时器（回调函数需接收参数 tim）。'
    },
    {
      type: 'mp_thread_start',
      message0: '🧵 启动后台线程 _thread.start_new_thread( 函数 %1 )',
      args0: [{ type: 'field_input', name: 'FN', text: 'worker_task' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#0F766E',
      tooltip: '在后台并发启动一个无参函数线程。'
    },
    {
      type: 'mp_wdt_init',
      message0: '🐕 启用看门狗 WDT(id=1, 超时 %1 秒)',
      args0: [{ type: 'field_number', name: 'TIMEOUT', value: 10, min: 1, max: 60 }],
      previousStatement: null,
      nextStatement: null,
      colour: '#0F766E',
      tooltip: '初始化 K230 硬件看门狗，超时未喂狗将自动重启防止死机。'
    },
    {
      type: 'mp_wdt_feed',
      message0: '🐕 看门狗喂狗 wdt.feed()',
      previousStatement: null,
      nextStatement: null,
      colour: '#0F766E',
      tooltip: '重置看门狗计时器，表明系统正常运行。'
    },
    {
      type: 'mp_try_except_finally',
      message0: '完整异常保护 try %1 捕获异常 except Exception as e %2 无论如何执行 finally %3',
      args0: [
        { type: 'input_statement', name: 'TRY' },
        { type: 'input_statement', name: 'EXCEPT' },
        { type: 'input_statement', name: 'FINALLY' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#0F766E',
      tooltip: '完整的 try / except / finally 异常处理结构。'
    },
    {
      type: 'mp_raise_err',
      message0: '主动抛出异常 raise Exception( %1 )',
      args0: [{ type: 'input_value', name: 'MSG', check: 'String' }],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#0F766E',
      tooltip: '主动触发带提示信息的异常。'
    },
    // ==================== v4.1 MicroPython 基础语法全量补齐 ====================
    {
      type: 'mp_print_end',
      message0: '串口打印 %1 结尾符 %2',
      args0: [
        { type: 'input_value', name: 'TEXT' },
        {
          type: 'field_dropdown', name: 'END', options: [
            ['不换行 ""', ''],
            ['空格 " "', ' '],
            ['逗号 ","', ','],
            ['回车换行 "\\n"', '\n']
          ]
        }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#475569',
      tooltip: '带结尾控制符的打印 print(x, end=...)，适合进度条或同行输出。'
    },
    {
      type: 'mp_input_prompt',
      message0: '串口等待输入 input(提示 %1 )',
      args0: [{ type: 'input_value', name: 'PROMPT', check: 'String' }],
      inputsInline: true,
      output: 'String',
      colour: '#475569',
      tooltip: '从串口终端读取用户输入的文本字符串。'
    },
    {
      type: 'mp_sys_exit',
      message0: '⏹️ 退出当前程序 sys.exit()',
      previousStatement: null,
      nextStatement: null,
      colour: '#475569',
      tooltip: '立即结束当前 MicroPython 脚本运行。'
    },
    {
      type: 'mp_var_aug_assign',
      message0: '变量 %1 %2 %3',
      args0: [
        { type: 'field_variable', name: 'VAR', variable: 'x' },
        {
          type: 'field_dropdown', name: 'OP', options: [
            ['+= (加上)', '+='],
            ['-= (减去)', '-='],
            ['*= (乘以)', '*='],
            ['/= (除以)', '/='],
            ['//= (整除)', '//='],
            ['%= (取余)', '%=']
          ]
        },
        { type: 'input_value', name: 'VAL', check: 'Number' }
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#FF8C1A',
      tooltip: 'MicroPython 复合赋值运算符（如 x += 1、x *= 2）。'
    },
    {
      type: 'mp_var_del',
      message0: '🗑️ 删除变量释放内存 del %1',
      args0: [{ type: 'field_variable', name: 'VAR', variable: 'x' }],
      previousStatement: null,
      nextStatement: null,
      colour: '#FF8C1A',
      tooltip: '在运行时删除指定变量名并释放其引用（del var）。'
    },
    {
      type: 'mp_type_of',
      message0: '获取 %1 的数据类型 type()',
      args0: [{ type: 'input_value', name: 'VAL' }],
      inputsInline: true,
      output: 'String',
      colour: '#FF8C1A',
      tooltip: '返回对象的数据类型名称字符串，如 int、float、str、list。'
    },
    {
      type: 'mp_chain_compare',
      message0: '范围判断 %1 ≤ %2 ≤ %3',
      args0: [
        { type: 'input_value', name: 'LOW', check: 'Number' },
        { type: 'input_value', name: 'VAL', check: 'Number' },
        { type: 'input_value', name: 'HIGH', check: 'Number' }
      ],
      inputsInline: true,
      output: 'Boolean',
      colour: '#4C97FF',
      tooltip: 'Python 链式范围判断 low <= val <= high，常用于传感器阈值区间判断。'
    },
    {
      type: 'mp_int_div',
      message0: '整除 %1 // %2',
      args0: [
        { type: 'input_value', name: 'A', check: 'Number' },
        { type: 'input_value', name: 'B', check: 'Number' }
      ],
      inputsInline: true,
      output: 'Number',
      colour: '#59C059',
      tooltip: '向下取整除法 a // b（例如 7 // 2 = 3）。'
    },
    {
      type: 'mp_abs_pow',
      message0: '数学运算 %1 ( %2 )',
      args0: [
        {
          type: 'field_dropdown', name: 'FN', options: [
            ['绝对值 abs', 'abs'],
            ['向上取整 ceil', 'math.ceil'],
            ['向下取整 floor', 'math.floor'],
            ['平方根 sqrt', 'math.sqrt']
          ]
        },
        { type: 'input_value', name: 'VAL', check: 'Number' }
      ],
      inputsInline: true,
      output: 'Number',
      colour: '#59C059',
      tooltip: '常用单目数学函数：abs、ceil、floor、sqrt。'
    },
    {
      type: 'mp_math_const',
      message0: '数学常量 %1',
      args0: [
        {
          type: 'field_dropdown', name: 'CONST', options: [
            ['圆周率 π (math.pi)', 'math.pi'],
            ['自然常数 e (math.e)', 'math.e'],
            ['正无穷 inf', 'float("inf")']
          ]
        }
      ],
      output: 'Number',
      colour: '#59C059',
      tooltip: 'MicroPython 数学常量。'
    },
    {
      type: 'mp_math_trig',
      message0: '三角与角度 %1 ( %2 )',
      args0: [
        {
          type: 'field_dropdown', name: 'FN', options: [
            ['正弦 sin(弧度)', 'math.sin'],
            ['余弦 cos(弧度)', 'math.cos'],
            ['正切 tan(弧度)', 'math.tan'],
            ['角度转弧度 radians', 'math.radians'],
            ['弧度转角度 degrees', 'math.degrees']
          ]
        },
        { type: 'input_value', name: 'VAL', check: 'Number' }
      ],
      inputsInline: true,
      output: 'Number',
      colour: '#59C059',
      tooltip: '三角函数与角度/弧度互转。'
    },
    {
      type: 'mp_base_convert',
      message0: '进制转换 %1 ( %2 )',
      args0: [
        {
          type: 'field_dropdown', name: 'MODE', options: [
            ['十进制转十六进制 hex', 'hex'],
            ['十进制转二进制 bin', 'bin'],
            ['十进制转八进制 oct', 'oct'],
            ['十六进制文本转整数 int(s,16)', 'from_hex'],
            ['二进制文本转整数 int(s,2)', 'from_bin']
          ]
        },
        { type: 'input_value', name: 'VAL' }
      ],
      inputsInline: true,
      output: null,
      colour: '#59C059',
      tooltip: '整数与十六进制/二进制/八进制互转，适合 I2C 地址与串口协议调试。'
    },
    {
      type: 'mp_str_encode',
      message0: '文本 %1 转为 UTF-8 字节 bytes',
      args0: [{ type: 'input_value', name: 'STR', check: 'String' }],
      inputsInline: true,
      output: null,
      colour: '#9966FF',
      tooltip: '将字符串编码为 bytes（str.encode("utf-8")），用于串口或 Socket 发送。'
    },
    {
      type: 'mp_chr_ord',
      message0: 'ASCII 转换 %1 ( %2 )',
      args0: [
        {
          type: 'field_dropdown', name: 'OP', options: [
            ['编码转字符 chr', 'chr'],
            ['字符转编码 ord', 'ord']
          ]
        },
        { type: 'input_value', name: 'VAL' }
      ],
      inputsInline: true,
      output: null,
      colour: '#9966FF',
      tooltip: 'ASCII 字符与整数编码互转（如 ord("A")=65，chr(65)="A"）。'
    },
    {
      type: 'mp_str_index',
      message0: '文本 %1 第 %2 个字符 (索引从0开始)',
      args0: [
        { type: 'input_value', name: 'STR', check: 'String' },
        { type: 'input_value', name: 'IDX', check: 'Number' }
      ],
      inputsInline: true,
      output: 'String',
      colour: '#9966FF',
      tooltip: '按索引提取字符串中的单个字符（支持负数索引如 -1 表示最后一个字符）。'
    },
    {
      type: 'mp_list_stats',
      message0: '列表 %1 统计 %2',
      args0: [
        { type: 'input_value', name: 'LIST', check: 'Array' },
        {
          type: 'field_dropdown', name: 'OP', options: [
            ['求和 sum()', 'sum'],
            ['最大值 max()', 'max'],
            ['最小值 min()', 'min'],
            ['元素个数 len()', 'len']
          ]
        }
      ],
      inputsInline: true,
      output: 'Number',
      colour: '#7C3AED',
      tooltip: '对数字列表快速求和、找最值或求长度，常用于传感器均值滤波。'
    },
    {
      type: 'mp_list_clear',
      message0: '清空列表 %1 .clear()',
      args0: [{ type: 'input_value', name: 'LIST', check: 'Array' }],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#7C3AED',
      tooltip: '清空列表中的所有元素。'
    },
    {
      type: 'mp_list_index_count',
      message0: '列表 %1 中 %2 元素 %3',
      args0: [
        { type: 'input_value', name: 'LIST', check: 'Array' },
        {
          type: 'field_dropdown', name: 'OP', options: [
            ['统计出现次数 count', 'count'],
            ['查找首次索引 index', 'index']
          ]
        },
        { type: 'input_value', name: 'ITEM' }
      ],
      inputsInline: true,
      output: 'Number',
      colour: '#7C3AED',
      tooltip: '统计元素在列表中出现的次数或查找其索引位置。'
    },
    {
      type: 'mp_dict_has_key',
      message0: '字典 %1 包含键 %2',
      args0: [
        { type: 'input_value', name: 'DICT' },
        { type: 'input_value', name: 'KEY' }
      ],
      inputsInline: true,
      output: 'Boolean',
      colour: '#6D28D9',
      tooltip: '判断指定键是否存在于字典中（key in dict）。'
    },
    {
      type: 'mp_dict_clear',
      message0: '清空字典 %1 .clear()',
      args0: [{ type: 'input_value', name: 'DICT' }],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: '#6D28D9',
      tooltip: '清空字典中的所有键值对。'
    },
    {
      type: 'mp_ticks_us',
      message0: '高精度微秒计数 time.ticks_us()',
      output: 'Number',
      colour: '#0F766E',
      tooltip: '返回单调递增的微秒级计数值，适合测距与脉冲宽度测量。'
    },
    {
      type: 'mp_machine_reset',
      message0: '🔄 软重启主板 machine.reset()',
      previousStatement: null,
      nextStatement: null,
      colour: '#0F766E',
      tooltip: '通过软件复位重启 CanMV K230 主板，常用于异常恢复。'
    }
  ]);
})();
