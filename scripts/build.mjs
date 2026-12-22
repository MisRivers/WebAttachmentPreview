import { build } from 'esbuild';
import {
  readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync, statSync
} from 'node:fs';
import { gzipSync } from 'node:zlib';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const noMinify = process.argv.includes('--no-minify');
const cacheDir = join(root, '.cache');
mkdirSync(cacheDir, { recursive: true });
mkdirSync(join(root, 'dist'), { recursive: true });

function loadPdfAssetsModule() {
  const cacheFile = join(cacheDir, 'pdf-assets-module.js');
  const cmapsDir = join(root, 'node_modules/pdfjs-dist/cmaps');
  const fontsDir = join(root, 'node_modules/pdfjs-dist/standard_fonts');
  const deps = [join(cmapsDir, 'UniGB-UCS2-H.bcmap'), join(fontsDir, 'LiberationSans-Regular.ttf')];
  if (existsSync(cacheFile) && deps.every((dep) => statSync(cacheFile).mtimeMs >= statSync(dep).mtimeMs)) {
    return readFileSync(cacheFile, 'utf8');
  }
  const encodeDir = (dir, filter) => {
    const entries = {};
    let raw = 0;
    let gz = 0;
    for (const name of readdirSync(dir).sort()) {
      if (filter && !filter(name)) continue;
      const buffer = readFileSync(join(dir, name));
      const compressed = gzipSync(buffer, { level: 9 });
      entries[name] = compressed.toString('base64');
      raw += buffer.length;
      gz += compressed.length;
    }
    console.log(`[assets] ${dir.split(/[\\/]/).pop()}: ${Object.keys(entries).length} files, raw ${(raw / 1024).toFixed(1)} KB -> gzip ${(gz / 1024).toFixed(1)} KB`);
    return entries;
  };
  const cmaps = encodeDir(cmapsDir, (name) => name.endsWith('.bcmap'));
  const fonts = encodeDir(fontsDir, (name) => !name.startsWith('LICENSE'));
  const moduleCode = `export const CMAPS = ${JSON.stringify(cmaps)};\nexport const STANDARD_FONTS = ${JSON.stringify(fonts)};\n`;
  writeFileSync(cacheFile, moduleCode, 'utf8');
  return moduleCode;
}

const metadata = `// ==UserScript==
// @name         网页附件弹窗预览
// @namespace    https://github.com/MisRivers/WebAttachmentPreview
// @version      ${pkg.version}
// @description  在任意网页点击 PDF / Word / Excel / PPT / WPS / 旧版 Office 等附件，先弹窗预览，确认后再下载；高保真还原 Word/PPT/WPS 版式，PDF 默认多页连续显示并可切换单页，支持居中固定与全屏两种弹窗，自动识别网页附件名并兼容登录会话；新增代码/配置、PSD/PSB、AI（PDF 兼容）、EPS、DXF/DWG/DWF、ZIP/TAR/GZ/RAR/7Z/BZ2/XZ 目录等格式预览；内置可视化设置中心，可自定义适配域名（白名单/黑名单、一键添加当前泛域名）、分类开关预览格式、调整预览行为并导入导出 JSON 配置。
// @author       MisRivers
// @license      MIT
// @icon         https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/assets/icon-128.png
// @homepageURL  https://github.com/MisRivers/WebAttachmentPreview
// @supportURL   https://github.com/MisRivers/WebAttachmentPreview/issues
// @downloadURL  https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.user.js
// @updateURL    https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.user.js
// @tag          附件预览
// @tag          文档预览
// @tag          PDF
// @tag          Word
// @tag          Excel
// @tag          PPT
// @tag          WPS
// @tag          办公工具
// @tag          效率工具
// @match        *://*/*
// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @connect      *
// ==/UserScript==
//
// Third-party libraries bundled for fully offline previews:
//   pdf.js 3.11.174 (Apache-2.0, Mozilla Foundation)
//   docx-preview 0.4.1 (Apache-2.0, Volodymyr Baydalka) for high-fidelity Word page rendering
//   mammoth 1.13.1 (BSD-2-Clause) as a fallback DOCX renderer
//   @aiden0z/pptx-renderer 1.4.0 (Apache-2.0) + ECharts 6 (Apache-2.0) for high-fidelity PowerPoint / WPS Presentation rendering
//   SheetJS xlsx 0.18.5 (Apache-2.0)
//   JSZip 3.10.1 (MIT / GPLv3)
//   ppt-codec 2.2.30 (MIT) and @mdgate/ppt 0.6.26 (MIT) for legacy PowerPoint / WPS Presentation
//   doc-preview parser (MIT, Copyright (c) 2025 zhenghy) vendored in src/vendor/doc-preview
//   for legacy Word / WPS Writer binary documents

`;

const plugins = [
  {
    name: 'virtual-pdf-assets',
    setup(api) {
      api.onResolve({ filter: /^virtual:pdf-assets$/ }, () => ({ path: 'virtual:pdf-assets', namespace: 'ap-virtual' }));
      api.onLoad({ filter: /^virtual:pdf-assets$/, namespace: 'ap-virtual' }, () => ({
        contents: loadPdfAssetsModule(),
        loader: 'js'
      }));
    }
  }
];

const startedAt = Date.now();
const result = await build({
  entryPoints: [join(root, 'src/main.js')],
  bundle: true,
  write: false,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  minify: !noMinify,
  charset: 'utf8',
  legalComments: 'eof',
  loader: { '.css': 'text' },
  banner: { js: metadata },
  plugins,
  logLevel: 'warning',
  define: {
    'process.env.NODE_ENV': '"production"',
    __APP_VERSION__: JSON.stringify(pkg.version)
  }
});

const code = result.outputFiles[0].text;
const outFile = join(root, 'dist', 'attachment-preview.user.js');
writeFileSync(outFile, code, 'utf8');
console.log(`[build] ${outFile}`);
console.log(`[build] ${(Buffer.byteLength(code) / 1024 / 1024).toFixed(2)} MB in ${((Date.now() - startedAt) / 1000).toFixed(1)}s${noMinify ? ' (unminified)' : ''}`);
