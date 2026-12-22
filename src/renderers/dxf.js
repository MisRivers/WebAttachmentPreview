// AutoCAD ASCII DXF preview: parses common 2D entities (LINE / LWPOLYLINE / POLYLINE /
// CIRCLE / ARC / ELLIPSE / SPLINE / TEXT / MTEXT / INSERT) and renders them on a local
// canvas with wheel zoom, drag pan and fit-to-window controls. No external CAD engine needed.

import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { decodeText, formatCount } from '../core/text.js';

const MAX_PRIMITIVES = 30000;
const MAX_BLOCK_DEPTH = 5;

const ACI_COLORS = {
  1: '#ff6b6b',
  2: '#facc15',
  3: '#4ade80',
  4: '#22d3ee',
  5: '#60a5fa',
  6: '#e879f9',
  7: '#e5edf8',
  8: '#94a3b8',
  9: '#cbd5e1'
};
const DEFAULT_COLOR = '#dbeafe';

function cleanText(value) {
  return String(value ?? '')
    .replace(/%%d/gi, '°')
    .replace(/%%p/gi, '±')
    .replace(/%%c/gi, 'Ø')
    .replace(/%%%/g, '%')
    .replace(/%%[uo]/gi, '');
}

function cleanMtext(value) {
  return cleanText(String(value ?? '')
    .replace(/\\P/g, '\n')
    .replace(/\\~ /g, ' ')
    .replace(/\\~(?=[^;]|$)/g, ' ')
    .replace(/\\[ACFHQTWf][^;]*;/g, '')
    .replace(/\\S([^;]*);/g, '$1')
    .replace(/\\[{}]/g, '')
    .replace(/[{}]/g, ''));
}

function parsePairs(text) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const pairs = [];
  for (let i = 0; i + 1 < lines.length; i += 2) {
    const code = parseInt(String(lines[i]).trim(), 10);
    if (!Number.isFinite(code)) continue;
    pairs.push({ code, value: String(lines[i + 1] ?? '').trim() });
  }
  return pairs;
}

function valueOf(group, code, fallback = '') {
  for (const pair of group) {
    if (pair.code === code) return pair.value;
  }
  return fallback;
}

function numberOf(group, code, fallback = 0) {
  const raw = valueOf(group, code, '');
  if (raw === '') return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}

function parsePointList(group, xCode, yCode) {
  const points = [];
  let current = null;
  for (const pair of group) {
    if (pair.code === xCode) {
      current = { x: Number(pair.value) || 0, y: 0 };
      points.push(current);
    } else if (pair.code === yCode && current) {
      current.y = Number(pair.value) || 0;
      current = null;
    }
  }
  return points;
}

function parseRawEntities(pairs, start, stopValues) {
  const records = [];
  let index = start;
  while (index < pairs.length) {
    const pair = pairs[index];
    if (pair.code === 0 && stopValues.includes(pair.value.toUpperCase())) {
      return { records, next: index };
    }
    if (pair.code !== 0) {
      index += 1;
      continue;
    }
    const type = pair.value.toUpperCase();
    index += 1;
    const group = [];
    while (index < pairs.length && pairs[index].code !== 0) {
      group.push(pairs[index]);
      index += 1;
    }
    records.push({ type, group });
  }
  return { records, next: index };
}

