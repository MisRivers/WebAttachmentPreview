// Legacy Word (.doc/.dot) and WPS Writer (.wps/.wpt) binary document preview.
// Uses the vendored pure-JS doc-preview parser (MIT, see src/vendor/doc-preview/LICENSE.txt):
// OLE2/CFB + MS-DOC FIB/piece table + character/paragraph formatting recovery.

import { parseDocFileFromBuffer } from '../vendor/doc-preview/docParser';
import { h } from '../ui/dom.js';

const PT_TO_PX = 96 / 72;
const SAFE_COLOR_RE = /^(?:#[0-9a-f]{3,8}|rgba?\(\s*[\d.,%\s]+\)|transparent)$/i;
const SAFE_LIST_STYLE_RE = /^[a-z-]+$/;
const MAX_TABLE_COLUMNS = 16;

function safeColor(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  return SAFE_COLOR_RE.test(trimmed) ? trimmed : '';
}

function sanitizeFontName(name) {
  const clean = String(name || '').trim().replace(/^["']|["']$/g, '');
  if (!clean || clean.length > 32) return '';
  if (/^Font\d+$/i.test(clean)) return '';
  // Reject control characters and garbled rare CJK/private-use codepoints from broken font tables.
  if (/[\u0000-\u001f\u007f\ue000-\uf8ff]/.test(clean)) return '';
  if (!/^[\w\u4e00-\u9fff ·_.()（）+\-]+$/.test(clean)) return '';
  return clean;
}

function cssFontStack(name) {
  const clean = sanitizeFontName(name);
  const families = [];
  if (clean) families.push(`"${clean}"`);
  families.push(
    '"FangSong"',
    '"仿宋"',
    '"FangSong_GB2312"',
    '"仿宋_GB2312"',
    '"STFangsong"',
    '"SimSun"',
    '"宋体"',
    '"Microsoft YaHei"',
    '"PingFang SC"',
    '"Segoe UI"',
    'Arial',
    'sans-serif'
  );
  return families.join(', ');
}

function cleanText(text) {
  return String(text || '')
    .replace(/\u0007/g, '  ｜  ')
    .replace(/[\u0000-\u0006\u0008\u000e-\u001f]/g, '')
    .replace(/\u000b/g, '\n');
}

function cleanCellText(text) {
  return String(text || '')
    .replace(/[\u0000-\u0006\u0008\u000e-\u001f]/g, '')
    .replace(/\u000b/g, '\n');
}

function applyRunStyle(span, text, cf) {
  span.textContent = text;
  if (!cf) return;
  const size = Number(cf.fontSize);
  if (Number.isFinite(size) && size > 0) {
    span.style.fontSize = `${Math.max(8, Math.min(128, size * PT_TO_PX)).toFixed(2)}px`;
  }
  if (cf.fontName) span.style.fontFamily = cssFontStack(cf.fontName);
  if (cf.bold) span.style.fontWeight = '700';
  if (cf.italic) span.style.fontStyle = 'italic';
  const decorations = [];
  if (cf.underline) decorations.push('underline');
  if (cf.strikethrough) decorations.push('line-through');
  if (decorations.length) span.style.textDecoration = decorations.join(' ');
  const color = safeColor(cf.color);
  if (color) span.style.color = color;
  const highlight = safeColor(cf.highlight);
  if (highlight) {
    span.style.backgroundColor = highlight === 'transparent' ? '' : highlight;
    span.style.padding = '0 1px';
  }
  if (cf.superscript) span.style.verticalAlign = 'super';
  else if (cf.subscript) span.style.verticalAlign = 'sub';
}

function renderRuns(container, text, cf) {
  const styles = Array.isArray(cf?.styles) ? cf.styles.filter((item) => item && item.style) : [];
  if (!styles.length) {
    applyRunStyle(container, text, cf);
    return;
  }
  const ranges = styles
    .map((item) => ({
      start: Math.max(0, Math.min(text.length, Number(item.start) || 0)),
      end: Math.max(0, Math.min(text.length, Number(item.end) || 0)),
      style: item.style
    }))
    .filter((item) => item.end > item.start)
    .sort((a, b) => a.start - b.start);
  if (!ranges.length) {
    applyRunStyle(container, text, cf);
    return;
  }
  const emit = (textPart, style) => {
    if (!textPart) return;
    const span = document.createElement('span');
    applyRunStyle(span, textPart, { ...cf, ...style });
    container.appendChild(span);
  };
  let pos = 0;
  for (const range of ranges) {
    if (range.start > pos) emit(text.slice(pos, range.start), {});
    const start = Math.max(pos, range.start);
    if (range.end > start) emit(text.slice(start, range.end), range.style);
    pos = Math.max(pos, range.end);
  }
  if (pos < text.length) emit(text.slice(pos), {});
}

function applyLineSpacing(el, pf) {
  const lineSpacing = Number(pf?.lineSpacing);
  if (!Number.isFinite(lineSpacing) || lineSpacing <= 0) return;
  const unit = pf.lineSpacingUnit || (lineSpacing > 4 ? 'pt' : 'multiple');
  if (unit === 'pt') {
    // Exact / "at least" spacing in points (e.g. 28pt for Chinese official documents).
    const px = Math.max(10, Math.min(160, lineSpacing * PT_TO_PX));
    el.style.lineHeight = `${px.toFixed(1)}px`;
  } else {
    el.style.lineHeight = String(Math.max(0.85, Math.min(3.2, lineSpacing)));
  }
}

function styleForParagraph(el, pf, isHeading, options = {}) {
  if (!pf) return;
  const inTable = !!options.inTable;
  const alignMap = { left: 'left', center: 'center', right: 'right', justify: 'justify' };
  if (pf.alignment && alignMap[pf.alignment]) el.style.textAlign = alignMap[pf.alignment];
  if (!inTable) {
    const spacingBefore = Number(pf.spaceBefore);
    const spacingAfter = Number(pf.spaceAfter);
    if (Number.isFinite(spacingBefore) && spacingBefore >= 0) {
      el.style.marginTop = `${Math.min(48, spacingBefore * PT_TO_PX).toFixed(1)}px`;
    }
    if (Number.isFinite(spacingAfter) && spacingAfter >= 0) {
      el.style.marginBottom = `${Math.min(48, spacingAfter * PT_TO_PX).toFixed(1)}px`;
    }
  }
  applyLineSpacing(el, pf);
  if (!isHeading && !inTable) {
    const indent = Number(pf.indent);
    if (Number.isFinite(indent) && indent > 0) {
      el.style.paddingLeft = `${Math.min(180, indent * PT_TO_PX).toFixed(1)}px`;
    }
    const firstLineIndent = Number(pf.firstLineIndent);
    if (Number.isFinite(firstLineIndent) && Math.abs(firstLineIndent) > 0.2) {
      el.style.textIndent = `${Math.max(-60, Math.min(120, firstLineIndent * PT_TO_PX)).toFixed(1)}px`;
    }
  }
  const bg = safeColor(pf.backgroundColor);
  if (bg && !inTable) el.style.backgroundColor = bg;
}

function dataUriToBlob(uri) {
  const comma = uri.indexOf(',');
  if (comma === -1) throw new Error('invalid data uri');
  const meta = uri.slice(5, comma);
  const mime = (meta.split(';')[0] || 'image/png').trim();
  const payload = uri.slice(comma + 1);
  if (/;base64/i.test(meta)) {
    const binary = atob(payload.replace(/\s+/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }
  return new Blob([decodeURIComponent(payload)], { type: mime });
}

function looksLikeListMarker(text) {
  return /^\s*(?:\d+\s*[.、)）]|[一二三四五六七八九十]+\s*[、.）)]|[•·▪◦●○■□◆◇\-–—*]\s*)/.test(text);
}

function rawTextOf(paragraph) {
  return String(paragraph?.text || '');
}

function isTableParagraph(paragraph) {
  if (!paragraph) return false;
  if (paragraph.paraFormat?.table?.inTable) return true;
  return rawTextOf(paragraph).includes('\u0007');
}

function splitRowCells(paragraph) {
  const parts = rawTextOf(paragraph).split('\u0007').map((part) => cleanCellText(part));
  // A trailing 0x07 is the end-of-row mark; drop trailing empty cells.
  while (parts.length > 1 && parts[parts.length - 1] === '') parts.pop();
  if (!parts.length) parts.push('');
  return parts;
}

function appendCellContent(td, rawText, cf, pf) {
  const text = cleanCellText(rawText);
  if (!text.trim()) {
    td.textContent = '\u00a0';
    return;
  }
  const lines = text.split('\n');
  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) td.appendChild(document.createElement('br'));
    const holder = document.createElement('span');
    renderRuns(holder, line, cf);
    td.appendChild(holder);
  });
  const firstLineIndent = Number(pf?.firstLineIndent);
  if (Number.isFinite(firstLineIndent) && firstLineIndent > 0.2) {
    td.style.textIndent = `${Math.min(48, firstLineIndent * PT_TO_PX).toFixed(1)}px`;
  }
}

