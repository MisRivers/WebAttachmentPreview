// Minimal Photoshop PSD / PSB reader for the flattened composite image.
// Supports 8-bit RGB / Grayscale / CMYK / Indexed documents using Raw or PackBits RLE data.
// Layer, text and smart-object data are intentionally skipped so previews stay fast and offline.

const MAX_PIXELS = 36_000_000;

const COLOR_MODES = {
  0: '位图',
  1: '灰度',
  2: '索引色',
  3: 'RGB',
  4: 'CMYK',
  7: '多通道',
  8: '双色调',
  9: 'Lab'
};

function readU64(view, offset) {
  const high = view.getUint32(offset, false);
  const low = view.getUint32(offset + 4, false);
  if (high > 0x1fffff) throw new Error('PSD 长度字段异常，文件可能已损坏。');
  return high * 4294967296 + low;
}

function ensureRange(view, offset, length, message = 'PSD 文件结构不完整，文件可能已损坏。') {
  if (offset < 0 || length < 0 || offset + length > view.byteLength) throw new Error(message);
}

function decodePackBitsRow(view, start, end, width, out, outOffset) {
  let pos = start;
  let written = 0;
  while (pos < end && written < width) {
    const header = view.getInt8(pos);
    pos += 1;
    if (header >= 0) {
      const count = Math.min(header + 1, end - pos, width - written);
      for (let i = 0; i < count; i += 1) out[outOffset + written + i] = view.getUint8(pos + i);
      written += count;
      pos += header + 1;
    } else if (header !== -128) {
      const count = Math.min(1 - header, width - written);
      if (pos >= end) throw new Error('PSD RLE 图像数据不完整，文件可能已损坏。');
      const value = view.getUint8(pos);
      pos += 1;
      for (let i = 0; i < count; i += 1) out[outOffset + written + i] = value;
      written += count;
    }
  }
  // Photoshop occasionally leaves trailing pixels implicit in zero-length rows; leave them black.
}

/**
 * @param {Uint8Array} bytes
 * @returns {{width:number,height:number,channels:number,depth:number,colorMode:number,
 *   modeName:string,version:number,hasAlpha:boolean,rgba:Uint8ClampedArray}}
 */
