// Decide whether a clicked link is an attachment and work out its page-derived name.
// The visible page text always wins over the download URL's own filename.

import { IMAGE_EXTS, UNKNOWN_FORMAT, getFormat } from './formats.js';
import { shouldInterceptAttachment } from './settings.js';
import {
  cleanDisplayLine,
  ensureExtension,
  extractAnchorTextInfo,
  extractFilenameFromText,
  extractPlainName,
  filenameFromUrl,
  findFilenames,
  isGenericText,
  stripLeadingLabels
} from './filename.js';

// Extensions that also occur in ordinary prose/titles (e.g. "Node.js 教程").
// A filename hint from link text or title/aria attributes is only trusted when the text
// is actually the filename itself (allowing download labels / trailing action words).
const WEAK_TEXT_EXTS = new Set([
  'txt', 'md', 'json', 'xml', 'log', 'yaml', 'yml', 'toml', 'ini', 'conf', 'cfg', 'env',
  'properties', 'lrc', 'srt', 'vtt',
  'js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx', 'vue', 'svelte', 'html', 'htm', 'css', 'scss', 'less',
  'py', 'java', 'cpp', 'hpp', 'cs', 'go', 'rs', 'php', 'rb', 'swift', 'kt', 'kts', 'scala',
  'sh', 'bash', 'zsh', 'bat', 'cmd', 'ps1', 'sql', 'lua', 'r', 'dart', 'diff', 'patch',
  'graphql', 'proto', 'pl', 'ai'
]);

// These extensions double as real country / generic top-level domains (example.ai, example.sh).
// They need an exact URL extension or an explicit download marker; a plain domain-looking link
// must stay a normal navigation link.
const TLD_LIKE_EXTS = new Set(['ai', 'sh', 'pl', 'rs', 'zip', 'md']);
const BRAND_JS_RE = /^(?:node|next|nuxt|vue|react|angular|three|d3|express|nest|alpine|ember|backbone|moment|chart|p5|pixi|socket|electron|vite|webpack|rollup|esbuild|babel|tailwind|jquery)\.js$/i;

const DATA_URL_ATTRS = [
  'data-url', 'data-href', 'data-src', 'data-file-url', 'data-download-url',
  'data-file', 'data-attachment-url', 'data-link'
];
const CONTEXT_ATTRS = [
  'data-filename', 'data-file-name', 'data-attachment-name', 'data-name', 'data-title',
  'title', 'aria-label', 'download', 'data-original-title'
];
const CONTEXT_ATTR_SELECTOR = CONTEXT_ATTRS.map((attr) => `[${attr}]`).join(',');
const EMPTY_URL_INFO = { name: null, ext: '', from: null };
const NON_NAME_LABELS = new Set([
  '操作', '序号', '文件名', '文件名称', '附件名称', '附件', '文件', '名称', '标题',
  '大小', '文件大小', '上传时间', '发布时间', '更新时间', '类型', '格式', '上传人', '上传者', '下载次数'
]);
const COLLECTION_TAGS = new Set(['UL', 'OL', 'DL', 'TBODY', 'THEAD', 'TFOOT', 'TABLE', 'NAV', 'MAIN']);

function resolveCandidateUrl(anchor) {
  const rawHref = (anchor.getAttribute('href') || '').trim();
  let candidate = rawHref;
  let usable = !!candidate && !candidate.startsWith('#') &&
    !/^(?:javascript|mailto|tel|sms|weixin|about|vbscript):/i.test(candidate);
  if (!usable) {
    for (const attr of DATA_URL_ATTRS) {
      const value = (anchor.getAttribute(attr) || '').trim();
      if (value && value !== '#' && !/^(?:javascript|mailto|tel|sms|weixin|about|vbscript):/i.test(value)) {
        candidate = value;
        usable = true;
        break;
      }
    }
  }
  if (!usable) return null;
  try {
    const url = new URL(candidate, document.baseURI);
    if (!/^(?:https?|blob|data):$/.test(url.protocol)) return null;
    return { href: url.href, protocol: url.protocol };
  } catch {
    return null;
  }
}

function firstWithExt(...infos) {
  for (const info of infos) {
    if (info && info.ext) return info;
  }
  return null;
}

function domDistance(a, b) {
  if (a === b) return 0;
  const ancestors = new Map();
  let node = a;
  let depth = 0;
  while (node) {
    ancestors.set(node, depth);
    depth += 1;
    node = node.parentNode;
  }
  let other = b;
  let otherDepth = 0;
  while (other) {
    if (ancestors.has(other)) return ancestors.get(other) + otherDepth;
    otherDepth += 1;
    other = other.parentNode;
  }
  return 999;
}

