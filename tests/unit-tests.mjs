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
import { parsePsdComposite } from '../src/core/psd.js';
import { parseZipArchive, parseTarArchive, loadArchiveIndex } from '../src/core/archive.js';
import { parseEps } from '../src/core/eps.js';
import { extractDwgPreview } from '../src/core/dwg.js';
import {
  ALL_FORMAT_EXTS,
  FORMAT_GROUPS,
  STORAGE_KEY,
  countEnabledFormats,
  createDefaultSettings,
  exportSettingsJson,
  getSettings,
  isFormatEnabled,
  isHostAllowed,
  matchDomainRule,
  normalizeDomainRule,
  normalizeDomains,
  normalizeSettings,
  parseSettingsJson,
  reloadSettings,
  resetSettings,
  saveSettings,
  shouldInterceptAttachment,
  storageBackend,
  suggestDomainRules
} from '../src/core/settings.js';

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
  assert.equal(findFilenames('report.pdf.tmp').length, 0);
  assert.equal(extractFilenameFromText('report.pdf.html')?.name, 'report.pdf.html', '.html is now a supported source format');
  assert.equal(findFilenames('notes.pdfx').length, 0);
  assert.equal(findFilenames('archive.pdf2').length, 0);
  assert.equal(extractFilenameFromText('说明文档.pdf.')?.name, '说明文档.pdf');
  assert.equal(extractFilenameFromText('见文件Report.XLSX, 请查收')?.name, 'Report.XLSX');
});

