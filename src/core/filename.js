// Filename extraction / normalisation helpers shared by detection and download.

import { FORMATS, KNOWN_EXTS } from './formats.js';

const EXT_ALT = KNOWN_EXTS.join('|');
// "报告.pdf" -> ["报告.pdf"]; excludes ASCII path separators and query delimiters.
const FILE_RE = new RegExp(`([^\\\\/:*?"<>|\\r\\n\\t]+?\\.(?:${EXT_ALT}))(?![A-Za-z0-9_])(?!\\.[A-Za-z0-9])`, 'gi');

const CN_NUM = '[0-9０-９一二三四五六七八九十百]+';
const NOUN_LABEL = '(?:附件名称|附件|文件名称|文件名|文档名称|文档|资料名称|资料|标题|名称)';
const ACTION_WORD = '(?:点击|立即|免费|在线|直接)?(?:下载|查看|预览|打开|阅读|获取|保存|播放)';
const LABEL_PREFIX = new RegExp(
  '^(?:' +
    `${NOUN_LABEL}(?:\\s*${CN_NUM})?\\s*[：:\\-—·]\\s*` +
    `|${NOUN_LABEL}(?:\\s*${CN_NUM})?\\s+` +
    `|${ACTION_WORD}(?:附件|文件|文档)?\\s*[：:\\-—·]\\s*` +
    `|${ACTION_WORD}(?:附件|文件|文档)?\\s+` +
    `|(?:download|view|open|preview|get|read)(?:\\s+(?:file|attachment|document))?(?:\\s*[:\\-–—]\\s*|\\s+)` +
  ')',
  'i'
);
const BRACKET_LABEL_RE = /^[\[【(（]\s*(?:附件|文件|文档|资料)\s*(?:[0-9０-９一二三四五六七八九十]+)?\s*[\]】)）]\s*/;

const SIZE_TOKEN_RE = /(?:^|[\s(（\[【])[~≈]?\d+(?:\.\d+)?\s*(?:B|KB|MB|GB|TB)(?=$|[\s)）\]】])/gi;
const SIZE_ONLY_RE = /^[\s(（\[【]*(?:[~≈]?\d+(?:\.\d+)?\s*(?:B|KB|MB|GB|TB)|[~≈]?\d+(?:\.\d+)?\s*[KMG])[\s)）\]】]*$/i;
const TRAILING_ACTION_RE = /(?:\s*[|｜·•/]\s*|\s+)(?:点击|立即|免费|在线|直接)?(?:下载|查看|预览|打开|阅读)(?:附件|文件|文档)?\s*$/;
const TRAILING_ACTION_EN_RE = /(?:\s*[|｜·•/]\s*|\s+)(?:download|view|open|preview)(?:\s+(?:file|attachment))?\s*$/i;

const BADGE_SET = new Set([
  'new', 'hot', 'vip', 'pdf', 'doc', 'docx', 'docm', 'xls', 'xlsx', 'xlsm', 'xlsb', 'ppt', 'pptx', 'pptm',
  'csv', 'tsv', 'txt', 'md', 'zip', 'rar', '7z', 'ofd', 'rtf', 'wps', 'et', 'dps',
  '推荐', '置顶', '精华', '原创', '独家', '最新', '热门', '免费', '付费', '官方', '正版', '内部', '公开',
  '完结', '已更新', '更新', '新', '附件', '文件', '文档', 'pdf文档', 'word文档', 'excel文档', 'ppt文档'
]);

const GENERIC_COMPACT = new Set([
  '下载', '点击下载', '立即下载', '免费下载', '在线下载', '直接下载', '下载附件', '下载文件', '附件下载', '文件下载',
  '下载文档', '保存', '保存文件', '获取', '获取文件',
  '查看', '点击查看', '在线查看', '查看附件', '查看文件', '查看文档', '查看详情', '查看全部', '查看原图', '查看大图',
  '预览', '点击预览', '在线预览', '预览附件', '预览文件', '预览文档',
  '打开', '打开文件', '打开附件', '打开文档', '打开链接', '阅读', '在线阅读', '播放',
  '详情', '更多', '更多详情', 'clickhere', 'more', 'details', 'viewmore', 'readmore',
  'download', 'downloadfile', 'downloadattachment', 'downloaddocument',
  'view', 'viewfile', 'viewattachment', 'viewdocument', 'open', 'openfile', 'openattachment',
  'preview', 'previewfile', 'previewattachment', 'getfile', 'getattachment', 'link', 'here',
  '附件', '文件', '文档', '资料', '附件名称', '文件名称', '文件名', '名称', '标题', '下载文件', '下载附件'
]);

