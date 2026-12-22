// User settings: persistence (GM storage -> localStorage -> memory), validation,
// domain matching and format toggles shared by the interceptor, preview flow and UI.

import { FORMATS } from './formats.js';

export const STORAGE_KEY = 'attachment-preview.settings.v1';
const LS_KEY = 'attachment-preview-settings-v1';
export const SETTINGS_APP_ID = 'web-attachment-preview';
export const SCHEMA_VERSION = 1;

export const DOMAIN_MODES = ['all', 'whitelist', 'blacklist'];
export const WINDOW_MODES = ['fixed', 'fullscreen'];
export const PDF_MODES = ['continuous', 'single'];

export const FORMAT_GROUPS = [
  {
    id: 'pdf',
    label: 'PDF 文档',
    desc: '支持连续多页 / 单页浏览、缩放与页码跳转',
    tone: 'red',
    short: 'PDF',
    exts: ['pdf']
  },
  {
    id: 'word',
    label: 'Word / WPS 文字',
    desc: '新版 DOCX 真实分页，旧版 DOC / WPS 还原字体、行距与表格',
    tone: 'blue',
    short: 'DOC',
    exts: ['docx', 'docm', 'dotx', 'dotm', 'doc', 'dot', 'wps', 'wpt', 'rtf']
  },
  {
    id: 'excel',
    label: 'Excel / WPS 表格',
    desc: '多工作表切换、合并单元格、列宽与公式缓存值',
    tone: 'green',
    short: 'XLS',
    exts: ['xlsx', 'xlsm', 'xlsb', 'xltx', 'xltm', 'xls', 'xlt', 'et', 'ett', 'csv', 'tsv']
  },
  {
    id: 'ppt',
    label: 'PPT / WPS 演示',
    desc: '幻灯片高保真渲染，缩略图导航、图表与 SmartArt',
    tone: 'orange',
    short: 'PPT',
    exts: ['pptx', 'pptm', 'ppsx', 'ppsm', 'potx', 'potm', 'ppt', 'pps', 'pot', 'dps', 'dpt']
  },
  {
    id: 'text',
    label: '文本 / 配置',
    desc: '纯文本、Markdown、JSON、XML、YAML / TOML / INI 与字幕文件',
    tone: 'slate',
    short: 'TXT',
    exts: ['txt', 'md', 'json', 'xml', 'yaml', 'yml', 'toml', 'ini', 'env', 'conf', 'properties', 'lrc', 'srt', 'vtt', 'log']
  },
  {
    id: 'frontend',
    label: '前端与标记',
    desc: 'HTML / CSS / JavaScript / TypeScript / Vue / Svelte 等前端源码语法高亮',
    tone: 'orange',
    short: 'WEB',
    exts: ['html', 'htm', 'css', 'scss', 'less', 'js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx', 'vue', 'svelte']
  },
  {
    id: 'code',
    label: '编程与脚本',
    desc: 'Python / Java / C++ / Go / Rust / Shell / SQL / Diff 等源码与脚本',
    tone: 'blue',
    short: 'CODE',
    exts: ['py', 'java', 'cpp', 'hpp', 'cs', 'go', 'rs', 'php', 'rb', 'swift', 'kt', 'scala', 'sh', 'bash', 'zsh', 'bat', 'ps1', 'sql', 'lua', 'dart', 'diff', 'patch', 'graphql', 'proto', 'pl']
  },
  {
    id: 'image',
    label: '图片文件',
    desc: '仅在页面明确标记为图片附件时拦截预览',
    tone: 'violet',
    short: 'IMG',
    exts: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg', 'avif']
  },
  {
    id: 'design',
    label: '设计 / 图片素材',
    desc: 'Photoshop PSD / PSB 合并图、PDF 兼容 Illustrator AI、EPS 矢量图在线渲染',
    tone: 'red',
    short: 'PS',
    exts: ['psd', 'psb', 'ai', 'eps']
  },
  {
    id: 'cad',
    label: 'CAD / 工程图纸',
    desc: 'DXF 二维图纸渲染、DWG 内嵌预览缩略图、DWF / DWFx 图纸包目录',
    tone: 'slate',
    short: 'CAD',
    exts: ['dxf', 'dwg', 'dwf']
  },
  {
    id: 'archive',
    label: '压缩包',
    desc: 'ZIP / TAR / GZ / TGZ / BZ2 / XZ 目录或解压预览，RAR4/5 与 7Z 目录索引',
    tone: 'green',
    short: 'ZIP',
    exts: ['zip', 'rar', '7z', 'tar', 'gz', 'tgz', 'bz2', 'xz']
  }
];

