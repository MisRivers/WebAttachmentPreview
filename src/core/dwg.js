// DWG preview extractor: AutoCAD DWG is a proprietary binary format; full vector parsing needs
// a CAD engine. Many DWG files embed a preview thumbnail (PNG / JPEG / BMP), which we locate
// and return for rendering with a clear "thumbnail only" notice.

const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const IEND_BYTES = [0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82];

function findBytes(bytes, pattern, from, to) {
  const limit = Math.min(bytes.length - pattern.length, to);
  for (let i = Math.max(0, from); i <= limit; i += 1) {
    let ok = true;
    for (let j = 0; j < pattern.length; j += 1) {
      if (bytes[i + j] !== pattern[j]) {
        ok = false;
        break;
      }
    }
    if (ok) return i;
  }
  return -1;
}

function findPng(bytes, scanLimit) {
  let from = 0;
  while (from < scanLimit) {
    const start = findBytes(bytes, PNG_SIG, from, scanLimit);
    if (start < 0) return null;
    from = start + 1;
    if (start + 33 > bytes.length) continue;
    const view = new DataView(bytes.buffer, bytes.byteOffset + start, bytes.byteLength - start);
    const chunkLength = view.getUint32(8, false);
    const chunkType = String.fromCharCode(bytes[start + 12], bytes[start + 13], bytes[start + 14], bytes[start + 15]);
    if (chunkType !== 'IHDR' || chunkLength !== 13) continue;
    const width = view.getUint32(16, false);
    const height = view.getUint32(20, false);
    if (!(width > 0 && height > 0 && width <= 20000 && height <= 20000 && width * height <= 100000000)) continue;
    const end = findBytes(bytes, IEND_BYTES, start + 33, bytes.length);
    if (end < 0) continue;
    const slice = bytes.subarray(start, end + 8);
    if (slice.length > 16 * 1024 * 1024) continue;
    return { mime: 'image/png', bytes: slice, width, height, format: 'png' };
  }
  return null;
}

function findJpeg(bytes, scanLimit) {
  let from = 0;
  while (from < scanLimit) {
    const start = findBytes(bytes, [0xff, 0xd8, 0xff], from, scanLimit);
    if (start < 0) return null;
    from = start + 1;
    let pos = start + 3;
    let width = 0;
    let height = 0;
    let valid = false;
    while (pos + 4 <= bytes.length) {
      if (bytes[pos] !== 0xff) {
        pos += 1;
        continue;
      }
      const marker = bytes[pos + 1];
      pos += 2;
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      if (marker === 0xd9) break;
      if (pos + 2 > bytes.length) break;
      const length = (bytes[pos] << 8) | bytes[pos + 1];
      if (length < 2 || pos + length > bytes.length) break;
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        if (length >= 7) {
          height = (bytes[pos + 3] << 8) | bytes[pos + 4];
          width = (bytes[pos + 5] << 8) | bytes[pos + 6];
        }
      }
      if (marker === 0xda) {
        // Start of scan: find the following EOI marker.
        const eoi = findBytes(bytes, [0xff, 0xd9], pos + length, bytes.length);
        if (eoi > 0 && width > 0 && height > 0 && width <= 20000 && height <= 20000) {
          const slice = bytes.subarray(start, eoi + 2);
          if (slice.length > 64 && slice.length <= 16 * 1024 * 1024) {
            return { mime: 'image/jpeg', bytes: slice, width, height, format: 'jpeg' };
          }
        }
        valid = false;
        break;
      }
      pos += length;
    }
    if (valid) return null;
  }
  return null;
}

function findBmp(bytes, scanLimit) {
  let from = 0;
  while (from < scanLimit) {
    const start = findBytes(bytes, [0x42, 0x4d], from, scanLimit);
    if (start < 0) return null;
    from = start + 1;
    if (start + 54 > bytes.length) continue;
    const view = new DataView(bytes.buffer, bytes.byteOffset + start, bytes.byteLength - start);
    const fileSize = view.getUint32(2, true);
    const pixelOffset = view.getUint32(10, true);
    const dibSize = view.getUint32(14, true);
    const width = view.getInt32(18, true);
    const height = Math.abs(view.getInt32(22, true));
    const planes = view.getUint16(26, true);
    const bpp = view.getUint16(28, true);
    const compression = view.getUint32(30, true);
    if (dibSize < 40 || planes !== 1 || ![1, 4, 8, 16, 24, 32].includes(bpp) || compression > 3) continue;
    if (!(width > 0 && width <= 20000 && height > 0 && height <= 20000)) continue;
    if (fileSize < pixelOffset || fileSize > bytes.length - start || fileSize > 16 * 1024 * 1024) continue;
    if (pixelOffset < 54 || pixelOffset >= fileSize) continue;
    const slice = bytes.subarray(start, start + fileSize);
    return { mime: 'image/bmp', bytes: slice, width, height, format: 'bmp' };
  }
  return null;
}

export function extractDwgPreview(bytes) {
  if (!bytes || bytes.length < 16) throw new Error('DWG 文件内容不完整，文件可能已损坏。');
  const head = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3], bytes[4], bytes[5]);
  if (!/^AC10\d\d$/.test(head)) {
    throw new Error('不是有效的 AutoCAD DWG 文件，或文件已损坏。');
  }
  const scanLimit = Math.min(bytes.length, 8 * 1024 * 1024);
  const png = findPng(bytes, scanLimit);
  if (png) return png;
  const jpeg = findJpeg(bytes, scanLimit);
  if (jpeg) return jpeg;
  const bmp = findBmp(bytes, scanLimit);
  if (bmp) return bmp;
  throw new Error('DWG 为 AutoCAD 专有二进制格式，当前未在该文件中检测到内嵌预览图（PNG / JPEG / BMP），无法在线解析矢量图元。请在 CAD 中另存为 DXF 后预览，或下载后使用 CAD 软件打开。');
}
