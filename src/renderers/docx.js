// DOCX preview: docx-preview renders the real page layout (pages, tables, styles, images,
// headers/footers, footnotes) inside the modal. Mammoth remains as a lightweight fallback
// for structurally unusual packages or environments where docx-preview cannot run.

import { renderAsync as renderDocxPreview } from 'docx-preview';
import mammoth from 'mammoth';
import { h } from '../ui/dom.js';

const DOCX_PREVIEW_OPTIONS = {
  className: 'docx',
  inWrapper: true,
  breakPages: true,
  ignoreWidth: false,
  ignoreHeight: false,
  ignoreFonts: false,
  useBase64URL: true,
  renderHeaders: true,
  renderFooters: true,
  renderFootnotes: true,
  renderEndnotes: true,
  renderChanges: true,
  renderComments: false,
  trimXmlDeclaration: true,
  ignoreLastRenderedPageBreak: false,
  hideWrapperOnPrint: true,
  debug: false,
  experimental: false
};

const ALLOWED_TAGS = new Set([
  'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'DIV', 'SPAN', 'STRONG', 'B', 'EM', 'I', 'U', 'S',
  'STRIKE', 'DEL', 'INS', 'SUB', 'SUP', 'BR', 'HR', 'UL', 'OL', 'LI', 'TABLE', 'THEAD',
  'TBODY', 'TFOOT', 'TR', 'TH', 'TD', 'BLOCKQUOTE', 'PRE', 'CODE', 'A', 'IMG', 'FIGURE',
  'FIGCAPTION', 'DL', 'DT', 'DD', 'MARK', 'SMALL'
]);
const DROP_TAGS = new Set([
  'SCRIPT', 'STYLE', 'IFRAME', 'FRAME', 'FRAMESET', 'OBJECT', 'EMBED', 'APPLET', 'LINK', 'META',
  'BASE', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'OPTION', 'SVG', 'MATH', 'VIDEO',
  'AUDIO', 'CANVAS', 'TEMPLATE', 'NOSCRIPT'
]);

const STYLE_MAP = [
  "p[style-name='Title'] => h1:fresh",
  "p[style-name='Subtitle'] => p.ap-doc-subtitle:fresh",
  "p[style-name='标题'] => h1:fresh",
  "p[style-name='副标题'] => p.ap-doc-subtitle:fresh",
  "p[style-name='标题 1'] => h1:fresh",
  "p[style-name='标题 2'] => h2:fresh",
  "p[style-name='标题 3'] => h3:fresh",
  "p[style-name='标题 4'] => h4:fresh"
];

function safeUrl(rawValue, kind) {
  const value = String(rawValue || '').trim();
  if (!value) return '';
  const normalized = value.replace(/[\u0000-\u0020\u007f]+/g, '');
  const schemeMatch = /^([a-z][a-z0-9+.-]*):/i.exec(normalized);
  if (!schemeMatch) return '';
  const scheme = `${schemeMatch[1].toLowerCase()}:`;
  if (kind === 'link') {
    return ['http:', 'https:', 'mailto:'].includes(scheme) ? value : '';
  }
  if (scheme === 'data:') {
    return /^data:image\/(?:png|jpe?g|gif|webp|bmp);/i.test(value) ? value : '';
  }
  if (scheme === 'http:' || scheme === 'https:' || scheme === 'blob:') return value;
  return '';
}

