// PDF preview powered by pdf.js. Defaults to continuous multi-page scrolling with lazy
// page rendering, and can be switched to a single-page view from the toolbar.

import pdfjsLib from 'pdfjs-dist/build/pdf.js';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.js';
import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { loadPdfCMap, loadPdfStandardFont } from '../core/pdf-assets.js';
import { formatCount } from '../core/text.js';

const ZOOM_STEPS = [0.4, 0.5, 0.67, 0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2, 2.5, 3, 4];
const MIN_ZOOM = 0.4;
const MAX_ZOOM = 4;
const DEFAULT_BASE = { width: 595.28, height: 841.89 };
const MAX_CANVAS_SIDE = 8192;

let workerInitialized = false;

function ensurePdfWorker() {
  if (workerInitialized) return;
  workerInitialized = true;
  try {
    // Running pdf.js with its bundled worker handler on the main thread avoids blob:
    // workers and keeps previews working on pages with a strict Content-Security-Policy.
    if (pdfjsWorker?.WorkerMessageHandler) {
      globalThis.pdfjsWorker = pdfjsWorker;
    }
  } catch (error) {
    console.warn('[AttachmentPreview] Failed to initialise PDF worker:', error);
  }
}

class EmbeddedCMapReaderFactory {
  async fetch({ name }) {
    const data = await loadPdfCMap(name);
    if (!data) throw new Error(`缺少 CMap 资源：${name}`);
    return {
      cMapData: data,
      compressionType: pdfjsLib.CMapCompressionType?.BINARY ?? 1
    };
  }
}

class EmbeddedStandardFontDataFactory {
  async fetch({ filename }) {
    const data = await loadPdfStandardFont(filename);
    if (!data) throw new Error(`缺少标准字体资源：${filename}`);
    return { data };
  }
}

function makeToolButton(iconName, title, onClick, extraClass = '') {
  const button = h('button', {
    type: 'button',
    class: `ap-icon-btn${extraClass ? ` ${extraClass}` : ''}`,
    title,
    'aria-label': title,
    onclick: onClick
  });
  button.appendChild(icon(iconName, 17));
  return button;
}

