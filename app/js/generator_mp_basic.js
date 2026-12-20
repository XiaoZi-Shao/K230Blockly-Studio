/**
 * MicroPython 全面基础语法与标准库代码生成器
 */
(function () {
  'use strict';

  const py = python.pythonGenerator;
  const Order = python.Order;

  function addImport(g, key, stmt) {
    g.definitions_['imp_' + key] = stmt;
  }

  // ==================== 逻辑与控制流增强 ====================
  py.forBlock['mp_is_none'] = function (block, g) {
    const val = g.valueToCode(block, 'VAL', Order.RELATIONAL) || 'None';
    const op = block.getFieldValue('OP');
    return [`(${val} ${op} None)`, Order.RELATIONAL];
  };

  py.forBlock['mp_in_container'] = function (block, g) {
    const item = g.valueToCode(block, 'ITEM', Order.RELATIONAL) || 'None';
    const op = block.getFieldValue('OP');
    const container = g.valueToCode(block, 'CONTAINER', Order.RELATIONAL) || '[]';
    return [`(${item} ${op} ${container})`, Order.RELATIONAL];
  };

  py.forBlock['mp_isinstance'] = function (block, g) {
    const val = g.valueToCode(block, 'VAL', Order.NONE) || 'None';
    const t = block.getFieldValue('TYPE');
    return [`isinstance(${val}, ${t})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_none_literal'] = function () {
    return ['None', Order.ATOMIC];
  };

  py.forBlock['mp_while_true'] = function (block, g) {
    const body = g.statementToCode(block, 'DO') || (g.INDENT + 'pass\n');
    return `while True:\n${body}`;
  };

  py.forBlock['mp_for_range'] = function (block, g) {
    const varName = g.getVariableName(block.getFieldValue('VAR'));
    const start = g.valueToCode(block, 'START', Order.NONE) || '0';
    const stop = g.valueToCode(block, 'STOP', Order.NONE) || '10';
    const step = g.valueToCode(block, 'STEP', Order.NONE) || '1';
    const body = g.statementToCode(block, 'DO') || (g.INDENT + 'pass\n');
    return `for ${varName} in range(int(${start}), int(${stop}), int(${step})):\n${body}`;
  };

  py.forBlock['mp_enumerate'] = function (block, g) {
    const idx = g.getVariableName(block.getFieldValue('IDX'));
    const item = g.getVariableName(block.getFieldValue('ITEM'));
    const iter = g.valueToCode(block, 'ITER', Order.NONE) || '[]';
    const body = g.statementToCode(block, 'DO') || (g.INDENT + 'pass\n');
    return `for ${idx}, ${item} in enumerate(${iter}):\n${body}`;
  };

  py.forBlock['mp_pass'] = function () {
    return 'pass\n';
  };

  // ==================== 数学、位运算与类型转换 ====================
  py.forBlock['mp_type_cast'] = function (block, g) {
    const fn = block.getFieldValue('FN');
    const val = g.valueToCode(block, 'VAL', Order.NONE) || '0';
    return [`${fn}(${val})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_round_digits'] = function (block, g) {
    const val = g.valueToCode(block, 'VAL', Order.NONE) || '0';
    const digits = g.valueToCode(block, 'DIGITS', Order.NONE) || '2';
    return [`round(${val}, int(${digits}))`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_min_max'] = function (block, g) {
    const fn = block.getFieldValue('FN');
    const a = g.valueToCode(block, 'A', Order.NONE) || '0';
    const b = g.valueToCode(block, 'B', Order.NONE) || '0';
    return [`${fn}(${a}, ${b})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_bitwise'] = function (block, g) {
    const a = g.valueToCode(block, 'A', Order.NONE) || '0';
    const op = block.getFieldValue('OP');
    const b = g.valueToCode(block, 'B', Order.NONE) || '0';
    return [`(${a} ${op} ${b})`, Order.ATOMIC];
  };

  py.forBlock['mp_bit_not'] = function (block, g) {
    const val = g.valueToCode(block, 'VAL', Order.UNARY_SIGN) || '0';
    return [`(~${val})`, Order.UNARY_SIGN];
  };

  py.forBlock['mp_map_range'] = function (block, g) {
    g.definitions_['fn_map_range'] =
`def map_range(x, in_min, in_max, out_min, out_max):
    if in_max == in_min:
        return out_min
    return (x - in_min) * (out_max - out_min) / (in_max - in_min) + out_min`;
    const val = g.valueToCode(block, 'VAL', Order.NONE) || '0';
    const inMin = g.valueToCode(block, 'IN_MIN', Order.NONE) || '0';
    const inMax = g.valueToCode(block, 'IN_MAX', Order.NONE) || '1023';
    const outMin = g.valueToCode(block, 'OUT_MIN', Order.NONE) || '0';
    const outMax = g.valueToCode(block, 'OUT_MAX', Order.NONE) || '100';
    return [`map_range(${val}, ${inMin}, ${inMax}, ${outMin}, ${outMax})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_random_float'] = function (block, g) {
    addImport(g, 'random', 'import random');
    const a = g.valueToCode(block, 'A', Order.NONE) || '0';
    const b = g.valueToCode(block, 'B', Order.NONE) || '1';
    return [`random.uniform(${a}, ${b})`, Order.FUNCTION_CALL];
  };

  // ==================== 字符串与 Bytes 字节处理 ====================
  py.forBlock['mp_str_format'] = function (block, g) {
    const fmt = g.valueToCode(block, 'FMT', Order.MEMBER) || '"{}"';
    const arg = g.valueToCode(block, 'ARG', Order.NONE) || '""';
    return [`${fmt}.format(${arg})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_str_method'] = function (block, g) {
    const str = g.valueToCode(block, 'STR', Order.MEMBER) || '""';
    const op = block.getFieldValue('OP');
    return [`str(${str}).${op}`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_str_split'] = function (block, g) {
    const str = g.valueToCode(block, 'STR', Order.MEMBER) || '""';
    const sep = g.valueToCode(block, 'SEP', Order.NONE) || '","';
    return [`str(${str}).split(${sep})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_str_join'] = function (block, g) {
    const sep = g.valueToCode(block, 'SEP', Order.MEMBER) || '","';
    const list = g.valueToCode(block, 'LIST', Order.NONE) || '[]';
    return [`${sep}.join([str(_x) for _x in ${list}])`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_str_replace'] = function (block, g) {
    const str = g.valueToCode(block, 'STR', Order.MEMBER) || '""';
    const oldS = g.valueToCode(block, 'OLD', Order.NONE) || '""';
    const newS = g.valueToCode(block, 'NEW', Order.NONE) || '""';
    return [`str(${str}).replace(${oldS}, ${newS})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_str_find'] = function (block, g) {
    const str = g.valueToCode(block, 'STR', Order.MEMBER) || '""';
    const sub = g.valueToCode(block, 'SUB', Order.NONE) || '""';
    return [`str(${str}).find(${sub})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_str_starts_ends'] = function (block, g) {
    const str = g.valueToCode(block, 'STR', Order.MEMBER) || '""';
    const op = block.getFieldValue('OP');
    const sub = g.valueToCode(block, 'SUB', Order.NONE) || '""';
    return [`str(${str}).${op}(${sub})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_slice'] = function (block, g) {
    const obj = g.valueToCode(block, 'OBJ', Order.MEMBER) || '""';
    const start = g.valueToCode(block, 'START', Order.NONE) || '';
    const end = g.valueToCode(block, 'END', Order.NONE) || '';
    return [`${obj}[${start}:${end}]`, Order.MEMBER];
  };

  py.forBlock['mp_bytes_literal'] = function (block) {
    const hex = block.getFieldValue('HEX') || '';
    return [`b'${hex}'`, Order.ATOMIC];
  };

  py.forBlock['mp_bytes_decode'] = function (block, g) {
    const data = g.valueToCode(block, 'DATA', Order.MEMBER) || "b''";
    return [`${data}.decode("utf-8")`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_bytes_to_int'] = function (block, g) {
    const data = g.valueToCode(block, 'DATA', Order.NONE) || "b'\\x00'";
    const endian = block.getFieldValue('ENDIAN');
    return [`int.from_bytes(${data}, "${endian}")`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_bytearray_new'] = function (block, g) {
    const len = g.valueToCode(block, 'LEN', Order.NONE) || '8';
    return [`bytearray(int(${len}))`, Order.FUNCTION_CALL];
  };

  // ==================== 列表、元组与集合增强 ====================
  py.forBlock['mp_list_empty'] = function () {
    return ['[]', Order.ATOMIC];
  };

  py.forBlock['mp_list_append'] = function (block, g) {
    const list = g.valueToCode(block, 'LIST', Order.MEMBER) || '[]';
    const item = g.valueToCode(block, 'ITEM', Order.NONE) || 'None';
    return `${list}.append(${item})\n`;
  };

  py.forBlock['mp_list_insert'] = function (block, g) {
    const list = g.valueToCode(block, 'LIST', Order.MEMBER) || '[]';
    const idx = g.valueToCode(block, 'IDX', Order.NONE) || '0';
    const item = g.valueToCode(block, 'ITEM', Order.NONE) || 'None';
    return `${list}.insert(int(${idx}), ${item})\n`;
  };

  py.forBlock['mp_list_pop'] = function (block, g) {
    const list = g.valueToCode(block, 'LIST', Order.MEMBER) || '[]';
    const idx = g.valueToCode(block, 'IDX', Order.NONE);
    return [idx ? `${list}.pop(int(${idx}))` : `${list}.pop()`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_list_remove'] = function (block, g) {
    const list = g.valueToCode(block, 'LIST', Order.MEMBER) || '[]';
    const item = g.valueToCode(block, 'ITEM', Order.NONE) || 'None';
    return `${list}.remove(${item})\n`;
  };

  py.forBlock['mp_list_sort'] = function (block, g) {
    const list = g.valueToCode(block, 'LIST', Order.MEMBER) || '[]';
    const op = block.getFieldValue('OP');
    return `${list}.${op}\n`;
  };

  py.forBlock['mp_tuple_pair'] = function (block, g) {
    const a = g.valueToCode(block, 'A', Order.NONE) || '0';
    const b = g.valueToCode(block, 'B', Order.NONE) || '0';
    return [`(${a}, ${b})`, Order.ATOMIC];
  };

  py.forBlock['mp_set_from'] = function (block, g) {
    const iter = g.valueToCode(block, 'ITER', Order.NONE) || '[]';
    return [`set(${iter})`, Order.FUNCTION_CALL];
  };

  // ==================== 字典与 JSON 数据 ====================
  py.forBlock['mp_dict_empty'] = function () {
    return ['{}', Order.ATOMIC];
  };

  py.forBlock['mp_dict_set'] = function (block, g) {
    const d = g.valueToCode(block, 'DICT', Order.MEMBER) || '{}';
    const k = g.valueToCode(block, 'KEY', Order.NONE) || '"key"';
    const v = g.valueToCode(block, 'VAL', Order.NONE) || 'None';
    return `${d}[${k}] = ${v}\n`;
  };

  py.forBlock['mp_dict_get'] = function (block, g) {
    const d = g.valueToCode(block, 'DICT', Order.MEMBER) || '{}';
    const k = g.valueToCode(block, 'KEY', Order.NONE) || '"key"';
    const def = g.valueToCode(block, 'DEF', Order.NONE) || 'None';
    return [`${d}.get(${k}, ${def})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_dict_del'] = function (block, g) {
    const d = g.valueToCode(block, 'DICT', Order.MEMBER) || '{}';
    const k = g.valueToCode(block, 'KEY', Order.NONE) || '"key"';
    return `if ${k} in ${d}:\n${g.INDENT}del ${d}[${k}]\n`;
  };

  py.forBlock['mp_dict_view'] = function (block, g) {
    const d = g.valueToCode(block, 'DICT', Order.MEMBER) || '{}';
    const view = block.getFieldValue('VIEW');
    return [`list(${d}.${view})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_json_dumps'] = function (block, g) {
    addImport(g, 'ujson', 'import ujson');
    const obj = g.valueToCode(block, 'OBJ', Order.NONE) || '{}';
    return [`ujson.dumps(${obj})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_json_loads'] = function (block, g) {
    addImport(g, 'ujson', 'import ujson');
    const txt = g.valueToCode(block, 'TEXT', Order.NONE) || '"{}"';
    return [`ujson.loads(${txt})`, Order.FUNCTION_CALL];
  };

  // ==================== MicroPython 系统、文件与并发 ====================
  py.forBlock['mp_comment'] = function (block) {
    return `# ${block.getFieldValue('TEXT') || ''}\n`;
  };

  py.forBlock['mp_import'] = function (block) {
    const mod = (block.getFieldValue('MOD') || 'time').trim();
    return `import ${mod}\n`;
  };

  py.forBlock['mp_from_import'] = function (block) {
    const mod = (block.getFieldValue('MOD') || 'machine').trim();
    const names = (block.getFieldValue('NAMES') || 'Pin').trim();
    return `from ${mod} import ${names}\n`;
  };

  py.forBlock['mp_global_var'] = function (block, g) {
    const v = g.getVariableName(block.getFieldValue('VAR'));
    return `global ${v}\n`;
  };

  py.forBlock['mp_gc_collect'] = function (block, g) {
    addImport(g, 'gc', 'import gc');
    return 'gc.collect()\n';
  };

  py.forBlock['mp_gc_mem_free'] = function (block, g) {
    addImport(g, 'gc', 'import gc');
    return ['gc.mem_free()', Order.FUNCTION_CALL];
  };

  py.forBlock['mp_ticks_ms'] = function (block, g) {
    addImport(g, 'time', 'import time');
    return ['time.ticks_ms()', Order.FUNCTION_CALL];
  };

  py.forBlock['mp_ticks_diff'] = function (block, g) {
    addImport(g, 'time', 'import time');
    const n = g.valueToCode(block, 'NEW', Order.NONE) || '0';
    const o = g.valueToCode(block, 'OLD', Order.NONE) || '0';
    return [`time.ticks_diff(${n}, ${o})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_file_write'] = function (block, g) {
    const path = g.valueToCode(block, 'PATH', Order.NONE) || '"/sdcard/log.txt"';
    const mode = block.getFieldValue('MODE');
    const content = g.valueToCode(block, 'CONTENT', Order.NONE) || '""';
    return `with open(${path}, "${mode}") as _fp:\n${g.INDENT}_fp.write(str(${content}))\n`;
  };

  py.forBlock['mp_file_read'] = function (block, g) {
    g.definitions_['fn_read_file'] =
`def _mp_read_file(path):
    with open(path, "r") as _fp:
        return _fp.read()`;
    const path = g.valueToCode(block, 'PATH', Order.NONE) || '"/sdcard/log.txt"';
    return [`_mp_read_file(${path})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_file_readlines'] = function (block, g) {
    g.definitions_['fn_readlines_file'] =
`def _mp_readlines_file(path):
    with open(path, "r") as _fp:
        return _fp.readlines()`;
    const path = g.valueToCode(block, 'PATH', Order.NONE) || '"/sdcard/log.txt"';
    return [`_mp_readlines_file(${path})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_os_op'] = function (block, g) {
    addImport(g, 'os', 'import os');
    const op = block.getFieldValue('OP');
    const path = g.valueToCode(block, 'PATH', Order.NONE) || '"/sdcard/tmp.txt"';
    return `os.${op}(${path})\n`;
  };

  py.forBlock['mp_os_listdir'] = function (block, g) {
    addImport(g, 'os', 'import os');
    const path = g.valueToCode(block, 'PATH', Order.NONE) || '"/sdcard"';
    return [`os.listdir(${path})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_timer_periodic'] = function (block, g) {
    addImport(g, 'machine_timer', 'from machine import Timer');
    const period = g.valueToCode(block, 'PERIOD', Order.NONE) || '1000';
    const cb = (block.getFieldValue('CB') || 'on_timer').replace(/[^a-zA-Z0-9_]/g, '_');
    return `_tim_${cb} = Timer(-1)\n_tim_${cb}.init(period=int(${period}), mode=Timer.PERIODIC, callback=${cb})\n`;
  };

  py.forBlock['mp_thread_start'] = function (block, g) {
    addImport(g, 'thread', 'import _thread');
    const fn = (block.getFieldValue('FN') || 'worker_task').replace(/[^a-zA-Z0-9_]/g, '_');
    return `_thread.start_new_thread(${fn}, ())\n`;
  };

  py.forBlock['mp_wdt_init'] = function (block, g) {
    addImport(g, 'machine_wdt', 'from machine import WDT');
    const t = block.getFieldValue('TIMEOUT');
    return `wdt = WDT(1, ${t})\n`;
  };

  py.forBlock['mp_wdt_feed'] = function () {
    return 'wdt.feed()\n';
  };

  py.forBlock['mp_try_except_finally'] = function (block, g) {
    const t = g.statementToCode(block, 'TRY') || (g.INDENT + 'pass\n');
    const e = g.statementToCode(block, 'EXCEPT') || (g.INDENT + 'pass\n');
    const f = g.statementToCode(block, 'FINALLY') || (g.INDENT + 'pass\n');
    return `try:\n${t}except Exception as e:\n${e}finally:\n${f}`;
  };

  py.forBlock['mp_raise_err'] = function (block, g) {
    const msg = g.valueToCode(block, 'MSG', Order.NONE) || '"Error"';
    return `raise Exception(${msg})\n`;
  };

  // ==================== v4.1 MicroPython 基础语法全量补齐 ====================
  py.forBlock['mp_print_end'] = function (block, g) {
    const txt = g.valueToCode(block, 'TEXT', Order.NONE) || '""';
    const endVal = block.getFieldValue('END');
    return `print(${txt}, end=${JSON.stringify(endVal)})\n`;
  };

  py.forBlock['mp_input_prompt'] = function (block, g) {
    const p = g.valueToCode(block, 'PROMPT', Order.NONE) || '""';
    return [`input(${p})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_sys_exit'] = function (block, g) {
    addImport(g, 'sys', 'import sys');
    return 'sys.exit()\n';
  };

  py.forBlock['mp_var_aug_assign'] = function (block, g) {
    const v = g.getVariableName(block.getFieldValue('VAR'));
    const op = block.getFieldValue('OP') || '+=';
    const val = g.valueToCode(block, 'VAL', Order.NONE) || '1';
    return `${v} ${op} ${val}\n`;
  };

  py.forBlock['mp_var_del'] = function (block, g) {
    const v = g.getVariableName(block.getFieldValue('VAR'));
    return `del ${v}\n`;
  };

  py.forBlock['mp_type_of'] = function (block, g) {
    const val = g.valueToCode(block, 'VAL', Order.NONE) || 'None';
    return [`type(${val}).__name__`, Order.MEMBER];
  };

  py.forBlock['mp_chain_compare'] = function (block, g) {
    const lo = g.valueToCode(block, 'LOW', Order.RELATIONAL) || '0';
    const val = g.valueToCode(block, 'VAL', Order.RELATIONAL) || '0';
    const hi = g.valueToCode(block, 'HIGH', Order.RELATIONAL) || '100';
    return [`(${lo} <= ${val} <= ${hi})`, Order.RELATIONAL];
  };

  py.forBlock['mp_int_div'] = function (block, g) {
    const a = g.valueToCode(block, 'A', Order.MULTIPLICATIVE) || '0';
    const b = g.valueToCode(block, 'B', Order.MULTIPLICATIVE) || '1';
    return [`(${a} // ${b})`, Order.MULTIPLICATIVE];
  };

  py.forBlock['mp_abs_pow'] = function (block, g) {
    const fn = block.getFieldValue('FN') || 'abs';
    if (fn.startsWith('math.')) addImport(g, 'math', 'import math');
    const val = g.valueToCode(block, 'VAL', Order.NONE) || '0';
    return [`${fn}(${val})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_math_const'] = function (block, g) {
    const c = block.getFieldValue('CONST') || 'math.pi';
    if (c.startsWith('math.')) addImport(g, 'math', 'import math');
    return [c, Order.ATOMIC];
  };

  py.forBlock['mp_math_trig'] = function (block, g) {
    addImport(g, 'math', 'import math');
    const fn = block.getFieldValue('FN') || 'math.sin';
    const val = g.valueToCode(block, 'VAL', Order.NONE) || '0';
    return [`${fn}(${val})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_base_convert'] = function (block, g) {
    const mode = block.getFieldValue('MODE') || 'hex';
    const val = g.valueToCode(block, 'VAL', Order.NONE) || '0';
    if (mode === 'from_hex') return [`int(str(${val}), 16)`, Order.FUNCTION_CALL];
    if (mode === 'from_bin') return [`int(str(${val}), 2)`, Order.FUNCTION_CALL];
    return [`${mode}(int(${val}))`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_str_encode'] = function (block, g) {
    const s = g.valueToCode(block, 'STR', Order.MEMBER) || '""';
    return [`str(${s}).encode("utf-8")`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_chr_ord'] = function (block, g) {
    const op = block.getFieldValue('OP') || 'chr';
    const val = g.valueToCode(block, 'VAL', Order.NONE) || (op === 'chr' ? '65' : '"A"');
    return [`${op}(${val})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_str_index'] = function (block, g) {
    const s = g.valueToCode(block, 'STR', Order.MEMBER) || '""';
    const idx = g.valueToCode(block, 'IDX', Order.NONE) || '0';
    return [`${s}[int(${idx})]`, Order.MEMBER];
  };

  py.forBlock['mp_list_stats'] = function (block, g) {
    const lst = g.valueToCode(block, 'LIST', Order.NONE) || '[]';
    const op = block.getFieldValue('OP') || 'sum';
    return [`${op}(${lst})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_list_clear'] = function (block, g) {
    const lst = g.valueToCode(block, 'LIST', Order.MEMBER) || '[]';
    return `${lst}.clear()\n`;
  };

  py.forBlock['mp_list_index_count'] = function (block, g) {
    const lst = g.valueToCode(block, 'LIST', Order.MEMBER) || '[]';
    const op = block.getFieldValue('OP') || 'count';
    const item = g.valueToCode(block, 'ITEM', Order.NONE) || '0';
    return [`${lst}.${op}(${item})`, Order.FUNCTION_CALL];
  };

  py.forBlock['mp_dict_has_key'] = function (block, g) {
    const d = g.valueToCode(block, 'DICT', Order.RELATIONAL) || '{}';
    const k = g.valueToCode(block, 'KEY', Order.RELATIONAL) || '"key"';
    return [`(${k} in ${d})`, Order.RELATIONAL];
  };

  py.forBlock['mp_dict_clear'] = function (block, g) {
    const d = g.valueToCode(block, 'DICT', Order.MEMBER) || '{}';
    return `${d}.clear()\n`;
  };

  py.forBlock['mp_ticks_us'] = function (block, g) {
    addImport(g, 'time', 'import time');
    return ['time.ticks_us()', Order.FUNCTION_CALL];
  };

  py.forBlock['mp_machine_reset'] = function (block, g) {
    addImport(g, 'machine', 'import machine');
    return 'machine.reset()\n';
  };
})();