function sanitizeDocxHtml(html) {
  const template = document.createElement('template');
  template.innerHTML = String(html || '');
  const fragment = document.createDocumentFragment();

  const walk = (source, target) => {
    for (const node of [...source.childNodes]) {
      if (node.nodeType === Node.TEXT_NODE) {
        target.appendChild(document.createTextNode(node.nodeValue || ''));
        continue;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      const tag = node.tagName.toUpperCase();
      if (DROP_TAGS.has(tag)) continue;
      if (!ALLOWED_TAGS.has(tag)) {
        walk(node, target);
        continue;
      }
      const clean = document.createElement(tag.toLowerCase());
      for (const attr of [...node.attributes]) {
        const name = attr.name.toLowerCase();
        const value = attr.value;
        if (name === 'href' && tag === 'A') {
          const href = safeUrl(value, 'link');
          if (href) {
            clean.setAttribute('href', href);
            clean.setAttribute('target', '_blank');
            clean.setAttribute('rel', 'noopener noreferrer');
            clean.setAttribute('title', value);
          }
        } else if (name === 'src' && tag === 'IMG') {
          const src = safeUrl(value, 'image');
          if (src) {
            clean.setAttribute('src', src);
            clean.setAttribute('loading', 'lazy');
            clean.setAttribute('referrerpolicy', 'no-referrer');
          }
        } else if (name === 'alt' || name === 'title') {
          clean.setAttribute(name, value);
        } else if ((name === 'colspan' || name === 'rowspan') && (tag === 'TD' || tag === 'TH')) {
          if (/^\d{1,3}$/.test(value.trim())) clean.setAttribute(name, value.trim());
        } else if (name === 'start' && tag === 'OL') {
          if (/^-?\d{1,6}$/.test(value.trim())) clean.setAttribute('start', value.trim());
        }
      }
      if (tag === 'A' && !clean.hasAttribute('href')) {
        // Keep the text but drop unsafe anchors.
        walk(node, target);
        continue;
      }
      walk(node, clean);
      target.appendChild(clean);
    }
  };

  walk(template.content, fragment);
  return fragment;
}

function dataUriToBlob(uri) {
  const comma = uri.indexOf(',');
  if (comma === -1) throw new Error('invalid data uri');
  const meta = uri.slice(5, comma);
  const mime = (meta.split(';')[0] || 'image/png').trim();
  const payload = uri.slice(comma + 1);
  if (/;base64/i.test(meta)) {
    const binary = atob(payload.replace(/\s+/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }
  return new Blob([decodeURIComponent(payload)], { type: mime });
}

function hasMeaningfulContent(container) {
  if (!container) return false;
  if (container.textContent.trim().length > 0) return true;
  return !!container.querySelector('img, table, svg, hr');
}

// docx-preview writes its stylesheet into a real <style> element, which a strict
// Content-Security-Policy (style-src 'none') would block. Moving the generated CSS into
// the modal's shadow adoptedStyleSheets keeps the layout intact under such policies.
function adoptGeneratedStyles(styleHost, container) {
  const styleEls = [...styleHost.querySelectorAll('style')];
  if (!styleEls.length) return;
  const cssText = styleEls.map((el) => el.textContent || '').join('\n');
  const rootNode = container.getRootNode?.();
  const canAdopt = rootNode
    && rootNode.nodeType === Node.DOCUMENT_FRAGMENT_NODE
    && 'adoptedStyleSheets' in rootNode
    && typeof CSSStyleSheet === 'function';
  if (!cssText || !canAdopt) return;
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(cssText);
    rootNode.adoptedStyleSheets = [...rootNode.adoptedStyleSheets, sheet];
    styleHost.replaceChildren();
  } catch {
    // Keep the original <style> tags as a fallback.
  }
}

async function renderRichDocx(bytes, container) {
  const root = h('div', { class: 'ap-viewer ap-docx-viewer ap-docx-rich' });
  const scroll = h('div', { class: 'ap-docx-scroll ap-docx-rich-scroll' });
  const pages = h('div', { class: 'ap-docx-pages' });
  const styleHost = h('div', { class: 'ap-docx-style-host', 'aria-hidden': 'true' });
  scroll.appendChild(pages);
  root.append(scroll, styleHost);
  container.appendChild(root);
  try {
    const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    await renderDocxPreview(copy, pages, styleHost, DOCX_PREVIEW_OPTIONS);
    const renderedPage = pages.querySelector('section.docx, .docx-wrapper .docx');
    if (!renderedPage || !hasMeaningfulContent(pages)) {
      throw new Error('docx-preview returned no visible content');
    }
    adoptGeneratedStyles(styleHost, container);
    return root;
  } catch (error) {
    root.remove();
    throw error;
  }
}

async function renderMammothDocx(bytes, container) {
  let result;
  try {
    const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    result = await mammoth.convertToHtml({ arrayBuffer: copy }, {
      styleMap: STYLE_MAP,
      includeDefaultStyleMap: true
    });
  } catch (error) {
    throw new Error('无法解析该 Word 文档，文件可能已损坏或不是有效的 .docx 文件。', { cause: error });
  }

  const fragment = sanitizeDocxHtml(result?.value || '');
  const article = h('article', { class: 'ap-paper ap-docx ap-docx-fallback' });
  article.appendChild(fragment);

  // Data-URI images are moved to blob URLs; this tends to survive strict CSPs better
  // and lets us release memory when the preview closes.
  const objectUrls = [];
  const dataImages = [...article.querySelectorAll('img[src^="data:"]')];
  for (const img of dataImages) {
    const src = img.getAttribute('src');
    try {
      const blob = dataUriToBlob(src);
      const blobUrl = URL.createObjectURL(blob);
      objectUrls.push(blobUrl);
      img.setAttribute('src', blobUrl);
    } catch {
      // keep the original data URI as a fallback
    }
  }

  if (!hasMeaningfulContent(article)) {
    article.appendChild(h(
      'div',
      { class: 'ap-empty' },
      h('div', { class: 'ap-empty-title' }, '文档中没有可显示的内容'),
      h('div', null, '该 Word 文档不包含可预览的文本、表格或图片。')
    ));
  }

  const scroll = h('div', { class: 'ap-docx-scroll' }, article);
  const root = h('div', { class: 'ap-viewer ap-docx-viewer' }, scroll);
  container.appendChild(root);

  return {
    root,
    destroy() {
      for (const url of objectUrls) URL.revokeObjectURL(url);
    }
  };
}

export async function renderDocxViewer({ bytes, container }) {
  let richError = null;
  let richRoot = null;
  try {
    richRoot = await renderRichDocx(bytes, container);
  } catch (error) {
    richError = error;
    console.warn('[AttachmentPreview] High-fidelity DOCX renderer failed, falling back to mammoth:', error);
  }

  if (richRoot) {
    return {
      destroy() {
        // docx-preview keeps no timers or object URLs that need explicit release.
      }
    };
  }

  try {
    const fallback = await renderMammothDocx(bytes, container);
    return {
      destroy() {
        fallback.destroy();
      }
    };
  } catch (error) {
    throw new Error('无法解析该 Word 文档，文件可能已损坏或不是有效的 .docx 文件。', {
      cause: richError || error
    });
  }
}
