// Modal shell: isolated with Shadow DOM, supports a centred fixed-size window and a true
// fullscreen window, with the download button anchored at the bottom-right corner.

import styles from '../styles.css';
import { h, clear } from './dom.js';
import { icon } from './icons.js';

const MODAL_MARKUP = `
<div class="ap-root" data-mode="fixed" data-state="loading">
  <div class="ap-backdrop" data-ap-backdrop></div>
  <section class="ap-dialog" role="dialog" aria-modal="true" aria-labelledby="ap-title" tabindex="-1">
    <header class="ap-header">
      <div class="ap-file-icon" data-ap-icon>FILE</div>
      <div class="ap-title-wrap">
        <h2 class="ap-title" id="ap-title" data-ap-title></h2>
        <div class="ap-meta">
          <span class="ap-meta-type" data-ap-type></span>
          <span class="ap-meta-dot" data-ap-dot></span>
          <span class="ap-meta-size" data-ap-size></span>
        </div>
      </div>
      <div class="ap-header-actions">
        <button type="button" class="ap-close-btn ap-settings-btn" data-ap-settings-btn title="设置" aria-label="打开附件预览设置"></button>
        <button type="button" class="ap-mode-btn" data-ap-mode-btn>
          <span class="ap-icon-slot" data-ap-mode-icon></span>
          <span class="ap-mode-label" data-ap-mode-label>全屏</span>
        </button>
        <button type="button" class="ap-close-btn" data-ap-close></button>
      </div>
    </header>
    <div class="ap-body">
      <div class="ap-state ap-state-loading" data-ap-loading>
        <div class="ap-loading-box">
          <div class="ap-spinner" aria-hidden="true"></div>
          <div class="ap-loading-title" data-ap-loading-title>正在获取附件…</div>
          <div class="ap-loading-detail" data-ap-loading-detail></div>
          <div class="ap-progress" data-ap-progress><div class="ap-progress-bar" data-ap-progress-bar></div></div>
          <button type="button" class="ap-text-btn" data-ap-cancel>取消</button>
        </div>
      </div>
      <div class="ap-state ap-state-error" data-ap-error role="alert" hidden>
        <div class="ap-error-box">
          <div class="ap-error-icon" data-ap-error-icon></div>
          <h3 class="ap-error-title" data-ap-error-title>预览失败</h3>
          <p class="ap-error-message" data-ap-error-message></p>
          <div class="ap-error-detail" data-ap-error-detail hidden></div>
          <div class="ap-error-actions" data-ap-error-actions></div>
        </div>
      </div>
      <div class="ap-content" data-ap-content hidden></div>
    </div>
    <footer class="ap-footer">
      <div class="ap-save-info">
        <span class="ap-save-label">下载文件名</span>
        <span class="ap-save-name" data-ap-save-name></span>
      </div>
      <button type="button" class="ap-download-btn" data-ap-download disabled>
        <span class="ap-icon-slot" data-ap-download-icon></span>
        <span data-ap-download-label>下载附件</span>
      </button>
    </footer>
    <div class="ap-toast" data-ap-toast role="status" aria-live="polite">
      <span class="ap-toast-icon" data-ap-toast-icon></span>
      <span class="ap-toast-text" data-ap-toast-text></span>
    </div>
  </section>
</div>`;

