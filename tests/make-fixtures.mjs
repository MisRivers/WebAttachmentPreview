import { mkdirSync, writeFileSync, readFileSync, copyFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { chromium } from 'playwright-core';
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ImageRun, ShadingType, BorderStyle, PageBreak
} from 'docx';
import ExcelJS from 'exceljs';
import pptxgen from 'pptxgenjs';
import * as XLSX from 'xlsx';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'tests', 'fixtures');
mkdirSync(outDir, { recursive: true });
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

// ---------- tiny PNG encoder ----------
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();
function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([length, typeBuf, data, crc]);
}
function makePng(width, height, pixelFn) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  let offset = 0;
  for (let y = 0; y < height; y += 1) {
    raw[offset] = 0;
    offset += 1;
    for (let x = 0; x < width; x += 1) {
      const [r, g, b, a = 255] = pixelFn(x, y, width, height);
      raw[offset] = r; raw[offset + 1] = g; raw[offset + 2] = b; raw[offset + 3] = a;
      offset += 4;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}
const mix = (a, b, t) => a + (b - a) * t;
const clamp255 = (v) => Math.max(0, Math.min(255, Math.round(v)));
const lerpColor = (c1, c2, t) => [clamp255(mix(c1[0], c2[0], t)), clamp255(mix(c1[1], c2[1], t)), clamp255(mix(c1[2], c2[2], t))];

function makeBanner(width, height) {
  return makePng(width, height, (x, y, w, h) => {
    const t = x / w;
    const base = lerpColor([11, 31, 58], [37, 99, 235], t * 0.85 + (y / h) * 0.15);
    let [r, g, b] = base;
    const dx = (x - w * 0.82) / (w * 0.3);
    const dy = (y - h * 0.3) / (h * 0.65);
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < 1) {
      const k = (1 - d) * 0.55;
      r = clamp255(r + 90 * k); g = clamp255(g + 70 * k); b = clamp255(b + 20 * k);
    }
    const stripe = Math.abs(((x + y * 0.8) % (w * 0.22)) - w * 0.11);
    if (stripe < 3 && x > w * 0.06 && x < w * 0.5) {
      r = clamp255(r + 28); g = clamp255(g + 36); b = clamp255(b + 48);
    }
    const vig = 1 - Math.max(0, Math.sqrt(((x - w / 2) / w) ** 2 + ((y - h / 2) / h) ** 2) - 0.42) * 0.8;
    return [clamp255(r * vig), clamp255(g * vig), clamp255(b * vig), 255];
  });
}

function makePhoto(width, height) {
  return makePng(width, height, (x, y, w, h) => {
    const ny = y / h;
    if (ny < 0.58) {
      const t = ny / 0.58;
      return [...lerpColor([219, 234, 254], [147, 197, 253], t), 255];
    }
    if (ny < 0.68) return [226, 232, 240, 255];
    const t = (ny - 0.68) / 0.32;
    let color = lerpColor([134, 197, 160], [22, 101, 52], t);
    if (Math.abs(x - w * 0.3) < w * 0.034 + (h - y) * 0.05 && ny > 0.5) color = [30, 64, 175];
    if (Math.abs(x - w * 0.7) < w * 0.04 + (h - y) * 0.06 && ny > 0.55) color = [21, 128, 61];
    const sun = Math.hypot(x - w * 0.78, y - h * 0.22);
    if (sun < h * 0.11) color = [253, 224, 71];
    return [...color, 255];
  });
}

const bannerPng = makeBanner(960, 540);
const photoPng = makePhoto(800, 520);
writeFileSync(join(outDir, 'banner.png'), bannerPng);
writeFileSync(join(outDir, 'photo.png'), photoPng);

