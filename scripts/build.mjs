import { build } from 'esbuild';
import { createHash } from 'node:crypto';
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
mkdirSync(join(root, 'dist', 'vendor'), { recursive: true });

const REPO_WEB = 'https://github.com/MisRivers/WebAttachmentPreview';
const RAW_BASE = 'https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main';
const REQUIRE_BASE = `https://cdn.jsdelivr.net/gh/MisRivers/WebAttachmentPreview@v${pkg.version}/dist/vendor`;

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

const fullMetadata = `// ==UserScript==
// @name         网页附件弹窗预览
// @namespace    ${REPO_WEB}
// @version      ${pkg.version}
// @description  在任意网页点击 PDF / Word / Excel / PPT / WPS / 旧版 Office 等附件，先弹窗预览，确认后再下载；高保真还原 Word/PPT/WPS 版式，PDF 默认多页连续显示并可切换单页，支持居中固定与全屏两种弹窗，自动识别网页附件名并兼容登录会话；新增代码/配置、PSD/PSB、AI（PDF 兼容）、EPS、DXF/DWG/DWF、ZIP/TAR/GZ/RAR/7Z/BZ2/XZ 目录等格式预览；内置可视化设置中心，可自定义适配域名（白名单/黑名单、一键添加当前泛域名）、分类开关预览格式、调整预览行为并导入导出 JSON 配置。
// @author       MisRivers
// @license      MIT
// @icon         ${RAW_BASE}/assets/icon-128.png
// @homepageURL  ${REPO_WEB}
// @supportURL   ${REPO_WEB}/issues
// @downloadURL  ${RAW_BASE}/dist/attachment-preview.user.js
// @updateURL    ${RAW_BASE}/dist/attachment-preview.user.js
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

function buildRequireMetadata({ pdfSha256, officeSha256 }) {
  return `// ==UserScript==
// @name         网页附件弹窗预览（轻量版）
// @namespace    ${REPO_WEB}
// @version      ${pkg.version}
// @description  轻量 @require 版：大依赖（PDF / Office / WPS 渲染器）通过 jsDelivr 远程加载，入口脚本更小，适合 Greasy Fork 等有代码长度限制的平台。在任意网页点击 PDF / Word / Excel / PPT / WPS / 旧版 Office 等附件，先弹窗预览，确认后再下载；支持 11 大分类 108 种格式、可视化设置中心与 JSON 配置导入导出。
// @author       MisRivers
// @license      MIT
// @icon         ${RAW_BASE}/assets/icon-128.png
// @homepageURL  ${REPO_WEB}
// @supportURL   ${REPO_WEB}/issues
// @downloadURL  ${RAW_BASE}/dist/attachment-preview.require.user.js
// @updateURL    ${RAW_BASE}/dist/attachment-preview.require.user.js
// @require      ${REQUIRE_BASE}/attachment-preview-pdf.js#sha256=${pdfSha256}
// @require      ${REQUIRE_BASE}/attachment-preview-office.js#sha256=${officeSha256}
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
// 轻量版说明：
//   PDF 引擎（pdf.js + worker + CMap/标准字体）与 Office 渲染依赖（docx-preview / mammoth / xlsx /
//   ppt-codec / @mdgate/ppt / @aiden0z/pptx-renderer + ECharts 等）通过 @require 从本仓库 v${pkg.version}
//   标签的 dist/vendor/ 远程加载；其余解析器（代码/PSD/EPS/DXF/DWG/DWF/压缩包等）与设置中心内置于本脚本。
//   两条 @require 均附带构建时生成的 #sha256= SRI 校验值：Greasy Fork 允许带 SRI 哈希的未收录外部脚本，
//   脚本管理器也会在加载时校验依赖完整性。完整离线单文件版请使用 dist/attachment-preview.user.js。