export const ALL_FORMAT_EXTS = FORMAT_GROUPS.flatMap((group) => group.exts);

function defaultFormats() {
  const formats = {};
  for (const ext of ALL_FORMAT_EXTS) formats[ext] = true;
  return formats;
}

export function createDefaultSettings() {
  return {
    schemaVersion: SCHEMA_VERSION,
    enabled: true,
    domainMode: 'all',
    whitelist: [],
    blacklist: [],
    formats: defaultFormats(),
    defaultMode: 'fixed',
    pdfMode: 'continuous',
    maxFileSizeMB: 0,
    closeOnBackdrop: true
  };
}

/** Turn a pasted URL / hostname into a compact, comparable rule. */
export function normalizeDomainRule(value) {
  let rule = String(value ?? '').trim().replace(/^["'`]+|["'`]+$/g, '');
  if (!rule) return '';
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(rule)) {
    try {
      rule = new URL(rule).hostname;
    } catch {
      return '';
    }
  } else if (rule.startsWith('//')) {
    try {
      rule = new URL(`https:${rule}`).hostname;
    } catch {
      return '';
    }
  } else {
    rule = rule.split(/[/?#]/)[0];
  }
  // strip credentials / port when present (leave IPv6 literals intact)
  rule = rule.replace(/^[^@]*@/, '');
  if (!/^\[/.test(rule)) rule = rule.replace(/:\d+$/, '');
  if (/[^\x00-\x7f]/.test(rule) && !rule.includes('*')) {
    try {
      rule = new URL(`http://${rule}`).hostname;
    } catch {
      return '';
    }
  }
  rule = rule.toLowerCase().replace(/\.+$/, '');
  if (!rule || rule.length > 253) return '';
  if (!/^\[/.test(rule) && rule.includes(':')) return '';
  if (!/^[a-z0-9*.[\]:_-]+$/i.test(rule)) return '';
  if (rule.replace(/\*/g, '').length === 0) return '*';
  // Collapse repeated wildcards like **.example.com
  rule = rule.replace(/\*+/g, '*');
  return rule;
}

// Common multi-level public suffixes; used only to build a sensible "current site wildcard"
// suggestion (e.g. stic.sz.gov.cn -> *.sz.gov.cn, wm.misrivers.cn -> *.misrivers.cn).
const MULTI_LEVEL_SUFFIXES = new Set([
  'com.cn', 'net.cn', 'org.cn', 'gov.cn', 'edu.cn', 'ac.cn', 'mil.cn',
  'com.hk', 'net.hk', 'org.hk', 'gov.hk', 'edu.hk',
  'com.tw', 'net.tw', 'org.tw', 'gov.tw', 'edu.tw',
  'co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'co.jp', 'ne.jp', 'or.jp', 'go.jp', 'ac.jp',
  'com.au', 'net.au', 'org.au', 'com.sg', 'com.my', 'co.kr', 'or.kr', 'go.kr',
  'com.br', 'co.in', 'co.nz', 'com.tr', 'com.mx', 'com.ru', 'co.za', 'com.ar',
  'com.vn', 'co.th', 'com.ph', 'com.pk', 'com.eg', 'com.sa', 'co.id', 'com.ua',
  'com.pl', 'co.il', 'com.es', 'com.fr', 'com.de', 'com.it'
]);

/** Build one-click domain rules for the current page: exact host and its wildcard parent. */
export function suggestDomainRules(hostname) {
  const host = normalizeDomainRule(hostname);
  if (!host) return { current: '', wildcard: '' };
  if (host === '*' || host.startsWith('[') || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || !host.includes('.')) {
    return { current: host, wildcard: '' };
  }
  const labels = host.split('.');
  if (labels.length <= 2) return { current: host, wildcard: `*.${host}` };
  const lastTwo = labels.slice(-2).join('.');
  const take = MULTI_LEVEL_SUFFIXES.has(lastTwo) ? 3 : 2;
  const parent = labels.slice(-take).join('.');
  return { current: host, wildcard: `*.${parent}` };
}

export function normalizeDomains(list) {
  const input = Array.isArray(list) ? list : String(list ?? '').split(/[\s,;，；\n\r]+/);
  const out = [];
  const seen = new Set();
  for (const entry of input) {
    for (const piece of String(entry ?? '').split(/[\s,;，；]+/)) {
      const rule = normalizeDomainRule(piece);
      if (!rule || seen.has(rule)) continue;
      seen.add(rule);
      out.push(rule);
      if (out.length >= 200) return out;
    }
  }
  return out;
}

/** Match a page hostname against one domain rule. Plain domains also match subdomains. */
export function matchDomainRule(hostname, rawRule) {
  let host = String(hostname ?? '').trim().toLowerCase().replace(/\.+$/, '');
  const rule = normalizeDomainRule(rawRule);
  if (!host || !rule) return false;
  if (rule === '*') return true;
  if (rule.includes('*')) {
    const escaped = rule
      .split('*')
      .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
      .join('.*');
    // "*.example.com" should match example.com itself as well as any subdomain.
    const pattern = escaped.startsWith('.*\\.')
      ? `^(?:.+\\.)?${escaped.slice(4)}$`
      : `^${escaped}$`;
    try {
      host = host.replace(/\.+$/, '');
      return new RegExp(pattern).test(host);
    } catch {
      return false;
    }
  }
  return host === rule || host.endsWith(`.${rule}`);
}

export function isHostAllowed(hostname, settings = getSettings()) {
  const s = settings || createDefaultSettings();
  if (s.domainMode === 'all') return true;
  const list = s.domainMode === 'whitelist' ? (s.whitelist || []) : (s.blacklist || []);
  const matched = list.some((rule) => matchDomainRule(hostname, rule));
  return s.domainMode === 'whitelist' ? matched : !matched;
}

export function isFormatEnabled(ext, settings = getSettings()) {
  const key = String(ext ?? '').toLowerCase().replace(/^\./, '');
  if (!key) return true;
  const formats = settings?.formats || {};
  if (!(key in formats)) return true;
  return formats[key] !== false;
}

export function normalizeSettings(raw) {
  const defaults = createDefaultSettings();
  const input = raw && typeof raw === 'object' ? raw : {};
  const domainMode = DOMAIN_MODES.includes(input.domainMode) ? input.domainMode : defaults.domainMode;
  // v1 legacy shape stored a single list in "domains"; migrate it into the active list.
  const legacyList = input.domains !== undefined ? normalizeDomains(input.domains) : null;
  const whitelist = input.whitelist !== undefined
    ? normalizeDomains(input.whitelist)
    : (legacyList && domainMode === 'whitelist' ? legacyList : []);
  const blacklist = input.blacklist !== undefined
    ? normalizeDomains(input.blacklist)
    : (legacyList && domainMode === 'blacklist' ? legacyList : []);
  const normalized = {
    schemaVersion: SCHEMA_VERSION,
    enabled: input.enabled !== false,
    domainMode,
    whitelist,
    blacklist,
    formats: defaultFormats(),
    defaultMode: WINDOW_MODES.includes(input.defaultMode) ? input.defaultMode : defaults.defaultMode,
    pdfMode: PDF_MODES.includes(input.pdfMode) ? input.pdfMode : defaults.pdfMode,
    maxFileSizeMB: 0,
    closeOnBackdrop: input.closeOnBackdrop !== false
  };
  if (input.formats && typeof input.formats === 'object' && !Array.isArray(input.formats)) {
    for (const ext of ALL_FORMAT_EXTS) {
      if (ext in input.formats) normalized.formats[ext] = input.formats[ext] !== false;
    }
  }
  const maxSize = Number(input.maxFileSizeMB);
  if (Number.isFinite(maxSize) && maxSize > 0) {
    normalized.maxFileSizeMB = Math.min(2048, Math.round(maxSize * 10) / 10);
  }
  return normalized;
}

export function countEnabledFormats(settings = getSettings()) {
  const formats = settings?.formats || {};
  return ALL_FORMAT_EXTS.filter((ext) => formats[ext] !== false).length;
}

// ----- Persistence -----
let memoryStore = null;
let cachedSettings = null;

function globalObject() {
  try {
    if (typeof globalThis !== 'undefined') return globalThis;
    if (typeof window !== 'undefined') return window;
  } catch {
    // ignore
  }
  return null;
}

function hasGMStorage(g) {
  try {
    return !!(g && typeof g.GM_getValue === 'function' && typeof g.GM_setValue === 'function');
  } catch {
    return false;
  }
}

function parseStoredJson(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  }
  return typeof value === 'object' ? value : null;
}

function readStoredValue() {
  const g = globalObject();
  if (!g) return memoryStore;
  if (hasGMStorage(g)) {
    // With a userscript manager available, GM storage is the single source of truth so
    // clearing script storage in the manager is not undone by a stale page localStorage copy.
    try {
      return parseStoredJson(g.GM_getValue(STORAGE_KEY, null)) || null;
    } catch {
      // fall through to localStorage
    }
  }
  try {
    if (g.localStorage && typeof g.localStorage.getItem === 'function') {
      return parseStoredJson(g.localStorage.getItem(LS_KEY));
    }
  } catch {
    // ignore privacy-mode / sandbox errors
  }
  return memoryStore;
}

function writeStoredValue(value) {
  const g = globalObject();
  if (hasGMStorage(g)) {
    try {
      g.GM_setValue(STORAGE_KEY, value);
      memoryStore = value;
      return true;
    } catch {
      // fall through to localStorage / memory
    }
  }
  if (g) {
    try {
      if (g.localStorage && typeof g.localStorage.setItem === 'function') {
        g.localStorage.setItem(LS_KEY, JSON.stringify(value));
        memoryStore = value;
        return true;
      }
    } catch {
      // ignore quota / sandbox errors
    }
  }
  memoryStore = value;
  return true; // in-memory fallback still keeps session settings alive
}

export function getSettings() {
  if (!cachedSettings) {
    cachedSettings = normalizeSettings(readStoredValue());
  }
  return cachedSettings;
}

export function saveSettings(next) {
  const normalized = normalizeSettings(next);
  writeStoredValue(normalized);
  cachedSettings = normalized;
  return normalized;
}

export function resetSettings() {
  return saveSettings(createDefaultSettings());
}

/** Reload from storage (useful after another context edited the settings). */
export function reloadSettings() {
  cachedSettings = null;
  return getSettings();
}

export function storageBackend() {
  const g = globalObject();
  try {
    if (g && typeof g.GM_getValue === 'function' && typeof g.GM_setValue === 'function') return 'script-manager';
  } catch {
    // ignore
  }
  try {
    if (g && g.localStorage && typeof g.localStorage.setItem === 'function') return 'local-storage';
  } catch {
    // ignore
  }
  return 'memory';
}

export function exportSettingsJson(settings = getSettings()) {
  return JSON.stringify({
    app: SETTINGS_APP_ID,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    settings: normalizeSettings(settings)
  }, null, 2);
}

export function parseSettingsJson(text) {
  let parsed;
  let source = text;
  if (typeof source !== 'string') source = String(source ?? '');
  const trimmed = source.trim();
  if (!trimmed) throw new Error('配置内容为空。');
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new Error('JSON 格式不正确，请检查括号、引号和逗号。');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('配置必须是一个 JSON 对象。');
  }
  const hasKnownFields = (obj) => !!(obj && typeof obj === 'object' && !Array.isArray(obj) && (
    Array.isArray(obj.domains) || Array.isArray(obj.whitelist) || Array.isArray(obj.blacklist) ||
    (obj.formats && typeof obj.formats === 'object') ||
    'domainMode' in obj || 'enabled' in obj || 'defaultMode' in obj ||
    'pdfMode' in obj || 'maxFileSizeMB' in obj || 'closeOnBackdrop' in obj
  ));
  let rawSettings = parsed;
  if (parsed.settings && typeof parsed.settings === 'object' && !Array.isArray(parsed.settings)) {
    if (parsed.app && parsed.app !== SETTINGS_APP_ID) {
      throw new Error('这不是「网页附件弹窗预览」导出的配置文件。');
    }
    if (!hasKnownFields(parsed.settings)) {
      throw new Error('未找到可识别的设置字段，请导入本脚本导出的 JSON 配置。');
    }
    rawSettings = parsed.settings;
  } else if (hasKnownFields(parsed)) {
    rawSettings = parsed;
  } else {
    throw new Error('未找到可识别的设置字段，请导入本脚本导出的 JSON 配置。');
  }
  return normalizeSettings(rawSettings);
}

function currentHostname() {
  try {
    return typeof location !== 'undefined' ? location.hostname : '';
  } catch {
    return '';
  }
}

/** Whether a clicked attachment should be intercepted (native click otherwise). */
export function shouldInterceptAttachment(info, settings = getSettings(), hostname = currentHostname()) {
  const s = settings || getSettings();
  if (!s.enabled) return false;
  if (!isHostAllowed(hostname, s)) return false;
  if (info?.extHint && !isFormatEnabled(info.extHint, s)) return false;
  return true;
}

export function formatGroupsWithLabels() {
  return FORMAT_GROUPS.map((group) => ({
    ...group,
    formats: group.exts.map((ext) => ({
      ext,
      label: FORMATS[ext]?.label || ext.toUpperCase(),
      short: FORMATS[ext]?.short || ext.toUpperCase(),
      tone: FORMATS[ext]?.tone || group.tone
    }))
  }));
}
