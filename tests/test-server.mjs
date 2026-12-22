import http from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { ALL_FORMAT_EXTS } from '../src/core/settings.js';
import { buildFormatSample } from './format-fixtures.mjs';

export const MIME_BY_EXT = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.doc': 'application/msword',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.xls': 'application/vnd.ms-excel',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.wps': 'application/octet-stream',
  '.wpt': 'application/octet-stream',
  '.et': 'application/octet-stream',
  '.ett': 'application/octet-stream',
  '.dps': 'application/octet-stream',
  '.dpt': 'application/octet-stream',
  '.rtf': 'application/rtf',
  '.csv': 'text/csv; charset=utf-8',
  '.tsv': 'text/tab-separated-values; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.bmp': 'image/bmp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.py': 'text/x-python; charset=utf-8',
  '.yaml': 'application/yaml; charset=utf-8',
  '.diff': 'text/plain; charset=utf-8',
  '.tsv': 'text/tab-separated-values; charset=utf-8',
  '.bz2': 'application/x-bzip2',
  '.xz': 'application/x-xz',
  '.psd': 'image/vnd.adobe.photoshop',
  '.ai': 'application/illustrator',
  '.dxf': 'application/dxf',
  '.zip': 'application/zip',
  '.rar': 'application/vnd.rar',
  '.7z': 'application/x-7z-compressed',
  '.tar': 'application/x-tar',
  '.gz': 'application/gzip',
  '.tgz': 'application/x-gtar',
  '.dwg': 'image/vnd.dwg',
  '.dwf': 'application/vnd.dwf',
  '.eps': 'application/postscript'
};

const DOWNLOAD_MAP = {
  pdf: 'sample.pdf',
  docx: 'sample.docx',
  xlsx: 'sample.xlsx',
  pptx: 'sample.pptx',
  template: 'template.pptx',
  xls: 'sample.xls',
  csv: 'sample.csv',
  txt: 'notes.txt',
  json: 'data.json',
  doc: 'legacy-sample.doc',
  ppt: 'legacy-sample.ppt',
  ppts: 'legacy-simple.ppt',
  wps: 'legacy-sample.wps',
  et: 'legacy-sample.et',
  etx: 'modern-sample.et',
  dps: 'legacy-simple.dps',
  dpsx: 'modern-sample.dps',
  rtf: 'legacy-sample.rtf',
  embedded: 'embedded-xlsx.pptx',
  realform: 'real-form.docx',
  govdoc: 'gov-guide.doc',
  govwps: 'gov-review.wps',
  govpptx: 'gov-ppt.pptx',
  enc: 'encrypted-sample.docx',
  sf: 'standard-font.pdf',
  cmap: 'cmap-cjk.pdf',
  js: 'sample.js',
  py: 'sample.py',
  html: 'sample.html',
  yaml: 'sample.yaml',
  diff: 'sample.diff',
  psd: 'sample.psd',
  ai: 'sample.ai',
  dxf: 'sample.dxf',
  zip: 'sample.zip',
  rar: 'sample.rar',
  '7z': 'sample.7z',
  tar: 'sample.tar',
  tgz: 'sample.tar.gz',
  gz: 'sample.gz',
  dwg: 'sample.dwg',
  eps: 'sample.eps',
  bz2: 'sample.bz2',
  xz: 'sample.xz',
  jpg: 'sample.jpg',
  webp: 'sample.webp',
  gif: 'sample.gif',
  bmp: 'sample.bmp',
  avif: 'sample.avif'
};

function send(res, status, body, headers = {}) {
  const buffer = Buffer.isBuffer(body) ? body : Buffer.from(String(body), 'utf8');
  res.writeHead(status, {
    'Content-Length': buffer.length,
    'Cache-Control': 'no-store',
    ...headers
  });
  res.end(buffer);
}

const FILE_ALIASES = {
  'abc123.pdf': 'sample.pdf',
  'raw9921.pptx': 'sample.pptx',
  'hash7788.xlsx': 'sample.xlsx'
};

