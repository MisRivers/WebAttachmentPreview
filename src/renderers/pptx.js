// PPTX preview powered by @aiden0z/pptx-renderer (Apache-2.0): a high-fidelity,
// PowerPoint-parity OOXML renderer with layout/master inheritance, exact shape
// geometry, tables, charts (ECharts), SmartArt, equations, gradients and effects.
// Our own modal chrome (stage, arrows, counter, filmstrip) wraps its single-slide view.

import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';

// Load the large renderer (and ECharts) lazily on first PPTX preview so the
// userscript starts fast and its module initialization never runs before
// <html> exists (e.g. when injected at document-start by some managers).
let pptxLibPromise = null;
function loadPptxLib() {
  if (!pptxLibPromise) pptxLibPromise = import('@aiden0z/pptx-renderer');
  return pptxLibPromise;
}

function describePptxError(error) {
  const raw = String(error?.message || error || '');
  if (/password|encrypt|decrypt/i.test(raw)) {
    return '该演示文稿已加密或受密码保护，无法在线预览。请下载后使用 PowerPoint / WPS 输入密码打开。';
  }
  if (/zip|limit|size|too large|memory|decompress/i.test(raw)) {
    return '无法解析该 PPT 文件，文件可能已损坏、超出体积限制或不是有效的 .pptx 文档。';
  }
  if (/invalid|corrupt|missing|parse|presentation|slide/i.test(raw)) {
    return '无法解析该 PPT 文件，文件可能已损坏或不是有效的 .pptx 文档。';
  }
  return `无法解析该 PPT 文件${raw ? `：${raw}` : '，文件可能已损坏'}。`;
}

