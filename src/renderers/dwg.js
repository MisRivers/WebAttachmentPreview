// DWG preview: renders an embedded preview thumbnail (PNG / JPEG / BMP) when present and
// explains that full DWG vector parsing is not performed.

import { h } from '../ui/dom.js';
import { extractDwgPreview } from '../core/dwg.js';

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('DWG 内嵌预览图无法解码，文件可能已损坏。请下载后使用 CAD 软件打开。'));
    image.src = url;
    setTimeout(() => {
      if (!image.complete || !image.naturalWidth) return;
      resolve(image);
    }, 0);
  });
}

export async function renderDwgViewer({ bytes, container, fileName }) {
  const preview = extractDwgPreview(bytes);
  const url = URL.createObjectURL(new Blob([preview.bytes], { type: preview.mime }));
  let image;
  try {
    image = await loadImage(url);
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
  const width = image.naturalWidth || preview.width;
  const height = image.naturalHeight || preview.height;
  image.className = 'ap-image ap-dwg-preview';
  image.alt = fileName ? `${fileName} 内嵌预览图` : 'DWG 内嵌预览图';
  const root = h('div', { class: 'ap-viewer ap-dwg-viewer' },
    h('div', { class: 'ap-viewer-notice' },
      `已提取 DWG 内嵌预览图（${width} × ${height} 像素，${preview.format.toUpperCase()}）。DWG 为 AutoCAD 专有二进制格式，当前不解析矢量图元；完整图纸请下载后使用 CAD 软件打开，或另存为 DXF 后预览。`
    ),
    h('div', { class: 'ap-image-scroll ap-dwg-scroll' }, image)
  );
  container.appendChild(root);
  return {
    destroy() {
      URL.revokeObjectURL(url);
    }
  };
}