`;
}

function sha256Hex(content) {
  return createHash('sha256').update(content).digest('hex');
}

function pdfAssetsPlugin() {
  return {
    name: 'virtual-pdf-assets',
    setup(api) {
      api.onResolve({ filter: /^virtual:pdf-assets$/ }, () => ({ path: 'virtual:pdf-assets', namespace: 'ap-virtual' }));
      api.onLoad({ filter: /^virtual:pdf-assets$/, namespace: 'ap-virtual' }, () => ({
        contents: loadPdfAssetsModule(),
        loader: 'js'
      }));
    }
  };
}

function requireShimPlugin() {
  const shims = {
    'pdfjs-dist/build/pdf.js': 'pdfjs.js',
    'pdfjs-dist/build/pdf.worker.js': 'pdf-worker.js',
    'virtual:pdf-assets': 'pdf-assets.js',
    'docx-preview': 'docx-preview.js',
    'mammoth': 'mammoth.js',
    xlsx: 'xlsx.js',
    'ppt-codec': 'ppt-codec.js',
    '@mdgate/ppt': 'mdgate-ppt.js'
  };
  return {
    name: 'wap-require-shims',
    setup(api) {
      api.onResolve({ filter: /.*/ }, (args) => {
        const shim = shims[args.path];
        if (shim) return { path: join(root, 'src', 'require', 'shims', shim) };
        if (/pptx-engine\.js$/.test(args.path)) {
          return { path: join(root, 'src', 'require', 'shims', 'pptx-engine.js') };
        }
        return null;
      });
    }
  };
}

const commonBuildOptions = {
  bundle: true,
  write: false,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  minify: !noMinify,
  charset: 'utf8',
  legalComments: 'eof',
  loader: { '.css': 'text' },
  logLevel: 'warning',
  define: {
    'process.env.NODE_ENV': '"production"',
    __APP_VERSION__: JSON.stringify(pkg.version)
  }
};

async function buildOutput({ label, entryPoint, outFile, banner, plugins = [], metafile = false }) {
  const startedAt = Date.now();
  const result = await build({
    ...commonBuildOptions,
    entryPoints: [entryPoint],
    metafile,
    banner: banner ? { js: banner } : undefined,
    plugins
  });
  const code = result.outputFiles[0].text;
  writeFileSync(outFile, code, 'utf8');
  const bytes = Buffer.byteLength(code);
  console.log(
    `[build] ${label}: ${outFile} — ${(bytes / 1024 / 1024).toFixed(2)} MB (${bytes} bytes) in ${((Date.now() - startedAt) / 1000).toFixed(1)}s${noMinify ? ' (unminified)' : ''}`
  );
  return { code, bytes, metafile: result.metafile };
}

// 1. Full offline single-file userscript.
await buildOutput({
  label: 'full offline',
  entryPoint: join(root, 'src', 'main.js'),
  outFile: join(root, 'dist', 'attachment-preview.user.js'),
  banner: fullMetadata,
  plugins: [pdfAssetsPlugin()]
});

// 2. Remote @require dependency chunks (pinned by version tag on jsDelivr).
const vendorPdfResult = await buildOutput({
  label: 'vendor pdf',
  entryPoint: join(root, 'src', 'require', 'pdf-vendor.js'),
  outFile: join(root, 'dist', 'vendor', 'attachment-preview-pdf.js'),
  banner: `/*! WebAttachmentPreview v${pkg.version} remote PDF dependency bundle (pdf.js + CMap/standard fonts). Loaded via @require; third-party licenses follow. */\n`,
  plugins: [pdfAssetsPlugin()]
});

const vendorOfficeResult = await buildOutput({
  label: 'vendor office',
  entryPoint: join(root, 'src', 'require', 'office-vendor.js'),
  outFile: join(root, 'dist', 'vendor', 'attachment-preview-office.js'),
  banner: `/*! WebAttachmentPreview v${pkg.version} remote Office dependency bundle (docx-preview / mammoth / xlsx / ppt-codec / @mdgate/ppt / @aiden0z/pptx-renderer + ECharts). Loaded via @require; third-party licenses follow. */\n`
});

// 3. Lightweight userscript entry that consumes the @require chunks.
//    SRI hashes are computed from the exact vendor bytes produced above; Greasy Fork accepts
//    external scripts that are not on its allowlist only when the @require URL carries an SRI hash.
const pdfSha256 = sha256Hex(vendorPdfResult.code);
const officeSha256 = sha256Hex(vendorOfficeResult.code);
console.log(`[build] @require SRI: pdf sha256=${pdfSha256} office sha256=${officeSha256}`);

const requireResult = await buildOutput({
  label: 'require lite',
  entryPoint: join(root, 'src', 'main.js'),
  outFile: join(root, 'dist', 'attachment-preview.require.user.js'),
  banner: buildRequireMetadata({ pdfSha256, officeSha256 }),
  plugins: [requireShimPlugin()],
  metafile: true
});

const requireLimit = 2_097_152;
if (requireResult.bytes >= requireLimit) {
  throw new Error(`Lightweight script is too large for Greasy Fork: ${requireResult.bytes} bytes (limit ${requireLimit})`);
}
const forbiddenInputs = [
  'node_modules/pdfjs-dist/',
  'node_modules/@aiden0z/',
  'node_modules/echarts/',
  'node_modules/zrender/',
  'node_modules/xlsx/',
  'node_modules/docx-preview/',
  'node_modules/mammoth/',
  'node_modules/ppt-codec/',
  'node_modules/@mdgate/',
  'node_modules/jszip/'
];
const outputMeta = requireResult.metafile?.outputs?.[Object.keys(requireResult.metafile.outputs)[0]];
const bundledHeavy = Object.keys(outputMeta?.inputs || {}).filter((input) => forbiddenInputs.some((prefix) => input.replace(/\\/g, '/').includes(prefix)));
if (bundledHeavy.length) {
  throw new Error(`Heavy dependencies leaked into the lightweight script: ${bundledHeavy.join(', ')}`);
}
console.log(`[build] lightweight entry is ${(requireResult.bytes / 1024).toFixed(1)} KB (${((requireResult.bytes / requireLimit) * 100).toFixed(1)}% of Greasy Fork limit), no heavy dependencies bundled.`);
