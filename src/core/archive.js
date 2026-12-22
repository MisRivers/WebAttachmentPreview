// Archive index readers: ZIP central directory, TAR headers and GZip (single file or TAR.GZ).
// Only directory metadata is parsed; files are never extracted or executed in the page.

import Bunzip from 'seek-bzip';
import xzDecompress from 'xz-decompress';
import { Buffer as BufferPolyfill } from 'buffer';
import { parseRarArchive } from './rar.js';
import { parse7zArchive } from './7z.js';

const MAX_ENTRIES = 20000;
const MAX_GUNZIP_BYTES = 128 * 1024 * 1024;
const MAX_DECOMPRESSED_BYTES = 128 * 1024 * 1024;

function decodeName(bytes, preferUtf8 = false) {
  if (preferUtf8) {
    try {
      return new TextDecoder('utf-8').decode(bytes);
    } catch {
      // fall through
    }
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    // not valid UTF-8 (e.g. Windows ZIP created with GBK filenames)
  }
  try {
    return new TextDecoder('gb18030').decode(bytes);
  } catch {
    return new TextDecoder('latin1').decode(bytes);
  }
}

function readU64(view, offset) {
  const high = view.getUint32(offset, true);
  const low = view.getUint32(offset + 4, true);
  if (high > 0x1fffff) return Number.MAX_SAFE_INTEGER;
  return high * 4294967296 + low;
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

function formatDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function zipDosDate(dateBits, timeBits) {
  const year = 1980 + ((dateBits >> 9) & 0x7f);
  const month = ((dateBits >> 5) & 0x0f) || 1;
  const day = (dateBits & 0x1f) || 1;
  const hour = (timeBits >> 11) & 0x1f;
  const minute = (timeBits >> 5) & 0x3f;
  const second = (timeBits & 0x1f) * 2;
  return `${year}-${pad2(month)}-${pad2(day)} ${pad2(hour)}:${pad2(minute)}${second ? `:${pad2(second)}` : ''}`;
}

function cleanArchiveName(name) {
  return String(name || '')
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '')
    .replace(/[\u0000-\u001f]/g, '');
}

function parseZipExtra(extraBytes, view, extraOffset, entry) {
  let pos = 0;
  while (pos + 4 <= extraBytes.length) {
    const id = view.getUint16(extraOffset + pos, true);
    const size = view.getUint16(extraOffset + pos + 2, true);
    pos += 4;
    if (pos + size > extraBytes.length) break;
    if (id === 0x0001) {
      let field = extraOffset + pos;
      const end = field + size;
      if (entry._needUncomp && field + 8 <= end) {
        entry.size = readU64(view, field);
        field += 8;
      }
      if (entry._needComp && field + 8 <= end) {
        entry.compressedSize = readU64(view, field);
        field += 8;
      }
      if (entry._needOffset && field + 8 <= end) {
        entry._localOffset = readU64(view, field);
      }
    }
    pos += size;
  }
}