function serveFixture(res, fixturesDir, requestedName, extraHeaders = {}, disposition = '') {
  const safeRequested = basename(requestedName);
  const safeName = FILE_ALIASES[safeRequested] || safeRequested;
  const filePath = join(fixturesDir, safeName);
  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    send(res, 404, 'Not Found', { 'Content-Type': 'text/plain; charset=utf-8', ...extraHeaders });
    return;
  }
  const buffer = readFileSync(filePath);
  const type = MIME_BY_EXT[extname(safeName).toLowerCase()] || 'application/octet-stream';
  const headers = { 'Content-Type': type, ...extraHeaders };
  if (disposition) headers['Content-Disposition'] = disposition;
  send(res, 200, buffer, headers);
}

function handleDownload(res, fixturesDir, id, extraHeaders = {}) {
  const name = DOWNLOAD_MAP[id];
  if (!name) {
    send(res, 404, 'Unknown download id', { 'Content-Type': 'text/plain; charset=utf-8', ...extraHeaders });
    return;
  }
  const ext = extname(name).slice(1);
  serveFixture(res, fixturesDir, name, extraHeaders, `attachment; filename="export_${id}_tmp.${ext}"`);
}

export function createMainServer({ fixturesDir, harnessPath, crossBase = '' }) {
  let flakyHits = 0;
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const pathname = url.pathname;
    if (pathname === '/flaky.pdf') {
      flakyHits += 1;
      if (flakyHits === 1) {
        send(res, 500, 'Temporary failure', { 'Content-Type': 'text/plain; charset=utf-8' });
        return;
      }
      serveFixture(res, fixturesDir, 'sample.pdf');
      return;
    }
    if (pathname === '/slow.pdf') {
      const timer = setTimeout(() => {
        if (!res.writableEnded && !res.destroyed) serveFixture(res, fixturesDir, 'sample.pdf');
      }, 2500);
      res.on('close', () => clearTimeout(timer));
      return;
    }
    if (pathname === '/' || pathname === '/page.html') {
      const html = readFileSync(harnessPath, 'utf8').replaceAll('{{CROSS_ORIGIN}}', crossBase);
      send(res, 200, html, { 'Content-Type': 'text/html; charset=utf-8' });
      return;
    }
    if (pathname === '/csp.html') {
      send(res, 200, '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>CSP Test</title></head><body><h1>严格 CSP 页面</h1><p><a id="csp-pdf" href="/files/abc123.pdf">2025年度工作总结</a></p></body></html>', {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': "default-src 'self'; script-src 'none'; style-src 'none'; img-src 'self' data: blob:; connect-src 'self' blob: data:; worker-src 'none'; font-src 'self' data: blob:;"
      });
      return;
    }
    if (pathname === '/about.html') {
      send(res, 200, '<!doctype html><meta charset="utf-8"><title>关于</title><h1>关于系统</h1>', { 'Content-Type': 'text/html; charset=utf-8' });
      return;
    }
    if (pathname.startsWith('/download/format/')) {
      let ext = '';
      try {
        ext = decodeURIComponent(pathname.slice('/download/format/'.length)).replace(/\/+$/, '').toLowerCase();
      } catch {
        ext = '';
      }
      if (!ext || !ALL_FORMAT_EXTS.includes(ext)) {
        send(res, 404, 'Unknown format', { 'Content-Type': 'text/plain; charset=utf-8' });
        return;
      }
      const sample = buildFormatSample(fixturesDir, ext);
      if (!sample) {
        send(res, 404, 'Missing format sample', { 'Content-Type': 'text/plain; charset=utf-8' });
        return;
      }
      send(res, 200, sample.buffer, {
        'Content-Type': sample.contentType,
        'Content-Disposition': `attachment; filename="format_sample.${ext}"`
      });
      return;
    }
    if (pathname === '/download') {
      handleDownload(res, fixturesDir, url.searchParams.get('id') || '');
      return;
    }
    if (pathname.startsWith('/files/')) {
      serveFixture(res, fixturesDir, pathname.slice('/files/'.length));
      return;
    }
    if (pathname === '/err/403') {
      send(res, 403, 'Forbidden', { 'Content-Type': 'text/plain; charset=utf-8' });
      return;
    }
    if (pathname === '/err/500') {
      send(res, 500, 'Server Error', { 'Content-Type': 'text/plain; charset=utf-8' });
      return;
    }
    if (pathname === '/auth/login') {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Set-Cookie': 'auth_session=valid; Path=/; HttpOnly; SameSite=Lax',
        'Cache-Control': 'no-store'
      });
      res.end('<!doctype html><meta charset="utf-8"><title>登录成功</title><p>已登录，可以关闭此页面并重试。</p>');
      return;
    }
    if (pathname === '/auth/download') {
      const cookie = req.headers.cookie || '';
      if (/(?:^|;\s*)auth_session=valid(?:;|$)/.test(cookie)) {
        handleDownload(res, fixturesDir, url.searchParams.get('id') || 'docx');
      } else {
        send(res, 200, '<!doctype html><html><head><title>请先登录</title></head><body><h1>统一身份认证</h1><form><input name="user"><input type="password" name="pass"><button>登录</button></form></body></html>', { 'Content-Type': 'text/html; charset=utf-8' });
      }
      return;
    }
    if (pathname === '/err/bad.pdf') {
      send(res, 200, 'this is not a real pdf document', { 'Content-Type': 'application/pdf' });
      return;
    }
    if (pathname === '/err/html') {
      send(res, 200, '<!doctype html><html><head><title>请登录</title></head><body><form action="/login"><input name="u"><input type="password" name="p"><button>登录</button></form></body></html>', { 'Content-Type': 'text/html; charset=utf-8' });
      return;
    }
    if (pathname === '/err/empty') {
      send(res, 200, '', { 'Content-Type': 'text/plain; charset=utf-8' });
      return;
    }
    send(res, 404, 'Not Found', { 'Content-Type': 'text/plain; charset=utf-8' });
  });
}

