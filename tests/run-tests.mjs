// End-to-end browser tests for the attachment preview userscript (real Edge via playwright-core).
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { createMainServer, createCrossServer, listen } from './test-server.mjs';
import { ALL_FORMAT_EXTS, FORMAT_GROUPS } from '../src/core/settings.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fixturesDir = join(root, 'tests', 'fixtures');
const harnessPath = join(root, 'tests', 'harness.html');
const userscriptPath = join(root, 'dist', 'attachment-preview.user.js');
const requireUserscriptPath = join(root, 'dist', 'attachment-preview.require.user.js');
const vendorPdfPath = join(root, 'dist', 'vendor', 'attachment-preview-pdf.js');
const vendorOfficePath = join(root, 'dist', 'vendor', 'attachment-preview-office.js');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const fixture = (name) => readFileSync(join(fixturesDir, name));

const crossServer = createCrossServer({ fixturesDir });
const crossPort = await listen(crossServer);
const mainServer = createMainServer({ fixturesDir, harnessPath, crossBase: `http://127.0.0.1:${crossPort}` });
const mainPort = await listen(mainServer);
const BASE = `http://127.0.0.1:${mainPort}`;
const CROSS = `http://127.0.0.1:${crossPort}`;

const browser = await chromium.launch({ executablePath: EDGE, headless: true });
const stats = { passed: 0, failed: 0, failures: [] };

async function test(name, fn) {
  try {
    await fn();
    stats.passed += 1;
    console.log(`  ok  ${name}`);
  } catch (error) {
    stats.failed += 1;
    stats.failures.push({ name, error });
    console.error(`FAIL  ${name}\n      ${String(error?.stack || error).split('\n').slice(0, 6).join('\n      ')}`);
  }
}

const gmMockScript = `
(() => {
  const PREFIX = '__test_gm_storage__:';
  const readStore = () => {
    try { return JSON.parse(localStorage.getItem(PREFIX + 'store') || '{}'); } catch { return {}; }
  };
  const writeStore = (store) => {
    try { localStorage.setItem(PREFIX + 'store', JSON.stringify(store)); } catch {}
  };
  window.__gmMenuCommands = [];
  window.GM_getValue = function (key, defaultValue) {
    const store = readStore();
    return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : defaultValue;
  };
  window.GM_setValue = function (key, value) {
    const store = readStore();
    store[key] = value;
    writeStore(store);
  };
  window.GM_registerMenuCommand = function (name, fn) {
    window.__gmMenuCommands.push({ name, fn });
    return window.__gmMenuCommands.length;
  };
  window.GM_unregisterMenuCommand = function () {};
})();
`;

async function openPage({ viewport = { width: 1440, height: 900 }, url = `${BASE}/page.html`, deviceScaleFactor = 1, initSettings = null, skipUserscript = false, script = 'full' } = {}) {
  const context = await browser.newContext({ viewport, acceptDownloads: true, deviceScaleFactor });
  await context.addInitScript({ content: gmMockScript });
  const page = await context.newPage();
  const logs = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') logs.push(`[${msg.type()}] ${msg.text()}`);
  });
  page.on('pageerror', (error) => logs.push(`[pageerror] ${error.message}`));
  if (initSettings) {
    await context.addInitScript((settings) => {
      try {
        const KEY = '__test_gm_storage__:store';
        const SEEDED = '__test_gm_seeded__';
        if (localStorage.getItem(SEEDED)) return; // seed the first document only, so reloads test persistence
        const store = JSON.parse(localStorage.getItem(KEY) || '{}');
        store['attachment-preview.settings.v1'] = settings;
        localStorage.setItem(KEY, JSON.stringify(store));
        localStorage.setItem(SEEDED, '1');
      } catch {
        // ignore
      }
    }, initSettings);
  }
  if (!skipUserscript) {
    if (script === 'require') {
      // Simulate script-manager @require order: vendor chunks run in the same sandbox before the entry script.
      const combined = [vendorPdfPath, vendorOfficePath, requireUserscriptPath]
        .map((file) => readFileSync(file, 'utf8'))
        .join('\n;\n');
      await page.addInitScript({ content: combined });
    } else if (script === 'require-main-only') {
      await page.addInitScript({ path: requireUserscriptPath });
    } else {
      await page.addInitScript({ path: userscriptPath });
    }
  }
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(450);
  return { context, page, logs, close: () => context.close() };
}

async function getState(page) {
  return page.evaluate(() => {
    const host = document.querySelector('[data-web-attachment-preview]');
    if (!host) return null;
    const sr = host.shadowRoot;
    const q = (sel) => sr.querySelector(sel);
    const root = q('.ap-root');
    const dialog = q('.ap-dialog');
    const rect = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom };
    };
    return {
      mode: root?.dataset.mode,
      state: root?.dataset.state,
      title: q('[data-ap-title]')?.textContent || '',
      saveName: q('[data-ap-save-name]')?.textContent || '',
      type: q('[data-ap-type]')?.textContent || '',
      size: q('[data-ap-size]')?.textContent || '',
      iconShort: q('[data-ap-icon]')?.textContent || '',
      iconClass: q('[data-ap-icon]')?.className || '',
      downloadDisabled: q('[data-ap-download]')?.disabled,
      downloadLabel: q('[data-ap-download-label]')?.textContent || '',
      downloadRect: rect(q('[data-ap-download]')),
      dialogRect: rect(dialog),
      modeLabel: q('[data-ap-mode-label]')?.textContent || '',
      errorTitle: q('[data-ap-error-title]')?.textContent || '',
      errorMessage: q('[data-ap-error-message]')?.textContent || '',
      errorActions: [...sr.querySelectorAll('[data-ap-error-actions] button')].map((b) => b.textContent.trim()).filter(Boolean),
      toast: q('[data-ap-toast]')?.classList.contains('ap-show') ? q('[data-ap-toast-text]')?.textContent : '',
      htmlOverflow: document.documentElement.style.overflow,
      hostCount: document.querySelectorAll('[data-web-attachment-preview]').length,
      hasCanvas: !!q('canvas'),
      hasDocx: !!q('.ap-docx, .ap-docx-rich'),
      hasSheet: !!q('.ap-sheet'),
      hasPptx: !!q('.ap-pptx'),
      hasText: !!q('.ap-text-pre'),
      hasImage: !!q('.ap-image'),
      hasUnsupported: !!q('.ap-unsupported')
    };
  });
}

async function shadowEval(page, body, arg = null) {
  return page.evaluate(({ source, argValue }) => {
    const sr = document.querySelector('[data-web-attachment-preview]')?.shadowRoot;
    if (!sr) return null;
    // Test-only helper; pages under test allow eval.
    const fn = new Function('sr', 'arg', source);
    return fn(sr, argValue);
  }, { source: body, argValue: arg });
}

async function openLink(page, selector, timeout = 25000) {
  await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) throw new Error(`Link not found: ${sel}`);
    el.scrollIntoView({ block: 'center' });
  }, selector);
  await page.click(selector);
  await page.waitForFunction(() => {
    const host = document.querySelector('[data-web-attachment-preview]');
    const state = host?.shadowRoot?.querySelector('.ap-root')?.dataset.state;
    return state === 'content' || state === 'error';
  }, null, { timeout });
  await page.waitForTimeout(180);
  return getState(page);
}

async function closeModal(page) {
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('[data-web-attachment-preview]'), null, { timeout: 4000 });
  await page.waitForTimeout(120);
}

async function clickDownloadAndRead(page) {
  const downloadPromise = page.waitForEvent('download', { timeout: 10000 });
  await shadowEval(page, "sr.querySelector('[data-ap-download]').click(); return true;");
  const download = await downloadPromise;
  const path = await download.path();
  return { suggested: download.suggestedFilename(), bytes: readFileSync(path) };
}

async function countCanvasPixels(page, mode, canvasIndex = 0) {
  return shadowEval(page, `
    const canvas = sr.querySelectorAll('canvas')[arg && arg.index ? arg.index : 0];
    if (!canvas || !canvas.width || !canvas.height) return { count: 0, total: 0, w: 0, h: 0 };
    const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    const modes = {
      dark: (r, g, b) => r < 110 && g < 120 && b < 130,
      cover: (r, g, b) => r < 70 && g < 90 && b < 150,
      nonwhite: (r, g, b) => r < 240 || g < 240 || b < 240
    };
    const pred = modes[arg.mode] || modes.dark;
    let count = 0;
    let total = 0;
    for (let i = 0; i < data.length; i += 4 * 53) {
      total += 1;
      if (pred(data[i], data[i + 1], data[i + 2])) count += 1;
    }
    return { count, total, w: canvas.width, h: canvas.height };
  `, { mode, index: canvasIndex });
}

async function waitCounter(page, expected) {
  await page.waitForFunction((value) => {
    const sr = document.querySelector('[data-web-attachment-preview]')?.shadowRoot;
    return sr?.querySelector('.ap-ppt-counter')?.textContent === value;
  }, expected, { timeout: 8000 });
  await page.waitForTimeout(260);
}

async function waitSlideText(page, text) {
  await page.waitForFunction((needle) => {
    const sr = document.querySelector('[data-web-attachment-preview]')?.shadowRoot;
    return (sr?.querySelector('.ap-pptxjs-mount')?.innerText || '').includes(needle);
  }, text, { timeout: 9000 });
  await page.waitForTimeout(180);
}

async function waitPdfInput(page, expected) {
  await page.waitForFunction((value) => {
    const sr = document.querySelector('[data-web-attachment-preview]')?.shadowRoot;
    return sr?.querySelector('.ap-page-input')?.value === value;
  }, expected, { timeout: 6000 });
}

async function scrollPdfToPage(page, pageIndex) {
  return shadowEval(page, `
    const sc = sr.querySelector('.ap-pdf-scroll');
    const pg = sr.querySelectorAll('.ap-pdf-page')[arg];
    const s = sc.getBoundingClientRect();
    const r = pg.getBoundingClientRect();
    sc.scrollTop = sc.scrollTop + (r.top - s.top) - 8;
    return sc.scrollTop;
  `, pageIndex);
}

async function pdfInfo(page) {
  return shadowEval(page, `
    const visualization = sr.querySelector('.ap-pdf');
    const pages = [...sr.querySelectorAll('.ap-pdf-page')];
    const sc = sr.querySelector('.ap-pdf-scroll');
    const input = sr.querySelector('.ap-page-input');
    return {
      mode: visualization?.dataset.pdfMode || '',
      activeSeg: sr.querySelector('.ap-mode-seg.ap-active')?.textContent || '',
      pageCount: pages.length,
      displays: pages.map((p) => getComputedStyle(p).display),
      current: pages.map((p) => p.classList.contains('ap-page-current')),
      rendered: pages.map((p) => p.classList.contains('ap-rendered')),
      input: input?.value || '',
      prevDisabled: sr.querySelector('.ap-pdf-toolbar button[title^="上一页"]').disabled,
      nextDisabled: sr.querySelector('.ap-pdf-toolbar button[title^="下一页"]').disabled,
      zoom: sr.querySelector('.ap-zoom-label')?.textContent || '',
      firstCanvasW: pages[0] ? parseFloat(pages[0].querySelector('canvas').style.width) : 0,
      scrollTop: Math.round(sc.scrollTop),
      scrollHeight: sc.scrollHeight,
      clientHeight: sc.clientHeight
    };
  `);
}

async function openSettings(page, { via = 'menu' } = {}) {
  if (via === 'menu') {
    await page.evaluate(() => {
      const list = window.__gmMenuCommands || [];
      const command = list.find((item) => String(item.name || '').includes('附件预览设置'));
      if (!command) throw new Error('settings menu command was not registered');
      command.fn();
    });
  }
  await page.waitForFunction(() => !!document.querySelector('[data-web-attachment-settings]'), null, { timeout: 5000 });
  await page.waitForTimeout(300);
}

async function closeSettings(page) {
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('[data-web-attachment-settings]'), null, { timeout: 4000 });
  await page.waitForTimeout(150);
}

async function settingsEval(page, body, arg = null) {
  return page.evaluate(({ source, argValue }) => {
    const sr = document.querySelector('[data-web-attachment-settings]')?.shadowRoot;
    if (!sr) return null;
    const fn = new Function('sr', 'arg', source);
    return fn(sr, argValue);
  }, { source: body, argValue: arg });
}

async function settingsClick(page, selector) {
  return settingsEval(page, `
    const el = sr.querySelector(arg);
    if (!el) throw new Error('Settings element not found: ' + arg);
    el.click();
    return true;
  `, selector);
}

async function settingsSetValue(page, selector, value, eventType = 'change') {
  return settingsEval(page, `
    const el = sr.querySelector(arg.selector);
    if (!el) throw new Error('Settings element not found: ' + arg.selector);
    el.focus();
    el.value = arg.value;
    el.dispatchEvent(new Event(arg.eventType, { bubbles: true }));
    return el.value;
  `, { selector, value, eventType });
}

async function getSettingsState(page) {
  return page.evaluate(() => {
    const host = document.querySelector('[data-web-attachment-settings]');
    if (!host) return null;
    const sr = host.shadowRoot;
    const q = (s) => sr.querySelector(s);
    const qa = (s) => [...sr.querySelectorAll(s)];
    const activeAttr = (sel, attr) => qa(sel).find((el) => el.getAttribute('aria-checked') === 'true')?.getAttribute(attr) || '';
    const dialog = q('.set-dialog');
    const r = dialog.getBoundingClientRect();
    const main = q('[data-set-main]');
    return {
      tab: q('.set-root')?.dataset.setTab || '',
      enabled: q('[data-set-enabled]')?.getAttribute('aria-checked') || '',
      domainMode: activeAttr('[data-set-domain-mode]', 'data-set-domain-mode'),
      hostStatus: q('[data-set-host-status]')?.textContent || '',
      hostStatusOff: q('[data-set-host-status]')?.classList.contains('is-off') ?? false,
      domainEditorHidden: q('[data-set-domain-editor]')?.hidden ?? false,
      domainAllNoteHidden: q('[data-set-domain-all-note]')?.hidden ?? false,
      domainLabel: q('[data-set-domain-label]')?.textContent || '',
      domainCount: q('[data-set-domain-count]')?.textContent || '',
      domainChips: qa('[data-set-domain-chips] [data-set-domain-chip]').map((el) => el.dataset.setDomainChip),
      domainPlaceholder: q('[data-set-domain-input]')?.placeholder || '',
      domainEmptyVisible: !!q('[data-set-domain-empty]'),
      quickWildcardHidden: q('[data-set-add-wildcard]')?.hidden ?? true,
      quickWildcardRule: q('[data-set-add-wildcard]')?.dataset.rule || '',
      quickWildcardLabel: q('[data-set-add-wildcard]')?.textContent.trim() || '',
      quickCurrentHidden: q('[data-set-add-current]')?.hidden ?? true,
      quickCurrentRule: q('[data-set-add-current]')?.dataset.rule || '',
      quickCurrentLabel: q('[data-set-add-current]')?.textContent.trim() || '',
      pausedVisible: !q('[data-set-paused]')?.hidden,
      enabledCount: q('[data-set-enabled-count]')?.textContent || '',
      totalCount: q('[data-set-total-count]')?.textContent || '',
      enabledIsZero: q('[data-set-enabled-count]')?.classList.contains('is-zero') ?? false,
      meterWidth: q('[data-set-format-meter]')?.style.width || '',
      groupStates: Object.fromEntries(qa('[data-set-format-group]').map((el) => [el.dataset.setFormatGroup, el.getAttribute('aria-checked')])),
      groupCounts: Object.fromEntries(qa('[data-set-group-count]').map((el) => [el.dataset.setGroupCount, el.textContent])),
      pressedFormats: qa('[data-set-format][aria-pressed="true"]').map((el) => el.dataset.setFormat),
      unpressedFormats: qa('[data-set-format][aria-pressed="false"]').map((el) => el.dataset.setFormat),
      defaultMode: activeAttr('[data-set-default-mode]', 'data-set-default-mode'),
      pdfMode: activeAttr('[data-set-pdf-mode]', 'data-set-pdf-mode'),
      closeBackdrop: q('[data-set-close-backdrop]')?.getAttribute('aria-checked') || '',
      maxSize: q('[data-set-max-size]')?.value || '',
      activePreset: q('[data-set-max-preset].is-active')?.dataset.setMaxPreset || '',
      summary: Object.fromEntries(qa('[data-set-summary]').map((el) => [el.dataset.setSummary, el.textContent])),
      saveText: q('[data-set-save-text]')?.textContent || '',
      backend: q('[data-set-backend]')?.textContent || '',
      navTabs: qa('[data-set-tab-btn]').map((el) => ({
        tab: el.dataset.setTabBtn,
        active: el.classList.contains('is-active'),
        selected: el.getAttribute('aria-selected')
      })),
      panelsVisible: qa('[data-set-panel]').filter((el) => !el.hidden).map((el) => el.dataset.setPanel),
      visibleFormatCards: qa('[data-set-format-card]').filter((el) => el.getClientRects().length > 0).length,
      visibleFormatChips: qa('[data-set-format]').filter((el) => el.getClientRects().length > 0).length,
      jsonValue: q('[data-set-json]')?.value || '',
      importError: q('[data-set-import-error]')?.hidden ? '' : q('[data-set-import-error]')?.textContent.trim() || '',
      toast: q('[data-set-toast]')?.classList.contains('is-show') ? q('[data-set-toast]')?.textContent.trim() : '',
      resetArmed: q('[data-set-reset]')?.classList.contains('is-armed') ?? false,
      resetLabel: q('[data-set-reset]')?.textContent.trim() || '',
      dialogRect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      style: {
        radius: getComputedStyle(dialog).borderRadius,
        bg: getComputedStyle(dialog).backgroundColor,
        adopted: sr.adoptedStyleSheets?.length || 0
      },
      overflow: document.documentElement.style.overflow,
      mainOverflowX: main ? main.scrollWidth - main.clientWidth : 0,
      dialogOverflowX: dialog.scrollWidth - dialog.clientWidth
    };
  });
}

async function readStoredSettings(page) {
  return page.evaluate(() => {
    try {
      const store = JSON.parse(localStorage.getItem('__test_gm_storage__:store') || '{}');
      return store['attachment-preview.settings.v1'] || null;
    } catch {
      return null;
    }
  });
}

async function injectNativeAnchor(page, { id = 'native-probe', href = '/about.html', text = '测试附件.pdf' } = {}) {
  await page.evaluate(({ id, href, text }) => {
    const anchor = document.createElement('a');
    anchor.id = id;
    anchor.href = href;
    anchor.textContent = text;
    anchor.style.cssText = 'display:block;margin:16px;font-size:16px';
    document.body.appendChild(anchor);
  }, { id, href, text });
}

// ---------------------------------------------------------------------------
console.log('\n[1] Userscript packaging');

await test('metadata is valid for Tampermonkey / ScriptCat and bundle is self-contained', async () => {
  const code = readFileSync(userscriptPath, 'utf8');
  assert.ok(code.startsWith('// ==UserScript=='), 'metadata header missing');
  for (const line of [
    '// @name         网页附件弹窗预览',
    '// @version      1.0.2',
    '// @match        *://*/*',
    '// @run-at       document-idle',
    '// @grant        GM_xmlhttpRequest',
    '// @grant        GM_getValue',
    '// @grant        GM_setValue',
    '// @grant        GM_registerMenuCommand',
    '// @connect      *',
    '// ==/UserScript=='
  ]) {
    assert.ok(code.includes(line), `missing metadata line: ${line}`);
  }
  assert.ok(!/^\/\/ @require/m.test(code), 'userscript should not depend on @require CDNs');
  assert.ok(!code.includes('cdn.jsdelivr.net'), 'no runtime CDN dependency expected');
  const bytes = Buffer.byteLength(code);
  assert.ok(bytes > 1_500_000 && bytes < 7_000_000, `unexpected bundle size ${bytes}`);
});

