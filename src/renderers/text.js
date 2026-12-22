// Plain text / Markdown / JSON / XML / log preview.

import { h } from '../ui/dom.js';
import { decodeText, formatCount } from '../core/text.js';

const MAX_PREVIEW_CHARS = 1000000;
const NOWRAP_EXTS = new Set(['json', 'xml', 'log']);

export async function renderTextViewer({ bytes, format, container }) {
  const fullText = decodeText(bytes);
  let text = fullText;
  let truncated = false;
  if (text.length > MAX_PREVIEW_CHARS) {
    text = text.slice(0, MAX_PREVIEW_CHARS);
    truncated = true;
  }

  const root = h('div', { class: 'ap-viewer ap-text-viewer' });

  if (truncated) {
    root.appendChild(h(
      'div',
      { class: 'ap-viewer-notice' },
      `文本内容较长，仅预览前 ${formatCount(MAX_PREVIEW_CHARS)} 个字符，完整内容请下载查看。`
    ));
  }

  if (!text.trim()) {
    const empty = h(
      'div',
      { class: 'ap-empty', style: { margin: 'auto' } },
      h('div', { class: 'ap-empty-title' }, '文件内容为空'),
      h('div', null, '该文本文件中没有可显示的内容。')
    );
    root.appendChild(empty);
    container.appendChild(root);
    return { destroy() {} };
  }

  const noWrap = NOWRAP_EXTS.has(format.ext);
  const pre = h('pre', { class: `ap-text-pre${noWrap ? ' ap-nowrap' : ''}`, tabindex: '0' });
  pre.textContent = text;
  const scroll = h('div', { class: 'ap-text-scroll' }, pre);
  root.appendChild(scroll);
  container.appendChild(root);
  return { destroy() {} };
}