export class PreviewModal {
  constructor(options = {}) {
    this.options = options;
    this.onClose = typeof options.onClose === 'function' ? options.onClose : () => {};
    this.onRetry = typeof options.onRetry === 'function' ? options.onRetry : () => {};
    this.onDownload = typeof options.onDownload === 'function' ? options.onDownload : () => {};
    this.onOpenExternal = typeof options.onOpenExternal === 'function' ? options.onOpenExternal : () => {};
    this.onOpenSettings = typeof options.onOpenSettings === 'function' ? options.onOpenSettings : null;
    this.onKeyDown = null;
    this.mode = options.initialMode === 'fullscreen' ? 'fullscreen' : 'fixed';
    this.destroyed = false;
    this.toastTimer = null;
    this.previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this._handleKeyDown = this._handleKeyDown.bind(this);
    this._build();
    this._lockScroll();
    this._bind();
    this.root.dataset.mode = this.mode;
    this._setModeUi(this.mode);
    this.dialog.focus({ preventScroll: true });
    const reveal = () => {
      if (!this.destroyed) this.root.classList.add('ap-visible');
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(reveal);
    else setTimeout(reveal, 0);
  }

  _build() {
    this.host = document.createElement('div');
    this.host.setAttribute('data-web-attachment-preview', '');
    this.host.setAttribute('data-ap-ignore', '');
    // Style the host through CSSOM properties (inline style attributes / <style> tags can be
    // blocked on pages with a strict Content-Security-Policy).
    this.host.style.setProperty('position', 'fixed');
    this.host.style.setProperty('inset', '0');
    this.host.style.setProperty('z-index', '2147483647');
    this.host.style.setProperty('display', 'block');
    this.host.style.setProperty('pointer-events', 'none');
    this.shadowRoot = this.host.attachShadow({ mode: 'open' });

    this._sheet = null;
    try {
      if (typeof CSSStyleSheet === 'function' && 'adoptedStyleSheets' in this.shadowRoot) {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(styles);
        this.shadowRoot.adoptedStyleSheets = [...this.shadowRoot.adoptedStyleSheets, sheet];
        this._sheet = sheet;
      }
    } catch {
      this._sheet = null;
    }
    if (!this._sheet) {
      const style = document.createElement('style');
      style.textContent = styles;
      this.shadowRoot.appendChild(style);
    }

    const template = document.createElement('template');
    template.innerHTML = MODAL_MARKUP;
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this.root = this.shadowRoot.querySelector('.ap-root');
    this.backdrop = this.shadowRoot.querySelector('[data-ap-backdrop]');
    this.dialog = this.shadowRoot.querySelector('.ap-dialog');
    this.iconEl = this.shadowRoot.querySelector('[data-ap-icon]');
    this.titleEl = this.shadowRoot.querySelector('[data-ap-title]');
    this.typeEl = this.shadowRoot.querySelector('[data-ap-type]');
    this.dotEl = this.shadowRoot.querySelector('[data-ap-dot]');
    this.sizeEl = this.shadowRoot.querySelector('[data-ap-size]');
    this.settingsBtn = this.shadowRoot.querySelector('[data-ap-settings-btn]');
    this.modeBtn = this.shadowRoot.querySelector('[data-ap-mode-btn]');
    this.modeIconEl = this.shadowRoot.querySelector('[data-ap-mode-icon]');
    this.modeLabelEl = this.shadowRoot.querySelector('[data-ap-mode-label]');
    this.closeBtn = this.shadowRoot.querySelector('[data-ap-close]');
    this.loadingEl = this.shadowRoot.querySelector('[data-ap-loading]');
    this.loadingTitleEl = this.shadowRoot.querySelector('[data-ap-loading-title]');
    this.loadingDetailEl = this.shadowRoot.querySelector('[data-ap-loading-detail]');
    this.progressEl = this.shadowRoot.querySelector('[data-ap-progress]');
    this.progressBarEl = this.shadowRoot.querySelector('[data-ap-progress-bar]');
    this.cancelBtn = this.shadowRoot.querySelector('[data-ap-cancel]');
    this.errorEl = this.shadowRoot.querySelector('[data-ap-error]');
    this.errorIconEl = this.shadowRoot.querySelector('[data-ap-error-icon]');
    this.errorTitleEl = this.shadowRoot.querySelector('[data-ap-error-title]');
    this.errorMessageEl = this.shadowRoot.querySelector('[data-ap-error-message]');
    this.errorDetailEl = this.shadowRoot.querySelector('[data-ap-error-detail]');
    this.errorActionsEl = this.shadowRoot.querySelector('[data-ap-error-actions]');
    this.contentEl = this.shadowRoot.querySelector('[data-ap-content]');
    this.saveNameEl = this.shadowRoot.querySelector('[data-ap-save-name]');
    this.downloadBtn = this.shadowRoot.querySelector('[data-ap-download]');
    this.downloadIconEl = this.shadowRoot.querySelector('[data-ap-download-icon]');
    this.downloadLabelEl = this.shadowRoot.querySelector('[data-ap-download-label]');
    this.toastEl = this.shadowRoot.querySelector('[data-ap-toast]');
    this.toastIconEl = this.shadowRoot.querySelector('[data-ap-toast-icon]');
    this.toastTextEl = this.shadowRoot.querySelector('[data-ap-toast-text]');

    this.closeBtn.appendChild(icon('close', 17));
    this.settingsBtn.appendChild(icon('settings', 16));
    this.settingsBtn.hidden = !this.onOpenSettings;
    this.modeIconEl.appendChild(icon('expand', 16));
    this.errorIconEl.appendChild(icon('alert', 28));
    this.downloadIconEl.appendChild(icon('download', 17));
    this.toastIconEl.appendChild(icon('check', 13));

    (document.documentElement || document.body).appendChild(this.host);
  }

  _lockScroll() {
    const html = document.documentElement;
    const body = document.body;
    this._prevHtmlOverflow = html.style.overflow;
    this._prevBodyPaddingRight = body ? body.style.paddingRight : '';
    const scrollbarWidth = Math.max(0, window.innerWidth - html.clientWidth);
    html.style.overflow = 'hidden';
    if (body && scrollbarWidth > 0) {
      const current = parseFloat(getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${current + scrollbarWidth}px`;
    }
  }

  _unlockScroll() {
    const html = document.documentElement;
    const body = document.body;
    html.style.overflow = this._prevHtmlOverflow || '';
    if (body) body.style.paddingRight = this._prevBodyPaddingRight || '';
  }

  _bind() {
    this._onCloseClick = () => this.requestClose('button');
    this._onBackdropClick = () => {
      if (this.mode === 'fixed' && this.options.closeOnBackdrop !== false) this.requestClose('backdrop');
    };
    this._onSettingsClick = () => {
      if (this.onOpenSettings) this.onOpenSettings();
    };
    this._onModeClick = () => this.toggleMode();
    this._onDownloadClick = () => {
      if (this.downloadBtn.disabled) return;
      this.onDownload();
    };
    this._onCancelClick = () => this.requestClose('cancel');
    this.closeBtn.addEventListener('click', this._onCloseClick);
    this.settingsBtn.addEventListener('click', this._onSettingsClick);
    this.backdrop.addEventListener('click', this._onBackdropClick);
    this.modeBtn.addEventListener('click', this._onModeClick);
    this.downloadBtn.addEventListener('click', this._onDownloadClick);
    this.cancelBtn.addEventListener('click', this._onCancelClick);
    document.addEventListener('keydown', this._handleKeyDown, true);
  }

  _handleKeyDown(event) {
    if (this.destroyed) return;
    if (event.key === 'Escape') {
      if (event.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      this.requestClose('escape');
      return;
    }
    if (event.key === 'Tab') {
      this._trapFocus(event);
      return;
    }
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
    const target = path[0] instanceof Element ? path[0] : event.target;
    const editing = target instanceof HTMLElement && (
      target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' || target.isContentEditable
    );
    if ((event.key === 'f' || event.key === 'F') && !editing && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      event.stopPropagation();
      this.toggleMode();
      return;
    }
    if (!editing && typeof this.onKeyDown === 'function') {
      const handled = this.onKeyDown(event, target);
      if (handled) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
  }

  _trapFocus(event) {
    const focusables = [...this.dialog.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )].filter((el) => !el.closest('[hidden]') && el.getClientRects().length > 0);
    if (!focusables.length) {
      event.preventDefault();
      this.dialog.focus({ preventScroll: true });
      return;
    }
    const active = this.shadowRoot.activeElement;
    const currentIndex = focusables.indexOf(active);
    if (event.shiftKey) {
      if (currentIndex <= 0) {
        event.preventDefault();
        focusables[focusables.length - 1].focus();
      }
    } else if (currentIndex === -1 || currentIndex === focusables.length - 1) {
      event.preventDefault();
      focusables[0].focus();
    }
  }

  requestClose(reason = 'close') {
    if (this.destroyed) return;
    this.onClose(reason);
  }

  setRendererKeyHandler(handler) {
    this.onKeyDown = typeof handler === 'function' ? handler : null;
  }

  _showState(state) {
    this.root.dataset.state = state;
    this.loadingEl.hidden = state !== 'loading';
    this.errorEl.hidden = state !== 'error';
    this.contentEl.hidden = state !== 'content';
  }

  setHeaderInfo({ title, format, sizeText = '' } = {}) {
    if (format) {
      this.iconEl.className = `ap-file-icon ap-tone-${format.tone || 'slate'}`;
      this.iconEl.textContent = format.short || 'FILE';
      this.typeEl.textContent = format.label || '';
      this.typeEl.hidden = !format.label;
    }
    if (title !== undefined) {
      this.titleEl.textContent = title || '附件预览';
      this.titleEl.title = title || '';
    }
    this.sizeEl.textContent = sizeText || '';
    this.sizeEl.hidden = !sizeText;
    this.dotEl.hidden = !sizeText || !this.typeEl.textContent;
  }

  setSaveName(name) {
    const value = name || '—';
    this.saveNameEl.textContent = value;
    this.saveNameEl.title = name || '';
    this._syncDownloadTitle();
  }

  _syncDownloadTitle() {
    if (this.downloadBtn.disabled) {
      this.downloadBtn.title = '附件准备完成后即可下载';
    } else {
      this.downloadBtn.title = `下载附件：${this.saveNameEl.textContent}`;
    }
  }

  setDownloadState(enabled, label = '下载附件') {
    this.downloadBtn.disabled = !enabled;
    this.downloadLabelEl.textContent = label;
    this._syncDownloadTitle();
  }

  setLoading({ title = '正在获取附件…', detail = '', progress = null, indeterminate = false, showCancel = true } = {}) {
    this._showState('loading');
    this.loadingTitleEl.textContent = title;
    this.loadingDetailEl.textContent = detail || '';
    const showProgress = indeterminate || typeof progress === 'number';
    this.progressEl.hidden = !showProgress;
    if (indeterminate || typeof progress !== 'number') {
      this.progressEl.classList.add('ap-indeterminate');
      this.progressBarEl.style.width = '';
    } else {
      this.progressEl.classList.remove('ap-indeterminate');
      this.progressBarEl.style.width = `${Math.max(0, Math.min(100, Math.round(progress * 100)))}%`;
    }
    this.cancelBtn.hidden = !showCancel;
  }

  setError({ title = '预览失败', message = '', detail = '', actions = [] } = {}) {
    this._showState('error');
    this.errorTitleEl.textContent = title;
    this.errorMessageEl.textContent = message;
    if (detail) {
      this.errorDetailEl.textContent = detail;
      this.errorDetailEl.hidden = false;
    } else {
      this.errorDetailEl.textContent = '';
      this.errorDetailEl.hidden = true;
    }
    clear(this.errorActionsEl);
    for (const action of actions) {
      if (!action || !action.label) continue;
      const button = h(
        'button',
        {
          type: 'button',
          class: `ap-btn ap-btn-${action.kind || 'secondary'}`,
          onclick: () => action.onClick?.()
        },
        action.icon ? icon(action.icon, 15) : null,
        action.label
      );
      this.errorActionsEl.appendChild(button);
    }
    this.errorActionsEl.hidden = !this.errorActionsEl.childElementCount;
  }

  setContent(node) {
    clear(this.contentEl);
    if (node) this.contentEl.appendChild(node);
    this._showState('content');
  }

  setMode(mode) {
    if (mode !== 'fixed' && mode !== 'fullscreen') return;
    if (this.mode === mode) return;
    this.mode = mode;
    this.root.dataset.mode = mode;
    this._setModeUi(mode);
  }

  _setModeUi(mode) {
    clear(this.modeIconEl);
    this.modeIconEl.appendChild(icon(mode === 'fixed' ? 'expand' : 'compress', 16));
    const isFixed = mode === 'fixed';
    this.modeLabelEl.textContent = isFixed ? '全屏' : '退出全屏';
    this.modeBtn.title = isFixed ? '全屏显示 (F)' : '退出全屏 (F)';
    this.modeBtn.setAttribute('aria-label', isFixed ? '切换到全屏弹窗' : '切换回居中弹窗');
  }

  toggleMode() {
    this.setMode(this.mode === 'fixed' ? 'fullscreen' : 'fixed');
  }

  showToast(message) {
    if (!message || this.destroyed) return;
    this.toastTextEl.textContent = message;
    this.toastEl.classList.add('ap-show');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.classList.remove('ap-show');
      this.toastTimer = null;
    }, 2800);
  }

  focusDialog() {
    if (!this.destroyed) this.dialog.focus({ preventScroll: true });
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    document.removeEventListener('keydown', this._handleKeyDown, true);
    this.closeBtn.removeEventListener('click', this._onCloseClick);
    this.settingsBtn.removeEventListener('click', this._onSettingsClick);
    this.backdrop.removeEventListener('click', this._onBackdropClick);
    this.modeBtn.removeEventListener('click', this._onModeClick);
    this.downloadBtn.removeEventListener('click', this._onDownloadClick);
    this.cancelBtn.removeEventListener('click', this._onCancelClick);
    this._unlockScroll();
    if (this.host.parentNode) this.host.parentNode.removeChild(this.host);
    const previous = this.previousFocus;
    if (previous && previous.isConnected && typeof previous.focus === 'function') {
      try {
        previous.focus({ preventScroll: true });
      } catch {
        // ignore
      }
    }
  }
}