await test('@require lightweight build fits the Greasy Fork size limit and pins remote vendor chunks with SRI', async () => {
  const code = readFileSync(requireUserscriptPath, 'utf8');
  assert.ok(code.startsWith('// ==UserScript=='), 'lightweight metadata header missing');
  const vendorBase = `https://cdn.jsdelivr.net/gh/MisRivers/WebAttachmentPreview@v1.0.2/dist/vendor`;
  const pdfVendorBuffer = readFileSync(vendorPdfPath);
  const officeVendorBuffer = readFileSync(vendorOfficePath);
  const pdfSha256 = createHash('sha256').update(pdfVendorBuffer).digest('hex');
  const officeSha256 = createHash('sha256').update(officeVendorBuffer).digest('hex');
  const pdfRequire = `${vendorBase}/attachment-preview-pdf.js#sha256=${pdfSha256}`;
  const officeRequire = `${vendorBase}/attachment-preview-office.js#sha256=${officeSha256}`;
  for (const line of [
    '// @name         网页附件弹窗预览（轻量版）',
    '// @version      1.0.2',
    '// @match        *://*/*',
    '// @run-at       document-idle',
    '// @require      ' + pdfRequire,
    '// @require      ' + officeRequire,
    '// @downloadURL  https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.require.user.js',
    '// @updateURL    https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.require.user.js',
    '// @grant        GM_xmlhttpRequest',
    '// @grant        GM_getValue',
    '// @grant        GM_setValue',
    '// @grant        GM_registerMenuCommand',
    '// @connect      *',
    '// ==/UserScript=='
  ]) {
    assert.ok(code.includes(line), `missing lightweight metadata line: ${line}`);
  }
  // Greasy Fork rejects @require URLs outside its allowlist unless they carry an SRI hash
  // (/#(md5|sha1|sha256|sha384|sha512)[=-]/ in ScriptVersionJs#disallowed_requires_used).
  const requireUrls = code.split('\n')
    .map((line) => /^\/\/ @require\s+(.+?)\s*$/.exec(line)?.[1])
    .filter(Boolean);
  assert.deepEqual(requireUrls, [pdfRequire, officeRequire], 'unexpected @require list');
  for (const url of requireUrls) {
    assert.ok(/^https?:\/\/[^#]+#(md5|sha1|sha256|sha384|sha512)[=-][0-9a-f]+$/i.test(url), `Greasy Fork SRI suffix missing or malformed: ${url}`);
    assert.match(url, /#sha256=[0-9a-f]{64}$/, `expected sha256 hex digest: ${url}`);
    assert.doesNotThrow(() => new URL(url), `malformed @require URL: ${url}`);
    assert.ok(!/[\s^"'<>]/.test(url), `@require URL contains invalid URI characters: ${url}`);
  }
  assert.ok(!/^\/\/ @resource/m.test(code), 'no @resource expected');
  const chars = code.length;
  const bytes = Buffer.byteLength(code);
  assert.ok(chars < 2_097_152, `lightweight script chars ${chars} exceed Greasy Fork limit 2097152`);
  assert.ok(bytes < 2_097_152, `lightweight script bytes ${bytes} exceed Greasy Fork limit`);
  assert.ok(bytes > 200_000, `unexpectedly tiny lightweight script ${bytes}`);

  const pdfVendor = pdfVendorBuffer.toString('utf8');
  const officeVendor = officeVendorBuffer.toString('utf8');
  assert.ok(!pdfVendor.startsWith('// ==UserScript=='), 'vendor chunk must not contain userscript metadata');
  assert.ok(!officeVendor.startsWith('// ==UserScript=='), 'vendor chunk must not contain userscript metadata');
  assert.ok(Buffer.byteLength(pdfVendor) > 2_000_000, 'pdf vendor chunk unexpectedly small');
  assert.ok(Buffer.byteLength(officeVendor) > 1_500_000, 'office vendor chunk unexpectedly small');
  assert.ok(pdfVendor.includes('pdfjsWorker') || pdfVendor.includes('WorkerMessageHandler'), 'pdf vendor chunk missing pdf.js');
  assert.ok(officeVendor.includes('PptxViewer') || officeVendor.includes('pptx'), 'office vendor chunk missing PPTX renderer');
});

// ---------------------------------------------------------------------------
console.log('\n[2] PDF modal, two sizes, controls, download');

await test('PDF preview layout, navigation, zoom, fullscreen, download and close', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  const pdfBytes = fixture('sample.pdf');

  await page.click('#pdf-title-noext');
  await page.waitForFunction(() => document.querySelector('[data-web-attachment-preview]')?.shadowRoot?.querySelector('.ap-root')?.dataset.state === 'content', null, { timeout: 15000 });
  await page.waitForTimeout(650);

  let st = await getState(page);
  assert.equal(st.state, 'content');
  assert.equal(st.title, '2025年度工作总结.pdf', 'name must come from page label, not URL hash');
  assert.equal(st.saveName, '2025年度工作总结.pdf');
  assert.equal(st.type, 'PDF 文档');
  assert.equal(st.iconShort, 'PDF');
  assert.equal(st.mode, 'fixed');
  assert.equal(st.modeLabel, '全屏');
  assert.equal(st.downloadDisabled, false);
  assert.equal(st.htmlOverflow, 'hidden', 'page scroll should be locked while modal is open');
  // Centred fixed 1040x720 dialog in a 1440x900 viewport
  assert.deepEqual(
    { x: st.dialogRect.x, y: st.dialogRect.y, w: st.dialogRect.w, h: st.dialogRect.h },
    { x: 200, y: 90, w: 1040, h: 720 }
  );
  // Download button anchored bottom-right inside the dialog
  assert.ok(st.downloadRect.right <= st.dialogRect.right && st.dialogRect.right - st.downloadRect.right <= 30, 'download button should sit at right edge');
  assert.ok(st.downloadRect.bottom <= st.dialogRect.bottom && st.dialogRect.bottom - st.downloadRect.bottom <= 22, 'download button should sit at bottom edge');
  assert.ok(st.downloadRect.x > st.dialogRect.x + st.dialogRect.w / 2, 'download button should be on the right half');

  const initial = await pdfInfo(page);
  const initialZoom = await shadowEval(page, "return sr.querySelector('.ap-zoom-label').textContent;");
  const initialCanvasWidth = initial.firstCanvasW;
  assert.equal(initial.input, '1');
  assert.equal(initial.mode, 'continuous', 'PDF must default to continuous multi-page display');
  assert.equal(initial.activeSeg, '连续');
  assert.equal(initial.pageCount, 2);
  assert.deepEqual(initial.displays, ['block', 'block'], 'all pages should be visible in continuous mode');
  assert.equal(initial.rendered[0], true, 'page 1 should be rendered lazily when visible');
  assert.ok(initialCanvasWidth > 800, `fit-width page should be wide, got ${initialCanvasWidth}`);
  assert.ok(initial.scrollHeight > initial.clientHeight * 1.6, 'continuous pages should stack vertically and scroll');
  const totalText = await shadowEval(page, "return sr.querySelector('.ap-page-total').textContent;");
  assert.ok(totalText.includes('2'));
  const coverPixels = await countCanvasPixels(page, 'cover', 0);
  assert.ok(coverPixels.count > 500, `PDF page 1 should be painted, got ${coverPixels.count}`);

  // Focus trap: tabbing repeatedly keeps focus inside the dialog.
  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press('Tab');
    const inside = await page.evaluate(() => {
      const sr = document.querySelector('[data-web-attachment-preview]').shadowRoot;
      const dialog = sr.querySelector('.ap-dialog');
      return !!sr.activeElement && dialog.contains(sr.activeElement) && sr.activeElement !== sr.host;
    });
    assert.ok(inside, `focus escaped the dialog on tab ${i + 1}`);
  }
  await shadowEval(page, "sr.querySelector('.ap-dialog').focus(); return true;");

  // Scroll continuously to page 2: the current page tracker should follow.
  await scrollPdfToPage(page, 1);
  await waitPdfInput(page, '2');
  await page.waitForTimeout(750);
  const page2Info = await shadowEval(page, `
    const pages = [...sr.querySelectorAll('.ap-pdf-page')];
    const sc = sr.querySelector('.ap-pdf-scroll');
    const r = pages[1].getBoundingClientRect();
    const s = sc.getBoundingClientRect();
    return {
      input: sr.querySelector('.ap-page-input').value,
      prevDisabled: sr.querySelector('.ap-pdf-toolbar button[title^="上一页"]').disabled,
      nextDisabled: sr.querySelector('.ap-pdf-toolbar button[title^="下一页"]').disabled,
      rendered: pages.map((p) => p.classList.contains('ap-rendered')),
      offsetTop: Math.round(r.top - s.top)
    };
  `);
  assert.equal(page2Info.input, '2');
  assert.equal(page2Info.prevDisabled, false);
  assert.equal(page2Info.nextDisabled, true);
  assert.equal(page2Info.rendered[1], true, 'page 2 should render after scrolling into view');
  assert.ok(page2Info.offsetTop >= -30 && page2Info.offsetTop <= 80, `page 2 should be near viewport top, got ${page2Info.offsetTop}`);
  const page2Pixels = await countCanvasPixels(page, 'nonwhite', 1);
  assert.ok(page2Pixels.count > 150, `page 2 should be painted, got ${page2Pixels.count}`);

  // Arrow keys jump between pages in continuous mode.
  await shadowEval(page, "sr.querySelector('.ap-dialog').focus(); return true;");
  await page.keyboard.press('ArrowLeft');
  await waitPdfInput(page, '1');
  await page.waitForTimeout(450);
  const backOnFirst = await pdfInfo(page);
  assert.equal(backOnFirst.input, '1');
  assert.equal(backOnFirst.rendered[0], true);
  await page.keyboard.press('Home');
  await waitPdfInput(page, '1');

  // Zoom controls
  await shadowEval(page, "sr.querySelector('.ap-pdf-toolbar button[title^=\"放大\"]').click(); return true;");
  await page.waitForTimeout(700);
  const zoomed = await shadowEval(page, `
    const canvas = sr.querySelector('.ap-pdf-canvas');
    return { zoom: sr.querySelector('.ap-zoom-label').textContent, w: parseFloat(canvas.style.width) };
  `);
  assert.notEqual(zoomed.zoom, initialZoom, 'zoom label should change');
  assert.ok(zoomed.w > initialCanvasWidth + 30, 'zoomed canvas should grow');
  await shadowEval(page, "sr.querySelector('.ap-zoom-label').click(); return true;");
  await page.waitForTimeout(700);
  const fitted = await shadowEval(page, "return parseFloat(sr.querySelector('.ap-pdf-canvas').style.width);");
  assert.ok(Math.abs(fitted - initialCanvasWidth) < 2, 'clicking the zoom percentage should reset to fit width');

  // Fullscreen mode
  await shadowEval(page, "sr.querySelector('[data-ap-mode-btn]').click(); return true;");
  await page.waitForTimeout(750);
  st = await getState(page);
  assert.equal(st.mode, 'fullscreen');
  assert.equal(st.modeLabel, '退出全屏');
  assert.deepEqual(
    { x: st.dialogRect.x, y: st.dialogRect.y, w: st.dialogRect.w, h: st.dialogRect.h },
    { x: 0, y: 0, w: 1440, h: 900 }
  );
  assert.ok(st.downloadRect.right <= 1440 && 1440 - st.downloadRect.right <= 30);
  assert.ok(900 - st.downloadRect.bottom <= 22);
  const fullPdf = await shadowEval(page, "const c = sr.querySelector('.ap-pdf-canvas'); return { w: parseFloat(c.style.width), zoom: sr.querySelector('.ap-zoom-label').textContent };");
  assert.ok(fullPdf.w > initialCanvasWidth * 1.25, 'PDF should re-fit to the wider fullscreen viewport');

  // F toggles back to the fixed window
  await page.keyboard.press('f');
  await page.waitForTimeout(750);
  st = await getState(page);
  assert.equal(st.mode, 'fixed');
  assert.equal(st.modeLabel, '全屏');
  assert.deepEqual(
    { x: st.dialogRect.x, y: st.dialogRect.y, w: st.dialogRect.w, h: st.dialogRect.h },
    { x: 200, y: 90, w: 1040, h: 720 }
  );

  // Download uses the page-derived filename and the original bytes
  const dl = await clickDownloadAndRead(page);
  assert.equal(dl.suggested, '2025年度工作总结.pdf');
  assert.ok(dl.bytes.equals(pdfBytes), 'downloaded bytes should equal the fixture PDF');
  await page.waitForTimeout(150);
  st = await getState(page);
  assert.equal(st.hostCount, 1, 'download must not open another preview');
  assert.equal(st.state, 'content');
  assert.ok(st.toast.includes('已开始下载：2025年度工作总结.pdf'), `toast should confirm download, got "${st.toast}"`);
  assert.ok(st.htmlOverflow === 'hidden');

  // Escape closes and restores focus + scroll lock
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('[data-web-attachment-preview]'), null, { timeout: 3000 });
  await page.waitForTimeout(150);
  const afterClose = await page.evaluate(() => ({
    activeId: document.activeElement?.id || '',
    htmlOverflow: document.documentElement.style.overflow,
    bodyPadding: document.body.style.paddingRight
  }));
  assert.equal(afterClose.activeId, 'pdf-title-noext', 'focus should return to the trigger link');
  assert.equal(afterClose.htmlOverflow, '');
  assert.equal(afterClose.bodyPadding, '');

  // Backdrop click closes in fixed mode
  await openLink(page, '#pdf-title-noext');
  await page.mouse.click(60, 450);
  await page.waitForFunction(() => !document.querySelector('[data-web-attachment-preview]'), null, { timeout: 3000 });
  assert.equal(await ctx.page.evaluate(() => !!document.querySelector('[data-web-attachment-preview]')), false);

  await ctx.close();
});

await test('PDF can be switched manually between continuous and single-page modes', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  await page.click('#pdf-title-noext');
  await page.waitForFunction(() => document.querySelector('[data-web-attachment-preview]')?.shadowRoot?.querySelector('.ap-root')?.dataset.state === 'content', null, { timeout: 15000 });
  await page.waitForTimeout(800);
  assert.equal((await pdfInfo(page)).mode, 'continuous', 'default must be continuous');

  // Move to page 2 in continuous mode, then switch to single-page mode.
  await scrollPdfToPage(page, 1);
  await waitPdfInput(page, '2');
  await page.waitForTimeout(600);
  await shadowEval(page, "sr.querySelector('.ap-mode-seg[title=\"单页显示\"]').click(); return true;");
  await page.waitForTimeout(650);
  let info = await pdfInfo(page);
  assert.equal(info.mode, 'single');
  assert.equal(info.activeSeg, '单页');
  assert.deepEqual(info.displays, ['none', 'block'], 'single mode must show only the current page');
  assert.deepEqual(info.current, [false, true]);
  assert.equal(info.input, '2');
  assert.equal(info.rendered[1], true);
  assert.ok(info.scrollTop <= 2, 'single mode should reset page scroll to top');
  const singlePixels = await countCanvasPixels(page, 'nonwhite', 1);
  assert.ok(singlePixels.count > 150, 'current single page should stay painted');

  // Prev button flips to page 1 and hides page 2.
  await shadowEval(page, "sr.querySelector('.ap-pdf-toolbar button[title^=\"上一页\"]').click(); return true;");
  await waitPdfInput(page, '1');
  await page.waitForTimeout(650);
  info = await pdfInfo(page);
  assert.equal(info.mode, 'single');
  assert.equal(info.input, '1');
  assert.deepEqual(info.displays, ['block', 'none']);
  assert.deepEqual(info.current, [true, false]);
  assert.equal(info.prevDisabled, true);
  assert.equal(info.nextDisabled, false);
  assert.equal(info.rendered[0], true);
  const cover = await countCanvasPixels(page, 'cover', 0);
  assert.ok(cover.count > 500, 'page 1 should be rendered in single mode');

  // ArrowRight returns to page 2 in single mode.
  await shadowEval(page, "sr.querySelector('.ap-dialog').focus(); return true;");
  await page.keyboard.press('ArrowRight');
  await waitPdfInput(page, '2');
  await page.waitForTimeout(600);
  info = await pdfInfo(page);
  assert.deepEqual(info.displays, ['none', 'block']);
  assert.equal(info.nextDisabled, true);
  assert.equal(info.rendered[1], true);

  // Switching back to continuous restores every page and anchors at the current page.
  await shadowEval(page, "sr.querySelector('.ap-mode-seg[title=\"连续多页显示\"]').click(); return true;");
  await page.waitForTimeout(750);
  info = await pdfInfo(page);
  assert.equal(info.mode, 'continuous');
  assert.equal(info.activeSeg, '连续');
  assert.deepEqual(info.displays, ['block', 'block']);
  assert.equal(info.input, '2');
  assert.ok(info.scrollTop > 100, `continuous mode should anchor on page 2, scrollTop=${info.scrollTop}`);
  assert.equal(info.rendered[1], true);
  await closeModal(page);
  await ctx.close();
});

// ---------------------------------------------------------------------------
console.log('\n[3] Page-derived download names across URL/download-attribute mismatches');

await test('download keeps the page attachment name, not URL or download-attribute names', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  const cases = [
    { selector: '#pptx-attr-mismatch', name: '产品发布方案.pptx', file: 'sample.pptx' },
    { selector: '#plain-context', name: '年度预算说明.docx', file: 'sample.docx' },
    { selector: '#xlsx-row-download', name: '2026年度预算明细.xlsx', file: 'sample.xlsx' }
  ];
  for (const item of cases) {
    const st = await openLink(page, item.selector);
    assert.equal(st.state, 'content');
    assert.equal(st.title, item.name);
    assert.equal(st.saveName, item.name);
    await page.waitForTimeout(item.selector === '#pptx-attr-mismatch' ? 650 : 250);
    const dl = await clickDownloadAndRead(page);
    assert.equal(dl.suggested, item.name, `download filename for ${item.selector}`);
    assert.ok(dl.bytes.equals(fixture(item.file)), `downloaded bytes for ${item.selector}`);
    const st2 = await getState(page);
    assert.equal(st2.hostCount, 1);
    assert.equal(st2.state, 'content');
    await closeModal(page);
  }
  await ctx.close();
});

// ---------------------------------------------------------------------------
console.log('\n[4] Detection and naming matrix');

await test('all attachment link styles resolve to expected page names and states', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  const cases = [
    ['#docx-endpoint', '项目计划书.docx', { icon: 'DOC', type: 'Word 文档' }],
    ['#xlsx-text-wrapped', '季度财务报表.xlsx', { icon: 'XLS', type: 'Excel 工作簿' }],
    ['#pptx-attr-mismatch', '产品发布方案.pptx', { icon: 'PPT' }],
    ['#pptx-sample', '2026 年度产品规划.pptx', { icon: 'PPT' }],
    ['#pptx-template', '季度经营分析报告.pptx', { icon: 'PPT' }],
    ['#xls-legacy', '历史数据表（2024）.xls', { icon: 'XLS' }],
    ['#csv-link', '客户名单.csv', { icon: 'CSV' }],
    ['#txt-link', '会议纪要.txt', { icon: 'TXT' }],
    ['#json-link', '接口样例数据.json', { icon: 'JSON' }],
    ['#doc-legacy', '旧版 Word 示例文档.doc', { icon: 'DOC', type: 'Word 文档（97-2003）' }],
    ['#wps-legacy', '春季露营活动指南.wps', { icon: 'WPS', type: 'WPS 文字文档' }],
    ['#et-legacy', 'WPS表格示例.et', { icon: 'ET', type: 'WPS 表格' }],
    ['#et-modern', 'WPS表格（新版）.et', { icon: 'XLS', type: 'Excel 工作簿' }],
    ['#dps-legacy', 'WPS演示示例.dps', { icon: 'DPS', type: 'WPS 演示文稿' }],
    ['#dps-modern', 'WPS演示（新版）.dps', { icon: 'PPT', type: 'PowerPoint 演示文稿' }],
    ['#ppt-legacy', '旧版演示文稿.ppt', { icon: 'PPT', type: 'PowerPoint 演示文稿（97-2003）' }],
    ['#ppt-legacy-simple', '简单旧版演示文稿.ppt', { icon: 'PPT' }],
    ['#rtf-sample', 'RTF 富文本示例.rtf', { icon: 'RTF', type: 'RTF 富文本' }],
    ['#pptx-embedded-xlsx', '含嵌入表格的演示文稿.pptx', { icon: 'PPT', type: 'PowerPoint 演示文稿' }],
    ['#image-explicit', '现场照片.png', { icon: 'PNG' }],
    ['#cross-origin', '跨域访问测试.pdf', { icon: 'PDF' }],
    ['#title-filename', '员工手册.pdf', { icon: 'PDF' }],
    ['#aria-filename', '区域销售明细.xlsx', { icon: 'XLS' }],
    ['#dynamic-link', '新产品路线图.pptx', { icon: 'PPT' }],
    ['#pdf-row-download', '客户成功手册.pdf', { icon: 'PDF' }],
    ['#pptx-row-download', '产品演示脚本.pptx', { icon: 'PPT' }]
  ];
  for (const [selector, title, opts] of cases) {
    const st = await openLink(page, selector);
    assert.equal(st.state, 'content', `${selector} should render, got ${st.state}: ${st.errorMessage}`);
    assert.equal(st.title, title, `title for ${selector}`);
    assert.equal(st.saveName, title, `save name for ${selector}`);
    assert.equal(st.iconShort, opts.icon, `icon for ${selector}`);
    if (opts.type) assert.equal(st.type, opts.type);
    if (selector === '#cross-origin') {
      const gm = await page.evaluate(() => ({ calls: window.__gmCalls || 0, headers: window.__gmHeaders || {}, options: window.__gmRequestOptions || {} }));
      assert.ok(gm.calls >= 1, 'cross-origin fetch should use GM_xmlhttpRequest');
      assert.ok(String(gm.headers.Referer || '').includes('/page.html'), 'GM request should carry the page Referer');
      assert.equal(gm.options.anonymous, false);
      assert.equal(gm.options.withCredentials, true);
    }
    await closeModal(page);
  }
  await ctx.close();
});

