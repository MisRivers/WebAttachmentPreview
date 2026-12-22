// Excel (xlsx / xlsm / xlsb / xls) and CSV / TSV preview built on SheetJS.
// Renders a bounded slice of each sheet as a real table with sticky headers, sheet tabs
// and merged-cell support.

import * as XLSX from 'xlsx';
import { h, clear } from '../ui/dom.js';
import { decodeText } from '../core/text.js';

const MAX_ROWS = 300;
const MAX_COLS = 40;
const PARSE_ROWS = MAX_ROWS + 20;

function cellText(cell) {
  if (!cell) return '';
  let text;
  try {
    text = XLSX.utils.format_cell(cell);
  } catch {
    text = cell.v;
  }
  if (text === null || text === undefined) return '';
  return String(text)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
}

function buildSheetTable(ws, sheetName) {
  const ref = ws['!ref'];
  if (!ref) return { node: null, empty: true };
  let range;
  let fullRange;
  try {
    range = XLSX.utils.decode_range(ref);
    fullRange = ws['!fullref'] ? XLSX.utils.decode_range(ws['!fullref']) : range;
  } catch {
    return { node: null, empty: true };
  }

  const startRow = range.s.r;
  const startCol = range.s.c;
  const endRow = Math.min(range.e.r, startRow + MAX_ROWS - 1);
  const endCol = Math.min(range.e.c, startCol + MAX_COLS - 1);
  const shownRows = Math.max(0, endRow - startRow + 1);
  const shownCols = Math.max(0, endCol - startCol + 1);
  const totalRows = Math.max(shownRows, fullRange.e.r - fullRange.s.r + 1);
  const totalCols = Math.max(shownCols, fullRange.e.c - fullRange.s.c + 1);
  const truncated = totalRows > shownRows || totalCols > shownCols;

  if (!shownRows || !shownCols) return { node: null, empty: true };

  // Merged cells inside the visible window.
  const mergeStart = new Map();
  const covered = new Set();
  let hasVerticalMergeInFirstRow = false;
  for (const merge of Array.isArray(ws['!merges']) ? ws['!merges'] : []) {
    if (!merge || !merge.s || !merge.e) continue;
    if (merge.s.r < startRow || merge.s.c < startCol) continue;
    const r1 = Math.max(merge.s.r, startRow);
    const c1 = Math.max(merge.s.c, startCol);
    const r2 = Math.min(merge.e.r, endRow);
    const c2 = Math.min(merge.e.c, endCol);
    if (r1 > r2 || c1 > c2) continue;
    const rowspan = r2 - r1 + 1;
    const colspan = c2 - c1 + 1;
    if (rowspan === 1 && colspan === 1) continue;
    mergeStart.set(`${r1}:${c1}`, { rowspan, colspan });
    for (let r = r1; r <= r2; r += 1) {
      for (let c = c1; c <= c2; c += 1) {
        if (r !== r1 || c !== c1) covered.add(`${r}:${c}`);
      }
    }
    if (r1 === startRow && rowspan > 1) hasVerticalMergeInFirstRow = true;
  }

  // Column widths: prefer workbook metadata, otherwise estimate from displayed content.
  const colMeta = Array.isArray(ws['!cols']) ? ws['!cols'] : [];
  const widths = [];
  let totalWidth = 0;
  const sampleEndRow = Math.min(endRow, startRow + 79);
  for (let c = startCol; c <= endCol; c += 1) {
    const meta = colMeta[c] || {};
    let px = 0;
    if (Number.isFinite(meta.wpx) && meta.wpx > 0) px = meta.wpx;
    else if (Number.isFinite(meta.wch) && meta.wch > 0) px = meta.wch * 7.2 + 18;
    else if (Number.isFinite(meta.width) && meta.width > 0) px = meta.width * 7.2 + 18;
    if (!px) {
      let widest = 0;
      for (let r = startRow; r <= sampleEndRow; r += 1) {
        const cellKey = `${r}:${c}`;
        // Merged banner/title cells should not inflate an individual column's width.
        if (covered.has(cellKey) || mergeStart.has(cellKey)) continue;
        const text = cellText(ws[XLSX.utils.encode_cell({ r, c })]);
        if (!text) continue;
        for (const line of text.split('\n')) {
          let visual = 0;
          for (const ch of line) {
            const code = ch.codePointAt(0);
            visual += code > 0x2e7f && code < 0xffef ? 2 : 1;
          }
          if (visual > widest) widest = visual;
        }
      }
      px = Math.max(76, Math.min(340, widest * 6.9 + 24));
    }
    px = Math.max(56, Math.min(400, Math.round(px)));
    widths.push(px);
    totalWidth += px;
  }

  const table = h('table', {
    class: 'ap-sheet-table',
    role: 'grid',
    'aria-label': sheetName
  });
  // Narrow sheets stretch to the available width; wide sheets keep their natural width
  // and scroll horizontally.
  table.style.width = totalWidth <= 1000 ? '100%' : `${totalWidth}px`;

  const colgroup = document.createElement('colgroup');
  for (const width of widths) {
    const col = document.createElement('col');
    col.style.width = `${width}px`;
    colgroup.appendChild(col);
  }
  table.appendChild(colgroup);

  const tbody = document.createElement('tbody');
  const stickyHead = !hasVerticalMergeInFirstRow;
  let hasAnyContent = false;
  for (let r = startRow; r <= endRow; r += 1) {
    const tr = document.createElement('tr');
    if (r === startRow && stickyHead) tr.className = 'ap-sheet-head';
    for (let c = startCol; c <= endCol; c += 1) {
      const key = `${r}:${c}`;
      if (covered.has(key)) continue;
      const td = document.createElement('td');
      const span = mergeStart.get(key);
      if (span) {
        if (span.colspan > 1) td.colSpan = span.colspan;
        if (span.rowspan > 1) td.rowSpan = span.rowspan;
      }
      const cell = ws[XLSX.utils.encode_cell({ r, c })];
      const text = cellText(cell);
      if (text.trim()) hasAnyContent = true;
      td.textContent = text;
      if (cell) {
        if (cell.t === 'n') td.classList.add('ap-cell-num');
        else if (cell.t === 'b') td.classList.add('ap-cell-center');
        else if (cell.t === 'e') td.classList.add('ap-cell-error');
      }
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);

  if (!hasAnyContent) return { node: null, empty: true };

  return {
    node: table,
    empty: false,
    shownRows,
    shownCols,
    totalRows,
    totalCols,
    truncated
  };
}

export async function renderSheetViewer({ bytes, format, container }) {
  let workbook;
  try {
    if (format.kind === 'csv') {
      const text = decodeText(bytes);
      const options = { type: 'string', raw: true, sheetRows: PARSE_ROWS };
      if (format.ext === 'tsv') options.FS = '\t';
      workbook = XLSX.read(text, options);
    } else {
      workbook = XLSX.read(bytes, {
        type: 'array',
        sheetRows: PARSE_ROWS,
        cellDates: false,
        cellNF: true,
        cellText: true,
        cellStyles: false,
        bookVBA: false
      });
    }
  } catch (error) {
    throw new Error('无法解析该表格文件，文件可能已损坏、已加密或格式不受支持。', { cause: error });
  }

  const sheetNames = Array.isArray(workbook?.SheetNames) ? workbook.SheetNames : [];
  if (!sheetNames.length) {
    throw new Error('表格文件中没有可预览的工作表。');
  }

  const tabsEl = h('div', { class: 'ap-sheet-tabs', role: 'tablist', 'aria-label': '工作表列表' });
  const infoEl = h('div', { class: 'ap-sheet-info' });
  const toolbar = h('div', { class: 'ap-toolbar ap-sheet-bar' }, tabsEl, infoEl);
  const noticeEl = h('div', { class: 'ap-viewer-notice', hidden: true });
  const scrollEl = h('div', { class: 'ap-sheet-scroll', tabindex: '0' });
  const body = h('div', { class: 'ap-sheet-body' }, noticeEl, scrollEl);
  const root = h('div', { class: 'ap-viewer ap-sheet' }, toolbar, body);
  container.appendChild(root);

  let activeIndex = 0;
  const tabButtons = [];

  const activate = (index) => {
    if (index < 0 || index >= sheetNames.length) return;
    activeIndex = index;
    tabButtons.forEach((button, i) => {
      const selected = i === index;
      button.classList.toggle('ap-active', selected);
      button.setAttribute('aria-selected', selected ? 'true' : 'false');
      button.tabIndex = selected ? 0 : -1;
    });
    const button = tabButtons[index];
    if (button && typeof button.scrollIntoView === 'function') {
      button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }

    const name = sheetNames[index];
    const ws = workbook.Sheets[name];
    clear(scrollEl);
    scrollEl.scrollTop = 0;
    scrollEl.scrollLeft = 0;

    theSheet: {
      if (!ws) break theSheet;
      const built = buildSheetTable(ws, name);
      if (built.empty || !built.node) break theSheet;
      scrollEl.appendChild(built.node);
      infoEl.textContent = `${built.shownRows} 行 × ${built.shownCols} 列${sheetNames.length > 1 ? ` · 共 ${sheetNames.length} 个工作表` : ''}`;
      if (built.truncated) {
        noticeEl.textContent = `表格较大，仅预览前 ${built.shownRows} 行、前 ${built.shownCols} 列（完整范围约 ${built.totalRows} 行 × ${built.totalCols} 列），完整内容请下载查看。`;
        noticeEl.hidden = false;
      } else {
        noticeEl.hidden = true;
      }
      return;
    }

    infoEl.textContent = `${sheetNames.length > 1 ? `共 ${sheetNames.length} 个工作表 · ` : ''}空工作表`;
    noticeEl.hidden = true;
    scrollEl.appendChild(h(
      'div',
      { class: 'ap-empty', style: { marginTop: '56px' } },
      h('div', { class: 'ap-empty-title' }, '此工作表为空'),
      h('div', null, '当前工作表中没有可显示的数据。')
    ));
  };

  sheetNames.forEach((name, index) => {
    const button = h(
      'button',
      {
        type: 'button',
        class: 'ap-sheet-tab',
        role: 'tab',
        'aria-selected': 'false',
        tabIndex: -1,
        title: name,
        onclick: () => activate(index)
      },
      name
    );
    button.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      event.stopPropagation();
      const delta = event.key === 'ArrowRight' ? 1 : -1;
      const next = (activeIndex + delta + sheetNames.length) % sheetNames.length;
      activate(next);
      tabButtons[next]?.focus();
    });
    tabButtons.push(button);
    tabsEl.appendChild(button);
  });

  activate(0);

  return {
    destroy() {}
  };
}
