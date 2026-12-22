// Compact EPS / PostScript subset interpreter for on-page vector preview.
// Supports the drawing operators commonly emitted by Illustrator, MATLAB, Visio, Office,
// MATLAB and PLT-to-EPS converters: paths, Bezier curves, arcs, fills, colors, transforms,
// text, procedures, simple loops/conditionals. Advanced PostScript (images, shading,
// custom Type 3 fonts) is skipped and reported as a warning.

import { decodeText } from './text.js';

const MAX_TOKENS = 400000;
const MAX_OPS = 300000;
const MAX_STACK = 4000;
const MAX_PROC_DEPTH = 32;
const MAX_PRIMITIVES = 20000;

const DELIMS = new Set([' ', '\t', '\r', '\n', '\f', '\0', '(', ')', '<', '>', '[', ']', '{', '}', '/', '%']);

function isSpace(ch) {
  return ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n' || ch === '\f' || ch === '\0';
}

function decodeHexString(hex) {
  const clean = hex.replace(/\s+/g, '');
  let out = '';
  for (let i = 0; i < clean.length; i += 2) {
    const pair = clean.slice(i, i + 2);
    const value = parseInt(pair.length === 1 ? `${pair}0` : pair, 16);
    if (!Number.isNaN(value)) out += String.fromCharCode(value);
  }
  return out;
}

function tokenizePostScript(text) {
  let pos = 0;
  const len = text.length;
  let tokenCount = 0;

  function readString() {
    pos += 1; // (
    let depth = 1;
    let out = '';
    while (pos < len) {
      const ch = text[pos++];
      if (ch === '\\') {
        const esc = text[pos++];
        if (esc === 'n') out += '\n';
        else if (esc === 'r') out += '\r';
        else if (esc === 't') out += '\t';
        else if (esc === 'b') out += '\b';
        else if (esc === 'f') out += '\f';
        else if (esc === '\n') {
          // line continuation
        } else if (esc === '\r') {
          if (text[pos] === '\n') pos += 1;
        } else if (esc >= '0' && esc <= '7') {
          let oct = esc;
          for (let i = 0; i < 2 && text[pos] >= '0' && text[pos] <= '7'; i += 1) oct += text[pos++];
          out += String.fromCharCode(parseInt(oct, 8) & 0xff);
        } else if (esc !== undefined) {
          out += esc;
        }
        continue;
      }
      if (ch === '(') {
        depth += 1;
        out += ch;
        continue;
      }
      if (ch === ')') {
        depth -= 1;
        if (depth === 0) return out;
        out += ch;
        continue;
      }
      out += ch;
    }
    return out;
  }

  function readTokens(stopAtBrace) {
    const tokens = [];
    while (pos < len) {
      const ch = text[pos];
      if (isSpace(ch)) {
        pos += 1;
        continue;
      }
      if (ch === '%') {
        while (pos < len && text[pos] !== '\n' && text[pos] !== '\r') pos += 1;
        continue;
      }
      if (ch === '(') {
        tokens.push({ type: 'string', value: readString() });
        tokenCount += 1;
        if (tokenCount > MAX_TOKENS) throw new Error('EPS 指令数量过多，已停止解析。');
        continue;
      }
      if (ch === '<') {
        if (text[pos + 1] === '<') {
          pos += 2;
          let depth = 1;
          while (pos < len && depth > 0) {
            if (text[pos] === '<' && text[pos + 1] === '<') {
              depth += 1;
              pos += 2;
            } else if (text[pos] === '>' && text[pos + 1] === '>') {
              depth -= 1;
              pos += 2;
            } else {
              pos += 1;
            }
          }
          tokens.push({ type: 'dict' });
        } else {
          const end = text.indexOf('>', pos + 1);
          const hex = end < 0 ? text.slice(pos + 1) : text.slice(pos + 1, end);
          pos = end < 0 ? len : end + 1;
          tokens.push({ type: 'string', value: decodeHexString(hex) });
        }
        tokenCount += 1;
        if (tokenCount > MAX_TOKENS) throw new Error('EPS 指令数量过多，已停止解析。');
        continue;
      }
      if (ch === '{') {
        pos += 1;
        const inner = readTokens(true);
        tokens.push({ type: 'proc', tokens: inner });
        tokenCount += 1;
        if (tokenCount > MAX_TOKENS) throw new Error('EPS 指令数量过多，已停止解析。');
        continue;
      }
      if (ch === '}') {
        pos += 1;
        if (stopAtBrace) return tokens;
        continue;
      }
      if (ch === '[') {
        pos += 1;
        tokens.push({ type: 'arrayStart' });
        continue;
      }
      if (ch === ']') {
        pos += 1;
        tokens.push({ type: 'arrayEnd' });
        continue;
      }
      if (ch === '/') {
        pos += 1;
        const start = pos;
        while (pos < len && !DELIMS.has(text[pos])) pos += 1;
        tokens.push({ type: 'name', value: text.slice(start, pos) });
        tokenCount += 1;
        if (tokenCount > MAX_TOKENS) throw new Error('EPS 指令数量过多，已停止解析。');
        continue;
      }
      if (ch === ')') {
        pos += 1;
        continue;
      }
      const start = pos;
      while (pos < len && !DELIMS.has(text[pos])) pos += 1;
      const word = text.slice(start, pos);
      if (!word) {
        pos += 1;
        continue;
      }
      if (/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(word)) {
        tokens.push({ type: 'number', value: Number(word) });
      } else {
        tokens.push({ type: 'word', value: word });
      }
      tokenCount += 1;
      if (tokenCount > MAX_TOKENS) throw new Error('EPS 指令数量过多，已停止解析。');
    }
    return tokens;
  }

  return readTokens(false);
}