export async function renderPptxViewer({ bytes, container }) {
  const stage = h('div', { class: 'ap-pptx-stage ap-pptxjs-stage' });
  const viewport = h('div', { class: 'ap-pptxjs-viewport' });
  const mount = h('div', { class: 'ap-pptxjs-mount' });
  viewport.appendChild(mount);
  const film = h('div', { class: 'ap-pptx-film', role: 'tablist', 'aria-label': '幻灯片缩略图' });
  const counterEl = h('div', { class: 'ap-ppt-counter', 'aria-live': 'polite' }, '');
  const prevBtn = h('button', {
    type: 'button',
    class: 'ap-ppt-nav ap-prev',
    'aria-label': '上一张幻灯片',
    title: '上一张幻灯片 (←)'
  }, icon('chevron-left', 20));
  const nextBtn = h('button', {
    type: 'button',
    class: 'ap-ppt-nav ap-next',
    'aria-label': '下一张幻灯片',
    title: '下一张幻灯片 (→)'
  }, icon('chevron-right', 20));
  const arrows = h('div', { class: 'ap-ppt-arrows' }, prevBtn, nextBtn);
  stage.append(viewport, arrows, counterEl);
  const root = h('div', { class: 'ap-viewer ap-pptx ap-pptxjs' }, stage, film);

  let viewer = null;
  let destroyed = false;
  let activeIndex = 0;
  let totalSlides = 0;
  let baseW = 1280;
  let baseH = 720;
  let thumbButtons = [];
  let thumbHandles = [];
  let thumbTimer = null;
  const extraTimers = new Set();
  let resizeObserver = null;
  let fitRaf = null;
  let renderSeq = 0;
  let lastFitW = 0;
  let lastFitH = 0;

  const clearTimers = () => {
    if (thumbTimer) {
      clearTimeout(thumbTimer);
      thumbTimer = null;
    }
    if (fitRaf !== null) {
      cancelAnimationFrame(fitRaf);
      fitRaf = null;
    }
  };

  container.appendChild(root);

  try {
    const { PptxViewer, RECOMMENDED_ZIP_LIMITS } = await loadPptxLib();
    const zipLimits = {
      ...RECOMMENDED_ZIP_LIMITS,
      maxEntries: 8000,
      maxEntryUncompressedBytes: 128 * 1024 * 1024,
      maxTotalUncompressedBytes: 512 * 1024 * 1024,
      maxMediaBytes: 384 * 1024 * 1024
    };
    const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    viewer = await PptxViewer.open(copy, mount, {
      renderMode: 'slide',
      fitMode: 'contain',
      zipLimits,
      pdfjs: false,
      externalMedia: 'block',
      lazySlides: true,
      lazyMedia: true,
      // Office-embedded EOT font payloads can add several seconds of decompression on
      // real decks (and most desktop Office/WPS installs already have these fonts).
      // Skipping them keeps first paint fast; layout and text metrics still match.
      embeddedFontLimits: { maxFaces: 0 },
      onSlideError: (index, error) => {
        console.warn(`[AttachmentPreview] PPTX slide ${index + 1} rendered with errors:`, error);
      }
    });
    if (destroyed || !viewer) return null;
    baseW = Number(viewer.slideWidth) || 1280;
    baseH = Number(viewer.slideHeight) || 720;
    totalSlides = Math.max(0, Number(viewer.slideCount) || 0);
    if (!totalSlides) throw new Error('演示文稿中没有任何幻灯片');
    activeIndex = Math.max(0, Math.min(totalSlides - 1, Number(viewer.currentSlideIndex) || 0));
  } catch (error) {
    clearTimers();
    try {
      viewer?.destroy?.();
    } catch {
      // ignore
    }
    root.remove();
    throw new Error(describePptxError(error), { cause: error });
  }

  // The renderer fits the slide to the mount width; size the mount to a box that fits
  // inside both the available width and height so the whole slide stays visible.
  const fitStage = () => {
    if (destroyed || !viewer) return;
    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    if (!vw || !vh) return;
    const aspect = baseW / baseH;
    const fitW = Math.max(80, Math.floor(Math.min(vw, vh * aspect)));
    const fitH = Math.max(45, Math.round(fitW / aspect));
    if (Math.abs(fitW - lastFitW) < 1 && Math.abs(fitH - lastFitH) < 1) return;
    lastFitW = fitW;
    lastFitH = fitH;
    mount.style.width = `${fitW}px`;
    mount.style.height = `${fitH}px`;
  };

  fitStage();
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => {
      if (destroyed) return;
      if (fitRaf !== null) return;
      fitRaf = requestAnimationFrame(() => {
        fitRaf = null;
        fitStage();
      });
    });
    resizeObserver.observe(viewport);
  }

  const getThumbMetrics = () => {
    const compact = window.innerWidth <= 760;
    const innerH = compact ? 52 : 70;
    const aspect = baseW / baseH;
    const innerW = Math.max(48, Math.min(168, Math.round(innerH * aspect)));
    return { innerW, innerH };
  };

  for (let i = 0; i < totalSlides; i += 1) {
    const metrics = getThumbMetrics();
    const wrap = h('span', { class: 'ap-thumb-wrap' }, h('span', { class: 'ap-thumb-skeleton' }));
    wrap.style.width = `${metrics.innerW}px`;
    wrap.style.height = `${metrics.innerH}px`;
    const button = h(
      'button',
      {
        type: 'button',
        class: 'ap-thumb',
        role: 'tab',
        'aria-label': `第 ${i + 1} 张幻灯片`,
        'aria-selected': 'false',
        title: `第 ${i + 1} 张幻灯片`,
        onclick: () => activate(i)
      },
      wrap,
      h('span', { class: 'ap-thumb-num' }, String(i + 1))
    );
    button.style.width = `${metrics.innerW + 4}px`;
    button.style.height = `${metrics.innerH + 4}px`;
    thumbButtons.push(button);
    film.appendChild(button);
  }

  const renderThumb = async (index) => {
    if (destroyed || !viewer) return;
    const button = thumbButtons[index];
    if (!button) return;
    const wrap = button.querySelector('.ap-thumb-wrap');
    if (!wrap || wrap.querySelector('[data-pptx-thumbnail]')) return;
    const metrics = getThumbMetrics();
    wrap.style.width = `${metrics.innerW}px`;
    wrap.style.height = `${metrics.innerH}px`;
    button.style.width = `${metrics.innerW + 4}px`;
    button.style.height = `${metrics.innerH + 4}px`;
    try {
      const handle = viewer.renderThumbnailToContainer(index, wrap, { width: metrics.innerW });
      if (!handle) return;
      thumbHandles[index] = handle;
      const skeleton = wrap.querySelector('.ap-thumb-skeleton');
      if (handle.ready && typeof handle.ready.then === 'function') {
        await handle.ready;
      }
      if (destroyed) {
        try {
          handle.dispose?.();
        } catch {
          // ignore
        }
        return;
      }
      if (skeleton && skeleton.parentNode === wrap) skeleton.remove();
    } catch (error) {
      console.warn(`[AttachmentPreview] PPTX thumbnail ${index + 1} failed:`, error);
    }
  };

  let nextThumb = 0;
  const fillThumbs = () => {
    if (destroyed || !viewer) return;
    if (nextThumb >= totalSlides) {
      thumbTimer = null;
      return;
    }
    const index = nextThumb;
    nextThumb += 1;
    renderThumb(index).catch(() => {}).finally(() => {
      if (destroyed || nextThumb >= totalSlides) {
        thumbTimer = null;
        return;
      }
      thumbTimer = setTimeout(fillThumbs, 12);
    });
  };

  const updateChrome = () => {
    counterEl.textContent = `${activeIndex + 1} / ${totalSlides}`;
    prevBtn.disabled = activeIndex <= 0;
    nextBtn.disabled = activeIndex >= totalSlides - 1;
    thumbButtons.forEach((button, index) => {
      const active = index === activeIndex;
      button.classList.toggle('ap-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    const activeButton = thumbButtons[activeIndex];
    if (activeButton && typeof activeButton.scrollIntoView === 'function') {
      try {
        activeButton.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      } catch {
        // ignore
      }
    }
  };

  async function activate(index) {
    if (destroyed || !viewer) return;
    const target = Math.max(0, Math.min(totalSlides - 1, Math.round(index)));
    activeIndex = target;
    updateChrome();
    const seq = (renderSeq += 1);
    try {
      await viewer.renderSlide(target);
    } catch (error) {
      if (seq === renderSeq && !destroyed) {
        console.warn(`[AttachmentPreview] PPTX slide ${target + 1} failed:`, error);
      }
      return;
    }
    if (seq !== renderSeq || destroyed) return;
    updateChrome();
  }

  prevBtn.addEventListener('click', () => activate(activeIndex - 1));
  nextBtn.addEventListener('click', () => activate(activeIndex + 1));

  const onShow = () => {
    if (destroyed) return;
    lastFitW = 0;
    lastFitH = 0;
    fitStage();
    const timer = setTimeout(() => {
      extraTimers.delete(timer);
      if (destroyed) return;
      lastFitW = 0;
      lastFitH = 0;
      fitStage();
    }, 260);
    extraTimers.add(timer);
  };

  updateChrome();
  fillThumbs();

  function handleKeyDown(event) {
    if (destroyed || event.ctrlKey || event.metaKey || event.altKey) return false;
    const key = event.key;
    if (key === 'ArrowLeft' || key === 'PageUp') {
      if (activeIndex > 0) activate(activeIndex - 1);
      return true;
    }
    if (key === 'ArrowRight' || key === 'PageDown') {
      if (activeIndex < totalSlides - 1) activate(activeIndex + 1);
      return true;
    }
    if (key === 'Home') {
      if (activeIndex !== 0) activate(0);
      return true;
    }
    if (key === 'End') {
      if (activeIndex !== totalSlides - 1) activate(totalSlides - 1);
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
      clearTimers();
      for (const timer of extraTimers) clearTimeout(timer);
      extraTimers.clear();
      resizeObserver?.disconnect();
      resizeObserver = null;
      for (const handle of thumbHandles) {
        try {
          handle?.dispose?.();
        } catch {
          // ignore
        }
      }
      thumbHandles = [];
      thumbButtons = [];
      try {
        viewer?.destroy?.();
      } catch {
        // ignore
      }
      viewer = null;
    }
  };
}