await test('legacy Word / WPS Writer / RTF render structured content', async () => {
  const ctx = await openPage();
  const { page } = ctx;

  const doc = await openLink(page, '#doc-legacy');
  assert.equal(doc.state, 'content');
  let info = await shadowEval(page, `
    const article = sr.querySelector('.ap-legacy-doc');
    return article ? { text: article.innerText, paragraphs: article.querySelectorAll('p').length } : null;
  `);
  assert.ok(info, 'legacy DOC renderer should mount');
  assert.ok(info.text.includes('Demonstration of DOCX support in calibre'));
  assert.ok(info.text.includes('Inline formatting'));
  assert.ok(info.paragraphs > 40, `expected many paragraphs, got ${info.paragraphs}`);
  await closeModal(page);

  // Real government .doc: 28pt exact line spacing must not be treated as a 4x multiplier,
  // and FFN font names must resolve to the real Chinese fonts.
  const govDoc = await openLink(page, '#doc-gov-guide');
  assert.equal(govDoc.state, 'content');
  assert.equal(govDoc.type, 'Word 文档（97-2003）');
  const govDocInfo = await shadowEval(page, `
    const article = sr.querySelector('.ap-legacy-doc');
    const p = article.querySelector('p');
    const spans = [...article.querySelectorAll('span[style]')];
    const titleSpan = spans.find((s) => s.textContent.includes('2026年度在深广东省重点实验室立项资助'));
    const cs = getComputedStyle(p);
    return {
      text: article.innerText,
      firstLineHeight: parseFloat(cs.lineHeight),
      fontFamily: cs.fontFamily,
      titleFamily: titleSpan?.style.fontFamily || '',
      contentParas: [...article.querySelectorAll('p')].filter((el) => el.textContent.includes('申请内容')).length
    };
  `);
  assert.ok(govDocInfo.text.includes('附件1'));
  assert.ok(govDocInfo.text.includes('2026年度在深广东省重点实验室立项资助'));
  assert.ok(govDocInfo.text.includes('项目申请指南'));
  assert.ok(govDocInfo.firstLineHeight > 30 && govDocInfo.firstLineHeight < 45, `28pt line spacing should be ~37px, got ${govDocInfo.firstLineHeight}`);
  assert.ok(!/耀|糺|\\u0016/.test(govDocInfo.titleFamily), `font name should be real Chinese font, got ${govDocInfo.titleFamily}`);
  assert.ok(govDocInfo.titleFamily.includes('方正小标宋简体'), `expected parsed title font, got ${govDocInfo.titleFamily}`);
  assert.equal(govDocInfo.contentParas, 1);
  await closeModal(page);

  // Real WPS Writer file with a table: parsed cells must become a real bordered table,
  // and 24pt exact spacing must stay compact.
  const govWps = await openLink(page, '#wps-gov-review');
  assert.equal(govWps.state, 'content');
  assert.equal(govWps.title, '2026年度在深广东省重点实验室立项资助项目形式审查要点.wps');
  const govWpsInfo = await shadowEval(page, `
    const article = sr.querySelector('.ap-legacy-doc');
    const table = article.querySelector('.ap-legacy-doc-table');
    const td = table?.querySelector('td');
    return {
      text: article.innerText,
      rows: table ? table.querySelectorAll('tr').length : 0,
      cols: table ? table.querySelectorAll('tr:first-child td').length : 0,
      hasBorders: !!td && getComputedStyle(td).borderTopStyle === 'solid',
      lineHeight: td ? parseFloat(getComputedStyle(td).lineHeight) : 0,
      tableText: table?.innerText || ''
    };
  `);
  assert.ok(govWpsInfo.text.includes('项目形式审查要点'));
  assert.equal(govWpsInfo.rows, 7, `expected 7 table rows, got ${govWpsInfo.rows}`);
  assert.equal(govWpsInfo.cols, 2, `expected 2 table columns, got ${govWpsInfo.cols}`);
  assert.equal(govWpsInfo.hasBorders, true, 'WPS table cells should have visible borders');
  assert.ok(govWpsInfo.lineHeight >= 16 && govWpsInfo.lineHeight <= 44, `table line height should stay normal, got ${govWpsInfo.lineHeight}`);
  assert.ok(govWpsInfo.tableText.includes('序号') && govWpsInfo.tableText.includes('审查要点'));
  assert.ok(govWpsInfo.tableText.includes('申请单位是否是在深圳市'));
  assert.ok(govWpsInfo.tableText.includes('申请项目所需的附件材料齐全'));
  await closeModal(page);

  const wps = await openLink(page, '#wps-legacy');
  assert.equal(wps.state, 'content');
  info = await shadowEval(page, `
    const article = sr.querySelector('.ap-legacy-doc');
    return article ? {
      text: article.innerText,
      h1: article.querySelector('h1')?.textContent || '',
      h2: [...article.querySelectorAll('h2')].map((el) => el.textContent).join(' | '),
      boldCount: article.querySelectorAll('span[style*="font-weight: 700"]').length
    } : null;
  `);
  assert.ok(info, 'legacy WPS renderer should mount');
  assert.ok(info.h1.includes('春季露营活动指南'));
  assert.ok(info.h2.includes('活动筹备清单'));
  assert.ok(info.text.includes('基础住宿类：自动充气帐篷、防潮垫、羽绒睡袋'));
  assert.ok(info.boldCount > 0, 'character formatting should be preserved');
  await closeModal(page);

  const rtf = await openLink(page, '#rtf-sample');
  assert.equal(rtf.state, 'content');
  info = await shadowEval(page, `
    const article = sr.querySelector('.ap-rtf-doc');
    const spans = [...article.querySelectorAll('.ap-rtf-line span')];
    const find = (text) => spans.find((s) => s.textContent.includes(text));
    const styleOf = (el) => el ? { color: getComputedStyle(el).color, weight: getComputedStyle(el).fontWeight, bg: getComputedStyle(el).backgroundColor, style: getComputedStyle(el).fontStyle } : null;
    return {
      text: article.innerText,
      title: styleOf(find('2026 年度产品规划与工作总结')),
      subtitle: styleOf(find('产品与战略发展部')),
      percent: styleOf(find('31%')),
      highlight: styleOf(find('完成新一代工作台重构')),
      italic: styleOf(find('以上内容为 RTF 附件预览样例'))
    };
  `);
  assert.ok(info.text.includes('GBK 编码测试：中文测试'), 'GBK hex escapes should decode');
  assert.ok((info.text.match(/中文测试/g) || []).length >= 2, 'Unicode escapes should also decode');
  assert.equal(info.title.color, 'rgb(15, 23, 42)', 'colour table index 3 should resolve to dark text');
  assert.equal(info.title.weight, '700');
  assert.equal(info.subtitle.color, 'rgb(37, 99, 235)', 'colour table index 1 should resolve to blue');
  assert.equal(info.percent.color, 'rgb(220, 38, 38)', 'colour table index 2 should resolve to red');
  assert.equal(info.percent.weight, '700');
  assert.equal(info.highlight.bg, 'rgb(254, 243, 199)', 'highlight colour index 4 should resolve to yellow');
  assert.equal(info.italic.style, 'italic');
  await closeModal(page);
  await ctx.close();
});

await test('WPS Spreadsheet/Presentation, legacy PPT and PPTX-with-embedded-xlsx render correctly', async () => {
  const ctx = await openPage();
  const { page } = ctx;

  // .et (BIFF/OLE) and .et (OOXML zip) both render as spreadsheets.
  let st = await openLink(page, '#et-legacy');
  assert.equal(st.hasSheet, true);
  let text = await shadowEval(page, "return sr.querySelector('.ap-sheet-table')?.innerText || '';");
  assert.ok(text.includes('旧版 Excel（.xls）预览测试'));
  await closeModal(page);
  st = await openLink(page, '#et-modern');
  assert.equal(st.hasSheet, true);
  text = await shadowEval(page, "return sr.querySelector('.ap-sheet-table')?.innerText || '';");
  assert.ok(text.includes('部门预算与执行情况汇总'));
  await closeModal(page);

  // .dps (legacy binary, parsed by ppt-codec) shows a structured slide deck.
  st = await openLink(page, '#dps-legacy');
  assert.equal(st.state, 'content');
  assert.equal(st.hasPptx, true);
  await page.waitForTimeout(650);
  let deck = await shadowEval(page, `
    const slide = sr.querySelector('.ap-ppt-canvas > .ap-slide');
    return { thumbs: sr.querySelectorAll('.ap-thumb').length, counter: sr.querySelector('.ap-ppt-counter')?.textContent || '', text: slide?.innerText || '', shapes: sr.querySelectorAll('.ap-ppt-canvas .ap-legacy-shape').length };
  `);
  assert.equal(deck.thumbs, 2);
  assert.equal(deck.counter, '1 / 2');
  assert.ok(deck.shapes >= 2, 'structured legacy slides should render text shapes');
  assert.ok(deck.text.includes('简单演示文稿') && deck.text.includes('副标题测试'));
  await page.keyboard.press('ArrowRight');
  await waitCounter(page, '2 / 2');
  deck = await shadowEval(page, "return { text: sr.querySelector('.ap-ppt-canvas > .ap-slide')?.innerText || '', counter: sr.querySelector('.ap-ppt-counter')?.textContent || '' };");
  assert.ok(deck.text.includes('要点列表') && deck.text.includes('第一点内容'));
  await closeModal(page);

  // .dps saved as OOXML zip is routed to the PPTX renderer while keeping its extension.
  st = await openLink(page, '#dps-modern');
  assert.equal(st.state, 'content');
  assert.equal(st.hasPptx, true);
  assert.equal(st.title, 'WPS演示（新版）.dps');
  await page.waitForTimeout(650);
  deck = await shadowEval(page, "return { thumbs: sr.querySelectorAll('.ap-thumb').length, text: sr.querySelector('.ap-pptxjs-mount')?.innerText || '' };");
  assert.equal(deck.thumbs, 4);
  assert.ok(deck.text.includes('2026 年度产品规划'));
  await closeModal(page);

  // Rich real-world .ppt falls back to the tolerant outline renderer.
  st = await openLink(page, '#ppt-legacy');
  assert.equal(st.state, 'content');
  const outline = await shadowEval(page, `
    const root = sr.querySelector('.ap-legacy-outline');
    return root ? { text: root.innerText, notice: sr.querySelector('.ap-viewer-notice')?.textContent || '', h2: root.querySelectorAll('h2').length, listItems: root.querySelectorAll('li').length } : null;
  `);
  assert.ok(outline, 'legacy PPT outline fallback should mount');
  assert.ok(outline.notice.includes('文字大纲'));
  assert.ok(outline.text.includes('一、年度核心成果'));
  assert.ok(outline.text.includes('完成新一代工作台重构'));
  assert.ok(outline.text.includes('重点指标 · 全面达成'));
  assert.ok(outline.text.includes('二、季度重点任务与里程碑'));
  assert.ok(outline.listItems >= 4);
  await closeModal(page);

  // Simple real .ppt is parsed into slides by ppt-codec.
  st = await openLink(page, '#ppt-legacy-simple');
  assert.equal(st.state, 'content');
  assert.equal(st.hasPptx, true);
  await page.waitForTimeout(650);
  deck = await shadowEval(page, "return { thumbs: sr.querySelectorAll('.ap-thumb').length, text: sr.querySelector('.ap-ppt-canvas > .ap-slide')?.innerText || '', counter: sr.querySelector('.ap-ppt-counter')?.textContent || '' };");
  assert.equal(deck.thumbs, 2);
  assert.equal(deck.counter, '1 / 2');
  assert.ok(deck.text.includes('简单演示文稿'));
  await closeModal(page);

  // A real PPTX containing an embedded xlsx must not be misclassified as a spreadsheet.
  st = await openLink(page, '#pptx-embedded-xlsx');
  assert.equal(st.state, 'content');
  assert.equal(st.type, 'PowerPoint 演示文稿');
  assert.equal(st.hasPptx, true);
  assert.equal(st.hasSheet, false);
  await page.waitForTimeout(650);
  deck = await shadowEval(page, "const slide = sr.querySelector('.ap-pptxjs-mount'); return { thumbs: sr.querySelectorAll('.ap-thumb').length, text: slide?.innerText || '', images: slide?.querySelectorAll('img').length || 0 };");
  assert.equal(deck.thumbs, 2);
  assert.ok(deck.text.includes('OpenTelemetry 介绍'));
  assert.ok(deck.images >= 1, 'embedded chart/diagram rendering should show its picture content');
  await closeModal(page);
  await ctx.close();
});

await test('TXT sniff-first endpoint gets its extension from response content', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  // Verify what the user sees while loading: the placeholder header has no extension yet.
  await page.evaluate(() => document.querySelector('#txt-link').scrollIntoView({ block: 'center' }));
  await page.route('**/download?id=txt', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    await route.continue();
  });
  await page.click('#txt-link');
  await page.waitForFunction(() => {
    const sr = document.querySelector('[data-web-attachment-preview]')?.shadowRoot;
    return sr?.querySelector('.ap-root')?.dataset.state === 'loading';
  }, null, { timeout: 3000 });
  const loading = await getState(page);
  assert.equal(loading.title, '会议纪要');
  assert.equal(loading.iconShort, 'FILE');
  assert.equal(loading.downloadDisabled, true, 'download stays disabled while fetching');
  await page.waitForFunction(() => document.querySelector('[data-web-attachment-preview]')?.shadowRoot?.querySelector('.ap-root')?.dataset.state === 'content', null, { timeout: 8000 });
  await page.waitForTimeout(150);
  const loaded = await getState(page);
  assert.equal(loaded.title, '会议纪要.txt');
  assert.equal(loaded.type, '文本文件');
  assert.equal(loaded.downloadDisabled, false);
  await page.unroute('**/download?id=txt');
  await closeModal(page);
  await ctx.close();
});

await test('attachment links inside open shadow roots are intercepted via composedPath', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  await page.evaluate(() => {
    document.querySelector('#shadow-host').shadowRoot.querySelector('a').click();
  });
  await page.waitForFunction(() => document.querySelector('[data-web-attachment-preview]')?.shadowRoot?.querySelector('.ap-root')?.dataset.state === 'content', null, { timeout: 10000 });
  await page.waitForTimeout(150);
  const st = await getState(page);
  assert.equal(st.state, 'content');
  assert.equal(st.title, 'Shadow附件.docx');
  assert.equal(st.hasDocx, true);
  await closeModal(page);
  await ctx.close();
});

// ---------------------------------------------------------------------------
console.log('\n[5] Unrelated links and modifier clicks');

await test('normal links, plain image links and Ctrl+clicks are left alone', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  await page.click('#normal-link');
  await page.waitForTimeout(150);
  assert.equal(await page.evaluate(() => window.__normalLinkClicked === true), true);
  assert.equal(await page.evaluate(() => !!document.querySelector('[data-web-attachment-preview]')), false);
  await page.click('#image-plain');
  await page.waitForTimeout(150);
  assert.equal(await page.evaluate(() => window.__plainImageClicked === true), true);
  assert.equal(await page.evaluate(() => !!document.querySelector('[data-web-attachment-preview]')), false);
  const modifier = await page.evaluate(() => {
    const anchor = document.querySelector('#pdf-title-noext');
    let reached = false;
    const onClick = (event) => { reached = true; event.preventDefault(); anchor.removeEventListener('click', onClick); };
    anchor.addEventListener('click', onClick);
    anchor.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true, button: 0 }));
    return { reached, modal: !!document.querySelector('[data-web-attachment-preview]'), url: location.pathname };
  });
  assert.equal(modifier.reached, true);
  assert.equal(modifier.modal, false);
  assert.equal(modifier.url, '/page.html');
  await ctx.close();
});

// ---------------------------------------------------------------------------
console.log('\n[6] DOCX / XLSX / CSV / text rendering');

await test('DOCX renders real page layout, headings, tables and embedded images', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  const st = await openLink(page, '#docx-endpoint');
  assert.equal(st.state, 'content');
  assert.equal(st.hasDocx, true);
  await page.waitForFunction(() => {
    const sr = document.querySelector('[data-web-attachment-preview]')?.shadowRoot;
    const img = sr?.querySelector('.ap-docx-pages img');
    return !!img && img.complete && img.naturalWidth > 0;
  }, null, { timeout: 6000 });
  const info = await shadowEval(page, `
    const pages = sr.querySelector('.ap-docx-pages');
    const img = pages.querySelector('img');
    if (img) img.scrollIntoView({ block: 'center' });
    const page = pages.querySelector('section.docx');
    return {
      rich: !!sr.querySelector('.ap-docx-rich'),
      fallback: !!sr.querySelector('.ap-docx-fallback'),
      text: pages.innerText,
      pages: pages.querySelectorAll('section.docx').length,
      paragraphs: pages.querySelectorAll('p').length,
      tableText: pages.querySelector('table')?.innerText || '',
      imgCount: pages.querySelectorAll('img').length,
      imgNaturalWidth: img?.naturalWidth || 0,
      pageBg: page ? getComputedStyle(page).backgroundColor : '',
      pageWidth: page ? Math.round(page.getBoundingClientRect().width) : 0,
      scrollable: (() => { const sc = sr.querySelector('.ap-docx-scroll'); return sc.scrollHeight > sc.clientHeight + 20; })()
    };
  `);
  assert.equal(info.rich, true, 'docx-preview should be the primary DOCX renderer');
  assert.equal(info.fallback, false);
  assert.equal(info.pages, 2, 'sample.docx should be paginated into two Word pages');
  assert.ok(info.text.includes('2026 年度产品规划与工作总结'));
  assert.ok(info.text.includes('一、年度工作回顾'));
  assert.ok(info.text.includes('主要成果'));
  assert.ok(info.paragraphs >= 8);
  assert.ok(info.tableText.includes('第三季度') && info.tableText.includes('达成率'));
  assert.equal(info.imgCount, 1);
  assert.ok(info.imgNaturalWidth >= 900, `docx image should load, naturalWidth=${info.imgNaturalWidth}`);
  assert.equal(info.pageBg, 'rgb(255, 255, 255)');
  assert.ok(info.pageWidth >= 600, `pages should keep the Word page width, got ${info.pageWidth}`);
  assert.equal(info.scrollable, true);
  await closeModal(page);

  // Exact user-reported case: a 15 KB application form used to time out at 22s; it must
  // render quickly as a real Word table/page layout instead of plain mammoth paragraphs.
  const form = await openLink(page, '#docx-real-form', 12000);
  assert.equal(form.state, 'content', `${form.errorTitle} ${form.errorMessage}`);
  assert.equal(form.title, '附件1.高级职业技术经理人评定申请表.docx');
  const formInfo = await shadowEval(page, `
    const pages = sr.querySelector('.ap-docx-pages');
    const section = pages.querySelector('section.docx');
    const firstRow = pages.querySelector('table tr');
    const cells = firstRow ? [...firstRow.querySelectorAll('td')] : [];
    const cell = cells[0];
    return {
      rich: !!sr.querySelector('.ap-docx-rich'),
      pages: pages.querySelectorAll('section.docx').length,
      text: pages.innerText,
      tableRows: pages.querySelectorAll('table tr').length,
      firstRowCells: cells.map((td) => td.innerText.trim()),
      cellBorder: cell ? getComputedStyle(cell).borderTopStyle : '',
      pageWidth: section ? Math.round(section.getBoundingClientRect().width) : 0
    };
  `);
  assert.equal(formInfo.rich, true);
  assert.equal(formInfo.pages, 1);
  assert.ok(formInfo.text.includes('高级职业技术经理人评定申请表'));
  assert.ok(formInfo.text.includes('姓名') && formInfo.text.includes('联系电话'));
  assert.ok(formInfo.text.includes('擅长专业') && formInfo.text.includes('评定委员'));
  assert.ok(formInfo.tableRows >= 10, `form table should keep its rows, got ${formInfo.tableRows}`);
  assert.ok(formInfo.firstRowCells.includes('姓名') && formInfo.firstRowCells.includes('年龄') && formInfo.firstRowCells.includes('联系电话'));
  assert.equal(formInfo.cellBorder, 'solid', 'form cells should keep visible borders');
  assert.ok(formInfo.pageWidth >= 600, `form page should keep A4-like width, got ${formInfo.pageWidth}`);
  await closeModal(page);
  await ctx.close();
});

await test('XLSX renders sheets, merged cells, formulas, tab switching, truncation and empty sheet', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  const st = await openLink(page, '#xlsx-text-wrapped');
  assert.equal(st.state, 'content');
  assert.equal(st.hasSheet, true);
  const first = await shadowEval(page, `
    const tabs = [...sr.querySelectorAll('.ap-sheet-tab')];
    const table = sr.querySelector('.ap-sheet-table');
    const rows = [...table.querySelectorAll('tr')];
    const firstCell = rows[0].querySelector('td');
    const totalRow = rows.find((tr) => tr.textContent.includes('合计') && tr.textContent.includes('10 个部门'));
    const totalText = totalRow ? totalRow.innerText : '';
    return {
      tabs: tabs.map((t) => t.textContent),
      active: tabs.find((t) => t.classList.contains('ap-active'))?.textContent,
      rows: rows.length,
      titleSpan: firstCell.colSpan,
      titleText: firstCell.textContent,
      totalText,
      numeric: [...table.querySelectorAll('td.ap-cell-num')].some((td) => td.textContent === '1,460'),
      info: sr.querySelector('.ap-sheet-info').textContent,
      tableWidth: table.style.width,
      scrollWidth: sr.querySelector('.ap-sheet-scroll').scrollWidth,
      clientWidth: sr.querySelector('.ap-sheet-scroll').clientWidth
    };
  `);
  assert.deepEqual(first.tabs, ['年度汇总', '项目明细', '空表']);
  assert.equal(first.active, '年度汇总');
  assert.equal(first.rows, 17);
  assert.equal(first.titleSpan, 7);
  assert.ok(first.titleText.includes('部门预算与执行情况汇总'));
  assert.ok(first.totalText.includes('8,890'), `total formula cached value missing: ${first.totalText}`);
  assert.equal(first.numeric, true);
  assert.equal(first.info, '17 行 × 7 列 · 共 3 个工作表');
  assert.equal(first.tableWidth, '100%');
  assert.ok(first.scrollWidth <= first.clientWidth + 1, 'summary sheet should fit without horizontal scrolling');

  await shadowEval(page, "[...sr.querySelectorAll('.ap-sheet-tab')].find((t) => t.textContent === '项目明细').click(); return true;");
  await page.waitForTimeout(200);
  const detail = await shadowEval(page, `
    const rows = [...sr.querySelectorAll('.ap-sheet-table tr')];
    const notice = sr.querySelector('.ap-viewer-notice');
    const firstRowCell = rows[0].querySelector('td');
    const scroll = sr.querySelector('.ap-sheet-scroll');
    return {
      rows: rows.length,
      notice: notice.hidden ? '' : notice.textContent,
      info: sr.querySelector('.ap-sheet-info').textContent,
      headerText: rows[0].innerText,
      headerCell: firstRowCell?.textContent,
      sticky: firstRowCell ? getComputedStyle(firstRowCell).position : '',
      scrollWidth: scroll.scrollWidth,
      clientWidth: scroll.clientWidth,
      active: sr.querySelector('.ap-sheet-tab.ap-active')?.textContent,
      dates: rows.slice(1, 4).map((tr) => tr.children[6]?.textContent || '')
    };
  `);
  assert.equal(detail.rows, 300);
  assert.equal(detail.active, '项目明细');
  assert.equal(detail.headerCell, '项目编号');
  assert.equal(detail.sticky, 'sticky');
  assert.ok(detail.notice.includes('仅预览前 300 行、前 8 列'), detail.notice);
  assert.ok(detail.notice.includes('361 行'), detail.notice);
  assert.ok(detail.info.startsWith('300 行 × 8 列'));
  assert.ok(detail.scrollWidth > detail.clientWidth + 30, 'wide sheet should scroll horizontally');
  assert.ok(detail.dates.every((text) => /^2027-\d{2}-\d{2}$/.test(text)), `date cells should be formatted: ${detail.dates.join(' | ')}`);

  await shadowEval(page, "[...sr.querySelectorAll('.ap-sheet-tab')].find((t) => t.textContent === '空表').click(); return true;");
  await page.waitForTimeout(180);
  const empty = await shadowEval(page, `
    return {
      emptyTitle: sr.querySelector('.ap-empty-title')?.textContent || '',
      info: sr.querySelector('.ap-sheet-info').textContent,
      tableExists: !!sr.querySelector('.ap-sheet-table'),
      noticeHidden: sr.querySelector('.ap-viewer-notice').hidden
    };
  `);
  assert.equal(empty.emptyTitle, '此工作表为空');
  assert.equal(empty.tableExists, false);
  assert.ok(empty.info.includes('空工作表'));
  assert.equal(empty.noticeHidden, true);

  await shadowEval(page, "[...sr.querySelectorAll('.ap-sheet-tab')].find((t) => t.textContent === '年度汇总').click(); return true;");
  await page.waitForTimeout(180);
  const back = await shadowEval(page, "return sr.querySelectorAll('.ap-sheet-table tr').length;");
  assert.equal(back, 17);
  await closeModal(page);
  await ctx.close();
});

await test('CSV keeps leading zeros and quoted content; TXT / JSON render as text', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  await openLink(page, '#csv-link');
  const csv = await shadowEval(page, "return [...sr.querySelectorAll('.ap-sheet-table td')].map((td) => td.textContent);");
  assert.ok(csv.includes('00123'), 'leading zeros should be preserved');
  assert.ok(csv.includes('含逗号,需注意'));
  assert.ok(csv.includes('引号"测试"'));
  await closeModal(page);

  const txt = await openLink(page, '#txt-link');
  assert.equal(txt.hasText, true);
  const txtInfo = await shadowEval(page, "const pre = sr.querySelector('.ap-text-pre'); return { text: pre.textContent, nowrap: pre.classList.contains('ap-nowrap'), bg: getComputedStyle(sr.querySelector('.ap-text-scroll')).backgroundColor };");
  assert.ok(txtInfo.text.includes('会议纪要'));
  assert.ok(txtInfo.text.includes('下一步计划'));
  assert.equal(txtInfo.nowrap, false);
  assert.equal(txtInfo.bg, 'rgb(255, 255, 255)');
  await closeModal(page);

  const json = await openLink(page, '#json-link');
  assert.equal(json.hasText, true);
  const jsonInfo = await shadowEval(page, "const pre = sr.querySelector('.ap-text-pre'); return { text: pre.textContent, nowrap: pre.classList.contains('ap-nowrap') };");
  assert.ok(jsonInfo.text.includes('"activeCustomers": 12860'));
  assert.equal(jsonInfo.nowrap, true);
  await closeModal(page);
  await ctx.close();
});

