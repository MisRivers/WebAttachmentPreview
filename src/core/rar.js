// RAR4 / RAR5 directory index parser (no decompression).
// Reads file headers sequentially so RAR archives can show names, sizes, dates and folders.

function u16(view, offset) {
  return view.getUint16(offset, true);
}

function u32(view, offset) {
  return view.getUint32(offset, true);
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

function decodeRarName(bytes, unicode) {
  if (!unicode) {
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
      // fall through to legacy encoding
    }
    try {
      return new TextDecoder('gb18030').decode(bytes);
    } catch {
      return new TextDecoder('latin1').decode(bytes);
    }
  }
  // RAR4 "unicode" filenames use a custom compression scheme; many writers also emit usable
  // UTF-8 or ANSI bytes. Try UTF-8 first, then legacy decoding as a best effort.
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    try {
      return new TextDecoder('gb18030').decode(bytes);
    } catch {
      return new TextDecoder('latin1').decode(bytes);
    }
  }
}

function cleanName(name) {
  return String(name || '')
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '')
    .replace(/[\u0000-\u001f]/g, '')
    .replace(/\/+$/, '');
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

function formatDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function parseRar4(bytes, view) {
  const entries = [];
  let pos = 7;
  let truncated = false;
  while (pos + 7 <= bytes.length) {
    const type = bytes[pos + 2];
    const flags = u16(view, pos + 3);
    const headSize = u16(view, pos + 5);
    if (headSize < 7 || pos + headSize > bytes.length) {
      if (entries.length) truncated = true;
      break;
    }
    if (type === 0x7b) break; // end of archive
    if (type === 0x74) {
      if (pos + 32 > bytes.length) {
        truncated = true;
        break;
      }
      let cursor = pos + 7;
      const packLo = u32(view, cursor);
      const unpLo = u32(view, cursor + 4);
      const hostOs = bytes[cursor + 8];
      const fileCrc = u32(view, cursor + 9);
      const ftime = u32(view, cursor + 13);
      const unpVer = bytes[cursor + 17];
      const method = bytes[cursor + 18];
      const nameSize = u16(view, cursor + 19);
      const attrs = u32(view, cursor + 21);
      cursor += 25;
      let packSize = packLo;
      let unpSize = unpLo;
      if (flags & 0x0100) {
        if (cursor + 8 > pos + headSize) {
          truncated = true;
          break;
        }
        const highPack = u32(view, cursor);
        const highUnp = u32(view, cursor + 4);
        packSize += highPack * 4294967296;
        unpSize += highUnp * 4294967296;
        cursor += 8;
      }
      if (cursor + nameSize > pos + headSize) {
        truncated = true;
        break;
      }
      const rawName = decodeRarName(bytes.subarray(cursor, cursor + nameSize), (flags & 0x0200) !== 0);
      const name = cleanName(rawName);
      const isUnixMode = hostOs === 3;
      const isDir = (isUnixMode ? (attrs & 0xf000) === 0x4000 : (attrs & 0x10) !== 0) || /[\\/]$/.test(rawName);
      const dateBits = (ftime >>> 16) & 0xffff;
      const timeBits = ftime & 0xffff;
      if (name) {
        entries.push({
          name,
          size: isDir ? 0 : unpSize,
          compressedSize: isDir ? 0 : packSize,
          method: method === 0x30 ? 'store' : 'rar',
          encrypted: (flags & 0x04) !== 0,
          isDir,
          date: zipDosDate(dateBits, timeBits)
        });
      }
      const dataStart = pos + headSize;
      const next = dataStart + packSize;
      if (next > bytes.length) {
        truncated = true;
        break;
      }
      pos = next;
      continue;
    }
    if (type === 0x73) {
      pos += headSize;
      continue;
    }
    // Other service blocks: skip optional ADD_SIZE data when LONG_BLOCK is set.
    let dataSize = 0;
    if ((flags & 0x8000) !== 0 && pos + 11 <= bytes.length) dataSize = u32(view, pos + 7);
    pos += headSize + dataSize;
    if (pos <= 0) break;
  }
  return { entries, truncated, hostOs: null, methodInfo: { unpVer: 0, fileCrc: 0 } };
}

function readVint(bytes, state) {
  let value = 0;
  let shift = 0;
  for (let i = 0; i < 10; i += 1) {
    const byte = bytes[state.pos++];
    if (byte === undefined) throw new Error('RAR5 文件头不完整，文件可能已损坏。');
    value += (byte & 0x7f) * 2 ** shift;
    if ((byte & 0x80) === 0) return value;
    shift += 7;
  }
  throw new Error('RAR5 可变长整数异常，文件可能已损坏。');
}

