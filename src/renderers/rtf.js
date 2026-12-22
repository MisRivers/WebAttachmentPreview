// RTF (Rich Text Format) preview: a compact, safe RTF-to-DOM renderer that preserves
// paragraphs, basic character formatting, colours, alignment and Unicode/GBK escapes.

import { h } from '../ui/dom.js';

const PT_TO_PX = 96 / 72;
const TWIP_TO_PX = 96 / 1440;
const SKIP_DESTINATIONS = new Set([
  'fonttbl', 'stylesheet', 'info', 'pict', 'object', 'objdata', 'listtable', 'listoverridetable',
  'rsidtbl', 'generator', 'themedata', 'colorschememapping', 'latentstyles', 'datastore',
  'xmlnstbl', 'mmathPr', 'fldinst', 'filetbl', 'revtbl', 'pgdsctbl', 'shppict', 'nonshppict',
  'bkmkstart', 'bkmkend', 'header', 'headerl', 'headerr', 'headerf', 'footer', 'footerl',
  'footerr', 'footerf', 'footnote', 'annotation', 'atnid', 'atnauthor', 'background', 'xe', 'tc'
]);
const CODEPAGE_LABELS = {
  936: 'gb18030',
  950: 'big5',
  932: 'shift_jis',
  949: 'euc-kr',
  1252: 'windows-1252',
  65001: 'utf-8'
};

function codepageLabel(codepage) {
  return CODEPAGE_LABELS[codepage] || 'windows-1252';
}

function makeDefaultState() {
  return {
    skip: false,
    dest: '',
    hadControl: false,
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    fontSizeHalfPt: 22,
    colorIndex: 0,
    highlightIndex: 0,
    ucSkip: 1,
    pendingSkip: 0,
    align: 'left',
    indentLeft: 0,
    indentFirst: 0,
    spaceBefore: 0,
    spaceAfter: 0,
    inTableRow: false,
    codepage: 1252
  };
}

function cloneState(state) {
  return { ...state };
}

function decodeBytes(bytes, codepage) {
  if (!bytes.length) return '';
  const view = new Uint8Array(bytes);
  try {
    return new TextDecoder(codepageLabel(codepage)).decode(view);
  } catch {
    try {
      return new TextDecoder('windows-1252').decode(view);
    } catch {
      return String.fromCharCode(...view);
    }
  }
}