// ---------------------------------------------------------------------------
console.log('\n[7] PPTX renderer (high-fidelity PowerPoint-parity engine)');

await test('PPTX sample: faithful slides, thumbnails, navigation, tables, charts and fullscreen resize', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  const st = await openLink(page, '#pptx-sample');
  assert.equal(st.state, 'content');
  assert.equal(st.hasPptx, true);
  await page.waitForFunction(() => {
    const sr = document.querySelector('[data-web-attachment-preview]')?.shadowRoot;
    const thumbs = [...(sr?.querySelectorAll('.ap-thumb') || [])];
    return thumbs.length === 4 && thumbs.every((b) => b.querySelector('[data-pptx-thumbnail]'));
  }, null, { timeout: 12000 });

  const slide1 = await shadowEval(page, `
    const mount = sr.querySelector('.ap-pptxjs-mount');
    const mr = mount.getBoundingClientRect();
    const vp = sr.querySelector('.ap-pptxjs-viewport').getBoundingClientRect();
    return {
      counter: sr.querySelector('.ap-ppt-counter').textContent,
      text: mount.innerText,
      activeThumb: [...sr.querySelectorAll('.ap-thumb')].findIndex((b) => b.classList.contains('ap-active')),
      rect: { w: mr.width, h: mr.height },
      viewport: { w: vp.width, h: vp.height },
      imgCount: mount.querySelectorAll('img').length,
      svgCount: mount.querySelectorAll('svg').length
    };
  `);
  assert.equal(slide1.counter, '1 / 4');
  assert.equal(slide1.activeThumb, 0);
  assert.ok(slide1.text.includes('2026 年度产品规划'));
  assert.ok(slide1.text.includes('聚焦客户价值'));
  assert.ok(slide1.imgCount >= 1, 'cover picture should be rendered');
  assert.ok(slide1.svgCount >= 1, 'decorative vector shapes should be rendered');
  assert.ok(Math.abs(slide1.rect.w / slide1.rect.h - 16 / 9) < 0.03, 'slide aspect ratio should stay 16:9');
  assert.ok(slide1.rect.w > 500, `slide should use the stage size, got ${slide1.rect.w}`);
  assert.ok(slide1.rect.w <= slide1.viewport.w + 2 && slide1.rect.h <= slide1.viewport.h + 2, 'slide should fit inside the stage without clipping');

  await page.keyboard.press('ArrowRight');
  await waitCounter(page, '2 / 4');
  await waitSlideText(page, '年度工作回顾与核心策略');
  const slide2 = await shadowEval(page, `
    const mount = sr.querySelector('.ap-pptxjs-mount');
    return {
      text: mount.innerText,
      activeThumb: [...sr.querySelectorAll('.ap-thumb')].findIndex((b) => b.classList.contains('ap-active')),
      svgCount: mount.querySelectorAll('svg').length
    };
  `);
  assert.ok(slide2.text.includes('年度工作回顾与核心策略'));
  assert.ok(slide2.text.includes('聚焦高价值客户'));
  assert.ok(slide2.text.includes('12,860'));
  assert.ok(slide2.text.includes('•'), 'bullet glyphs should be rendered');
  assert.equal(slide2.activeThumb, 1);
  assert.ok(slide2.svgCount >= 1, 'card shapes should render as vector graphics');

  await shadowEval(page, "sr.querySelectorAll('.ap-thumb')[2].click(); return true;");
  await waitCounter(page, '3 / 4');
  await waitSlideText(page, '2026 年度重点里程碑');
  const slide3 = await shadowEval(page, `
    const mount = sr.querySelector('.ap-pptxjs-mount');
    const table = mount.querySelector('table');
    return {
      text: mount.innerText,
      tableRows: table ? table.querySelectorAll('tr').length : 0,
      tableText: table ? table.innerText : ''
    };
  `);
  assert.ok(slide3.text.includes('2026 年度重点里程碑'));
  assert.ok(slide3.text.includes('调研') && slide3.text.includes('复盘'));
  assert.equal(slide3.tableRows, 5, `expected a 5-row table, got ${slide3.tableRows}`);
  assert.ok(slide3.tableText.includes('交付物') && slide3.tableText.includes('灰度版本'));

  await shadowEval(page, "sr.querySelectorAll('.ap-thumb')[3].click(); return true;");
  await waitCounter(page, '4 / 4');
  await waitSlideText(page, '区域销售表现与下一步行动');
  await page.waitForFunction(() => {
    const sr = document.querySelector('[data-web-attachment-preview]')?.shadowRoot;
    const imgs = [...(sr?.querySelector('.ap-pptxjs-mount')?.querySelectorAll('img') || [])];
    return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
  }, null, { timeout: 6000 });
  const slide4 = await shadowEval(page, `
    const mount = sr.querySelector('.ap-pptxjs-mount');
    const mr = mount.getBoundingClientRect();
    const counterRect = sr.querySelector('.ap-ppt-counter').getBoundingClientRect();
    const imgs = [...mount.querySelectorAll('img')];
    return {
      text: mount.innerText,
      canvasCount: mount.querySelectorAll('canvas').length,
      imgWidth: Math.max(...imgs.map((img) => img.naturalWidth)),
      nextDisabled: sr.querySelector('.ap-ppt-nav.ap-next').disabled,
      prevDisabled: sr.querySelector('.ap-ppt-nav.ap-prev').disabled,
      mountBottom: mr.bottom,
      counterTop: counterRect.top
    };
  `);
  assert.ok(slide4.text.includes('区域销售表现与下一步行动'));
  assert.ok(slide4.canvasCount >= 1, 'charts should be rendered natively instead of a placeholder');
  assert.ok(slide4.imgWidth >= 300, `picture should load, naturalWidth=${slide4.imgWidth}`);
  assert.equal(slide4.nextDisabled, true);
  assert.equal(slide4.prevDisabled, false);
  assert.ok(slide4.counterTop >= slide4.mountBottom - 1, 'slide counter should sit below the slide, not cover it');

  // Fullscreen enlarges the slide and keeps the download button at bottom-right
  await shadowEval(page, "sr.querySelector('[data-ap-mode-btn]').click(); return true;");
  await page.waitForTimeout(700);
  await page.waitForFunction((minWidth) => {
    const sr = document.querySelector('[data-web-attachment-preview]')?.shadowRoot;
    const mount = sr?.querySelector('.ap-pptxjs-mount');
    return mount && mount.getBoundingClientRect().width > minWidth;
  }, slide1.rect.w * 1.15, { timeout: 6000 });
  const full = await shadowEval(page, `
    const d = sr.querySelector('.ap-dialog').getBoundingClientRect();
    const mount = sr.querySelector('.ap-pptxjs-mount').getBoundingClientRect();
    const vp = sr.querySelector('.ap-pptxjs-viewport').getBoundingClientRect();
    const b = sr.querySelector('[data-ap-download]').getBoundingClientRect();
    return { mode: sr.querySelector('.ap-root').dataset.mode, dw: d.width, dh: d.height, sw: mount.width, sh: mount.height, vw: vp.width, vh: vp.height, br: 1440 - b.right, bb: 900 - b.bottom };
  `);
  assert.equal(full.mode, 'fullscreen');
  assert.equal(full.dw, 1440);
  assert.equal(full.dh, 900);
  assert.ok(full.sw > slide1.rect.w * 1.15, `fullscreen slide should grow: ${full.sw} vs ${slide1.rect.w}`);
  assert.ok(full.sw <= full.vw + 2 && full.sh <= full.vh + 2, 'fullscreen slide should stay inside the stage');
  assert.ok(full.br <= 30 && full.bb <= 22);
  await shadowEval(page, "sr.querySelector('[data-ap-mode-btn]').click(); return true;");
  await page.waitForTimeout(500);
  assert.equal((await getState(page)).mode, 'fixed');
  await closeModal(page);
  await ctx.close();
});

await test('PPTX template: master/layout inheritance, bullets, tables, pictures and charts match PowerPoint layout', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  const st = await openLink(page, '#pptx-template');
  assert.equal(st.state, 'content');
  await page.waitForFunction(() => {
    const sr = document.querySelector('[data-web-attachment-preview]')?.shadowRoot;
    const thumbs = [...(sr?.querySelectorAll('.ap-thumb') || [])];
    return thumbs.length === 5 && thumbs.every((b) => b.querySelector('[data-pptx-thumbnail]'));
  }, null, { timeout: 12000 });

  const s1 = await shadowEval(page, `
    const mount = sr.querySelector('.ap-pptxjs-mount');
    const spans = [...mount.querySelectorAll('span')].filter((el) => el.textContent.trim());
    const title = spans.find((el) => el.textContent.includes('季度经营分析报告'));
    const subtitle = spans.find((el) => el.textContent.includes('财务中心'));
    return {
      text: mount.innerText,
      titleSize: title ? parseFloat(getComputedStyle(title).fontSize) : 0,
      subtitleSize: subtitle ? parseFloat(getComputedStyle(subtitle).fontSize) : 0,
      titleAlign: title ? getComputedStyle(title).textAlign : '',
      bg: getComputedStyle(mount).backgroundColor
    };
  `);
  assert.equal(s1.bg, 'rgb(255, 255, 255)');
  assert.ok(s1.text.includes('季度经营分析报告'));
  assert.ok(s1.text.includes('财务中心'));
  assert.ok(s1.titleSize > 50, `title placeholder should keep the master 44pt size, got ${s1.titleSize}`);
  assert.ok(s1.subtitleSize > 20 && s1.subtitleSize < s1.titleSize, `subtitle should stay smaller than the title: ${s1.subtitleSize} vs ${s1.titleSize}`);
  assert.equal(s1.titleAlign, 'center');

  await page.keyboard.press('ArrowRight');
  await waitCounter(page, '2 / 5');
  await waitSlideText(page, '一、核心经营指标');
  const s2 = await shadowEval(page, `
    const mount = sr.querySelector('.ap-pptxjs-mount');
    const spans = [...mount.querySelectorAll('span')];
    const red = spans.find((span) => span.textContent.includes('完善安全合规机制'));
    const leafTexts = spans.filter((span) => span.children.length === 0).map((span) => span.textContent.trim());
    return {
      text: mount.innerText,
      redColor: red ? getComputedStyle(red).color : '',
      redWeight: red ? getComputedStyle(red).fontWeight : '',
      hasLevel1Bullet: leafTexts.includes('•'),
      hasLevel2Bullet: leafTexts.includes('–') || leafTexts.includes('-')
    };
  `);
  assert.ok(s2.text.includes('一、核心经营指标'));
  assert.ok(s2.text.includes('聚焦客户价值，升级产品体验'));
  assert.ok(s2.text.includes('重点客户季度回访率 100%'));
  assert.ok(s2.hasLevel1Bullet, 'level-1 bullets should use the master bullet character');
  assert.ok(s2.hasLevel2Bullet, 'nested bullets should use the master level-2 bullet character');
  assert.equal(s2.redColor, 'rgb(220, 38, 38)');
  assert.ok(Number(s2.redWeight) >= 600);

  await shadowEval(page, "sr.querySelectorAll('.ap-thumb')[2].click(); return true;");
  await waitCounter(page, '3 / 5');
  await waitSlideText(page, '二、区域销售与重点项目');
  await page.waitForFunction(() => {
    const sr = document.querySelector('[data-web-attachment-preview]')?.shadowRoot;
    const img = sr?.querySelector('.ap-pptxjs-mount img');
    return !!img && img.complete && img.naturalWidth > 0;
  }, null, { timeout: 6000 });
  const s3 = await shadowEval(page, `
    const mount = sr.querySelector('.ap-pptxjs-mount');
    const table = mount.querySelector('table');
    const rows = [...(table?.querySelectorAll('tr') || [])];
    const headCell = rows[0]?.querySelector('td');
    const headSpan = [...(headCell?.querySelectorAll('span') || [])].find((el) => el.textContent.trim());
    return {
      text: mount.innerText,
      tableRows: rows.length,
      tableText: table ? table.innerText : '',
      firstCells: rows[0] ? [...rows[0].querySelectorAll('td')].map((td) => td.innerText.trim()) : [],
      headBg: headCell ? getComputedStyle(headCell).backgroundColor : '',
      headColor: headSpan ? getComputedStyle(headSpan).color : '',
      imgCount: mount.querySelectorAll('img').length
    };
  `);
  assert.ok(s3.text.includes('二、区域销售与重点项目'));
  assert.equal(s3.tableRows, 5);
  assert.ok(s3.tableText.includes('华东') && s3.tableText.includes('1,280'));
  assert.equal(s3.firstCells[0], '区域');
  assert.equal(s3.headBg, 'rgb(29, 78, 216)', 'table header fill should resolve');
  assert.equal(s3.headColor, 'rgb(255, 255, 255)', 'table header text should stay white');
  assert.equal(s3.imgCount, 1);

  await shadowEval(page, "sr.querySelectorAll('.ap-thumb')[3].click(); return true;");
  await waitCounter(page, '4 / 5');
  await waitSlideText(page, '三、机会与挑战');
  const s4 = await shadowEval(page, `
    const mount = sr.querySelector('.ap-pptxjs-mount');
    const spans = [...mount.querySelectorAll('span')].filter((el) => el.children.length === 0);
    const left = spans.find((el) => el.textContent.trim() === '增长机会')?.getBoundingClientRect();
    const right = spans.find((el) => el.textContent.trim() === '主要挑战')?.getBoundingClientRect();
    return {
      text: mount.innerText,
      left: left ? { x: left.x, y: left.y } : null,
      right: right ? { x: right.x, y: right.y } : null
    };
  `);
  assert.ok(s4.text.includes('三、机会与挑战'));
  assert.ok(s4.text.includes('增长机会') && s4.text.includes('主要挑战'));
  assert.ok(s4.text.includes('重点行业标杆案例落地') && s4.text.includes('客户需求日益多样化'));
  assert.ok(s4.left && s4.right, 'both content placeholders should render');
  assert.ok(s4.right.x > s4.left.x + 80, 'two content placeholders should sit side by side');
  assert.ok(Math.abs(s4.right.y - s4.left.y) < 6, `two columns should share the same top position: ${s4.left.y} vs ${s4.right.y}`);

  await shadowEval(page, "sr.querySelectorAll('.ap-thumb')[4].click(); return true;");
  await waitCounter(page, '5 / 5');
  await waitSlideText(page, '四、季度收入趋势');
  const s5 = await shadowEval(page, `
    const mount = sr.querySelector('.ap-pptxjs-mount');
    const canvases = [...mount.querySelectorAll('canvas')];
    const spans = [...mount.querySelectorAll('span')].filter((el) => el.children.length === 0);
    const pos = (label) => {
      const el = spans.find((item) => item.textContent.trim() === label);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y };
    };
    return {
      text: mount.innerText,
      canvasCount: canvases.length,
      chartWidth: Math.max(0, ...canvases.map((c) => c.width)),
      imgCount: mount.querySelectorAll('img').length,
      leftGroup: pos('组织保障'),
      rightGroup: pos('机制保障')
    };
  `);
  assert.ok(s5.text.includes('四、季度收入趋势'));
  assert.ok(s5.text.includes('90%'));
  assert.ok(s5.text.includes('渐变标签'));
  assert.ok(s5.text.includes('收入（万元）'));
  assert.ok(s5.text.includes('组织保障') && s5.text.includes('机制保障'));
  assert.ok(s5.canvasCount >= 1, 'native chart should render with ECharts canvas');
  assert.ok(s5.chartWidth >= 100, `chart canvas should have real dimensions, got ${s5.chartWidth}`);
  assert.ok(s5.imgCount >= 1, 'cropped picture should still be present');
  assert.ok(s5.leftGroup && s5.rightGroup, 'grouped shapes should both render');
  assert.ok(s5.rightGroup.x > s5.leftGroup.x + 40, 'grouped shapes should keep their relative positions');
  assert.ok(Math.abs(s5.rightGroup.y - s5.leftGroup.y) < 6, 'grouped shapes should stay on the same row');
  await closeModal(page);
  await ctx.close();
});

await test('real-world government PPTX renders all 12 slides with images and annotations (no endless parsing)', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  const started = Date.now();
  const st = await openLink(page, '#pptx-gov-real', 20000);
  const elapsed = Date.now() - started;
  assert.equal(st.state, 'content', `${st.errorTitle} ${st.errorMessage}`);
  assert.equal(st.type, 'PowerPoint 演示文稿');
  assert.equal(st.title, '深圳市科技创新局2026年度在深广东省重点实验室申请书填报说明.pptx');
  assert.ok(elapsed < 15000, `real PPTX should not hang in parsing, took ${elapsed}ms`);
  await page.waitForFunction(() => {
    const sr = document.querySelector('[data-web-attachment-preview]')?.shadowRoot;
    const thumbs = [...(sr?.querySelectorAll('.ap-thumb') || [])];
    return thumbs.length === 12 && thumbs.every((b) => b.querySelector('[data-pptx-thumbnail]'));
  }, null, { timeout: 15000 });
  const first = await shadowEval(page, `
    const mount = sr.querySelector('.ap-pptxjs-mount');
    return { counter: sr.querySelector('.ap-ppt-counter').textContent, text: mount.innerText, thumbs: sr.querySelectorAll('.ap-thumb').length };
  `);
  assert.equal(first.counter, '1 / 12');
  assert.equal(first.thumbs, 12);
  assert.ok(first.text.includes('深圳市科技创新局2026年度在深广东省重点实验室申请书'));
  assert.ok(first.text.includes('填报指引') && first.text.includes('附件2'));

  // Jump to an embedded form screenshot slide; images must load and red annotation arrows stay crisp.
  await shadowEval(page, "sr.querySelectorAll('.ap-thumb')[2].click(); return true;");
  await waitCounter(page, '3 / 12');
  await waitSlideText(page, '项目信息');
  await page.waitForFunction(() => {
    const sr = document.querySelector('[data-web-attachment-preview]')?.shadowRoot;
    const img = sr?.querySelector('.ap-pptxjs-mount img');
    return !!img && img.complete && img.naturalWidth > 0;
  }, null, { timeout: 6000 });
  const third = await shadowEval(page, `
    const mount = sr.querySelector('.ap-pptxjs-mount');
    const img = mount.querySelector('img');
    return { text: mount.innerText, imgWidth: img?.naturalWidth || 0, svgCount: mount.querySelectorAll('svg').length };
  `);
  assert.ok(third.text.includes('项目信息') && third.text.includes('2026年12月1日'));
  assert.ok(third.text.includes('请填写省重任务书项目编号'));
  assert.ok(third.imgWidth >= 300, `embedded screenshot should load, naturalWidth=${third.imgWidth}`);
  assert.ok(third.svgCount >= 1, 'annotation arrows and callout lines should be drawn');

  await shadowEval(page, "sr.querySelectorAll('.ap-thumb')[11].click(); return true;");
  await waitCounter(page, '12 / 12');
  await waitSlideText(page, '项目材料');
  const last = await shadowEval(page, `
    const mount = sr.querySelector('.ap-pptxjs-mount');
    return { text: mount.innerText, nextDisabled: sr.querySelector('.ap-ppt-nav.ap-next').disabled };
  `);
  assert.ok(last.text.includes('项目材料'));
  assert.equal(last.nextDisabled, true);
  await closeModal(page);
  await ctx.close();
});

// ---------------------------------------------------------------------------
console.log('\n[8] Error states, HTML responses, empty files, retry');

await test('403 / 404 / HTML / empty errors show actionable error states', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  let st = await openLink(page, '#error-403');
  assert.equal(st.state, 'error');
  assert.equal(st.errorTitle, '无法获取附件');
  assert.ok(st.errorMessage.includes('HTTP 403') && st.errorMessage.includes('需要登录或相应权限') && st.errorMessage.includes('重试'));
  assert.equal(st.downloadDisabled, true);
  assert.equal(st.downloadLabel, '无法下载');
  assert.ok(st.errorActions.includes('重试') && st.errorActions.includes('在新标签页打开原链接'));
  assert.equal(st.title, '无权限附件.pdf');
  await closeModal(page);

  st = await openLink(page, '#error-html');
  assert.equal(st.state, 'error');
  assert.equal(st.errorTitle, '需要登录后才能获取附件');
  assert.ok(st.errorMessage.includes('登录页或权限提示') && st.errorMessage.includes('登录后重试'));
  assert.equal(st.downloadDisabled, true);
  assert.deepEqual(st.errorActions, ['在新标签页打开（登录）', '登录后重试']);
  assert.equal(st.title, '登录过期附件.pdf');
  await closeModal(page);

  st = await openLink(page, '#error-404');
  assert.equal(st.state, 'error');
  assert.ok(st.errorMessage.includes('HTTP 404'));
  await closeModal(page);

  st = await openLink(page, '#empty-file');
  assert.equal(st.state, 'error');
  assert.ok(st.errorMessage.includes('0 字节'));
  await closeModal(page);

  // Password-protected Office files should explain the real reason instead of claiming corruption.
  st = await openLink(page, '#encrypted-docx');
  assert.equal(st.state, 'error');
  assert.equal(st.errorTitle, '无法在线预览此附件');
  assert.ok(st.errorMessage.includes('已加密') && st.errorMessage.includes('密码'), st.errorMessage);
  assert.equal(st.title, '加密的附件.docx');
  assert.equal(st.downloadDisabled, false);
  assert.ok(st.errorActions.includes('下载附件'));
  await closeModal(page);

  await ctx.close();
});

await test('retry button recovers from a temporary 500 response', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  const st = await openLink(page, '#flaky-pdf');
  assert.equal(st.state, 'error');
  assert.ok(st.errorMessage.includes('HTTP 500'), st.errorMessage);
  assert.ok(st.errorActions.includes('重试'));
  await shadowEval(page, "[...sr.querySelectorAll('[data-ap-error-actions] button')].find((b) => b.textContent.includes('重试')).click(); return true;");
  await page.waitForFunction(() => document.querySelector('[data-web-attachment-preview]')?.shadowRoot?.querySelector('.ap-root')?.dataset.state === 'content', null, { timeout: 8000 });
  await page.waitForTimeout(450);
  const after = await getState(page);
  assert.equal(after.state, 'content');
  assert.equal(after.title, '不稳定的附件.pdf');
  assert.equal(after.hasCanvas, true);
  assert.equal(after.downloadDisabled, false);
  await closeModal(page);
  await ctx.close();
});