function parseDxf(bytes) {
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, Math.min(bytes.length, 64)));
  if (/^AutoCAD Binary DXF/i.test(head)) {
    throw new Error('该 DXF 为二进制 DXF 格式，暂不支持在线解析。请在 CAD 中另存为 ASCII DXF 后预览，或直接下载查看。');
  }
  const text = decodeText(bytes);
  if (!/SECTION/i.test(text)) throw new Error('无法识别该 DXF 文件，文件可能已损坏或不是有效的 DXF 图纸。');
  const pairs = parsePairs(text);
  const entities = [];
  const blocks = new Map();

  for (let i = 0; i < pairs.length; i += 1) {
    if (!(pairs[i].code === 0 && pairs[i].value.toUpperCase() === 'SECTION')) continue;
    const sectionName = String(pairs[i + 1]?.value || '').toUpperCase();
    const sectionStart = i + 2;
    if (sectionName === 'ENTITIES') {
      const parsed = parseRawEntities(pairs, sectionStart, ['ENDSEC', 'EOF']);
      entities.push(...parsed.records);
      i = parsed.next;
    } else if (sectionName === 'BLOCKS') {
      let index = sectionStart;
      while (index < pairs.length) {
        const pair = pairs[index];
        if (pair.code === 0 && pair.value.toUpperCase() === 'ENDSEC') break;
        if (pair.code === 0 && pair.value.toUpperCase() === 'BLOCK') {
          index += 1;
          const headerGroup = [];
          while (index < pairs.length && pairs[index].code !== 0) {
            headerGroup.push(pairs[index]);
            index += 1;
          }
          const name = valueOf(headerGroup, 2, '');
          const baseX = numberOf(headerGroup, 10, 0);
          const baseY = numberOf(headerGroup, 20, 0);
          const parsed = parseRawEntities(pairs, index, ['ENDBLK', 'ENDSEC', 'EOF']);
          if (name) blocks.set(name, { baseX, baseY, records: parsed.records });
          index = parsed.next;
          if (pairs[index]?.code === 0 && pairs[index].value.toUpperCase() === 'ENDBLK') {
            index += 1;
            while (index < pairs.length && pairs[index].code !== 0) index += 1;
          }
        } else {
          index += 1;
        }
      }
      i = index;
    }
  }
  return { entities, blocks };
}

function identityMatrix() {
  return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
}

