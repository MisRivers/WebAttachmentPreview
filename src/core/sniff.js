// Identify the real file type from magic bytes / content type / ZIP directory, and detect HTML error pages.

import { FORMATS, getFormat } from './formats.js';

const ZIP_OOXML_FAMILY = {
  docx: 'word', docm: 'word', dotx: 'word', dotm: 'word',
  xlsx: 'sheet', xlsm: 'sheet', xlsb: 'sheet', xltx: 'sheet', xltm: 'sheet',
  pptx: 'ppt', pptm: 'ppt', ppsx: 'ppt', ppsm: 'ppt', potx: 'ppt', potm: 'ppt'
};
const WPS_ZIP_FAMILY = { wps: 'docx', wpt: 'docx', et: 'xlsx', ett: 'xlsx', dps: 'pptx', dpt: 'pptx' };
const LEGACY_HINTS = new Set(['doc', 'dot', 'wps', 'wpt', 'xls', 'xlt', 'et', 'ett', 'ppt', 'pps', 'pot', 'dps', 'dpt']);
const BINARY_MAGIC_HINTS = new Set([
  'pdf', 'xlsb', 'xlsx', 'xlsm', 'xltx', 'xltm', 'docx', 'docm', 'dotx', 'dotm',
  'pptx', 'pptm', 'ppsx', 'ppsm', 'potx', 'potm',
  'png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'avif'
]);

export function normalizeContentType(value) {
  return String(value || '').split(';')[0].trim().toLowerCase();
}

function startsWithBytes(head, signature, offset = 0) {
  if (head.length < offset + signature.length) return false;
  for (let i = 0; i < signature.length; i += 1) {
    if (head[offset + i] !== signature[i]) return false;
  }
  return true;
}

function findPdfMagic(head) {
  const limit = Math.min(head.length - 5, 1024);
  for (let i = 0; i <= limit; i += 1) {
    if (head[i] === 0x25 && head[i + 1] === 0x50 && head[i + 2] === 0x44 && head[i + 3] === 0x46 && head[i + 4] === 0x2d) {
      return i;
    }
  }
  return -1;
}