function isPreceding(a, b) {
  return a !== b && !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
}

function isElementHidden(el) {
  if (!el || !(el instanceof Element)) return false;
  if (el.hidden) return true;
  if (el.closest('[hidden], [aria-hidden="true"]')) return true;
  try {
    const style = getComputedStyle(el);
    return style.display === 'none' || style.visibility === 'hidden';
  } catch {
    return false;
  }
}

function looksLikeCollection(scope, anchor) {
  if (COLLECTION_TAGS.has(scope.tagName)) return true;
  const children = scope.children;
  if (!children || !children.length) return false;
  if (children.length >= 8) return true;
  let anchorChild = null;
  for (const child of children) {
    if (child.contains(anchor)) {
      anchorChild = child;
      break;
    }
  }
  if (!anchorChild) return false;
  // A container holding two or more unrelated interactive items outside the anchor's own
  // branch is a list/section, not the card or row that owns this attachment.
  let outsideInteractive = 0;
  for (const el of scope.querySelectorAll('a[href], button, [role="button"]')) {
    if (el === anchor || anchor.contains(el)) continue;
    if (anchorChild.contains(el)) continue;
    outsideInteractive += 1;
    if (outsideInteractive >= 2) return true;
  }
  if (children.length < 3) return false;
  const sameTag = [...children].filter((child) => child.tagName === anchorChild.tagName);
  if (sameTag.length < 3) return false;
  const interactive = sameTag.filter((child) => child.querySelector('a[href], button, [role="button"]'));
  return interactive.length >= 2;
}

function looksLikeDownloadEndpoint(url) {
  try {
    const parsed = new URL(url);
    if (/(?:^|[/_.-])(?:download|downfile|filedown|downloadfile|getfile|attach|attachment|fujian)(?:[/_.?=&-]|$)/i.test(parsed.pathname)) return true;
    return /(?:download|attach|fujian|file_?id|attach_?id|file_?name)/i.test(parsed.search);
  } catch {
    return false;
  }
}

function looksLikeNonAttachmentText(text) {
  return /(?:客户端|安装包|安装程序|浏览器|播放器|插件|软件下载|应用下载|app\s*下载|立即体验|注册|登录)/i.test(String(text || ''));
}

/** True when the URL looks like a regular web page navigation rather than a downloadable file. */
function looksLikeWebPageUrl(href) {
  try {
    const url = new URL(href);
    const path = url.pathname.replace(/\/+$/, '');
    if (!path) return true;
    return /\.(?:html?|shtml|xhtml|php|aspx?|jsp|do|action)$/i.test(path);
  } catch {
    return false;
  }
}