await test('renderer parse failure keeps download available with page-derived name', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  const st = await openLink(page, '#bad-pdf');
  assert.equal(st.state, 'error');
  assert.equal(st.errorTitle, '无法在线预览此附件');
  assert.ok(st.errorMessage.includes('PDF'), st.errorMessage);
  assert.equal(st.title, '损坏的附件.pdf');
  assert.equal(st.downloadDisabled, false, 'download must stay enabled when only parsing failed');
  assert.equal(st.downloadLabel, '下载附件');
  assert.ok(st.errorActions.includes('下载附件'));
  assert.ok(st.errorActions.includes('重试'));
  assert.ok(st.errorActions.includes('在新标签页打开'));
  const downloadPromise = page.waitForEvent('download', { timeout: 8000 });
  await shadowEval(page, "[...sr.querySelectorAll('[data-ap-error-actions] button')].find((b) => b.textContent.includes('下载附件')).click(); return true;");
  const download = await downloadPromise;
  assert.equal(download.suggestedFilename(), '损坏的附件.pdf');
  assert.ok(readFileSync(await download.path()).equals(Buffer.from('this is not a real pdf document')));
  await closeModal(page);
  await ctx.close();
});

await test('cancel closes the loading modal and ignores the late response', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  await page.evaluate(() => document.querySelector('#slow-pdf').scrollIntoView({ block: 'center' }));
  await page.click('#slow-pdf');
  await page.waitForFunction(() => document.querySelector('[data-web-attachment-preview]')?.shadowRoot?.querySelector('.ap-root')?.dataset.state === 'loading', null, { timeout: 3000 });
  const loading = await getState(page);
  assert.equal(loading.title, '慢速附件.pdf');
  assert.equal(loading.downloadDisabled, true);
  await page.waitForTimeout(160);
  await shadowEval(page, "sr.querySelector('[data-ap-cancel]').click(); return true;");
  await page.waitForFunction(() => !document.querySelector('[data-web-attachment-preview]'), null, { timeout: 3000 });
  await page.waitForTimeout(2700);
  assert.equal(await page.evaluate(() => !!document.querySelector('[data-web-attachment-preview]')), false, 'late response must not re-open the modal');
  await ctx.close();
});

await test('login-protected same-origin attachment works with HttpOnly session cookies and login-then-retry flow', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  let st = await openLink(page, '#auth-docx');
  assert.equal(st.state, 'error');
  assert.equal(st.errorTitle, '需要登录后才能获取附件');
  assert.deepEqual(st.errorActions, ['在新标签页打开（登录）', '登录后重试']);
  assert.equal(st.downloadDisabled, true);

  // Simulate completing login in the new tab: server sets an HttpOnly session cookie.
  const loginResponse = await ctx.context.request.get(`${BASE}/auth/login`);
  assert.equal(loginResponse.status(), 200);
  const cookies = await ctx.context.cookies();
  const authCookie = cookies.find((cookie) => cookie.name === 'auth_session');
  assert.ok(authCookie && authCookie.httpOnly, 'server session cookie should be stored as HttpOnly');

  await shadowEval(page, "[...sr.querySelectorAll('[data-ap-error-actions] button')].find((b) => b.textContent.includes('重试')).click(); return true;");
  await page.waitForFunction(() => document.querySelector('[data-web-attachment-preview]')?.shadowRoot?.querySelector('.ap-root')?.dataset.state === 'content', null, { timeout: 10000 });
  await page.waitForTimeout(350);
  st = await getState(page);
  assert.equal(st.state, 'content');
  assert.equal(st.title, '需要登录的附件.docx');
  assert.equal(st.hasDocx, true);
  const text = await shadowEval(page, "return sr.querySelector('.ap-docx-pages, .ap-docx')?.innerText || '';");
  assert.ok(text.includes('2026 年度产品规划与工作总结'));
  const dl = await clickDownloadAndRead(page);
  assert.equal(dl.suggested, '需要登录的附件.docx');
  assert.ok(dl.bytes.equals(fixture('sample.docx')));
  await closeModal(page);
  await ctx.close();
});

await test('login-protected cross-origin attachment sends cookies/Referer through GM_xmlhttpRequest', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  let st = await openLink(page, '#cross-auth-docx');
  assert.equal(st.state, 'error');
  assert.equal(st.errorTitle, '需要登录后才能获取附件');
  assert.deepEqual(st.errorActions, ['在新标签页打开（登录）', '登录后重试']);
  const gmBefore = await page.evaluate(() => ({ calls: window.__gmCalls || 0, headers: window.__gmHeaders || {}, options: window.__gmRequestOptions || {} }));
  assert.ok(gmBefore.calls >= 1, 'cross-origin auth request should go through GM first');
  assert.ok(String(gmBefore.headers.Referer || '').includes('/page.html'));
  assert.equal(gmBefore.options.anonymous, false);
  assert.equal(gmBefore.options.withCredentials, true);
  await closeModal(page);

  const login = await ctx.context.request.get(`${CROSS}/auth/login`);
  assert.equal(login.status(), 200);
  const cookies = await ctx.context.cookies();
  assert.ok(cookies.some((cookie) => cookie.name === 'cross_auth' && cookie.value === 'valid'));

  st = await openLink(page, '#cross-auth-docx');
  assert.equal(st.state, 'content', `${st.errorTitle} ${st.errorMessage}`);
  assert.equal(st.title, '跨域需要登录的附件.docx');
  assert.equal(st.hasDocx, true);
  const gmAfter = await page.evaluate(() => window.__gmCalls || 0);
  assert.ok(gmAfter > gmBefore.calls, 'retry should use GM with the new session cookie');
  await closeModal(page);
  await ctx.close();
});

// ---------------------------------------------------------------------------
console.log('\n[9] PDF bundled font assets');

await test('embedded standard fonts and CMaps render non-embedded PDFs offline', async () => {
  const ctx = await openPage();
  const { page } = ctx;

  const std = await openLink(page, '#pdf-standard-font');
  assert.equal(std.state, 'content');
  assert.equal(std.title, '标准字体测试.pdf');
  await page.waitForTimeout(300);
  const stdPixels = await countCanvasPixels(page, 'dark');
  assert.ok(stdPixels.count > 20, `standard-font text should be painted, got ${stdPixels.count}`);
  assert.ok(!ctx.logs.some((line) => /fetchStandardFontData|Unable to load font|CMap/i.test(line)), ctx.logs.join('\n'));
  await closeModal(page);

  ctx.logs.length = 0;
  const cmap = await openLink(page, '#pdf-cmap');
  assert.equal(cmap.state, 'content');
  assert.equal(cmap.title, '中文CMap测试.pdf');
  await page.waitForTimeout(300);
  const cmapPixels = await countCanvasPixels(page, 'dark');
  assert.ok(cmapPixels.count > 8, `CMap-rendered Chinese text should be painted, got ${cmapPixels.count}`);
  assert.ok(!ctx.logs.some((line) => /Unable to load CMap|fetchStandardFontData/i.test(line)), ctx.logs.join('\n'));
  await closeModal(page);
  await ctx.close();
});

// ---------------------------------------------------------------------------
console.log('\n[10] Strict CSP page');

await test('preview renders under strict Content-Security-Policy (style-src none, script-src none, worker-src none)', async () => {
  const ctx = await openPage({ url: `${BASE}/csp.html` });
  const { page } = ctx;
  await page.click('#csp-pdf');
  await page.waitForFunction(() => document.querySelector('[data-web-attachment-preview]')?.shadowRoot?.querySelector('.ap-root')?.dataset.state === 'content', null, { timeout: 12000 });
  await page.waitForTimeout(600);
  const st = await getState(page);
  assert.equal(st.state, 'content');
  assert.equal(st.title, '2025年度工作总结.pdf');
  assert.deepEqual({ x: st.dialogRect.x, y: st.dialogRect.y, w: st.dialogRect.w, h: st.dialogRect.h }, { x: 200, y: 90, w: 1040, h: 720 });
  const styleInfo = await page.evaluate(() => {
    const sr = document.querySelector('[data-web-attachment-preview]').shadowRoot;
    const dialog = sr.querySelector('.ap-dialog');
    const cs = getComputedStyle(dialog);
    const canvas = sr.querySelector('canvas');
    let dark = 0;
    if (canvas && canvas.width) {
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      for (let i = 0; i < data.length; i += 4 * 53) if (data[i] < 70 && data[i + 1] < 90 && data[i + 2] < 150) dark += 1;
    }
    return { radius: cs.borderRadius, bg: cs.backgroundColor, dark, adopted: sr.adoptedStyleSheets?.length || 0 };
  });
  assert.equal(styleInfo.radius, '18px', 'modal CSS must not be blocked by CSP');
  assert.equal(styleInfo.bg, 'rgb(255, 255, 255)');
  assert.ok(styleInfo.dark > 100, 'PDF should render on CSP page');
  assert.ok(!ctx.logs.some((line) => /Content Security Policy/i.test(line)), `CSP violations: ${ctx.logs.join('\n')}`);
  await page.keyboard.press('Escape');
  await ctx.close();
});

// ---------------------------------------------------------------------------
console.log('\n[11] Mobile viewport');

await test('390px viewport keeps dialog inside screen, toggle reaches fullscreen, download stays bottom-right', async () => {
  const ctx = await openPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const { page } = ctx;
  await openLink(page, '#pdf-title-noext');
  await page.waitForTimeout(420);
  const st = await getState(page);
  const roundedRect = (r) => ({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) });
  assert.equal(st.state, 'content');
  assert.deepEqual(roundedRect(st.dialogRect), { x: 10, y: 10, w: 370, h: 824 });
  assert.ok(st.downloadRect.right <= 380 && 380 - st.downloadRect.right <= 18);
  assert.ok(st.downloadRect.bottom <= 834 && 834 - st.downloadRect.bottom <= 18);
  const visibleModeBtn = await shadowEval(page, "const r = sr.querySelector('[data-ap-mode-btn]').getBoundingClientRect(); return { w: r.width, h: r.height, x: r.x };");
  assert.ok(visibleModeBtn.w > 20 && visibleModeBtn.x > 0, 'fullscreen toggle must stay reachable on mobile');
  await shadowEval(page, "sr.querySelector('[data-ap-mode-btn]').click(); return true;");
  await page.waitForTimeout(650);
  const full = await getState(page);
  assert.equal(full.mode, 'fullscreen');
  assert.deepEqual(roundedRect(full.dialogRect), { x: 0, y: 0, w: 390, h: 844 });
  assert.ok(390 - full.downloadRect.right <= 20 && 844 - full.downloadRect.bottom <= 22);
  await closeModal(page);

  const pptx = await openLink(page, '#pptx-sample');
  assert.equal(pptx.state, 'content');
  await page.waitForTimeout(750);
  const slide = await shadowEval(page, "const c = sr.querySelector('.ap-pptxjs-mount').getBoundingClientRect(); const d = sr.querySelector('.ap-dialog').getBoundingClientRect(); return { cw: c.width, ch: c.height, dw: d.width };");
  assert.ok(slide.cw > 200 && slide.cw < slide.dw, `slide should fit inside mobile dialog: ${slide.cw} / ${slide.dw}`);
  await closeModal(page);
  await ctx.close();
});

// ---------------------------------------------------------------------------
console.log('\n[12] Settings panel: menu entry, domains, formats and behavior');

await test('ScriptCat / Tampermonkey menu opens settings with categorized tabs, live defaults and focus trap', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  const commands = await page.evaluate(() => (window.__gmMenuCommands || []).map((item) => item.name));
  assert.ok(commands.some((name) => name.includes('附件预览设置')), `menu command missing: ${commands.join(', ')}`);

  await openSettings(page);
  let st = await getSettingsState(page);
  assert.equal(st.tab, 'general');
  assert.deepEqual(st.dialogRect, { x: 240, y: 100, w: 960, h: 700 });
  assert.equal(st.style.radius, '20px');
  assert.equal(st.style.bg, 'rgb(255, 255, 255)');
  assert.ok(st.style.adopted >= 1);
  assert.equal(st.overflow, 'hidden');
  assert.equal(st.backend, '脚本管理器存储');
  assert.equal(st.enabled, 'true');
  assert.equal(st.pausedVisible, false);
  assert.equal(st.domainMode, 'all');
  assert.equal(st.domainEditorHidden, true);
  assert.equal(st.domainAllNoteHidden, false);
  assert.ok(st.hostStatus.includes('127.0.0.1') && st.hostStatus.includes('已生效'), st.hostStatus);
  assert.equal(st.hostStatusOff, false);
  assert.deepEqual(st.navTabs.map((item) => item.tab), ['general', 'formats', 'behavior', 'config']);
  assert.deepEqual(st.navTabs.map((item) => item.active), [true, false, false, false]);

  await settingsClick(page, '[data-set-tab-btn="formats"]');
  await page.waitForTimeout(220);
  st = await getSettingsState(page);
  assert.equal(st.tab, 'formats');
  assert.deepEqual(st.panelsVisible, ['formats']);
  assert.equal(Object.keys(st.groupStates).length, 11);
  assert.equal(st.enabledCount, '108');
  assert.equal(st.totalCount, '108');
  assert.equal(st.meterWidth, '100%');
  assert.equal(st.visibleFormatCards, 11);
  assert.equal(st.visibleFormatChips, 108);
  assert.ok(Object.values(st.groupStates).every((value) => value === 'true'));
  assert.equal(st.pressedFormats.length, 108);
  assert.equal(st.unpressedFormats.length, 0);
  assert.equal(st.groupCounts.pdf, '1/1');
  assert.equal(st.groupCounts.word, '9/9');
  assert.equal(st.groupCounts.excel, '11/11');
  assert.equal(st.groupCounts.ppt, '11/11');
  assert.equal(st.groupCounts.text, '15/15');
  assert.equal(st.groupCounts.frontend, '13/13');
  assert.equal(st.groupCounts.code, '25/25');
  assert.equal(st.groupCounts.image, '8/8');
  assert.equal(st.groupCounts.design, '4/4');
  assert.equal(st.groupCounts.cad, '3/3');
  assert.equal(st.groupCounts.archive, '8/8');

  await settingsClick(page, '[data-set-tab-btn="behavior"]');
  await page.waitForTimeout(180);
  st = await getSettingsState(page);
  assert.equal(st.tab, 'behavior');
  assert.deepEqual(st.panelsVisible, ['behavior']);
  assert.equal(st.defaultMode, 'fixed');
  assert.equal(st.pdfMode, 'continuous');
  assert.equal(st.closeBackdrop, 'true');
  assert.equal(st.maxSize, '0');
  assert.equal(st.activePreset, '0');

  await settingsClick(page, '[data-set-tab-btn="config"]');
  await page.waitForTimeout(180);
  st = await getSettingsState(page);
  assert.equal(st.tab, 'config');
  assert.deepEqual(st.summary, {
    enabled: '已启用',
    domain: '全部域名',
    formats: '108 / 108 种',
    window: '居中弹窗',
    pdf: '连续多页',
    maxSize: '不限制'
  });

  // Arrow keys move between tabs when a tab is focused.
  await settingsEval(page, "sr.querySelector('[data-set-tab-btn=\"config\"]').focus(); return true;");
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(180);
  st = await getSettingsState(page);
  assert.equal(st.tab, 'behavior');
  assert.deepEqual(st.panelsVisible, ['behavior']);

  // Focus trap wraps from the last control in the active panel back to the first header control.
  await settingsClick(page, '[data-set-tab-btn="config"]');
  await page.waitForTimeout(180);
  await settingsEval(page, `
    const list = [...sr.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled])')]
      .filter((el) => !el.closest('[hidden]') && el.getClientRects().length > 0);
    list[list.length - 1].focus();
    return true;
  `);
  await page.keyboard.press('Tab');
  const wrapped = await settingsEval(page, "return { inside: sr.querySelector('.set-dialog').contains(sr.activeElement), label: sr.activeElement?.getAttribute('aria-label') || '' };");
  assert.equal(wrapped.inside, true);
  assert.equal(wrapped.label, '关闭设置');

  await closeSettings(page);
  const after = await page.evaluate(() => ({
    settings: !!document.querySelector('[data-web-attachment-settings]'),
    preview: !!document.querySelector('[data-web-attachment-preview]'),
    overflow: document.documentElement.style.overflow
  }));
  assert.deepEqual(after, { settings: false, preview: false, overflow: '' });
  await ctx.close();
});

await test('domain whitelist and blacklist settings: input validation, chips, host status and native fallback', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  await openSettings(page);
  await settingsClick(page, '[data-set-domain-mode="whitelist"]');
  await page.waitForTimeout(200);
  let st = await getSettingsState(page);
  assert.equal(st.domainMode, 'whitelist');
  assert.equal(st.domainEditorHidden, false);
  assert.equal(st.domainAllNoteHidden, true);
  assert.equal(st.domainLabel, '白名单域名');
  assert.equal(st.domainEmptyVisible, true);
  assert.equal(st.hostStatusOff, true);
  assert.ok(st.hostStatus.includes('未生效（不在白名单）'), st.hostStatus);

  await settingsSetValue(page, '[data-set-domain-input]', 'bad!token', 'input');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(220);
  st = await getSettingsState(page);
  assert.deepEqual(st.domainChips, []);
  assert.ok(st.toast.includes('未识别到有效域名'), st.toast);

  await settingsSetValue(
    page,
    '[data-set-domain-input]',
    'http://127.0.0.1:8080/abc\nhttps://Sub.Example.com/path, *.SZ.gov.cn 127.0.0.1',
    'input'
  );
  await settingsClick(page, '[data-set-domain-add]');
  await page.waitForTimeout(220);
  st = await getSettingsState(page);
  assert.deepEqual(st.domainChips, ['127.0.0.1', 'sub.example.com', '*.sz.gov.cn']);
  assert.equal(st.domainCount, '3 个域名');
  assert.equal(st.hostStatusOff, false);
  assert.ok(st.hostStatus.includes('已生效（命中白名单）'), st.hostStatus);
  let stored = await readStoredSettings(page);
  assert.deepEqual(stored.whitelist, ['127.0.0.1', 'sub.example.com', '*.sz.gov.cn']);
  assert.deepEqual(stored.blacklist, []);
  assert.equal(stored.domainMode, 'whitelist');

  await settingsClick(page, '[data-set-domain-remove="sub.example.com"]');
  await page.waitForTimeout(200);
  st = await getSettingsState(page);
  assert.deepEqual(st.domainChips, ['127.0.0.1', '*.sz.gov.cn']);
  assert.ok(st.toast.includes('已移除域名'), st.toast);
  stored = await readStoredSettings(page);
  assert.deepEqual(stored.whitelist, ['127.0.0.1', '*.sz.gov.cn']);

  await closeSettings(page);
  const preview = await openLink(page, '#pdf-title-noext');
  assert.equal(preview.state, 'content', 'whitelisted host should still intercept attachments');
  await closeModal(page);

  await openSettings(page);
  await settingsClick(page, '[data-set-domain-mode="blacklist"]');
  await page.waitForTimeout(200);
  st = await getSettingsState(page);
  assert.equal(st.domainMode, 'blacklist');
  assert.equal(st.domainLabel, '黑名单域名');
  assert.equal(st.domainEmptyVisible, true, 'blacklist list must stay separate from whitelist');
  assert.equal(st.hostStatusOff, false);
  assert.ok(st.hostStatus.includes('已生效（黑名单外）'), st.hostStatus);

  await settingsSetValue(page, '[data-set-domain-input]', '127.0.0.1', 'input');
  await settingsClick(page, '[data-set-domain-add]');
  await page.waitForTimeout(200);
  st = await getSettingsState(page);
  assert.deepEqual(st.domainChips, ['127.0.0.1']);
  assert.equal(st.hostStatusOff, true);
  assert.ok(st.hostStatus.includes('未生效（命中黑名单）'), st.hostStatus);
  stored = await readStoredSettings(page);
  assert.deepEqual(stored.whitelist, ['127.0.0.1', '*.sz.gov.cn']);
  assert.deepEqual(stored.blacklist, ['127.0.0.1']);
  await closeSettings(page);

  await injectNativeAnchor(page, { id: 'blocked-probe', href: '/about.html', text: '黑名单拦截测试.pdf' });
  await page.click('#blocked-probe');
  await page.waitForURL('**/about.html', { timeout: 5000 });
  const hosts = await page.evaluate(() => ({
    preview: !!document.querySelector('[data-web-attachment-preview]'),
    settings: !!document.querySelector('[data-web-attachment-settings]')
  }));
  assert.deepEqual(hosts, { preview: false, settings: false }, 'blacklisted host must use native browser click');
  await ctx.close();
});

