// 7Z directory index reader: parses the start header and (LZMA-compressed or plain) header,
// then lists file names, sizes, folders and modification times without extracting file data.

import lzmaDecoder from '../vendor/lzma-decoder.js';

const MAX_HEADER_BYTES = 32 * 1024 * 1024;
const MAX_COMPRESSED_HEADER = 16 * 1024 * 1024;

const CODER_LZMA = 0x030101;
const CODER_LZMA2 = 0x21;
const CODER_COPY = 0x00;
const CODER_AES = 0x06f10701;

function readNumber(bytes, state) {
  const first = bytes[state.pos++];
  if (first === undefined) throw new Error('7Z 文件头不完整，文件可能已损坏。');
  let mask = 0x80;
  let value = 0;
  for (let i = 0; i < 8; i += 1) {
    if ((first & mask) === 0) {
      value += (first & (mask - 1)) * 2 ** (8 * i);
      return value;
    }
    const next = bytes[state.pos++];
    if (next === undefined) throw new Error('7Z 文件头不完整，文件可能已损坏。');
    value += next * 2 ** (8 * i);
    mask >>= 1;
  }
  return value;
}

function readBytes(bytes, state, length) {
  if (length < 0 || state.pos + length > bytes.length) throw new Error('7Z 文件头数据不完整，文件可能已损坏。');
  const out = bytes.subarray(state.pos, state.pos + length);
  state.pos += length;
  return out;
}

function skipDigests(bytes, state, count) {
  const allDefined = bytes[state.pos++];
  if (allDefined === undefined) throw new Error('7Z 校验信息不完整。');
  let defined = count;
  if (!allDefined) {
    const bits = readBytes(bytes, state, Math.ceil(count / 8));
    defined = 0;
    for (let i = 0; i < count; i += 1) {
      if (bits[i >> 3] & (0x80 >> (i & 7))) defined += 1;
    }
  }
  readBytes(bytes, state, defined * 4);
}

function parseFolder(bytes, state) {
  const numCoders = readNumber(bytes, state);
  if (!Number.isFinite(numCoders) || numCoders <= 0 || numCoders > 64) throw new Error('7Z 压缩算法信息异常。');
  const coders = [];
  let totalIn = 0;
  let totalOut = 0;
  for (let i = 0; i < numCoders; i += 1) {
    const flags = bytes[state.pos++];
    if (flags === undefined) throw new Error('7Z 编码器信息不完整。');
    const idSize = flags & 0x0f;
    const isComplex = (flags & 0x10) !== 0;
    const hasAttrs = (flags & 0x20) !== 0;
    let id = 0;
    for (let j = 0; j < idSize; j += 1) {
      const b = bytes[state.pos++];
      if (b === undefined) throw new Error('7Z 编码器 ID 不完整。');
      id = id * 256 + b;
    }
    const numIn = isComplex ? readNumber(bytes, state) : 1;
    const numOut = isComplex ? readNumber(bytes, state) : 1;
    let props = new Uint8Array(0);
    if (hasAttrs) {
      const propsSize = readNumber(bytes, state);
      props = readBytes(bytes, state, propsSize);
    }
    totalIn += numIn;
    totalOut += numOut;
    coders.push({ id, numIn, numOut, props });
  }
  const bindPairs = [];
  const bindCount = totalOut - 1;
  for (let i = 0; i < bindCount; i += 1) {
    bindPairs.push({ inIndex: readNumber(bytes, state), outIndex: readNumber(bytes, state) });
  }
  const packedCount = totalIn - bindCount;
  if (packedCount > 1) {
    for (let i = 0; i < packedCount; i += 1) readNumber(bytes, state);
  }
  return { coders, totalIn, totalOut, packedCount };
}

function parsePackInfo(bytes, state) {
  const packPos = readNumber(bytes, state);
  const numPackStreams = readNumber(bytes, state);
  if (numPackStreams > 100000) throw new Error('7Z 打包流数量异常。');
  const packSizes = [];
  while (state.pos < bytes.length) {
    const id = bytes[state.pos++];
    if (id === 0x00) break;
    if (id === 0x09) {
      for (let i = 0; i < numPackStreams; i += 1) packSizes.push(readNumber(bytes, state));
    } else if (id === 0x0a) {
      skipDigests(bytes, state, numPackStreams);
    } else {
      throw new Error(`7Z PackInfo 中出现未知字段 0x${id.toString(16)}。`);
    }
  }
  return { packPos, packSizes };
}

