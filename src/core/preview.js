// Preview session controller: fetch -> inspect -> render, with download and cleanup.

import { PreviewModal } from '../ui/modal.js';
import { clear } from '../ui/dom.js';
import { renderAttachment } from '../renderers/index.js';
import {
  AttachmentFetchError,
  describeFetchError,
  fetchAttachment,
  isAbortError
} from './fetcher.js';
import { ensureExtension } from './filename.js';
import { inspectAttachmentBlob } from './sniff.js';
import { formatBytes } from './text.js';
import { triggerBlobDownload } from './download.js';
import { getSettings, isFormatEnabled } from './settings.js';
import { openSettingsPanel } from '../ui/settings.js';

let activeSession = null;

function isHttpUrl(url) {
  return /^https?:\/\//i.test(String(url || ''));
}

function destroyedRenderer(session) {
  const renderer = session.renderer;
  session.renderer = null;
  if (session.modal) session.modal.setRendererKeyHandler(null);
  if (renderer && typeof renderer.destroy === 'function') {
    try {
      renderer.destroy();
    } catch (error) {
      console.warn('[AttachmentPreview] Renderer cleanup failed:', error);
    }
  }
}

function downloadSession(session) {
  if (session.closed || !session.blob || !session.saveName) return;
  try {
    triggerBlobDownload(session.blob, session.saveName);
    session.modal.showToast(`已开始下载：${session.saveName}`);
  } catch (error) {
    console.warn('[AttachmentPreview] Download failed:', error);
    session.modal.showToast('下载启动失败，请重试');
  }
}

function openExternal(session) {
  if (session.closed) return;
  const url = session.attachment?.url;
  if (!url) return;
  try {
    window.open(url, '_blank', 'noopener,noreferrer');
  } catch {
    session.modal.showToast('无法打开新标签页，请检查浏览器弹窗拦截设置');
  }
}

function closeSession(session) {
  if (!session || session.closed) return;
  session.closed = true;
  session.opSeq += 1;
  try {
    session.fetchAbort?.abort();
  } catch {
    // ignore
  }
  destroyedRenderer(session);
  if (session.modal) {
    try {
      session.modal.destroy();
    } catch (error) {
      console.warn('[AttachmentPreview] Modal cleanup failed:', error);
    }
  }
  if (activeSession === session) activeSession = null;
}

function showFetchError(session, error) {
  const { modal } = session;
  modal.setRendererKeyHandler(null);
  modal.setDownloadState(false, '无法下载');
  const actions = [
    {
      label: '重试',
      kind: 'primary',
      icon: 'refresh',
      onClick: () => {
        loadAttachment(session).catch(() => {});
      }
    }
  ];
  if (isHttpUrl(session.attachment.url)) {
    actions.push({
      label: '在新标签页打开原链接',
      kind: 'secondary',
      icon: 'external',
      onClick: () => openExternal(session)
    });
  }
  const details = Array.isArray(error?.attempts) && error.attempts.length > 1
    ? error.attempts.filter((item, index, list) => item && list.indexOf(item) === index).join('\n')
    : '';
  modal.setError({
    title: '无法获取附件',
    message: describeFetchError(error),
    detail: details === describeFetchError(error) ? '' : details,
    actions
  });
}

function showHtmlResponseError(session, info) {
  const { modal } = session;
  modal.setRendererKeyHandler(null);
  modal.setDownloadState(false, '无法下载');
  const canOpen = isHttpUrl(session.attachment.url);
  const retryAction = {
    label: canOpen ? '登录后重试' : '重试',
    kind: canOpen ? 'secondary' : 'primary',
    icon: 'refresh',
    onClick: () => {
      loadAttachment(session).catch(() => {});
    }
  };
  const actions = canOpen
    ? [
        {
          label: '在新标签页打开（登录）',
          kind: 'primary',
          icon: 'external',
          onClick: () => openExternal(session)
        },
        retryAction
      ]
    : [retryAction];
  modal.setError({
    title: '需要登录后才能获取附件',
    message: '服务器返回的是登录页或权限提示，而不是附件文件。请先在新标签页打开原链接完成登录，再回到这里点击“登录后重试”。',
    detail: info?.contentType ? `响应类型：${info.contentType}` : '',
    actions
  });
}

