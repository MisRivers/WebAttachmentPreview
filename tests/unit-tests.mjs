// Node unit tests for pure helpers (filename extraction / naming / formatting).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  cleanDisplayLine,
  ensureExtension,
  extractFilenameFromText,
  extractPlainName,
  filenameFromContentDisposition,
  filenameFromUrl,
  findFilenames,
  isGenericText,
  sanitizeFilename,
  splitKnownExt,
  extOf
} from '../src/core/filename.js';
import { formatBytes } from '../src/core/text.js';
import { UNKNOWN_FORMAT, formatFromName, getFormat, normalizeExt } from '../src/core/formats.js';
import { inspectAttachmentBlob } from '../src/core/sniff.js';
import { usingTimerScheduler } from '../src/core/env.js';

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ok  ${name}`);
  } catch (error) {
    console.error(`FAIL  ${name}`);
    throw error;
  }
}

console.log('filename helpers');

test('extractFilenameFromText basic & labels', () => {
  assert.equal(extractFilenameFromText('附件：2025年度工作总结.pdf（终版）')?.name, '2025年度工作总结.pdf');
  assert.equal(extractFilenameFromText('点击下载：报告.docx')?.name, '报告.docx');
  assert.equal(extractFilenameFromText('下载 报告.PDF')?.name, '报告.PDF');
  assert.equal(extractFilenameFromText('查看 2026 年度预算.xlsx 下载')?.name, '2026 年度预算.xlsx');
  assert.equal(extractFilenameFromText('【附件1】项目计划书.pptx')?.name, '项目计划书.pptx');
  assert.equal(extractFilenameFromText('download report.pdf')?.name, 'report.pdf');
});

test('download-tool.pdf is not stripped like an action label', () => {
  assert.equal(extractFilenameFromText('下载工具.pdf')?.name, '下载工具.pdf');
  assert.equal(extractFilenameFromText('查看报告.pdf')?.name, '查看报告.pdf');
});

test('does not match extensions inside compound names or words', () => {
  assert.equal(findFilenames('report.pdf.html').length, 0);
  assert.equal(findFilenames('notes.pdfx').length, 0);
  assert.equal(findFilenames('archive.pdf2').length, 0);
  assert.equal(extractFilenameFromText('说明文档.pdf.')?.name, '说明文档.pdf');
  assert.equal(extractFilenameFromText('见文件Report.XLSX, 请查收')?.name, 'Report.XLSX');
});

test('multiple filenames in one string', () => {
  const list = findFilenames('附件1.zip 报告.pdf 表格.xlsx');
  assert.deepEqual(list.map((item) => item.name), ['报告.pdf', '表格.xlsx']);
});

test('private-use icon glyphs are removed', () => {
  assert.equal(extractFilenameFromText('\uE6002025年度报告.pdf')?.name, '2025年度报告.pdf');
  assert.equal(extractFilenameFromText('\uE601 项目计划书.docx')?.name, '项目计划书.docx');
});

test('cleanDisplayLine / generic text', () => {
  assert.equal(cleanDisplayLine('2025年度报告 2.3MB 下载'), '2025年度报告');
  assert.equal(cleanDisplayLine('年度预算说明'), '年度预算说明');
  assert.equal(cleanDisplayLine('点击下载附件'), '');
  assert.equal(cleanDisplayLine('2.3 MB'), '');
  assert.equal(cleanDisplayLine('上传时间：2026-12-18'), '');
  assert.equal(cleanDisplayLine('PDF'), '');
  assert.equal(isGenericText('点击下载附件'), true);
  assert.equal(isGenericText('查看'), true);
  assert.equal(isGenericText('Download'), true);
  assert.equal(isGenericText('2025年度报告'), false);
  assert.equal(isGenericText('附件2'), true);
});

test('extractPlainName', () => {
  assert.equal(extractPlainName('年度报告（2025）'), '年度报告（2025）');
  assert.equal(extractPlainName('点击下载附件'), '');
  assert.equal(extractPlainName('   '), '');
  assert.equal(extractPlainName('下载'), '');
});

test('ensureExtension', () => {
  assert.equal(ensureExtension('年度报告', 'pdf'), '年度报告.pdf');
  assert.equal(ensureExtension('年度报告.PDF', 'pdf'), '年度报告.pdf');
  assert.equal(ensureExtension('年度报告.docx', 'pdf'), '年度报告.pdf');
  assert.equal(ensureExtension('v1.2 方案', 'pptx'), 'v1.2 方案.pptx');
  assert.equal(ensureExtension('2026 年度产品规划', 'txt'), '2026 年度产品规划.txt');
  assert.equal(ensureExtension('', 'pdf'), '附件.pdf');
  assert.equal(ensureExtension('CON', 'txt'), '_CON.txt');
  assert.equal(ensureExtension('a/b:c*?"<>|', 'pdf'), 'a_b_c______.pdf');
  assert.equal(ensureExtension('  报告...  ', 'pdf'), '报告.pdf');
  assert.equal(ensureExtension('会议纪要', ''), '会议纪要');
});

test('sanitizeFilename', () => {
  assert.equal(sanitizeFilename('  ', ''), '附件');
  assert.equal(sanitizeFilename('nul.pdf'), '_nul.pdf');
  assert.equal(sanitizeFilename('a\tb\nc.pdf'), 'a b c.pdf');
  const long = sanitizeFilename(`${'长'.repeat(300)}.pdf`);
  assert.ok(long.length <= 154 && long.endsWith('.pdf'));
  assert.equal(extOf('report.PDF'), 'pdf');
  assert.equal(extOf('report.unknown'), '');
  assert.deepEqual(splitKnownExt('年度报告.pptx'), { base: '年度报告', ext: 'pptx' });
  assert.equal(splitKnownExt('v1.2'), null);
});

test('filenameFromUrl', () => {
  assert.deepEqual(filenameFromUrl('https://example.com/files/abc123.pdf'), { name: 'abc123.pdf', ext: 'pdf', from: 'path' });
  assert.equal(filenameFromUrl('https://example.com/download?id=123').name, null);
  assert.equal(filenameFromUrl('https://example.com/download?type=pdf').name, null);
  assert.equal(filenameFromUrl('https://example.com/download?filename=%E5%B9%B4%E5%BA%A6%E6%8A%A5%E5%91%8A.pdf').name, '年度报告.pdf');
  assert.equal(filenameFromUrl('https://example.com/download?name=%25E6%258A%25A5%25E5%2591%258A.docx').name, '报告.docx');
  assert.equal(filenameFromUrl('https://example.com/files/%E6%8A%A5%E5%91%8A%202025.pdf;jsessionid=XYZ').name, '报告 2025.pdf');
  assert.equal(filenameFromUrl('https://example.com/download?file=files%2F%E9%A1%B9%E7%9B%AE%E8%AE%A1%E5%88%92%E4%B9%A6.pptx').name, '项目计划书.pptx');
});

test('filenameFromContentDisposition', () => {
  assert.equal(filenameFromContentDisposition('attachment; filename="report.pdf"'), 'report.pdf');
  assert.equal(filenameFromContentDisposition("attachment; filename*=UTF-8''%E5%B9%B4%E5%BA%A6%E6%8A%A5%E5%91%8A.pdf"), '年度报告.pdf');
  assert.equal(filenameFromContentDisposition('attachment; filename="fallback.pdf"; filename*=UTF-8\'\'%E6%8A%A5%E5%91%8A.docx'), '报告.docx');
  assert.equal(filenameFromContentDisposition('inline'), '');
  assert.equal(filenameFromContentDisposition(''), '');
});

console.log('formats / text');

test('format registry & unknown placeholder', () => {
  assert.equal(formatFromName('a.PDF')?.renderer, 'pdf');
  assert.equal(getFormat('docx')?.renderer, 'docx');
  assert.equal(getFormat('doc')?.renderer, 'legacy-doc');
  assert.equal(getFormat('doc')?.supported, true);
  assert.equal(getFormat('wps')?.renderer, 'legacy-doc');
  assert.equal(getFormat('wpt')?.renderer, 'legacy-doc');
  assert.equal(getFormat('et')?.renderer, 'sheet');
  assert.equal(getFormat('ett')?.renderer, 'sheet');
  assert.equal(getFormat('dps')?.renderer, 'legacy-ppt');
  assert.equal(getFormat('dpt')?.renderer, 'legacy-ppt');
  assert.equal(getFormat('ppt')?.renderer, 'legacy-ppt');
  assert.equal(getFormat('pps')?.renderer, 'legacy-ppt');
  assert.equal(getFormat('pot')?.renderer, 'legacy-ppt');
  assert.equal(getFormat('ppsx')?.renderer, 'pptx');
  assert.equal(getFormat('potx')?.renderer, 'pptx');
  assert.equal(getFormat('dotx')?.renderer, 'docx');
  assert.equal(getFormat('xltx')?.renderer, 'sheet');
  assert.equal(getFormat('rtf')?.renderer, 'rtf');
  assert.equal(normalizeExt('file.XLSX'), 'xlsx');
  assert.equal(normalizeExt('file.WPS'), 'wps');
  assert.equal(normalizeExt('file.DPS'), 'dps');
  assert.equal(normalizeExt('file.xyz'), '');
  assert.equal(UNKNOWN_FORMAT.label, '附件');
});

test('formatBytes', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(1023), '1023 B');
  assert.equal(formatBytes(1024), '1.00 KB');
  assert.equal(formatBytes(141533), '138 KB');
  assert.equal(formatBytes(5 * 1024 * 1024), '5.00 MB');
});

console.log('sandbox compatibility');

// Minimal Blob is available in modern Node (>=18); inspectAttachmentBlob uses only slice/arrayBuffer/TextDecoder.
console.log('sniffing');
const sniffTests = [];
async function asyncTest(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  ok  ${name}`);
  } catch (error) {
    console.error(`FAIL  ${name}`);
    throw error;
  }
}
await asyncTest('timer based setImmediate survives a broken manager scheduler', async () => {
  assert.equal(usingTimerScheduler, true, 'setImmediate should be replaced by the timer shim');
  // A script manager may expose a setImmediate that never runs its callbacks (its message
  // bridge is proxied). Re-importing the module must install the timer implementation again.
  globalThis.setImmediate = () => 0;
  await import('../src/core/env.js?reinstall');
  const seen = [];
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('setImmediate callback never ran')), 1000);
    setImmediate((value) => {
      seen.push(value);
      clearTimeout(timer);
      resolve();
    }, 'ran');
  });
  assert.deepEqual(seen, ['ran']);
});
await asyncTest('HTML response flagged as error', async () => {
  const blob = new Blob(['<!doctype html><html><body>login</body></html>'], { type: 'text/html' });
  const info = await inspectAttachmentBlob(blob, 'pdf', 'text/html');
  assert.equal(info.htmlError, true);
});
await asyncTest('PDF magic overrides wrong hint', async () => {
  const blob = new Blob(['%PDF-1.7\n...'], { type: 'application/octet-stream' });
  const info = await inspectAttachmentBlob(blob, 'txt', 'application/octet-stream');
  assert.equal(info.ext, 'pdf');
  assert.equal(info.htmlError, false);
});
await asyncTest('xlsx exported as HTML table is not flagged as HTML error', async () => {
  const html = '<html xmlns:o="urn:schemas-microsoft-com:office:office"><body><table><tr><td>1</td></tr></table></body></html>';
  const info = await inspectAttachmentBlob(new Blob([html], { type: 'text/html' }), 'xls', 'text/html');
  assert.equal(info.htmlError, false);
  assert.equal(info.ext, 'xls');
});
await asyncTest('unknown extension infers type from content-type / magic', async () => {
  const text = await inspectAttachmentBlob(new Blob(['hello'], { type: 'text/plain' }), '', 'text/plain; charset=utf-8');
  assert.equal(text.ext, 'txt');
  const json = await inspectAttachmentBlob(new Blob(['{"a":1}'], { type: 'application/json' }), '', 'application/json');
  assert.equal(json.ext, 'json');
  const png = new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0])], { type: 'application/octet-stream' });
  const imageInfo = await inspectAttachmentBlob(png, '', 'application/octet-stream');
  assert.equal(imageInfo.ext, 'png');
});
await asyncTest('OLE header identifies legacy doc', async () => {
  const bytes = new Uint8Array(4096);
  bytes.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], 0);
  const marker = Buffer.from('WordDocument', 'utf16le');
  bytes.set(marker, 600);
  const info = await inspectAttachmentBlob(new Blob([bytes]), '', 'application/octet-stream');
  assert.equal(info.ext, 'doc');
  assert.equal(info.format.renderer, 'legacy-doc');
});
await asyncTest('password-protected OOXML container is flagged as encrypted', async () => {
  const bytes = new Uint8Array(4096);
  bytes.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], 0);
  bytes.set(Buffer.from('EncryptionInfo', 'utf16le'), 1024);
  bytes.set(Buffer.from('EncryptedPackage', 'utf16le'), 1100);
  for (const hint of ['docx', 'pptx', 'xlsx', 'doc', 'ppt', 'xls']) {
    const info = await inspectAttachmentBlob(new Blob([bytes]), hint, 'application/octet-stream');
    assert.equal(info.encrypted, true, `${hint} should be flagged as encrypted`);
    assert.equal(info.htmlError, false);
  }
});