function parseUnpackInfo(bytes, state) {
  const folders = [];
  const unpackSizes = [];
  while (state.pos < bytes.length) {
    const id = bytes[state.pos++];
    if (id === 0x00) break;
    if (id === 0x0b) {
      const numFolders = readNumber(bytes, state);
      if (numFolders > 100000) throw new Error('7Z 文件夹数量异常。');
      const external = bytes[state.pos++];
      if (external !== 0) throw new Error('7Z 使用了外部文件夹定义，暂不支持。');
      for (let i = 0; i < numFolders; i += 1) folders.push(parseFolder(bytes, state));
    } else if (id === 0x0c) {
      for (let i = 0; i < folders.length; i += 1) unpackSizes.push(readNumber(bytes, state));
    } else if (id === 0x0a) {
      skipDigests(bytes, state, folders.length);
    } else {
      throw new Error(`7Z UnpackInfo 中出现未知字段 0x${id.toString(16)}。`);
    }
  }
  return { folders, unpackSizes };
}

function parseSubStreamsInfo(bytes, state, folders, unpackSizes) {
  const numStreams = folders.map(() => 1);
  const explicitSizes = [];
  let hasSizes = false;
  let digestCount = null;
  while (state.pos < bytes.length) {
    const id = bytes[state.pos++];
    if (id === 0x00) break;
    if (id === 0x0d) {
      for (let i = 0; i < folders.length; i += 1) numStreams[i] = readNumber(bytes, state);
    } else if (id === 0x09) {
      hasSizes = true;
      for (let i = 0; i < folders.length; i += 1) {
        const count = numStreams[i];
        for (let j = 0; j < Math.max(0, count - 1); j += 1) explicitSizes.push(readNumber(bytes, state));
      }
    } else if (id === 0x0a) {
      if (digestCount === null) digestCount = numStreams.reduce((sum, n) => sum + n, 0);
      skipDigests(bytes, state, digestCount);
    } else {
      throw new Error(`7Z SubStreamsInfo 中出现未知字段 0x${id.toString(16)}。`);
    }
  }
  const sizes = [];
  let explicitIndex = 0;
  for (let i = 0; i < folders.length; i += 1) {
    const count = numStreams[i];
    if (!count) continue;
    const folderSize = unpackSizes[i] || 0;
    if (count === 1) {
      sizes.push(folderSize);
      continue;
    }
    let sum = 0;
    for (let j = 0; j < count - 1; j += 1) {
      const size = explicitSizes[explicitIndex++] || 0;
      sizes.push(size);
      sum += size;
    }
    sizes.push(Math.max(0, folderSize - sum));
  }
  return sizes;
}

function parseStreamsInfo(bytes, state) {
  let packPos = 0;
  let packSizes = [];
  let folders = [];
  let unpackSizes = [];
  let streamSizes = [];
  let sawSubStreams = false;
  while (state.pos < bytes.length) {
    const id = bytes[state.pos++];
    if (id === 0x00) break;
    if (id === 0x06) {
      const pack = parsePackInfo(bytes, state);
      packPos = pack.packPos;
      packSizes = pack.packSizes;
    } else if (id === 0x07) {
      const unpack = parseUnpackInfo(bytes, state);
      folders = unpack.folders;
      unpackSizes = unpack.unpackSizes;
    } else if (id === 0x08) {
      streamSizes = parseSubStreamsInfo(bytes, state, folders, unpackSizes);
      sawSubStreams = true;
    } else {
      throw new Error(`7Z StreamsInfo 中出现未知字段 0x${id.toString(16)}。`);
    }
  }
  if (!sawSubStreams) streamSizes = [...unpackSizes];
  return { packPos, packSizes, folders, unpackSizes, streamSizes };
}

function readUtf16Names(bytes, count) {
  const names = [];
  let pos = 0;
  for (let i = 0; i < count; i += 1) {
    let name = '';
    while (pos + 1 < bytes.length) {
      const code = bytes[pos] | (bytes[pos + 1] << 8);
      pos += 2;
      if (code === 0) break;
      name += String.fromCharCode(code);
    }
    names.push(name);
  }
  return names;
}

function parseBitVector(bytes, count) {
  const bits = new Array(count).fill(false);
  for (let i = 0; i < count; i += 1) {
    const byte = bytes[i >> 3];
    if (byte === undefined) break;
    bits[i] = (byte & (0x80 >> (i & 7))) !== 0;
  }
  return bits;
}