await test('master switch pauses interception and format categories toggle individually, in groups and all at once', async () => {
  const paused = await openPage({ initSettings: { enabled: false } });
  await openSettings(paused.page);
  let pst = await getSettingsState(paused.page);
  assert.equal(pst.enabled, 'false');
  assert.equal(pst.pausedVisible, true);
  assert.equal(pst.hostStatusOff, true);
  assert.ok(pst.hostStatus.includes('未生效（已暂停）'), pst.hostStatus);
  await settingsClick(paused.page, '[data-set-enabled]');
  await paused.page.waitForTimeout(200);
  pst = await getSettingsState(paused.page);
  assert.equal(pst.enabled, 'true');
  assert.equal(pst.pausedVisible, false);
  assert.equal(pst.hostStatusOff, false);
  assert.ok(pst.hostStatus.includes('已生效'));
  assert.equal((await readStoredSettings(paused.page)).enabled, true);
  await settingsClick(paused.page, '[data-set-enabled]');
  await paused.page.waitForTimeout(200);
  pst = await getSettingsState(paused.page);
  assert.equal(pst.enabled, 'false');
  await closeSettings(paused.page);
  await injectNativeAnchor(paused.page, { id: 'paused-probe', href: '/about.html', text: '暂停测试.pdf' });
  await paused.page.click('#paused-probe');
  await paused.page.waitForURL('**/about.html', { timeout: 5000 });
  assert.equal(await paused.page.evaluate(() => !!document.querySelector('[data-web-attachment-preview]')), false);
  await paused.close();

  const ctx = await openPage();
  const { page } = ctx;
  await openSettings(page);
  await settingsClick(page, '[data-set-tab-btn="formats"]');
  await page.waitForTimeout(200);

  await settingsClick(page, '[data-set-format="pdf"]');
  await page.waitForTimeout(150);
  let st = await getSettingsState(page);
  assert.equal(st.enabledCount, '107');
  assert.equal(st.groupStates.pdf, 'false');
  assert.deepEqual(st.unpressedFormats, ['pdf']);

  await settingsClick(page, '[data-set-format-group="pdf"]');
  await page.waitForTimeout(150);
  st = await getSettingsState(page);
  assert.equal(st.enabledCount, '108');
  assert.equal(st.groupStates.pdf, 'true');

  await settingsClick(page, '[data-set-format-group="ppt"]');
  await page.waitForTimeout(150);
  st = await getSettingsState(page);
  assert.equal(st.enabledCount, '97');
  assert.equal(st.groupStates.ppt, 'false');
  assert.equal(st.groupCounts.ppt, '0/11');
  const pptExts = ['pptx', 'pptm', 'ppsx', 'ppsm', 'potx', 'potm', 'ppt', 'pps', 'pot', 'dps', 'dpt'];
  assert.ok(pptExts.every((ext) => st.unpressedFormats.includes(ext)));

  await settingsClick(page, '[data-set-format="pptx"]');
  await page.waitForTimeout(150);
  st = await getSettingsState(page);
  assert.equal(st.enabledCount, '98');
  assert.equal(st.groupStates.ppt, 'mixed');
  assert.equal(st.groupCounts.ppt, '1/11');

  await settingsClick(page, '[data-set-format-group="ppt"]');
  await page.waitForTimeout(150);
  st = await getSettingsState(page);
  assert.equal(st.enabledCount, '108');
  assert.equal(st.groupStates.ppt, 'true');

  await settingsClick(page, '[data-set-all-formats="off"]');
  await page.waitForTimeout(170);
  st = await getSettingsState(page);
  assert.equal(st.enabledCount, '0');
  assert.equal(st.enabledIsZero, true);
  assert.equal(st.meterWidth, '0%');
  assert.ok(Object.values(st.groupStates).every((value) => value === 'false'));
  assert.equal(st.pressedFormats.length, 0);
  assert.equal(st.unpressedFormats.length, 108);

  await settingsClick(page, '[data-set-all-formats="on"]');
  await page.waitForTimeout(170);
  st = await getSettingsState(page);
  assert.equal(st.enabledCount, '108');
  assert.equal(st.meterWidth, '100%');

  await settingsClick(page, '[data-set-format="docx"]');
  await page.waitForTimeout(160);
  st = await getSettingsState(page);
  assert.equal(st.enabledCount, '107');
  assert.equal(st.groupStates.word, 'mixed');
  assert.deepEqual(st.unpressedFormats, ['docx']);
  await closeSettings(page);

  const stored = await readStoredSettings(page);
  assert.equal(stored.formats.docx, false);
  assert.equal(stored.formats.pdf, true);

  const pdf = await openLink(page, '#pdf-title-noext');
  assert.equal(pdf.state, 'content', 'formats that stay enabled should still preview');
  await closeModal(page);

  await injectNativeAnchor(page, { id: 'docx-native', href: '/about.html', text: '被禁用格式.docx' });
  await page.click('#docx-native');
  await page.waitForURL('**/about.html', { timeout: 5000 });
  assert.equal(await page.evaluate(() => !!document.querySelector('[data-web-attachment-preview]')), false, 'disabled docx should use native browser click');
  await ctx.close();
});

await test('behavior defaults apply to new previews: fullscreen, single-page PDF and backdrop click option', async () => {
  const ctx = await openPage({ initSettings: { enabled: true, defaultMode: 'fullscreen', pdfMode: 'single', closeOnBackdrop: false } });
  const { page } = ctx;
  await openSettings(page);
  await settingsClick(page, '[data-set-tab-btn="behavior"]');
  await page.waitForTimeout(200);
  let st = await getSettingsState(page);
  assert.equal(st.defaultMode, 'fullscreen');
  assert.equal(st.pdfMode, 'single');
  assert.equal(st.closeBackdrop, 'false');
  assert.equal(st.maxSize, '0');

  await settingsClick(page, '[data-set-max-preset="100"]');
  await page.waitForTimeout(160);
  st = await getSettingsState(page);
  assert.equal(st.maxSize, '100');
  assert.equal(st.activePreset, '100');
  await settingsSetValue(page, '[data-set-max-size]', '25', 'change');
  await page.waitForTimeout(160);
  st = await getSettingsState(page);
  assert.equal(st.maxSize, '25');
  assert.equal(st.activePreset, '');
  await settingsSetValue(page, '[data-set-max-size]', '0', 'change');
  await page.waitForTimeout(160);
  st = await getSettingsState(page);
  assert.equal(st.maxSize, '0');
  assert.equal(st.activePreset, '0');
  await closeSettings(page);

  await page.click('#pdf-title-noext');
  await page.waitForFunction(() => document.querySelector('[data-web-attachment-preview]')?.shadowRoot?.querySelector('.ap-root')?.dataset.state === 'content', null, { timeout: 15000 });
  await page.waitForTimeout(750);
  let ps = await getState(page);
  assert.equal(ps.state, 'content');
  assert.equal(ps.mode, 'fullscreen');
  assert.equal(ps.modeLabel, '退出全屏');
  assert.deepEqual(
    { x: Math.round(ps.dialogRect.x), y: Math.round(ps.dialogRect.y), w: Math.round(ps.dialogRect.w), h: Math.round(ps.dialogRect.h) },
    { x: 0, y: 0, w: 1440, h: 900 }
  );

  let info = await pdfInfo(page);
  assert.equal(info.mode, 'single', 'PDF should open in single-page mode when configured');
  assert.equal(info.activeSeg, '单页');
  assert.deepEqual(info.displays, ['block', 'none']);
  assert.deepEqual(info.current, [true, false]);
  assert.equal(info.rendered[0], true);
  assert.equal(info.input, '1');
  const cover = await countCanvasPixels(page, 'cover', 0);
  assert.ok(cover.count > 500, `first page should be painted in single mode, got ${cover.count}`);

  await shadowEval(page, "sr.querySelector('.ap-dialog').focus(); return true;");
  await page.keyboard.press('ArrowRight');
  await waitPdfInput(page, '2');
  await page.waitForTimeout(650);
  info = await pdfInfo(page);
  assert.equal(info.mode, 'single');
  assert.deepEqual(info.displays, ['none', 'block']);
  assert.deepEqual(info.current, [false, true]);
  assert.equal(info.rendered[1], true);

  await shadowEval(page, "sr.querySelector('[data-ap-mode-btn]').click(); return true;");
  await page.waitForTimeout(450);
  ps = await getState(page);
  assert.equal(ps.mode, 'fixed');
  await page.mouse.click(20, 20);
  await page.waitForTimeout(280);
  assert.equal(
    await page.evaluate(() => !!document.querySelector('[data-web-attachment-preview]')),
    true,
    'clicking the backdrop must not close when closeOnBackdrop is disabled'
  );
  await closeModal(page);
  await ctx.close();

  const ctx2 = await openPage();
  await ctx2.page.click('#pdf-title-noext');
  await ctx2.page.waitForFunction(() => document.querySelector('[data-web-attachment-preview]')?.shadowRoot?.querySelector('.ap-root')?.dataset.state === 'content', null, { timeout: 15000 });
  await ctx2.page.waitForTimeout(650);
  await ctx2.page.mouse.click(20, 20);
  await ctx2.page.waitForFunction(() => !document.querySelector('[data-web-attachment-preview]'), null, { timeout: 3000 });
  assert.equal(await ctx2.page.evaluate(() => !!document.querySelector('[data-web-attachment-preview]')), false, 'backdrop click should close by default');
  await ctx2.close();
});

await test('large-file limit shows error with download and settings shortcut; retry succeeds after raising the limit', async () => {
  const ctx = await openPage({ initSettings: { maxFileSizeMB: 0.1 } });
  const { page } = ctx;
  await page.click('#pptx-sample');
  await page.waitForFunction(() => document.querySelector('[data-web-attachment-preview]')?.shadowRoot?.querySelector('.ap-root')?.dataset.state === 'error', null, { timeout: 15000 });
  await page.waitForTimeout(220);
  let st = await getState(page);
  assert.equal(st.state, 'error');
  assert.equal(st.errorTitle, '文件过大，已跳过在线预览');
  assert.ok(st.errorMessage.includes('0.1 MB') && st.errorMessage.includes('超过'), st.errorMessage);
  assert.deepEqual(st.errorActions, ['下载附件', '调整预览上限', '重试']);
  assert.equal(st.downloadDisabled, false);
  assert.equal(st.title, '2026 年度产品规划.pptx');
  assert.equal(st.saveName, '2026 年度产品规划.pptx');
  const dl = await clickDownloadAndRead(page);
  assert.equal(dl.suggested, '2026 年度产品规划.pptx');
  assert.ok(dl.bytes.equals(fixture('sample.pptx')));

  await shadowEval(page, `
    const btn = [...sr.querySelectorAll('[data-ap-error-actions] button')].find((b) => b.textContent.includes('调整预览上限'));
    btn.click();
    return true;
  `);
  await page.waitForFunction(() => !!document.querySelector('[data-web-attachment-settings]'), null, { timeout: 5000 });
  await page.waitForTimeout(320);
  let ss = await getSettingsState(page);
  assert.equal(ss.tab, 'behavior');
  assert.equal(ss.maxSize, '0.1');

  await settingsSetValue(page, '[data-set-max-size]', '5', 'input');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(220);
  ss = await getSettingsState(page);
  assert.equal(ss.maxSize, '5');
  assert.equal((await readStoredSettings(page)).maxFileSizeMB, 5);

  await closeSettings(page);
  st = await getState(page);
  assert.equal(st.state, 'error', 'closing settings with Escape must keep the preview modal open');
  assert.equal(st.errorTitle, '文件过大，已跳过在线预览');

  await shadowEval(page, `
    const btn = [...sr.querySelectorAll('[data-ap-error-actions] button')].find((b) => b.textContent.trim() === '重试');
    btn.click();
    return true;
  `);
  await page.waitForFunction(() => document.querySelector('[data-web-attachment-preview]')?.shadowRoot?.querySelector('.ap-root')?.dataset.state === 'content', null, { timeout: 25000 });
  await page.waitForTimeout(750);
  st = await getState(page);
  assert.equal(st.state, 'content');
  assert.equal(st.hasPptx, true);
  await closeModal(page);
  await ctx.close();
});

await test('disabled sniffed format shows format notice; enabling it from settings and retrying previews normally', async () => {
  const ctx = await openPage({ initSettings: { formats: { txt: false } } });
  const { page } = ctx;
  await page.click('#txt-link');
  await page.waitForFunction(() => document.querySelector('[data-web-attachment-preview]')?.shadowRoot?.querySelector('.ap-root')?.dataset.state === 'error', null, { timeout: 15000 });
  await page.waitForTimeout(220);
  let st = await getState(page);
  assert.equal(st.state, 'error');
  assert.equal(st.errorTitle, '该文件格式的在线预览已关闭');
  assert.ok(st.errorMessage.includes('文本文件') && st.errorMessage.includes('.txt'), st.errorMessage);
  assert.deepEqual(st.errorActions, ['下载附件', '打开格式设置', '重试', '在新标签页打开']);
  assert.equal(st.downloadDisabled, false);
  assert.equal(st.title, '会议纪要.txt');
  assert.equal(st.saveName, '会议纪要.txt');
  const dl = await clickDownloadAndRead(page);
  assert.equal(dl.suggested, '会议纪要.txt');
  assert.ok(dl.bytes.equals(fixture('notes.txt')));

  await shadowEval(page, `
    const btn = [...sr.querySelectorAll('[data-ap-error-actions] button')].find((b) => b.textContent.includes('打开格式设置'));
    btn.click();
    return true;
  `);
  await page.waitForFunction(() => !!document.querySelector('[data-web-attachment-settings]'), null, { timeout: 5000 });
  await page.waitForTimeout(320);
  let ss = await getSettingsState(page);
  assert.equal(ss.tab, 'formats');
  assert.equal(ss.enabledCount, '107');
  assert.deepEqual(ss.unpressedFormats, ['txt']);

  await settingsClick(page, '[data-set-format="txt"]');
  await page.waitForTimeout(180);
  ss = await getSettingsState(page);
  assert.equal(ss.enabledCount, '108');
  assert.deepEqual(ss.unpressedFormats, []);
  await closeSettings(page);

  st = await getState(page);
  assert.equal(st.state, 'error');
  await shadowEval(page, `
    const btn = [...sr.querySelectorAll('[data-ap-error-actions] button')].find((b) => b.textContent.trim() === '重试');
    btn.click();
    return true;
  `);
  await page.waitForFunction(() => document.querySelector('[data-web-attachment-preview]')?.shadowRoot?.querySelector('.ap-root')?.dataset.state === 'content', null, { timeout: 12000 });
  await page.waitForTimeout(300);
  st = await getState(page);
  assert.equal(st.state, 'content');
  assert.equal(st.hasText, true);
  const text = await shadowEval(page, "return sr.querySelector('.ap-text-pre')?.textContent || '';");
  assert.ok(text.length > 0);
  await closeModal(page);
  await ctx.close();
});

console.log('\n[13] Settings JSON import/export, persistence and reset');

await test('export JSON file/copy, paste import, validation errors, file import, reload persistence and two-step reset', async () => {
  const seed = {
    enabled: false,
    domainMode: 'whitelist',
    whitelist: ['example.com', '*.sz.gov.cn'],
    blacklist: ['blocked.example'],
    formats: { pdf: false, docx: false },
    defaultMode: 'fullscreen',
    pdfMode: 'single',
    maxFileSizeMB: 50,
    closeOnBackdrop: false
  };
  const ctx = await openPage({ initSettings: seed });
  const { page } = ctx;
  await openSettings(page);
  let st = await getSettingsState(page);
  assert.equal(st.enabled, 'false');
  assert.equal(st.pausedVisible, true);
  assert.equal(st.domainMode, 'whitelist');
  assert.deepEqual(st.domainChips, ['example.com', '*.sz.gov.cn']);
  assert.equal(st.hostStatusOff, true);
  assert.ok(st.hostStatus.includes('未生效（已暂停）'), st.hostStatus);

  await settingsClick(page, '[data-set-tab-btn="formats"]');
  await page.waitForTimeout(170);
  st = await getSettingsState(page);
  assert.equal(st.enabledCount, '106');
  assert.deepEqual([...st.unpressedFormats].sort(), ['docx', 'pdf']);

  await settingsClick(page, '[data-set-tab-btn="behavior"]');
  await page.waitForTimeout(170);
  st = await getSettingsState(page);
  assert.equal(st.defaultMode, 'fullscreen');
  assert.equal(st.pdfMode, 'single');
  assert.equal(st.closeBackdrop, 'false');
  assert.equal(st.maxSize, '50');
  assert.equal(st.activePreset, '50');

  await settingsClick(page, '[data-set-tab-btn="config"]');
  await page.waitForTimeout(170);
  st = await getSettingsState(page);
  assert.deepEqual(st.summary, {
    enabled: '已暂停',
    domain: '白名单（2 个）',
    formats: '106 / 108 种',
    window: '全屏弹窗',
    pdf: '单页模式',
    maxSize: '50 MB'
  });

  const downloadPromise = page.waitForEvent('download', { timeout: 10000 });
  await settingsClick(page, '[data-set-export-file]');
  const download = await downloadPromise;
  assert.equal(download.suggestedFilename(), 'attachment-preview-settings.json');
  const exported = JSON.parse(readFileSync(await download.path(), 'utf8'));
  assert.equal(exported.app, 'web-attachment-preview');
  assert.equal(exported.schemaVersion, 1);
  assert.ok(!Number.isNaN(Date.parse(exported.exportedAt)));
  assert.equal(exported.settings.enabled, false);
  assert.equal(exported.settings.domainMode, 'whitelist');
  assert.deepEqual(exported.settings.whitelist, ['example.com', '*.sz.gov.cn']);
  assert.deepEqual(exported.settings.blacklist, ['blocked.example']);
  assert.equal(exported.settings.formats.pdf, false);
  assert.equal(exported.settings.formats.docx, false);
  assert.equal(exported.settings.formats.xlsx, true);
  assert.equal(exported.settings.defaultMode, 'fullscreen');
  assert.equal(exported.settings.pdfMode, 'single');
  assert.equal(exported.settings.maxFileSizeMB, 50);
  assert.equal(exported.settings.closeOnBackdrop, false);

  await ctx.context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await settingsClick(page, '[data-set-copy-json]');
  await page.waitForTimeout(280);
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  const copied = JSON.parse(clipboard);
  assert.equal(copied.app, 'web-attachment-preview');
  assert.equal(copied.settings.defaultMode, 'fullscreen');
  st = await getSettingsState(page);
  assert.ok(st.toast.includes('已复制配置 JSON'), st.toast);

  const imported = {
    enabled: true,
    domainMode: 'blacklist',
    whitelist: ['keep.example'],
    blacklist: ['blocked.example'],
    formats: { docx: false, txt: false },
    defaultMode: 'fixed',
    pdfMode: 'continuous',
    maxFileSizeMB: 0,
    closeOnBackdrop: true
  };
  await settingsSetValue(
    page,
    '[data-set-json]',
    JSON.stringify({ app: 'web-attachment-preview', schemaVersion: 1, exportedAt: new Date().toISOString(), settings: imported }),
    'input'
  );
  await settingsClick(page, '[data-set-apply-json]');
  await page.waitForTimeout(260);
  st = await getSettingsState(page);
  assert.equal(st.jsonValue, '');
  assert.equal(st.toast, '粘贴的配置已应用');
  assert.deepEqual(st.summary, {
    enabled: '已启用',
    domain: '黑名单（1 个）',
    formats: '106 / 108 种',
    window: '居中弹窗',
    pdf: '连续多页',
    maxSize: '不限制'
  });
  let stored = await readStoredSettings(page);
  assert.equal(stored.enabled, true);
  assert.equal(stored.domainMode, 'blacklist');
  assert.deepEqual(stored.whitelist, ['keep.example']);
  assert.deepEqual(stored.blacklist, ['blocked.example']);
  assert.equal(stored.formats.docx, false);
  assert.equal(stored.formats.txt, false);
  assert.equal(stored.formats.pdf, true);

  await settingsSetValue(page, '[data-set-json]', '{ not valid json', 'input');
  await settingsClick(page, '[data-set-apply-json]');
  await page.waitForTimeout(220);
  st = await getSettingsState(page);
  assert.ok(st.importError.includes('JSON 格式不正确'), st.importError);
  assert.ok(st.toast.includes('导入失败'), st.toast);
  stored = await readStoredSettings(page);
  assert.equal(stored.defaultMode, 'fixed', 'invalid import must not change saved settings');
  await settingsClick(page, '[data-set-clear-json]');
  await page.waitForTimeout(160);
  st = await getSettingsState(page);
  assert.equal(st.jsonValue, '');
  assert.equal(st.importError, '');

  const fileConfig = {
    enabled: true,
    domainMode: 'whitelist',
    whitelist: ['persist.example.com'],
    blacklist: [],
    formats: { xlsx: false },
    defaultMode: 'fullscreen',
    pdfMode: 'single',
    maxFileSizeMB: 12,
    closeOnBackdrop: false
  };
  const filePayload = JSON.stringify({ app: 'web-attachment-preview', schemaVersion: 1, settings: fileConfig }, null, 2);
  await page.locator('[data-web-attachment-settings] [data-set-file]').setInputFiles({
    name: 'my-settings.json',
    mimeType: 'application/json',
    buffer: Buffer.from(filePayload, 'utf8')
  });
  await page.waitForTimeout(400);
  st = await getSettingsState(page);
  assert.ok(st.toast.includes('文件「my-settings.json」已应用'), st.toast);
  assert.deepEqual(st.summary, {
    enabled: '已启用',
    domain: '白名单（1 个）',
    formats: '107 / 108 种',
    window: '全屏弹窗',
    pdf: '单页模式',
    maxSize: '12 MB'
  });
  await closeSettings(page);

  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(480);
  await openSettings(page);
  st = await getSettingsState(page);
  assert.equal(st.enabled, 'true');
  assert.equal(st.domainMode, 'whitelist');
  assert.deepEqual(st.domainChips, ['persist.example.com']);
  await settingsClick(page, '[data-set-tab-btn="formats"]');
  await page.waitForTimeout(170);
  st = await getSettingsState(page);
  assert.equal(st.enabledCount, '107');
  assert.deepEqual(st.unpressedFormats, ['xlsx']);
  await settingsClick(page, '[data-set-tab-btn="config"]');
  await page.waitForTimeout(170);

  await settingsClick(page, '[data-set-reset]');
  await page.waitForTimeout(160);
  st = await getSettingsState(page);
  assert.equal(st.resetArmed, true);
  assert.ok(st.resetLabel.includes('再次点击确认恢复默认'), st.resetLabel);
  assert.equal((await readStoredSettings(page)).defaultMode, 'fullscreen', 'first reset click must only arm confirmation');
  await settingsClick(page, '[data-set-reset]');
  await page.waitForTimeout(260);
  st = await getSettingsState(page);
  assert.equal(st.resetArmed, false);
  assert.equal(st.toast, '已恢复默认设置');
  assert.deepEqual(st.summary, {
    enabled: '已启用',
    domain: '全部域名',
    formats: '108 / 108 种',
    window: '居中弹窗',
    pdf: '连续多页',
    maxSize: '不限制'
  });
  const defaultsStored = await readStoredSettings(page);
  assert.equal(defaultsStored.domainMode, 'all');
  assert.deepEqual(defaultsStored.whitelist, []);
  assert.deepEqual(defaultsStored.blacklist, []);
  assert.equal(defaultsStored.defaultMode, 'fixed');
  assert.equal(defaultsStored.pdfMode, 'continuous');
  assert.equal(defaultsStored.maxFileSizeMB, 0);
  assert.equal(defaultsStored.closeOnBackdrop, true);
  assert.ok(Object.values(defaultsStored.formats).every((value) => value === true));
  await closeSettings(page);
  await ctx.close();
});

console.log('\n[14] Settings integration, CSP and mobile layout');