function identity() {
  return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
}

function multiply(m, n) {
  return {
    a: m.a * n.a + m.c * n.b,
    b: m.b * n.a + m.d * n.b,
    c: m.a * n.c + m.c * n.d,
    d: m.b * n.c + m.d * n.d,
    e: m.a * n.e + m.c * n.f + m.e,
    f: m.b * n.e + m.d * n.f + m.f
  };
}

function transformPoint(matrix, x, y) {
  return {
    x: matrix.a * x + matrix.c * y + matrix.e,
    y: matrix.b * x + matrix.d * y + matrix.f
  };
}

function matrixScale(matrix) {
  return Math.sqrt(Math.abs(matrix.a * matrix.d - matrix.b * matrix.c)) || 1;
}

function clamp01(value) {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
}

function rgbString(color) {
  return `rgb(${Math.round(clamp01(color[0]) * 255)}, ${Math.round(clamp01(color[1]) * 255)}, ${Math.round(clamp01(color[2]) * 255)})`;
}

function hsbtorgb(h, s, b) {
  const hue = ((h % 1) + 1) % 1;
  const sat = clamp01(s);
  const val = clamp01(b);
  const i = Math.floor(hue * 6);
  const f = hue * 6 - i;
  const p = val * (1 - sat);
  const q = val * (1 - f * sat);
  const t = val * (1 - (1 - f) * sat);
  switch (i % 6) {
    case 0: return [val, t, p];
    case 1: return [q, val, p];
    case 2: return [p, val, t];
    case 3: return [p, q, val];
    case 4: return [t, p, val];
    default: return [val, p, q];
  }
}

function cloneState(state) {
  return {
    ctm: { ...state.ctm },
    stroke: [...state.stroke],
    fill: [...state.fill],
    lineWidth: state.lineWidth,
    lineCap: state.lineCap,
    lineJoin: state.lineJoin,
    miterLimit: state.miterLimit,
    dash: [...state.dash],
    font: { ...state.font },
    cp: { ...state.cp }
  };
}

function getBoundingBox(text) {
  const patterns = [/%%HiResBoundingBox:\s*([+-]?[\d.]+)\s+([+-]?[\d.]+)\s+([+-]?[\d.]+)\s+([+-]?[\d.]+)/i, /%%BoundingBox:\s*([+-]?\d+)\s+([+-]?\d+)\s+([+-]?\d+)\s+([+-]?\d+)/i];
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match) {
      const values = match.slice(1, 5).map(Number);
      if (values.every(Number.isFinite)) return { x1: values[0], y1: values[1], x2: values[2], y2: values[3] };
    }
  }
  return null;
}