function parseFilesInfo(bytes, state, numStreamSizes) {
  const numFiles = readNumber(bytes, state);
  if (numFiles > 200000) throw new Error('7Z 文件数量过多，无法在线预览目录。');
  const names = new Array(numFiles).fill('');
  let emptyStream = null;
  let emptyFileBits = null;
  const mtimes = new Array(numFiles).fill(null);
  while (state.pos < bytes.length) {
    const id = bytes[state.pos++];
    if (id === 0x00) break;
    const size = readNumber(bytes, state);
    const propStart = state.pos;
    const propEnd = propStart + size;
    if (propEnd > bytes.length) throw new Error('7Z FilesInfo 属性数据不完整。');
    const prop = bytes.subarray(propStart, propEnd);
    if (id === 0x0e) {
      emptyStream = parseBitVector(prop, numFiles);
    } else if (id === 0x0f && emptyStream) {
      const emptyCount = emptyStream.filter(Boolean).length;
      emptyFileBits = parseBitVector(prop, emptyCount);
    } else if (id === 0x11) {
      const external = prop[0];
      if (external === 0) {
        const list = readUtf16Names(prop.subarray(1), numFiles);
        for (let i = 0; i < numFiles; i += 1) names[i] = list[i] || '';
      } else {
        throw new Error('7Z 文件名存储在外部流中，暂不支持。');
      }
    } else if (id === 0x14) {
      let p = 0;
      if (p < prop.length) {
        const allDefined = prop[p++];
        let defined = new Array(numFiles).fill(true);
        if (!allDefined) {
          const bitsBytes = prop.subarray(p, p + Math.ceil(numFiles / 8));
          p += Math.ceil(numFiles / 8);
          defined = parseBitVector(bitsBytes, numFiles);
        }
        const external = prop[p++];
        if (external === 0) {
          const view = new DataView(prop.buffer, prop.byteOffset, prop.byteLength);
          for (let i = 0; i < numFiles; i += 1) {
            if (!defined[i]) continue;
            if (p + 8 > prop.length) break;
            const fileTime = view.getBigUint64(p, true);
            p += 8;
            const ms = Number(fileTime / 10000n) - 11644473600000;
            if (Number.isFinite(ms) && ms > 0 && ms < 4102444800000) mtimes[i] = new Date(ms);
          }
        }
      }
    }
    state.pos = propEnd;
  }
  const entries = [];
  let emptyIndex = 0;
  let streamIndex = 0;
  for (let i = 0; i < numFiles; i += 1) {
    const rawName = names[i] || `文件_${i + 1}`;
    const name = rawName.replace(/\\/g, '/').replace(/^\/+/, '');
    const date = mtimes[i]
      ? `${mtimes[i].getFullYear()}-${String(mtimes[i].getMonth() + 1).padStart(2, '0')}-${String(mtimes[i].getDate()).padStart(2, '0')} ${String(mtimes[i].getHours()).padStart(2, '0')}:${String(mtimes[i].getMinutes()).padStart(2, '0')}`
      : '';
    if (emptyStream && emptyStream[i]) {
      const isEmptyFile = emptyFileBits ? !!emptyFileBits[emptyIndex] : false;
      emptyIndex += 1;
      entries.push({
        name: name.replace(/\/+$/, ''),
        size: 0,
        compressedSize: null,
        method: '7z',
        encrypted: false,
        isDir: !isEmptyFile,
        date
      });
    } else {
      const size = streamIndex < numStreamSizes.length ? numStreamSizes[streamIndex] : null;
      streamIndex += 1;
      entries.push({
        name,
        size,
        compressedSize: null,
        method: '7z',
        encrypted: false,
        isDir: false,
        date
      });
    }
  }
  return entries;
}

function decodeLzmaHeader(props, unpackSize, compressed) {
  if (props.length < 5) return Promise.reject(new Error('7Z 的 LZMA 属性不完整。'));
  if (unpackSize <= 0 || unpackSize > MAX_HEADER_BYTES) return Promise.reject(new Error('7Z 文件头解压大小异常。'));
  const input = new Uint8Array(13 + compressed.length);
  input.set(props.subarray(0, 5), 0);
  const view = new DataView(input.buffer);
  view.setBigUint64(5, BigInt(unpackSize), true);
  input.set(compressed, 13);
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error('7Z 文件头 LZMA 解码超时，请下载后查看。'));
    }, 12000);
    try {
      lzmaDecoder.decompress(input, (result, error) => {
        clearTimeout(timer);
        if (settled) return;
        settled = true;
        if (error) {
          reject(new Error('7Z 文件头 LZMA 解码失败，文件可能已损坏。'));
          return;
        }
        if (result instanceof Uint8Array) resolve(result);
        else if (Array.isArray(result)) resolve(Uint8Array.from(result));
        else resolve(new Uint8Array(result || []));
      });
    } catch {
      clearTimeout(timer);
      if (!settled) {
        settled = true;
        reject(new Error('7Z 文件头 LZMA 解码失败，文件可能已损坏。'));
      }
    }
  });
}