export function parseZipArchive(bytes) {
  if (!bytes || bytes.length < 22) throw new Error('ZIP 文件内容不完整，文件可能已损坏。');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const minPos = Math.max(0, bytes.length - 66560);
  let eocd = -1;
  for (let pos = bytes.length - 22; pos >= minPos; pos -= 1) {
    if (view.getUint32(pos, true) === 0x06054b50) {
      const commentLen = view.getUint16(pos + 20, true);
      if (pos + 22 + commentLen <= bytes.length) {
        eocd = pos;
        break;
      }
    }
  }
  if (eocd < 0) throw new Error('不是有效的 ZIP 压缩包，或文件已损坏。');

  let totalEntries = view.getUint16(eocd + 10, true);
  let cdSize = view.getUint32(eocd + 12, true);
  let cdOffset = view.getUint32(eocd + 16, true);
  if (totalEntries === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) {
    const locator = eocd - 20;
    if (locator >= 0 && view.getUint32(locator, true) === 0x07064b50) {
      const z64Offset = readU64(view, locator + 8);
      if (z64Offset + 56 <= bytes.length && view.getUint32(z64Offset, true) === 0x06064b50) {
        totalEntries = readU64(view, z64Offset + 32);
        cdSize = readU64(view, z64Offset + 40);
        cdOffset = readU64(view, z64Offset + 48);
      }
    }
  }
  if (!Number.isFinite(cdOffset) || !Number.isFinite(cdSize) || cdSize < 0 || cdOffset < 0) {
    throw new Error('ZIP 中央目录损坏，无法读取文件列表。');
  }

  // Handle archives with a prepended self-extractor stub.
  let base = 0;
  if (cdOffset + cdSize > eocd) {
    base = eocd - cdOffset - cdSize;
    if (base < 0) base = 0;
  }
  const cdStart = cdOffset + base;
  if (cdStart < 0 || cdStart + cdSize > bytes.length) throw new Error('ZIP 中央目录位置异常，文件可能已损坏。');

  const entries = [];
  let pos = cdStart;
  const cdEnd = Math.min(bytes.length, cdStart + cdSize);
  let truncated = false;
  while (pos + 46 <= cdEnd && entries.length < MAX_ENTRIES) {
    if (view.getUint32(pos, true) !== 0x02014b50) break;
    const flags = view.getUint16(pos + 8, true);
    const method = view.getUint16(pos + 10, true);
    const timeBits = view.getUint16(pos + 12, true);
    const dateBits = view.getUint16(pos + 14, true);
    const compressedSize = view.getUint32(pos + 20, true);
    const uncompressedSize = view.getUint32(pos + 24, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const externalAttrs = view.getUint32(pos + 38, true);
    const localOffset = view.getUint32(pos + 42, true);
    const headerEnd = pos + 46 + nameLen + extraLen + commentLen;
    if (headerEnd > cdEnd) {
      truncated = true;
      break;
    }
    const name = cleanArchiveName(decodeName(bytes.subarray(pos + 46, pos + 46 + nameLen), !!(flags & 0x0800)));
    const entry = {
      name,
      size: uncompressedSize,
      compressedSize,
      method,
      encrypted: !!(flags & 0x0001),
      isDir: false,
      date: zipDosDate(dateBits, timeBits),
      _needUncomp: uncompressedSize === 0xffffffff,
      _needComp: compressedSize === 0xffffffff,
      _needOffset: localOffset === 0xffffffff,
      _localOffset: localOffset
    };
    if (extraLen > 0) {
      try {
        parseZipExtra(bytes.subarray(pos + 46 + nameLen, pos + 46 + nameLen + extraLen), view, pos + 46 + nameLen, entry);
      } catch {
        // ignore malformed extra fields; listing can still continue
      }
    }
    entry.isDir = name.endsWith('/') || ((externalAttrs & 0x10) !== 0 && entry.size === 0);
    delete entry._needUncomp;
    delete entry._needComp;
    delete entry._needOffset;
    delete entry._localOffset;
    if (name) entries.push(entry);
    else truncated = true;
    pos = headerEnd;
  }
  if (entries.length >= MAX_ENTRIES && pos < cdEnd) truncated = true;
  if (!entries.length) throw new Error('ZIP 压缩包内没有可列出的文件条目。');

  return {
    kind: 'zip',
    kindLabel: 'ZIP',
    entries,
    compressedSize: bytes.length,
    hasCompressedSizes: true,
    truncated
  };
}

function tarString(bytes, start, length) {
  let end = start;
  const limit = start + length;
  while (end < limit && bytes[end] !== 0) end += 1;
  return decodeName(bytes.subarray(start, end));
}

function parseTarNumber(bytes, start, length) {
  if (bytes[start] & 0x80) {
    let value = 0;
    for (let i = 1; i < length; i += 1) value = value * 256 + bytes[start + i];
    return value;
  }
  let text = '';
  for (let i = 0; i < length; i += 1) {
    const ch = bytes[start + i];
    if (ch === 0) break;
    text += String.fromCharCode(ch);
  }
  text = text.trim();
  if (!text) return 0;
  const value = parseInt(text, 8);
  return Number.isFinite(value) ? value : 0;
}

function tarHeaderChecksum(bytes, offset) {
  const stored = parseTarNumber(bytes, offset + 148, 8);
  if (!stored) return false;
  let sum = 0;
  for (let i = 0; i < 512; i += 1) {
    const unsigned = i >= 148 && i < 156 ? 32 : bytes[offset + i];
    sum += unsigned;
  }
  return sum === stored;
}

function isTarBytes(bytes) {
  if (!bytes || bytes.length < 512) return false;
  const name = tarString(bytes, 0, 100).trim();
  if (!name) return false;
  const magic = tarString(bytes, 257, 6);
  return (magic.startsWith('ustar') || tarHeaderChecksum(bytes, 0)) && tarHeaderChecksum(bytes, 0);
}

export function parseTarArchive(bytes, kindLabel = 'TAR') {
  if (!bytes || bytes.length < 512) throw new Error('TAR 归档内容不完整，文件可能已损坏。');
  if (!isTarBytes(bytes)) throw new Error('不是有效的 TAR 归档，或文件已损坏。');
  const entries = [];
  let pos = 0;
  let pendingName = '';
  let pendingPaxPath = '';
  let truncated = false;
  while (pos + 512 <= bytes.length && entries.length < MAX_ENTRIES) {
    let allZero = true;
    for (let i = 0; i < 512; i += 1) {
      if (bytes[pos + i] !== 0) {
        allZero = false;
        break;
      }
    }
    if (allZero) break;
    if (!tarHeaderChecksum(bytes, pos)) {
      if (entries.length) {
        truncated = true;
        break;
      }
      throw new Error('TAR 归档文件头校验失败，文件可能已损坏。');
    }
    let name = tarString(bytes, pos, 100);
    const prefix = tarString(bytes, pos + 345, 155);
    if (prefix) name = `${prefix}/${name}`;
    const size = parseTarNumber(bytes, pos + 124, 12);
    const mtime = parseTarNumber(bytes, pos + 136, 12);
    const type = String.fromCharCode(bytes[pos + 156] || 0x30);
    const dataStart = pos + 512;
    const dataEnd = dataStart + size;
    if (!Number.isFinite(size) || size < 0 || dataEnd > bytes.length) throw new Error('TAR 归档数据不完整，文件可能已损坏。');
    const nextPos = dataStart + Math.ceil(size / 512) * 512;

    if (type === 'L' || type === 'K') {
      if (type === 'L') pendingName = decodeName(bytes.subarray(dataStart, dataEnd)).replace(/\0+$/, '');
      pos = nextPos;
      continue;
    }
    if (type === 'x' || type === 'g') {
      if (type === 'x') {
        const text = decodeName(bytes.subarray(dataStart, dataEnd));
        const match = /(?:^|\n)\d+ path=([^\n]+)\n/.exec(text);
        if (match) pendingPaxPath = match[1];
      }
      pos = nextPos;
      continue;
    }
    if (pendingName) name = pendingName;
    if (pendingPaxPath) name = pendingPaxPath;
    pendingName = '';
    pendingPaxPath = '';

    const isDir = type === '5' || name.endsWith('/');
    const clean = cleanArchiveName(name).replace(/\/+$/, '');
    if (clean) {
      entries.push({
        name: clean,
        size: isDir ? 0 : size,
        compressedSize: null,
        method: 'tar',
        encrypted: false,
        isDir,
        date: mtime ? formatDate(new Date(mtime * 1000)) : ''
      });
    }
    pos = nextPos;
  }
  if (!entries.length) throw new Error('TAR 归档为空，或其中没有文件条目。');
  return {
    kind: 'tar',
    kindLabel,
    entries,
    compressedSize: null,
    hasCompressedSizes: false,
    truncated
  };
}

function readGzipHeader(bytes) {
  if (!bytes || bytes.length < 18 || bytes[0] !== 0x1f || bytes[1] !== 0x8b) {
    throw new Error('不是有效的 GZip 文件，或文件已损坏。');
  }
  if (bytes[2] !== 8) throw new Error('该 GZip 使用了不支持的压缩算法。');
  const flags = bytes[3];
  let pos = 10;
  if (flags & 0x04) {
    if (pos + 2 > bytes.length) return { name: '', isize: 0 };
    const extraLen = bytes[pos] | (bytes[pos + 1] << 8);
    pos += 2 + extraLen;
  }
  let name = '';
  if (flags & 0x08) {
    let end = pos;
    while (end < bytes.length && bytes[end] !== 0) end += 1;
    name = decodeName(bytes.subarray(pos, end));
    pos = end + 1;
  }
  if (flags & 0x10) {
    let end = pos;
    while (end < bytes.length && bytes[end] !== 0) end += 1;
    pos = end + 1;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const isize = view.getUint32(bytes.length - 4, true);
  return { name, isize };
}

export async function gunzipBytes(bytes, maxBytes = MAX_GUNZIP_BYTES) {
  if (typeof DecompressionStream !== 'function') {
    throw new Error('当前浏览器不支持 GZip 在线解压，请下载后查看压缩包内容。');
  }
  let stream;
  try {
    const blob = new Blob([bytes]);
    const source = typeof blob.stream === 'function'
      ? blob.stream()
      : new Response(blob).body;
    stream = source.pipeThrough(new DecompressionStream('gzip'));
  } catch {
    throw new Error('GZip 数据无法解压，文件可能已损坏。');
  }
  const reader = stream.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        try {
          await reader.cancel();
        } catch {
          // ignore
        }
        throw new Error(`GZip 解压后内容超过 ${Math.round(maxBytes / 1024 / 1024)} MB，已跳过在线展开，请下载后查看。`);
      }
      chunks.push(value);
    }
  } catch (error) {
    if (error && /已跳过在线展开/.test(error.message || '')) throw error;
    throw new Error('GZip 数据解压失败，文件可能已损坏。');
  }
  const output = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return output;
}

