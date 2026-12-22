// Generates fixtures for code/text, PSD/AI/DXF, ZIP/TAR/GZ and archive notice formats.
import { mkdirSync, writeFileSync, readFileSync, copyFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync, crc32 } from 'node:zlib';
import JSZip from 'jszip';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'tests', 'fixtures');
mkdirSync(outDir, { recursive: true });

// ---------- Code / config text fixtures ----------
writeFileSync(join(outDir, 'sample.js'), `// 前端工具函数示例
import { formatDate } from './date.js';

const API_BASE = "https://api.example.com/v1";
const RETRY_LIMIT = 3;

/**
 * 请求接口并自动重试
 * @param {string} path 接口路径
 */
export async function requestJson(path, options = {}) {
  const url = \`\${API_BASE}/\${path.replace(/^\\//, '')}\`;
  let lastError = null;
  for (let attempt = 1; attempt <= RETRY_LIMIT; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...options,
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
      });
      if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
      return await response.json();
    } catch (error) {
      lastError = error;
      console.warn('request failed', attempt, error.message);
    }
  }
  throw lastError || new Error('request failed');
}

export const isReady = true;
export const emptyValue = null;
export const maxItems = 100;
`, 'utf8');

writeFileSync(join(outDir, 'sample.py'), `"""数据清洗脚本示例。"""
from datetime import datetime
import json


class RecordCleaner:
    """清理用户提交的记录。"""

    def __init__(self, max_length: int = 80):
        self.max_length = max_length
        self.count = 0

    def clean_name(self, value: str) -> str:
        # 去掉首尾空白并限制长度
        text = (value or "").strip()
        if not text:
            return "未命名"
        return text[: self.max_length]

    def process(self, rows: list[dict]) -> list[dict]:
        results = []
        for index, row in enumerate(rows):
            if row.get("deleted") is True or row.get("name") is None:
                continue
            results.append({
                "id": index + 1,
                "name": self.clean_name(row.get("name", "")),
                "updated": datetime.now().isoformat(timespec="seconds"),
            })
            self.count += 1
        return results


if __name__ == "__main__":
    data = [{"name": "  张三  "}, {"name": None}, {"name": "李四", "deleted": True}]
    print(json.dumps(RecordCleaner().process(data), ensure_ascii=False, indent=2))
`, 'utf8');

writeFileSync(join(outDir, 'sample.html'), `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>附件预览示例</title>
  <style>
    body { margin: 0; font-family: "Microsoft YaHei", sans-serif; background: #f8fafc; }
    .card { max-width: 680px; margin: 48px auto; padding: 28px; border-radius: 16px; background: #fff; }
    .btn { padding: 8px 16px; border: 0; border-radius: 8px; background: #2563eb; color: #fff; }
  </style>
</head>
<body>
  <main class="card">
    <h1>网页附件弹窗预览</h1>
    <!-- 点击按钮查看附件 -->
    <p>这是一个 .html 源码文件预览测试页面，用于验证标签、属性与中文内容的高亮显示。</p>
    <button class="btn" type="button" onclick="alert('preview ok')">立即体验</button>
  </main>
  <script>
    const ready = true;
    if (ready) console.log('sample html loaded');
  </script>
</body>
</html>
`, 'utf8');

writeFileSync(join(outDir, 'sample.yaml'), `# 应用配置示例
app:
  name: WebAttachmentPreview
  version: "1.0.2"
  enabled: true
  retry: 3
  timeout: 12.5

features:
  - preview
  - settings
  - archives

paths:
  uploads: /data/uploads
  cache: /tmp/preview-cache
  note: '支持中文与单引号字符串'
`, 'utf8');

writeFileSync(join(outDir, 'sample.diff'), `--- a/src/app.js
+++ b/src/app.js
@@ -1,4 +1,5 @@
 export function boot() {
-  startLegacy();
+  startPreview();
+  enableSettings();
   return true;
 }
`, 'utf8');

// ---------- PDF-compatible Illustrator fixture ----------
copyFileSync(join(outDir, 'sample.pdf'), join(outDir, 'sample.ai'));