function buildTableFromRows(rows) {
  const prepared = rows.map((paragraph) => {
    const pf = paragraph.paraFormat || {};
    const cells = splitRowCells(paragraph);
    const expected = Array.isArray(pf.table?.cells) ? pf.table.cells.length : 0;
    return { paragraph, pf, cf: paragraph.charFormat || {}, cells, expected };
  });
  const columnCount = Math.max(
    2,
    ...prepared.map((row) => Math.max(row.expected, row.cells.length))
  );
  const cappedColumns = Math.min(MAX_TABLE_COLUMNS, columnCount);

  // Estimate column widths from the longest text in each column so wide content columns
  // get the space they need and short index columns stay compact.
  const maxLens = new Array(cappedColumns).fill(2);
  for (const row of prepared) {
    for (let col = 0; col < cappedColumns; col += 1) {
      const len = [...(row.cells[col] || '')].length;
      if (len > maxLens[col]) maxLens[col] = len;
    }
  }
  const weights = maxLens.map((len) => Math.max(3, Math.min(42, len)));
  const weightSum = weights.reduce((sum, value) => sum + value, 0);

  const table = h('table', { class: 'ap-legacy-doc-table' });
  const colgroup = document.createElement('colgroup');
  for (let col = 0; col < cappedColumns; col += 1) {
    const colEl = document.createElement('col');
    colEl.style.width = `${((weights[col] / weightSum) * 100).toFixed(2)}%`;
    colgroup.appendChild(colEl);
  }
  table.appendChild(colgroup);
  const tbody = document.createElement('tbody');
  for (const row of prepared) {
    const tr = document.createElement('tr');
    for (let col = 0; col < cappedColumns; col += 1) {
      const td = document.createElement('td');
      styleForParagraph(td, row.pf, false, { inTable: true });
      appendCellContent(td, row.cells[col] || '', row.cf, row.pf);
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  return table;
}

function renderParagraphElement(paragraph) {
  const rawText = rawTextOf(paragraph);
  const text = cleanText(rawText);
  const cf = paragraph.charFormat || {};
  const pf = paragraph.paraFormat || {};
  const headingLevel = Number(pf.headingLevel) || 0;
  const isHeading = headingLevel >= 1 && headingLevel <= 6;
  let tag = 'p';
  if (isHeading) {
    tag = headingLevel <= 1 ? 'h1' : headingLevel === 2 ? 'h2' : 'h3';
  }
  const el = document.createElement(tag);
  styleForParagraph(el, pf, isHeading);

  if (!isHeading && pf.listType) {
    const listStyle = String(pf.listStyle || '').toLowerCase();
    // Numbering already present in the paragraph text is preserved; only items without a
    // leading marker receive a bullet glyph.
    if (listStyle && SAFE_LIST_STYLE_RE.test(listStyle) && listStyle !== 'none' && !looksLikeListMarker(text)) {
      const marker = document.createElement('span');
      marker.className = 'ap-legacy-bullet';
      marker.textContent = '•';
      el.appendChild(marker);
    }
  }

  const lines = text.split('\n');
  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) el.appendChild(document.createElement('br'));
    const holder = document.createElement('span');
    renderRuns(holder, line, cf);
    el.appendChild(holder);
  });
  return el;
}