function contentNameFromGz(fileName) {
  const value = String(fileName || '').replace(/\\/g, '/');
  const base = value.split('/').pop() || value;
  return base.replace(/\.(?:tar\.gz|tgz)$/i, '.tar').replace(/\.gz$/i, '') || '解压内容';
}

export async function parseGzipArchive(bytes, fileName) {
  const header = readGzipHeader(bytes);
  if (typeof DecompressionStream !== 'function') {
    return {
      kind: 'gz',
      kindLabel: 'GZ',
      entries: [{
        name: header.name || contentNameFromGz(fileName),
        size: header.isize || null,
        compressedSize: bytes.length,
        method: 'gzip',
        encrypted: false,
        isDir: false,
        date: ''
      }],
      compressedSize: bytes.length,
      hasCompressedSizes: true,
      truncated: false,
      notes: ['当前浏览器不支持在线解压 GZip，仅显示压缩包基本信息。']
    };
  }
  const decompressed = await gunzipBytes(bytes);
  if (isTarBytes(decompressed)) {
    const tar = parseTarArchive(decompressed, 'TAR.GZ');
    tar.kind = 'tar.gz';
    tar.compressedSize = bytes.length;
    tar.notes = [`已在浏览器内解压并读取 TAR.GZ 目录索引（解压后 ${decompressed.length} 字节，仅解析目录，不解压到磁盘）。`];
    return tar;
  }
  const name = header.name || contentNameFromGz(fileName);
  return {
    kind: 'gz',
    kindLabel: 'GZ',
    entries: [{
      name,
      size: decompressed.length,
      compressedSize: bytes.length,
      method: 'gzip',
      encrypted: false,
      isDir: false,
      date: ''
    }],
    compressedSize: bytes.length,
    hasCompressedSizes: true,
    truncated: false,
    notes: ['已读取 GZip 内的单个文件信息；请下载后解压查看完整内容。']
  };
}