// ---------- PSD fixture (80×60, 8-bit RGB, PackBits RLE) ----------
function packBitsLiteral(row) {
  const out = [];
  for (let i = 0; i < row.length; i += 128) {
    const chunk = row.slice(i, i + 128);
    out.push(chunk.length - 1, ...chunk);
  }
  return Buffer.from(out);
}

function makePsd() {
  const width = 80;
  const height = 60;
  const channels = 3;
  const pixels = (x, y) => {
    if (y < height / 2) return x < width / 2 ? [220, 56, 56] : [245, 158, 11];
    return x < width / 2 ? [20, 184, 166] : [79, 70, 229];
  };
  const rows = [];
  for (let c = 0; c < channels; c += 1) {
    for (let y = 0; y < height; y += 1) {
      const row = Buffer.alloc(width);
      for (let x = 0; x < width; x += 1) row[x] = pixels(x, y)[c];
      rows.push(packBitsLiteral(row));
    }
  }
  const header = Buffer.alloc(26);
  header.write('8BPS', 0, 'ascii');
  header.writeUInt16BE(1, 4);
  header.writeUInt16BE(channels, 12);
  header.writeUInt32BE(height, 14);
  header.writeUInt32BE(width, 18);
  header.writeUInt16BE(8, 22);
  header.writeUInt16BE(3, 24); // RGB
  const colorMode = Buffer.alloc(4);
  const resources = Buffer.alloc(4);
  const layers = Buffer.alloc(4);
  const compression = Buffer.alloc(2);
  compression.writeUInt16BE(1, 0); // RLE
  const counts = Buffer.alloc(rows.length * 2);
  rows.forEach((row, i) => counts.writeUInt16BE(row.length, i * 2));
  return Buffer.concat([header, colorMode, resources, layers, compression, counts, ...rows]);
}
writeFileSync(join(outDir, 'sample.psd'), makePsd());

// ---------- DXF fixture (ASCII 2D drawing) ----------
const dxfPairs = [
  ['0', 'SECTION'], ['2', 'HEADER'],
  ['9', '$ACADVER'], ['1', 'AC1015'],
  ['0', 'ENDSEC'],
  ['0', 'SECTION'], ['2', 'BLOCKS'],
  ['0', 'BLOCK'], ['8', '0'], ['2', 'BOLT'], ['10', '0'], ['20', '0'],
  ['0', 'CIRCLE'], ['8', '0'], ['62', '7'], ['10', '0'], ['20', '0'], ['40', '4'],
  ['0', 'ENDBLK'],
  ['0', 'ENDSEC'],
  ['0', 'SECTION'], ['2', 'ENTITIES'],
  ['0', 'LINE'], ['8', 'FRAME'], ['62', '7'], ['10', '0'], ['20', '0'], ['11', '140'], ['21', '0'],
  ['0', 'LINE'], ['8', 'FRAME'], ['62', '7'], ['10', '140'], ['20', '0'], ['11', '140'], ['21', '80'],
  ['0', 'LINE'], ['8', 'FRAME'], ['62', '7'], ['10', '140'], ['20', '80'], ['11', '0'], ['21', '80'],
  ['0', 'LINE'], ['8', 'FRAME'], ['62', '7'], ['10', '0'], ['20', '80'], ['11', '0'], ['21', '0'],
  ['0', 'LWPOLYLINE'], ['8', 'PART'], ['62', '4'], ['90', '5'], ['70', '1'],
  ['10', '20'], ['20', '20'], ['10', '55'], ['20', '20'], ['10', '65'], ['20', '35'],
  ['10', '45'], ['20', '52'], ['10', '18'], ['20', '38'],
  ['0', 'CIRCLE'], ['8', 'HOLE'], ['62', '3'], ['10', '95'], ['20', '42'], ['40', '18'],
  ['0', 'ARC'], ['8', 'GUIDE'], ['62', '2'], ['10', '95'], ['20', '42'], ['40', '28'], ['50', '15'], ['51', '165'],
  ['0', 'ELLIPSE'], ['8', 'AUX'], ['62', '5'], ['10', '95'], ['20', '42'], ['11', '34'], ['21', '0'], ['40', '0.55'], ['41', '0'], ['42', '6.283185'],
  ['0', 'SPLINE'], ['8', 'AIRFOIL'], ['62', '6'], ['71', '2'], ['72', '5'], ['73', '3'],
  ['40', '0'], ['40', '0'], ['40', '0'], ['40', '1'], ['40', '1'],
  ['10', '75'], ['20', '10'], ['10', '105'], ['20', '22'], ['10', '130'], ['20', '10'],
  ['0', 'TEXT'], ['8', 'TEXT'], ['62', '7'], ['10', '12'], ['20', '68'], ['40', '6'], ['50', '0'], ['1', 'DXF 图纸预览示例'],
  ['0', 'MTEXT'], ['8', 'TEXT'], ['62', '2'], ['10', '12'], ['20', '60'], ['40', '4'],
  ['1', 'mtext line one\\Pline two'],
  ['0', 'INSERT'], ['8', 'BOLT'], ['2', 'BOLT'], ['10', '115'], ['20', '66'], ['41', '1.3'], ['42', '1.3'], ['50', '25'],
  ['0', 'ENDSEC'],
  ['0', 'EOF']
];
writeFileSync(join(outDir, 'sample.dxf'), dxfPairs.map(([code, value]) => `${code}\n${value}`).join('\n') + '\n', 'utf8');