export function parseEps(bytes) {
  if (!bytes || bytes.length < 16) throw new Error('EPS 文件内容不完整，文件可能已损坏。');
  let payload = bytes;
  // DOS EPS binary header: extract the embedded PostScript section.
  if (bytes[0] === 0xc5 && bytes[1] === 0xd0 && bytes[2] === 0xd3 && bytes[3] === 0xc6) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const psStart = view.getUint32(4, true);
    const psLength = view.getUint32(8, true);
    if (psStart > 0 && psLength > 0 && psStart + psLength <= bytes.length) {
      payload = bytes.subarray(psStart, psStart + psLength);
    }
  }
  const text = decodeText(payload).replace(/\r\n?/g, '\n');
  if (!/%!PS|%!PS-Adobe|EPSF/i.test(text.slice(0, 512))) {
    throw new Error('无法识别该 EPS 文件，文件可能已损坏或不是有效的 PostScript / EPS 文档。');
  }
  const dscBox = getBoundingBox(text);
  const tokens = tokenizePostScript(text);
  const gstate = {
    ctm: identity(),
    stroke: [0, 0, 0],
    fill: [0, 0, 0],
    lineWidth: 1,
    lineCap: 0,
    lineJoin: 0,
    miterLimit: 10,
    dash: [],
    font: { name: 'Helvetica', size: 12 },
    cp: { x: 0, y: 0 }
  };
  const state = {
    stack: [],
    dict: new Map(),
    gstate,
    gstack: [],
    subpaths: [],
    currentSubpath: null,
    primitives: [],
    ops: 0,
    warnings: new Set(),
    minX: Infinity,
    maxX: -Infinity,
    minY: Infinity,
    maxY: -Infinity
  };

  const push = (value) => {
    if (state.stack.length >= MAX_STACK) throw new Error('EPS 操作数栈溢出，文档可能包含异常循环。');
    state.stack.push(value);
  };
  const pop = () => (state.stack.length ? state.stack.pop() : undefined);
  const popNumber = () => {
    const value = pop();
    return typeof value === 'number' && Number.isFinite(value) ? value : 0;
  };
  const popString = () => {
    const value = pop();
    if (typeof value === 'string') return value;
    if (value && value.type === 'string') return value.value;
    return '';
  };
  const popArray = () => {
    const value = pop();
    if (value && value.type === 'array') return value.values;
    if (typeof value === 'string') return [...value].map((ch) => ch.charCodeAt(0));
    return [];
  };

  const addPoint = (pt) => {
    if (!state.currentSubpath) {
      state.currentSubpath = { points: [], closed: false };
      state.subpaths.push(state.currentSubpath);
    }
    state.currentSubpath.points.push(pt);
    if (pt.x < state.minX) state.minX = pt.x;
    if (pt.x > state.maxX) state.maxX = pt.x;
    if (pt.y < state.minY) state.minY = pt.y;
    if (pt.y > state.maxY) state.maxY = pt.y;
  };
  const clearPath = () => {
    state.subpaths = [];
    state.currentSubpath = null;
  };
  const startSubpathAt = (x, y) => {
    const pt = transformPoint(state.gstate.ctm, x, y);
    state.currentSubpath = { points: [pt], closed: false };
    state.subpaths.push(state.currentSubpath);
    if (pt.x < state.minX) state.minX = pt.x;
    if (pt.x > state.maxX) state.maxX = pt.x;
    if (pt.y < state.minY) state.minY = pt.y;
    if (pt.y > state.maxY) state.maxY = pt.y;
    state.gstate.cp = { x, y };
  };
  const lineTo = (x, y) => {
    if (!state.currentSubpath) {
      startSubpathAt(x, y);
      return;
    }
    const pt = transformPoint(state.gstate.ctm, x, y);
    state.currentSubpath.points.push(pt);
    if (pt.x < state.minX) state.minX = pt.x;
    if (pt.x > state.maxX) state.maxX = pt.x;
    if (pt.y < state.minY) state.minY = pt.y;
    if (pt.y > state.maxY) state.maxY = pt.y;
    state.gstate.cp = { x, y };
  };
  const curveTo = (x1, y1, x2, y2, x3, y3) => {
    const p0 = { ...state.gstate.cp };
    const steps = 16;
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const mt = 1 - t;
      const x = mt * mt * mt * p0.x + 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t * x3;
      const y = mt * mt * mt * p0.y + 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t * y3;
      if (i === steps) lineTo(x3, y3);
      else {
        const pt = transformPoint(state.gstate.ctm, x, y);
        if (!state.currentSubpath) startSubpathAt(x, y);
        state.currentSubpath.points.push(pt);
        if (pt.x < state.minX) state.minX = pt.x;
        if (pt.x > state.maxX) state.maxX = pt.x;
        if (pt.y < state.minY) state.minY = pt.y;
        if (pt.y > state.maxY) state.maxY = pt.y;
      }
    }
  };
  const arcToPoints = (cx, cy, radius, startDeg, endDeg, clockwise) => {
    if (!(radius > 0)) return [];
    let start = (startDeg * Math.PI) / 180;
    let end = (endDeg * Math.PI) / 180;
    if (clockwise) {
      while (end > start) end -= Math.PI * 2;
      if (end === start) end -= Math.PI * 2;
    } else {
      while (end < start) end += Math.PI * 2;
      if (end === start) end += Math.PI * 2;
    }
    const span = Math.abs(end - start);
    const steps = Math.max(12, Math.min(180, Math.ceil((span * 180) / Math.PI / 5)));
    const points = [];
    for (let i = 0; i <= steps; i += 1) {
      const angle = start + ((end - start) * i) / steps;
      points.push({ x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius });
    }
    return points;
  };
  const emitArc = (cx, cy, radius, startDeg, endDeg, clockwise) => {
    const points = arcToPoints(cx, cy, radius, startDeg, endDeg, clockwise);
    if (!points.length) return;
    if (state.currentSubpath && state.currentSubpath.points.length) lineTo(points[0].x, points[0].y);
    else startSubpathAt(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i += 1) lineTo(points[i].x, points[i].y);
  };
  const paintStroke = () => {
    if (state.primitives.length >= MAX_PRIMITIVES) return;
    const scale = matrixScale(state.gstate.ctm);
    const color = rgbString(state.gstate.stroke);
    for (const subpath of state.subpaths) {
      if (subpath.points.length < 2) continue;
      state.primitives.push({
        kind: 'stroke',
        points: subpath.points.slice(),
        closed: subpath.closed,
        color,
        lineWidth: Math.max(0.15, state.gstate.lineWidth * scale),
        lineCap: state.gstate.lineCap,
        lineJoin: state.gstate.lineJoin,
        dash: state.gstate.dash.map((d) => d * scale)
      });
    }
    clearPath();
  };
  const paintFill = (rule) => {
    if (state.primitives.length >= MAX_PRIMITIVES) return;
    const polygons = state.subpaths.filter((subpath) => subpath.points.length >= 2).map((subpath) => subpath.points.slice());
    if (!polygons.length) {
      clearPath();
      return;
    }
    state.primitives.push({ kind: 'fill', polygons, color: rgbString(state.gstate.fill), rule });
    clearPath();
  };
  const pushFont = (font) => push({ type: 'font', name: font.name, size: font.size });
  const showText = (textValue) => {
    if (!textValue) return;
    if (state.primitives.length >= MAX_PRIMITIVES) return;
    const gs = state.gstate;
    const world = transformPoint(gs.ctm, gs.cp.x, gs.cp.y);
    const scale = matrixScale(gs.ctm);
    const size = Math.max(0.5, gs.font.size * scale);
    state.primitives.push({
      kind: 'text',
      x: world.x,
      y: world.y,
      size,
      rotation: Math.atan2(gs.ctm.b, gs.ctm.a),
      color: rgbString(gs.fill),
      font: gs.font.name,
      text: textValue
    });
    if (world.x < state.minX) state.minX = world.x;
    if (world.x > state.maxX) state.maxX = world.x;
    if (world.y < state.minY) state.minY = world.y;
    if (world.y > state.maxY) state.maxY = world.y;
    gs.cp.x += textValue.length * gs.font.size * 0.55;
  };
  const unsupported = (name) => {
    state.warnings.add(name);
  };

  const operators = {
    newpath: () => clearPath(),
    moveto: () => {
      const y = popNumber();
      const x = popNumber();
      startSubpathAt(x, y);
    },
    rmoveto: () => {
      const dy = popNumber();
      const dx = popNumber();
      startSubpathAt(state.gstate.cp.x + dx, state.gstate.cp.y + dy);
    },
    lineto: () => {
      const y = popNumber();
      const x = popNumber();
      lineTo(x, y);
    },
    rlineto: () => {
      const dy = popNumber();
      const dx = popNumber();
      lineTo(state.gstate.cp.x + dx, state.gstate.cp.y + dy);
    },
    curveto: () => {
      const y3 = popNumber();
      const x3 = popNumber();
      const y2 = popNumber();
      const x2 = popNumber();
      const y1 = popNumber();
      const x1 = popNumber();
      curveTo(x1, y1, x2, y2, x3, y3);
    },
    rcurveto: () => {
      const dy3 = popNumber();
      const dx3 = popNumber();
      const dy2 = popNumber();
      const dx2 = popNumber();
      const dy1 = popNumber();
      const dx1 = popNumber();
      const cp = state.gstate.cp;
      curveTo(cp.x + dx1, cp.y + dy1, cp.x + dx2, cp.y + dy2, cp.x + dx3, cp.y + dy3);
    },
    closepath: () => {
      if (state.currentSubpath) {
        state.currentSubpath.closed = true;
        if (state.currentSubpath.points.length) {
          const first = state.currentSubpath.points[0];
          state.currentSubpath.points.push({ x: first.x, y: first.y });
        }
      }
    },
    arc: () => {
      const end = popNumber();
      const start = popNumber();
      const radius = popNumber();
      const cy = popNumber();
      const cx = popNumber();
      emitArc(cx, cy, radius, start, end, false);
    },
    arcn: () => {
      const end = popNumber();
      const start = popNumber();
      const radius = popNumber();
      const cy = popNumber();
      const cx = popNumber();
      emitArc(cx, cy, radius, start, end, true);
    },
    stroke: () => paintStroke(),
    fill: () => paintFill('nonzero'),
    eofill: () => paintFill('evenodd'),
    rectfill: () => {
      const h = popNumber();
      const w = popNumber();
      const y = popNumber();
      const x = popNumber();
      clearPath();
      startSubpathAt(x, y);
      lineTo(x + w, y);
      lineTo(x + w, y + h);
      lineTo(x, y + h);
      lineTo(x, y);
      state.currentSubpath.closed = true;
      paintFill('nonzero');
    },
    rectstroke: () => {
      const h = popNumber();
      const w = popNumber();
      const y = popNumber();
      const x = popNumber();
      clearPath();
      startSubpathAt(x, y);
      lineTo(x + w, y);
      lineTo(x + w, y + h);
      lineTo(x, y + h);
      state.currentSubpath.closed = true;
      paintStroke();
    },
    clip: () => unsupported('clip'),
    eoclip: () => unsupported('clip'),
    rectclip: () => {
      for (let i = 0; i < 4; i += 1) popNumber();
      unsupported('clip');
    },
    gsave: () => state.gstack.push(cloneState(state.gstate)),
    grestore: () => {
      if (state.gstack.length) {
        const restored = state.gstack.pop();
        Object.assign(state.gstate, restored);
      }
    },
    grestoreall: () => {
      if (state.gstack.length) {
        const restored = state.gstack[0];
        state.gstack.length = 0;
        Object.assign(state.gstate, restored);
      }
    },
    translate: () => {
      const ty = popNumber();
      const tx = popNumber();
      const ctm = state.gstate.ctm;
      const t = { a: 1, b: 0, c: 0, d: 1, e: tx, f: ty };
      state.gstate.ctm = multiply(ctm, t);
    },
    scale: () => {
      const sy = popNumber();
      const sx = popNumber();
      const ctm = state.gstate.ctm;
      state.gstate.ctm = multiply(ctm, { a: sx, b: 0, c: 0, d: sy, e: 0, f: 0 });
    },
    rotate: () => {
      const deg = popNumber();
      const rad = (deg * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      state.gstate.ctm = multiply(state.gstate.ctm, { a: cos, b: sin, c: -sin, d: cos, e: 0, f: 0 });
    },
    concat: () => {
      const arr = popArray();
      if (arr.length >= 6) {
        const [a, b, c, d, e, f] = arr.map(Number);
        state.gstate.ctm = multiply(state.gstate.ctm, { a: a || 0, b: b || 0, c: c || 0, d: d || 0, e: e || 0, f: f || 0 });
      }
    },
    matrix: () => push([1, 0, 0, 1, 0, 0]),
    currentmatrix: () => {
      const ctm = state.gstate.ctm;
      push([ctm.a, ctm.b, ctm.c, ctm.d, ctm.e, ctm.f]);
    },
    setmatrix: () => {
      const arr = popArray();
      if (arr.length >= 6) {
        const [a, b, c, d, e, f] = arr.map(Number);
        state.gstate.ctm = { a: a || 0, b: b || 0, c: c || 0, d: d || 0, e: e || 0, f: f || 0 };
      }
    },
    transform: () => {
      const y = popNumber();
      const x = popNumber();
      const p = transformPoint(state.gstate.ctm, x, y);
      push(p.x);
      push(p.y);
    },
    itransform: () => {
      const y = popNumber();
      const x = popNumber();
      const m = state.gstate.ctm;
      const det = m.a * m.d - m.b * m.c;
      if (det !== 0) {
        const dx = x - m.e;
        const dy = y - m.f;
        push((m.d * dx - m.c * dy) / det);
        push((-m.b * dx + m.a * dy) / det);
      } else {
        push(x);
        push(y);
      }
    },
    setlinewidth: () => {
      state.gstate.lineWidth = Math.max(0, popNumber());
    },
    setlinecap: () => {
      state.gstate.lineCap = Math.max(0, Math.min(2, Math.round(popNumber())));
    },
    setlinejoin: () => {
      state.gstate.lineJoin = Math.max(0, Math.min(2, Math.round(popNumber())));
    },
    setmiterlimit: () => {
      state.gstate.miterLimit = Math.max(1, popNumber());
    },
    setdash: () => {
      const phase = popNumber();
      const arr = popArray();
      state.gstate.dash = arr.map(Number).filter((n) => Number.isFinite(n) && n >= 0);
      void phase;
    },
    setgray: () => {
      const g = clamp01(popNumber());
      state.gstate.fill = [g, g, g];
      state.gstate.stroke = [g, g, g];
    },
    setrgbcolor: () => {
      const b = clamp01(popNumber());
      const g = clamp01(popNumber());
      const r = clamp01(popNumber());
      state.gstate.fill = [r, g, b];
      state.gstate.stroke = [r, g, b];
    },
    sethsbcolor: () => {
      const b = popNumber();
      const s = popNumber();
      const h = popNumber();
      const rgb = hsbtorgb(h, s, b);
      state.gstate.fill = rgb;
      state.gstate.stroke = rgb;
    },
    setcmykcolor: () => {
      const k = clamp01(popNumber());
      const y = clamp01(popNumber());
      const m = clamp01(popNumber());
      const c = clamp01(popNumber());
      const rgb = [(1 - c) * (1 - k), (1 - m) * (1 - k), (1 - y) * (1 - k)];
      state.gstate.fill = rgb;
      state.gstate.stroke = rgb;
    },
    findfont: () => {
      const nameValue = pop();
      const name = nameValue && nameValue.type === 'name' ? nameValue.value : 'Helvetica';
      pushFont({ name, size: 1 });
    },
    scalefont: () => {
      const factor = popNumber();
      const font = pop();
      const name = font && font.type === 'font' ? font.name : 'Helvetica';
      const size = (font && font.type === 'font' ? font.size : 1) * factor;
      pushFont({ name, size });
    },
    makefont: () => {
      const matrixValue = popArray();
      const font = pop();
      const name = font && font.type === 'font' ? font.name : 'Helvetica';
      const size = (font && font.type === 'font' ? font.size : 1) * (Number(matrixValue[0]) || 1);
      pushFont({ name, size });
    },
    setfont: () => {
      const font = pop();
      if (font && font.type === 'font') state.gstate.font = { name: font.name, size: font.size };
    },
    show: () => showText(popString()),
    rshow: () => {
      const str = popString();
      state.gstate.cp.x += popNumber() * (str.length || 1);
      showText(str);
    },
    ashow: () => {
      const ay = popNumber();
      const ax = popNumber();
      const str = popString();
      state.gstate.cp.x += ax;
      state.gstate.cp.y += ay;
      showText(str);
    },
    widthshow: () => {
      popNumber();
      popNumber();
      popNumber();
      showText(popString());
    },
    awidthshow: () => {
      for (let i = 0; i < 6; i += 1) popNumber();
      showText(popString());
    },
    cshow: () => {
      pop();
      showText(popString());
    },
    stringwidth: () => {
      const str = popString();
      const size = state.gstate.font.size || 12;
      push(str.length * size * 0.55);
      push(0);
    },
    def: () => {
      const value = pop();
      const key = pop();
      if (key && key.type === 'name') state.dict.set(key.value, value);
    },
    bind: () => {
      // no-op: procedure stays on stack
    },
    exec: () => {
      const value = pop();
      executeValue(value, 1);
    },
    if: () => {
      const proc = pop();
      const cond = pop();
      if (isTruthy(cond)) executeValue(proc, 1);
    },
    ifelse: () => {
      const procFalse = pop();
      const procTrue = pop();
      const cond = pop();
      executeValue(isTruthy(cond) ? procTrue : procFalse, 1);
    },
    repeat: () => {
      const proc = pop();
      let count = Math.floor(popNumber());
      count = Math.min(count, 10000);
      for (let i = 0; i < count; i += 1) {
        executeValue(proc, 1);
        if (state.ops > MAX_OPS) throw new Error('EPS 循环次数过多，已停止解析。');
      }
    },
    for: () => {
      const proc = pop();
      const limit = popNumber();
      const increment = popNumber();
      let value = popNumber();
      if (increment === 0) return;
      let guard = 0;
      for (; increment > 0 ? value <= limit : value >= limit; value += increment) {
        push(value);
        executeValue(proc, 1);
        guard += 1;
        if (guard > 10000 || state.ops > MAX_OPS) throw new Error('EPS for 循环次数过多，已停止解析。');
      }
    },
    forall: () => {
      const proc = pop();
      const collection = pop();
      const values = collection && collection.type === 'array' ? collection.values : typeof collection === 'string' ? [...collection] : [];
      let guard = 0;
      for (const item of values) {
        push(typeof item === 'number' ? item : { type: 'number', value: Number(item) || 0 });
        executeValue(proc, 1);
        guard += 1;
        if (guard > 10000) break;
      }
    },
    exit: () => {
      throw { __epsExit: true };
    },
    dup: () => {
      const v = pop();
      push(v);
      push(v);
    },
    exch: () => {
      const a = pop();
      const b = pop();
      push(a);
      push(b);
    },
    pop: () => pop(),
    copy: () => {
      const count = Math.max(0, Math.min(64, Math.floor(popNumber())));
      const items = state.stack.slice(-count);
      for (const item of items) push(item);
    },
    index: () => {
      const idx = Math.max(0, Math.floor(popNumber()));
      const value = state.stack[state.stack.length - 1 - idx];
      push(value);
    },
    roll: () => {
      const j = Math.floor(popNumber());
      const n = Math.floor(popNumber());
      if (n <= 0 || n > state.stack.length) return;
      const items = state.stack.splice(state.stack.length - n, n);
      const shift = ((j % n) + n) % n;
      const rotated = items.slice(n - shift).concat(items.slice(0, n - shift));
      state.stack.push(...rotated);
    },
    clear: () => {
      state.stack.length = 0;
    },
    count: () => push(state.stack.length),
    add: () => push(popNumber() + popNumber()),
    sub: () => {
      const b = popNumber();
      const a = popNumber();
      push(a - b);
    },
    mul: () => push(popNumber() * popNumber()),
    div: () => {
      const b = popNumber();
      const a = popNumber();
      push(b === 0 ? 0 : a / b);
    },
    idiv: () => {
      const b = Math.trunc(popNumber());
      const a = Math.trunc(popNumber());
      push(b === 0 ? 0 : Math.trunc(a / b));
    },
    mod: () => {
      const b = Math.trunc(popNumber());
      const a = Math.trunc(popNumber());
      push(b === 0 ? 0 : a % b);
    },
    neg: () => push(-popNumber()),
    abs: () => push(Math.abs(popNumber())),
    sqrt: () => push(Math.sqrt(Math.max(0, popNumber()))),
    sin: () => push(Math.sin((popNumber() * Math.PI) / 180)),
    cos: () => push(Math.cos((popNumber() * Math.PI) / 180)),
    atan: () => {
      const den = popNumber();
      const num = popNumber();
      push((Math.atan2(num, den) * 180) / Math.PI);
    },
    exp: () => {
      const exponent = popNumber();
      const base = popNumber();
      push(base ** exponent);
    },
    log: () => push(Math.log10(Math.max(1e-12, popNumber()))),
    round: () => push(Math.round(popNumber())),
    floor: () => push(Math.floor(popNumber())),
    ceiling: () => push(Math.ceil(popNumber())),
    eq: () => {
      const b = pop();
      const a = pop();
      push(a === b || (a && b && a.value === b.value) ? 1 : 0);
    },
    ne: () => {
      const b = pop();
      const a = pop();
      push(a === b || (a && b && a.value === b.value) ? 0 : 1);
    },
    gt: () => {
      const b = popNumber();
      const a = popNumber();
      push(a > b ? 1 : 0);
    },
    ge: () => {
      const b = popNumber();
      const a = popNumber();
      push(a >= b ? 1 : 0);
    },
    lt: () => {
      const b = popNumber();
      const a = popNumber();
      push(a < b ? 1 : 0);
    },
    le: () => {
      const b = popNumber();
      const a = popNumber();
      push(a <= b ? 1 : 0);
    },
    and: () => push(pop() && pop() ? 1 : 0),
    or: () => push(pop() || pop() ? 1 : 0),
    not: () => push(isTruthy(pop()) ? 0 : 1),
    currentpoint: () => {
      push(state.gstate.cp.x);
      push(state.gstate.cp.y);
    },
    showpage: () => {},
    save: () => push({ type: 'save' }),
    restore: () => pop(),
    setpagedevice: () => pop(),
    setdistillerparams: () => pop(),
    setcachedevice: () => {
      for (let i = 0; i < 4; i += 1) popNumber();
    },
    setcharwidth: () => {
      popNumber();
      popNumber();
    }
  };

  function isTruthy(value) {
    if (typeof value === 'number') return value !== 0;
    return !!value;
  }

  function executeValue(value, depth) {
    if (value && value.type === 'proc') {
      executeTokens(value.tokens, depth + 1);
    } else if (value && value.type === 'array') {
      for (const item of value.values) executeValue(item, depth);
    } else if (typeof value !== 'undefined') {
      push(value);
    }
  }

  function executeTokens(list, depth) {
    if (depth > MAX_PROC_DEPTH) throw new Error('EPS 过程嵌套过深，已停止解析。');
    for (const token of list) {
      state.ops += 1;
      if (state.ops > MAX_OPS) throw new Error('EPS 指令数量过多，已停止解析。');
      if (state.primitives.length > MAX_PRIMITIVES) {
        state.warnings.add('图元数量超限截断');
        break;
      }
      if (token.type === 'number' || token.type === 'string') {
        push(token.value);
        continue;
      }
      if (token.type === 'name' || token.type === 'proc' || token.type === 'dict') {
        push(token);
        continue;
      }
      if (token.type === 'arrayStart') {
        push({ type: 'arrayStart' });
        continue;
      }
      if (token.type === 'arrayEnd') {
        const items = [];
        while (state.stack.length) {
          const item = pop();
          if (item && item.type === 'arrayStart') break;
          items.unshift(item);
        }
        push({ type: 'array', values: items });
        continue;
      }
      if (token.type === 'word') {
        const word = token.value;
        const op = operators[word];
        if (op) {
          try {
            op();
          } catch (error) {
            if (error && error.__epsExit) return;
            throw error;
          }
          continue;
        }
        if (state.dict.has(word)) {
          executeValue(state.dict.get(word), depth + 1);
          continue;
        }
        // Unknown operator/literal name: keep as a name for user dictionaries, count warning.
        unsupported(word);
      }
    }
  }

  try {
    executeTokens(tokens, 0);
  } catch (error) {
    if (!(error && error.__epsExit)) {
      throw new Error(`EPS 解析失败：${error?.message || String(error)}`);
    }
  }

  if (!state.primitives.length) {
    const extra = state.warnings.size ? `（跳过指令：${[...state.warnings].slice(0, 6).join('、')}）` : '';
    throw new Error(`未能从该 EPS 中解析出可绘制的矢量内容${extra}。文件可能使用了图像、渐变或高级 PostScript 特性，请下载后使用 Illustrator / Ghostscript 打开。`);
  }

  let bbox = dscBox;
  if (!bbox || !(bbox.x2 > bbox.x1) || !(bbox.y2 > bbox.y1)) {
    if (Number.isFinite(state.minX) && Number.isFinite(state.maxX) && state.maxX > state.minX && state.maxY > state.minY) {
      const padX = (state.maxX - state.minX) * 0.04 || 1;
      const padY = (state.maxY - state.minY) * 0.04 || 1;
      bbox = { x1: state.minX - padX, y1: state.minY - padY, x2: state.maxX + padX, y2: state.maxY + padY };
    } else {
      bbox = { x1: 0, y1: 0, x2: 612, y2: 792 };
    }
  }

  return {
    bbox,
    width: bbox.x2 - bbox.x1,
    height: bbox.y2 - bbox.y1,
    primitives: state.primitives,
    warnings: [...state.warnings],
    opCount: state.ops
  };
}