function contentNameFromSuffix(fileName, pattern) {
  const value = String(fileName || '').replace(/\\/g, '/');
  const base = value.split('/').pop() || value;
  return base.replace(pattern, '') || '解压内容';
}

function buildDecompressedArchive(decompressed, compressedLength, fileName, options) {
  if (isTarBytes(decompressed)) {
    const tar = parseTarArchive(decompressed, options.tarLabel);
    tar.kind = options.tarKind;
    tar.badge = options.badge;
    tar.compressedSize = compressedLength;
    tar.notes = [
      `已在浏览器内解压并读取 ${options.tarLabel} 目录索引（解压后 ${decompressed.length} 字节，仅解析目录，不解压到磁盘）。`
    ];
    return tar;
  }
  const name = contentNameFromSuffix(fileName, options.suffixPattern);
  return {
    kind: options.singleKind,
    kindLabel: options.singleLabel,
    badge: options.badge,
    entries: [{
      name,
      size: decompressed.length,
      compressedSize: compressedLength,
      method: options.method,
      encrypted: false,
      isDir: false,
      date: ''
    }],
    compressedSize: compressedLength,
    hasCompressedSizes: true,
    truncated: false,
    notes: [`已解压 ${options.singleLabel} 单文件（解压后 ${decompressed.length} 字节），仅展示文件信息；请下载后查看完整内容。`]
  };
}