// ---------- ZIP fixture ----------
{
  const zip = new JSZip();
  const fixedDate = new Date('2026-01-15T10:30:00');
  zip.file('docs/说明.txt', '压缩包目录预览示例\n支持中文文件名。\n', { date: fixedDate, createFolders: false });
  zip.file('src/index.js', "export function hello(name) {\n  return `Hello, ${name}!`;\n}\n", { date: fixedDate, createFolders: false });
  zip.file('src/utils/format.js', 'export const pad = (value) => String(value).padStart(2, "0");\n', { date: fixedDate, createFolders: false });
  zip.file('images/pixel.png', readFileSync(join(outDir, 'photo.png')), { binary: true, date: fixedDate, createFolders: false });
  zip.file('empty.txt', '', { date: fixedDate, createFolders: false });
  const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } });
  writeFileSync(join(outDir, 'sample.zip'), buffer);
}

// ---------- TAR / TAR.GZ / GZ fixtures ----------
function tarHeader(name, size, type = '0', mtime = 1768463400) {
  const header = Buffer.alloc(512, 0);
  Buffer.from(name, 'utf8').copy(header, 0, 0, 100);
  header.write('0000644\0', 100, 'ascii');
  header.write('0000000\0', 108, 'ascii');
  header.write('0000000\0', 116, 'ascii');
  header.write(`${size.toString(8).padStart(11, '0')}\0`, 124, 'ascii');
  header.write(`${mtime.toString(8).padStart(11, '0')}\0`, 136, 'ascii');
  header.fill(0x20, 148, 156);
  header.write(type, 156, 'ascii');
  header.write('ustar\0', 257, 'ascii');
  header.write('00', 263, 'ascii');
  header.write('root', 265, 'ascii');
  header.write('root', 297, 'ascii');
  let sum = 0;
  for (const byte of header) sum += byte;
  header.write(`${sum.toString(8).padStart(6, '0')}\0 `, 148, 'ascii');
  return header;
}

function tarFile(name, content, type = '0') {
  const data = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8');
  const header = tarHeader(name, type === '5' ? 0 : data.length, type);
  const blocks = [header];
  if (type !== '5' && data.length) {
    blocks.push(data);
    const remainder = data.length % 512;
    if (remainder) blocks.push(Buffer.alloc(512 - remainder, 0));
  }
  return Buffer.concat(blocks);
}