const META_LINE_RE = /^(?:大小|文件大小|格式|文件格式|类型|文件类型|上传时间|发布时间|更新时间|创建时间|日期|下载次数|浏览量|作者|来源|上传者|上传人)\s*[：:]/;
const PURE_PUNCT_RE = /^[\s\d.,，。:：;；/\\|｜\-—_~～+*#@!?！？()（）\[\]【】<>《》]+$/;
const RESERVED_NAME_RE = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function safeDecode(value) {
  try {
    return decodeURIComponent(String(value));
  } catch {
    return String(value);
  }
}

export function extOf(name) {
  const match = /\.([A-Za-z0-9]{2,10})\s*$/.exec(String(name || '').trim());
  if (!match) return '';
  const ext = match[1].toLowerCase();
  return FORMATS[ext] ? ext : '';
}

/** Split a trailing known extension: { base, ext } or null. */
export function splitKnownExt(name) {
  const value = String(name || '');
  const match = /^(.*?)(?:\.([A-Za-z0-9]{2,10}))\s*$/.exec(value);
  if (!match) return null;
  const ext = match[2].toLowerCase();
  if (!FORMATS[ext]) return null;
  return { base: match[1], ext };
}

const INVISIBLE_RE = /[\uE000-\uF8FF\u200b-\u200d\ufeff]/g;

export function stripLeadingLabels(input) {
  let s = String(input || '').replace(INVISIBLE_RE, '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  for (let i = 0; i < 4; i += 1) {
    let next = s.replace(BRACKET_LABEL_RE, '').replace(LABEL_PREFIX, '').trim();
    next = next.replace(/^[\s"'“”‘’《》【】\[\]()（）<>·•|｜,，;；]+/, '').trim();
    if (next === s) break;
    s = next;
  }
  return s;
}

export function isGenericText(text) {
  if (!text) return true;
  const compact = String(text)
    .replace(/\u00a0/g, ' ')
    .replace(/[·•|｜,，。.、:：;；~～\-—_()（）\[\]【】<>《》"“”'‘’]/g, '')
    .replace(/\s+/g, '')
    .toLowerCase();
  if (!compact) return true;
  if (GENERIC_COMPACT.has(compact)) return true;
  if (/^(?:附件|文件|文档|资料)[0-9一二三四五六七八九十]*$/.test(compact)) return true;
  if (FORMATS[compact]) return true;
  if (/^(?:点击|立即|免费|在线|直接)?(?:下载|查看|预览|打开|阅读|获取|播放)(?:附件|文件|文档)?$/.test(compact)) return true;
  return false;
}

export function isSizeOnly(text) {
  return SIZE_ONLY_RE.test(String(text || '').trim());
}

function cleanExtractedFilename(raw) {
  let s = String(raw).replace(INVISIBLE_RE, '');
  // Skip a preceding non-previewable filename, e.g. "附件1.zip 报告.pdf" -> "报告.pdf".
  s = s.replace(/^(?:.*?\.(?:zip|rar|7z|tar|gz|bz2|exe|msi|apk|dmg|iso|html?|url|lnk|mp4|mp3|avi|mov|wmv|flv)\s+)+/i, '');
  s = stripLeadingLabels(s);
  // Chinese lead-in verbs glued to an ASCII filename, e.g. "见文件Report.pdf".
  s = s.replace(/^(?:详见|请见|参见|见|请查收|请下载|请查看)(?:附件|文件|文档|资料)?(?=[A-Za-z0-9])/, '');
  s = s.replace(/^[\s"'“”‘’《》【】\[\]()（）<>·•|｜,，;；]+/, '').replace(/[\s"'“”‘’]+$/, '');
  return extOf(s) ? s : '';
}

/** Find all filename-like tokens with known extensions. */
export function findFilenames(text) {
  if (!text) return [];
  const input = String(text).replace(/\u00a0/g, ' ');
  const out = [];
  FILE_RE.lastIndex = 0;
  let match;
  while ((match = FILE_RE.exec(input))) {
    const cleaned = cleanExtractedFilename(match[1]);
    if (cleaned) {
      out.push({ raw: match[1], name: cleaned, ext: extOf(cleaned), index: match.index });
    }
    if (match.index === FILE_RE.lastIndex) FILE_RE.lastIndex += 1;
  }
  return out;
}

export function extractFilenameFromText(text) {
  const list = findFilenames(text);
  return list.length ? list[0] : null;
}

/** Clean one line of anchor/context text that does not itself contain an extension. */
export function cleanDisplayLine(line, maxLen = 160) {
  let s = String(line || '').replace(INVISIBLE_RE, '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s || s.length > maxLen) return '';
  s = stripLeadingLabels(s);
  s = s.replace(SIZE_TOKEN_RE, ' ').replace(/\s+/g, ' ').trim();
  for (let i = 0; i < 2; i += 1) {
    const next = s.replace(TRAILING_ACTION_RE, '').replace(TRAILING_ACTION_EN_RE, '').trim();
    if (next === s) break;
    s = next;
  }
  s = s.replace(/^[\s"'“”‘’《》【】\[\]()（）<>·•|｜,，;；]+/, '').replace(/[\s"'“”‘’]+$/, '').trim();
  if (!s) return '';
  if (isGenericText(s)) return '';
  if (isSizeOnly(s)) return '';
  if (BADGE_SET.has(s.toLowerCase())) return '';
  if (META_LINE_RE.test(s)) return '';
  if (PURE_PUNCT_RE.test(s)) return '';
  return s;
}

/** Read the visible label of an anchor and decide whether it names a file. */
export function extractAnchorTextInfo(anchor) {
  let raw = '';
  try {
    raw = anchor.innerText || '';
  } catch {
    raw = '';
  }
  if (!raw || !raw.trim()) raw = anchor.textContent || '';
  const lines = String(raw)
    .replace(INVISIBLE_RE, '')
    .replace(/\u00a0/g, ' ')
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  for (const line of lines) {
    const files = findFilenames(line);
    if (files.length) {
      return { text: files[0].name, hadFile: true, raw, file: files[0], generic: false };
    }
  }

  const candidates = [];
  for (const line of lines) {
    const cleaned = cleanDisplayLine(line, 160);
    if (cleaned) candidates.push(cleaned);
  }
  if (!candidates.length) return { text: '', hadFile: false, raw, file: null, generic: true };

  let best = candidates[0];
  let bestScore = -Infinity;
  candidates.forEach((candidate, index) => {
    const score =
      candidate.length +
      (/\d/.test(candidate) ? 2 : 0) +
      (candidate.length >= 6 ? 2 : 0) -
      index * 0.1;
    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  });
  return { text: best, hadFile: false, raw, file: null, generic: isGenericText(best) };
}

/** Clean a title / aria-label / plain context string as a possible attachment name. */
export function extractPlainName(text, maxLen = 80) {
  if (!text) return '';
  const lines = String(text)
    .replace(/\u00a0/g, ' ')
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  if (!lines.length || lines.length > 4) return '';
  const cleaned = [];
  for (const line of lines) {
    const value = cleanDisplayLine(line, maxLen);
    if (value) cleaned.push(value);
  }
  if (!cleaned.length) return '';
  return cleaned[0];
}

function sanitizePart(value) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, ' ')
    .replace(/^[\s.]+|[\s.]+$/g, '');
}

function splitAnyExt(value) {
  const s = String(value || '');
  const index = s.lastIndexOf('.');
  if (index > 0 && s.length - index <= 11 && /^\.[A-Za-z0-9]+$/.test(s.slice(index))) {
    return { base: s.slice(0, index), ext: s.slice(index) };
  }
  return { base: s, ext: '' };
}

/** Make a filename safe for Windows / macOS / Linux download targets. */
export function sanitizeFilename(name, fallback = '附件') {
  let s = sanitizePart(name);
  if (!s) s = sanitizePart(fallback) || '附件';
  let { base, ext } = splitAnyExt(s);
  base = base.replace(/[\s.]+$/g, '');
  if (!base) base = sanitizePart(fallback) || '附件';
  if (RESERVED_NAME_RE.test(base)) base = `_${base}`;
  const maxLength = 150;
  const budget = Math.max(16, maxLength - ext.length);
  if (base.length > budget) base = base.slice(0, budget).replace(/[\s.]+$/g, '');
  return `${base || '附件'}${ext}`;
}

/** Ensure the saved filename uses the actual file extension and a page-derived base name. */
export function ensureExtension(displayName, ext) {
  const cleanExt = String(ext || '').toLowerCase().replace(/^\./, '');
  let name = String(displayName ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  let base;
  if (cleanExt) {
    const known = splitKnownExt(name);
    if (known) {
      base = known.base;
    } else {
      const actualRe = new RegExp(`\\.${escapeRegExp(cleanExt)}$`, 'i');
      base = actualRe.test(name) ? name.replace(actualRe, '') : name;
    }
  } else {
    base = name;
  }
  base = base.replace(/^[\s.]+|[\s.]+$/g, '');
  if (!base) base = '附件';
  return sanitizeFilename(cleanExt ? `${base}.${cleanExt}` : base);
}

/** Extract a filename hint from the URL path or filename-like query parameters. */
export function filenameFromUrl(url) {
  const empty = { name: null, ext: '', from: null };
  let parsed;
  try {
    const base = typeof document !== 'undefined' ? document.baseURI : undefined;
    parsed = new URL(String(url), base);
  } catch {
    return empty;
  }

  const decodedPath = safeDecode(parsed.pathname || '');
  const segments = decodedPath.split('/').filter(Boolean);
  const lastSegment = segments[segments.length - 1] || '';
  let files = findFilenames(lastSegment);
  if (files.length) {
    return { name: files[0].name, ext: files[0].ext, from: 'path' };
  }
  files = findFilenames(decodedPath);
  if (files.length) {
    const last = files[files.length - 1];
    return { name: last.name, ext: last.ext, from: 'path' };
  }

  const preferredKeys = [
    'filename', 'file_name', 'filename', 'attname', 'attachname', 'attachmentname', 'name',
    'file', 'filepath', 'file_path', 'path', 'download', 'title', 'fn'
  ];
  const keyScore = (key) => {
    const index = preferredKeys.indexOf(String(key).toLowerCase());
    return index === -1 ? preferredKeys.length : index;
  };
  const entries = [...parsed.searchParams.entries()].sort((a, b) => keyScore(a[0]) - keyScore(b[0]));
  for (const [, rawValue] of entries) {
    if (!rawValue || rawValue.length > 1200) continue;
    let value = rawValue;
    for (let depth = 0; depth < 2 && /%[0-9a-f]{2}/i.test(value); depth += 1) {
      try {
        const decoded = decodeURIComponent(value);
        if (decoded === value) break;
        value = decoded;
      } catch {
        break;
      }
    }
    let found = findFilenames(value);
    if (!found.length && value !== rawValue) found = findFilenames(rawValue);
    if (found.length) {
      const last = found[found.length - 1];
      return { name: last.name, ext: last.ext, from: 'query' };
    }
  }
  return empty;
}

export function filenameFromContentDisposition(header) {
  if (!header) return '';
  const value = String(header);
  let match = /filename\*\s*=\s*([^']*)'[^']*'([^;]+)/i.exec(value);
  if (match) {
    let candidate = match[2].trim().replace(/^["']|["']$/g, '');
    candidate = safeDecode(candidate);
    candidate = stripPath(candidate);
    if (candidate) {
      const sanitized = sanitizeFilename(candidate, '');
      if (sanitized && sanitized !== '附件') return sanitized;
    }
  }
  match = /filename\s*=\s*(?:"((?:\\.|[^"\\])*)"|([^;]+))/i.exec(value);
  if (match) {
    let candidate = (match[1] !== undefined ? match[1].replace(/\\(.)/g, '$1') : match[2]).trim();
    if (/%[0-9a-f]{2}/i.test(candidate)) {
      const decoded = safeDecode(candidate);
      if (decoded) candidate = decoded;
    }
    candidate = stripPath(candidate);
    if (candidate) {
      const sanitized = sanitizeFilename(candidate, '');
      if (sanitized && sanitized !== '附件') return sanitized;
    }
  }
  return '';
}

function stripPath(value) {
  const parts = String(value || '').split(/[\\/]/);
  return (parts[parts.length - 1] || '').trim().replace(/^["']|["']$/g, '');
}