// ---------- PDF (via headless Edge print-to-pdf) ----------
async function makePdf() {
  const browser = await chromium.launch({ executablePath: EDGE, headless: true });
  const page = await browser.newPage();
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; font-family: "Microsoft YaHei", "Segoe UI", sans-serif; color: #1f2937; }
    .page { width: 210mm; height: 297mm; padding: 22mm 20mm; position: relative; page-break-after: always; overflow: hidden; background: #fff; }
    .page:last-child { page-break-after: auto; }
    .cover { background: linear-gradient(150deg, #0b1f3a 0%, #153a6b 55%, #1d4ed8 100%); color: #fff; padding: 30mm 22mm; }
    .kicker { letter-spacing: 4px; font-size: 11pt; color: #93c5fd; margin-bottom: 22mm; }
    .cover h1 { font-size: 34pt; line-height: 1.25; margin: 0 0 8mm; font-weight: 700; }
    .cover .subtitle { font-size: 15pt; color: #dbeafe; margin-bottom: 16mm; }
    .cover .rule { width: 28mm; height: 2mm; background: #fbbf24; margin-bottom: 18mm; }
    .cover .meta { width: 100%; border-collapse: collapse; font-size: 10.5pt; color: #e2e8f0; }
    .cover .meta td { padding: 2.4mm 0; border-bottom: 0.3mm solid rgba(255,255,255,.22); }
    .cover .meta td:first-child { width: 32mm; color: #93c5fd; }
    h2 { font-size: 17pt; color: #0f172a; margin: 0 0 6mm; padding-bottom: 3mm; border-bottom: 0.5mm solid #e2e8f0; }
    h3 { font-size: 12.5pt; color: #1d4ed8; margin: 7mm 0 3mm; }
    p { font-size: 10.5pt; line-height: 1.85; margin: 0 0 3.6mm; color: #334155; }
    ul { margin: 0 0 4mm; padding-left: 6mm; }
    li { font-size: 10.5pt; line-height: 1.85; color: #334155; margin-bottom: 1.4mm; }
    .highlight { background: #eff6ff; border-left: 1.2mm solid #2563eb; padding: 4.5mm 6mm; margin: 6mm 0; font-size: 10.5pt; line-height: 1.8; color: #1e3a8a; }
    table { width: 100%; border-collapse: collapse; margin: 5mm 0 6mm; font-size: 9.8pt; }
    th { background: #1d4ed8; color: #fff; text-align: left; padding: 3mm 3.4mm; font-weight: 600; }
    td { border-bottom: 0.3mm solid #dbe3ee; padding: 2.8mm 3.4mm; color: #334155; }
    tr:nth-child(even) td { background: #f8fafc; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .footer { position: absolute; left: 20mm; right: 20mm; bottom: 12mm; display: flex; justify-content: space-between; font-size: 8.5pt; color: #94a3b8; border-top: 0.3mm solid #e2e8f0; padding-top: 3mm; }
    .grid { display: flex; gap: 5mm; margin: 5mm 0; }
    .card { flex: 1; background: #f8fafc; border: 0.3mm solid #e2e8f0; border-radius: 2.5mm; padding: 4.5mm; }
    .card .label { font-size: 9pt; color: #64748b; margin-bottom: 2mm; }
    .card .value { font-size: 17pt; font-weight: 700; color: #1d4ed8; }
  </style></head><body>
    <div class="page cover">
      <div class="kicker">ANNUAL REPORT · 2026</div>
      <h1>2026 年度产品规划<br>与工作总结</h1>
      <div class="subtitle">聚焦客户价值，构建高效协同的产品体系</div>
      <div class="rule"></div>
      <table class="meta">
        <tr><td>编制部门</td><td>产品与战略发展部</td></tr>
        <tr><td>汇报对象</td><td>公司经营管理委员会</td></tr>
        <tr><td>文档版本</td><td>V2.1（终稿）</td></tr>
        <tr><td>发布日期</td><td>2026 年 12 月</td></tr>
      </table>
    </div>
    <div class="page">
      <h2>一、年度经营与产品回顾</h2>
      <p>2026 年，面对复杂多变的市场环境，团队坚持“以客户为中心、以数据为驱动”的工作方针，围绕核心产品持续打磨体验、提升交付效率，全年关键经营指标均达成预期目标。</p>
      <div class="grid">
        <div class="card"><div class="label">年度活跃客户</div><div class="value">12,860</div></div>
        <div class="card"><div class="label">客户续约率</div><div class="value">92.4%</div></div>
        <div class="card"><div class="label">重点版本交付</div><div class="value">18 个</div></div>
      </div>
      <h3>（一）主要成果</h3>
      <ul>
        <li>完成新一代工作台重构，核心任务处理时长下降 <strong>31%</strong>，用户满意度提升至 4.7 分。</li>
        <li>建立覆盖全国的客户成功体系，重点客户季度回访率达到 100%。</li>
        <li>推动数据指标口径统一，形成 6 大类、42 项核心经营指标看板。</li>
        <li>完善安全合规与权限审计机制，顺利通过年度信息安全等级评测。</li>
      </ul>
      <div class="highlight">核心结论：产品竞争力与组织效能实现同步提升，为 2027 年规模化增长奠定了坚实基础。</div>
      <h3>（二）关键里程碑</h3>
      <table>
        <thead><tr><th>阶段</th><th>重点任务</th><th>完成时间</th><th class="num">目标达成率</th></tr></thead>
        <tbody>
          <tr><td>第一季度</td><td>工作台 2.0 立项与架构设计</td><td>2026-03</td><td class="num">100%</td></tr>
          <tr><td>第二季度</td><td>核心流程重构与灰度上线</td><td>2026-06</td><td class="num">98%</td></tr>
          <tr><td>第三季度</td><td>客户成功体系全面推广</td><td>2026-09</td><td class="num">105%</td></tr>
          <tr><td>第四季度</td><td>年度版本发布与复盘</td><td>2026-12</td><td class="num">102%</td></tr>
        </tbody>
      </table>
      <div class="footer"><span>产品与战略发展部 · 内部资料</span><span>第 2 页 / 共 2 页</span></div>
    </div>
  </body></html>`;
  await page.setContent(html, { waitUntil: 'load' });
  const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
  writeFileSync(join(outDir, 'sample.pdf'), pdf);
  await browser.close();
  console.log('sample.pdf', pdf.length);
}

// ---------- DOCX ----------
async function makeDocx() {
  const thinBorder = { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' };
  const borders = { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder, insideHorizontal: thinBorder, insideVertical: thinBorder };
  const cell = (text, opts = {}) => new TableCell({
    width: { size: opts.width || 25, type: WidthType.PERCENTAGE },
    shading: opts.header ? { type: ShadingType.CLEAR, fill: '1D4ED8', color: 'auto' } : undefined,
    margins: { top: 100, bottom: 100, left: 140, right: 140 },
    children: [new Paragraph({
      alignment: opts.align || AlignmentType.LEFT,
      children: [new TextRun({ text, bold: !!opts.header, color: opts.header ? 'FFFFFF' : '1F2937', size: 20, font: 'Microsoft YaHei' })]
    })]
  });

  const doc = new Document({
    creator: 'Attachment Preview Tests',
    title: '2026 年度产品规划与工作总结',
    styles: {
      default: {
        document: { run: { font: 'Microsoft YaHei', size: 21, color: '1F2937' }, paragraph: { spacing: { line: 340, after: 120 } } }
      }
    },
    sections: [{
      properties: { page: { margin: { top: 1100, bottom: 1100, left: 1200, right: 1200 } } },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 120 },
          children: [new TextRun({ text: '2026 年度产品规划与工作总结', bold: true, size: 40, color: '0F172A', font: 'Microsoft YaHei' })]
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 320 },
          children: [new TextRun({ text: '产品与战略发展部  ·  2026 年 12 月', color: '64748B', size: 22, font: 'Microsoft YaHei' })]
        }),
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          children: [new TextRun({ text: '一、年度工作回顾', bold: true, size: 30, color: '0F172A', font: 'Microsoft YaHei' })]
        }),
        new Paragraph({
          children: [
            new TextRun({ text: '2026 年，团队坚持', font: 'Microsoft YaHei' }),
            new TextRun({ text: '“以客户为中心、以数据为驱动”', bold: true, color: '1D4ED8', font: 'Microsoft YaHei' }),
            new TextRun({ text: '的工作方针，围绕核心产品持续打磨体验、提升交付效率，全年关键经营指标均达成预期目标。', font: 'Microsoft YaHei' })
          ]
        }),
        new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: '（一）主要成果', bold: true, size: 26, color: '1D4ED8', font: 'Microsoft YaHei' })] }),
        new Paragraph({ bullet: { level: 0 }, children: [new TextRun({ text: '完成新一代工作台重构，核心任务处理时长下降 31%，用户满意度提升至 4.7 分。', font: 'Microsoft YaHei' })] }),
        new Paragraph({ bullet: { level: 0 }, children: [new TextRun({ text: '建立覆盖全国的客户成功体系，重点客户季度回访率达到 100%。', font: 'Microsoft YaHei' })] }),
        new Paragraph({ bullet: { level: 0 }, children: [new TextRun({ text: '推动数据指标口径统一，形成 6 大类、42 项核心经营指标看板。', font: 'Microsoft YaHei' })] }),
        new Paragraph({ bullet: { level: 0 }, children: [new TextRun({ text: '完善安全合规与权限审计机制，顺利通过年度信息安全等级评测。', font: 'Microsoft YaHei' })] }),
        new Paragraph({
          spacing: { before: 220, after: 160 },
          children: [new TextRun({ text: '图示：年度核心指标总览', bold: true, color: '334155', font: 'Microsoft YaHei', size: 20 })]
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new ImageRun({ data: bannerPng, transformation: { width: 520, height: 292 }, type: 'png' })]
        }),
        new Paragraph({
          spacing: { before: 260, after: 140 },
          children: [new TextRun({ text: '表 1  季度重点任务完成情况', bold: true, color: '334155', font: 'Microsoft YaHei', size: 20 })]
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders,
          rows: [
            new TableRow({ tableHeader: true, children: [cell('阶段', { header: true, width: 16 }), cell('重点任务', { header: true, width: 44 }), cell('完成时间', { header: true, width: 20 }), cell('达成率', { header: true, width: 20, align: AlignmentType.RIGHT })] }),
            new TableRow({ children: [cell('第一季度', { width: 16 }), cell('工作台 2.0 立项与架构设计', { width: 44 }), cell('2026-03', { width: 20 }), cell('100%', { width: 20, align: AlignmentType.RIGHT })] }),
            new TableRow({ children: [cell('第二季度', { width: 16 }), cell('核心流程重构与灰度上线', { width: 44 }), cell('2026-06', { width: 20 }), cell('98%', { width: 20, align: AlignmentType.RIGHT })] }),
            new TableRow({ children: [cell('第三季度', { width: 16 }), cell('客户成功体系全面推广', { width: 44 }), cell('2026-09', { width: 20 }), cell('105%', { width: 20, align: AlignmentType.RIGHT })] }),
            new TableRow({ children: [cell('第四季度', { width: 16 }), cell('年度版本发布与复盘', { width: 44 }), cell('2026-12', { width: 20 }), cell('102%', { width: 20, align: AlignmentType.RIGHT })] })
          ]
        }),
        new Paragraph({ children: [new PageBreak()] }),
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          children: [new TextRun({ text: '二、2027 年重点工作', bold: true, size: 30, color: '0F172A', font: 'Microsoft YaHei' })]
        }),
        new Paragraph({ children: [new TextRun({ text: '围绕“规模化增长、平台化能力、组织效能”三条主线，持续提升产品竞争力与客户价值。', font: 'Microsoft YaHei' })] }),
        new Paragraph({ bullet: { level: 0 }, children: [new TextRun({ text: '规模化增长：深耕重点行业，打造 10 个标杆客户案例。', font: 'Microsoft YaHei' })] }),
        new Paragraph({ bullet: { level: 1 }, children: [new TextRun({ text: '建立行业解决方案模板库，缩短售前与实施周期。', font: 'Microsoft YaHei', color: '475569' })] }),
        new Paragraph({ bullet: { level: 0 }, children: [new TextRun({ text: '平台化能力：统一开放接口与数据模型，提升生态集成效率。', font: 'Microsoft YaHei' })] }),
        new Paragraph({ bullet: { level: 0 }, children: [new TextRun({ text: '组织效能：完善人才梯队与激励机制，关键岗位备份率超过 80%。', font: 'Microsoft YaHei' })] }),
        new Paragraph({
          spacing: { before: 200 },
          children: [new TextRun({ text: '说明：以上内容为演示样例，用于验证 Word 附件预览效果。', italics: true, color: '64748B', size: 19, font: 'Microsoft YaHei' })]
        })
      ]
    }]
  });
  const buffer = await Packer.toBuffer(doc);
  writeFileSync(join(outDir, 'sample.docx'), buffer);
  console.log('sample.docx', buffer.length);
}

// ---------- XLSX / XLS / CSV ----------
async function makeWorkbook() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Attachment Preview Tests';
  wb.created = new Date(2026, 11, 20);

  const ws = wb.addWorksheet('年度汇总', { properties: { defaultRowHeight: 22 } });
  ws.columns = [{ width: 20 }, { width: 16 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 16 }];
  ws.mergeCells('A1:G1');
  const title = ws.getCell('A1');
  title.value = '2026 年度部门预算与执行情况汇总';
  title.font = { name: 'Microsoft YaHei', size: 16, bold: true, color: { argb: 'FF0F172A' } };
  title.alignment = { horizontal: 'center', vertical: 'middle' };
  ws.getRow(1).height = 38;

  const headers = ['部门', '负责人', '第一季度', '第二季度', '第三季度', '第四季度', '全年合计'];
  const headerRow = ws.getRow(3);
  headers.forEach((value, index) => {
    const cell = headerRow.getCell(index + 1);
    cell.value = value;
    cell.font = { name: 'Microsoft YaHei', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D4ED8' } };
    cell.alignment = { horizontal: index >= 2 ? 'right' : 'center', vertical: 'middle' };
    cell.border = { top: { style: 'thin', color: { argb: 'FF1E40AF' } }, bottom: { style: 'thin', color: { argb: 'FF1E40AF' } }, left: { style: 'thin', color: { argb: 'FF93C5FD' } }, right: { style: 'thin', color: { argb: 'FF93C5FD' } } };
  });
  headerRow.height = 28;

  const data = [
    ['产品研发部', '林晓', 320, 350, 380, 410],
    ['市场运营部', '陈晨', 180, 210, 230, 260],
    ['客户成功部', '周宁', 150, 165, 180, 195],
    ['销售事业部', '赵磊', 420, 460, 510, 560],
    ['财务与法务部', '孙悦', 90, 95, 100, 105],
    ['人力资源部', '吴桐', 110, 115, 125, 130],
    ['供应链管理部', '郑凯', 210, 225, 240, 255],
    ['数据智能中心', '冯雪', 260, 290, 310, 340],
    ['信息安全部', '许诺', 130, 145, 155, 170],
    ['综合行政部', '何川', 70, 75, 80, 85]
  ];
  data.forEach((row, rowIndex) => {
    const excelRow = ws.getRow(4 + rowIndex);
    row.forEach((value, colIndex) => {
      const cell = excelRow.getCell(colIndex + 1);
      cell.value = value;
      cell.font = { name: 'Microsoft YaHei', size: 10.5, color: { argb: 'FF1F2937' } };
      cell.alignment = { horizontal: colIndex >= 2 ? 'right' : 'left', vertical: 'middle' };
      cell.border = { bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } }, right: { style: 'thin', color: { argb: 'FFF1F5F9' } } };
      if (colIndex >= 2) cell.numFmt = '#,##0';
      if (rowIndex % 2 === 1) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
    });
    const total = row[2] + row[3] + row[4] + row[5];
    const totalCell = excelRow.getCell(7);
    totalCell.value = { formula: `SUM(C${4 + rowIndex}:F${4 + rowIndex})`, result: total };
    totalCell.font = { name: 'Microsoft YaHei', size: 10.5, bold: true, color: { argb: 'FF1D4ED8' } };
    totalCell.alignment = { horizontal: 'right', vertical: 'middle' };
    totalCell.numFmt = '#,##0';
    totalCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFF6FF' } };
    totalCell.border = { bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } } };
    excelRow.height = 24;
  });

  const totalRow = ws.getRow(15);
  totalRow.getCell(1).value = '合计';
  totalRow.getCell(2).value = '10 个部门';
  const columnTotals = [0, 0, 0, 0];
  data.forEach((row) => {
    for (let i = 0; i < 4; i += 1) columnTotals[i] += row[2 + i];
  });
  const grandTotal = columnTotals.reduce((sum, value) => sum + value, 0);
  for (let col = 3; col <= 7; col += 1) {
    const colLetter = String.fromCharCode(64 + col);
    totalRow.getCell(col).value = { formula: `SUM(${colLetter}4:${colLetter}13)`, result: col <= 6 ? columnTotals[col - 3] : grandTotal };
    totalRow.getCell(col).numFmt = '#,##0';
  }
  totalRow.eachCell((cell) => {
    cell.font = { name: 'Microsoft YaHei', size: 10.5, bold: true, color: { argb: 'FF0F172A' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
    cell.alignment = { horizontal: 'right', vertical: 'middle' };
    cell.border = { top: { style: 'thin', color: { argb: 'FFF59E0B' } }, bottom: { style: 'double', color: { argb: 'FFF59E0B' } } };
  });
  totalRow.getCell(1).alignment = { horizontal: 'left', vertical: 'middle' };

  ws.mergeCells('A17:G17');
  const note = ws.getCell('A17');
  note.value = '备注：以上为演示数据，金额单位为万元；全年合计由公式计算，预览仅展示缓存的计算结果。';
  note.font = { name: 'Microsoft YaHei', size: 10, italic: true, color: { argb: 'FF64748B' } };
  note.alignment = { wrapText: true, vertical: 'middle' };
  ws.getRow(17).height = 34;

  // second sheet with > 300 rows to exercise bounded preview
  const detail = wb.addWorksheet('项目明细');
  detail.columns = [{ width: 14 }, { width: 34 }, { width: 12 }, { width: 12 }, { width: 14 }, { width: 10 }, { width: 14 }, { width: 32 }];
  const detailHeaders = ['项目编号', '项目名称', '负责人', '状态', '预算（万元）', '进度', '计划完成', '备注'];
  const detailHeader = detail.getRow(1);
  detailHeaders.forEach((value, index) => {
    const cell = detailHeader.getCell(index + 1);
    cell.value = value;
    cell.font = { name: 'Microsoft YaHei', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F766E' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
  });
  detailHeader.height = 26;
  const owners = ['林晓', '陈晨', '周宁', '赵磊', '孙悦', '吴桐'];
  const statuses = ['进行中', '已完成', '规划中', '风险关注'];
  for (let i = 1; i <= 360; i += 1) {
    const row = detail.addRow([
      `PRJ-2026-${String(i).padStart(4, '0')}`,
      `重点产品优化项目 ${i}：体验提升与流程自动化改造`,
      owners[i % owners.length],
      statuses[i % statuses.length],
      80 + (i * 37) % 420,
      `${Math.min(100, (i * 7) % 101)}%`,
      null,
      i % 5 === 0 ? '需协调跨部门资源，按双周同步进展' : ''
    ]);
    row.getCell(7).value = new Date(2027, i % 12, (i % 27) + 1);
    row.getCell(7).numFmt = 'yyyy-mm-dd';
    row.font = { name: 'Microsoft YaHei', size: 10, color: { argb: 'FF334155' } };
    row.height = 22;
    row.getCell(5).numFmt = '#,##0';
    row.getCell(5).alignment = { horizontal: 'right' };
    row.getCell(6).alignment = { horizontal: 'right' };
    row.getCell(7).alignment = { horizontal: 'center' };
    row.getCell(4).alignment = { horizontal: 'center' };
  }
  detail.views = [{ state: 'frozen', ySplit: 1 }];

  wb.addWorksheet('空表');

  const buffer = await wb.xlsx.writeBuffer();
  writeFileSync(join(outDir, 'sample.xlsx'), Buffer.from(buffer));
  console.log('sample.xlsx', buffer.byteLength);
}

function makeXls() {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([
    ['旧版 Excel（.xls）预览测试'],
    ['序号', '姓名', '部门', '金额'],
    [1, '林晓', '产品研发部', 12800],
    [2, '陈晨', '市场运营部', 9600],
    [3, '周宁', '客户成功部', 8400],
    [4, '赵磊', '销售事业部', 15600]
  ]);
  ws['!cols'] = [{ wch: 8 }, { wch: 12 }, { wch: 18 }, { wch: 12 }];
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 3 } }];
  XLSX.utils.book_append_sheet(wb, ws, '旧版数据');
  const out = XLSX.write(wb, { bookType: 'biff8', type: 'buffer' });
  writeFileSync(join(outDir, 'sample.xls'), Buffer.from(out));
  console.log('sample.xls', out.byteLength || out.length);
}

function writeTextFixtures() {
  writeFileSync(join(outDir, 'sample.csv'), '\uFEFF项目名称,负责人,预算（万元）,状态,备注\r\n客户数据平台升级,林晓,320,进行中,"含逗号,需注意"\r\n移动端体验优化,陈晨,180,已完成,"引号""测试"""\r\n00123,赵磊,95,规划中,保留前导零\r\n年度复盘,周宁,60,已完成,普通文本\r\n', 'utf8');
  writeFileSync(join(outDir, 'notes.txt'), '会议纪要 · 2026-12-18\n\n一、年度目标完成情况\n1. 核心经营指标全部达成预期。\n2. 重点版本按期发布，客户满意度稳步提升。\n\n二、下一步计划\n- 持续完善产品体验；\n- 加强跨部门协同，提升交付效率。\n', 'utf8');
  writeFileSync(join(outDir, 'data.json'), JSON.stringify({
    report: '2026 年度产品规划',
    department: '产品与战略发展部',
    metrics: { activeCustomers: 12860, renewalRate: 0.924, releases: 18 },
    milestones: ['工作台 2.0', '客户成功体系', '数据指标统一']
  }, null, 2), 'utf8');
  // WPS files that share the BIFF / OOXML container layouts (used for .et routing tests).
  copyFileSync(join(outDir, 'sample.xls'), join(outDir, 'legacy-sample.et'));
  copyFileSync(join(outDir, 'sample.xlsx'), join(outDir, 'modern-sample.et'));

  // RTF fixture with Unicode escapes, a colour table, highlight and GBK hex escapes.
  const esc = (value) => [...value].map((ch) => {
    const cp = ch.codePointAt(0);
    if (cp < 128) return ch.replace(/[\\{}]/g, (m) => `\\${m}`);
    return `\\u${cp > 32767 ? cp - 65536 : cp}?`;
  }).join('');
  const rtf = `{\\rtf1\\ansi\\ansicpg936\\deff0{\\fonttbl{\\f0\\fnil\\fcharset134 Microsoft YaHei;}}{\\colortbl;\\red37\\green99\\blue235;\\red220\\green38\\blue38;\\red15\\green23\\blue42;\\red254\\green243\\blue199;}
\\pard\\qc\\b\\fs40\\cf3 ${esc('2026 年度产品规划与工作总结')}\\par
\\pard\\qc\\fs22\\cf1\\b0 ${esc('产品与战略发展部 · 2026 年 12 月')}\\par
\\pard\\ql\\sb160\\fs30\\cf3\\b ${esc('一、年度工作回顾')}\\b0\\par
\\pard\\ql\\fs22\\cf3 ${esc('2026 年，团队坚持以客户为中心、以数据为驱动的工作方针，')}\\b ${esc('持续打磨体验、提升交付效率')}\\b0 ${esc('，全年关键经营指标均达成预期目标。')}\\par
\\pard\\ql\\fs22 ${esc('核心成果：')}\\highlight4 ${esc('完成新一代工作台重构')}\\highlight0 ${esc('，核心任务处理时长下降 ')} \\cf2\\b 31%\\b0\\cf3 ${esc('，用户满意度提升至 4.7 分。')}\\par
\\pard\\ql\\fs22 ${esc('· 建立覆盖全国的客户成功体系，重点客户季度回访率达到 100%。')}\\par
\\pard\\ql\\fs22 ${esc('· 推动数据指标口径统一，形成 6 大类、42 项核心经营指标看板。')}\\par
\\pard\\ql\\fs22 ${esc('GBK 编码测试：')}\\'d6\\'d0\\'ce\\'c4\\'b2\\'e2\\'ca\\'d4 ${esc('（中文测试）')}\\par
\\pard\\ql\\fs22\\i ${esc('说明：以上内容为 RTF 附件预览样例。')}\\i0\\par
}`;
  writeFileSync(join(outDir, 'legacy-sample.rtf'), rtf, 'latin1');
  console.log('text, RTF & WPS-container fixtures written');
}

// ---------- PPTX (pptxgenjs) ----------
async function makePptx() {
  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'Attachment Preview Tests';
  pptx.company = 'Product & Strategy';
  pptx.subject = '2026 年度产品规划';
  pptx.title = '2026 年度产品规划';
  pptx.lang = 'zh-CN';
  pptx.theme = { headFontFace: 'Microsoft YaHei', bodyFontFace: 'Microsoft YaHei', lang: 'zh-CN' };
  const FONT = 'Microsoft YaHei';
  const bannerData = `image/png;base64,${bannerPng.toString('base64')}`;
  const photoData = `image/png;base64,${photoPng.toString('base64')}`;
  const S = pptx.ShapeType;

  // Slide 1 - cover
  const s1 = pptx.addSlide();
  s1.background = { color: '0B1F3A' };
  s1.addImage({ data: bannerData, x: 0, y: 0, w: 13.333, h: 7.5 });
  s1.addShape(S.roundRect, { x: 0.75, y: 0.72, w: 2.55, h: 0.44, fill: { color: 'FFFFFF', transparency: 82 }, line: { color: '93C5FD', width: 1, transparency: 40 }, rectRadius: 0.12 });
  s1.addText('ANNUAL REPORT · 2026', { x: 0.85, y: 0.78, w: 2.4, h: 0.32, fontFace: FONT, fontSize: 10, bold: true, color: 'DBEAFE', charSpacing: 1.2, margin: 0, valign: 'middle' });
  s1.addText('2026 年度产品规划', { x: 0.78, y: 2.0, w: 8.8, h: 1.0, fontFace: FONT, fontSize: 42, bold: true, color: 'FFFFFF', margin: 0 });
  s1.addText('聚焦客户价值，构建高效协同的产品体系', { x: 0.82, y: 3.05, w: 8.4, h: 0.55, fontFace: FONT, fontSize: 20, color: 'BFDBFE', margin: 0 });
  s1.addShape(S.rect, { x: 0.84, y: 3.92, w: 0.95, h: 0.09, fill: { color: 'FBBF24' }, line: { color: 'FBBF24', width: 0 } });
  s1.addText('产品与战略发展部  ·  2026 年 12 月', { x: 0.82, y: 4.3, w: 6.0, h: 0.4, fontFace: FONT, fontSize: 14, color: 'CBD5E1', margin: 0 });
  s1.addShape(S.ellipse, { x: 10.2, y: 4.9, w: 2.15, h: 2.15, fill: { color: 'FFFFFF', transparency: 88 }, line: { color: '93C5FD', width: 1.25, transparency: 45 } });
  s1.addShape(S.ellipse, { x: 11.15, y: 5.55, w: 0.95, h: 0.95, fill: { color: 'FBBF24', transparency: 15 }, line: { color: 'FDE68A', width: 1 } });
  s1.addText('V2.1', { x: 11.15, y: 5.8, w: 0.95, h: 0.4, fontFace: FONT, fontSize: 14, bold: true, color: '0B1F3A', align: 'center', margin: 0, valign: 'middle' });
  s1.addNotes('封面：年度报告');

  // Slide 2 - strategy
  const s2 = pptx.addSlide();
  s2.background = { color: 'F8FAFC' };
  s2.addShape(S.rect, { x: 0, y: 0, w: 13.333, h: 0.18, fill: { color: '1D4ED8' }, line: { color: '1D4ED8', width: 0 } });
  s2.addText('年度工作回顾与核心策略', { x: 0.7, y: 0.55, w: 9.0, h: 0.65, fontFace: FONT, fontSize: 28, bold: true, color: '0F172A', margin: 0 });
  s2.addText('以客户为中心 · 以数据为驱动', { x: 0.72, y: 1.2, w: 6.0, h: 0.36, fontFace: FONT, fontSize: 13, color: '64748B', margin: 0 });
  s2.addShape(S.rect, { x: 0.72, y: 1.72, w: 0.7, h: 0.07, fill: { color: 'F59E0B' }, line: { color: 'F59E0B', width: 0 } });
  s2.addText([
    { text: '聚焦高价值客户，持续提升续约与增购', options: { bullet: true, fontSize: 19, bold: true, color: '0F172A', breakLine: true, paraSpaceAfter: 8 } },
    { text: '建立客户分层运营机制，重点客户季度回访率 100%', options: { bullet: true, indentLevel: 1, fontSize: 15, color: '475569', breakLine: true, paraSpaceAfter: 5 } },
    { text: '围绕核心场景完善自助服务体系', options: { bullet: true, indentLevel: 1, fontSize: 15, color: '475569', breakLine: true, paraSpaceAfter: 10 } },
    { text: '打磨工作台体验，任务处理时长下降 31%', options: { bullet: true, fontSize: 19, bold: true, color: '0F172A', breakLine: true, paraSpaceAfter: 8 } },
    { text: '统一数据指标口径，形成 6 大类 42 项经营指标看板', options: { bullet: true, indentLevel: 1, fontSize: 15, color: '475569', breakLine: true, paraSpaceAfter: 10 } },
    { text: '完善安全合规与权限审计机制', options: { bullet: true, fontSize: 19, bold: true, color: '0F172A', breakLine: true } }
  ], { x: 0.7, y: 2.0, w: 7.0, h: 4.4, fontFace: FONT, valign: 'top', margin: 0 });

  s2.addShape(S.roundRect, { x: 8.25, y: 1.95, w: 4.35, h: 4.45, fill: { color: 'FFFFFF' }, line: { color: 'DBE3EE', width: 1 }, shadow: { type: 'outer', color: '0F172A', opacity: 0.12, blur: 8, distance: 3, angle: 90 } });
  s2.addShape(S.roundRect, { x: 8.25, y: 1.95, w: 4.35, h: 1.05, fill: { color: '1D4ED8' }, line: { color: '1D4ED8', width: 0 } });
  s2.addText('年度关键指标', { x: 8.55, y: 2.17, w: 3.8, h: 0.55, fontFace: FONT, fontSize: 18, bold: true, color: 'FFFFFF', margin: 0, valign: 'middle' });
  const kpis = [
    ['12,860', '年度活跃客户', '2563EB'],
    ['92.4%', '客户续约率', '0F766E'],
    ['18 个', '重点版本交付', 'D97706']
  ];
  kpis.forEach(([value, label, color], index) => {
    const y = 3.22 + index * 0.98;
    s2.addShape(S.ellipse, { x: 8.6, y: y + 0.08, w: 0.24, h: 0.24, fill: { color }, line: { color, width: 0 } });
    s2.addText(value, { x: 9.0, y, w: 1.8, h: 0.42, fontFace: FONT, fontSize: 22, bold: true, color: '0F172A', margin: 0, valign: 'middle' });
    s2.addText(label, { x: 10.78, y: y + 0.02, w: 1.65, h: 0.38, fontFace: FONT, fontSize: 12, color: '64748B', margin: 0, valign: 'middle', align: 'right' });
    if (index < kpis.length - 1) s2.addShape(S.line, { x: 8.6, y: y + 0.76, w: 3.65, h: 0, line: { color: 'E2E8F0', width: 1 } });
  });

  // Slide 3 - roadmap with table & shapes
  const s3 = pptx.addSlide();
  s3.background = { color: 'FFFFFF' };
  s3.addShape(S.rect, { x: 0, y: 0, w: 0.26, h: 7.5, fill: { color: '0F766E' }, line: { color: '0F766E', width: 0 } });
  s3.addText('2026 年度重点里程碑', { x: 0.7, y: 0.5, w: 9.0, h: 0.62, fontFace: FONT, fontSize: 27, bold: true, color: '0F172A', margin: 0 });
  s3.addText('按季度拆解关键任务，确保目标可衡量、可追踪', { x: 0.72, y: 1.12, w: 8.0, h: 0.34, fontFace: FONT, fontSize: 13, color: '64748B', margin: 0 });

  const header = (text) => ({ text, options: { bold: true, color: 'FFFFFF', fill: { color: '0F766E' }, align: 'center', valign: 'middle' } });
  const cellOpts = (opts = {}) => ({ fontSize: 13, color: '1F2937', fontFace: FONT, valign: 'middle', margin: 5, ...opts });
  const tableRows = [
    [header('阶段'), header('重点任务'), header('交付物'), header('达成率')],
    [{ text: '第一季度', options: cellOpts({ bold: true, color: '0F766E' }) }, { text: '工作台 2.0 立项与架构设计', options: cellOpts() }, { text: '架构方案 / 项目计划', options: cellOpts() }, { text: '100%', options: cellOpts({ align: 'right' }) }],
    [{ text: '第二季度', options: cellOpts({ bold: true, color: '0F766E' }) }, { text: '核心流程重构与灰度上线', options: cellOpts() }, { text: '灰度版本 / 评估报告', options: cellOpts() }, { text: '98%', options: cellOpts({ align: 'right' }) }],
    [{ text: '第三季度', options: cellOpts({ bold: true, color: '0F766E' }) }, { text: '客户成功体系全面推广', options: cellOpts() }, { text: '运营手册 / 培训材料', options: cellOpts() }, { text: '105%', options: cellOpts({ align: 'right' }) }],
    [{ text: '第四季度', options: cellOpts({ bold: true, color: '0F766E' }) }, { text: '年度版本发布与复盘', options: cellOpts() }, { text: '年度版本 / 复盘报告', options: cellOpts() }, { text: '102%', options: cellOpts({ align: 'right' }) }]
  ];
  s3.addTable(tableRows, {
    x: 0.7, y: 1.72, w: 11.95, colW: [1.75, 4.6, 3.8, 1.8], rowH: [0.46, 0.5, 0.5, 0.5, 0.5],
    border: { type: 'solid', pt: 1, color: 'CBD5E1' },
    fill: { color: 'FFFFFF' },
    fontFace: FONT,
    autoFit: false
  });

  const steps = [
    ['调研', '2563EB'], ['设计', '0EA5E9'], ['开发', '0F766E'], ['上线', 'D97706'], ['复盘', 'DC2626']
  ];
  steps.forEach(([label, color], index) => {
    const x = 0.74 + index * 2.42;
    s3.addShape(index === 0 ? S.pentagon : S.chevron, { x, y: 4.55, w: 2.05, h: 0.62, fill: { color, transparency: 8 }, line: { color: 'FFFFFF', width: 1.5 } });
    s3.addText(label, { x, y: 4.62, w: 1.9, h: 0.44, fontFace: FONT, fontSize: 14, bold: true, color: 'FFFFFF', align: 'center', margin: 0, valign: 'middle' });
  });
  s3.addShape(S.diamond, { x: 1.0, y: 5.72, w: 0.95, h: 0.95, fill: { color: 'EFF6FF' }, line: { color: '2563EB', width: 1.5 } });
  s3.addText('目标', { x: 1.0, y: 5.98, w: 0.95, h: 0.42, fontFace: FONT, fontSize: 13, bold: true, color: '1D4ED8', align: 'center', margin: 0, valign: 'middle' });
  s3.addShape(S.rightArrow, { x: 2.25, y: 5.98, w: 1.25, h: 0.42, fill: { color: '93C5FD' }, line: { color: '93C5FD', width: 0 } });
  s3.addShape(S.hexagon, { x: 3.8, y: 5.7, w: 2.1, h: 0.95, fill: { color: 'F0FDFA' }, line: { color: '0F766E', width: 1.5 } });
  s3.addText('协同提效', { x: 3.8, y: 5.98, w: 2.1, h: 0.4, fontFace: FONT, fontSize: 13, bold: true, color: '0F766E', align: 'center', margin: 0, valign: 'middle' });
  s3.addShape(S.hexagon, { x: 6.2, y: 5.7, w: 2.1, h: 0.95, fill: { color: 'FFF7ED' }, line: { color: 'D97706', width: 1.5 } });
  s3.addText('规模增长', { x: 6.2, y: 5.98, w: 2.1, h: 0.4, fontFace: FONT, fontSize: 13, bold: true, color: 'B45309', align: 'center', margin: 0, valign: 'middle' });
  s3.addShape(S.roundRect, { x: 8.75, y: 5.62, w: 2.6, h: 1.12, fill: { color: 'FFFFFF' }, line: { color: '94A3B8', width: 1.5, dashType: 'dash' } });
  s3.addText('持续复盘 · 迭代优化', { x: 8.88, y: 5.98, w: 2.35, h: 0.4, fontFace: FONT, fontSize: 12.5, color: '475569', align: 'center', margin: 0, valign: 'middle' });
  s3.addText('数据来源：产品与战略发展部 · 2026 年度经营分析', { x: 0.7, y: 7.02, w: 8.0, h: 0.3, fontFace: FONT, fontSize: 10, color: '94A3B8', margin: 0 });
  s3.addText('03', { x: 11.7, y: 7.0, w: 0.9, h: 0.32, fontFace: FONT, fontSize: 12, bold: true, color: '0F766E', align: 'right', margin: 0 });

  // Slide 4 - sales & chart placeholder, picture
  const s4 = pptx.addSlide();
  s4.background = { color: 'F8FAFC' };
  s4.addText('区域销售表现与下一步行动', { x: 0.7, y: 0.5, w: 9.0, h: 0.62, fontFace: FONT, fontSize: 27, bold: true, color: '0F172A', margin: 0 });
  s4.addText('华东与华南区域保持稳健增长，中西部市场仍有较大提升空间', { x: 0.72, y: 1.12, w: 9.5, h: 0.34, fontFace: FONT, fontSize: 13, color: '64748B', margin: 0 });
  s4.addImage({ data: photoData, x: 0.72, y: 1.78, w: 5.2, h: 3.38 });
  s4.addShape(S.roundRect, { x: 0.72, y: 1.78, w: 5.2, h: 3.38, fill: { color: 'FFFFFF', transparency: 100 }, line: { color: 'CBD5E1', width: 1 } });
  s4.addText('团队协作与交付现场', { x: 0.9, y: 4.74, w: 4.8, h: 0.3, fontFace: FONT, fontSize: 10.5, color: '64748B', margin: 0 });
  s4.addChart(pptx.ChartType.bar, [
    { name: '销售额（万元）', labels: ['华东', '华南', '华北', '西部'], values: [1280, 960, 840, 620] }
  ], {
    x: 6.35, y: 1.72, w: 6.25, h: 3.62,
    showTitle: true, title: '区域销售额（万元）', titleFontFace: FONT, titleFontSize: 14, titleColor: '0F172A',
    showLegend: false, showValue: true, dataLabelColor: '334155', dataLabelFontFace: FONT, dataLabelFontSize: 10,
    catAxisLabelFontFace: FONT, catAxisLabelFontSize: 11, valAxisLabelFontFace: FONT, valAxisLabelFontSize: 10,
    chartColors: ['2563EB'], barGapWidthPct: 60
  });
  s4.addShape(S.roundRect, { x: 0.72, y: 5.62, w: 11.88, h: 1.18, fill: { color: 'EFF6FF' }, line: { color: 'BFDBFE', width: 1 } });
  s4.addText('下一步行动', { x: 0.98, y: 5.82, w: 1.7, h: 0.38, fontFace: FONT, fontSize: 14, bold: true, color: '1D4ED8', margin: 0 });
  s4.addText('1. 复制华东标杆打法至华南重点城市；  2. 推出面向中小客户的标准化套餐；  3. 建立周度销售漏斗复盘机制。', { x: 2.55, y: 5.82, w: 9.75, h: 0.76, fontFace: FONT, fontSize: 12.5, color: '1E3A8A', margin: 0, valign: 'middle' });

  const outPath = join(outDir, 'sample.pptx');
  await pptx.writeFile({ fileName: outPath });
  // OOXML-based WPS Presentation fixture (routed by ZIP content while keeping the .dps extension).
  copyFileSync(outPath, join(outDir, 'modern-sample.dps'));
  console.log('sample.pptx', readFileSync(outPath).length);
}

await makePdf();
await makeDocx();
await makeWorkbook();
makeXls();
writeTextFixtures();
await makePptx();
console.log('All fixtures written to', outDir);