test('multiple filenames in one string', () => {
  const list = findFilenames('附件1.zip 报告.pdf 表格.xlsx');
  assert.deepEqual(list.map((item) => item.name), ['附件1.zip', '报告.pdf', '表格.xlsx']);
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

console.log('settings');

test('default settings cover every supported format and adapt to all domains', () => {
  const defaults = createDefaultSettings();
  assert.equal(defaults.enabled, true);
  assert.equal(defaults.domainMode, 'all');
  assert.deepEqual(defaults.whitelist, []);
  assert.deepEqual(defaults.blacklist, []);
  assert.equal(defaults.defaultMode, 'fixed');
  assert.equal(defaults.pdfMode, 'continuous');
  assert.equal(defaults.maxFileSizeMB, 0);
  assert.equal(defaults.closeOnBackdrop, true);
  assert.equal(ALL_FORMAT_EXTS.length, 108);
  assert.equal(FORMAT_GROUPS.length, 11);
  assert.deepEqual(
    FORMAT_GROUPS.map((group) => group.id),
    ['pdf', 'word', 'excel', 'ppt', 'text', 'frontend', 'code', 'image', 'design', 'cad', 'archive']
  );
  assert.equal(Object.keys(defaults.formats).length, ALL_FORMAT_EXTS.length);
  assert.ok(ALL_FORMAT_EXTS.every((ext) => defaults.formats[ext] === true));
  assert.equal(countEnabledFormats(defaults), 108);
  assert.equal(isHostAllowed('anything.example', defaults), true);
});

test('domain rule normalization handles URLs, ports, wildcards, quotes and IDN', () => {
  assert.equal(normalizeDomainRule('https://user:pass@Sub.Example.com:8443/path?x=1'), 'sub.example.com');
  assert.equal(normalizeDomainRule('//*.SZ.gov.cn/a/b'), '*.sz.gov.cn');
  assert.equal(normalizeDomainRule('  "Example.COM."  '), 'example.com');
  assert.equal(normalizeDomainRule('http://127.0.0.1:8080/page'), '127.0.0.1');
  assert.equal(normalizeDomainRule('http://[::1]:8080/x'), '[::1]');
  assert.equal(normalizeDomainRule('**..sz.gov.cn'), '*..sz.gov.cn');
  assert.equal(normalizeDomainRule('例子.测试'), 'xn--fsqu00a.xn--0zwm56d');
  assert.equal(normalizeDomainRule(''), '');
  assert.equal(normalizeDomainRule('http:foo'), '');
  assert.equal(normalizeDomainRule('not a domain!'), '');
  assert.equal(normalizeDomainRule('***'), '*');
});

test('normalizeDomains splits, deduplicates and preserves order', () => {
  const list = normalizeDomains('https://A.example.com/x, b.example.com\n*.gov.cn；a.example.com  bad!domain http:foo');
  assert.deepEqual(list, ['a.example.com', 'b.example.com', '*.gov.cn']);
  assert.deepEqual(normalizeDomains(['Example.com', 'example.com', 'sub.example.com']), ['example.com', 'sub.example.com']);
  assert.deepEqual(normalizeDomains(null), []);
});

test('domain matching covers subdomains, wildcards and boundary safety', () => {
  assert.equal(matchDomainRule('example.com', 'example.com'), true);
  assert.equal(matchDomainRule('a.b.example.com', 'example.com'), true);
  assert.equal(matchDomainRule('notexample.com', 'example.com'), false);
  assert.equal(matchDomainRule('example.com.evil.org', 'example.com'), false);
  assert.equal(matchDomainRule('EXAMPLE.COM.', 'example.com'), true);
  assert.equal(matchDomainRule('sz.gov.cn', '*.sz.gov.cn'), true);
  assert.equal(matchDomainRule('stic.sz.gov.cn', '*.sz.gov.cn'), true);
  assert.equal(matchDomainRule('evil-sz.gov.cn', '*.sz.gov.cn'), false);
  assert.equal(matchDomainRule('mail.example.org', 'mail.*'), true);
  assert.equal(matchDomainRule('anything.at.all', '*'), true);
  assert.equal(matchDomainRule('example.com', 'other.com'), false);
  assert.equal(matchDomainRule('', 'example.com'), false);
});

test('current-site quick rules suggest exact host and sensible wildcard parent', () => {
  assert.deepEqual(suggestDomainRules('wm.misrivers.cn'), { current: 'wm.misrivers.cn', wildcard: '*.misrivers.cn' });
  assert.deepEqual(suggestDomainRules('stic.sz.gov.cn'), { current: 'stic.sz.gov.cn', wildcard: '*.sz.gov.cn' });
  assert.deepEqual(suggestDomainRules('www.example.com.cn'), { current: 'www.example.com.cn', wildcard: '*.example.com.cn' });
  assert.deepEqual(suggestDomainRules('www.example.co.uk'), { current: 'www.example.co.uk', wildcard: '*.example.co.uk' });
  assert.deepEqual(suggestDomainRules('example.com'), { current: 'example.com', wildcard: '*.example.com' });
  assert.deepEqual(suggestDomainRules('127.0.0.1'), { current: '127.0.0.1', wildcard: '' });
  assert.deepEqual(suggestDomainRules('localhost'), { current: 'localhost', wildcard: '' });
  assert.deepEqual(suggestDomainRules('[::1]'), { current: '[::1]', wildcard: '' });
  assert.deepEqual(suggestDomainRules(''), { current: '', wildcard: '' });
  const suggestion = suggestDomainRules('wm.misrivers.cn');
  assert.equal(matchDomainRule('wm.misrivers.cn', suggestion.wildcard), true);
  assert.equal(matchDomainRule('misrivers.cn', suggestion.wildcard), true);
  assert.equal(matchDomainRule('other.cn', suggestion.wildcard), false);
});

test('host allow rules respect all / whitelist / blacklist modes with separate lists', () => {
  const base = createDefaultSettings();
  const whitelist = normalizeSettings({ domainMode: 'whitelist', whitelist: ['sz.gov.cn'], blacklist: ['blocked.cn'] });
  assert.equal(isHostAllowed('sz.gov.cn', whitelist), true);
  assert.equal(isHostAllowed('stic.sz.gov.cn', whitelist), true);
  assert.equal(isHostAllowed('example.com', whitelist), false);
  assert.equal(isHostAllowed('blocked.cn', whitelist), false);
  assert.equal(whitelist.blacklist.length, 1, 'blacklist entries stay separate when whitelisting');

  const blacklist = normalizeSettings({ domainMode: 'blacklist', whitelist: ['sz.gov.cn'], blacklist: ['blocked.cn'] });
  assert.equal(isHostAllowed('blocked.cn', blacklist), false);
  assert.equal(isHostAllowed('sub.blocked.cn', blacklist), false);
  assert.equal(isHostAllowed('sz.gov.cn', blacklist), true);
  assert.equal(isHostAllowed('example.com', blacklist), true);
  assert.equal(isHostAllowed('anything', base), true);
});

test('format toggles and interception gate combine master switch, domains and formats', () => {
  const settings = normalizeSettings({
    domainMode: 'whitelist',
    whitelist: ['allowed.example'],
    formats: { pdf: false, docx: false, xlsx: false, pptx: false }
  });
  assert.equal(isFormatEnabled('pdf', settings), false);
  assert.equal(isFormatEnabled('PDF', settings), false);
  assert.equal(isFormatEnabled('.docx', settings), false);
  assert.equal(isFormatEnabled('xlsx', settings), false);
  assert.equal(isFormatEnabled('pptx', settings), false);
  assert.equal(isFormatEnabled('doc', settings), true);
  assert.equal(isFormatEnabled('unknown-ext', settings), true);
  assert.equal(countEnabledFormats(settings), 104);

  const pdf = { extHint: 'pdf' };
  const doc = { extHint: 'doc' };
  const sniff = { extHint: '' };
  assert.equal(shouldInterceptAttachment(pdf, settings, 'allowed.example'), false, 'format off even in allowed domain');
  assert.equal(shouldInterceptAttachment(doc, settings, 'allowed.example'), true);
  assert.equal(shouldInterceptAttachment(sniff, settings, 'allowed.example'), true, 'unknown endpoint waits for sniffing');
  assert.equal(shouldInterceptAttachment(doc, settings, 'other.example'), false, 'domain outside whitelist');
  assert.equal(shouldInterceptAttachment(doc, { ...settings, enabled: false }, 'allowed.example'), false, 'master switch off');
  const blacklistMode = normalizeSettings({ domainMode: 'blacklist', blacklist: ['blocked.example'] });
  assert.equal(shouldInterceptAttachment(doc, blacklistMode, 'blocked.example'), false);
  assert.equal(shouldInterceptAttachment(doc, blacklistMode, 'sub.blocked.example'), false);
  assert.equal(shouldInterceptAttachment(doc, blacklistMode, 'other.example'), true);
});

test('normalizeSettings validates fields, clamps limits and migrates legacy domains', () => {
  const settings = normalizeSettings({
    enabled: 0,
    domainMode: 'invalid',
    domains: ['Legacy.Example.com', 'legacy.example.com'],
    formats: { pdf: false, docx: false, xlsx: 0, unknownformat: false },
    defaultMode: 'weird',
    pdfMode: 'single',
    maxFileSizeMB: 99999,
    closeOnBackdrop: false
  });
  assert.equal(settings.enabled, true, 'only explicit false disables');
  assert.equal(settings.domainMode, 'all');
  assert.deepEqual(settings.whitelist, []);
  assert.deepEqual(settings.blacklist, [], 'legacy domains are not assigned when mode is all');
  assert.equal(settings.formats.pdf, false);
  assert.equal(settings.formats.docx, false);
  assert.equal(settings.formats.xlsx, true, 'only explicit false disables a format');
  assert.equal(settings.formats.pptx, true);
  assert.equal('unknownformat' in settings.formats, false);
  assert.equal(settings.defaultMode, 'fixed');
  assert.equal(settings.pdfMode, 'single');
  assert.equal(settings.maxFileSizeMB, 2048);
  assert.equal(settings.closeOnBackdrop, false);

  const legacy = normalizeSettings({ domainMode: 'blacklist', domains: ['legacy.example.com'] });
  assert.deepEqual(legacy.blacklist, ['legacy.example.com']);
  assert.deepEqual(legacy.whitelist, []);
  assert.equal(normalizeSettings({ enabled: false }).enabled, false);
  assert.equal(normalizeSettings({ maxFileSizeMB: -5 }).maxFileSizeMB, 0);
  assert.equal(normalizeSettings({ maxFileSizeMB: 12.34 }).maxFileSizeMB, 12.3);
  assert.equal(normalizeSettings(null).domainMode, 'all');
});

test('JSON export/import round-trips complete configuration and rejects invalid input', () => {
  const custom = normalizeSettings({
    enabled: false,
    domainMode: 'whitelist',
    whitelist: ['sz.gov.cn', '*.example.org'],
    blacklist: ['blocked.example'],
    formats: { pdf: false, et: false },
    defaultMode: 'fullscreen',
    pdfMode: 'single',
    maxFileSizeMB: 25.5,
    closeOnBackdrop: false
  });
  const json = exportSettingsJson(custom);
  const parsed = JSON.parse(json);
  assert.equal(parsed.app, 'web-attachment-preview');
  assert.equal(parsed.schemaVersion, 1);
  assert.equal(typeof parsed.exportedAt, 'string');
  assert.equal(parsed.settings.defaultMode, 'fullscreen');
  assert.deepEqual(parsed.settings.whitelist, ['sz.gov.cn', '*.example.org']);
  assert.deepEqual(parsed.settings.blacklist, ['blocked.example']);
  const imported = parseSettingsJson(json);
  assert.deepEqual(imported, custom, 'exported settings should round-trip exactly');
  assert.deepEqual(parseSettingsJson(JSON.stringify(custom)), custom, 'raw settings JSON is accepted too');

  assert.throws(() => parseSettingsJson(''), /配置内容为空/);
  assert.throws(() => parseSettingsJson('{bad json'), /JSON 格式不正确/);
  assert.throws(() => parseSettingsJson('[]'), /必须是一个 JSON 对象/);
  assert.throws(() => parseSettingsJson('{"foo": 1}'), /未找到可识别的设置字段/);
  assert.throws(() => parseSettingsJson('{"settings": {}}'), /未找到可识别的设置字段/);
  assert.throws(() => parseSettingsJson('{"app": "other-app", "settings": {"enabled": true}}'), /不是「网页附件弹窗预览」/);
});

test('settings persist through GM storage, localStorage and memory fallbacks', () => {
  const gmStore = new Map();
  globalThis.GM_getValue = (key, defaultValue) => (gmStore.has(key) ? JSON.parse(JSON.stringify(gmStore.get(key))) : defaultValue);
  globalThis.GM_setValue = (key, value) => gmStore.set(key, JSON.parse(JSON.stringify(value)));
  try {
    assert.equal(storageBackend(), 'script-manager');
    const saved = saveSettings({ ...createDefaultSettings(), enabled: false, domainMode: 'whitelist', whitelist: ['example.com'], pdfMode: 'single' });
    assert.equal(saved.pdfMode, 'single');
    assert.deepEqual(gmStore.get(STORAGE_KEY).whitelist, ['example.com']);
    const reloaded = reloadSettings();
    assert.equal(reloaded.enabled, false);
    assert.equal(reloaded.domainMode, 'whitelist');
    assert.deepEqual(reloaded.whitelist, ['example.com']);
    assert.equal(reloaded.pdfMode, 'single');
  } finally {
    delete globalThis.GM_getValue;
    delete globalThis.GM_setValue;
    resetSettings();
  }

  const lsStore = new Map();
  globalThis.localStorage = {
    getItem: (key) => (lsStore.has(key) ? lsStore.get(key) : null),
    setItem: (key, value) => lsStore.set(key, String(value)),
    removeItem: (key) => lsStore.delete(key)
  };
  try {
    assert.equal(storageBackend(), 'local-storage');
    saveSettings({ ...createDefaultSettings(), defaultMode: 'fullscreen', maxFileSizeMB: 100 });
    assert.equal(reloadSettings().defaultMode, 'fullscreen');
    assert.equal(reloadSettings().maxFileSizeMB, 100);
  } finally {
    delete globalThis.localStorage;
    resetSettings();
  }

  assert.equal(storageBackend(), 'memory');
  saveSettings({ ...createDefaultSettings(), closeOnBackdrop: false });
  assert.equal(reloadSettings().closeOnBackdrop, false);
  assert.equal(getSettings().closeOnBackdrop, false);
  resetSettings();
  assert.equal(getSettings().closeOnBackdrop, true);
});

console.log('new formats: sniff, PSD, archives');

await asyncTest('sniffing recognises code, HTML attachments, PSD, AI, DXF and archives', async () => {
  const blobOf = (name, type = 'application/octet-stream') => new Blob([readFileSync(join(fixturesDir, name))], { type });
  const js = await inspectAttachmentBlob(blobOf('sample.js', 'application/javascript'), 'js', 'application/javascript');
  assert.equal(js.ext, 'js');
  assert.equal(js.format.renderer, 'code');
  assert.equal(js.htmlError, false);

  const htmlFile = await inspectAttachmentBlob(blobOf('sample.html', 'text/html'), 'html', 'text/html');
  assert.equal(htmlFile.ext, 'html');
  assert.equal(htmlFile.format.renderer, 'code');
  assert.equal(htmlFile.htmlError, false, 'explicit HTML attachments must preview as source, not login walls');

  const htmlLogin = await inspectAttachmentBlob(new Blob(['<!doctype html><html><body>login</body></html>'], { type: 'text/html' }), 'pdf', 'text/html');
  assert.equal(htmlLogin.htmlError, true, 'login HTML responses for a PDF hint stay errors');

  const psd = await inspectAttachmentBlob(blobOf('sample.psd', 'image/vnd.adobe.photoshop'), 'psd', 'image/vnd.adobe.photoshop');
  assert.equal(psd.ext, 'psd');
  assert.equal(psd.format.renderer, 'psd');

  const ai = await inspectAttachmentBlob(blobOf('sample.ai', 'application/illustrator'), 'ai', 'application/illustrator');
  assert.equal(ai.ext, 'ai');
  assert.equal(ai.format.renderer, 'ai');

  const dxf = await inspectAttachmentBlob(blobOf('sample.dxf', 'application/dxf'), 'dxf', 'application/dxf');
  assert.equal(dxf.ext, 'dxf');
  assert.equal(dxf.format.renderer, 'dxf');

  const zip = await inspectAttachmentBlob(blobOf('sample.zip', 'application/zip'), 'zip', 'application/zip');
  assert.equal(zip.ext, 'zip');
  assert.equal(zip.format.renderer, 'archive');

  const zipUnknown = await inspectAttachmentBlob(blobOf('sample.zip', 'application/octet-stream'), '', 'application/octet-stream');
  assert.equal(zipUnknown.ext, 'zip', 'plain ZIP with unknown hint is identified from its central directory/magic');

  const gz = await inspectAttachmentBlob(blobOf('sample.tar.gz', 'application/gzip'), 'gz', 'application/gzip');
  assert.equal(gz.ext, 'gz');
  assert.equal(gz.format.renderer, 'archive');

  const rar = await inspectAttachmentBlob(blobOf('sample.rar', 'application/vnd.rar'), 'rar', 'application/vnd.rar');
  assert.equal(rar.ext, 'rar');
  assert.equal(rar.format.renderer, 'archive');

  const sevenZip = await inspectAttachmentBlob(blobOf('sample.7z', 'application/x-7z-compressed'), '7z', 'application/x-7z-compressed');
  assert.equal(sevenZip.ext, '7z');
});

test('PSD parser decodes RLE RGB composite and raw grayscale documents', () => {
  const psd = parsePsdComposite(new Uint8Array(readFileSync(join(fixturesDir, 'sample.psd'))));
  assert.equal(psd.width, 80);
  assert.equal(psd.height, 60);
  assert.equal(psd.colorMode, 3);
  assert.equal(psd.modeName, 'RGB');
  assert.equal(psd.hasAlpha, false);
  const pixel = (x, y) => Array.from(psd.rgba.subarray((y * 80 + x) * 4, (y * 80 + x) * 4 + 4));
  assert.deepEqual(pixel(10, 10), [220, 56, 56, 255]);
  assert.deepEqual(pixel(70, 10), [245, 158, 11, 255]);
  assert.deepEqual(pixel(10, 50), [20, 184, 166, 255]);
  assert.deepEqual(pixel(70, 50), [79, 70, 229, 255]);

  const raw = Buffer.alloc(44);
  raw.write('8BPS', 0, 'ascii');
  raw.writeUInt16BE(1, 4);
  raw.writeUInt16BE(1, 12); // channels
  raw.writeUInt32BE(2, 14); // height
  raw.writeUInt32BE(2, 18); // width
  raw.writeUInt16BE(8, 22); // depth
  raw.writeUInt16BE(1, 24); // grayscale
  raw.writeUInt16BE(0, 38); // raw compression
  raw.set([0, 85, 170, 255], 40);
  const gray = parsePsdComposite(new Uint8Array(raw));
  assert.equal(gray.modeName, '灰度');
  assert.deepEqual(Array.from(gray.rgba.subarray(0, 4)), [0, 0, 0, 255]);
  assert.deepEqual(Array.from(gray.rgba.subarray(4, 8)), [85, 85, 85, 255]);
  assert.deepEqual(Array.from(gray.rgba.subarray(8, 12)), [170, 170, 170, 255]);
  assert.throws(() => parsePsdComposite(new Uint8Array([1, 2, 3])), /不完整/);
});

await asyncTest('archive readers list ZIP, TAR, TAR.GZ and plain GZ contents', async () => {
  const zip = parseZipArchive(new Uint8Array(readFileSync(join(fixturesDir, 'sample.zip'))));
  assert.deepEqual(
    zip.entries.map((entry) => entry.name),
    ['docs/说明.txt', 'src/index.js', 'src/utils/format.js', 'images/pixel.png', 'empty.txt']
  );
  const textEntry = zip.entries[0];
  assert.equal(textEntry.size, 53);
  assert.ok(textEntry.compressedSize > 0);
  assert.match(textEntry.date, /^2026-01-15 \d\d:\d\d/);
  assert.equal(textEntry.isDir, false);
  assert.equal(zip.entries[4].size, 0);

  const tar = parseTarArchive(new Uint8Array(readFileSync(join(fixturesDir, 'sample.tar'))));
  assert.equal(tar.entries[0].name, 'docs');
  assert.equal(tar.entries[0].isDir, true);
  assert.deepEqual(tar.entries.filter((e) => !e.isDir).map((e) => e.name), ['docs/说明.txt', 'src/app.js', 'assets/logo.txt']);
  assert.equal(tar.entries.find((e) => e.name === 'src/app.js').size, 26);

  const tgz = await loadArchiveIndex('gz', new Uint8Array(readFileSync(join(fixturesDir, 'sample.tar.gz'))), 'sample.tar.gz');
  assert.equal(tgz.kind, 'tar.gz');
  assert.equal(tgz.kindLabel, 'TAR.GZ');
  assert.equal(tgz.entries.filter((e) => !e.isDir).length, 3);
  assert.equal(tgz.entries.find((e) => e.name === 'docs/说明.txt').size, 23);

  const plainGz = await loadArchiveIndex('gz', new Uint8Array(readFileSync(join(fixturesDir, 'sample.gz'))), 'notes.txt.gz');
  assert.equal(plainGz.kind, 'gz');
  assert.equal(plainGz.entries.length, 1);
  assert.equal(plainGz.entries[0].name, 'notes.txt');
  assert.ok(plainGz.entries[0].size > 0);
});

test('format name helpers accept long extensions such as .svelte, .graphql and .properties', () => {
  assert.equal(formatFromName('App.svelte')?.ext, 'svelte');
  assert.equal(formatFromName('schema.graphql')?.ext, 'graphql');
  assert.equal(formatFromName('app.properties')?.ext, 'properties');
  assert.equal(normalizeExt('config.properties'), 'properties');
  assert.deepEqual(splitKnownExt('App.svelte'), { base: 'App', ext: 'svelte' });
  assert.equal(extOf('Button.tsx'), 'tsx');
});

await asyncTest('RAR4 / RAR5 / 7Z / BZ2 / XZ / DWF readers list archives with sizes and folders', async () => {
  const rar4 = await loadArchiveIndex('rar', new Uint8Array(readFileSync(join(fixturesDir, 'sample.rar'))), 'sample.rar');
  assert.equal(rar4.kind, 'rar');
  assert.deepEqual(
    rar4.entries.filter((entry) => !entry.isDir).map((entry) => entry.name),
    ['docs/说明.txt', 'src/app.js', 'assets/logo.txt']
  );
  assert.equal(rar4.entries[0].name, 'docs');
  assert.equal(rar4.entries[0].isDir, true);
  assert.equal(rar4.entries.filter((entry) => entry.isDir).length, 1);
  assert.equal(rar4.entries.find((entry) => entry.name === 'src/app.js').size, 26);
  assert.match(rar4.entries.find((entry) => entry.name === 'src/app.js').date, /^2026-01-15 /);

  const rar5 = await loadArchiveIndex('rar', new Uint8Array(readFileSync(join(fixturesDir, 'sample-rar5.rar'))), 'sample-rar5.rar');
  assert.equal(rar5.versionLabel, 'RAR5');
  assert.deepEqual(rar5.entries.map((entry) => entry.name), ['docs', 'docs/说明.txt', 'src/app.js']);
  assert.equal(rar5.entries[0].isDir, true);
  assert.equal(rar5.entries.find((entry) => entry.name === 'src/app.js').size, 27);
  assert.equal(rar5.entries.find((entry) => entry.name === 'src/app.js').compressedSize, 27);

  const sevenZip = await loadArchiveIndex('7z', new Uint8Array(readFileSync(join(fixturesDir, 'sample.7z'))), 'sample.7z');
  assert.equal(sevenZip.kind, '7z');
  assert.deepEqual(sevenZip.entries.filter((entry) => !entry.isDir).map((entry) => [entry.name, entry.size]), [
    ['dir1/file1', 13],
    ['file2', 26],
    ['file3', 39],
    ['file4', 52]
  ]);
  assert.equal(sevenZip.entries.filter((entry) => entry.isDir).length, 1);

  const bz2Tar = await loadArchiveIndex('bz2', new Uint8Array(readFileSync(join(fixturesDir, 'sample.tar.bz2'))), 'sample.tar.bz2');
  assert.equal(bz2Tar.kind, 'tar.bz2');
  assert.equal(bz2Tar.kindLabel, 'TAR.BZ2');
  assert.equal(bz2Tar.badge, 'BZ2');
  assert.deepEqual(bz2Tar.entries.filter((entry) => !entry.isDir).map((entry) => entry.name), ['docs/说明.txt', 'src/app.js', 'assets/logo.txt']);
  const bz2Single = await loadArchiveIndex('bz2', new Uint8Array(readFileSync(join(fixturesDir, 'sample.bz2'))), 'notes.txt.bz2');
  assert.equal(bz2Single.entries[0].name, 'notes.txt');
  assert.ok(bz2Single.entries[0].size > 0);

  const xzTar = await loadArchiveIndex('xz', new Uint8Array(readFileSync(join(fixturesDir, 'sample.tar.xz'))), 'sample.tar.xz');
  assert.equal(xzTar.kind, 'tar.xz');
  assert.equal(xzTar.kindLabel, 'TAR.XZ');
  assert.equal(xzTar.badge, 'XZ');
  assert.equal(xzTar.entries.filter((entry) => !entry.isDir).length, 3);
  const xzSingle = await loadArchiveIndex('xz', new Uint8Array(readFileSync(join(fixturesDir, 'sample.xz'))), 'notes.txt.xz');
  assert.equal(xzSingle.entries[0].name, 'notes.txt');
  assert.ok(xzSingle.entries[0].size > 0);

  const dwf = await loadArchiveIndex('dwf', new Uint8Array(readFileSync(join(fixturesDir, 'sample.dwf'))), 'sample.dwf');
  assert.equal(dwf.kind, 'dwf');
  assert.equal(dwf.kindLabel, 'DWF');
  assert.deepEqual(dwf.entries.map((entry) => entry.name), ['manifest.xml', 'section0.w2d', 'preview.png']);
});

test('EPS subset interpreter parses paths, fills, curves, text and procedures', () => {
  const parsed = parseEps(new Uint8Array(readFileSync(join(fixturesDir, 'sample.eps'))));
  assert.deepEqual(parsed.bbox, { x1: 0, y1: 0, x2: 360, y2: 200 });
  assert.equal(parsed.warnings.length, 0);
  const kinds = parsed.primitives.map((item) => item.kind);
  assert.equal(kinds.filter((kind) => kind === 'fill').length, 3);
  assert.equal(kinds.filter((kind) => kind === 'stroke').length, 2);
  const texts = parsed.primitives.filter((item) => item.kind === 'text').map((item) => item.text);
  assert.deepEqual(texts, ['EPS Vector Preview', 'WebAttachmentPreview / 11 categories / 108 formats']);
  const title = parsed.primitives.find((item) => item.kind === 'text');
  assert.equal(title.size, 20);
  const orangeFill = parsed.primitives.filter((item) => item.kind === 'fill')[2];
  assert.equal(orangeFill.color, 'rgb(245, 158, 10)');
  assert.throws(() => parseEps(new TextEncoder().encode('%!PS\n%%BoundingBox: 0 0 10 10\nshowpage\n')), /未能从该 EPS/);
});

test('DWG extractor finds embedded PNG / JPEG preview thumbnails and reports absence clearly', () => {
  const preview = extractDwgPreview(new Uint8Array(readFileSync(join(fixturesDir, 'sample.dwg'))));
  assert.equal(preview.format, 'png');
  assert.equal(preview.mime, 'image/png');
  assert.ok(preview.width > 0 && preview.height > 0);
  assert.deepEqual(Array.from(preview.bytes.subarray(0, 8)), [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  const jpegBytes = readFileSync(join(fixturesDir, 'sample.jpg'));
  const header = Buffer.from('AC1027' + '\0'.repeat(64), 'latin1');
  const withJpeg = extractDwgPreview(new Uint8Array(Buffer.concat([header, jpegBytes])));
  assert.equal(withJpeg.format, 'jpeg');
  assert.equal(withJpeg.mime, 'image/jpeg');

  const emptyDwg = Buffer.from('AC1027' + '\0'.repeat(64), 'latin1');
  assert.throws(() => extractDwgPreview(new Uint8Array(emptyDwg)), /未在该文件中检测到内嵌预览图/);
  assert.throws(() => extractDwgPreview(new Uint8Array(Buffer.from('not a dwg file at all'))), /不是有效的 AutoCAD DWG/);
});

console.log(`\n${passed} unit tests passed`);