export async function renderPdfViewer({ bytes, container, pdfMode }) {
  ensurePdfWorker();

  let destroyed = false;
  let loadingTask = null;
  let pdfDoc = null;
  let numPages = 0;
  const initialSingle = pdfMode === 'single';
  let viewMode = initialSingle ? 'single' : 'continuous';
  let currentPage = 1;
  let zoomFactor = 1;
  let fitScale = 1;
  let cssScale = 1;
  let shown = false;
  let resizeObserver = null;
  let resizeTimer = null;
  let scrollRaf = 0;
  let lastWidth = -1;
  let lastHeight = -1;
  let activeRenders = 0;

  const pageViews = new Map();
  const pageObjPromises = new Map();
  let pageTops = [0, 0];
  let pageBottoms = [0, 0];

  // ----- Toolbar -----
  const pageInput = h('input', {
    type: 'text',
    inputmode: 'numeric',
    class: 'ap-page-input',
    value: '1',
    'aria-label': '当前页码',
    autocomplete: 'off',
    spellcheck: 'false'
  });
  const pageTotal = h('span', { class: 'ap-page-total' }, '/ 1');
  const prevBtn = makeToolButton('chevron-left', '上一页 (←)', () => goToPage(currentPage - 1));
  const nextBtn = makeToolButton('chevron-right', '下一页 (→)', () => goToPage(currentPage + 1));
  const zoomOutBtn = makeToolButton('zoom-out', '缩小 (-)', () => stepZoom(-1), 'ap-pdf-zoom-out');
  const zoomInBtn = makeToolButton('zoom-in', '放大 (+)', () => stepZoom(1), 'ap-pdf-zoom-in');
  const fitBtn = makeToolButton('fit', '适应宽度 (0)', () => resetFit(), 'ap-pdf-fit-btn');
  const zoomLabelBtn = h('button', {
    type: 'button',
    class: 'ap-zoom-label',
    title: '重置为适应宽度',
    'aria-label': '当前缩放比例，点击重置为适应宽度',
    onclick: () => resetFit()
  }, '100%');

  const continuousBtn = h('button', {
    type: 'button',
    class: `ap-mode-seg${initialSingle ? '' : ' ap-active'}`,
    title: '连续多页显示',
    'aria-label': '连续多页显示',
    'aria-pressed': initialSingle ? 'false' : 'true',
    onclick: () => setViewMode('continuous')
  }, '连续');
  const singleBtn = h('button', {
    type: 'button',
    class: `ap-mode-seg${initialSingle ? ' ap-active' : ''}`,
    title: '单页显示',
    'aria-label': '单页显示',
    'aria-pressed': initialSingle ? 'true' : 'false',
    onclick: () => setViewMode('single')
  }, '单页');
  const modeSwitch = h('div', { class: 'ap-mode-switch', role: 'group', 'aria-label': 'PDF 显示模式' }, continuousBtn, singleBtn);
  const hintEl = h('span', { class: 'ap-tb-hint' }, initialSingle ? '← → 翻页 · 单页模式' : '← → 翻页 · 滚轮连续浏览');

  const toolbar = h(
    'div',
    { class: 'ap-toolbar ap-pdf-toolbar' },
    h(
      'div',
      { class: 'ap-tb-group' },
      prevBtn,
      h('div', { class: 'ap-page-indicator' }, pageInput, pageTotal),
      nextBtn
    ),
    h(
      'div',
      { class: 'ap-tb-group ap-pdf-actions' },
      hintEl,
      modeSwitch,
      zoomOutBtn,
      zoomLabelBtn,
      zoomInBtn,
      fitBtn
    )
  );

  const pagesEl = h('div', { class: 'ap-pdf-pages' });
  const scrollEl = h('div', { class: 'ap-pdf-scroll', tabindex: '0', 'aria-label': 'PDF 页面列表' }, pagesEl);

  const pillSpinner = h('span', { class: 'ap-mini-spinner' });
  const pillText = h('span', null, '');
  const pill = h('div', { class: 'ap-viewer-pill' }, pillSpinner, pillText);
  pill.hidden = true;

  const viewer = h('div', { class: 'ap-viewer ap-pdf', 'data-pdf-mode': viewMode }, toolbar, scrollEl, pill);
  container.appendChild(viewer);

  // ----- Helpers -----
  const setPill = (text, showSpinner = true) => {
    pill.hidden = false;
    pillSpinner.hidden = !showSpinner;
    pillText.textContent = text;
  };
  const hidePill = () => {
    pill.hidden = true;
  };
  const reportRenderError = (pageNumber, error) => {
    if (destroyed) return;
    if (error?.name === 'RenderingCancelledException') return;
    console.warn(`[AttachmentPreview] PDF page ${pageNumber} render failed:`, error);
    setPill(`第 ${pageNumber} 页渲染失败`, false);
  };

  function updateModeButtons() {
    const continuous = viewMode === 'continuous';
    continuousBtn.classList.toggle('ap-active', continuous);
    continuousBtn.setAttribute('aria-pressed', continuous ? 'true' : 'false');
    singleBtn.classList.toggle('ap-active', !continuous);
    singleBtn.setAttribute('aria-pressed', continuous ? 'false' : 'true');
    viewer.dataset.pdfMode = viewMode;
    hintEl.textContent = continuous ? '← → 翻页 · 滚轮连续浏览' : '← → 翻页 · 单页模式';
  }

  function updateNavState() {
    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = currentPage >= numPages;
    zoomOutBtn.disabled = zoomFactor <= MIN_ZOOM + 0.001;
    zoomInBtn.disabled = zoomFactor >= MAX_ZOOM - 0.001;
  }

  function syncNav(forceInput = false) {
    updateNavState();
    const rootNode = pageInput.getRootNode();
    const isEditing = rootNode && rootNode.activeElement === pageInput;
    if (!isEditing || forceInput) pageInput.value = String(currentPage);
  }

  function getPageObject(n) {
    if (!pageObjPromises.has(n)) {
      pageObjPromises.set(n, pdfDoc.getPage(n).catch((error) => {
        pageObjPromises.delete(n);
        throw error;
      }));
    }
    return pageObjPromises.get(n);
  }

  async function ensureBase(n) {
    const pv = pageViews.get(n);
    if (pv.baseViewport) {
      if (!pv.pageObj) {
        try {
          pv.pageObj = await getPageObject(n);
        } catch {
          // keep metadata only
        }
      }
      return pv.baseViewport;
    }
    const page = await getPageObject(n);
    pv.pageObj = page;
    const base = page.getViewport({ scale: 1 });
    pv.baseViewport = { width: base.width, height: base.height };
    return pv.baseViewport;
  }

  function cancelActiveRenders() {
    for (const pv of pageViews.values()) {
      pv.seq += 1;
      if (pv.renderTask) {
        try {
          pv.renderTask.cancel();
        } catch {
          // ignore
        }
        pv.renderTask = null;
      }
    }
  }

  function releasePageCanvas(pv) {
    pv.seq += 1;
    if (pv.renderTask) {
      try {
        pv.renderTask.cancel();
      } catch {
        // ignore
      }
      pv.renderTask = null;
    }
    if (pv.canvas.width > 0 || pv.canvas.height > 0) {
      pv.canvas.width = 0;
      pv.canvas.height = 0;
    }
    pv.renderedScale = null;
    pv.wrapper.classList.remove('ap-rendered');
  }

  function computeFitScale() {
    const styles = getComputedStyle(scrollEl);
    const padX = (parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0);
    const availW = Math.max(120, scrollEl.clientWidth - padX);
    const refBase = pageViews.get(1)?.baseViewport || DEFAULT_BASE;
    return availW / refBase.width;
  }

  function applyLayout() {
    fitScale = computeFitScale();
    cssScale = Math.max(0.02, fitScale * zoomFactor);
    zoomLabelBtn.textContent = `${Math.round(cssScale * 100)}%`;
    const refBase = pageViews.get(1)?.baseViewport || DEFAULT_BASE;
    for (const pv of pageViews.values()) {
      const base = pv.baseViewport || refBase;
      const width = Math.max(1, Math.round(base.width * cssScale));
      const height = Math.max(1, Math.round(base.height * cssScale));
      pv.cssW = width;
      pv.cssH = height;
      pv.wrapper.style.width = `${width}px`;
      pv.wrapper.style.height = `${height}px`;
      pv.canvas.style.width = `${width}px`;
      pv.canvas.style.height = `${height}px`;
    }
  }

  function computeOffsets() {
    const scrollRect = scrollEl.getBoundingClientRect();
    pageTops = [0];
    pageBottoms = [0];
    for (let n = 1; n <= numPages; n += 1) {
      const pv = pageViews.get(n);
      if (!pv) {
        pageTops[n] = 0;
        pageBottoms[n] = 0;
        continue;
      }
      const rect = pv.wrapper.getBoundingClientRect();
      const top = rect.top - scrollRect.top + scrollEl.scrollTop;
      pageTops[n] = top;
      pageBottoms[n] = top + rect.height;
    }
  }

  function markCurrentPage() {
    for (const pv of pageViews.values()) {
      pv.wrapper.classList.toggle('ap-page-current', pv.num === currentPage);
    }
  }

  function scrollToPage(pageNumber) {
    if (viewMode !== 'continuous') return;
    const top = pageTops[pageNumber];
    if (Number.isFinite(top)) {
      scrollEl.scrollTop = Math.max(0, top - 12);
    }
  }

  function computeCurrentPageFromScroll() {
    if (viewMode !== 'continuous') return currentPage;
    const top = scrollEl.scrollTop;
    const probe = top + Math.min(140, scrollEl.clientHeight * 0.25);
    for (let n = 1; n <= numPages; n += 1) {
      if (probe >= pageTops[n] - 0.5 && probe <= pageBottoms[n] + 0.5) return n;
    }
    // Probe falls in a gap or beyond the last page: choose the nearest page top.
    let nearest = currentPage;
    let best = Infinity;
    for (let n = 1; n <= numPages; n += 1) {
      const distance = Math.abs(pageTops[n] - top);
      if (distance < best) {
        best = distance;
        nearest = n;
      }
    }
    return nearest;
  }

  async function renderPageAt(n) {
    if (destroyed || !pdfDoc) return;
    const pv = pageViews.get(n);
    if (!pv) return;
    if (pv.renderedScale !== null && Math.abs(pv.renderedScale - cssScale) < 0.0008 && pv.canvas.width > 0) return;

    const seq = (pv.seq += 1);
    if (pv.renderTask) {
      try {
        pv.renderTask.cancel();
      } catch {
        // ignore
      }
      pv.renderTask = null;
    }

    let base;
    let page;
    try {
      base = await ensureBase(n);
      page = pv.pageObj || await getPageObject(n);
    } catch (error) {
      if (!destroyed && seq === pv.seq) reportRenderError(n, error);
      return;
    }
    if (destroyed || seq !== pv.seq) return;

    // The real page size may differ from the initial estimate (mixed orientations).
    const width = Math.max(1, Math.round(base.width * cssScale));
    const height = Math.max(1, Math.round(base.height * cssScale));
    if (pv.cssW !== width || pv.cssH !== height) {
      pv.cssW = width;
      pv.cssH = height;
      pv.wrapper.style.width = `${width}px`;
      pv.wrapper.style.height = `${height}px`;
      pv.canvas.style.width = `${width}px`;
      pv.canvas.style.height = `${height}px`;
      if (viewMode === 'continuous' && shown && n !== 1) {
        // Keep offsets authoritative after a previously estimated page reveals its true size.
        // Avoid recursion: only recompute offsets, do not trigger another render synchronously.
        computeOffsets();
      }
    }

    const deviceScale = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);
    const rawWidth = base.width * cssScale * deviceScale;
    const rawHeight = base.height * cssScale * deviceScale;
    let ratio = 1;
    if (rawWidth > MAX_CANVAS_SIDE) ratio = Math.min(ratio, MAX_CANVAS_SIDE / rawWidth);
    if (rawHeight > MAX_CANVAS_SIDE) ratio = Math.min(ratio, MAX_CANVAS_SIDE / rawHeight);
    ratio = Math.max(ratio, 0.2);
    const viewport = page.getViewport({ scale: cssScale * deviceScale * ratio });
    const canvas = pv.canvas;
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();

    activeRenders += 1;
    setPill(`正在渲染第 ${n} 页…`);
    const task = page.render({ canvasContext: ctx, viewport });
    pv.renderTask = task;
    try {
      await task.promise;
    } catch (error) {
      if (error?.name === 'RenderingCancelledException' || destroyed || seq !== pv.seq) return;
      throw error;
    } finally {
      if (pv.renderTask === task) pv.renderTask = null;
      activeRenders = Math.max(0, activeRenders - 1);
      if (activeRenders === 0 && !destroyed) hidePill();
    }
    if (destroyed || seq !== pv.seq) return;
    pv.renderedScale = cssScale;
    pv.wrapper.classList.add('ap-rendered');
    if (activeRenders === 0) hidePill();
  }

  function requestRender(n) {
    renderPageAt(n).catch((error) => reportRenderError(n, error));
  }

  function updateSinglePage() {
    if (destroyed || !shown) return;
    markCurrentPage();
    syncNav();
    requestRender(currentPage);
  }

  function updateVisiblePages() {
    if (destroyed || !pdfDoc || !shown) return;
    if (viewMode === 'single') {
      updateSinglePage();
      return;
    }
    const viewTop = scrollEl.scrollTop;
    const viewHeight = scrollEl.clientHeight;
    const renderMargin = Math.max(480, viewHeight * 0.75);
    const releaseMargin = renderMargin + 1800;
    const nearTop = viewTop - renderMargin;
    const nearBottom = viewTop + viewHeight + renderMargin;
    const farTop = viewTop - releaseMargin;
    const farBottom = viewTop + viewHeight + releaseMargin;

    let newCurrent = currentPage;
    const probe = viewTop + Math.min(140, viewHeight * 0.25);
    let matched = false;
    for (let n = 1; n <= numPages; n += 1) {
      const pv = pageViews.get(n);
      if (!pv) continue;
      const top = pageTops[n];
      const bottom = pageBottoms[n];
      if (bottom >= nearTop && top <= nearBottom) {
        requestRender(n);
      } else if (bottom < farTop || top > farBottom) {
        if (pv.canvas.width > 0 || pv.renderTask) releasePageCanvas(pv);
      }
      if (!matched && probe >= top - 0.5 && probe <= bottom + 0.5) {
        newCurrent = n;
        matched = true;
      }
    }
    if (!matched) {
      let nearest = currentPage;
      let best = Infinity;
      for (let n = 1; n <= numPages; n += 1) {
        const distance = Math.abs(pageTops[n] - viewTop);
        if (distance < best) {
          best = distance;
          nearest = n;
        }
      }
      newCurrent = nearest;
    }
    if (newCurrent !== currentPage) {
      currentPage = newCurrent;
      syncNav();
    }
  }

  function relayout(anchorToCurrent = true) {
    if (destroyed) return;
    cancelActiveRenders();
    applyLayout();
    if (!shown) return;
    if (viewMode === 'continuous') {
      computeOffsets();
      if (anchorToCurrent) {
        scrollToPage(currentPage);
        // scrollToPage uses cached offsets computed above.
      }
      updateVisiblePages();
    } else {
      scrollEl.scrollTop = 0;
      scrollEl.scrollLeft = 0;
      updateVisiblePages();
    }
    syncNav();
  }

  function setViewMode(mode) {
    if (destroyed || (mode !== 'continuous' && mode !== 'single') || mode === viewMode) return;
    if (viewMode === 'continuous') {
      // Track the page currently under the reader's eye before hiding the others.
      if (shown) {
        const detected = computeCurrentPageFromScroll();
        currentPage = detected;
      }
    }
    viewMode = mode;
    updateModeButtons();
    if (viewMode === 'single') {
      markCurrentPage();
      cancelActiveRenders();
      applyLayout();
      scrollEl.scrollTop = 0;
      scrollEl.scrollLeft = 0;
      syncNav(true);
      updateVisiblePages();
    } else {
      cancelActiveRenders();
      applyLayout();
      if (shown) {
        computeOffsets();
        scrollToPage(currentPage);
        updateVisiblePages();
      }
      syncNav(true);
    }
  }

  function goToPage(pageNumber) {
    if (!pdfDoc || destroyed) return;
    const target = Math.max(1, Math.min(numPages, Math.round(Number(pageNumber) || 1)));
    currentPage = target;
    pageInput.value = String(target);
    syncNav(true);
    if (viewMode === 'single') {
      scrollEl.scrollTop = 0;
      scrollEl.scrollLeft = 0;
      markCurrentPage();
      if (shown) requestRender(target);
    } else if (shown) {
      scrollToPage(target);
      updateVisiblePages();
    }
  }

  function applyZoom(nextFactor) {
    const anchor = currentPage;
    zoomFactor = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextFactor));
    currentPage = anchor;
    syncNav(true);
    relayout(true);
  }

  function stepZoom(direction) {
    const epsilon = 0.001;
    if (direction > 0) {
      const next = ZOOM_STEPS.find((value) => value > zoomFactor + epsilon) ?? MAX_ZOOM;
      applyZoom(next);
    } else {
      const next = [...ZOOM_STEPS].reverse().find((value) => value < zoomFactor - epsilon) ?? MIN_ZOOM;
      applyZoom(next);
    }
  }

  function resetFit() {
    zoomFactor = 1;
    relayout(true);
    if (viewMode === 'single') {
      scrollEl.scrollTop = 0;
      scrollEl.scrollLeft = 0;
    }
  }

  function onScroll() {
    if (destroyed || !shown || viewMode !== 'continuous' || scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      if (destroyed || !shown || viewMode !== 'continuous') return;
      updateVisiblePages();
    });
  }
  scrollEl.addEventListener('scroll', onScroll, { passive: true });

  pageInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      goToPage(Number(pageInput.value));
      pageInput.select();
    } else if (event.key === 'Escape') {
      pageInput.value = String(currentPage);
      pageInput.blur();
    }
  });
  pageInput.addEventListener('focus', () => pageInput.select());
  pageInput.addEventListener('blur', () => {
    pageInput.value = String(currentPage);
  });

  // ----- Load document -----
  try {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    loadingTask = pdfjsLib.getDocument({
      data: copy,
      CMapReaderFactory: EmbeddedCMapReaderFactory,
      StandardFontDataFactory: EmbeddedStandardFontDataFactory,
      useWorkerFetch: false,
      isEvalSupported: false,
      verbosity: 0
    });
    pdfDoc = await loadingTask.promise;
    if (destroyed) return { destroy() {}, handleKeyDown: () => false, onShow() {} };
    numPages = pdfDoc.numPages || 0;
    if (!numPages) throw new Error('该 PDF 文件中没有可显示的页面。');
    pageTotal.textContent = `/ ${formatCount(numPages)}`;
    pageInput.setAttribute('aria-label', `当前页码，共 ${numPages} 页`);

    for (let n = 1; n <= numPages; n += 1) {
      const wrapper = h('div', {
        class: 'ap-pdf-page',
        'data-page': String(n),
        'data-placeholder': `第 ${n} 页`
      });
      const canvas = h('canvas', { class: 'ap-pdf-canvas', 'aria-label': `PDF 第 ${n} 页` });
      wrapper.appendChild(canvas);
      pagesEl.appendChild(wrapper);
      pageViews.set(n, {
        num: n,
        wrapper,
        canvas,
        baseViewport: null,
        pageObj: null,
        cssW: 0,
        cssH: 0,
        renderedScale: null,
        renderTask: null,
        seq: 0
      });
    }
    // Establish the real page-1 viewport before computing placeholder sizes.
    try {
      await ensureBase(1);
    } catch {
      // keep default base size; the render pass will retry page 1
    }
    if (destroyed) return { destroy() {}, handleKeyDown: () => false, onShow() {} };
    applyLayout();
    updateModeButtons();
    if (viewMode === 'single') markCurrentPage();
    syncNav(true);
    updateNavState();
  } catch (error) {
    try {
      loadingTask?.destroy();
    } catch {
      // ignore
    }
    if (destroyed) return { destroy() {}, handleKeyDown: () => false, onShow() {} };
    if (error?.name === 'PasswordException') {
      throw new Error('此 PDF 已加密，需要输入密码才能打开。请下载后使用 PDF 阅读器查看。', { cause: error });
    }
    if (error?.name === 'InvalidPDFException') {
      throw new Error('无法解析该 PDF 文件，文件可能已损坏或不是有效的 PDF 文档。', { cause: error });
    }
    if (error?.message && /^(此 PDF|该 PDF|无法解析)/.test(error.message)) throw error;
    throw new Error(`PDF 解析失败：${error?.message || '文件可能已损坏'}`, { cause: error });
  }

  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => {
      if (destroyed || !shown) return;
      const width = scrollEl.clientWidth;
      const height = scrollEl.clientHeight;
      if (Math.abs(width - lastWidth) < 2 && Math.abs(height - lastHeight) < 2) return;
      lastWidth = width;
      lastHeight = height;
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeTimer = null;
        if (!destroyed) relayout(!shown ? false : true);
      }, 70);
    });
    resizeObserver.observe(scrollEl);
  }

  function onShow() {
    if (destroyed) return;
    lastWidth = scrollEl.clientWidth;
    lastHeight = scrollEl.clientHeight;
    if (!shown) {
      shown = true;
      relayout(false);
      updateVisiblePages();
    } else {
      relayout(true);
    }
  }

  function handleKeyDown(event) {
    if (destroyed || event.ctrlKey || event.metaKey || event.altKey) return false;
    const key = event.key;
    if (key === 'ArrowLeft' || key === 'PageUp') {
      if (currentPage > 1) goToPage(currentPage - 1);
      return true;
    }
    if (key === 'ArrowRight' || key === 'PageDown') {
      if (currentPage < numPages) goToPage(currentPage + 1);
      return true;
    }
    if (key === 'Home') {
      goToPage(1);
      return true;
    }
    if (key === 'End') {
      goToPage(numPages);
      return true;
    }
    if (key === '+' || key === '=') {
      stepZoom(1);
      return true;
    }
    if (key === '-' || key === '_') {
      stepZoom(-1);
      return true;
    }
    if (key === '0') {
      resetFit();
      return true;
    }
    return false;
  }

  return {
    handleKeyDown,
    onShow,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      scrollEl.removeEventListener('scroll', onScroll);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeObserver?.disconnect();
      cancelActiveRenders();
      try {
        loadingTask?.destroy();
      } catch {
        // ignore
      }
      pdfDoc = null;
      pageObjPromises.clear();
      pageViews.clear();
    }
  };
}