export function parsePsdComposite(bytes) {
  if (!bytes || bytes.length < 26) throw new Error('PSD 文件内容不完整，文件可能已损坏。');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const signature = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (signature !== '8BPS') throw new Error('不是有效的 Photoshop PSD / PSB 文件。');
  const version = view.getUint16(4, false);
  if (version !== 1 && version !== 2) throw new Error(`不支持的 PSD 版本（${version}）。`);

  const channels = view.getUint16(12, false);
  const height = view.getUint32(14, false);
  const width = view.getUint32(18, false);
  const depth = view.getUint16(22, false);
  const colorMode = view.getUint16(24, false);

  if (!width || !height) throw new Error('PSD 画布尺寸为 0，无法预览。');
  if (width * height > MAX_PIXELS) {
    throw new Error(`PSD 画布尺寸过大（${width} × ${height}），已跳过在线预览，请下载后使用 Photoshop 打开。`);
  }
  if (depth !== 8) {
    throw new Error(`该 PSD 为 ${depth} 位深度，当前仅支持 8 位深度预览，请下载后使用 Photoshop 打开。`);
  }
  const colorChannels = colorMode === 3 ? 3 : colorMode === 4 ? 4 : (colorMode === 1 || colorMode === 2) ? 1 : 0;
  if (!colorChannels) {
    throw new Error(`暂不支持 ${COLOR_MODES[colorMode] || `模式 ${colorMode}`} PSD 的在线预览，请下载后查看。`);
  }
  if (channels < colorChannels) throw new Error('PSD 通道数量不足以还原图像，文件可能已损坏。');

  let pos = 26;
  // Color mode data (palette for indexed mode).
  ensureRange(view, pos, 4);
  const colorDataLength = view.getUint32(pos, false);
  pos += 4;
  ensureRange(view, pos, colorDataLength);
  const palette = colorMode === 2 ? bytes.subarray(pos, pos + Math.min(colorDataLength, 768)) : null;
  pos += colorDataLength;

  // Image resources.
  ensureRange(view, pos, 4);
  const resourcesLength = view.getUint32(pos, false);
  pos += 4;
  ensureRange(view, pos, resourcesLength);
  pos += resourcesLength;

  // Layer and mask information.
  if (version === 2) {
    ensureRange(view, pos, 8);
    const layerLength = readU64(view, pos);
    pos += 8;
    ensureRange(view, pos, layerLength);
    pos += layerLength;
  } else {
    ensureRange(view, pos, 4);
    const layerLength = view.getUint32(pos, false);
    pos += 4;
    ensureRange(view, pos, layerLength);
    pos += layerLength;
  }

  ensureRange(view, pos, 2);
  const compression = view.getUint16(pos, false);
  pos += 2;
  if (compression !== 0 && compression !== 1) {
    throw new Error('该 PSD 使用了 ZIP 压缩的图像数据，当前暂不支持在线解码，请下载后使用 Photoshop 打开。');
  }

  const alphaIndex = channels === colorChannels + 1 ? colorChannels : -1;
  const neededChannels = [];
  for (let i = 0; i < colorChannels; i += 1) neededChannels.push(i);
  if (alphaIndex >= 0) neededChannels.push(alphaIndex);

  const planeSize = width * height;
  const planes = new Map();
  for (const ch of neededChannels) planes.set(ch, new Uint8Array(planeSize));

  if (compression === 0) {
    const channelBytes = planeSize;
    ensureRange(view, pos, channelBytes * channels, 'PSD 未压缩图像数据不完整，文件可能已损坏。');
    for (const ch of neededChannels) {
      const start = pos + ch * channelBytes;
      planes.get(ch).set(bytes.subarray(start, start + channelBytes));
    }
  } else {
    const countSize = version === 2 ? 4 : 2;
    const tableSize = channels * height * countSize;
    ensureRange(view, pos, tableSize, 'PSD RLE 行长度表不完整，文件可能已损坏。');
    const tableStart = pos;
    let dataCursor = pos + tableSize;
    for (let ch = 0; ch < channels; ch += 1) {
      const plane = planes.get(ch) || null;
      for (let row = 0; row < height; row += 1) {
        const entry = tableStart + (ch * height + row) * countSize;
        const rowLength = countSize === 2 ? view.getUint16(entry, false) : view.getUint32(entry, false);
        ensureRange(view, dataCursor, rowLength, 'PSD RLE 图像数据不完整，文件可能已损坏。');
        if (plane && rowLength > 0) {
          decodePackBitsRow(view, dataCursor, dataCursor + rowLength, width, plane, row * width);
        }
        dataCursor += rowLength;
      }
    }
  }

  const channelData = (ch) => planes.get(ch) || new Uint8Array(planeSize);
  const rgba = new Uint8ClampedArray(planeSize * 4);
  const alphaPlane = alphaIndex >= 0 ? channelData(alphaIndex) : null;

  if (colorMode === 3) {
    const [r, g, b] = [channelData(0), channelData(1), channelData(2)];
    for (let i = 0; i < planeSize; i += 1) {
      const p = i * 4;
      rgba[p] = r[i];
      rgba[p + 1] = g[i];
      rgba[p + 2] = b[i];
      rgba[p + 3] = alphaPlane ? alphaPlane[i] : 255;
    }
  } else if (colorMode === 1) {
    const gray = channelData(0);
    for (let i = 0; i < planeSize; i += 1) {
      const p = i * 4;
      const value = gray[i];
      rgba[p] = value;
      rgba[p + 1] = value;
      rgba[p + 2] = value;
      rgba[p + 3] = alphaPlane ? alphaPlane[i] : 255;
    }
  } else if (colorMode === 4) {
    const [c, m, y, k] = [channelData(0), channelData(1), channelData(2), channelData(3)];
    for (let i = 0; i < planeSize; i += 1) {
      const p = i * 4;
      const kk = 255 - k[i];
      rgba[p] = Math.round(((255 - c[i]) * kk) / 255);
      rgba[p + 1] = Math.round(((255 - m[i]) * kk) / 255);
      rgba[p + 2] = Math.round(((255 - y[i]) * kk) / 255);
      rgba[p + 3] = alphaPlane ? alphaPlane[i] : 255;
    }
  } else {
    if (!palette || palette.length < 3) throw new Error('索引色 PSD 缺少调色板，无法预览。');
    const index = channelData(0);
    const colors = Math.floor(palette.length / 3);
    for (let i = 0; i < planeSize; i += 1) {
      const p = i * 4;
      const idx = Math.min(index[i], colors - 1);
      rgba[p] = palette[idx * 3] || 0;
      rgba[p + 1] = palette[idx * 3 + 1] || 0;
      rgba[p + 2] = palette[idx * 3 + 2] || 0;
      rgba[p + 3] = alphaPlane ? alphaPlane[i] : 255;
    }
  }

  return {
    width,
    height,
    channels,
    depth,
    colorMode,
    modeName: COLOR_MODES[colorMode] || String(colorMode),
    version,
    hasAlpha: alphaIndex >= 0,
    rgba
  };
}