const fixturesDir = join(dirname(fileURLToPath(import.meta.url)), 'fixtures');
const fixtureBlob = (name, type = 'application/octet-stream') => new Blob([readFileSync(join(fixturesDir, name))], { type });

await asyncTest('PPTX with an embedded xlsx is detected as pptx, not xlsx', async () => {
  const info = await inspectAttachmentBlob(fixtureBlob('embedded-xlsx.pptx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'), 'pptx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
  assert.equal(info.ext, 'pptx');
  assert.equal(info.format.renderer, 'pptx');
  assert.equal(info.htmlError, false);
});

await asyncTest('legacy OLE Office files route to real renderers', async () => {
  const doc = await inspectAttachmentBlob(fixtureBlob('legacy-sample.doc'), 'doc', 'application/msword');
  assert.equal(doc.ext, 'doc');
  assert.equal(doc.format.renderer, 'legacy-doc');
  const xls = await inspectAttachmentBlob(fixtureBlob('legacy-sample.et'), 'et', 'application/octet-stream');
  assert.equal(xls.ext, 'et');
  assert.equal(xls.format.renderer, 'sheet');
  const ppt = await inspectAttachmentBlob(fixtureBlob('legacy-sample.ppt'), 'ppt', 'application/vnd.ms-powerpoint');
  assert.equal(ppt.ext, 'ppt');
  assert.equal(ppt.format.renderer, 'legacy-ppt');
});

await asyncTest('legacy WPS files (.wps/.et/.dps) are routed by family', async () => {
  const wps = await inspectAttachmentBlob(fixtureBlob('legacy-sample.wps'), 'wps', 'application/octet-stream');
  assert.equal(wps.ext, 'wps');
  assert.equal(wps.format.renderer, 'legacy-doc');
  const etOle = await inspectAttachmentBlob(fixtureBlob('legacy-sample.et'), 'et', 'application/octet-stream');
  assert.equal(etOle.ext, 'et');
  assert.equal(etOle.format.renderer, 'sheet');
  const dpsOle = await inspectAttachmentBlob(fixtureBlob('legacy-simple.dps'), 'dps', 'application/octet-stream');
  assert.equal(dpsOle.ext, 'dps');
  assert.equal(dpsOle.format.renderer, 'legacy-ppt');
});

await asyncTest('OOXML-based WPS files keep the WPS extension but use the matching OOXML renderer', async () => {
  const etZip = await inspectAttachmentBlob(fixtureBlob('modern-sample.et'), 'et', 'application/octet-stream');
  assert.equal(etZip.ext, 'et');
  assert.equal(etZip.format.renderer, 'sheet');
  assert.equal(etZip.format.kind, 'sheet');
  const dpsZip = await inspectAttachmentBlob(fixtureBlob('modern-sample.dps'), 'dps', 'application/octet-stream');
  assert.equal(dpsZip.ext, 'dps');
  assert.equal(dpsZip.format.renderer, 'pptx');
  const wpsZip = await inspectAttachmentBlob(fixtureBlob('sample.docx'), 'wps', 'application/octet-stream');
  assert.equal(wpsZip.ext, 'wps');
  assert.equal(wpsZip.format.renderer, 'docx');
});

await asyncTest('RTF and template extensions are recognised', async () => {
  const rtf = await inspectAttachmentBlob(fixtureBlob('legacy-sample.rtf', 'application/rtf'), 'rtf', 'application/rtf');
  assert.equal(rtf.ext, 'rtf');
  assert.equal(rtf.format.renderer, 'rtf');
  const ppsx = await inspectAttachmentBlob(fixtureBlob('sample.pptx'), 'ppsx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
  assert.equal(ppsx.ext, 'ppsx');
  assert.equal(ppsx.format.renderer, 'pptx');
});

console.log(`\n${passed} unit tests passed`);