function renderEmptyParagraph(paragraph) {
  const el = h('p', { class: 'ap-legacy-gap', 'aria-hidden': 'true' }, '\u00a0');
  styleForParagraph(el, paragraph?.paraFormat || {}, false);
  return el;
}

export async function renderLegacyDocViewer({ bytes, format, container }) {
  let parsed;
  try {
    const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    parsed = parseDocFileFromBuffer(copy, `legacy.${format.ext || 'doc'}`);
  } catch (error) {
    throw new Error(`无法解析该${format.label || '旧版文档'}，文件可能已损坏、已加密或不是有效的 Word/WPS 二进制文档。`, { cause: error });
  }
  if (!parsed || parsed.success === false || !parsed.document) {
    throw new Error(`无法解析该${format.label || '旧版文档'}，文件可能已损坏、已加密或不是有效的 Word/WPS 二进制文档。`);
  }

  const paragraphs = Array.isArray(parsed.document.paragraphs) ? parsed.document.paragraphs : [];
  const article = h('article', { class: 'ap-paper ap-docx ap-legacy-doc' });

  let hasContent = false;
  let emittedContent = false;
  let emptyCount = 0;
  const nextNonEmptyIsTable = (start) => {
    for (let k = start; k < paragraphs.length; k += 1) {
      const text = cleanText(rawTextOf(paragraphs[k]));
      if (!text.trim()) continue;
      return isTableParagraph(paragraphs[k]);
    }
    return false;
  };

  let index = 0;
  while (index < paragraphs.length) {
    const paragraph = paragraphs[index];
    if (isTableParagraph(paragraph)) {
      const rows = [];
      while (index < paragraphs.length) {
        const item = paragraphs[index];
        if (isTableParagraph(item)) {
          rows.push(item);
          index += 1;
          continue;
        }
        if (!cleanText(rawTextOf(item)).trim()) {
          // Blank paragraphs inside a table (or between rows) are row separators.
          if (nextNonEmptyIsTable(index + 1)) {
            index += 1;
            continue;
          }
        }
        break;
      }
      if (rows.length) {
        article.appendChild(buildTableFromRows(rows));
        hasContent = true;
        emittedContent = true;
        emptyCount = 0;
        continue;
      }
    }

    const text = cleanText(rawTextOf(paragraph));
    if (!text.trim()) {
      index += 1;
      // Blank paragraphs before the first content, after the last content, or directly
      // before a table are dropped. Interior blanks are preserved to mirror Word spacing.
      const hasRemaining = paragraphs.slice(index).some((p) => cleanText(rawTextOf(p)).trim());
      if (!hasContent || !hasRemaining || nextNonEmptyIsTable(index)) continue;
      emptyCount += 1;
      if (emptyCount <= 24) article.appendChild(renderEmptyParagraph(paragraph));
      continue;
    }

    emptyCount = 0;
    hasContent = true;
    emittedContent = true;
    article.appendChild(renderParagraphElement(paragraph));
    index += 1;
  }

  // Embedded pictures (prefer structured picture descriptors when present).
  const objectUrls = [];
  const pictures = Array.isArray(parsed.document.pictures) && parsed.document.pictures.length
    ? parsed.document.pictures
    : (Array.isArray(parsed.document.images) ? parsed.document.images.map((dataUrl) => ({ dataUrl })) : []);
  const validPictures = pictures.filter((pic) => pic && typeof pic.dataUrl === 'string' && pic.dataUrl.startsWith('data:image/')).slice(0, 40);
  if (validPictures.length) {
    hasContent = true;
    const gallery = h('div', { class: 'ap-legacy-images' });
    for (const picture of validPictures) {
      const img = document.createElement('img');
      img.alt = '文档图片';
      img.loading = 'lazy';
      img.referrerPolicy = 'no-referrer';
      if (Number.isFinite(picture.widthPx) && picture.widthPx > 0) {
        img.style.maxWidth = `${Math.min(100, Math.max(20, picture.widthPx))}%`;
      }
      try {
        const blobUrl = URL.createObjectURL(dataUriToBlob(picture.dataUrl));
        objectUrls.push(blobUrl);
        img.src = blobUrl;
      } catch {
        img.src = picture.dataUrl;
      }
      gallery.appendChild(img);
    }
    article.appendChild(gallery);
  }

  if (!emittedContent && !validPictures.length) {
    article.appendChild(h(
      'div',
      { class: 'ap-empty' },
      h('div', { class: 'ap-empty-title' }, '文档中没有可显示的文本内容'),
      h('div', null, '该文档可能只包含图片、图形或受保护的内容，请下载后查看。')
    ));
  }

  const scroll = h('div', { class: 'ap-docx-scroll ap-legacy-scroll' }, article);
  const root = h('div', { class: 'ap-viewer ap-docx-viewer' }, scroll);
  container.appendChild(root);

  return {
    destroy() {
      for (const url of objectUrls) URL.revokeObjectURL(url);
    }
  };
}