function decodeBzip2Sync(bytes) {
  const decoder = Bunzip && typeof Bunzip.decode === 'function' ? Bunzip : Bunzip?.default;
  if (!decoder || typeof decoder.decode !== 'function') throw new Error('当前环境缺少 BZip2 解码器，无法在线解压。');
  if (bytes.length > 64 * 1024 * 1024) throw new Error('BZip2 压缩包过大，已跳过在线解压，请下载后查看。');
  const previousBuffer = globalThis.Buffer;
  let injected = false;
  if (typeof globalThis.Buffer === 'undefined') {
    globalThis.Buffer = BufferPolyfill;
    injected = true;
  }
  try {
    const result = decoder.decode(BufferPolyfill.from(bytes));
    if (result.length > MAX_DECOMPRESSED_BYTES) {
      throw new Error('BZip2 解压后内容超过 128 MB，已跳过在线展开，请下载后查看。');
    }
    return result instanceof Uint8Array ? result : new Uint8Array(result);
  } catch (error) {
    if (error && /超过 128 MB/.test(error.message || '')) throw error;
    throw new Error('BZip2 数据解压失败，文件可能已损坏。');
  } finally {
    if (injected) {
      try {
        delete globalThis.Buffer;
      } catch {
        globalThis.Buffer = previousBuffer;
      }
    }
  }
}

function getXzStreamClass() {
  const candidates = [xzDecompress?.XzReadableStream, xzDecompress?.default?.XzReadableStream];
  return candidates.find((value) => typeof value === 'function');
}

async function decodeXzStream(bytes) {
  const XzReadableStream = getXzStreamClass();
  if (!XzReadableStream) throw new Error('当前环境缺少 XZ 解码器，无法在线解压，请下载后查看。');
  let stream;
  try {
    const blob = new Blob([bytes]);
    const source = typeof blob.stream === 'function' ? blob.stream() : new Response(blob).body;
    stream = new XzReadableStream(source);
  } catch (error) {
    if (error && /WebAssembly|wasm|CompileError/i.test(String(error.message || error))) {
      throw new Error('当前页面的内容安全策略（CSP）禁止 WebAssembly，无法在线解压 XZ 压缩包，请下载后查看。');
    }
    throw new Error('XZ 数据无法解压，文件可能已损坏。');
  }
  const reader = stream.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_DECOMPRESSED_BYTES) {
        try {
          await reader.cancel();
        } catch {
          // ignore
        }
        throw new Error('XZ 解压后内容超过 128 MB，已跳过在线展开，请下载后查看。');
      }
      chunks.push(value);
    }
  } catch (error) {
    if (error && /超过 128 MB/.test(error.message || '')) throw error;
    if (error && /WebAssembly|wasm|CompileError|magic word/i.test(String(error.message || error))) {
      throw new Error('当前页面的内容安全策略（CSP）或环境限制了 WebAssembly，无法在线解压 XZ 压缩包，请下载后查看。');
    }
    throw new Error('XZ 数据解压失败，文件可能已损坏。');
  }
  const output = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return output;
}

