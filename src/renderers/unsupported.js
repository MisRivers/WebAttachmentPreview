// Friendly placeholder for legacy / unsupported office formats.

import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';

export function renderUnsupportedViewer({ format, fileName, sizeText, container, onDownload, onOpenExternal, canOpenExternal }) {
  const note = format.note || '该格式暂不支持在线预览，请下载后使用对应的办公软件打开。';

  const actions = h(
    'div',
    { class: 'ap-unsupported-actions' },
    h(
      'button',
      { type: 'button', class: 'ap-btn ap-btn-primary', onclick: () => onDownload?.() },
      icon('download', 16),
      '下载附件'
    ),
    canOpenExternal
      ? h(
          'button',
          { type: 'button', class: 'ap-btn ap-btn-secondary', onclick: () => onOpenExternal?.() },
          icon('external', 15),
          '在新标签页打开'
        )
      : null
  );

  const card = h(
    'div',
    { class: 'ap-unsupported-card' },
    h('div', { class: `ap-unsupported-icon ap-tone-${format.tone || 'slate'}` }, format.short || format.ext.toUpperCase()),
    h('h3', { class: 'ap-unsupported-title' }, '暂不支持在线预览此格式'),
    h('p', { class: 'ap-unsupported-text' }, note),
    h(
      'div',
      { class: 'ap-file-chip' },
      icon('file', 14),
      h('span', { class: 'ap-file-chip-name', title: fileName }, fileName || format.label),
      sizeText ? h('span', { class: 'ap-file-chip-size' }, sizeText) : null
    ),
    actions
  );

  const root = h('div', { class: 'ap-viewer ap-unsupported' }, card);
  container.appendChild(root);

  return { destroy() {} };
}