export function createCrossServer({ fixturesDir }) {
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const origin = req.headers.origin;
    const cors = {
      'Access-Control-Allow-Origin': origin || '*',
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': '*',
      Vary: 'Origin'
    };
    if (req.method === 'OPTIONS') {
      res.writeHead(204, cors);
      res.end();
      return;
    }
    if (url.pathname === '/auth/login') {
      res.writeHead(200, {
        ...cors,
        'Content-Type': 'text/html; charset=utf-8',
        'Set-Cookie': 'cross_auth=valid; Path=/; SameSite=Lax',
        'Cache-Control': 'no-store'
      });
      res.end('<!doctype html><meta charset="utf-8"><title>登录成功</title><p>已登录。</p>');
      return;
    }
    if (url.pathname === '/auth/download') {
      const cookie = req.headers.cookie || '';
      if (/(?:^|;\s*)cross_auth=valid(?:;|$)/.test(cookie)) {
        handleDownload(res, fixturesDir, url.searchParams.get('id') || 'docx', cors);
      } else {
        send(res, 200, '<!doctype html><html><head><title>请先登录</title></head><body><h1>跨域统一认证</h1><form><input name="user"><input type="password" name="pass"></form></body></html>', { 'Content-Type': 'text/html; charset=utf-8', ...cors });
      }
      return;
    }
    if (url.pathname.startsWith('/files/')) {
      serveFixture(res, fixturesDir, url.pathname.slice('/files/'.length), cors);
      return;
    }
    if (url.pathname === '/download') {
      handleDownload(res, fixturesDir, url.searchParams.get('id') || '', cors);
      return;
    }
    send(res, 404, 'Not Found', { 'Content-Type': 'text/plain; charset=utf-8', ...cors });
  });
}

export function listen(server) {
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server.address().port));
  });
}