function parseRar5(bytes, view) {
  const entries = [];
  let pos = 8;
  let truncated = false;
  while (pos + 5 <= bytes.length) {
    const headerSizeState = { pos: pos + 4 };
    const headerSize = readVint(bytes, headerSizeState);
    const headerStart = headerSizeState.pos;
    const headerEnd = headerStart + headerSize;
    if (headerSize < 3 || headerEnd > bytes.length) {
      if (entries.length) truncated = true;
      break;
    }
    const state = { pos: headerStart };
    const type = readVint(bytes, state);
    const flags = readVint(bytes, state);
    const extraSize = (flags & 0x01) !== 0 ? readVint(bytes, state) : 0;
    const dataSize = (flags & 0x02) !== 0 ? readVint(bytes, state) : 0;
    let nextPos = headerEnd + dataSize;
    if (type === 4) {
      throw new Error('该 RAR 压缩包已启用加密，无法读取文件列表，请下载后使用解压软件打开。');
    }
    if (type === 2) {
      const fileFlags = readVint(bytes, state);
      const unpSize = readVint(bytes, state);
      readVint(bytes, state); // attributes
      let date = '';
      if ((fileFlags & 0x02) !== 0) {
        if (state.pos + 4 > headerEnd) throw new Error('RAR5 文件时间字段不完整。');
        const mtime = u32(view, state.pos);
        state.pos += 4;
        date = formatDate(new Date(mtime * 1000));
      }
      if ((fileFlags & 0x04) !== 0) {
        if (state.pos + 4 > headerEnd) throw new Error('RAR5 文件校验字段不完整。');
        state.pos += 4;
      }
      const compression = readVint(bytes, state);
      readVint(bytes, state); // host OS
      const nameLength = readVint(bytes, state);
      if (state.pos + nameLength > headerEnd) throw new Error('RAR5 文件名长度异常，文件可能已损坏。');
      const rawName = decodeRarName(bytes.subarray(state.pos, state.pos + nameLength), false);
      const name = cleanName(rawName);
      const isDir = (fileFlags & 0x01) !== 0 || /[\\/]$/.test(rawName);
      let encrypted = false;
      // Inspect extra area records (record size includes type + data; type 1 = encryption).
      let extraPos = state.pos + nameLength;
      const extraEnd = Math.min(headerEnd, extraPos + extraSize);
      let guard = 0;
      while (extraPos < extraEnd && guard < 64) {
        guard += 1;
        const recState = { pos: extraPos };
        let recSize;
        let recType;
        try {
          recSize = readVint(bytes, recState);
          if (recSize <= 0) break;
          const recEnd = recState.pos + recSize;
          if (recEnd > extraEnd) break;
          recType = readVint(bytes, recState);
          if (recType === 1) encrypted = true;
          extraPos = recEnd;
        } catch {
          break;
        }
      }
      if (name) {
        entries.push({
          name,
          size: isDir ? 0 : unpSize,
          compressedSize: isDir ? 0 : dataSize,
          method: compression === 0 ? 'store' : 'rar5',
          encrypted,
          isDir,
          date
        });
      }
      if (nextPos > bytes.length) {
        truncated = true;
        break;
      }
      pos = nextPos;
      continue;
    }
    if (type === 5) break; // end of archive
    if (nextPos > bytes.length) {
      truncated = true;
      break;
    }
    if (nextPos <= pos) break;
    pos = nextPos;
  }
  return { entries, truncated, hostOs: null, methodInfo: {} };
}

export function parseRarArchive(bytes) {
  if (!bytes || bytes.length < 8) throw new Error('RAR 文件内容不完整，文件可能已损坏。');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const isRar = bytes[0] === 0x52 && bytes[1] === 0x61 && bytes[2] === 0x72 && bytes[3] === 0x21 && bytes[4] === 0x1a && bytes[5] === 0x07;
  if (!isRar) throw new Error('不是有效的 RAR 压缩包，或文件已损坏。');
  const version = bytes[6];
  let parsed;
  let kindLabel;
  if (version === 0) {
    parsed = parseRar4(bytes, view);
    kindLabel = 'RAR4';
  } else if (version === 1 && bytes[7] === 0) {
    parsed = parseRar5(bytes, view);
    kindLabel = 'RAR5';
  } else {
    throw new Error(`暂不支持该 RAR 版本（签名版本 ${version}）。`);
  }
  return {
    kind: 'rar',
    kindLabel: 'RAR',
    versionLabel: kindLabel,
    entries: parsed.entries,
    compressedSize: bytes.length,
    hasCompressedSizes: true,
    truncated: parsed.truncated,
    notes: parsed.truncated ? ['RAR 文件头存在截断或不完整数据，目录可能不完整。'] : []
  };
}