const tarBuffer = Buffer.concat([
  tarFile('docs/', '', '5'),
  tarFile('docs/说明.txt', 'TAR 目录预览示例\n'),
  tarFile('src/app.js', "console.log('hello tar');\n"),
  tarFile('assets/logo.txt', 'LOGO\n'),
  Buffer.alloc(1024, 0)
]);
writeFileSync(join(outDir, 'sample.tar'), tarBuffer);
writeFileSync(join(outDir, 'sample.tar.gz'), gzipSync(tarBuffer, { level: 9 }));
writeFileSync(join(outDir, 'sample.gz'), gzipSync(Buffer.from('GZip 单文件内容示例：附件预览。\n', 'utf8'), { level: 9 }));

// ---------- RAR4 / RAR5 directory fixtures ----------
function vint(value) {
  const out = [];
  let n = Math.max(0, Math.floor(value));
  do {
    let byte = n & 0x7f;
    n = Math.floor(n / 128);
    if (n > 0) byte |= 0x80;
    out.push(byte);
  } while (n > 0);
  return Buffer.from(out);
}

function u32le(value) {
  const buf = Buffer.alloc(4);
  buf.writeUInt32LE(value >>> 0, 0);
  return buf;
}

function dosTime(date) {
  const year = Math.max(0, date.getFullYear() - 1980);
  const dateBits = ((year & 0x7f) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  const timeBits = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  return ((dateBits << 16) | timeBits) >>> 0;
}

function buildRar4(entries) {
  const mainHeader = Buffer.alloc(13);
  mainHeader.writeUInt8(0x73, 2);
  mainHeader.writeUInt16LE(13, 5);
  mainHeader.writeUInt16LE(crc32(mainHeader.subarray(2)) & 0xffff, 0);
  const blocks = [Buffer.from([0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x00]), mainHeader];
  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const data = entry.isDir ? Buffer.alloc(0) : Buffer.from(entry.content || '', 'utf8');
    const headSize = 32 + nameBuf.length;
    const header = Buffer.alloc(headSize);
    header.writeUInt8(0x74, 2);
    header.writeUInt16LE(0x8000, 3);
    header.writeUInt16LE(headSize, 5);
    header.writeUInt32LE(data.length, 7); // PACK_SIZE
    header.writeUInt32LE(data.length, 11); // UNP_SIZE
    header.writeUInt8(3, 15); // host OS: Unix
    header.writeUInt32LE(entry.isDir ? 0 : crc32(data), 16);
    header.writeUInt32LE(dosTime(new Date('2026-01-15T10:30:00')), 20);
    header.writeUInt8(20, 24);
    header.writeUInt8(0x30, 25); // store
    header.writeUInt16LE(nameBuf.length, 26);
    header.writeUInt32LE(entry.isDir ? 0x41ed : 0x81a4, 28);
    nameBuf.copy(header, 32);
    header.writeUInt16LE(crc32(header.subarray(2)) & 0xffff, 0);
    blocks.push(header, data);
  }
  const endHeader = Buffer.alloc(7);
  endHeader.writeUInt8(0x7b, 2);
  endHeader.writeUInt16LE(0x4000, 3);
  endHeader.writeUInt16LE(7, 5);
  endHeader.writeUInt16LE(crc32(endHeader.subarray(2)) & 0xffff, 0);
  blocks.push(endHeader);
  return Buffer.concat(blocks);
}

const rarEntries = [
  { name: 'docs/', isDir: true },
  { name: 'docs/说明.txt', content: 'RAR 目录预览示例\n支持中文文件名。\n' },
  { name: 'src/app.js', content: "console.log('hello rar');\n" },
  { name: 'assets/logo.txt', content: 'LOGO\n' }
];
writeFileSync(join(outDir, 'sample.rar'), buildRar4(rarEntries));

function rar5Block(type, flags, fields, data = Buffer.alloc(0)) {
  const parts = [vint(type), vint(flags)];
  if (flags & 0x01) parts.push(vint(0));
  if (flags & 0x02) parts.push(vint(data.length));
  parts.push(fields);
  const header = Buffer.concat(parts);
  const sizeVint = vint(header.length);
  const crc = crc32(Buffer.concat([sizeVint, header]));
  return Buffer.concat([u32le(crc), sizeVint, header, data]);
}

