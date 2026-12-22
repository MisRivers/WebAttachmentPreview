// Image attachment preview (only triggered for explicit image attachment links).

import { h } from '../ui/dom.js';

const MIME_BY_EXT = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  bmp: 'image/bmp',
  svg: 'image/svg+xml',
  avif: 'image/avif'
};

export async function renderImageViewer({ blob, format, fileName, container }) {
  const mime = MIME_BY_EXT[format.ext] || blob.type || 'application/octet-stream';
  const typedBlob = blob.type === mime ? blob : new Blob([blob], { type: mime });
  const url = URL.createObjectURL(typedBlob);

  const img = document.createElement('img');
  img.className = 'ap-image';
  img.alt = fileName || '图片附件';
  img.draggable = false;

  const loaded = new Promise((resolve, reject) => {
    img.addEventListener('load', () => resolve(), { once: true });
    img.addEventListener('error', () => reject(new Error('图片解码失败，文件可能已损坏或格式不受浏览器支持。')), { once: true });
  });
  img.src = url;

  const scroll = h('div', { class: 'ap-image-scroll' }, img);
  const root = h('div', { class: 'ap-viewer ap-image-viewer' }, scroll);
  container.appendChild(root);

  try {
    await loaded;
  } catch (error) {
    URL.revokeObjectURL(url);
    root.remove();
    throw error;
  }

  return {
    destroy() {
      URL.revokeObjectURL(url);
    }
  };
}
