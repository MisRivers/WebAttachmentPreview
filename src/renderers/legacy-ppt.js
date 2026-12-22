// Legacy PowerPoint (.ppt/.pps/.pot) and WPS Presentation (.dps/.dpt) preview.
// Primary path: ppt-codec reconstructs slides/shapes/text/tables/pictures from MS-PPT records.
// Fallback: @mdgate/ppt extracts a structured text outline when a file uses constructs
// the strict layout reader cannot handle (common with real PowerPoint/WPS output).

import { readPptContent } from 'ppt-codec';
import { toMarkdown } from '@mdgate/ppt';
import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { formatCount } from '../core/text.js';

const PT_TO_PX = 96 / 72;
const IMAGE_MIME = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  bmp: 'image/bmp',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  dib: 'image/bmp'
};

function px(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number * PT_TO_PX : 0;
}

function clampNumber(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function slideSizeOf(slides) {
  const first = slides.find((slide) => slide && slide.size && slide.size.widthPt > 0 && slide.size.heightPt > 0);
  return first ? first.size : { widthPt: 960, heightPt: 540 };
}

function colorCss(color) {
  if (!color || typeof color !== 'object') return '';
  const { r, g, b } = color;
  if (![r, g, b].every((value) => Number.isFinite(Number(value)))) return '';
  const rr = clampNumber(Math.round(r), 0, 255);
  const gg = clampNumber(Math.round(g), 0, 255);
  const bb = clampNumber(Math.round(b), 0, 255);
  return `rgb(${rr}, ${gg}, ${bb})`;
}

function buildParagraph(block, options = {}) {
  const p = document.createElement('div');
  p.className = options.inCell ? 'ap-lp ap-lp-cell' : 'ap-lp';
  const alignMap = { left: 'left', center: 'center', right: 'right', justify: 'justify', justifyLow: 'justify', distributed: 'justify' };
  if (block.alignment && alignMap[block.alignment]) p.style.textAlign = alignMap[block.alignment];
  if (Number.isFinite(block.indentLeftPt) && block.indentLeftPt > 0) {
    p.style.paddingLeft = `${px(block.indentLeftPt).toFixed(2)}px`;
  }
  if (Number.isFinite(block.indentFirstLinePt) && Math.abs(block.indentFirstLinePt) > 0.1) {
    p.style.textIndent = `${px(block.indentFirstLinePt).toFixed(2)}px`;
  }
  if (Number.isFinite(block.lineSpacing) && block.lineSpacing > 0) {
    p.style.lineHeight = String(clampNumber(block.lineSpacing, 0.8, 4));
  }
  if (Number.isFinite(block.spacingBeforePt) && block.spacingBeforePt > 0) {
    p.style.marginTop = `${px(block.spacingBeforePt).toFixed(2)}px`;
  }
  if (Number.isFinite(block.spacingAfterPt) && block.spacingAfterPt > 0) {
    p.style.marginBottom = `${px(block.spacingAfterPt).toFixed(2)}px`;
  }
  const runs = Array.isArray(block.runs) ? block.runs : [];
  let produced = false;
  for (const run of runs) {
    const text = String(run?.text ?? '');
    if (!text) continue;
    produced = true;
    const span = document.createElement('span');
    span.className = 'ap-lr';
    span.textContent = text;
    const sizePt = Number(run.sizePt);
    const safeSizePt = clampNumber(Number.isFinite(sizePt) && sizePt > 0 ? sizePt : (options.inCell ? 12 : 18), 4, 400);
    span.style.fontSize = `${(safeSizePt * PT_TO_PX).toFixed(2)}px`;
    const color = colorCss(run.color);
    if (color) span.style.color = color;
    const family = String(run.fontFamily || '').trim().replace(/^["']|["']$/g, '').replace(/["\\]/g, '');
    span.style.fontFamily = `${family ? `"${family}", ` : ''}"Microsoft YaHei", "PingFang SC", "SimSun", "Segoe UI", Arial, sans-serif`;
    if (run.bold) span.style.fontWeight = '700';
    if (run.italic) span.style.fontStyle = 'italic';
    const deco = [];
    if (run.underline) deco.push('underline');
    if (run.strike) deco.push('line-through');
    if (deco.length) span.style.textDecoration = deco.join(' ');
    if (run.superscript) span.style.verticalAlign = 'super';
    else if (run.subscript) span.style.verticalAlign = 'sub';
    p.appendChild(span);
  }
  if (!produced) {
    // Preserve empty paragraph spacing.
    p.appendChild(document.createTextNode('\u00a0'));
    p.style.minHeight = '0.8em';
  }
  return p;
}

function buildTable(block) {
  const rows = Array.isArray(block.rows) ? block.rows : [];
  if (!rows.length) return null;
  const table = document.createElement('table');
  table.className = 'ap-legacy-table';
  const columns = Array.isArray(block.columns) ? block.columns : [];
  if (columns.length) {
    const colgroup = document.createElement('colgroup');
    const total = columns.reduce((sum, item) => sum + (Number(item?.widthPt) || 1), 0) || 1;
    for (const item of columns) {
      const col = document.createElement('col');
      col.style.width = `${(((Number(item?.widthPt) || 1) / total) * 100).toFixed(3)}%`;
      colgroup.appendChild(col);
    }
    table.appendChild(colgroup);
  }
  const tbody = document.createElement('tbody');
  const maxRows = 200;
  rows.slice(0, maxRows).forEach((row) => {
    const tr = document.createElement('tr');
    const cells = Array.isArray(row?.cells) ? row.cells : [];
    cells.forEach((cell) => {
      const td = document.createElement('td');
      if (Number(cell?.colSpan) > 1) td.colSpan = Math.min(50, Math.round(cell.colSpan));
      if (Number(cell?.rowSpan) > 1) td.rowSpan = Math.min(50, Math.round(cell.rowSpan));
      const cellBlocks = Array.isArray(cell?.blocks) ? cell.blocks : [];
      let produced = false;
      for (const child of cellBlocks) {
        if (child?.kind === 'paragraph') {
          td.appendChild(buildParagraph(child, { inCell: true }));
          produced = true;
        }
      }
      if (!produced) td.textContent = '';
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  return table;
}

function buildBlocks(container, blocks, options = {}) {
  let produced = false;
  for (const block of Array.isArray(blocks) ? blocks : []) {
    if (!block || typeof block !== 'object') continue;
    if (block.kind === 'paragraph') {
      container.appendChild(buildParagraph(block, options));
      produced = true;
    } else if (block.kind === 'image') {
      const mime = IMAGE_MIME[String(block.format || '').toLowerCase()];
      if (mime && typeof block.base64 === 'string' && block.base64.length) {
        const img = document.createElement('img');
        img.className = 'ap-legacy-ppt-img';
        img.alt = '';
        img.draggable = false;
        img.src = `data:${mime};base64,${block.base64}`;
        container.appendChild(img);
        produced = true;
      }
    } else if (block.kind === 'table') {
      const table = buildTable(block);
      if (table) {
        table.style.position = 'absolute';
        table.style.inset = '0';
        table.style.width = '100%';
        table.style.height = '100%';
        container.appendChild(table);
        produced = true;
      }
    } else if (block.kind === 'embeddedObject') {
      const ph = document.createElement('div');
      ph.className = 'ap-ppt-chart-ph';
      ph.textContent = '嵌入对象暂不支持在线渲染，下载后可查看';
      container.appendChild(ph);
      produced = true;
    }
  }
  return produced;
}

function buildSlideElement(slide, baseW, baseH) {
  const slideEl = document.createElement('div');
  slideEl.className = 'ap-slide ap-legacy-slide';
  slideEl.style.width = `${baseW}px`;
  slideEl.style.height = `${baseH}px`;
  slideEl.style.backgroundColor = '#ffffff';
  slideEl.style.fontFamily = '"Microsoft YaHei", "PingFang SC", "SimSun", "Segoe UI", Arial, sans-serif';
  const size = slide?.size && slide.size.widthPt > 0 ? slide.size : { widthPt: baseW / PT_TO_PX, heightPt: baseH / PT_TO_PX };
  const scaleX = baseW / (size.widthPt * PT_TO_PX);
  const scaleY = baseH / (size.heightPt * PT_TO_PX);
  const shapes = Array.isArray(slide?.shapes) ? slide.shapes : [];
  for (const shape of shapes) {
    const frame = shape?.frame;
    if (!frame) continue;
    const box = document.createElement('div');
    box.className = 'ap-shape ap-legacy-shape';
    box.style.left = `${(px(frame.xPt) * scaleX).toFixed(2)}px`;
    box.style.top = `${(px(frame.yPt) * scaleY).toFixed(2)}px`;
    box.style.width = `${Math.max(0, px(frame.widthPt) * scaleX).toFixed(2)}px`;
    box.style.height = `${Math.max(0, px(frame.heightPt) * scaleY).toFixed(2)}px`;
    const rotation = Number(shape.rotationDeg);
    if (Number.isFinite(rotation) && Math.abs(rotation) > 0.05) {
      box.style.transform = `rotate(${rotation.toFixed(2)}deg)`;
    }
    const insetL = px(shape.insetLeftPt);
    const insetT = px(shape.insetTopPt);
    const insetR = px(shape.insetRightPt);
    const insetB = px(shape.insetBottomPt);
    box.style.padding = `${insetT.toFixed(2)}px ${insetR.toFixed(2)}px ${insetB.toFixed(2)}px ${insetL.toFixed(2)}px`;
    const content = document.createElement('div');
    content.className = 'ap-legacy-shape-content';
    const produced = buildBlocks(content, shape.blocks);
    if (!produced) continue;
    box.appendChild(content);
    slideEl.appendChild(box);
  }
  return slideEl;
}

function hasVisibleContent(slides) {
  let textLength = 0;
  let images = 0;
  const visitBlocks = (blocks) => {
    for (const block of Array.isArray(blocks) ? blocks : []) {
      if (!block) continue;
      if (block.kind === 'paragraph') {
        for (const run of Array.isArray(block.runs) ? block.runs : []) textLength += String(run?.text || '').trim().length;
      } else if (block.kind === 'image') images += 1;
      else if (block.kind === 'table') {
        for (const row of Array.isArray(block.rows) ? block.rows : []) {
          for (const cell of Array.isArray(row?.cells) ? row.cells : []) visitBlocks(cell?.blocks);
        }
      }
    }
  };
  for (const slide of slides) {
    for (const shape of Array.isArray(slide?.shapes) ? slide.shapes : []) visitBlocks(shape?.blocks);
  }
  return textLength > 0 || images > 0;
}

// ---------------------------------------------------------------------------
// Structured slide viewer (ppt-codec)

function renderStructuredDeck(slides, container) {
  const size = slideSizeOf(slides);
  const baseW = Math.max(120, size.widthPt * PT_TO_PX);
  const baseH = Math.max(90, size.heightPt * PT_TO_PX);
  const totalSlides = slides.length;
  const slideElements = slides.map((slide) => buildSlideElement(slide, baseW, baseH));

  const prevBtn = h('button', {
    type: 'button', class: 'ap-ppt-nav ap-prev', title: '上一页 (←)', 'aria-label': '上一张幻灯片',
    onclick: () => {
      if (activeIndex > 0) activate(activeIndex - 1);
    }
  }, icon('chevron-left', 20));
  const nextBtn = h('button', {
    type: 'button', class: 'ap-ppt-nav ap-next', title: '下一页 (→)', 'aria-label': '下一张幻灯片',
    onclick: () => {
      if (activeIndex < totalSlides - 1) activate(activeIndex + 1);
    }
  }, icon('chevron-right', 20));
  const canvas = h('div', { class: 'ap-ppt-canvas' });
  const counterEl = h('div', { class: 'ap-ppt-counter' }, `1 / ${totalSlides}`);
  const stage = h('div', { class: 'ap-pptx-stage' }, canvas, h('div', { class: 'ap-ppt-arrows' }, prevBtn, nextBtn), counterEl);
  const film = h('div', { class: 'ap-pptx-film', role: 'tablist', 'aria-label': '幻灯片缩略图' });
  const root = h('div', { class: 'ap-viewer ap-pptx ap-legacy-ppt' }, stage, film);

  const getThumbMetrics = () => {
    const compact = window.innerWidth <= 760;
    const innerH = compact ? 52 : 70;
    const aspect = baseW / baseH;
    return { innerW: Math.max(48, Math.min(168, Math.round(innerH * aspect))), innerH };
  };

  const thumbButtons = [];
  for (let i = 0; i < totalSlides; i += 1) {
    const metrics = getThumbMetrics();
    const wrap = h('span', { class: 'ap-thumb-wrap' });
    wrap.style.width = `${metrics.innerW}px`;
    wrap.style.height = `${metrics.innerH}px`;
    const clone = slideElements[i].cloneNode(true);
    clone.style.position = 'absolute';
    clone.style.left = '0';
    clone.style.top = '0';
    clone.style.transformOrigin = 'top left';
    clone.style.transform = `scale(${(metrics.innerH / baseH).toFixed(6)})`;
    wrap.appendChild(clone);
    const button = h('button', {
      type: 'button', class: 'ap-thumb', role: 'tab', 'aria-label': `第 ${i + 1} 张幻灯片`, title: `第 ${i + 1} 张幻灯片`,
      onclick: () => activate(i)
    }, wrap, h('span', { class: 'ap-thumb-num' }, String(i + 1)));
    button.style.width = `${metrics.innerW + 4}px`;
    button.style.height = `${metrics.innerH + 4}px`;
    thumbButtons.push(button);
    film.appendChild(button);
  }

  let activeIndex = 0;
  let currentSlideEl = null;
  let destroyed = false;
  let resizeObserver = null;
  let stageScale = 1;

  const fitSlide = () => {
    if (destroyed) return;
    const styles = getComputedStyle(stage);
    const padX = (parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0);
    const padY = (parseFloat(styles.paddingTop) || 0) + (parseFloat(styles.paddingBottom) || 0);
    const availW = Math.max(20, stage.clientWidth - padX);
    const availH = Math.max(20, stage.clientHeight - padY);
    stageScale = Math.max(0.04, Math.min(availW / baseW, availH / baseH));
    canvas.style.width = `${(baseW * stageScale).toFixed(2)}px`;
    canvas.style.height = `${(baseH * stageScale).toFixed(2)}px`;
    if (currentSlideEl) currentSlideEl.style.transform = `scale(${stageScale.toFixed(6)})`;
  };

  const updateChrome = () => {
    counterEl.textContent = `${activeIndex + 1} / ${formatCount(totalSlides)}`;
    prevBtn.disabled = activeIndex <= 0;
    nextBtn.disabled = activeIndex >= totalSlides - 1;
    thumbButtons.forEach((button, index) => {
      const active = index === activeIndex;
      button.classList.toggle('ap-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    const activeButton = thumbButtons[activeIndex];
    if (activeButton?.scrollIntoView) {
      try {
        activeButton.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      } catch {
        // ignore
      }
    }
  };

  function activate(index) {
    if (destroyed) return;
    const target = Math.max(0, Math.min(totalSlides - 1, Math.round(index)));
    activeIndex = target;
    if (currentSlideEl && currentSlideEl.parentNode === canvas) canvas.removeChild(currentSlideEl);
    currentSlideEl = slideElements[target];
    currentSlideEl.style.transform = `scale(${stageScale.toFixed(6)})`;
    canvas.appendChild(currentSlideEl);
    fitSlide();
    updateChrome();
  }

  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => fitSlide());
    resizeObserver.observe(stage);
  }

  container.appendChild(root);
  activate(0);

  return {
    onShow() {
      fitSlide();
    },
    handleKeyDown(event) {
      if (destroyed || event.ctrlKey || event.metaKey || event.altKey) return false;
      const key = event.key;
      if (key === 'ArrowLeft' || key === 'PageUp') {
        if (activeIndex > 0) activate(activeIndex - 1);
        return true;
      }
      if (key === 'ArrowRight' || key === 'PageDown') {
        if (activeIndex < totalSlides - 1) activate(activeIndex + 1);
        return true;
      }
      if (key === 'Home') {
        activate(0);
        return true;
      }
      if (key === 'End') {
        activate(totalSlides - 1);
        return true;
      }
      return false;
    },
    destroy() {
      destroyed = true;
      resizeObserver?.disconnect();
    }
  };
}

// ---------------------------------------------------------------------------
// Text-outline fallback (converted from @mdgate/ppt markdown output)

function appendInline(parent, text) {
  const source = String(text || '');
  let pos = 0;
  const pushText = (value, tag, attrs = {}) => {
    if (!value) return;
    let target = parent;
    if (tag) {
      target = document.createElement(tag);
      Object.assign(target.style, attrs);
      parent.appendChild(target);
    }
    target.appendChild(document.createTextNode(value));
  };
  const pattern = /\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
  let match;
  while ((match = pattern.exec(source))) {
    if (match.index > pos) pushText(source.slice(pos, match.index));
    if (match[1] !== undefined) pushText(match[1], 'strong');
    else if (match[2] !== undefined) pushText(match[2], 'code');
    else if (match[3] !== undefined) {
      const link = document.createElement('a');
      link.textContent = match[3];
      link.href = match[4];
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      parent.appendChild(link);
    }
    pos = pattern.lastIndex;
  }
  if (pos < source.length) pushText(source.slice(pos));
}

function renderMarkdownOutline(markdown) {
  const article = h('article', { class: 'ap-paper ap-docx ap-legacy-outline' });
  const lines = String(markdown).replace(/\r\n?/g, '\n').split('\n');
  let listEl = null;
  let quoteEl = null;
  let paragraphText = null;

  const closeList = () => {
    listEl = null;
  };
  const closeQuote = () => {
    quoteEl = null;
  };
  const flushParagraph = () => {
    if (paragraphText === null) return;
    const p = document.createElement('p');
    appendInline(p, paragraphText);
    article.appendChild(p);
    paragraphText = null;
  };
  const closeBlocks = () => {
    flushParagraph();
    closeList();
    closeQuote();
  };

  for (const rawLine of lines) {
    const line = rawLine.replace(/\s+$/, '');
    const trimmed = line.trim();
    if (!trimmed) {
      flushParagraph();
      closeQuote();
      continue;
    }
    if (/^-{3,}$/.test(trimmed) || /^\*{3,}$/.test(trimmed)) {
      closeBlocks();
      article.appendChild(document.createElement('hr'));
      continue;
    }
    const heading = /^(#{1,6})\s+(.*)$/.exec(trimmed);
    if (heading) {
      closeBlocks();
      const level = Math.min(3, Math.max(2, heading[1].length));
      const el = document.createElement(`h${level}`);
      appendInline(el, heading[2].trim());
      article.appendChild(el);
      continue;
    }
    const bullet = /^[-*+]\s+(.*)$/.exec(trimmed);
    if (bullet) {
      flushParagraph();
      closeQuote();
      if (!listEl || listEl.tagName !== 'UL') {
        listEl = document.createElement('ul');
        article.appendChild(listEl);
      }
      const li = document.createElement('li');
      appendInline(li, bullet[1]);
      listEl.appendChild(li);
      continue;
    }
    const ordered = /^(\d+)[.)]\s+(.*)$/.exec(trimmed);
    if (ordered) {
      flushParagraph();
      closeQuote();
      if (!listEl || listEl.tagName !== 'OL') {
        listEl = document.createElement('ol');
        article.appendChild(listEl);
      }
      const li = document.createElement('li');
      appendInline(li, ordered[2]);
      listEl.appendChild(li);
      continue;
    }
    const quote = /^>\s?(.*)$/.exec(trimmed);
    if (quote) {
      flushParagraph();
      closeList();
      if (!quoteEl) {
        quoteEl = document.createElement('blockquote');
        article.appendChild(quoteEl);
        const p = document.createElement('p');
        quoteEl.appendChild(p);
      }
      const p = quoteEl.lastElementChild || quoteEl;
      appendInline(p, quote[1]);
      p.appendChild(document.createElement('br'));
      continue;
    }
    closeList();
    closeQuote();
    if (paragraphText !== null) paragraphText += ` ${trimmed}`;
    else paragraphText = trimmed;
  }
  closeBlocks();
  // Remove a trailing <br> inside blockquotes left by the line loop.
  for (const quoteBlock of article.querySelectorAll('blockquote p')) {
    if (quoteBlock.lastChild && quoteBlock.lastChild.nodeName === 'BR') quoteBlock.removeChild(quoteBlock.lastChild);
  }
  return article;
}

function renderOutlineFallback(markdown, container) {
  const root = h('div', { class: 'ap-viewer ap-docx-viewer ap-legacy-ppt-outline' });
  root.appendChild(h(
    'div',
    { class: 'ap-viewer-notice' },
    '旧版二进制演示文稿已按“文字大纲”方式预览；图片、图表与精确版式请下载后用 PowerPoint / WPS 查看。'
  ));
  const scroll = h('div', { class: 'ap-docx-scroll' }, renderMarkdownOutline(markdown));
  root.appendChild(scroll);
  container.appendChild(root);
  return { destroy() {}, onShow() {}, handleKeyDown() { return false; } };
}

// ---------------------------------------------------------------------------

export async function renderLegacyPptViewer({ bytes, format, container }) {
  const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  let structured = null;
  try {
    const doc = readPptContent(new Uint8Array(copy.slice(0)));
    if (doc && Array.isArray(doc.slides) && doc.slides.length && hasVisibleContent(doc.slides)) {
      structured = doc;
    }
  } catch {
    structured = null;
  }
  if (structured) {
    try {
      return renderStructuredDeck(structured.slides, container);
    } catch (error) {
      console.warn('[AttachmentPreview] Legacy PPT layout rendering failed, falling back to outline:', error);
    }
  }

  // Fallback: outline extraction, more tolerant of real-world PowerPoint / WPS binary output.
  let markdown = '';
  try {
    markdown = await toMarkdown(new Uint8Array(copy.slice(0)));
  } catch (error) {
    throw new Error(`无法解析该${format.label || '旧版演示文稿'}，文件可能已损坏、已加密或格式不受支持。`, { cause: error });
  }
  if (!markdown || !markdown.trim()) {
    throw new Error(`无法解析该${format.label || '旧版演示文稿'}，文件可能已损坏、已加密或格式不受支持。`);
  }
  return renderOutlineFallback(markdown, container);
}
