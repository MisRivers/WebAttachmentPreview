// EPS / PostScript preview rendered on a local canvas using the built-in subset interpreter.
// Shows a white page fitted from %%BoundingBox with zoom, pan and fit controls.

import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { formatCount } from '../core/text.js';
import { parseEps } from '../core/eps.js';

function fontFamily(name) {
  const lower = String(name || '').toLowerCase();
  if (lower.includes('courier') || lower.includes('mono')) return 'ui-monospace, Consolas, "Courier New", monospace';
  if (lower.includes('times') || lower.includes('serif')) return 'Georgia, "Times New Roman", "SimSun", serif';
  if (lower.includes('symbol')) return '"Segoe UI Symbol", "Microsoft YaHei", sans-serif';
  return '"Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif';
}

export async function renderEpsViewer({ bytes, container, fileName }) {
  const parsed = parseEps(bytes);
  const { bbox } = parsed;
  const bboxW = Math.max(0.001, bbox.x2 - bbox.x1);
  const bboxH = Math.max(0.001, bbox.y2 - bbox.y1);
  const primitives = parsed.primitives;

  const zoomLabel = h('span', { class: 'ap-zoom-label ap-eps-zoom' }, '100%');
  const info = h('span', { class: 'ap-eps-info', 'data-eps-info': '' },
    `EPS · ${formatCount(primitives.length)} 个图元 · ${Math.round(bboxW)} × ${Math.round(bboxH)}`
  );
  const zoomOutBtn = h('button', { type: 'button', class: 'ap-icon-btn', title: '缩小 (-)', 'aria-label': '缩小 EPS', onclick: () => zoomBy(0.8) }, icon('zoom-out', 17));
  const zoomInBtn = h('button', { type: 'button', class: 'ap-icon-btn', title: '放大 (+)', 'aria-label': '放大 EPS', onclick: () => zoomBy(1.25) }, icon('zoom-in', 17));
  const fitBtn = h('button', { type: 'button', class: 'ap-icon-btn', title: '适应窗口 (0)', 'aria-label': '适应窗口', onclick: () => { fit(); scheduleDraw(); } }, icon('fit', 17));

  const toolbar = h('div', { class: 'ap-toolbar ap-eps-toolbar' },
    h('div', { class: 'ap-tb-group' }, info),
    h('div', { class: 'ap-tb-group ap-eps-actions' },
      h('span', { class: 'ap-tb-hint' }, '滚轮缩放 · 拖拽平移'),
      zoomOutBtn,
      zoomLabel,
      zoomInBtn,
      fitBtn
    )
  );

  const root = h('div', { class: 'ap-viewer ap-eps-viewer' });
  if (parsed.warnings.length) {
    root.appendChild(h('div', { class: 'ap-viewer-notice' },
      `已通过内置 PostScript 子集渲染 EPS；部分高级指令未完全还原（${parsed.warnings.slice(0, 8).join('、')}${parsed.warnings.length > 8 ? ' 等' : ''}）。复杂透明度、渐变或自定义字体请下载后使用 Illustrator / Ghostscript 打开。`
    ));
  }
  const stage = h('div', { class: 'ap-eps-stage' });
  const canvas = h('canvas', { class: 'ap-eps-canvas', tabindex: '0', 'aria-label': fileName ? `${fileName} EPS 预览` : 'EPS 预览' });
  stage.appendChild(canvas);
  root.appendChild(toolbar);
  root.appendChild(stage);
  container.appendChild(root);

  let destroyed = false;
  let shown = false;
  let ctx = null;
  let cssW = 1;
  let cssH = 1;
  let dpr = 1;
  let fitScale = 1;
  let raf = 0;
  const view = { scale: 1, tx: 0, ty: 0 };

  function updateZoomLabel() {
    const ratio = fitScale > 0 ? view.scale / fitScale : 1;
    zoomLabel.textContent = `${Math.round(ratio * 100)}%`;
  }

  function fit() {
    const pad = 28;
    const W = Math.max(80, cssW);
    const H = Math.max(80, cssH);
    const scale = Math.min((W - pad * 2) / bboxW, (H - pad * 2) / bboxH);
    fitScale = Number.isFinite(scale) && scale > 0 ? scale : 1;
    view.scale = fitScale;
    const midX = (bbox.x1 + bbox.x2) / 2;
    const midY = (bbox.y1 + bbox.y2) / 2;
    view.tx = W / 2 - midX * view.scale;
    view.ty = H / 2 + midY * view.scale;
    updateZoomLabel();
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
    ctx.fillStyle = '#e8edf4';
    ctx.fillRect(0, 0, cssW, cssH);

    const topLeft = worldToScreen(bbox.x1, bbox.y2);
    const bottomRight = worldToScreen(bbox.x2, bbox.y1);
    const pageX = topLeft.x;
    const pageY = topLeft.y;
    const pageW = Math.max(1, bottomRight.x - topLeft.x);
    const pageH = Math.max(1, bottomRight.y - topLeft.y);

    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(pageX, pageY, pageW, pageH);
    ctx.restore();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.strokeRect(pageX + 0.5, pageY + 0.5, Math.max(0, pageW - 1), Math.max(0, pageH - 1));

    ctx.save();
    ctx.beginPath();
    ctx.rect(pageX, pageY, pageW, pageH);
    ctx.clip();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const lineCaps = ['butt', 'round', 'square'];
    const lineJoins = ['miter', 'round', 'bevel'];

    for (const item of primitives) {
      if (item.kind === 'stroke') {
        ctx.strokeStyle = item.color || '#000000';
        ctx.lineWidth = Math.max(0.4, item.lineWidth * view.scale);
        ctx.lineCap = lineCaps[item.lineCap] || 'butt';
        ctx.lineJoin = lineJoins[item.lineJoin] || 'miter';
        ctx.setLineDash((item.dash || []).map((value) => value * view.scale));
        ctx.beginPath();
        for (let i = 0; i < item.points.length; i += 1) {
          const p = worldToScreen(item.points[i].x, item.points[i].y);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        if (item.closed) ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (item.kind === 'fill') {
        ctx.fillStyle = item.color || '#000000';
        ctx.beginPath();
        for (const polygon of item.polygons || []) {
          for (let i = 0; i < polygon.length; i += 1) {
            const p = worldToScreen(polygon[i].x, polygon[i].y);
            if (i === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.closePath();
        }
        ctx.fill(item.rule === 'evenodd' ? 'evenodd' : 'nonzero');
      } else if (item.kind === 'text') {
        const fontPx = item.size * view.scale;
        if (fontPx < 2) continue;
        const p = worldToScreen(item.x, item.y);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(-item.rotation);
        ctx.fillStyle = item.color || '#000000';
        ctx.font = `${Math.min(320, fontPx)}px ${fontFamily(item.font)}`;
        ctx.textBaseline = 'alphabetic';
        const lines = String(item.text || '').split('\n');
        const lineHeight = fontPx * 1.25;
        for (let i = 0; i < lines.length; i += 1) {
          ctx.fillText(lines[i], 0, -i * lineHeight);
        }
        ctx.restore();
      }
    }

    ctx.restore(); // clip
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
    const maxScale = fitScale * 80;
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
    const maxScale = fitScale * 80;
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
    view.tx += event.clientX - lastX;
    view.ty += event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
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

  return {
    onShow() {
      if (destroyed) return;
      shown = true;
      resizeCanvas();
      fit();
      draw();
    },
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
