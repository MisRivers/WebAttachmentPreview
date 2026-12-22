// Lazy, offline access to pdf.js CMap and standard-font assets. The assets are embedded
// as gzip+base64 in the userscript by the build script and only decompressed on demand.

import { CMAPS, STANDARD_FONTS } from 'virtual:pdf-assets';

const cache = new Map();

async function decodeGzipBase64(base64) {
  const binary = atob(base64);
  const compressed = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) compressed[i] = binary.charCodeAt(i);
  if (typeof DecompressionStream !== 'function') {
    throw new Error('当前浏览器不支持解压内嵌的 PDF 字体资源');
  }
  const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function loadFromTable(table, key) {
  if (!Object.prototype.hasOwnProperty.call(table, key)) return Promise.resolve(null);
  if (!cache.has(table)) cache.set(table, new Map());
  const tableCache = cache.get(table);
  if (!tableCache.has(key)) {
    tableCache.set(key, decodeGzipBase64(table[key]).catch(() => null));
  }
  return tableCache.get(key);
}

export function loadPdfCMap(name) {
  const file = String(name || '').endsWith('.bcmap') ? String(name) : `${name}.bcmap`;
  return loadFromTable(CMAPS, file);
}

export function loadPdfStandardFont(filename) {
  return loadFromTable(STANDARD_FONTS, String(filename || ''));
}