await test('preview header settings button layers above the modal; Escape, F shortcut and focus restore stay isolated', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  await page.click('#pdf-title-noext');
  await page.waitForFunction(() => document.querySelector('[data-web-attachment-preview]')?.shadowRoot?.querySelector('.ap-root')?.dataset.state === 'content', null, { timeout: 15000 });
  await page.waitForTimeout(700);

  const visible = await shadowEval(page, "const b = sr.querySelector('[data-ap-settings-btn]'); return !!b && !b.hidden && b.getClientRects().length > 0;");
  assert.equal(visible, true, 'settings button must be visible in the preview header');

  await shadowEval(page, "const b = sr.querySelector('[data-ap-settings-btn]'); b.focus(); b.click(); return true;");
  await page.waitForFunction(() => !!document.querySelector('[data-web-attachment-settings]'), null, { timeout: 5000 });
  await page.waitForTimeout(320);
  const ps = await getState(page);
  assert.equal(ps.state, 'content');
  assert.equal(ps.hostCount, 1);
  const layer = await page.evaluate(() => {
    const top = document.elementFromPoint(720, 450);
    return {
      preview: !!document.querySelector('[data-web-attachment-preview]'),
      settings: !!document.querySelector('[data-web-attachment-settings]'),
      topTag: top?.tagName || '',
      topIsSettings: !!top?.hasAttribute('data-web-attachment-settings')
    };
  });
  assert.equal(layer.preview, true);
  assert.equal(layer.settings, true);
  assert.equal(layer.topIsSettings, true, `settings panel should sit above preview, got ${layer.topTag}`);

  await settingsEval(page, "sr.querySelector('[data-set-tab-btn=\"general\"]').focus(); return true;");
  await page.keyboard.press('f');
  await page.waitForTimeout(200);
  assert.equal((await getState(page)).mode, 'fixed', 'F shortcut must not reach the preview while settings is open');

  await closeSettings(page);
  let after = await getState(page);
  assert.equal(after.state, 'content');
  assert.equal(after.mode, 'fixed');
  const focusInfo = await shadowEval(page, "return { onSettingsBtn: !!sr.activeElement?.matches?.('[data-ap-settings-btn]'), activeTag: sr.activeElement?.tagName || '' };");
  assert.equal(focusInfo.onSettingsBtn, true, `focus should return to the header settings button, got ${focusInfo.activeTag}`);

  await page.keyboard.press('f');
  await page.waitForTimeout(450);
  after = await getState(page);
  assert.equal(after.mode, 'fullscreen', 'preview shortcut should work again after closing settings');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('[data-web-attachment-preview]'), null, { timeout: 4000 });
  assert.equal(await page.evaluate(() => !!document.querySelector('[data-web-attachment-settings]')), false);
  assert.equal(await page.evaluate(() => document.documentElement.style.overflow), '');
  await ctx.close();
});

await test('settings panel styles work under strict CSP and the layout stays usable on a 390px viewport', async () => {
  const csp = await openPage({ url: `${BASE}/csp.html` });
  await openSettings(csp.page);
  await csp.page.waitForTimeout(320);
  let st = await getSettingsState(csp.page);
  assert.equal(st.tab, 'general');
  assert.equal(st.style.radius, '20px');
  assert.equal(st.style.bg, 'rgb(255, 255, 255)');
  assert.ok(st.style.adopted >= 1);
  await settingsClick(csp.page, '[data-set-tab-btn="formats"]');
  await csp.page.waitForTimeout(180);
  st = await getSettingsState(csp.page);
  assert.equal(st.visibleFormatCards, 11);
  assert.ok(!csp.logs.some((line) => /Content Security Policy/i.test(line)), `CSP violations: ${csp.logs.join('\n')}`);
  await closeSettings(csp.page);
  await csp.close();

  const mobile = await openPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await openSettings(mobile.page);
  await mobile.page.waitForTimeout(340);
  st = await getSettingsState(mobile.page);
  assert.deepEqual(st.dialogRect, { x: 10, y: 10, w: 370, h: 824 });
  assert.ok(st.mainOverflowX <= 0, `settings main overflows horizontally: ${st.mainOverflowX}`);
  assert.ok(st.dialogOverflowX <= 0, `settings dialog overflows horizontally: ${st.dialogOverflowX}`);
  const navInfo = await settingsEval(mobile.page, `
    const nav = sr.querySelector('.set-nav');
    const nr = nav.getBoundingClientRect();
    return {
      left: Math.round(nr.left), right: Math.round(nr.right), top: Math.round(nr.top),
      scrollable: nav.scrollWidth >= nav.clientWidth,
      tabs: [...sr.querySelectorAll('[data-set-tab-btn]')].map((el) => {
        const r = el.getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top) };
      })
    };
  `);
  assert.ok(navInfo.left >= 0 && navInfo.right <= 390 && navInfo.top > 0, JSON.stringify(navInfo));
  assert.equal(navInfo.tabs.length, 4);
  assert.ok(navInfo.tabs.every((tab) => tab.w > 40 && tab.h > 24 && tab.top >= navInfo.top), JSON.stringify(navInfo.tabs));
  await settingsEval(mobile.page, "const b = sr.querySelector('[data-set-tab-btn=\"formats\"]'); b.scrollIntoView({ inline: 'center' }); b.click(); return true;");
  await mobile.page.waitForTimeout(220);
  st = await getSettingsState(mobile.page);
  assert.equal(st.tab, 'formats');
  assert.equal(st.visibleFormatCards, 11);
  assert.ok(st.mainOverflowX <= 0, `formats panel overflows horizontally: ${st.mainOverflowX}`);
  await settingsEval(mobile.page, "const b = sr.querySelector('[data-set-tab-btn=\"behavior\"]'); b.scrollIntoView({ inline: 'center' }); b.click(); return true;");
  await mobile.page.waitForTimeout(220);
  st = await getSettingsState(mobile.page);
  assert.equal(st.tab, 'behavior');
  assert.ok(st.mainOverflowX <= 0, `behavior panel overflows horizontally: ${st.mainOverflowX}`);
  await closeSettings(mobile.page);
  await mobile.close();
});

// ---------------------------------------------------------------------------
console.log('\n[15] Regression: normal navigation links and quick domain suggestions');

await test('article links near attachments are not misidentified while the attachment link still previews', async () => {
  const ctx = await openPage();
  const { page } = ctx;
  const nativeLinks = ['#article-nav-html', '#article-nav-route', '#article-generic', '#article-brand-title', '#article-domain-ai'];
  let expectedClicks = 0;
  for (const selector of nativeLinks) {
    await page.click(selector);
    await page.waitForTimeout(160);
    expectedClicks += 1;
    const state = await page.evaluate(() => ({
      preview: !!document.querySelector('[data-web-attachment-preview]'),
      settings: !!document.querySelector('[data-web-attachment-settings]'),
      clicks: window.__nativeNavClicks || 0
    }));
    assert.equal(state.preview, false, `${selector} must stay a normal navigation link`);
    assert.equal(state.settings, false);
    assert.equal(state.clicks, expectedClicks, `${selector} should receive the native click`);
  }

  const st = await openLink(page, '#article-attachment');
  assert.equal(st.state, 'content');
  assert.equal(st.title, '项目申报基本条件.docx');
  assert.equal(st.saveName, '项目申报基本条件.docx');
  await closeModal(page);
  await ctx.close();
});

await test('settings quick-add inserts the current wildcard or exact hostname into the active list', async () => {
  const local = await openPage();
  await openSettings(local.page);
  await settingsClick(local.page, '[data-set-domain-mode="whitelist"]');
  await local.page.waitForTimeout(180);
  let ls = await getSettingsState(local.page);
  assert.equal(ls.quickWildcardHidden, true, 'IP localhost has no wildcard suggestion');
  assert.equal(ls.quickCurrentHidden, false);
  assert.equal(ls.quickCurrentRule, '127.0.0.1');
  assert.ok(ls.quickCurrentLabel.includes('127.0.0.1'), ls.quickCurrentLabel);
  await settingsClick(local.page, '[data-set-add-current]');
  await local.page.waitForTimeout(200);
  ls = await getSettingsState(local.page);
  assert.deepEqual(ls.domainChips, ['127.0.0.1']);
  assert.equal(ls.hostStatusOff, false);
  await closeSettings(local.page);
  await local.close();

  const wctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await wctx.addInitScript({ content: gmMockScript });
  const wpage = await wctx.newPage();
  await wpage.addInitScript({ path: userscriptPath });
  const origin = 'http://wm.misrivers.test';
  await wctx.route(`${origin}/**`, (route) => route.fulfill({
    status: 200,
    contentType: 'text/html; charset=utf-8',
    body: '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>测试页</title></head><body><a id="fake-pdf" href="/files/abc123.pdf">测试附件.pdf</a></body></html>'
  }));
  await wpage.goto(`${origin}/cyzc/szsj/kcw/55881.html/`, { waitUntil: 'load' });
  await wpage.waitForTimeout(500);
  await openSettings(wpage);
  await settingsClick(wpage, '[data-set-domain-mode="whitelist"]');
  await wpage.waitForTimeout(200);
  let ws = await getSettingsState(wpage);
  assert.equal(ws.quickWildcardHidden, false);
  assert.equal(ws.quickWildcardRule, '*.misrivers.test');
  assert.ok(ws.quickWildcardLabel.includes('*.misrivers.test'), ws.quickWildcardLabel);
  assert.equal(ws.quickCurrentRule, 'wm.misrivers.test');
  assert.equal(ws.hostStatusOff, true);
  assert.ok(ws.hostStatus.includes('wm.misrivers.test') && ws.hostStatus.includes('未生效'), ws.hostStatus);

  await settingsClick(wpage, '[data-set-add-wildcard]');
  await wpage.waitForTimeout(220);
  ws = await getSettingsState(wpage);
  assert.deepEqual(ws.domainChips, ['*.misrivers.test']);
  assert.equal(ws.hostStatusOff, false);
  assert.ok(ws.hostStatus.includes('已生效（命中白名单）'), ws.hostStatus);
  const stored = await readStoredSettings(wpage);
  assert.deepEqual(stored.whitelist, ['*.misrivers.test']);

  await settingsClick(wpage, '[data-set-add-wildcard]');
  await wpage.waitForTimeout(180);
  ws = await getSettingsState(wpage);
  assert.deepEqual(ws.domainChips, ['*.misrivers.test']);
  assert.ok(ws.toast.includes('已在白名单中'), ws.toast);
  await closeSettings(wpage);
  await wctx.close();
});

console.log('\n[16] New formats: code, design, CAD and archives');

await test('code and config files render with line numbers, syntax tokens, wrap and copy controls', async () => {
  const ctx = await openPage();
  const { page } = ctx;

  let st = await openLink(page, '#code-js');
  assert.equal(st.state, 'content');
  assert.equal(st.title, 'app.js');
  assert.equal(st.saveName, 'app.js');
  assert.equal(st.iconShort, 'JS');
  let info = await shadowEval(page, `
    const root = sr.querySelector('.ap-code-viewer');
    return {
      hasRoot: !!root,
      lang: sr.querySelector('.ap-code-lang')?.textContent.trim() || '',
      stats: sr.querySelector('.ap-code-stats')?.textContent || '',
      lines: sr.querySelectorAll('.ap-code-line').length,
      firstNo: sr.querySelector('.ap-code-no')?.textContent || '',
      keywords: sr.querySelectorAll('.ap-tok-keyword').length,
      strings: sr.querySelectorAll('.ap-tok-string').length,
      comments: sr.querySelectorAll('.ap-tok-comment').length,
      text: sr.querySelector('.ap-code-lines')?.textContent || '',
      wrapPressed: sr.querySelector('.ap-code-tool[aria-pressed]')?.getAttribute('aria-pressed') || '',
      whiteSpace: sr.querySelector('.ap-code-text') ? getComputedStyle(sr.querySelector('.ap-code-text')).whiteSpace : '',
      wrapClass: root?.classList.contains('ap-code-wrap') || false
    };
  `);
  assert.equal(info.hasRoot, true);
  assert.equal(info.lang, 'JavaScript');
  assert.match(info.stats, /行/);
  assert.ok(info.lines > 25, `lines=${info.lines}`);
  assert.equal(info.firstNo, '1');
  assert.ok(info.keywords >= 4, `keywords=${info.keywords}`);
  assert.ok(info.strings >= 2, `strings=${info.strings}`);
  assert.ok(info.comments >= 1, `comments=${info.comments}`);
  assert.ok(info.text.includes('requestJson') && info.text.includes('重试'));
  assert.equal(info.wrapPressed, 'false');
  assert.equal(info.whiteSpace, 'pre');

  await shadowEval(page, "sr.querySelector('.ap-code-tool[aria-pressed]').click(); return true;");
  await page.waitForTimeout(160);
  const wrapped = await shadowEval(page, `
    const root = sr.querySelector('.ap-code-viewer');
    return {
      cls: root.classList.contains('ap-code-wrap'),
      pressed: sr.querySelector('.ap-code-tool[aria-pressed]').getAttribute('aria-pressed'),
      ws: getComputedStyle(sr.querySelector('.ap-code-text')).whiteSpace
    };
  `);
  assert.equal(wrapped.cls, true);
  assert.equal(wrapped.pressed, 'true');
  assert.equal(wrapped.ws, 'pre-wrap');

  await ctx.context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await shadowEval(page, "const btns = [...sr.querySelectorAll('.ap-code-tool')]; btns[btns.length - 1].click(); return true;");
  await page.waitForTimeout(260);
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(copied.includes('export async function requestJson') && copied.includes('emptyValue = null'));
  const copyUi = await shadowEval(page, "const btns = [...sr.querySelectorAll('.ap-code-tool')]; return { text: btns[btns.length - 1].textContent.trim(), ok: btns[btns.length - 1].classList.contains('is-ok') };");
  assert.ok(copyUi.text.includes('已复制'), copyUi.text);
  assert.equal(copyUi.ok, true);
  await closeModal(page);

  st = await openLink(page, '#code-py');
  assert.equal(st.state, 'content');
  assert.equal(st.title, 'sample.py');
  assert.equal(st.iconShort, 'PY');
  info = await shadowEval(page, "return { lang: sr.querySelector('.ap-code-lang')?.textContent.trim() || '', keywords: sr.querySelectorAll('.ap-tok-keyword').length, strings: sr.querySelectorAll('.ap-tok-string').length, comments: sr.querySelectorAll('.ap-tok-comment').length, lines: sr.querySelectorAll('.ap-code-line').length, text: sr.querySelector('.ap-code-lines')?.textContent || '' };");
  assert.equal(info.lang, 'Python');
  assert.ok(info.lines > 20, `lines=${info.lines}`);
  assert.ok(info.keywords >= 5, `keywords=${info.keywords}`);
  assert.ok(info.strings >= 3, `strings=${info.strings}`);
  assert.ok(info.comments >= 1, `comments=${info.comments}`);
  assert.ok(info.text.includes('RecordCleaner'));
  await closeModal(page);

  st = await openLink(page, '#code-html');
  assert.equal(st.state, 'content', `HTML attachment should preview source, got ${st.errorTitle} ${st.errorMessage}`);
  assert.equal(st.title, 'index.html');
  assert.equal(st.saveName, 'index.html');
  assert.equal(st.iconShort, 'HTML');
  info = await shadowEval(page, "const tags = sr.querySelectorAll('.ap-tok-keyword'); return { lang: sr.querySelector('.ap-code-lang')?.textContent.trim() || '', tags: tags.length, tagText: tags[0]?.textContent || '', attrs: sr.querySelectorAll('.ap-tok-attr').length, comments: sr.querySelectorAll('.ap-tok-comment').length, text: sr.querySelector('.ap-code-lines')?.textContent || '' };");
  assert.equal(info.lang, 'HTML');
  assert.ok(info.tags >= 5, `tags=${info.tags}`);
  assert.ok(info.tagText.includes('html'), info.tagText);
  assert.ok(info.attrs >= 2, `attrs=${info.attrs}`);
  assert.ok(info.comments >= 1, `comments=${info.comments}`);
  assert.ok(info.text.includes('网页附件弹窗预览'));
  await closeModal(page);

  st = await openLink(page, '#code-yaml');
  assert.equal(st.state, 'content');
  assert.equal(st.title, 'config.yaml');
  assert.equal(st.iconShort, 'YAML');
  info = await shadowEval(page, "return { lang: sr.querySelector('.ap-code-lang')?.textContent.trim() || '', attrs: sr.querySelectorAll('.ap-tok-attr').length, comments: sr.querySelectorAll('.ap-tok-comment').length, keys: [...sr.querySelectorAll('.ap-tok-attr')].map((el) => el.textContent.trim()), text: sr.querySelector('.ap-code-lines')?.textContent || '' };");
  assert.equal(info.lang, 'YAML');
  assert.ok(info.attrs >= 4, `attrs=${info.attrs}`);
  assert.ok(info.comments >= 1, `comments=${info.comments}`);
  assert.ok(info.keys.some((key) => key.includes('name')), JSON.stringify(info.keys));
  assert.ok(info.text.includes('WebAttachmentPreview'));
  await closeModal(page);

  st = await openLink(page, '#code-diff');
  assert.equal(st.state, 'content');
  assert.equal(st.title, 'change.diff');
  assert.equal(st.iconShort, 'DIFF');
  info = await shadowEval(page, "return { lang: sr.querySelector('.ap-code-lang')?.textContent.trim() || '', added: sr.querySelectorAll('.ap-tok-added').length, removed: sr.querySelectorAll('.ap-tok-removed').length, keyword: sr.querySelectorAll('.ap-tok-keyword').length, text: sr.querySelector('.ap-code-lines')?.textContent || '' };");
  assert.equal(info.lang, 'Diff');
  assert.ok(info.added >= 2, `added=${info.added}`);
  assert.ok(info.removed >= 1, `removed=${info.removed}`);
  assert.ok(info.keyword >= 1, `keyword=${info.keyword}`);
  assert.ok(info.text.includes('startPreview'));
  await closeModal(page);
  await ctx.close();
});

await test('PSD, AI, DXF, EPS, DWG embedded preview and RAR / 7Z listings render correctly', async () => {
  const ctx = await openPage();
  const { page } = ctx;

  let st = await openLink(page, '#design-psd');
  assert.equal(st.state, 'content');
  assert.equal(st.title, 'banner.psd');
  assert.equal(st.saveName, 'banner.psd');
  assert.equal(st.type, 'Photoshop 文档');
  assert.equal(st.iconShort, 'PSD');
  const psdInfo = await shadowEval(page, `
    const canvas = sr.querySelector('.ap-psd-canvas');
    if (!canvas) return null;
    const c2 = canvas.getContext('2d');
    const px = (x, y) => Array.from(c2.getImageData(x, y, 1, 1).data);
    return {
      w: canvas.width, h: canvas.height,
      p1: px(10, 10), p2: px(70, 10), p3: px(10, 50), p4: px(70, 50),
      notice: sr.querySelector('.ap-viewer-notice')?.textContent || ''
    };
  `);
  assert.ok(psdInfo, 'PSD canvas should exist');
  assert.deepEqual({ w: psdInfo.w, h: psdInfo.h }, { w: 80, h: 60 });
  assert.deepEqual(psdInfo.p1, [220, 56, 56, 255]);
  assert.deepEqual(psdInfo.p2, [245, 158, 11, 255]);
  assert.deepEqual(psdInfo.p3, [20, 184, 166, 255]);
  assert.deepEqual(psdInfo.p4, [79, 70, 229, 255]);
  assert.ok(psdInfo.notice.includes('合并预览图'), psdInfo.notice);
  const psdDl = await clickDownloadAndRead(page);
  assert.equal(psdDl.suggested, 'banner.psd');
  assert.ok(psdDl.bytes.equals(fixture('sample.psd')));
  await closeModal(page);

  st = await openLink(page, '#design-ai');
  assert.equal(st.state, 'content');
  assert.equal(st.title, 'logo.ai');
  assert.equal(st.saveName, 'logo.ai');
  assert.equal(st.iconShort, 'AI');
  await page.waitForTimeout(700);
  const aiInfo = await shadowEval(page, `
    const canvas = sr.querySelector('.ap-pdf canvas');
    let dark = 0;
    if (canvas && canvas.width) {
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      for (let i = 0; i < data.length; i += 4 * 61) {
        if (data[i] < 90 && data[i + 1] < 100 && data[i + 2] < 150) dark += 1;
      }
    }
    return {
      hasRoot: !!sr.querySelector('.ap-ai-viewer'),
      hasPdf: !!sr.querySelector('.ap-pdf'),
      pages: sr.querySelectorAll('.ap-pdf-page').length,
      dark,
      notice: sr.querySelector('.ap-viewer-notice')?.textContent || ''
    };
  `);
  assert.equal(aiInfo.hasRoot, true);
  assert.equal(aiInfo.hasPdf, true);
  assert.equal(aiInfo.pages, 2);
  assert.ok(aiInfo.dark > 50, `AI PDF content should paint, got ${aiInfo.dark}`);
  assert.ok(aiInfo.notice.includes('PDF 兼容'), aiInfo.notice);
  const aiDl = await clickDownloadAndRead(page);
  assert.equal(aiDl.suggested, 'logo.ai');
  assert.ok(aiDl.bytes.equals(fixture('sample.pdf')));
  await closeModal(page);

  st = await openLink(page, '#cad-dxf');
  assert.equal(st.state, 'content');
  assert.equal(st.title, 'layout.dxf');
  assert.equal(st.saveName, 'layout.dxf');
  assert.equal(st.iconShort, 'DXF');
  await page.waitForTimeout(600);
  let dxfInfo = await shadowEval(page, `
    const canvas = sr.querySelector('.ap-dxf-canvas');
    if (!canvas) return null;
    const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    let bright = 0;
    let nonBg = 0;
    for (let i = 0; i < data.length; i += 4 * 11) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (r > 90 || g > 90 || b > 110) bright += 1;
      if (r > 24 || g > 30 || b > 46) nonBg += 1;
    }
    return {
      w: canvas.width, h: canvas.height, bright, nonBg,
      zoom: sr.querySelector('.ap-dxf-zoom')?.textContent || '',
      info: sr.querySelector('[data-dxf-info]')?.textContent || ''
    };
  `);
  assert.ok(dxfInfo && dxfInfo.w > 100 && dxfInfo.h > 100, JSON.stringify(dxfInfo));
  assert.ok(dxfInfo.bright > 20, `DXF entities should be drawn, got ${dxfInfo.bright}`);
  assert.ok(dxfInfo.info.includes('图元'), dxfInfo.info);
  assert.equal(dxfInfo.zoom, '100%');
  await shadowEval(page, "sr.querySelector('[data-ap-content] .ap-dxf-toolbar button[title^=\"放大\"]').click(); return true;");
  await page.waitForTimeout(220);
  assert.equal(await shadowEval(page, "return sr.querySelector('.ap-dxf-zoom')?.textContent || '';"), '125%');
  await shadowEval(page, "sr.querySelector('[data-ap-content] .ap-dxf-toolbar button[title^=\"适应窗口\"]').click(); return true;");
  await page.waitForTimeout(220);
  assert.equal(await shadowEval(page, "return sr.querySelector('.ap-dxf-zoom')?.textContent || '';"), '100%');
  await closeModal(page);

  // Newly adapted formats: EPS vector interpreter, DWG embedded preview, RAR4/5 and 7Z directories.
  st = await openLink(page, '#design-eps');
  assert.equal(st.state, 'content');
  assert.equal(st.title, '矢量图.eps');
  await page.waitForTimeout(420);
  const epsInfo = await shadowEval(page, `
    const canvas = sr.querySelector('.ap-eps-canvas');
    let colored = 0;
    if (canvas && canvas.width) {
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      for (let i = 0; i < data.length; i += 4 * 29) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (Math.abs(r - g) > 18 || Math.abs(g - b) > 18 || Math.abs(r - b) > 18) colored += 1;
      }
    }
    return {
      hasRoot: !!sr.querySelector('.ap-eps-viewer'),
      hasCanvas: !!canvas,
      colored,
      info: sr.querySelector('[data-eps-info]')?.textContent || '',
      unsupported: !!sr.querySelector('.ap-unsupported')
    };
  `);
  assert.equal(epsInfo.hasRoot, true);
  assert.equal(epsInfo.hasCanvas, true);
  assert.ok(epsInfo.colored > 20, `EPS colored pixels=${epsInfo.colored}`);
  assert.ok(epsInfo.info.includes('EPS') && epsInfo.info.includes('图元'), epsInfo.info);
  assert.equal(epsInfo.unsupported, false);
  await closeModal(page);

  st = await openLink(page, '#cad-dwg');
  assert.equal(st.state, 'content');
  assert.equal(st.title, '图纸.dwg');
  const dwgInfo = await shadowEval(page, `
    const img = sr.querySelector('.ap-dwg-preview');
    return {
      hasRoot: !!sr.querySelector('.ap-dwg-viewer'),
      hasImg: !!img,
      w: img?.naturalWidth || 0,
      h: img?.naturalHeight || 0,
      notice: sr.querySelector('.ap-viewer-notice')?.textContent || '',
      unsupported: !!sr.querySelector('.ap-unsupported')
    };
  `);
  assert.equal(dwgInfo.hasRoot, true);
  assert.equal(dwgInfo.hasImg, true);
  assert.ok(dwgInfo.w > 0 && dwgInfo.h > 0, JSON.stringify(dwgInfo));
  assert.ok(dwgInfo.notice.includes('内嵌预览图'), dwgInfo.notice);
  assert.equal(dwgInfo.unsupported, false);
  await closeModal(page);

  st = await openLink(page, '#archive-rar');
  assert.equal(st.state, 'content');
  assert.equal(st.title, '受保护资料.rar');
  const rarInfo = await shadowEval(page, `
    const rows = [...sr.querySelectorAll('[data-archive-row]')];
    return {
      rows: rows.length,
      names: rows.map((row) => row.querySelector('.ap-archive-name')?.getAttribute('title') || ''),
      stats: sr.querySelector('[data-archive-stats]')?.textContent || '',
      badge: sr.querySelector('.ap-archive-badge')?.textContent || '',
      title: sr.querySelector('.ap-archive-title')?.textContent || '',
      unsupported: !!sr.querySelector('.ap-unsupported')
    };
  `);
  assert.equal(rarInfo.rows, 3, JSON.stringify(rarInfo));
  assert.deepEqual(rarInfo.names, ['docs/说明.txt', 'src/app.js', 'assets/logo.txt']);
  assert.ok(rarInfo.stats.includes('共 3 个文件') && rarInfo.stats.includes('1 个文件夹'), rarInfo.stats);
  assert.equal(rarInfo.badge, 'RAR');
  assert.ok(rarInfo.title.includes('RAR'), rarInfo.title);
  assert.equal(rarInfo.unsupported, false);
  await closeModal(page);

  st = await openLink(page, '#archive-7z');
  assert.equal(st.state, 'content');
  assert.equal(st.title, '归档.7z');
  const sevenInfo = await shadowEval(page, `
    const rows = [...sr.querySelectorAll('[data-archive-row]')];
    return {
      rows: rows.length,
      names: rows.map((row) => row.querySelector('.ap-archive-name')?.getAttribute('title') || ''),
      badge: sr.querySelector('.ap-archive-badge')?.textContent || '',
      unsupported: !!sr.querySelector('.ap-unsupported')
    };
  `);
  assert.equal(sevenInfo.rows, 4, JSON.stringify(sevenInfo));
  assert.ok(sevenInfo.names.includes('dir1/file1') && sevenInfo.names.includes('file4'));
  assert.equal(sevenInfo.badge, '7Z');
  assert.equal(sevenInfo.unsupported, false);
  await closeModal(page);
  await ctx.close();
});

