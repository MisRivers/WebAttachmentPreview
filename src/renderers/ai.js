// Illustrator .ai preview: PDF-compatible AI files are rendered with pdf.js; legacy
// EPS/PostScript-only AI files get an actionable explanation instead of a broken page.

import { h } from '../ui/dom.js';
import { renderPdfViewer } from './pdf.js';

function findPdfSignature(bytes) {
  const max = Math.min(bytes.length - 5, 1024 * 1024);
  for (let i = 0; i <= max; i += 1) {
    if (bytes[i] === 0x25 && bytes[i + 1] === 0x50 && bytes[i + 2] === 0x44 &&
        bytes[i + 3] === 0x46 && bytes[i + 4] === 0x2d) {
      return i;
    }
  }
  return -1;
}

export async function renderAiViewer(context) {
  const { bytes, container } = context;
  const offset = findPdfSignature(bytes);
  if (offset < 0) {
    let head = '';
    try {
      head = new TextDecoder('latin1').decode(bytes.subarray(0, Math.min(bytes.length, 4096)));
    } catch {
      head = '';
    }
    if (/^\s*%!PS-Adobe|^\s*%!PS/i.test(head) || /Adobe Illustrator/i.test(head)) {
      throw new Error('该 AI 文件是旧版 EPS / PostScript 格式，不包含 PDF 兼容内容，暂无法在线渲染。请下载后使用 Illustrator 打开，或在 Illustrator 中勾选「创建 PDF 兼容文件」后重新另存。');
    }
    throw new Error('无法识别该 AI 文件内容，文件可能已损坏或不是有效的 Illustrator 文件。');
  }

  const pdfBytes = offset === 0 ? bytes : bytes.subarray(offset);
  const mount = h('div', { class: 'ap-ai-pdf-mount' });
  const renderer = await renderPdfViewer({ ...context, bytes: pdfBytes, container: mount });

  const wrapper = h('div', { class: 'ap-viewer ap-ai-viewer' },
    h('div', { class: 'ap-viewer-notice' },
      '已读取 Illustrator 文件的 PDF 兼容内容进行预览；画板外的编辑数据、图层与特殊字体不会显示，继续编辑请下载后使用 Illustrator 打开。'
    )
  );
  for (const child of Array.from(mount.childNodes)) wrapper.appendChild(child);
  container.appendChild(wrapper);
  return renderer;
}