function showLargeFileError(session, { sizeBytes, maxFileSizeMB }) {
  const { modal } = session;
  modal.setRendererKeyHandler(null);
  modal.setDownloadState(true, '下载附件');
  modal.setError({
    title: '文件过大，已跳过在线预览',
    message: `该附件大小为 ${formatBytes(sizeBytes)}，超过当前设置的在线预览上限 ${maxFileSizeMB} MB。你仍然可以直接下载，或打开设置调高上限（设为 0 表示不限制）。`,
    detail: `附件大小：${formatBytes(sizeBytes)} · 当前上限：${maxFileSizeMB} MB`,
    actions: [
      {
        label: '下载附件',
        kind: 'primary',
        icon: 'download',
        onClick: () => downloadSession(session)
      },
      {
        label: '调整预览上限',
        kind: 'secondary',
        icon: 'settings',
        onClick: () => openSettingsPanel({ tab: 'behavior' })
      },
      {
        label: '重试',
        kind: 'secondary',
        icon: 'refresh',
        onClick: () => {
          loadAttachment(session).catch(() => {});
        }
      }
    ]
  });
}

function showFormatDisabledError(session, { ext, format }) {
  const { modal } = session;
  modal.setRendererKeyHandler(null);
  modal.setDownloadState(true, '下载附件');
  const label = format?.label || (ext ? ext.toUpperCase() : '该类型');
  const actions = [
    {
      label: '下载附件',
      kind: 'primary',
      icon: 'download',
      onClick: () => downloadSession(session)
    },
    {
      label: '打开格式设置',
      kind: 'secondary',
      icon: 'settings',
      onClick: () => openSettingsPanel({ tab: 'formats' })
    },
    {
      label: '重试',
      kind: 'secondary',
      icon: 'refresh',
      onClick: () => {
        loadAttachment(session).catch(() => {});
      }
    }
  ];
  if (isHttpUrl(session.attachment.url)) {
    actions.push({
      label: '在新标签页打开',
      kind: 'link',
      icon: 'external',
      onClick: () => openExternal(session)
    });
  }
  modal.setError({
    title: '该文件格式的在线预览已关闭',
    message: `根据当前设置，「${label}」格式（.${ext}）不会在线预览。你可以直接下载附件，或到格式设置中重新开启此格式。`,
    detail: `格式开关：.${ext} · 状态：已关闭`,
    actions
  });
}

function showRenderError(session, error) {
  const { modal } = session;
  modal.setRendererKeyHandler(null);
  const actions = [
    {
      label: '下载附件',
      kind: 'primary',
      icon: 'download',
      onClick: () => downloadSession(session)
    },
    {
      label: '重试',
      kind: 'secondary',
      icon: 'refresh',
      onClick: () => {
        loadAttachment(session).catch(() => {});
      }
    }
  ];
  if (isHttpUrl(session.attachment.url)) {
    actions.push({
      label: '在新标签页打开',
      kind: 'link',
      icon: 'external',
      onClick: () => openExternal(session)
    });
  }
  const causeMessage = error?.cause?.message ? String(error.cause.message) : '';
  modal.setError({
    title: '无法在线预览此附件',
    message: error?.message || '解析附件时出现问题，文件可能已损坏。',
    detail: causeMessage && causeMessage !== error?.message ? causeMessage : '',
    actions
  });
  // The bytes were fetched successfully, so downloading still works.
  modal.setDownloadState(true, '下载附件');
}

function updateProgress(session, progress) {
  const now = Date.now();
  const ratio = typeof progress.ratio === 'number' ? progress.ratio : null;
  if (ratio !== 1 && now - (session.lastProgressAt || 0) < 70) return;
  session.lastProgressAt = now;
  const { modal } = session;
  const total = Number(progress.total) || 0;
  const loaded = Number(progress.loaded) || 0;
  if (total > 0 && ratio !== null) {
    modal.setLoading({
      title: '正在获取附件…',
      detail: `${formatBytes(loaded)} / ${formatBytes(total)} · ${Math.round(ratio * 100)}%`,
      progress: ratio,
      indeterminate: false,
      showCancel: true
    });
  } else {
    modal.setLoading({
      title: '正在获取附件…',
      detail: loaded > 0 ? `已获取 ${formatBytes(loaded)}` : '正在连接附件地址…',
      progress: null,
      indeterminate: true,
      showCancel: true
    });
  }
}