function multiplyMatrix(m, n) {
  // Returns m ∘ n (apply n first, then m).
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

function transformPoints(matrix, points) {
  return points.map((p) => transformPoint(matrix, p.x, p.y));
}

function arcPoints(cx, cy, radius, startDeg, endDeg, maxStep = 7) {
  if (!radius || radius <= 0) return [];
  let start = startDeg * Math.PI / 180;
  let end = endDeg * Math.PI / 180;
  if (end <= start) end += Math.PI * 2;
  const span = Math.min(end - start, Math.PI * 2);
  const steps = Math.max(10, Math.min(96, Math.ceil(span * 180 / Math.PI / maxStep)));
  const points = [];
  for (let i = 0; i <= steps; i += 1) {
    const angle = start + (span * i) / steps;
    points.push({ x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius });
  }
  return points;
}

function sampleSpline(control, degree, knots) {
  if (!control.length) return [];
  if (control.length < 2 || degree < 1 || !knots.length) return control;
  const k = Math.min(degree, control.length - 1);
  const n = control.length - 1;
  if (knots.length < control.length + k + 1) return control;
  const start = knots[k];
  const end = knots[n + 1];
  if (!(end > start)) return control;
  const samples = Math.max(32, control.length * 12);
  const output = [];
  for (let i = 0; i <= samples; i += 1) {
    const u = Math.min(end, start + ((end - start) * i) / samples);
    let span = k;
    for (let s = k; s <= n; s += 1) {
      if (u >= knots[s] && u <= knots[s + 1]) {
        span = s;
        break;
      }
    }
    const d = [];
    for (let j = 0; j <= k; j += 1) d.push(control[span - k + j]);
    for (let r = 1; r <= k; r += 1) {
      for (let j = k; j >= r; j -= 1) {
        const left = knots[j + span - k];
        const right = knots[j + 1 + span - r];
        const alpha = right === left ? 0 : (u - left) / (right - left);
        d[j] = {
          x: (1 - alpha) * d[j - 1].x + alpha * d[j].x,
          y: (1 - alpha) * d[j - 1].y + alpha * d[j].y
        };
      }
    }
    output.push(d[k]);
  }
  return output;
}

function entityPolylinePoints(type, group) {
  switch (type) {
    case 'LINE': {
      const x1 = numberOf(group, 10, 0);
      const y1 = numberOf(group, 20, 0);
      const x2 = numberOf(group, 11, 0);
      const y2 = numberOf(group, 21, 0);
      return [{ x: x1, y: y1 }, { x: x2, y: y2 }];
    }
    case 'LWPOLYLINE': {
      const points = parsePointList(group, 10, 20);
      const closed = (numberOf(group, 70, 0) & 1) === 1;
      if (closed && points.length > 2) points.push(points[0]);
      return points;
    }
    case 'CIRCLE': {
      const cx = numberOf(group, 10, 0);
      const cy = numberOf(group, 20, 0);
      const r = numberOf(group, 40, 0);
      return arcPoints(cx, cy, r, 0, 360, 7.5);
    }
    case 'ARC': {
      const cx = numberOf(group, 10, 0);
      const cy = numberOf(group, 20, 0);
      const r = numberOf(group, 40, 0);
      return arcPoints(cx, cy, r, numberOf(group, 50, 0), numberOf(group, 51, 360), 6);
    }
    case 'ELLIPSE': {
      const cx = numberOf(group, 10, 0);
      const cy = numberOf(group, 20, 0);
      const mx = numberOf(group, 11, 0);
      const my = numberOf(group, 21, 0);
      const ratio = numberOf(group, 40, 1) || 1;
      const start = numberOf(group, 41, 0);
      const end = numberOf(group, 42, Math.PI * 2);
      const major = Math.hypot(mx, my);
      const minor = major * ratio;
      const rot = Math.atan2(my, mx);
      const span = Math.abs(end - start) <= 0.0001 ? Math.PI * 2 : (end > start ? end - start : end - start + Math.PI * 2);
      const steps = Math.max(24, Math.min(128, Math.ceil(span * 180 / Math.PI / 6)));
      const points = [];
      for (let i = 0; i <= steps; i += 1) {
        const t = start + (span * i) / steps;
        const lx = Math.cos(t) * major;
        const ly = Math.sin(t) * minor;
        points.push({ x: cx + lx * Math.cos(rot) - ly * Math.sin(rot), y: cy + lx * Math.sin(rot) + ly * Math.cos(rot) });
      }
      return points;
    }
    case 'SPLINE': {
      const control = parsePointList(group, 10, 20);
      const fit = parsePointList(group, 11, 21);
      const degree = numberOf(group, 71, 3);
      const knots = group.filter((p) => p.code === 40).map((p) => Number(p.value) || 0);
      if (fit.length >= 2) return fit;
      if (control.length >= 2) return sampleSpline(control, degree, knots);
      return [];
    }
    case 'POINT': {
      const x = numberOf(group, 10, 0);
      const y = numberOf(group, 20, 0);
      return [{ x, y }];
    }
    default:
      return [];
  }
}

function makeEntityColor(group) {
  const color = Math.abs(numberOf(group, 62, 0));
  return ACI_COLORS[color] || DEFAULT_COLOR;
}

function collectPrimitives(entities, blocks, matrix, primitives, depth, state) {
  if (depth > MAX_BLOCK_DEPTH) return;
  let polyline = null;
  for (const record of entities) {
    if (primitives.length >= MAX_PRIMITIVES) {
      state.truncated = true;
      return;
    }
    const { type, group } = record;
    if (type === 'POLYLINE') {
      polyline = {
        type: 'POLYLINE',
        group,
        points: [],
        matrix,
        closed: (numberOf(group, 70, 0) & 1) === 1
      };
      primitives.push({ kind: 'pending-polyline', polyline });
      continue;
    }
    if (type === 'VERTEX') {
      if (polyline) polyline.points.push({ x: numberOf(group, 10, 0), y: numberOf(group, 20, 0) });
      continue;
    }
    if (type === 'SEQEND') {
      polyline = null;
      continue;
    }
    if (type === 'ATTRIB' || type === 'ATTDEF') {
      // Skip attribute text embedded in block inserts unless it is an actual standalone TEXT.
      continue;
    }
    if (type === 'INSERT') {
      const blockName = valueOf(group, 2, '');
      const block = blocks.get(blockName);
      if (!block) continue;
      const ix = numberOf(group, 10, 0);
      const iy = numberOf(group, 20, 0);
      const sx = numberOf(group, 41, 1) || 1;
      const sy = numberOf(group, 42, 1) || 1;
      const rotation = (numberOf(group, 50, 0) * Math.PI) / 180;
      const cos = Math.cos(rotation);
      const sin = Math.sin(rotation);
      const local = {
        a: sx * cos,
        b: sx * sin,
        c: -sy * sin,
        d: sy * cos,
        e: ix - (sx * cos) * block.baseX - (-sy * sin) * block.baseY,
        f: iy - (sx * sin) * block.baseX - (sy * cos) * block.baseY
      };
      collectPrimitives(block.records, blocks, multiplyMatrix(matrix, local), primitives, depth + 1, state);
      continue;
    }

    const isText = type === 'TEXT' || type === 'MTEXT';
    const color = makeEntityColor(group);
    if (isText) {
      let content = '';
      if (type === 'TEXT') {
        content = cleanText(valueOf(group, 1, ''));
      } else {
        const parts = group.filter((p) => p.code === 3 || p.code === 1).map((p) => p.value);
        content = cleanMtext(parts.join(''));
      }
      if (!content) continue;
      const height = Math.max(0.1, numberOf(group, 40, 2.5));
      const rawRotation = numberOf(group, 50, 0);
      const rotation = type === 'MTEXT' ? rawRotation : (rawRotation * Math.PI) / 180;
      const localPos = { x: numberOf(group, 10, 0), y: numberOf(group, 20, 0) };
      const worldPos = transformPoint(matrix, localPos.x, localPos.y);
      const scale = Math.sqrt(Math.abs(matrix.a * matrix.d - matrix.b * matrix.c)) || 1;
      const matrixRot = Math.atan2(matrix.b, matrix.a);
      primitives.push({
        kind: 'text',
        x: worldPos.x,
        y: worldPos.y,
        height: height * scale,
        rotation: rotation + matrixRot,
        color,
        text: content
      });
      continue;
    }

    const localPoints = entityPolylinePoints(type, group);
    if (!localPoints || !localPoints.length) continue;
    const points = transformPoints(matrix, localPoints);
    if (points.length === 1) {
      // POINT entity
      primitives.push({ kind: 'polyline', points: [points[0], points[0]], color, point: true });
    } else {
      primitives.push({ kind: 'polyline', points, color });
    }
  }
}

export async function renderDxfViewer({ bytes, container, fileName }) {
  const parsed = parseDxf(bytes);
  const primitives = [];
  const state = { truncated: false };
  collectPrimitives(parsed.entities, parsed.blocks, identityMatrix(), primitives, 0, state);
  const drawItems = [];
  for (const item of primitives) {
    if (item.kind === 'pending-polyline') {
      const poly = item.polyline;
      if (poly.points.length) {
        const pts = transformPoints(poly.matrix || identityMatrix(), poly.points);
        const closed = poly.closed && pts.length > 2 ? [...pts, pts[0]] : pts;
        drawItems.push({ kind: 'polyline', points: closed, color: makeEntityColor(poly.group) });
      }
    } else if (item.kind === 'polyline' || item.kind === 'text') {
      drawItems.push(item);
    }
  }

  if (!drawItems.length) {
    throw new Error('该 DXF 文件中未找到可显示的二维图元（支持 LINE / LWPOLYLINE / POLYLINE / CIRCLE / ARC / ELLIPSE / SPLINE / TEXT / MTEXT / INSERT）。');
  }

  // Bounding box
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const include = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };
  for (const item of drawItems) {
    if (item.kind === 'polyline') {
      for (const p of item.points) include(p.x, p.y);
    } else if (item.kind === 'text') {
      include(item.x, item.y);
      const lines = item.text.split('\n');
      const approxWidth = Math.max(...lines.map((l) => l.length)) * item.height * 0.62;
      include(item.x + approxWidth, item.y + item.height * Math.max(1, lines.length));
    }
  }
  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    throw new Error('该 DXF 图纸没有有效的坐标范围，无法生成预览。');
  }
  let spanX = maxX - minX;
  let spanY = maxY - minY;
  if (spanX <= 0) spanX = Math.max(1, spanY * 0.01);
  if (spanY <= 0) spanY = Math.max(1, spanX * 0.01);
  const padX = spanX * 0.06;
  const padY = spanY * 0.06;
  minX -= padX;
  maxX += padX;
  minY -= padY;
  maxY += padY;

  const zoomLabel = h('span', { class: 'ap-zoom-label ap-dxf-zoom' }, '100%');
  const info = h('span', { class: 'ap-dxf-info', 'data-dxf-info': '' },
    `${formatCount(parsed.entities.length)} 个图元 · ${Math.round(maxX - minX)} × ${Math.round(maxY - minY)}`
  );
  const zoomOutBtn = h('button', { type: 'button', class: 'ap-icon-btn', title: '缩小 (-)', 'aria-label': '缩小图纸', onclick: () => zoomBy(0.8) }, icon('zoom-out', 17));
  const zoomInBtn = h('button', { type: 'button', class: 'ap-icon-btn', title: '放大 (+)', 'aria-label': '放大图纸', onclick: () => zoomBy(1.25) }, icon('zoom-in', 17));
  const fitBtn = h('button', { type: 'button', class: 'ap-icon-btn', title: '适应窗口 (0)', 'aria-label': '适应窗口', onclick: () => { fit(); draw(); } }, icon('fit', 17));

  const toolbar = h('div', { class: 'ap-toolbar ap-dxf-toolbar' },
    h('div', { class: 'ap-tb-group' }, info, state.truncated ? h('span', { class: 'ap-dxf-warn' }, '图元过多，已截断显示') : null),
    h('div', { class: 'ap-tb-group ap-dxf-actions' },
      h('span', { class: 'ap-tb-hint' }, '滚轮缩放 · 拖拽平移'),
      zoomOutBtn,
      zoomLabel,
      zoomInBtn,
      fitBtn
    )
  );

  const stage = h('div', { class: 'ap-dxf-stage' });
  const canvas = h('canvas', { class: 'ap-dxf-canvas', tabindex: '0', 'aria-label': fileName ? `${fileName} 图纸预览` : 'DXF 图纸预览' });
  stage.appendChild(canvas);
  const root = h('div', { class: 'ap-viewer ap-dxf-viewer' }, toolbar, stage);
  container.appendChild(root);

  let destroyed = false;
  let shown = false;
  let ctx = null;
  let cssW = 1;
  let cssH = 1;
  let dpr = 1;
  let fitScale = 1;
  const view = { scale: 1, tx: 0, ty: 0 };
  let raf = 0;

  function fit() {
    const pad = 38;
    const W = Math.max(80, cssW);
    const H = Math.max(80, cssH);
    const dx = maxX - minX;
    const dy = maxY - minY;
    const scale = Math.min((W - pad * 2) / dx, (H - pad * 2) / dy);
    fitScale = Number.isFinite(scale) && scale > 0 ? scale : 1;
    view.scale = fitScale;
    view.tx = W / 2 - ((minX + maxX) / 2) * view.scale;
    view.ty = H / 2 + ((minY + maxY) / 2) * view.scale;
    updateZoomLabel();
  }

  function updateZoomLabel() {
    const ratio = fitScale > 0 ? view.scale / fitScale : 1;
    zoomLabel.textContent = `${Math.round(ratio * 100)}%`;
  }

  function resizeCanvas() {
    const rect = stage.getBoundingClientRect();
    const W = Math.max(1, Math.round(rect.width));
    const H = Math.max(1, Math.round(rect.height));
    const nextDpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);
    if (W === cssW && H === cssH && nextDpr === dpr && canvas.width === Math.round(W * nextDpr)) return false;
    cssW = W;
    cssH = H;
    dpr = nextDpr;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx = canvas.getContext('2d');
    return true;
  }

  function worldToScreen(x, y) {
    return { x: x * view.scale + view.tx, y: -y * view.scale + view.ty };
  }

  function draw() {
    if (destroyed || !ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0b1220';
    ctx.fillRect(0, 0, cssW, cssH);

    // Subtle engineering grid dots
    ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    const gridStep = 28;
    for (let y = gridStep / 2; y < cssH; y += gridStep) {
      for (let x = gridStep / 2; x < cssW; x += gridStep) {
        ctx.fillRect(x, y, 1, 1);
      }
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const item of drawItems) {
      if (item.kind === 'polyline') {
        ctx.strokeStyle = item.color || DEFAULT_COLOR;
        ctx.fillStyle = item.color || DEFAULT_COLOR;
        ctx.lineWidth = 1.25;
        if (item.points.length === 2 && item.points[0].x === item.points[1].x && item.points[0].y === item.points[1].y) {
          const p = worldToScreen(item.points[0].x, item.points[0].y);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        ctx.beginPath();
        for (let i = 0; i < item.points.length; i += 1) {
          const p = worldToScreen(item.points[i].x, item.points[i].y);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      } else if (item.kind === 'text') {
        const p = worldToScreen(item.x, item.y);
        const fontPx = item.height * view.scale;
        if (fontPx < 2.2) continue;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(-item.rotation);
        ctx.fillStyle = item.color || DEFAULT_COLOR;
        ctx.font = `${Math.min(260, fontPx)}px "Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif`;
        ctx.textBaseline = 'alphabetic';
        const lines = item.text.split('\n');
        const lineHeight = fontPx * 1.35;
        for (let i = 0; i < lines.length; i += 1) {
          ctx.fillText(lines[i], 0, i * lineHeight);
        }
        ctx.restore();
      }
    }
  }

  function scheduleDraw() {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      draw();
    });
  }

  function zoomBy(factor) {
    const cx = cssW / 2;
    const cy = cssH / 2;
    const worldX = (cx - view.tx) / view.scale;
    const worldY = (view.ty - cy) / view.scale;
    const minScale = fitScale * 0.05;
    const maxScale = fitScale * 200;
    const next = Math.max(minScale, Math.min(maxScale, view.scale * factor));
    view.scale = next;
    view.tx = cx - worldX * next;
    view.ty = cy + worldY * next;
    updateZoomLabel();
    scheduleDraw();
  }

  function onWheel(event) {
    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const sx = event.clientX - rect.left;
    const sy = event.clientY - rect.top;
    const worldX = (sx - view.tx) / view.scale;
    const worldY = (view.ty - sy) / view.scale;
    const factor = Math.exp(-event.deltaY * 0.0012);
    const minScale = fitScale * 0.05;
    const maxScale = fitScale * 200;
    const next = Math.max(minScale, Math.min(maxScale, view.scale * factor));
    view.scale = next;
    view.tx = sx - worldX * next;
    view.ty = sy + worldY * next;
    updateZoomLabel();
    scheduleDraw();
  }

  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  function onPointerDown(event) {
    if (event.button !== 0) return;
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.classList.add('is-dragging');
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // ignore
    }
  }
  function onPointerMove(event) {
    if (!dragging) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    view.tx += dx;
    view.ty += dy;
    scheduleDraw();
  }
  function onPointerUp(event) {
    if (!dragging) return;
    dragging = false;
    canvas.classList.remove('is-dragging');
    try {
      canvas.releasePointerCapture(event.pointerId);
    } catch {
      // ignore
    }
  }

  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('dblclick', () => {
    fit();
    draw();
  });

  let resizeObserver = null;
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => {
      if (destroyed || !shown) return;
      resizeCanvas();
      draw();
    });
    resizeObserver.observe(stage);
  }

  function onShow() {
    if (destroyed) return;
    shown = true;
    const sizeChanged = resizeCanvas();
    if (sizeChanged || !fitScale) fit();
    draw();
  }

  return {
    onShow,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
    }
  };
}