function detectImageMagic(head) {
  if (startsWithBytes(head, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png';
  if (startsWithBytes(head, [0xff, 0xd8, 0xff])) return 'jpg';
  const ascii = (offset, length) => {
    let out = '';
    for (let i = offset; i < Math.min(head.length, offset + length); i += 1) out += String.fromCharCode(head[i]);
    return out;
  };
  if (ascii(0, 6) === 'GIF87a' || ascii(0, 6) === 'GIF89a') return 'gif';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP') return 'webp';
  if (startsWithBytes(head, [0x42, 0x4d])) return 'bmp';
  if (ascii(4, 8) === 'ftypavif' || ascii(4, 8) === 'ftypavis') return 'avif';
  return '';
}

function extFromContentType(contentType) {
  const ct = normalizeContentType(contentType);
  const map = {
    'application/pdf': 'pdf',
    'application/msword': 'doc',
    'application/vnd.ms-word': 'doc',
    'application/vnd.ms-excel': 'xls',
    'application/vnd.ms-powerpoint': 'ppt',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
    'application/vnd.ms-word.document.macroenabled.12': 'docm',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.template': 'dotx',
    'application/vnd.ms-word.template.macroenabled.12': 'dotm',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
    'application/vnd.ms-excel.sheet.macroenabled.12': 'xlsm',
    'application/vnd.ms-excel.sheet.binary.macroenabled.12': 'xlsb',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.template': 'xltx',
    'application/vnd.ms-excel.template.macroenabled.12': 'xltm',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
    'application/vnd.ms-powerpoint.presentation.macroenabled.12': 'pptm',
    'application/vnd.openxmlformats-officedocument.presentationml.slideshow': 'ppsx',
    'application/vnd.ms-powerpoint.slideshow.macroenabled.12': 'ppsm',
    'application/vnd.openxmlformats-officedocument.presentationml.template': 'potx',
    'application/vnd.ms-powerpoint.template.macroenabled.12': 'potm',
    'text/csv': 'csv',
    'application/csv': 'csv',
    'text/tab-separated-values': 'tsv',
    'text/markdown': 'md',
    'text/x-markdown': 'md',
    'application/json': 'json',
    'text/json': 'json',
    'application/xml': 'xml',
    'text/xml': 'xml',
    'application/rtf': 'rtf',
    'text/rtf': 'rtf',
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/gif': 'gif',
    'image/webp': 'webp',
    'image/bmp': 'bmp',
    'image/svg+xml': 'svg',
    'image/avif': 'avif'
  };
  if (map[ct]) return map[ct];
  if (ct.endsWith('+json')) return 'json';
  if (ct.endsWith('+xml')) return 'xml';
  if (ct.startsWith('text/')) return 'txt';
  return '';
}

/**
 * Read entry names from the ZIP central directory. This is authoritative and ignores
 * filenames that merely appear inside embedded files (e.g. an xlsx embedded in a pptx).
 */
async function readZipEntryNames(blob) {
  if (blob.size < 22) return [];
  const tailSize = Math.min(blob.size, 66560);
  const tailBuf = new Uint8Array(await blob.slice(blob.size - tailSize).arrayBuffer());
  const view = new DataView(tailBuf.buffer, tailBuf.byteOffset, tailBuf.byteLength);
  let eocd = -1;
  for (let i = tailBuf.length - 22; i >= 0; i -= 1) {
    if (tailBuf[i] === 0x50 && tailBuf[i + 1] === 0x4b && tailBuf[i + 2] === 0x05 && tailBuf[i + 3] === 0x06) {
      const commentLen = view.getUint16(i + 20, true);
      if (i + 22 + commentLen <= tailBuf.length) {
        eocd = i;
        break;
      }
    }
  }
  if (eocd < 0) return [];

  let total = view.getUint16(eocd + 10, true);
  let cdSize = view.getUint32(eocd + 12, true);
  let cdOffset = view.getUint32(eocd + 16, true);

  // ZIP64 extended end of central directory (Office files > 4GB or > 65535 entries).
  if (total === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) {
    try {
      const loc = eocd - 20;
      if (loc >= 0 && view.getUint32(loc, true) === 0x07064b50) {
        const z64Offset = Number(view.getBigUint64(loc + 8, true));
        if (Number.isSafeInteger(z64Offset) && z64Offset >= 0 && z64Offset + 56 <= blob.size) {
          const z64Buf = new Uint8Array(await blob.slice(z64Offset, z64Offset + 56).arrayBuffer());
          const zv = new DataView(z64Buf.buffer, z64Buf.byteOffset, z64Buf.byteLength);
          if (zv.getUint32(0, true) === 0x06064b50) {
            total = Number(zv.getBigUint64(32, true));
            cdSize = Number(zv.getBigUint64(40, true));
            cdOffset = Number(zv.getBigUint64(48, true));
          }
        }
      }
    } catch {
      return [];
    }
  }
  if (!Number.isFinite(cdOffset) || !Number.isFinite(cdSize) || cdSize <= 0 || cdOffset < 0 || cdOffset + cdSize > blob.size) return [];
  if (cdSize > 16 * 1024 * 1024 || total > 250000) return [];

  const cdBuf = new Uint8Array(await blob.slice(cdOffset, cdOffset + cdSize).arrayBuffer());
  const decoder = new TextDecoder('utf-8');
  const names = [];
  let pos = 0;
  while (pos + 46 <= cdBuf.length) {
    const sig = (cdBuf[pos] | (cdBuf[pos + 1] << 8) | (cdBuf[pos + 2] << 16) | (cdBuf[pos + 3] << 24)) >>> 0;
    if (sig !== 0x02014b50) break;
    const nameLen = cdBuf[pos + 28] | (cdBuf[pos + 29] << 8);
    const extraLen = cdBuf[pos + 30] | (cdBuf[pos + 31] << 8);
    const commentLen = cdBuf[pos + 32] | (cdBuf[pos + 33] << 8);
    if (pos + 46 + nameLen > cdBuf.length) break;
    let name = decoder.decode(cdBuf.subarray(pos + 46, pos + 46 + nameLen));
    name = name.replace(/\\/g, '/').replace(/^\/+/, '').toLowerCase();
    names.push(name);
    pos += 46 + nameLen + extraLen + commentLen;
  }
  return names;
}

async function detectZipKind(blob) {
  let names;
  try {
    names = await readZipEntryNames(blob);
  } catch {
    return '';
  }
  if (!names || !names.length) return '';
  const set = new Set(names);
  if (set.has('word/document.xml')) return 'docx';
  if (set.has('ppt/presentation.xml')) return 'pptx';
  if (set.has('xl/workbook.bin')) return 'xlsb';
  if (set.has('xl/workbook.xml')) return 'xlsx';
  for (const name of set) {
    if (/^word\/[^/]*document\.xml$/.test(name)) return 'docx';
    if (/^ppt\/[^/]*presentation\.xml$/.test(name)) return 'pptx';
    if (/^xl\/[^/]*workbook\.bin$/.test(name)) return 'xlsb';
    if (/^xl\/[^/]*workbook\.xml$/.test(name)) return 'xlsx';
  }
  return '';
}

async function detectOleKind(blob) {
  try {
    const size = Math.min(blob.size, 180 * 1024);
    const buf = await blob.slice(0, size).arrayBuffer();
    const bytes = new Uint8Array(buf);
    const latin = new TextDecoder('latin1').decode(bytes);
    // Password-protected OOXML files are OLE containers holding EncryptedPackage/EncryptionInfo.
    if (latin.includes('EncryptedPackage') || latin.includes('EncryptionInfo')) return 'encrypted';
    const text = new TextDecoder('utf-16le').decode(bytes);
    if (text.includes('EncryptedPackage') || text.includes('EncryptionInfo')) return 'encrypted';
    if (text.includes('WordDocument')) return 'doc';
    if (text.includes('PowerPoint Document')) return 'ppt';
    if (text.includes('Workbook') || text.includes('Book')) return 'xls';
  } catch {
    // ignore
  }
  return '';
}

function familyOf(ext) {
  if (ZIP_OOXML_FAMILY[ext]) return ZIP_OOXML_FAMILY[ext];
  if (['doc', 'dot', 'wps', 'wpt'].includes(ext)) return 'word';
  if (['xls', 'xlt', 'et', 'ett'].includes(ext)) return 'sheet';
  if (['ppt', 'pps', 'pot', 'dps', 'dpt'].includes(ext)) return 'ppt';
  return '';
}

/**
 * @param {Blob} blob
 * @param {string} hintExt extension guessed from the page
 * @param {string} contentTypeRaw response content-type header
 * @returns {Promise<{ext:string, format:object, confident:boolean, htmlError:boolean, contentType:string}>}
 */
export async function inspectAttachmentBlob(blob, hintExt, contentTypeRaw) {
  const contentType = normalizeContentType(contentTypeRaw || blob.type || '');
  const ctExt = extFromContentType(contentType);
  const hint = getFormat(hintExt) ? String(hintExt).toLowerCase() : (getFormat(ctExt) ? ctExt : 'txt');
  const hintFormat = FORMATS[hint];
  const headBuf = await blob.slice(0, Math.min(blob.size, 4096)).arrayBuffer();
  const head = new Uint8Array(headBuf);
  const headText = new TextDecoder('latin1').decode(head).replace(/^\uFEFF/, '');
  const finish = (ext, format, confident, extra = {}) => ({
    ext,
    format: format || FORMATS[ext] || hintFormat,
    confident,
    htmlError: false,
    encrypted: false,
    contentType,
    ...extra
  });
  const result = (ext, confident, extra) => finish(ext, FORMATS[ext] || hintFormat, confident, extra);

  // 1. PDF
  const pdfPos = findPdfMagic(head);
  if (pdfPos >= 0 && (pdfPos <= 32 || hint === 'pdf' || contentType === 'application/pdf')) {
    return finish('pdf', FORMATS.pdf, true);
  }

  // 2. Images
  const imageExt = detectImageMagic(head);
  if (imageExt) return finish(imageExt, FORMATS[imageExt], true);
  if (/^\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(headText.slice(0, 2048)) &&
      (hint === 'svg' || contentType === 'image/svg+xml' || hintFormat.image)) {
    return finish('svg', FORMATS.svg, true);
  }

  // 3. HTML error / login pages (with one exception for HTML-disguised .xls/.xlt exports)
  const trimmed = headText.trimStart().slice(0, 1024);
  const startsHtml = /^<(?:!doctype\s+html|html|head|body)[\s>]/i.test(trimmed) ||
    (contentType === 'text/html' || contentType === 'application/xhtml+xml');
  const officeHtmlXls = (hint === 'xls' || hint === 'xlt') && /<table[\s>]/i.test(headText) && /urn:schemas-microsoft-com:office/i.test(headText);
  if (startsHtml && !officeHtmlXls) {
    return { ext: hint, format: hintFormat, confident: false, htmlError: true, contentType };
  }

  // 4. OLE compound files: legacy Office + legacy WPS formats
  if (startsWithBytes(head, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) {
    const detected = await detectOleKind(blob);
    if (detected === 'encrypted') return finish(hint, hintFormat, false, { encrypted: true });
    if (LEGACY_HINTS.has(hint)) return result(hint, true);
    if (detected === 'doc') return result('doc', true);
    if (detected === 'ppt') return result('ppt', true);
    if (detected === 'xls') return result('xls', true);
    if (ctExt && ['doc', 'xls', 'ppt'].includes(ctExt)) return result(ctExt, true);
    const hintFamily = familyOf(hint);
    if (hintFamily === 'word') return result('doc', false);
    if (hintFamily === 'sheet') return result('xls', false);
    if (hintFamily === 'ppt') return result('ppt', false);
    return result(hint, false);
  }

  // 5. ZIP based formats (OOXML / ODF containers / WPS OOXML variants)
  const isZip = startsWithBytes(head, [0x50, 0x4b, 0x03, 0x04]) ||
    startsWithBytes(head, [0x50, 0x4b, 0x05, 0x06]) ||
    startsWithBytes(head, [0x50, 0x4b, 0x07, 0x08]);
  if (isZip) {
    const detected = await detectZipKind(blob);
    // WPS files saved with an OOXML payload: keep the WPS extension, use the matching renderer.
    if (WPS_ZIP_FAMILY[hint]) {
      if (detected) return finish(hint, FORMATS[detected] || hintFormat, true);
      return finish(hint, hintFormat, false);
    }
    if (ZIP_OOXML_FAMILY[hint]) {
      if (detected === 'xlsb') {
        if (hint === 'xlsb') return finish('xlsb', FORMATS.xlsb, true);
        return finish('xlsb', FORMATS.xlsb, true);
      }
      if (detected && familyOf(detected) !== familyOf(hint)) {
        return finish(detected, FORMATS[detected], true);
      }
      return finish(hint, hintFormat, true);
    }
    if (detected) return finish(detected, FORMATS[detected], true);
    if (ctExt && (ZIP_OOXML_FAMILY[ctExt] || WPS_ZIP_FAMILY[ctExt])) {
      return finish(ctExt, FORMATS[ctExt], true);
    }
    // A plain ZIP that is not OOXML (e.g. an xlsx's embedded package) keeps the hint.
    return finish(hint, hintFormat, false);
  }

  // 6. RTF
  if (/^\s*\{\\rtf/i.test(headText)) return finish('rtf', FORMATS.rtf, true);

  // 7. Text based formats
  if (hintFormat.kind === 'text' || hintFormat.kind === 'csv') {
    return finish(hint, hintFormat, ['txt', 'md', 'json', 'xml', 'log', 'csv', 'tsv'].includes(ctExt) || ctExt === hint);
  }
  if (hint === 'rtf' || hint === 'svg' || hintFormat.kind === 'legacy') {
    return finish(hint, hintFormat, false);
  }

  // 8. Binary / legacy hints without matching magic: let the renderer validate the bytes.
  if (hint === 'pdf' || BINARY_MAGIC_HINTS.has(hint) || LEGACY_HINTS.has(hint)) {
    return finish(hint, hintFormat, false);
  }
  if (ctExt) return finish(ctExt, FORMATS[ctExt] || hintFormat, false);
  return finish(hint, hintFormat, false);
}
