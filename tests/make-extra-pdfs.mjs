// Hand-written PDFs that exercise pdf.js's embedded standard-font and CMap assets.
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = join(resolve(dirname(fileURLToPath(import.meta.url))), 'fixtures');

function buildPdf(objects) {
  let out = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((content, index) => {
    offsets.push(Buffer.byteLength(out, 'latin1'));
    out += `${index + 1} 0 obj\n${content}\nendobj\n`;
  });
  const xrefPos = Buffer.byteLength(out, 'latin1');
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    out += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}

function stream(content) {
  return `<< /Length ${Buffer.byteLength(content, 'latin1')} >>\nstream\n${content}\nendstream`;
}

// 1. Standard Type1 font (non-embedded Helvetica) -> exercises embedded Liberation Sans fonts.
const standardObjects = [
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
  stream([
    '0.96 0.97 0.99 rg 0 742 595 100 re f',
    '0.15 0.32 0.85 rg 40 758 6 62 re f',
    'BT /F1 26 Tf 0.06 0.09 0.16 rg 62 786 Td (Standard Font Preview Test) Tj ET',
    'BT /F1 14 Tf 0.35 0.4 0.5 rg 62 762 Td (Non-embedded Helvetica rendered with bundled font data) Tj ET',
    'BT /F1 18 Tf 0.1 0.15 0.25 rg 56 690 Td (Hello PDF! 0123456789 ABCDEFGHIJKLMNOPQRSTUVWXYZ) Tj ET',
    'BT /F1 16 Tf 0.1 0.15 0.25 rg 56 656 Td (The quick brown fox jumps over the lazy dog.) Tj ET',
    'BT /F1 16 Tf 0.1 0.15 0.25 rg 56 622 Td (abcdefghijklmnopqrstuvwxyz 0123456789 !@#$%^&*()) Tj ET'
  ].join('\n'))
];

// 2. Type0 CID font with predefined CMap UniGB-UCS2-H (no embedded font) -> exercises bundled CMaps.
const cmapObjects = [
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 7 0 R >>',
  '<< /Type /Font /Subtype /Type0 /BaseFont /SimSun /Encoding /UniGB-UCS2-H /DescendantFonts [5 0 R] >>',
  '<< /Type /Font /Subtype /CIDFontType0 /BaseFont /SimSun /CIDSystemInfo << /Registry (Adobe) /Ordering (GB1) /Supplement 2 >> /FontDescriptor 6 0 R /DW 1000 >>',
  '<< /Type /FontDescriptor /FontName /SimSun /Flags 4 /FontBBox [-25 -254 1000 880] /ItalicAngle 0 /Ascent 859 /Descent -141 /CapHeight 684 /StemV 80 >>',
  stream([
    'BT /F1 26 Tf 0.06 0.09 0.16 rg 56 770 Td <4E2D65876D4B8BD5> Tj ET',
    'BT /F1 20 Tf 0.1 0.15 0.25 rg 56 720 Td <5E745EA662A5544A00200032003000320036> Tj ET',
    'BT /F1 20 Tf 0.1 0.15 0.25 rg 56 680 Td <6D4B8BD55B8C6210> Tj ET'
  ].join('\n'))
];

writeFileSync(join(outDir, 'standard-font.pdf'), buildPdf(standardObjects));
writeFileSync(join(outDir, 'cmap-cjk.pdf'), buildPdf(cmapObjects));
console.log('extra PDFs written');