function isExplicitFilenameText(rawText, fileName) {
  const name = String(fileName || '').trim().toLowerCase();
  if (!name) return false;
  let s = String(rawText || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s) return false;
  if (s.toLowerCase() === name) return true;
  s = stripLeadingLabels(s);
  for (let i = 0; i < 2; i += 1) {
    const next = s
      .replace(/\s*(?:点击|立即|免费|在线|直接)?(?:下载|查看|预览|打开|阅读|获取)(?:附件|文件|文档)?\s*$/, '')
      .replace(/\s*(?:download|view|open|preview)(?:\s+(?:file|attachment))?\s*$/i, '')
      .replace(/[\s"'“”‘’《》【】\[\]()（）<>·•|｜,，;；:：]+$/g, '')
      .trim();
    if (next === s) break;
    s = next;
  }
  return s.toLowerCase() === name;
}

function collectContextFileCandidates(scope, anchor) {
  const candidates = [];
  const attrEls = scope.querySelectorAll(CONTEXT_ATTR_SELECTOR);
  let inspected = 0;
  for (const el of attrEls) {
    inspected += 1;
    if (inspected > 120) break;
    if (anchor.contains(el) || el.contains(anchor)) continue;
    if (el.closest('[data-ap-ignore]')) continue;
    for (const attr of CONTEXT_ATTRS) {
      const value = el.getAttribute(attr);
      if (!value) continue;
      const info = extractFilenameFromText(value);
      if (info) {
        candidates.push({ name: info.name, ext: info.ext, node: el, fromAttr: true });
        break;
      }
    }
  }

  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (anchor.contains(parent)) return NodeFilter.FILTER_REJECT;
      if (parent.closest('script, style, noscript, template, textarea, select, option, svg, canvas, [hidden], [aria-hidden="true"], [data-ap-ignore]')) {
        return NodeFilter.FILTER_REJECT;
      }
      const value = node.nodeValue;
      if (!value || value.length > 700 || value.trim().length < 4) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  let node;
  let textCount = 0;
  while ((node = walker.nextNode())) {
    textCount += 1;
    if (textCount > 80 || candidates.length > 60) break;
    const files = findFilenames(node.nodeValue);
    for (const file of files) {
      candidates.push({ name: file.name, ext: file.ext, node: node.parentElement, fromAttr: false });
    }
  }
  return candidates;
}

function pickBestCandidate(candidates, anchor) {
  let best = null;
  let bestScore = Infinity;
  const seen = new Map();
  for (const candidate of candidates) {
    const distance = domDistance(candidate.node, anchor);
    const precedes = isPreceding(candidate.node, anchor);
    const score = distance * 10 + (precedes ? 0 : 2.5) + (candidate.fromAttr ? 0.3 : 0) + candidate.name.length / 1000;
    const previous = seen.get(candidate.name);
    if (previous !== undefined && previous <= score) continue;
    seen.set(candidate.name, score);
    if (score < bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return best ? { name: best.name, ext: best.ext, distance: bestScore } : null;
}

/** Find "xxx.pdf" style text or attributes in the anchor's surrounding item/card/row. */
function findContextFilename(anchor) {
  let scope = anchor.parentElement;
  let level = 0;
  while (scope && level < 5 && scope !== document.body && scope !== document.documentElement) {
    if (level > 0 && looksLikeCollection(scope, anchor)) break;
    const candidates = collectContextFileCandidates(scope, anchor);
    if (candidates.length) {
      const picked = pickBestCandidate(candidates, anchor);
      if (picked) return picked;
    }
    scope = scope.parentElement;
    level += 1;
  }
  return null;
}

function plainNameFromNode(node, anchor) {
  if (!node) return '';
  let text = '';
  if (node.nodeType === Node.TEXT_NODE) {
    const parent = node.parentElement;
    if (!parent) return '';
    if (anchor.contains(parent)) return '';
    if (parent.closest('a, button, script, style, noscript, template, textarea, select, svg, canvas, [hidden], [aria-hidden="true"], [data-ap-ignore]')) return '';
    text = node.nodeValue || '';
  } else if (node.nodeType === Node.ELEMENT_NODE) {
    if (node === anchor || node.contains(anchor) || anchor.contains(node)) return '';
    if (/^(?:A|BUTTON|INPUT|SELECT|TEXTAREA|SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|IMG|VIDEO|AUDIO|CANVAS|IFRAME|OBJECT)$/.test(node.tagName)) return '';
    if (node.querySelector('a[href], button, [role="button"]')) return '';
    if (isElementHidden(node)) return '';
    text = node.innerText || node.textContent || '';
  } else {
    return '';
  }
  const compact = String(text).replace(/[\uE000-\uF8FF\u200b-\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim();
  if (!compact) return '';
  if (/[：:]/.test(stripLeadingLabels(compact))) return '';
  if (/^\d{4}[-/.年]\d{1,2}[-/.月]\d{1,2}日?(?:\s+\d{1,2}:\d{2}(?::\d{2})?)?$/.test(compact)) return '';
  if (/(?:上传|发布|更新|修改|下载|浏览)\s*(?:时间|日期|次数|人|量)/.test(compact)) return '';
  const value = extractPlainName(compact, 70);
  if (!value || value.length < 2) return '';
  if (NON_NAME_LABELS.has(value) || isGenericText(value)) return '';
  return value;
}

/** Find a nearby plain-text title (without extension) for generic links such as "下载". */
function findContextPlainName(anchor) {
  let node = anchor;
  for (let level = 0; level < 4 && node && node !== document.body && node !== document.documentElement; level += 1) {
    const parent = node.parentElement;
    if (!parent) break;
    if (level > 0 && looksLikeCollection(parent, anchor)) break;
    for (let sibling = node.previousSibling; sibling; sibling = sibling.previousSibling) {
      const value = plainNameFromNode(sibling, anchor);
      if (value) return value;
    }
    for (let sibling = node.nextSibling; sibling; sibling = sibling.nextSibling) {
      const value = plainNameFromNode(sibling, anchor);
      if (value) return value;
    }
    node = parent;
  }
  return '';
}

/**
 * Inspect an anchor. Returns null when it is not an attachment link.
 * Returned shape:
 * { anchor, url, extHint, formatHint, pageName, source, hadDownloadAttr }
 */
export function identifyAttachment(anchor) {
  if (!anchor || anchor.nodeType !== Node.ELEMENT_NODE) return null;
  if (isInsideIgnoredTree(anchor)) return null;
  if (anchor.isContentEditable) return null;

  const resolved = resolveCandidateUrl(anchor);
  if (!resolved) return null;

  const urlInfo = resolved.protocol === 'http:' || resolved.protocol === 'https:'
    ? filenameFromUrl(resolved.href)
    : EMPTY_URL_INFO;

  const textInfo = extractAnchorTextInfo(anchor);
  const hasDownloadAttr = anchor.hasAttribute('download');
  const downloadEndpoint = looksLikeDownloadEndpoint(resolved.href);
  const webPageUrl = looksLikeWebPageUrl(resolved.href);
  // Normal navigation links (.html/, /post/123, etc.) are never treated as attachments unless
  // the link explicitly asks for a download. This prevents article links surrounded by nearby
  // attachment filenames from being swallowed by the preview.
  if (webPageUrl && !downloadEndpoint && !hasDownloadAttr) return null;

  // Link text such as "Node.js 教程" is a title, not the filename "Node.js".
  if (textInfo.hadFile && textInfo.file && WEAK_TEXT_EXTS.has(textInfo.file.ext) &&
      (!isExplicitFilenameText(textInfo.raw, textInfo.file.name) || BRAND_JS_RE.test(textInfo.file.name))) {
    const displayText = cleanDisplayLine(textInfo.raw, 160);
    textInfo.hadFile = false;
    textInfo.file = null;
    textInfo.text = displayText;
    textInfo.generic = !displayText || isGenericText(displayText);
  }

  const downloadRaw = anchor.getAttribute('download') || '';
  const titleRaw = anchor.getAttribute('title') || '';
  const ariaRaw = anchor.getAttribute('aria-label') || '';
  let dataRaw = '';
  for (const attr of ['data-filename', 'data-file-name', 'data-attachment-name', 'data-name']) {
    const value = anchor.getAttribute(attr);
    if (value) {
      dataRaw = value;
      break;
    }
  }

  const downloadFile = downloadRaw ? extractFilenameFromText(downloadRaw) : null;
  const dataFile = dataRaw ? extractFilenameFromText(dataRaw) : null;
  let titleFile = extractFilenameFromText(titleRaw);
  let ariaFile = extractFilenameFromText(ariaRaw);
  if (titleFile && WEAK_TEXT_EXTS.has(titleFile.ext) && !isExplicitFilenameText(titleRaw, titleFile.name)) titleFile = null;
  if (ariaFile && WEAK_TEXT_EXTS.has(ariaFile.ext) && !isExplicitFilenameText(ariaRaw, ariaFile.name)) ariaFile = null;

  const contextFile = textInfo.hadFile ? null : findContextFilename(anchor);
  const canUseContextFile = downloadEndpoint || (hasDownloadAttr && !webPageUrl);

  let baseName = '';
  let extHint = '';
  let source = '';

  if (textInfo.hadFile) {
    baseName = textInfo.file.name;
    extHint = textInfo.file.ext;
    source = 'link-text';
  } else {
    const generic = textInfo.generic || !textInfo.text;
    if (!generic) {
      // The link text is a real title (e.g. "2025年度工作总结") but has no extension.
      const extPick = firstWithExt(dataFile, titleFile, ariaFile, downloadFile, urlInfo);
      if (extPick) {
        baseName = textInfo.text;
        extHint = extPick.ext;
        source = 'link-text';
      } else if (contextFile && canUseContextFile) {
        baseName = contextFile.name;
        extHint = contextFile.ext;
        source = 'context';
      } else if ((downloadEndpoint || (hasDownloadAttr && !webPageUrl)) && !looksLikeNonAttachmentText(textInfo.text)) {
        // No extension anywhere on the page, but the link is clearly a download:
        // preview it and determine the real format from the response bytes.
        baseName = textInfo.text;
        extHint = '';
        source = 'link-text';
      } else {
        return null;
      }
    } else {
      // Generic link text: "下载", "预览", icon only, etc.
      if (contextFile && canUseContextFile) {
        baseName = contextFile.name;
        extHint = contextFile.ext;
        source = 'context';
      } else {
        const extPick = firstWithExt(dataFile, titleFile, ariaFile, downloadFile, urlInfo);
        const plainContext = findContextPlainName(anchor);
        const plainData = !dataFile && dataRaw ? extractPlainName(dataRaw, 100) : '';
        const plainTitle = !titleFile && titleRaw ? extractPlainName(titleRaw, 80) : '';
        const plainAria = !ariaFile && ariaRaw ? extractPlainName(ariaRaw, 80) : '';
        const plainDownload = !downloadFile && downloadRaw ? extractPlainName(downloadRaw, 100) : '';

        if (!extPick) {
          // Unknown extension: only try download-endpoint links when the page gives us a
          // real attachment name nearby (e.g. a title span next to a "下载" button).
          if (!canUseContextFile) return null;
          const fallbackNamed = [
            ['context', plainContext],
            ['data-attr', dataFile ? dataFile.name : plainData],
            ['title', titleFile ? titleFile.name : plainTitle],
            ['aria-label', ariaFile ? ariaFile.name : plainAria],
            ['download-attr', downloadFile ? downloadFile.name : plainDownload]
          ].find(([, value]) => !!value);
          if (!fallbackNamed) return null;
          source = fallbackNamed[0];
          baseName = fallbackNamed[1];
          extHint = '';
        } else {
          extHint = extPick.ext;
          const named = [
            ['context', plainContext],
            ['data-attr', dataFile ? dataFile.name : plainData],
            ['title', titleFile ? titleFile.name : plainTitle],
            ['aria-label', ariaFile ? ariaFile.name : plainAria],
            ['download-attr', downloadFile ? downloadFile.name : plainDownload],
            ['url', urlInfo.name]
          ].find(([, value]) => !!value);
          if (!named) return null;
          source = named[0];
          baseName = named[1];
        }
      }
    }
  }

  const formatHint = extHint ? getFormat(extHint) : UNKNOWN_FORMAT;
  if (!formatHint) return null;

  // .html/.htm links are overwhelmingly normal web navigation; only preview them as source
  // code when the link clearly marks a downloadable file.
  if ((extHint === 'html' || extHint === 'htm') && !downloadEndpoint && !hasDownloadAttr && !dataFile) {
    return null;
  }

  // Extensions that double as TLDs need a file-like URL or explicit download marker.
  if (TLD_LIKE_EXTS.has(extHint) && !downloadEndpoint && !hasDownloadAttr && !dataFile && urlInfo.ext !== extHint) {
    return null;
  }

  // Ordinary image links are left alone; only intercept when the page clearly marks an image attachment.
  if (IMAGE_EXTS.has(extHint)) {
    const explicitImage = (textInfo.hadFile && textInfo.file && IMAGE_EXTS.has(textInfo.file.ext)) ||
      !!dataFile || !!titleFile || !!ariaFile || !!downloadFile || hasDownloadAttr;
    if (!explicitImage) return null;
  }

  const pageName = ensureExtension(baseName, extHint);
  return {
    anchor,
    url: resolved.href,
    extHint,
    formatHint,
    pageName,
    source,
    hadDownloadAttr: hasDownloadAttr
  };
}

function isInsideIgnoredTree(node) {
  if (!node || typeof node.closest !== 'function') return false;
  if (node.closest('[data-ap-ignore], [data-web-attachment-preview]')) return true;
  try {
    let root = typeof node.getRootNode === 'function' ? node.getRootNode() : null;
    for (let depth = 0; depth < 6 && root && root !== document; depth += 1) {
      const host = root.host;
      if (!host) break;
      if (host.hasAttribute?.('data-web-attachment-preview') || host.closest?.('[data-ap-ignore]')) return true;
      root = typeof host.getRootNode === 'function' ? host.getRootNode() : null;
    }
  } catch {
    // ignore
  }
  return false;
}

/**
 * Global capture-phase click handler. Normal left clicks on attachment links are
 * turned into previews; modifier clicks, middle clicks and ignored areas keep native behaviour.
 * Uses composedPath so links inside open shadow roots on host pages are recognised too.
 */
export function installAttachmentInterceptor(onPreview) {
  const handler = (event) => {
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
    let anchor = null;
    for (const node of path) {
      if (node instanceof Element && typeof node.matches === 'function' && node.matches('a[href], area[href]')) {
        anchor = node;
        break;
      }
    }
    if (!anchor) {
      const target = path[0] instanceof Element ? path[0] : (event.target instanceof Element ? event.target : null);
      anchor = target ? target.closest('a[href], area[href]') : null;
    }
    if (!anchor || isInsideIgnoredTree(anchor)) return;
    const info = identifyAttachment(anchor);
    if (!info) return;
    if (!shouldInterceptAttachment(info)) return; // disabled / out of domain scope / format off: native click
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    onPreview(info, anchor);
  };
  window.addEventListener('click', handler, true);
  return () => window.removeEventListener('click', handler, true);
}