export async function parseBzip2Archive(bytes, fileName) {
  if (!bytes || bytes.length < 4 || bytes[0] !== 0x42 || bytes[1] !== 0x5a || bytes[2] !== 0x68) {
    throw new Error('不是有效的 BZip2 压缩包，或文件已损坏。');
  }
  const decompressed = decodeBzip2Sync(bytes);
  return buildDecompressedArchive(decompressed, bytes.length, fileName, {
    singleKind: 'bz2',
    singleLabel: 'BZ2',
    tarKind: 'tar.bz2',
    tarLabel: 'TAR.BZ2',
    badge: 'BZ2',
    method: 'bzip2',
    suffixPattern: /\.(?:tar\.bz2|tbz2?|bz2)$/i
  });
}

export async function parseXzArchive(bytes, fileName) {
  if (!bytes || bytes.length < 12 || bytes[0] !== 0xfd || bytes[1] !== 0x37 || bytes[2] !== 0x7a || bytes[3] !== 0x58 || bytes[4] !== 0x5a || bytes[5] !== 0x00) {
    throw new Error('不是有效的 XZ 压缩包，或文件已损坏。');
  }
  if (bytes.length > 64 * 1024 * 1024) throw new Error('XZ 压缩包过大，已跳过在线解压，请下载后查看。');
  const decompressed = await decodeXzStream(bytes);
  return buildDecompressedArchive(decompressed, bytes.length, fileName, {
    singleKind: 'xz',
    singleLabel: 'XZ',
    tarKind: 'tar.xz',
    tarLabel: 'TAR.XZ',
    badge: 'XZ',
    method: 'xz',
    suffixPattern: /\.(?:tar\.xz|txz|xz)$/i
  });
}

function parseDwfArchive(bytes) {
  if (!bytes || bytes.length < 22 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    throw new Error('该 DWF 不是受支持的 ZIP / DWFx 图纸包，或文件已损坏。请下载后使用 Autodesk 查看器打开。');
  }
  const zip = parseZipArchive(bytes);
  return {
    ...zip,
    kind: 'dwf',
    kindLabel: 'DWF',
    badge: 'DWF',
    notes: ['DWF / DWFx 为 ZIP 图纸包容器，当前仅展示包内目录结构，不解析内部 W2D / XPS 矢量图纸；请下载后使用 Autodesk 查看器打开完整图纸。']
  };
}

export async function loadArchiveIndex(ext, bytes, fileName) {
  const key = String(ext || '').toLowerCase();
  if (key === 'zip') return parseZipArchive(bytes);
  if (key === 'tar') return parseTarArchive(bytes);
  if (key === 'rar') return parseRarArchive(bytes);
  if (key === '7z') return parse7zArchive(bytes);
  if (key === 'bz2') return parseBzip2Archive(bytes, fileName);
  if (key === 'xz') return parseXzArchive(bytes, fileName);
  if (key === 'dwf') return parseDwfArchive(bytes);
  if (key === 'gz' || key === 'tgz') {
    if (key === 'tgz') {
      readGzipHeader(bytes);
      const decompressed = await gunzipBytes(bytes);
      if (isTarBytes(decompressed)) {
        const tar = parseTarArchive(decompressed, 'TGZ');
        tar.kind = 'tar.gz';
        tar.badge = 'TGZ';
        tar.compressedSize = bytes.length;
        tar.notes = ['已在浏览器内解压并读取 TGZ 目录索引（仅解析目录，不解压到磁盘）。'];
        return tar;
      }
    }
    return parseGzipArchive(bytes, fileName);
  }
  throw new Error(`暂不支持解析 .${key} 压缩包。`);
}