await test('ZIP, TAR.GZ and GZ archives list entries with summary, filtering, dates and notices', async () => {
  const ctx = await openPage();
  const { page } = ctx;

  let st = await openLink(page, '#archive-zip');
  assert.equal(st.state, 'content');
  assert.equal(st.title, '资料包.zip');
  assert.equal(st.type, 'ZIP 压缩包');
  assert.equal(st.iconShort, 'ZIP');
  const z = await shadowEval(page, `
    const rows = [...sr.querySelectorAll('[data-archive-row]')];
    return {
      rows: rows.length,
      names: rows.map((row) => row.querySelector('.ap-archive-name')?.getAttribute('title') || ''),
      stats: sr.querySelector('[data-archive-stats]')?.textContent || '',
      title: sr.querySelector('.ap-archive-title')?.textContent || '',
      sizes: rows.map((row) => row.querySelector('.ap-archive-num-col:not(.ap-archive-packed-col)')?.textContent || ''),
      packed: rows.map((row) => row.querySelector('.ap-archive-packed-col')?.textContent || ''),
      dates: rows.map((row) => row.querySelector('.ap-archive-date-col')?.textContent || ''),
      foot: sr.querySelector('.ap-archive-foot')?.textContent || ''
    };
  `);
  assert.equal(z.rows, 5, JSON.stringify(z));
  assert.deepEqual(z.names, ['docs/说明.txt', 'src/index.js', 'src/utils/format.js', 'images/pixel.png', 'empty.txt']);
  assert.ok(z.stats.includes('共 5 个文件') && z.stats.includes('解压后'), z.stats);
  assert.ok(z.title.includes('ZIP'), z.title);
  assert.ok(z.sizes[0].includes('53 B'), z.sizes[0]);
  assert.ok(z.sizes[4] === '0 B', z.sizes[4]);
  assert.ok(z.packed.some((value) => /KB|B/.test(value)), z.packed.join(','));
  assert.match(z.dates[0], /^2026-01-15 /);
  assert.ok(z.foot.includes('不会解压'), z.foot);

  await shadowEval(page, "const input = sr.querySelector('[data-archive-filter]'); input.value = 'index'; input.dispatchEvent(new Event('input', { bubbles: true })); return true;");
  await page.waitForTimeout(180);
  let filtered = await shadowEval(page, `
    const rows = [...sr.querySelectorAll('[data-archive-row]')];
    return {
      visible: rows.filter((row) => !row.hidden).map((row) => row.querySelector('.ap-archive-name')?.getAttribute('title') || ''),
      count: sr.querySelector('[data-archive-filter-count]')?.textContent || '',
      noResultsHidden: sr.querySelector('[data-archive-no-results]')?.hidden
    };
  `);
  assert.deepEqual(filtered.visible, ['src/index.js']);
  assert.ok(filtered.count.includes('1 / 5'), filtered.count);
  assert.equal(filtered.noResultsHidden, true);

  await shadowEval(page, "const input = sr.querySelector('[data-archive-filter]'); input.value = '不存在'; input.dispatchEvent(new Event('input', { bubbles: true })); return true;");
  await page.waitForTimeout(180);
  filtered = await shadowEval(page, "return { visible: [...sr.querySelectorAll('[data-archive-row]')].filter((row) => !row.hidden).length, noResultsHidden: sr.querySelector('[data-archive-no-results]')?.hidden };");
  assert.equal(filtered.visible, 0);
  assert.equal(filtered.noResultsHidden, false);
  await closeModal(page);

  st = await openLink(page, '#archive-tar-gz');
  assert.equal(st.state, 'content');
  assert.equal(st.title, 'backup.tar.gz');
  await page.waitForTimeout(300);
  const tgz = await shadowEval(page, `
    const rows = [...sr.querySelectorAll('[data-archive-row]')];
    return {
      rows: rows.length,
      names: rows.map((row) => row.querySelector('.ap-archive-name')?.getAttribute('title') || ''),
      stats: sr.querySelector('[data-archive-stats]')?.textContent || '',
      title: sr.querySelector('.ap-archive-title')?.textContent || '',
      notice: sr.querySelector('.ap-viewer-notice')?.textContent || '',
      badge: sr.querySelector('.ap-archive-badge')?.textContent || ''
    };
  `);
  assert.equal(tgz.rows, 3, JSON.stringify(tgz));
  assert.deepEqual(tgz.names, ['docs/说明.txt', 'src/app.js', 'assets/logo.txt']);
  assert.ok(tgz.stats.includes('共 3 个文件') && tgz.stats.includes('1 个文件夹'), tgz.stats);
  assert.ok(tgz.title.includes('TAR.GZ'), tgz.title);
  assert.ok(tgz.notice.includes('TAR.GZ'), tgz.notice);
  assert.equal(tgz.badge, 'TGZ');
  await closeModal(page);

  st = await openLink(page, '#archive-gz');
  assert.equal(st.state, 'content');
  assert.equal(st.title, 'notes.txt.gz');
  const gz = await shadowEval(page, `
    const rows = [...sr.querySelectorAll('[data-archive-row]')];
    return {
      rows: rows.length,
      name: rows[0]?.querySelector('.ap-archive-name')?.getAttribute('title') || '',
      notice: sr.querySelector('.ap-viewer-notice')?.textContent || ''
    };
  `);
  assert.equal(gz.rows, 1);
  assert.equal(gz.name, 'notes.txt');
  assert.ok(gz.notice.includes('GZip'), gz.notice);
  await closeModal(page);
  await ctx.close();
});

// ---------------------------------------------------------------------------
console.log('\n[17] Manual format test matrix (11 categories / 108 formats)');

await test('harness format matrix lists all 108 formats with filters, progress tracking and working previews', async () => {
  const ctx = await openPage();
  const { page } = ctx;

  const matrix = await page.evaluate(() => ({
    card: !!document.querySelector('#format-matrix'),
    groups: [...document.querySelectorAll('.matrix-group')].map((group) => ({
      id: group.dataset.fmtGroup,
      title: group.dataset.title,
      exts: [...group.querySelectorAll('.fmt-link')].map((link) => link.dataset.format)
    })),
    links: [...document.querySelectorAll('.fmt-link')].map((link) => ({
      ext: link.dataset.format,
      href: link.getAttribute('href'),
      text: link.textContent.trim(),
      label: link.dataset.label || ''
    })),
    tabs: [...document.querySelectorAll('.matrix-tab')].map((tab) => ({
      id: tab.dataset.matrixTab,
      text: tab.textContent.trim(),
      active: tab.classList.contains('is-active')
    })),
    visibleCount: document.getElementById('matrix-visible-count')?.textContent || '',
    totalCount: document.getElementById('matrix-total-count')?.textContent || ''
  }));
  assert.equal(matrix.card, true, 'format matrix card should exist');
  assert.equal(matrix.groups.length, 11);
  assert.deepEqual(matrix.groups.map((group) => group.id), FORMAT_GROUPS.map((group) => group.id));
  FORMAT_GROUPS.forEach((group, index) => {
    assert.deepEqual(matrix.groups[index].exts, group.exts, `matrix group ${group.id} extensions`);
    assert.equal(matrix.groups[index].title, group.label);
  });
  assert.equal(matrix.links.length, 108);
  assert.equal(matrix.totalCount, '108');
  assert.equal(matrix.visibleCount, '显示 108 / 108 种');
  assert.equal(matrix.tabs.length, 12);
  assert.equal(matrix.tabs[0].id, 'all');
  assert.equal(matrix.tabs[0].active, true);
  assert.deepEqual(matrix.tabs.slice(1).map((tab) => tab.id), FORMAT_GROUPS.map((group) => group.id));
  for (const link of matrix.links) {
    assert.equal(link.href, `/download/format/${link.ext}`);
    assert.equal(link.text, `示例.${link.ext}`);
    assert.ok(link.label.length > 0, `missing label for ${link.ext}`);
  }

  // Keyword search, category tab and empty state.
  await page.fill('#matrix-search', 'python');
  await page.waitForTimeout(120);
  let view = await page.evaluate(() => ({
    visible: [...document.querySelectorAll('.fmt-link')].filter((link) => !link.hidden).map((link) => link.dataset.format),
    groups: [...document.querySelectorAll('.matrix-group')].filter((group) => !group.hidden).map((group) => group.dataset.fmtGroup),
    count: document.getElementById('matrix-visible-count')?.textContent || '',
    emptyHidden: document.getElementById('matrix-empty')?.hidden
  }));
  assert.deepEqual(view.visible, ['py']);
  assert.deepEqual(view.groups, ['code']);
  assert.equal(view.count, '显示 1 / 108 种');
  assert.equal(view.emptyHidden, true);

  await page.fill('#matrix-search', '');
  await page.click('[data-matrix-tab="cad"]');
  await page.waitForTimeout(120);
  view = await page.evaluate(() => ({
    visible: [...document.querySelectorAll('.fmt-link')].filter((link) => !link.hidden).map((link) => link.dataset.format),
    groups: [...document.querySelectorAll('.matrix-group')].filter((group) => !group.hidden).map((group) => group.dataset.fmtGroup),
    count: document.getElementById('matrix-visible-count')?.textContent || ''
  }));
  assert.deepEqual(view.visible, ['dxf', 'dwg', 'dwf']);
  assert.deepEqual(view.groups, ['cad']);
  assert.equal(view.count, '显示 3 / 108 种');

  await page.fill('#matrix-search', 'zzz-no-match');
  await page.waitForTimeout(120);
  view = await page.evaluate(() => ({
    visible: [...document.querySelectorAll('.fmt-link')].filter((link) => !link.hidden).length,
    emptyHidden: document.getElementById('matrix-empty')?.hidden,
    count: document.getElementById('matrix-visible-count')?.textContent || ''
  }));
  assert.equal(view.visible, 0);
  assert.equal(view.emptyHidden, false);
  assert.equal(view.count, '显示 0 / 108 种');
  await page.fill('#matrix-search', '');
  await page.click('[data-matrix-tab="all"]');
  await page.waitForTimeout(120);

  // Click every format link (pointerdown mirrors a real mouse click and marks progress).
  const failures = [];
  const unsupportedSeen = [];
  for (const ext of ALL_FORMAT_EXTS) {
    const clicked = await page.evaluate((value) => {
      const link = document.querySelector(`.fmt-link[data-format="${value}"]`);
      if (!link) return false;
      link.scrollIntoView({ block: 'center' });
      link.dispatchEvent(new PointerEvent('pointerdown', {
        bubbles: true, cancelable: true, pointerId: 1, isPrimary: true
      }));
      link.click();
      return true;
    }, ext);
    if (!clicked) {
      failures.push(`${ext}: link missing`);
      continue;
    }
    try {
      await page.waitForFunction(() => {
        const host = document.querySelector('[data-web-attachment-preview]');
        const state = host?.shadowRoot?.querySelector('.ap-root')?.dataset.state;
        return state === 'content' || state === 'error';
      }, null, { timeout: 25000 });
      const info = await page.evaluate(() => {
        const sr = document.querySelector('[data-web-attachment-preview]')?.shadowRoot;
        return {
          state: sr?.querySelector('.ap-root')?.dataset.state,
          title: sr?.querySelector('[data-ap-title]')?.textContent || '',
          errorTitle: sr?.querySelector('[data-ap-error-title]')?.textContent || '',
          errorMessage: sr?.querySelector('[data-ap-error-message]')?.textContent || '',
          unsupported: !!sr?.querySelector('.ap-unsupported')
        };
      });
      if (info.state !== 'content') {
        failures.push(`${ext}: ${info.state} ${info.errorTitle} ${info.errorMessage}`.trim());
      } else if (ext === 'jpeg') {
        if (info.title !== '示例.jpg') failures.push(`jpeg: unexpected title ${info.title}`);
      } else if (!info.title.includes(`.${ext}`)) {
        failures.push(`${ext}: unexpected title ${info.title}`);
      }
      if (info.unsupported) unsupportedSeen.push(ext);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('[data-web-attachment-preview]'), null, { timeout: 4000 });
    } catch (error) {
      failures.push(`${ext}: ${String(error?.message || error).slice(0, 140)}`);
      await page.keyboard.press('Escape').catch(() => {});
      await page.waitForFunction(() => !document.querySelector('[data-web-attachment-preview]'), null, { timeout: 1500 }).catch(() => {});
    }
  }
  assert.deepEqual(failures, [], `format matrix preview failures:\n${failures.join('\n')}`);
  assert.deepEqual(unsupportedSeen, [], 'all 108 controlled formats should now render previews or meaningful viewers');

  const progress = await page.evaluate(() => ({
    testedCount: document.getElementById('matrix-tested-count')?.textContent || '',
    bar: document.getElementById('matrix-progress-bar')?.style.width || '',
    marked: document.querySelectorAll('.fmt-link.is-tested').length
  }));
  assert.equal(progress.testedCount, '108');
  assert.equal(progress.bar, '100%');
  assert.equal(progress.marked, 108);

  // "Only untested" filter and reset button.
  await page.check('#matrix-only-untested');
  await page.waitForTimeout(120);
  let filtered = await page.evaluate(() => ({
    visible: [...document.querySelectorAll('.fmt-link')].filter((link) => !link.hidden).length,
    count: document.getElementById('matrix-visible-count')?.textContent || '',
    emptyHidden: document.getElementById('matrix-empty')?.hidden
  }));
  assert.equal(filtered.visible, 0);
  assert.equal(filtered.count, '显示 0 / 108 种');
  assert.equal(filtered.emptyHidden, false);

  await page.click('#matrix-reset');
  await page.waitForTimeout(150);
  filtered = await page.evaluate(() => ({
    testedCount: document.getElementById('matrix-tested-count')?.textContent || '',
    bar: document.getElementById('matrix-progress-bar')?.style.width || '',
    visible: [...document.querySelectorAll('.fmt-link')].filter((link) => !link.hidden).length,
    marked: document.querySelectorAll('.fmt-link.is-tested').length,
    stored: (() => {
      try {
        return JSON.parse(localStorage.getItem('harness-format-matrix-tested-v1') || '[]').length;
      } catch {
        return -1;
      }
    })()
  }));
  assert.equal(filtered.testedCount, '0');
  assert.equal(filtered.bar, '0%');
  assert.equal(filtered.visible, 108);
  assert.equal(filtered.marked, 0);
  assert.equal(filtered.stored, 0);
  await ctx.close();
});

// ---------------------------------------------------------------------------
console.log('\n[18] @require lightweight userscript build');

await test('@require build loads remote-style vendor chunks and renders PDF, DOCX, XLSX, PPTX and main-bundled formats', async () => {
  const ctx = await openPage({ script: 'require' });
  const { page } = ctx;

  const commands = await page.evaluate(() => (window.__gmMenuCommands || []).map((item) => item.name));
  assert.ok(commands.some((name) => name.includes('附件预览设置')), 'settings menu command missing in lightweight build');

  // PDF via remote pdf chunk + CMap/font assets
  let st = await openLink(page, '#pdf-title-noext');
  assert.equal(st.state, 'content');
  assert.equal(st.title, '2025年度工作总结.pdf');
  await page.waitForTimeout(650);
  const pdf = await pdfInfo(page);
  assert.ok(pdf.pageCount >= 1, 'PDF pages missing');
  assert.ok(pdf.rendered[0], 'PDF page should be rendered with the @require pdf chunk');
  await closeModal(page);

  // DOCX via docx-preview / mammoth chunk
  st = await openLink(page, '#docx-endpoint');
  assert.equal(st.state, 'content');
  assert.equal(st.title, '项目计划书.docx');
  assert.equal(st.hasDocx, true);
  await closeModal(page);

  // XLSX via SheetJS chunk
  st = await openLink(page, '#xlsx-row-download');
  assert.equal(st.state, 'content');
  assert.equal(st.title, '2026年度预算明细.xlsx');
  assert.equal(st.hasSheet, true);
  await closeModal(page);

  // PPTX via lazily initialized @aiden0z/pptx-renderer + ECharts chunk
  st = await openLink(page, '#pptx-sample', 30000);
  assert.equal(st.state, 'content');
  assert.equal(st.title, '2026 年度产品规划.pptx');
  assert.equal(st.hasPptx, true);
  await waitCounter(page, '1 / 4');
  await closeModal(page);

  // Main-bundled legacy DOC renderer still works.
  st = await openLink(page, '#doc-legacy');
  assert.equal(st.state, 'content');
  assert.equal(st.title, '旧版 Word 示例文档.doc');
  const legacyHasText = await shadowEval(page, "return (sr.querySelector('.ap-legacy-doc')?.innerText || '').includes('Inline formatting');");
  assert.equal(legacyHasText, true);
  await closeModal(page);

  // Settings panel works in the lightweight build as well.
  await openSettings(page);
  const settingsState = await getSettingsState(page);
  assert.equal(settingsState.tab, 'general');
  assert.ok(settingsState.panelsVisible.includes('general'), 'general settings panel should be visible');
  await closeSettings(page);
  await ctx.close();
});

await test('@require build degrades gracefully when remote dependencies are unavailable', async () => {
  const ctx = await openPage({ script: 'require-main-only' });
  const { page } = ctx;

  // Main-bundled formats still work without vendor chunks.
  let st = await openLink(page, '#design-eps');
  assert.equal(st.state, 'content');
  assert.equal(st.title, '矢量图.eps');
  await closeModal(page);

  // PDF preview reports a clear missing-@require message instead of crashing the script.
  st = await openLink(page, '#pdf-title-noext');
  assert.equal(st.state, 'error');
  const message = `${st.errorTitle} ${st.errorMessage}`;
  assert.ok(message.includes('远程依赖') || message.includes('@require'), `unexpected missing-dependency message: ${message}`);
  await closeModal(page);
  await ctx.close();
});

// ---------------------------------------------------------------------------
await browser.close();
mainServer.close();
crossServer.close();

console.log(`\n${stats.passed} browser tests passed, ${stats.failed} failed`);
if (stats.failed) {
  console.error('\nFailures:');
  for (const failure of stats.failures) console.error(` - ${failure.name}: ${failure.error?.message || failure.error}`);
  process.exit(1);
}