export function renderRtfViewer({ bytes, container }) {
  const source = new TextDecoder('latin1').decode(bytes);
  const article = h('article', { class: 'ap-paper ap-docx ap-rtf-doc' });
  let currentParagraph = null;
  let currentLine = null;
  let currentParaProps = null;
  let textBuffer = [];
  let pendingBytes = [];
  let anyText = false;
  let colors = [{ r: 0, g: 0, b: 0 }];
  let colorDraft = { r: 0, g: 0, b: 0 };
  let state = makeDefaultState();
  const stack = [];

  const flushBytes = () => {
    if (!pendingBytes.length) return;
    const decoded = decodeBytes(pendingBytes, state.codepage);
    pendingBytes = [];
    if (decoded) textBuffer.push({ text: decoded, state: cloneState(state) });
  };

  const ensureParagraph = () => {
    if (currentParagraph) return;
    currentParagraph = document.createElement('p');
    currentParagraph.className = 'ap-rtf-p';
    currentLine = document.createElement('span');
    currentLine.className = 'ap-rtf-line';
    currentParagraph.appendChild(currentLine);
    currentParaProps = {
      align: state.align,
      indentLeft: state.indentLeft,
      indentFirst: state.indentFirst,
      spaceBefore: state.spaceBefore,
      spaceAfter: state.spaceAfter
    };
  };

  const flushText = () => {
    flushBytes();
    if (!textBuffer.length) return;
    ensureParagraph();
    // Merge adjacent pieces with identical character formatting so each styled run becomes
    // a single span (important because \uN escapes arrive one character at a time).
    const merged = [];
    for (const piece of textBuffer) {
      if (!piece.text) continue;
      const st = piece.state;
      const signature = `${st.bold ? 1 : 0}${st.italic ? 1 : 0}${st.underline ? 1 : 0}${st.strike ? 1 : 0}|${st.fontSizeHalfPt}|${st.colorIndex}|${st.highlightIndex}`;
      const last = merged[merged.length - 1];
      if (last && last.signature === signature) last.text += piece.text;
      else merged.push({ signature, text: piece.text, state: st });
    }
    for (const piece of merged) {
      const st = piece.state;
      const text = piece.text;
      if (!text) continue;
      const span = document.createElement('span');
      span.textContent = text;
      if (st.bold) span.style.fontWeight = '700';
      if (st.italic) span.style.fontStyle = 'italic';
      const deco = [];
      if (st.underline) deco.push('underline');
      if (st.strike) deco.push('line-through');
      if (deco.length) span.style.textDecoration = deco.join(' ');
      const pt = Number.isFinite(st.fontSizeHalfPt) ? st.fontSizeHalfPt / 2 : 11;
      span.style.fontSize = `${Math.max(6, Math.min(96, pt * PT_TO_PX)).toFixed(2)}px`;
      const color = colors[st.colorIndex];
      if (color) span.style.color = `rgb(${color.r}, ${color.g}, ${color.b})`;
      const highlight = st.highlightIndex > 0 ? colors[st.highlightIndex] : null;
      if (highlight) span.style.backgroundColor = `rgb(${highlight.r}, ${highlight.g}, ${highlight.b})`;
      currentLine.appendChild(span);
      if (text.trim()) anyText = true;
    }
    textBuffer = [];
  };

  const applyParagraphProps = (el, props) => {
    const pp = props || state;
    if (pp.align === 'center') el.style.textAlign = 'center';
    else if (pp.align === 'right') el.style.textAlign = 'right';
    else if (pp.align === 'justify') el.style.textAlign = 'justify';
    if (pp.indentLeft > 0) el.style.paddingLeft = `${(pp.indentLeft * TWIP_TO_PX).toFixed(2)}px`;
    if (Math.abs(pp.indentFirst) > 0.5) el.style.textIndent = `${(pp.indentFirst * TWIP_TO_PX).toFixed(2)}px`;
    if (pp.spaceBefore > 0) el.style.marginTop = `${(pp.spaceBefore * TWIP_TO_PX).toFixed(2)}px`;
    if (pp.spaceAfter > 0) el.style.marginBottom = `${(pp.spaceAfter * TWIP_TO_PX).toFixed(2)}px`;
  };

  const endParagraph = (forceEmpty = false) => {
    flushText();
    if (!currentParagraph) {
      if (!forceEmpty) return;
      ensureParagraph();
    }
    applyParagraphProps(currentParagraph, currentParaProps);
    article.appendChild(currentParagraph);
    currentParagraph = null;
    currentLine = null;
    currentParaProps = null;
  };

  const appendText = (text) => {
    if (!text) return;
    textBuffer.push({ text, state: cloneState(state) });
  };

  const handleControlSymbol = (symbol) => {
    if (state.skip) return;
    if (symbol === '*') {
      state.skip = true;
      state.dest = '*';
      return;
    }
    if (state.pendingSkip > 0) {
      state.pendingSkip -= 1;
      return;
    }
    if (symbol === '\\' || symbol === '{' || symbol === '}') {
      appendText(symbol);
    } else if (symbol === '~') {
      appendText('\u00a0');
    } else if (symbol === '_' || symbol === '-') {
      appendText(symbol === '_' ? '\u2011' : '');
    }
  };

  let i = 0;
  const len = source.length;
  while (i < len) {
    const ch = source[i];
    if (ch === '{') {
      flushText();
      stack.push(cloneState(state));
      state.hadControl = false;
      i += 1;
      continue;
    }
    if (ch === '}') {
      flushText();
      if (stack.length) state = stack.pop();
      i += 1;
      continue;
    }
    if (ch === '\r' || ch === '\n') {
      // Raw newlines are insignificant in RTF.
      i += 1;
      continue;
    }
    if (ch === '\\') {
      i += 1;
      if (i >= len) break;
      const next = source[i];
      if (next === "'") {
        const hex = source.slice(i + 1, i + 3);
        if (/^[0-9a-fA-F]{2}$/.test(hex)) {
          i += 3;
          if (!state.skip) {
            if (state.pendingSkip > 0) state.pendingSkip -= 1;
            else pendingBytes.push(parseInt(hex, 16));
          }
          continue;
        }
        flushBytes();
        i += 1;
        appendText("'");
        continue;
      }
      // Decode accumulated multi-byte sequences before state or content changes.
      flushBytes();
      if (!/[a-zA-Z]/.test(next)) {
        i += 1;
        handleControlSymbol(next);
        continue;
      }
      let word = '';
      while (i < len && /[a-zA-Z]/.test(source[i])) {
        word += source[i];
        i += 1;
      }
      let param = null;
      let sign = 1;
      let paramStart = i;
      if (source[i] === '-') {
        sign = -1;
        i += 1;
      }
      let digits = '';
      while (i < len && source[i] >= '0' && source[i] <= '9') {
        digits += source[i];
        i += 1;
      }
      if (digits) param = sign * Number(digits);
      else if (source[paramStart] === '-') i = paramStart;
      if (source[i] === ' ') i += 1; // control word delimiter

      if (word === 'ansicpg' && param !== null) {
        state.codepage = param;
        continue;
      }
      if (word === 'colortbl') {
        state.skip = true;
        state.dest = 'colortbl';
        // Entries are defined by semicolons in order (index 0 is usually the auto colour).
        colors = [];
        colorDraft = { r: 0, g: 0, b: 0 };
        continue;
      }
      if (state.skip) {
        if (state.dest === 'colortbl') {
          if (word === 'red') colorDraft.r = Math.max(0, Math.min(255, param ?? 0));
          else if (word === 'green') colorDraft.g = Math.max(0, Math.min(255, param ?? 0));
          else if (word === 'blue') colorDraft.b = Math.max(0, Math.min(255, param ?? 0));
          else if (word === ';') {
            // Unreachable: ';' is handled as plain text below.
          }
        }
        continue;
      }
      const before = state.hadControl;
      state.hadControl = true;
      if (!before && SKIP_DESTINATIONS.has(word)) {
        state.skip = true;
        state.dest = word;
        continue;
      }
      if (state.pendingSkip > 0 && word !== 'u' && word !== 'uc') {
        // Control words do not consume the \uN fallback skip characters.
      }
      switch (word) {
        case 'b': state.bold = param !== 0; break;
        case 'i': state.italic = param !== 0; break;
        case 'ul': state.underline = param !== 0; break;
        case 'strike': state.strike = param !== 0; break;
        case 'plain':
          state.bold = false; state.italic = false; state.underline = false; state.strike = false;
          state.fontSizeHalfPt = 22; state.colorIndex = 0; state.highlightIndex = 0;
          break;
        case 'fs':
          if (param && param > 0) state.fontSizeHalfPt = Math.max(8, Math.min(400, param));
          break;
        case 'cf':
          if (param !== null && param >= 0) state.colorIndex = param;
          break;
        case 'highlight':
          if (param !== null && param >= 0) state.highlightIndex = param;
          break;
        case 'pard':
          state.align = 'left'; state.indentLeft = 0; state.indentFirst = 0; state.spaceBefore = 0; state.spaceAfter = 0;
          break;
        case 'ql': state.align = 'left'; break;
        case 'qc': state.align = 'center'; break;
        case 'qr': state.align = 'right'; break;
        case 'qj': state.align = 'justify'; break;
        case 'li': if (param !== null) state.indentLeft = param; break;
        case 'fi': if (param !== null) state.indentFirst = param; break;
        case 'sb': if (param !== null) state.spaceBefore = Math.max(0, param); break;
        case 'sa': if (param !== null) state.spaceAfter = Math.max(0, param); break;
        case 'par':
          endParagraph(true);
          break;
        case 'line':
          flushText();
          ensureParagraph();
          currentLine.appendChild(document.createElement('br'));
          break;
        case 'tab':
          appendText('\t');
          break;
        case 'cell':
          appendText('  ｜  ');
          break;
        case 'row':
          endParagraph(true);
          break;
        case 'emdash': appendText('—'); break;
        case 'endash': appendText('–'); break;
        case 'bullet': appendText('•'); break;
        case 'lquote': appendText('‘'); break;
        case 'rquote': appendText('’'); break;
        case 'ldblquote': appendText('“'); break;
        case 'rdblquote': appendText('”'); break;
        case 'uc':
          if (param !== null && param >= 0) state.ucSkip = Math.min(10, param);
          break;
        case 'u': {
          if (param !== null) {
            const code = param < 0 ? param + 65536 : param;
            appendText(String.fromCharCode(code & 0xffff));
            state.pendingSkip = state.ucSkip;
          }
          break;
        }
        default:
          break;
      }
      continue;
    }
    if (state.skip) {
      if (state.dest === 'colortbl' && ch === ';') {
        colors.push({ ...colorDraft });
        colorDraft = { r: 0, g: 0, b: 0 };
      }
      i += 1;
      continue;
    }
    if (state.pendingSkip > 0) {
      state.pendingSkip -= 1;
      i += 1;
      continue;
    }
    flushBytes();
    appendText(ch);
    i += 1;
  }
  endParagraph(false);

  // Render paragraphs placed in the article; close any trailing empty placeholders.
  if (!anyText) {
    article.appendChild(h(
      'div',
      { class: 'ap-empty' },
      h('div', { class: 'ap-empty-title' }, 'RTF 文档中没有可显示的文本内容'),
      h('div', null, '该文档可能只包含图片或嵌入对象，请下载后查看。')
    ));
  }

  const scroll = h('div', { class: 'ap-docx-scroll' }, article);
  const root = h('div', { class: 'ap-viewer ap-docx-viewer ap-rtf-viewer' }, scroll);
  container.appendChild(root);
  return { destroy() {} };
}