async function loadAttachment(session) {
  if (session.closed) return;
  const token = (session.opSeq += 1);
  const { modal, attachment } = session;
  const isCurrent = () => !session.closed && token === session.opSeq;

  try {
    session.fetchAbort?.abort();
  } catch {
    // ignore
  }
  session.fetchAbort = new AbortController();
  const signal = session.fetchAbort.signal;
  session.lastProgressAt = 0;
  session.blob = null;
  session.bytes = null;
  session.rendererInfo = null;
  destroyedRenderer(session);
  if (modal.contentEl) clear(modal.contentEl);
  modal.setHeaderInfo({ sizeText: '' });
  modal.setSaveName(attachment.pageName);
  modal.setDownloadState(false, '下载附件');
  modal.setLoading({
    title: '正在获取附件…',
    detail: '正在连接附件地址…',
    indeterminate: true,
    showCancel: true
  });

  let fetched;
  try {
    fetched = await fetchAttachment(attachment.url, {
      signal,
      onProgress: (progress) => {
        if (isCurrent()) updateProgress(session, progress);
      }
    });
  } catch (error) {
    if (!isCurrent() || isAbortError(error)) return;
    console.warn('[AttachmentPreview] Fetch failed:', error);
    showFetchError(session, error);
    return;
  }
  if (!isCurrent()) return;

  if (!fetched.blob || fetched.blob.size === 0) {
    showFetchError(session, new AttachmentFetchError('附件内容为空（0 字节），无法预览。'));
    return;
  }

  let info;
  try {
    info = await inspectAttachmentBlob(fetched.blob, attachment.extHint, fetched.contentType);
  } catch (error) {
    console.warn('[AttachmentPreview] Type inspection failed:', error);
    info = null;
  }
  if (!isCurrent()) return;

  if (info?.htmlError) {
    showHtmlResponseError(session, info);
    return;
  }

  const actualFormat = info?.format || attachment.formatHint;
  if (!actualFormat) {
    showRenderError(session, new Error('无法识别附件格式，请下载后查看。'));
    return;
  }
  const actualExt = info?.ext || attachment.extHint;
  const saveName = ensureExtension(attachment.pageName, actualExt);
  const sizeText = formatBytes(fetched.blob.size);

  session.blob = fetched.blob;
  session.format = actualFormat;
  session.saveName = saveName;
  session.rendererInfo = {
    ext: actualExt,
    format: actualFormat,
    sizeBytes: fetched.blob.size,
    contentType: fetched.contentType,
    contentDisposition: fetched.contentDisposition,
    finalUrl: fetched.finalUrl
  };
  modal.setHeaderInfo({ title: saveName, format: actualFormat, sizeText });
  modal.setSaveName(saveName);
  modal.setDownloadState(true, '下载附件');

  const liveSettings = getSettings();
  const maxFileSizeMB = Number(liveSettings.maxFileSizeMB) || 0;
  if (maxFileSizeMB > 0 && fetched.blob.size > maxFileSizeMB * 1024 * 1024) {
    showLargeFileError(session, { sizeBytes: fetched.blob.size, maxFileSizeMB });
    return;
  }

  if (info?.encrypted) {
    showRenderError(session, new Error('该文件已加密或受密码保护，无法在线预览。请下载后使用 Microsoft Office / WPS 输入密码打开。'));
    return;
  }

  if (actualExt && !isFormatEnabled(actualExt, liveSettings)) {
    showFormatDisabledError(session, { ext: actualExt, format: actualFormat });
    return;
  }

  let bytes;
  try {
    bytes = new Uint8Array(await fetched.blob.arrayBuffer());
  } catch (error) {
    if (!isCurrent()) return;
    showFetchError(session, new AttachmentFetchError('读取附件内容失败，请重试。', { cause: error }));
    return;
  }
  if (!isCurrent()) return;
  session.bytes = bytes;

  const isSupported = actualFormat.renderer && actualFormat.renderer !== 'unsupported';
  if (isSupported) {
    modal.setLoading({
      title: '正在解析文档…',
      detail: `${actualFormat.label} · ${sizeText}`,
      indeterminate: true,
      showCancel: false
    });
    // Let the browser paint the loading state before CPU-heavy parsing begins.
    await new Promise((resolve) => setTimeout(resolve, 16));
    if (!isCurrent()) return;
  }

  const contentEl = modal.contentEl;
  clear(contentEl);

  let renderer;
  let timedOut = false;
  let watchdogId = null;
  const renderPromise = Promise.resolve().then(() => renderAttachment({
    bytes,
    blob: fetched.blob,
    format: actualFormat,
    ext: actualExt,
    fileName: saveName,
    sizeBytes: fetched.blob.size,
    sizeText,
    container: contentEl,
    onDownload: () => downloadSession(session),
    onOpenExternal: () => openExternal(session),
    canOpenExternal: isHttpUrl(attachment.url),
    pdfMode: getSettings().pdfMode
  }));
  const timeoutPromise = new Promise((_, reject) => {
    watchdogId = setTimeout(() => {
      timedOut = true;
      // A renderer that eventually finishes after the timeout must not leak resources.
      renderPromise.then((lateRenderer) => {
        try {
          lateRenderer?.destroy?.();
        } catch {
          // ignore
        }
      }).catch(() => {});
      reject(new Error('解析超时，文件可能过大或格式过于复杂，请下载后查看。'));
    }, 22000);
  });
  try {
    renderer = await Promise.race([renderPromise, timeoutPromise]);
    clearTimeout(watchdogId);
  } catch (error) {
    clearTimeout(watchdogId);
    if (session.closed || token !== session.opSeq) return;
    if (timedOut) {
      // Invalidate this load so late DOM/appends cannot interfere with a future retry.
      session.opSeq += 1;
      clear(contentEl);
      showRenderError(session, error);
      return;
    }
    console.warn('[AttachmentPreview] Render failed:', error);
    clear(contentEl);
    showRenderError(session, error);
    return;
  }

  if (!isCurrent()) {
    try {
      renderer?.destroy?.();
    } catch {
      // ignore
    }
    return;
  }

  const rootNode = contentEl.firstElementChild;
  if (!rootNode) {
    try {
      renderer?.destroy?.();
    } catch {
      // ignore
    }
    showRenderError(session, new Error('预览内容生成失败，请下载后查看。'));
    return;
  }

  session.renderer = renderer || { destroy() {} };
  modal.setContent(rootNode);
  modal.setRendererKeyHandler(renderer?.handleKeyDown || null);
  if (typeof renderer?.onShow === 'function') {
    const shownRenderer = renderer;
    requestAnimationFrame(() => {
      if (session.closed || session.renderer !== shownRenderer) return;
      try {
        shownRenderer.onShow();
      } catch (error) {
        console.warn('[AttachmentPreview] onShow failed:', error);
      }
    });
  }
}

export function openAttachmentPreview(attachment) {
  if (!attachment) return;
  if (activeSession && !activeSession.closed) closeSession(activeSession);

  const session = {
    attachment,
    modal: null,
    renderer: null,
    blob: null,
    bytes: null,
    format: attachment.formatHint,
    saveName: attachment.pageName,
    rendererInfo: null,
    closed: false,
    opSeq: 0,
    fetchAbort: null,
    lastProgressAt: 0
  };

  const settings = getSettings();
  session.modal = new PreviewModal({
    initialMode: settings.defaultMode,
    closeOnBackdrop: settings.closeOnBackdrop,
    onClose: () => closeSession(session),
    onDownload: () => downloadSession(session),
    onOpenExternal: () => openExternal(session),
    onOpenSettings: () => {
      openSettingsPanel();
    }
  });

  session.modal.setHeaderInfo({
    title: attachment.pageName,
    format: attachment.formatHint,
    sizeText: ''
  });
  session.modal.setSaveName(attachment.pageName);
  session.modal.setDownloadState(false, '下载附件');

  activeSession = session;
  loadAttachment(session).catch((error) => {
    console.error('[AttachmentPreview] Unexpected preview failure:', error);
  });
  return session;
}