async function decodeEncodedHeader(fileBytes, encodedDescriptor) {
  const state = { pos: 1 };
  const streams = parseStreamsInfo(encodedDescriptor, state);
  if (!streams.folders.length || !streams.packSizes.length) throw new Error('7Z 压缩文件头缺少数据流信息。');
  if (streams.folders.length > 1) throw new Error('7Z 压缩文件头包含多个文件夹，暂不支持解析。');
  const folder = streams.folders[0];
  if (folder.coders.length !== 1) throw new Error('7Z 压缩文件头使用了复合编码链，暂不支持解析。');
  const coder = folder.coders[0];
  if (coder.id === CODER_AES) throw new Error('该 7Z 压缩包已加密，无法读取文件列表，请下载后使用解压软件打开。');
  if (coder.id !== CODER_LZMA && coder.id !== CODER_COPY) {
    const label = coder.id === CODER_LZMA2 ? 'LZMA2' : `0x${coder.id.toString(16)}`;
    throw new Error(`7Z 文件头使用了暂不支持的压缩算法（${label}），请下载后查看。`);
  }
  const unpackSize = streams.unpackSizes[0] || folderUnpackSizeFallback(streams);
  const compressedSize = streams.packSizes[0];
  if (compressedSize > MAX_COMPRESSED_HEADER) throw new Error('7Z 压缩文件头过大，已跳过在线解析。');
  const start = 32 + streams.packPos;
  if (start < 32 || start + compressedSize > 32 + Number(fileBytes.length)) throw new Error('7Z 压缩文件头位置异常，文件可能已损坏。');
  const compressed = fileBytes.subarray(start, start + compressedSize);
  let decoded;
  if (coder.id === CODER_COPY) {
    decoded = new Uint8Array(compressed);
  } else {
    decoded = await decodeLzmaHeader(coder.props, unpackSize, compressed);
  }
  if (!decoded.length || decoded[0] !== 0x01) throw new Error('7Z 文件头解码结果异常，文件可能已损坏。');
  return decoded;
}

function folderUnpackSizeFallback(streams) {
  return streams.streamSizes[0] || 0;
}

async function parseHeaderBytes(headerBytes, fileBytes) {
  if (!headerBytes.length) return [];
  let current = headerBytes;
  let guard = 0;
  while (current[0] === 0x17 && guard < 2) {
    guard += 1;
    current = await decodeEncodedHeader(fileBytes, current);
  }
  if (current[0] !== 0x01) throw new Error('7Z 文件头标识无效，文件可能已损坏。');
  const state = { pos: 1 };
  let mainStreams = null;
  let entries = [];
  while (state.pos < current.length) {
    const id = current[state.pos++];
    if (id === 0x00) break;
    if (id === 0x02) {
      // ArchiveProperties: sequence of property blocks terminated by 0x00.
      while (state.pos < current.length) {
        const propId = current[state.pos++];
        if (propId === 0x00) break;
        const size = readNumber(current, state);
        readBytes(current, state, size);
      }
    } else if (id === 0x03) {
      parseStreamsInfo(current, state); // AdditionalStreamsInfo, not needed for names
    } else if (id === 0x04) {
      mainStreams = parseStreamsInfo(current, state);
    } else if (id === 0x05) {
      entries = parseFilesInfo(current, state, mainStreams?.streamSizes || []);
    } else {
      throw new Error(`7Z 文件头中出现未知字段 0x${id.toString(16)}。`);
    }
  }
  return entries;
}

export async function parse7zArchive(bytes) {
  if (!bytes || bytes.length < 32) throw new Error('7Z 文件内容不完整，文件可能已损坏。');
  const sig = [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c];
  for (let i = 0; i < sig.length; i += 1) {
    if (bytes[i] !== sig[i]) throw new Error('不是有效的 7Z 压缩包，或文件已损坏。');
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const nextHeaderOffset = Number(view.getBigUint64(12, true));
  const nextHeaderSize = Number(view.getBigUint64(20, true));
  if (!Number.isFinite(nextHeaderOffset) || !Number.isFinite(nextHeaderSize) || nextHeaderSize < 0) {
    throw new Error('7Z 起始头信息异常，文件可能已损坏。');
  }
  if (nextHeaderSize === 0) {
    return {
      kind: '7z',
      kindLabel: '7Z',
      entries: [],
      compressedSize: bytes.length,
      hasCompressedSizes: false,
      truncated: false,
      notes: ['该 7Z 压缩包为空归档，没有文件条目。']
    };
  }
  if (nextHeaderSize > MAX_HEADER_BYTES) throw new Error('7Z 文件头过大，已跳过在线解析，请下载后查看。');
  const start = 32 + nextHeaderOffset;
  if (start < 32 || start + nextHeaderSize > bytes.length) throw new Error('7Z 文件头位置超出文件范围，文件可能已损坏。');
  const nextHeader = bytes.subarray(start, start + nextHeaderSize);
  const entries = await parseHeaderBytes(nextHeader, bytes);
  return {
    kind: '7z',
    kindLabel: '7Z',
    entries,
    compressedSize: bytes.length,
    hasCompressedSizes: false,
    truncated: false,
    notes: entries.length ? [] : ['该 7Z 压缩包内没有可列出的文件条目。']
  };
}