function buildRar5(entries) {
  const blocks = [Buffer.from([0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x01, 0x00])];
  blocks.push(rar5Block(1, 0, vint(0)));
  for (const entry of entries) {
    const data = entry.isDir ? Buffer.alloc(0) : Buffer.from(entry.content || '', 'utf8');
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const fileFlags = (entry.isDir ? 0x01 : 0) | 0x02 | (entry.isDir ? 0 : 0x04);
    const mtime = Math.floor(new Date('2026-01-15T10:30:00').getTime() / 1000);
    const parts = [
      vint(fileFlags),
      vint(data.length),
      vint(entry.isDir ? 0x41ed : 0x81a4),
      u32le(mtime),
      ...(entry.isDir ? [] : [u32le(crc32(data))]),
      vint(0), // store
      vint(1), // Unix host OS
      vint(nameBuf.length),
      nameBuf
    ];
    const fields = Buffer.concat(parts);
    blocks.push(rar5Block(2, data.length ? 0x02 : 0, fields, data));
  }
  blocks.push(rar5Block(5, 0, vint(0)));
  return Buffer.concat(blocks);
}

writeFileSync(join(outDir, 'sample-rar5.rar'), buildRar5([
  { name: 'docs/', isDir: true },
  { name: 'docs/说明.txt', content: 'RAR5 目录预览示例\n' },
  { name: 'src/app.js', content: "console.log('hello rar5');\n" }
]));

// ---------- DWF / DWFx package fixture (ZIP container) ----------
{
  const dwf = new JSZip();
  const fixedDate = new Date('2026-01-15T10:30:00');
  dwf.file('manifest.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<manifest xmlns="http://www.autodesk.com/DWF/6.0">\n  <section href="section0.w2d" title="Layout 1" />\n</manifest>\n', { date: fixedDate, createFolders: false });
  dwf.file('section0.w2d', 'W2D-FIXTURE-DATA\n', { date: fixedDate, createFolders: false });
  dwf.file('preview.png', readFileSync(join(outDir, 'photo.png')), { binary: true, date: fixedDate, createFolders: false });
  writeFileSync(join(outDir, 'sample.dwf'), await dwf.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}

// ---------- DWG fixture with embedded PNG preview ----------
writeFileSync(
  join(outDir, 'sample.dwg'),
  Buffer.concat([Buffer.from('AC1027' + '\0'.repeat(128), 'latin1'), readFileSync(join(outDir, 'photo.png'))])
);

// ---------- EPS vector fixture ----------
writeFileSync(join(outDir, 'sample.eps'), `%!PS-Adobe-3.0 EPSF-3.0
%%BoundingBox: 0 0 360 200
%%HiResBoundingBox: 0 0 360 200
%%Title: EPS Vector Preview Sample
%%Creator: WebAttachmentPreview
/m {moveto} bind def
/l {lineto} bind def
/b {curveto} bind def
gsave
0.96 0.97 0.99 setrgbcolor newpath 0 0 m 360 0 l 360 200 l 0 200 l closepath fill
grestore
0.15 0.39 0.92 setrgbcolor newpath 28 28 m 170 28 l 170 112 l 28 112 l closepath fill
0.96 0.62 0.04 setrgbcolor newpath 190 90 42 0 180 arc closepath fill
0.06 0.09 0.16 setrgbcolor 2.5 setlinewidth newpath 28 150 m 332 150 l stroke
0.1 0.65 0.45 setrgbcolor 3 setlinewidth newpath 200 40 m 230 90 280 20 330 70 b stroke
0.06 0.09 0.16 setrgbcolor /Helvetica-Bold findfont 20 scalefont setfont 28 172 moveto (EPS Vector Preview) show
0.3 0.36 0.45 setrgbcolor /Helvetica findfont 11 scalefont setfont 28 132 moveto (WebAttachmentPreview / 11 categories / 108 formats) show
showpage
%%EOF
`, 'utf8');

// sample.7z (LZMA-encoded header fixture), sample.bz2 / sample.xz / sample.tar.bz2 / sample.tar.xz
// are committed prebuilt files; regenerate the bz2/xz ones with Python bz2/lzma if needed.

console.log('new fixtures generated in', outDir);
