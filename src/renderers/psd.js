// Photoshop PSD / PSB flattened composite preview rendered onto a local canvas.

import { h } from '../ui/dom.js';
import { parsePsdComposite } from '../core/psd.js';

export async function renderPsdViewer({ bytes, container, fileName }) {
  const info = parsePsdComposite(bytes);
  const root = h('div', { class: 'ap-viewer ap-psd-viewer' });
  root.appendChild(h('div', { class: 'ap-viewer-notice' },
    `已读取 ${info.width} × ${info.height} 像素的 ${info.modeName} 合并预览图（${info.version === 2 ? 'PSB' : 'PSD'} · 8 位${info.hasAlpha ? ' · 含透明通道' : ''}）。图层、文字与智能对象不会展开，编辑请下载后使用 Photoshop / WPS 打开。`
  ));

  const scroll = h('div', { class: 'ap-image-scroll ap-psd-scroll' });
  const canvas = h('canvas', {
    class: 'ap-image ap-psd-canvas',
    'aria-label': fileName || 'Photoshop 文档预览'
  });
  canvas.width = info.width;
  canvas.height = info.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法创建画布来显示 PSD 图像，请下载后查看。');
  ctx.putImageData(new ImageData(info.rgba, info.width, info.height), 0, 0);
  scroll.appendChild(canvas);
  root.appendChild(scroll);
  container.appendChild(root);

  return {
    destroy() {
      canvas.width = 0;
      canvas.height = 0;
    }
  };
}
