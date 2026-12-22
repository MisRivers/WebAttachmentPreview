// Visual settings panel: opened from the userscript manager menu or the preview header.
// Changes are validated, persisted and applied immediately; configuration can be imported/exported as JSON.

import styles from './settings.css';
import { h, clear } from './dom.js';
import { icon } from './icons.js';
import { triggerBlobDownload } from '../core/download.js';
import {
  ALL_FORMAT_EXTS,
  PDF_MODES,
  WINDOW_MODES,
  countEnabledFormats,
  createDefaultSettings,
  exportSettingsJson,
  formatGroupsWithLabels,
  getSettings,
  isHostAllowed,
  normalizeDomainRule,
  parseSettingsJson,
  saveSettings,
  storageBackend,
  suggestDomainRules
} from '../core/settings.js';

const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.2';
const SETTINGS_FILE_NAME = 'attachment-preview-settings.json';
const TABS = ['general', 'formats', 'behavior', 'config'];
const FORMAT_GROUPS_UI = formatGroupsWithLabels();

const PANEL_MARKUP = `
<div class="set-root" data-set-root>
  <div class="set-backdrop" data-set-backdrop></div>
  <section class="set-dialog" role="dialog" aria-modal="true" aria-labelledby="set-title" tabindex="-1">
    <header class="set-header">
      <div class="set-brand">
        <span class="set-brand-mark" data-set-brand-mark></span>
        <div class="set-brand-text">
          <span class="set-brand-eyebrow">网页附件弹窗预览</span>
          <h2 class="set-title" id="set-title">脚本设置</h2>
        </div>
      </div>
      <div class="set-header-side">
        <span class="set-save-state" data-set-save-state>
          <span class="set-save-dot"></span>
          <span data-set-save-text>已自动保存</span>
        </span>
        <button type="button" class="set-icon-close" data-set-close aria-label="关闭设置" title="关闭设置 (Esc)"></button>
      </div>
    </header>
    <div class="set-shell">
      <nav class="set-nav" role="tablist" aria-label="设置分类" aria-orientation="vertical">
        <button type="button" class="set-nav-item is-active" role="tab" id="set-tab-general" data-set-tab-btn="general" aria-selected="true" aria-controls="set-panel-general">
          <span class="set-nav-icon" data-set-nav-icon="general"></span>
          <span class="set-nav-copy"><span class="set-nav-title">通用与域名</span><span class="set-nav-desc">启用范围与白黑名单</span></span>
        </button>
        <button type="button" class="set-nav-item" role="tab" id="set-tab-formats" data-set-tab-btn="formats" aria-selected="false" aria-controls="set-panel-formats" tabindex="-1">
          <span class="set-nav-icon" data-set-nav-icon="formats"></span>
          <span class="set-nav-copy"><span class="set-nav-title">文件格式</span><span class="set-nav-desc">按分类开关支持格式</span></span>
        </button>
        <button type="button" class="set-nav-item" role="tab" id="set-tab-behavior" data-set-tab-btn="behavior" aria-selected="false" aria-controls="set-panel-behavior" tabindex="-1">
          <span class="set-nav-icon" data-set-nav-icon="behavior"></span>
          <span class="set-nav-copy"><span class="set-nav-title">预览行为</span><span class="set-nav-desc">窗口、PDF 与上限</span></span>
        </button>
        <button type="button" class="set-nav-item" role="tab" id="set-tab-config" data-set-tab-btn="config" aria-selected="false" aria-controls="set-panel-config" tabindex="-1">
          <span class="set-nav-icon" data-set-nav-icon="config"></span>
          <span class="set-nav-copy"><span class="set-nav-title">配置管理</span><span class="set-nav-desc">JSON 导入导出与重置</span></span>
        </button>
        <div class="set-nav-meta">
          <span>配置存储：<strong data-set-backend>脚本管理器</strong></span>
          <span>版本 v${APP_VERSION}</span>
        </div>
      </nav>
      <div class="set-main" data-set-main>
        <section class="set-panel" id="set-panel-general" data-set-panel="general" role="tabpanel" aria-labelledby="set-tab-general"></section>
        <section class="set-panel" id="set-panel-formats" data-set-panel="formats" role="tabpanel" aria-labelledby="set-tab-formats" hidden></section>
        <section class="set-panel" id="set-panel-behavior" data-set-panel="behavior" role="tabpanel" aria-labelledby="set-tab-behavior" hidden></section>
        <section class="set-panel" id="set-panel-config" data-set-panel="config" role="tabpanel" aria-labelledby="set-tab-config" hidden></section>
      </div>
    </div>
    <div class="set-toast" data-set-toast role="status" aria-live="polite">
      <span class="set-toast-icon" data-set-toast-icon></span>
      <span data-set-toast-text></span>
    </div>
  </section>
</div>`;

function iconBox(className, name, size) {
  const el = h('span', { class: className });
  el.appendChild(icon(name, size));
  return el;
}

function deepActiveElement() {
  let active = null;
  try {
    active = document.activeElement;
    while (active && active.shadowRoot && active.shadowRoot.activeElement) {
      active = active.shadowRoot.activeElement;
    }
  } catch {
    return null;
  }
  return active instanceof HTMLElement ? active : null;
}

function currentHostname() {
  try {
    return typeof location !== 'undefined' ? location.hostname : '';
  } catch {
    return '';
  }
}

function backendLabel() {
  const backend = storageBackend();
  if (backend === 'local-storage') return '浏览器本地存储';
  if (backend === 'memory') return '仅本次会话';
  let handler = '';
  try {
    handler = typeof GM_info !== 'undefined' && GM_info ? String(GM_info.scriptHandler || '') : '';
  } catch {
    handler = '';
  }
  return handler ? `${handler} 脚本存储` : '脚本管理器存储';
}

function isEditableElement(target) {
  return !!(target && typeof target.closest === 'function' &&
    target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
}

class SettingsPanel {
  constructor(options = {}) {
    this.options = options || {};
    this.onChange = typeof this.options.onChange === 'function' ? this.options.onChange : null;
    this.onClose = typeof this.options.onClose === 'function' ? this.options.onClose : null;
    this.state = getSettings();
    this.initialTab = TABS.includes(this.options.tab) ? this.options.tab : 'general';
    this.activeTab = this.initialTab;
    this.destroyed = false;
    this.previousFocus = deepActiveElement();
    this.toastTimer = null;
    this.saveFlashTimer = null;
    this.resetArmTimer = null;
    this.resetArmed = false;
    this._ownsScrollLock = false;
    this._handleWindowKeyDown = this._handleWindowKeyDown.bind(this);
    this._build();
    this._lockScroll();
    this._bind();
    this._syncAll();
    this._showTab(this.initialTab, false);
    this._reveal();
    this.dialog.focus({ preventScroll: true });
  }

  // ----- Construction -----

  _build() {
    this.host = document.createElement('div');
    this.host.setAttribute('data-web-attachment-settings', '');
    this.host.setAttribute('data-ap-ignore', '');
    // Style the host through CSSOM properties so strict CSP pages do not block the panel.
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
    template.innerHTML = PANEL_MARKUP;
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this.root = this.shadowRoot.querySelector('[data-set-root]');
    this.backdrop = this.shadowRoot.querySelector('[data-set-backdrop]');
    this.dialog = this.shadowRoot.querySelector('.set-dialog');
    this.mainEl = this.shadowRoot.querySelector('[data-set-main]');
    this.closeBtn = this.shadowRoot.querySelector('[data-set-close]');
    this.saveStateEl = this.shadowRoot.querySelector('[data-set-save-state]');
    this.saveTextEl = this.shadowRoot.querySelector('[data-set-save-text]');
    this.backendEl = this.shadowRoot.querySelector('[data-set-backend]');
    this.toastEl = this.shadowRoot.querySelector('[data-set-toast]');
    this.toastIconEl = this.shadowRoot.querySelector('[data-set-toast-icon]');
    this.toastTextEl = this.shadowRoot.querySelector('[data-set-toast-text]');

    this.panelEls = {};
    for (const tab of TABS) {
      this.panelEls[tab] = this.shadowRoot.querySelector(`[data-set-panel="${tab}"]`);
    }
    this.navBtns = {};
    for (const tab of TABS) {
      this.navBtns[tab] = this.shadowRoot.querySelector(`[data-set-tab-btn="${tab}"]`);
    }

    this.closeBtn.appendChild(icon('close', 17));
    this.shadowRoot.querySelector('[data-set-brand-mark]').appendChild(icon('settings', 21));
    this.shadowRoot.querySelector('[data-set-nav-icon="general"]').appendChild(icon('sliders', 16));
    this.shadowRoot.querySelector('[data-set-nav-icon="formats"]').appendChild(icon('layers', 16));
    this.shadowRoot.querySelector('[data-set-nav-icon="behavior"]').appendChild(icon('monitor', 16));
    this.shadowRoot.querySelector('[data-set-nav-icon="config"]').appendChild(icon('package', 16));
    this.toastIconEl.appendChild(icon('check', 12));
    this.backendEl.textContent = backendLabel();

    this._buildGeneralPanel();
    this._buildFormatsPanel();
    this._buildBehaviorPanel();
    this._buildConfigPanel();

    (document.documentElement || document.body).appendChild(this.host);
  }

  _panelHead(title, desc) {
    return h(
      'div',
      { class: 'set-panel-head' },
      h('h3', { class: 'set-panel-title' }, title),
      h('p', { class: 'set-panel-desc' }, desc)
    );
  }

  _buildGeneralPanel() {
    const panel = this.panelEls.general;
    panel.appendChild(this._panelHead(
      '通用与域名',
      '控制脚本是否启用，以及哪些网站需要拦截附件并弹出预览。默认适配全部域名，也可以按白名单或黑名单精确控制。'
    ));

    // Master switch
    this.elEnabled = h('button', {
      type: 'button',
      class: 'set-switch',
      role: 'switch',
      'data-set-enabled': '',
      'aria-label': '启用附件弹窗预览',
      onclick: () => this._toggleEnabled()
    }, h('span', { class: 'set-switch-thumb' }));

    panel.appendChild(h('div', { class: 'set-card' },
      h('div', { class: 'set-toggle-row' },
        iconBox('set-toggle-icon', 'power', 19),
        h('div', { class: 'set-toggle-copy' },
          h('div', { class: 'set-item-title' }, '启用附件弹窗预览'),
          h('div', { class: 'set-item-desc' }, '总开关。关闭后不再拦截任何附件链接，完全恢复浏览器原生的打开或下载行为。')
        ),
        this.elEnabled
      )
    ));

    this.elPausedBanner = h('div', { class: 'set-banner', 'data-set-paused': '', hidden: true },
      icon('alert', 15),
      h('span', null, '预览已暂停：下方域名、格式与行为设置都会保留，重新开启总开关后立即生效。')
    );
    panel.appendChild(this.elPausedBanner);

    // Domain mode
    this.elHostStatus = h('span', { class: 'set-host-status', 'data-set-host-status': '' });
    this.elDomainModeBtns = {};
    const modesWrap = h('div', { class: 'set-choice-grid cols-3', role: 'radiogroup', 'aria-label': '域名适配模式' });
    const modeDefs = [
      { mode: 'all', icon: 'globe', title: '全部域名', desc: '所有网站都启用预览', badge: '默认' },
      { mode: 'whitelist', icon: 'check-circle', title: '白名单模式', desc: '仅名单内的域名启用预览' },
      { mode: 'blacklist', icon: 'ban', title: '黑名单模式', desc: '名单内的域名不启用预览' }
    ];
    for (const def of modeDefs) {
      const button = h('button', {
        type: 'button',
        class: 'set-choice',
        role: 'radio',
        'data-set-domain-mode': def.mode,
        'aria-checked': 'false',
        onclick: () => this._setDomainMode(def.mode)
      },
        iconBox('set-choice-icon', def.icon, 17),
        h('span', { class: 'set-choice-copy' },
          h('span', { class: 'set-choice-title' }, def.title, def.badge ? h('span', { class: 'set-badge' }, def.badge) : null),
          h('span', { class: 'set-choice-desc' }, def.desc)
        ),
        h('span', { class: 'set-radio-mark' }, icon('check', 10))
      );
      this.elDomainModeBtns[def.mode] = button;
      modesWrap.appendChild(button);
    }

    this.elDomainAllNote = h('div', { class: 'set-banner is-info', 'data-set-domain-all-note': '' },
      icon('info', 15),
      h('span', null, '当前适配全部域名，无需维护域名列表。切换到白名单或黑名单模式后即可添加域名。')
    );

    this.elDomainLabel = h('span', { class: 'set-field-label', 'data-set-domain-label': '' });
    this.elDomainCount = h('span', { class: 'set-count', 'data-set-domain-count': '' });
    this.elDomainInput = h('textarea', {
      class: 'set-input set-domain-input',
      'data-set-domain-input': '',
      rows: '1',
      placeholder: '输入域名或粘贴网址，例如 example.com 或 https://example.com/xxgk',
      autocomplete: 'off',
      spellcheck: 'false',
      'aria-label': '添加域名'
    });
    this.elDomainAdd = h('button', {
      type: 'button',
      class: 'set-btn set-btn-primary',
      'data-set-domain-add': '',
      onclick: () => this._addDomains()
    }, icon('plus', 15), '添加');
    this.elDomainChips = h('div', { class: 'set-chips', 'data-set-domain-chips': '' });
    this.elQuickWildcardLabel = h('span', null, '');
    this.elQuickCurrentLabel = h('span', null, '');
    this.elQuickWildcard = h('button', {
      type: 'button',
      class: 'set-quick-btn',
      'data-set-add-wildcard': '',
      onclick: () => this._addQuickDomain('wildcard')
    }, icon('plus', 13), this.elQuickWildcardLabel);
    this.elQuickCurrent = h('button', {
      type: 'button',
      class: 'set-quick-btn',
      'data-set-add-current': '',
      onclick: () => this._addQuickDomain('current')
    }, icon('plus', 13), this.elQuickCurrentLabel);
    this.elQuickRow = h('div', { class: 'set-quick-row', 'data-set-quick-row': '' },
      h('span', { class: 'set-quick-label' }, '快捷添加当前网站'),
      this.elQuickWildcard,
      this.elQuickCurrent
    );

    this.elDomainEditor = h('div', { class: 'set-domain-editor', 'data-set-domain-editor': '' },
      h('div', { class: 'set-field-head' }, this.elDomainLabel, this.elDomainCount),
      this.elQuickRow,
      h('div', { class: 'set-domain-input-row' }, this.elDomainInput, this.elDomainAdd),
      h('div', { class: 'set-hint' }, '可直接粘贴完整网址或多行域名；example.com 会同时匹配其所有子域名，*.gov.cn 匹配 gov.cn 及任意子域名。'),
      this.elDomainChips
    );

    panel.appendChild(h('div', { class: 'set-card' },
      h('div', { class: 'set-card-head' },
        h('div', null,
          h('div', { class: 'set-card-title' }, '适配域名'),
          h('div', { class: 'set-card-desc' }, '默认适配全部域名；也可以只让白名单网站生效，或排除黑名单网站。修改后会立即作用于之后的附件点击。')
        ),
        this.elHostStatus
      ),
      modesWrap,
      this.elDomainAllNote,
      this.elDomainEditor
    ));
  }

  _buildFormatsPanel() {
    const panel = this.panelEls.formats;
    panel.appendChild(this._panelHead(
      '文件格式',
      '按文件类别直观管理哪些附件会弹窗预览。关闭的格式在网页中被点击时将恢复浏览器原生打开或下载。'
    ));

    this.elEnabledCount = h('strong', { 'data-set-enabled-count': '' }, '0');
    this.elTotalCount = h('span', { 'data-set-total-count': '' }, String(ALL_FORMAT_EXTS.length));
    this.elMeterFill = h('div', { class: 'set-format-meter-fill', 'data-set-format-meter': '' });
    const summary = h('div', { class: 'set-format-summary' },
      h('div', { class: 'set-format-summary-copy' },
        h('div', { class: 'set-format-countline' },
          h('span', null, '已启用'),
          this.elEnabledCount,
          h('span', null, '/'),
          this.elTotalCount,
          h('span', null, '种格式')
        ),
        h('div', { class: 'set-format-meter' }, this.elMeterFill),
        h('div', { class: 'set-format-summary-desc' }, '点击分类开关可整组开启或关闭；点击单个格式卡片可精细控制。')
      ),
      h('div', { class: 'set-format-summary-actions' },
        h('button', {
          type: 'button',
          class: 'set-btn set-btn-sm set-btn-secondary',
          'data-set-all-formats': 'on',
          onclick: () => this._setAllFormats(true)
        }, '全部开启'),
        h('button', {
          type: 'button',
          class: 'set-btn set-btn-sm set-btn-secondary',
          'data-set-all-formats': 'off',
          onclick: () => this._setAllFormats(false)
        }, '全部关闭')
      )
    );
    panel.appendChild(summary);

    this.formatEls = new Map();
    this.groupEls = new Map();
    const groupsWrap = h('div', { class: 'set-groups', 'data-set-format-groups': '' });
    for (const group of FORMAT_GROUPS_UI) {
      const groupSwitch = h('button', {
        type: 'button',
        class: 'set-switch is-compact set-group-switch',
        role: 'switch',
        'aria-checked': 'true',
        'aria-label': `开启或关闭「${group.label}」全部分类格式`,
        'data-set-format-group': group.id,
        onclick: () => this._toggleGroup(group)
      }, h('span', { class: 'set-switch-thumb' }));

      const groupCount = h('span', { class: 'set-group-count', 'data-set-group-count': group.id }, '');
      const grid = h('div', { class: 'set-format-grid' });
      for (const format of group.formats) {
        const chip = h('button', {
          type: 'button',
          class: 'set-format-chip',
          'data-set-format': format.ext,
          'aria-pressed': 'true',
          title: `${format.label}（.${format.ext}）`,
          onclick: () => this._toggleFormat(format.ext)
        },
          h('span', { class: 'set-check' }, icon('check', 11)),
          h('span', { class: 'set-format-copy' },
            h('span', { class: 'set-format-ext' }, format.ext.toUpperCase()),
            h('span', { class: 'set-format-label' }, format.label)
          )
        );
        this.formatEls.set(format.ext, chip);
        grid.appendChild(chip);
      }

      const card = h('div', { class: 'set-group', 'data-set-format-card': group.id },
        h('div', { class: 'set-group-head' },
          h('span', { class: `set-group-badge set-tone-${group.tone}` }, group.short),
          h('div', { class: 'set-group-copy' },
            h('div', { class: 'set-group-title-row' },
              h('h4', { class: 'set-group-title' }, group.label),
              groupCount
            ),
            h('p', { class: 'set-group-desc' }, group.desc)
          ),
          groupSwitch
        ),
        grid
      );
      this.groupEls.set(group.id, { group, switch: groupSwitch, count: groupCount, card });
      groupsWrap.appendChild(card);
    }
    panel.appendChild(groupsWrap);
    panel.appendChild(h('div', { class: 'set-banner is-info' },
      icon('info', 15),
      h('span', null, '提示：OFD 版式文档暂不支持在线预览，始终不会拦截；需登录或下载端点的附件在识别出真实格式后，也会遵守这里的格式开关。')
    ));
  }

  _buildChoiceButtons(attribute, defs, onClick) {
    const wrap = h('div', { class: 'set-choice-grid cols-2', role: 'radiogroup', 'aria-label': defs.ariaLabel });
    const buttons = {};
    for (const def of defs) {
      const button = h('button', {
        type: 'button',
        class: 'set-choice',
        role: 'radio',
        [attribute]: def.value,
        'aria-checked': 'false',
        onclick: () => onClick(def.value)
      },
        iconBox('set-choice-icon', def.icon, 17),
        h('span', { class: 'set-choice-copy' },
          h('span', { class: 'set-choice-title' }, def.title, def.badge ? h('span', { class: 'set-badge' }, def.badge) : null),
          h('span', { class: 'set-choice-desc' }, def.desc)
        ),
        h('span', { class: 'set-radio-mark' }, icon('check', 10))
      );
      buttons[def.value] = button;
      wrap.appendChild(button);
    }
    return { wrap, buttons };
  }

  _buildBehaviorPanel() {
    const panel = this.panelEls.behavior;
    panel.appendChild(this._panelHead(
      '预览行为',
      '设置打开预览时的默认外观与交互限制。这些默认值会应用到之后打开的预览窗口。'
    ));

    const modeGroup = this._buildChoiceButtons('data-set-default-mode', [
      { value: 'fixed', icon: 'window', title: '居中弹窗', desc: '固定 1040 × 720 尺寸，在页面中央悬浮显示，适合日常阅读。', badge: '默认' },
      { value: 'fullscreen', icon: 'expand', title: '全屏弹窗', desc: '铺满整个浏览器窗口，适合宽表格、演示文稿与大页文档。' }
    ], (value) => this._setDefaultMode(value));
    modeGroup.wrap.setAttribute('aria-label', '默认弹窗尺寸');
    this.elDefaultModeBtns = modeGroup.buttons;

    panel.appendChild(h('div', { class: 'set-card' },
      h('div', null,
        h('div', { class: 'set-card-title' }, '默认弹窗尺寸'),
        h('div', { class: 'set-card-desc' }, '点击附件后首次打开的窗口尺寸；预览过程中仍可随时在右上角切换。')
      ),
      modeGroup.wrap
    ));

    const pdfGroup = this._buildChoiceButtons('data-set-pdf-mode', [
      { value: 'continuous', icon: 'scroll', title: '连续多页', desc: '像纸质文档一样上下滚动，跨页阅读更连贯。', badge: '默认' },
      { value: 'single', icon: 'file', title: '单页模式', desc: '一次只显示一页，使用方向键或按钮逐页切换。' }
    ], (value) => this._setPdfMode(value));
    pdfGroup.wrap.setAttribute('aria-label', 'PDF 默认视图');
    this.elPdfModeBtns = pdfGroup.buttons;

    panel.appendChild(h('div', { class: 'set-card' },
      h('div', null,
        h('div', { class: 'set-card-title' }, 'PDF 默认视图'),
        h('div', { class: 'set-card-desc' }, 'PDF 首次打开时的显示方式；在 PDF 工具栏中仍可手动切换「连续 / 单页」。')
      ),
      pdfGroup.wrap
    ));

    this.elCloseBackdrop = h('button', {
      type: 'button',
      class: 'set-switch',
      role: 'switch',
      'data-set-close-backdrop': '',
      'aria-label': '点击遮罩关闭预览',
      onclick: () => this._toggleCloseBackdrop()
    }, h('span', { class: 'set-switch-thumb' }));

    this.elMaxSize = h('input', {
      type: 'number',
      class: 'set-input set-size-input',
      'data-set-max-size': '',
      min: '0',
      max: '2048',
      step: 'any',
      inputmode: 'decimal',
      placeholder: '0',
      'aria-label': '大文件预览上限（MB）',
      value: String(this.state.maxFileSizeMB)
    });

    this.elSizePresets = [0, 50, 100, 200].map((value) => h('button', {
      type: 'button',
      class: 'set-preset',
      'data-set-max-preset': String(value),
      onclick: () => this._setMaxSizePreset(value)
    }, value === 0 ? '不限制' : `${value} MB`));

    panel.appendChild(h('div', { class: 'set-card' },
      h('div', null,
        h('div', { class: 'set-card-title' }, '交互与限制'),
        h('div', { class: 'set-card-desc' }, '控制遮罩点击行为与单个附件的在线预览大小上限。')
      ),
      h('div', { class: 'set-row' },
        h('div', { class: 'set-row-copy' },
          h('div', { class: 'set-item-title' }, '点击遮罩关闭预览'),
          h('div', { class: 'set-item-desc' }, '开启时，点击居中弹窗外的半透明遮罩即可关闭；关闭后可通过右上角按钮或 Esc 退出。全屏模式下不适用。')
        ),
        h('div', { class: 'set-row-control' }, this.elCloseBackdrop)
      ),
      h('div', { class: 'set-row' },
        h('div', { class: 'set-row-copy' },
          h('div', { class: 'set-item-title' }, '大文件预览上限'),
          h('div', { class: 'set-item-desc' }, '附件超过该大小时将跳过在线解析，直接提示文件过大并保留下载按钮；设为 0 表示不限制。'),
          h('div', { class: 'set-preset-row' }, this.elSizePresets)
        ),
        h('div', { class: 'set-row-control' },
          h('div', { class: 'set-size-field' }, this.elMaxSize, h('span', { class: 'set-size-unit' }, 'MB'))
        )
      )
    ));

    panel.appendChild(h('div', { class: 'set-banner is-info' },
      icon('info', 15),
      h('span', null, '已打开的预览窗口不会因设置变化而中断；新的默认外观与限制会在下一次打开预览时生效。')
    ));
  }

  _buildConfigPanel() {
    const panel = this.panelEls.config;
    panel.appendChild(this._panelHead(
      '配置管理',
      '所有设置都会自动保存在脚本管理器中。你可以把整套配置导出为 JSON 文件用于备份或迁移，也可以导入之前导出的配置。'
    ));

    this.elSummary = {};
    const summaryGrid = h('div', { class: 'set-summary-grid', 'data-set-summary-grid': '' });
    const summaryDefs = [
      ['enabled', '运行状态'],
      ['domain', '适配域名'],
      ['formats', '可预览格式'],
      ['window', '默认窗口'],
      ['pdf', 'PDF 默认视图'],
      ['maxSize', '大文件上限']
    ];
    for (const [key, label] of summaryDefs) {
      const valueEl = h('span', { class: 'set-summary-value', [`data-set-summary`]: key }, '—');
      this.elSummary[key] = valueEl;
      summaryGrid.appendChild(h('div', { class: 'set-summary-item' },
        h('span', { class: 'set-summary-label' }, label),
        valueEl
      ));
    }
    panel.appendChild(h('div', { class: 'set-card' },
      h('div', null,
        h('div', { class: 'set-card-title' }, '当前配置概览'),
        h('div', { class: 'set-card-desc' }, '实时汇总当前生效的配置，方便确认后再导出或分享。')
      ),
      summaryGrid
    ));

    // Export
    panel.appendChild(h('div', { class: 'set-card' },
      h('div', null,
        h('div', { class: 'set-card-title' }, '导出配置'),
        h('div', { class: 'set-card-desc' }, '将域名、格式、预览行为等全部配置导出为 JSON 文件；也可以直接复制 JSON 文本。')
      ),
      h('div', { class: 'set-action-row' },
        h('button', {
          type: 'button',
          class: 'set-btn set-btn-primary',
          'data-set-export-file': '',
          onclick: () => this._exportFile()
        }, icon('download', 15), '导出 JSON 文件'),
        h('button', {
          type: 'button',
          class: 'set-btn set-btn-secondary',
          'data-set-copy-json': '',
          onclick: () => this._copyJson()
        }, icon('copy', 15), '复制 JSON')
      )
    ));

    // Import
    this.elJson = h('textarea', {
      class: 'set-textarea',
      'data-set-json': '',
      rows: '6',
      placeholder: '在此粘贴导出的 JSON 配置内容…',
      spellcheck: 'false',
      'aria-label': '粘贴 JSON 配置'
    });
    this.elImportErrorText = h('span', null, '');
    this.elImportError = h('div', { class: 'set-import-error', 'data-set-import-error': '', role: 'alert', hidden: true },
      icon('alert', 14),
      this.elImportErrorText
    );
    this.elFile = h('input', {
      type: 'file',
      accept: '.json,application/json',
      'data-set-file': '',
      hidden: true
    });

    panel.appendChild(h('div', { class: 'set-card' },
      h('div', null,
        h('div', { class: 'set-card-title' }, '导入配置'),
        h('div', { class: 'set-card-desc' }, '选择导出的 JSON 文件，或粘贴 JSON 内容后点击应用；导入会覆盖当前全部设置并立即生效。')
      ),
      h('div', { class: 'set-action-row' },
        h('button', {
          type: 'button',
          class: 'set-btn set-btn-secondary',
          'data-set-import-file': '',
          onclick: () => this.elFile.click()
        }, icon('upload', 15), '选择 JSON 文件'),
        this.elFile
      ),
      h('div', { class: 'set-divider' }, '或者粘贴 JSON 文本'),
      this.elJson,
      this.elImportError,
      h('div', { class: 'set-action-row' },
        h('button', {
          type: 'button',
          class: 'set-btn set-btn-primary',
          'data-set-apply-json': '',
          onclick: () => this._applyPastedJson()
        }, icon('check', 15), '应用粘贴的配置'),
        h('button', {
          type: 'button',
          class: 'set-btn set-btn-ghost',
          'data-set-clear-json': '',
          onclick: () => this._clearJson(true)
        }, '清空')
      )
    ));

    // Reset
    this.elResetLabel = h('span', null, '恢复默认设置');
    this.elReset = h('button', {
      type: 'button',
      class: 'set-btn set-btn-danger',
      'data-set-reset': '',
      onclick: () => this._handleReset()
    }, icon('rotate-ccw', 15), this.elResetLabel);

    panel.appendChild(h('div', { class: 'set-card set-danger-card' },
      h('div', null,
        h('div', { class: 'set-card-title' }, '恢复默认设置'),
        h('div', { class: 'set-card-desc' }, '将域名规则、格式开关与预览行为全部恢复为初始默认值（全部域名、全部格式、居中弹窗、PDF 连续多页、不限大小）。此操作不可撤销，需要连续点击两次确认。')
      ),
      h('div', { class: 'set-action-row' }, this.elReset)
    ));
  }

  // ----- Binding / lifecycle -----

  _bind() {
    this._onCloseClick = () => this.close('button');
    this._onBackdropClick = () => this.close('backdrop');
    this._onNavClick = (event) => {
      const button = event.currentTarget;
      this._showTab(button.dataset.setTabBtn, true);
    };
    this.closeBtn.addEventListener('click', this._onCloseClick);
    this.backdrop.addEventListener('click', this._onBackdropClick);
    for (const tab of TABS) {
      this.navBtns[tab].addEventListener('click', this._onNavClick);
    }
    this.elDomainInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.isComposing && event.keyCode !== 229) {
        event.preventDefault();
        event.stopPropagation();
        this._addDomains();
      }
    });
    this.elDomainInput.addEventListener('input', () => this._resizeDomainInput());
    this.elMaxSize.addEventListener('change', () => this._commitMaxSize());
    this.elMaxSize.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        event.stopPropagation();
        this._commitMaxSize();
        this.elMaxSize.blur();
      }
    });
    this.elFile.addEventListener('change', () => {
      const file = this.elFile.files && this.elFile.files[0];
      if (file) this._importFile(file);
    });
    this.elJson.addEventListener('input', () => {
      if (!this.elImportError.hidden) this._hideImportError();
    });
    window.addEventListener('keydown', this._handleWindowKeyDown, true);
  }

  _lockScroll() {
    const html = document.documentElement;
    if (html.style.overflow === 'hidden') return; // preview modal already owns the scroll lock
    this._ownsScrollLock = true;
    this._prevHtmlOverflow = html.style.overflow;
    this._prevBodyPaddingRight = document.body ? document.body.style.paddingRight : '';
    const scrollbarWidth = Math.max(0, window.innerWidth - html.clientWidth);
    html.style.overflow = 'hidden';
    if (document.body && scrollbarWidth > 0) {
      const current = parseFloat(getComputedStyle(document.body).paddingRight) || 0;
      document.body.style.paddingRight = `${current + scrollbarWidth}px`;
    }
  }

  _unlockScroll() {
    if (!this._ownsScrollLock) return;
    this._ownsScrollLock = false;
    document.documentElement.style.overflow = this._prevHtmlOverflow || '';
    if (document.body) document.body.style.paddingRight = this._prevBodyPaddingRight || '';
  }

  _reveal() {
    const show = () => {
      if (!this.destroyed) this.root.classList.add('set-visible');
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(show);
    else setTimeout(show, 0);
  }

  _handleWindowKeyDown(event) {
    if (this.destroyed) return;
    if (event.isComposing) return;
    const key = event.key;
    if (key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      this.close('escape');
      return;
    }
    if (key === 'Tab') {
      event.stopImmediatePropagation();
      this._trapFocus(event);
      return;
    }
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
    const rawTarget = path[0] instanceof Element ? path[0] : (event.target instanceof Element ? event.target : null);
    const target = rawTarget instanceof Element ? rawTarget : null;
    const editing = isEditableElement(target);
    const tabBtn = target && typeof target.closest === 'function' ? target.closest('[data-set-tab-btn]') : null;
    if (tabBtn && !editing && (key === 'ArrowDown' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowLeft')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      const index = TABS.indexOf(tabBtn.dataset.setTabBtn);
      const delta = key === 'ArrowDown' || key === 'ArrowRight' ? 1 : -1;
      const next = TABS[(index + delta + TABS.length) % TABS.length];
      this._showTab(next, true);
      this.navBtns[next].focus();
      return;
    }
    // Keep preview shortcuts (F / page navigation / zoom) from firing on the modal underneath.
    if (!editing && /^(?:f|F|ArrowLeft|ArrowRight|ArrowUp|ArrowDown|PageUp|PageDown|Home|End|\+|=|-|_|0)$/.test(key)) {
      event.stopImmediatePropagation();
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

  _showTab(tab, userInitiated = true) {
    if (!TABS.includes(tab)) tab = 'general';
    this.activeTab = tab;
    this.root.dataset.setTab = tab;
    for (const name of TABS) {
      const active = name === tab;
      const button = this.navBtns[name];
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
      button.tabIndex = active ? 0 : -1;
      this.panelEls[name].hidden = !active;
    }
    this.mainEl.scrollTop = 0;
    if (userInitiated) this._disarmReset();
  }

  _flashSaved() {
    if (this.saveFlashTimer) clearTimeout(this.saveFlashTimer);
    this.saveTextEl.textContent = '已保存';
    this.saveStateEl.classList.add('is-flash');
    this.saveFlashTimer = setTimeout(() => {
      this.saveFlashTimer = null;
      if (this.destroyed) return;
      this.saveStateEl.classList.remove('is-flash');
      this.saveTextEl.textContent = '已自动保存';
    }, 1600);
  }

  _toast(message, tone = 'ok') {
    if (!message || this.destroyed) return;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastEl.className = `set-toast is-show${tone === 'error' ? ' is-error' : tone === 'info' ? ' is-info' : ''}`;
    clear(this.toastIconEl);
    this.toastIconEl.appendChild(icon(tone === 'error' ? 'alert' : tone === 'info' ? 'info' : 'check', 12));
    this.toastTextEl.textContent = message;
    this.toastTimer = setTimeout(() => {
      this.toastTimer = null;
      if (!this.destroyed) this.toastEl.classList.remove('is-show');
    }, 2800);
  }

  _commit(next, { flash = true } = {}) {
    const saved = saveSettings(next);
    this.state = saved;
    this._syncAll();
    if (flash) this._flashSaved();
    if (this.onChange) {
      try {
        this.onChange(saved);
      } catch (error) {
        console.warn('[AttachmentPreview] Settings change listener failed:', error);
      }
    }
    return saved;
  }

  _syncAll() {
    this._syncGeneral();
    this._syncFormats();
    this._syncBehavior();
    this._syncConfig();
  }

  // ----- General / domains -----

  _syncGeneral() {
    const state = this.state;
    this.elEnabled.setAttribute('aria-checked', state.enabled ? 'true' : 'false');
    this.elPausedBanner.hidden = state.enabled !== false;

    for (const mode of Object.keys(this.elDomainModeBtns)) {
      this.elDomainModeBtns[mode].setAttribute('aria-checked', state.domainMode === mode ? 'true' : 'false');
    }

    const mode = state.domainMode;
    const host = currentHostname();
    const hostText = host || '当前页面';
    let hostLabel = '';
    let hostOff = false;
    if (!state.enabled) {
      hostLabel = `当前页面 ${hostText} · 未生效（已暂停）`;
      hostOff = true;
    } else if (!isHostAllowed(host, state)) {
      hostLabel = mode === 'whitelist'
        ? `当前页面 ${hostText} · 未生效（不在白名单）`
        : `当前页面 ${hostText} · 未生效（命中黑名单）`;
      hostOff = true;
    } else if (mode === 'whitelist') {
      hostLabel = `当前页面 ${hostText} · 已生效（命中白名单）`;
    } else if (mode === 'blacklist') {
      hostLabel = `当前页面 ${hostText} · 已生效（黑名单外）`;
    } else {
      hostLabel = `当前页面 ${hostText} · 已生效（全部域名）`;
    }
    this.elHostStatus.textContent = hostLabel;
    this.elHostStatus.classList.toggle('is-off', hostOff);
    this.elHostStatus.title = hostLabel;

    const isAll = mode === 'all';
    this.elDomainAllNote.hidden = !isAll;
    this.elDomainEditor.hidden = isAll;
    if (!isAll) {
      const list = mode === 'whitelist' ? state.whitelist : state.blacklist;
      this.elDomainLabel.textContent = mode === 'whitelist' ? '白名单域名' : '黑名单域名';
      this.elDomainCount.textContent = `${list.length} 个域名`;
      this.elDomainInput.placeholder = mode === 'whitelist'
        ? '输入允许生效的域名或粘贴网址，例如 example.com'
        : '输入需要排除的域名或粘贴网址，例如 example.com';
      const suggestion = suggestDomainRules(host);
      const wildcard = suggestion.wildcard;
      this.elQuickWildcard.hidden = !wildcard;
      this.elQuickWildcard.dataset.rule = wildcard;
      this.elQuickWildcardLabel.textContent = wildcard ? `泛域名 ${wildcard}` : '';
      this.elQuickWildcard.title = wildcard
        ? `将 ${wildcard} 添加到${mode === 'whitelist' ? '白名单' : '黑名单'}（同时匹配主域名及其所有子域名）`
        : '当前页面是 IP 地址或 localhost，没有可用的泛域名';
      this.elQuickCurrent.hidden = !suggestion.current;
      this.elQuickCurrent.dataset.rule = suggestion.current;
      this.elQuickCurrentLabel.textContent = suggestion.current ? `当前域名 ${suggestion.current}` : '';
      this.elQuickCurrent.title = suggestion.current
        ? `将 ${suggestion.current} 添加到${mode === 'whitelist' ? '白名单' : '黑名单'}`
        : '';
      this.elQuickRow.hidden = !wildcard && !suggestion.current;
      this._renderDomainChips();
    } else {
      clear(this.elDomainChips);
    }
  }

  _renderDomainChips() {
    clear(this.elDomainChips);
    const mode = this.state.domainMode;
    if (mode === 'all') return;
    const list = mode === 'whitelist' ? this.state.whitelist : this.state.blacklist;
    if (!list.length) {
      const empty = h('div', { class: 'set-empty', 'data-set-domain-empty': '' });
      empty.appendChild(icon(mode === 'whitelist' ? 'check-circle' : 'ban', 22));
      empty.appendChild(h('span', null, mode === 'whitelist'
        ? '还没有白名单域名，添加后仅这些网站会启用附件预览。'
        : '还没有黑名单域名，添加后这些网站会被排除在附件预览之外。'));
      this.elDomainChips.appendChild(empty);
      return;
    }
    for (const rule of list) {
      const chip = h('span', { class: 'set-domain-chip', 'data-set-domain-chip': rule },
        h('span', { class: 'set-domain-text', title: rule }, rule),
        h('button', {
          type: 'button',
          class: 'set-domain-remove',
          'data-set-domain-remove': rule,
          'aria-label': `移除域名 ${rule}`,
          title: '移除',
          onclick: () => this._removeDomain(rule)
        }, icon('close', 12))
      );
      this.elDomainChips.appendChild(chip);
    }
  }

  _toggleEnabled() {
    this._commit({ ...this.state, enabled: !this.state.enabled });
  }

  _setDomainMode(mode) {
    if (!['all', 'whitelist', 'blacklist'].includes(mode) || mode === this.state.domainMode) return;
    this.elDomainInput.value = '';
    this._resizeDomainInput();
    this._commit({ ...this.state, domainMode: mode });
  }

  _resizeDomainInput() {
    if (!this.elDomainInput) return;
    this.elDomainInput.style.height = 'auto';
    this.elDomainInput.style.height = `${Math.min(Math.max(this.elDomainInput.scrollHeight, 38), 112)}px`;
  }

  _addDomains() {
    if (this.state.domainMode === 'all') return;
    const raw = this.elDomainInput.value;
    if (!raw.trim()) {
      this._toast('请输入域名或粘贴网址', 'error');
      this.elDomainInput.focus({ preventScroll: true });
      return;
    }
    const tokens = raw.split(/[\s,;，；]+/).filter(Boolean);
    const valid = [];
    const invalid = [];
    for (const token of tokens) {
      const rule = normalizeDomainRule(token);
      if (rule) valid.push(rule);
      else invalid.push(token);
    }
    if (!valid.length) {
      this._toast('未识别到有效域名，请输入例如 example.com 或 https://example.com/page', 'error');
      this.elDomainInput.focus({ preventScroll: true });
      return;
    }
    const added = this._addDomainRules(valid, invalid);
    if (added) {
      this.elDomainInput.value = '';
      this._resizeDomainInput();
      this.elDomainInput.focus({ preventScroll: true });
    } else {
      this.elDomainInput.select();
    }
  }

  _addDomainRules(rules, invalid = []) {
    if (this.state.domainMode === 'all') return false;
    const key = this.state.domainMode === 'whitelist' ? 'whitelist' : 'blacklist';
    const label = this.state.domainMode === 'whitelist' ? '白名单' : '黑名单';
    const existing = new Set(this.state[key]);
    const added = [];
    for (const raw of rules) {
      const rule = normalizeDomainRule(raw);
      if (!rule || existing.has(rule)) continue;
      existing.add(rule);
      added.push(rule);
    }
    if (!added.length) {
      const only = normalizeDomainRule(rules[0]);
      this._toast(only ? `${only} 已在${label}中` : `这些域名已在${label}中`, 'info');
      return false;
    }
    this._commit({ ...this.state, [key]: [...this.state[key], ...added] });
    if (invalid.length) {
      this._toast(`已添加到${label}：${added.length} 个域名，忽略 ${invalid.length} 个无法识别的输入`, 'info');
    } else {
      this._toast(`已添加到${label}：${added.join('、')}`, 'ok');
    }
    return true;
  }

  _addQuickDomain(kind) {
    if (this.state.domainMode === 'all') return;
    const { current, wildcard } = suggestDomainRules(currentHostname());
    const rule = kind === 'wildcard' ? wildcard : current;
    if (!rule) {
      this._toast(kind === 'wildcard'
        ? '当前页面是 IP 地址或 localhost，没有可用的泛域名，可添加当前域名'
        : '无法识别当前页面域名，请手动输入', 'info');
      return;
    }
    this._addDomainRules([rule]);
  }

  _removeDomain(rule) {
    const key = this.state.domainMode === 'whitelist' ? 'whitelist' : 'blacklist';
    if (this.state.domainMode === 'all') return;
    this._commit({ ...this.state, [key]: this.state[key].filter((item) => item !== rule) });
    this._toast(`已移除域名：${rule}`, 'info');
    if (this.elDomainInput) {
      requestAnimationFrame(() => {
        if (!this.destroyed) this.elDomainInput.focus({ preventScroll: true });
      });
    }
  }

  // ----- Formats -----

  _syncFormats() {
    const count = countEnabledFormats(this.state);
    const total = ALL_FORMAT_EXTS.length;
    this.elEnabledCount.textContent = String(count);
    this.elEnabledCount.classList.toggle('is-zero', count === 0);
    this.elMeterFill.style.width = `${total ? Math.round((count / total) * 100) : 0}%`;

    for (const [ext, button] of this.formatEls) {
      const enabled = this.state.formats[ext] !== false;
      button.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    }
    for (const { group, switch: groupSwitch, count: countEl } of this.groupEls.values()) {
      const enabledCount = group.exts.filter((ext) => this.state.formats[ext] !== false).length;
      const stateName = enabledCount === group.exts.length ? 'true' : (enabledCount === 0 ? 'false' : 'mixed');
      groupSwitch.setAttribute('aria-checked', stateName);
      countEl.textContent = `${enabledCount}/${group.exts.length}`;
    }
  }

  _toggleFormat(ext) {
    const current = this.state.formats[ext] !== false;
    this._commit({ ...this.state, formats: { ...this.state.formats, [ext]: !current } });
  }

  _toggleGroup(group) {
    const allOn = group.exts.every((ext) => this.state.formats[ext] !== false);
    const formats = { ...this.state.formats };
    for (const ext of group.exts) formats[ext] = !allOn;
    this._commit({ ...this.state, formats });
  }

  _setAllFormats(enabled) {
    const formats = { ...this.state.formats };
    for (const ext of ALL_FORMAT_EXTS) formats[ext] = !!enabled;
    this._commit({ ...this.state, formats });
    this._toast(enabled ? '已开启全部格式预览' : '已关闭全部格式预览', enabled ? 'ok' : 'info');
  }

  // ----- Behavior -----

  _syncBehavior() {
    const state = this.state;
    for (const [mode, button] of Object.entries(this.elDefaultModeBtns)) {
      button.setAttribute('aria-checked', state.defaultMode === mode ? 'true' : 'false');
    }
    for (const [mode, button] of Object.entries(this.elPdfModeBtns)) {
      button.setAttribute('aria-checked', state.pdfMode === mode ? 'true' : 'false');
    }
    this.elCloseBackdrop.setAttribute('aria-checked', state.closeOnBackdrop ? 'true' : 'false');
    this.elMaxSize.value = String(state.maxFileSizeMB);
    for (const button of this.elSizePresets) {
      button.classList.toggle('is-active', Number(button.dataset.setMaxPreset) === Number(state.maxFileSizeMB));
    }
  }

  _setDefaultMode(mode) {
    if (!WINDOW_MODES.includes(mode) || mode === this.state.defaultMode) return;
    this._commit({ ...this.state, defaultMode: mode });
  }

  _setPdfMode(mode) {
    if (!PDF_MODES.includes(mode) || mode === this.state.pdfMode) return;
    this._commit({ ...this.state, pdfMode: mode });
  }

  _toggleCloseBackdrop() {
    this._commit({ ...this.state, closeOnBackdrop: !this.state.closeOnBackdrop });
  }

  _commitMaxSize() {
    const raw = Number(this.elMaxSize.value);
    if (!Number.isFinite(raw) || raw < 0) {
      this._toast('请输入 0 或正数（单位 MB）', 'error');
      this._syncBehavior();
      return;
    }
    if (raw > 2048) this._toast('预览上限最高为 2048 MB', 'info');
    this._commit({ ...this.state, maxFileSizeMB: raw > 2048 ? 2048 : raw });
  }

  _setMaxSizePreset(value) {
    const next = Math.max(0, Number(value) || 0);
    this._commit({ ...this.state, maxFileSizeMB: next });
    this._toast(next === 0 ? '已设为不限制文件大小' : `大文件预览上限已设为 ${next} MB`, 'ok');
  }

  // ----- Config import / export -----

  _syncConfig() {
    const state = this.state;
    const enabledCount = countEnabledFormats(state);
    const domainText = state.domainMode === 'all'
      ? '全部域名'
      : state.domainMode === 'whitelist'
        ? `白名单（${state.whitelist.length} 个）`
        : `黑名单（${state.blacklist.length} 个）`;
    this.elSummary.enabled.textContent = state.enabled ? '已启用' : '已暂停';
    this.elSummary.domain.textContent = domainText;
    this.elSummary.formats.textContent = `${enabledCount} / ${ALL_FORMAT_EXTS.length} 种`;
    this.elSummary.window.textContent = state.defaultMode === 'fullscreen' ? '全屏弹窗' : '居中弹窗';
    this.elSummary.pdf.textContent = state.pdfMode === 'single' ? '单页模式' : '连续多页';
    this.elSummary.maxSize.textContent = state.maxFileSizeMB > 0 ? `${state.maxFileSizeMB} MB` : '不限制';
  }

  _exportFile() {
    const json = exportSettingsJson(this.state);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    triggerBlobDownload(blob, SETTINGS_FILE_NAME);
    this._toast(`已导出配置文件：${SETTINGS_FILE_NAME}`, 'ok');
  }

  async _copyJson() {
    const json = exportSettingsJson(this.state);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(json);
        this._toast('已复制配置 JSON 到剪贴板', 'ok');
        return;
      }
    } catch {
      // fall through to execCommand
    }
    try {
      this.elJson.value = json;
      this.elJson.focus({ preventScroll: true });
      this.elJson.select();
      const ok = typeof document.execCommand === 'function' && document.execCommand('copy');
      if (ok) {
        this._toast('已复制配置 JSON 到剪贴板', 'ok');
        return;
      }
    } catch {
      // fall through to error toast
    }
    this._toast('复制失败，请使用「导出 JSON 文件」或手动复制', 'error');
  }

  _showImportError(message) {
    this.elImportErrorText.textContent = message || '导入失败，请检查 JSON 配置。';
    this.elImportError.hidden = false;
  }

  _hideImportError() {
    this.elImportError.hidden = true;
    this.elImportErrorText.textContent = '';
  }

  _clearJson(focus = false) {
    this.elJson.value = '';
    this._hideImportError();
    if (focus && !this.destroyed) this.elJson.focus({ preventScroll: true });
  }

  _applyImported(text, sourceLabel = '配置') {
    let next;
    try {
      next = parseSettingsJson(text);
    } catch (error) {
      const message = error?.message || 'JSON 配置无法识别，请检查后重试。';
      this._showImportError(message);
      this._toast('导入失败：配置内容有误', 'error');
      return false;
    }
    this._hideImportError();
    this.elJson.value = '';
    this._commit(next);
    this._toast(`${sourceLabel}已应用`, 'ok');
    return true;
  }

  _applyPastedJson() {
    if (!this.elJson.value.trim()) {
      this._showImportError('请先粘贴要导入的 JSON 配置内容。');
      this._toast('请先粘贴 JSON 配置', 'error');
      this.elJson.focus({ preventScroll: true });
      return;
    }
    this._applyImported(this.elJson.value, '粘贴的配置');
  }

  async _importFile(file) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      this.elFile.value = '';
      this._showImportError('配置文件过大（超过 2 MB），请确认选择的是本脚本导出的 JSON 配置。');
      this._toast('导入失败：文件过大', 'error');
      return;
    }
    let text = '';
    try {
      text = await file.text();
    } catch {
      this.elFile.value = '';
      this._showImportError('读取配置文件失败，请重试或确认文件未被占用。');
      this._toast('读取配置文件失败', 'error');
      return;
    }
    this.elFile.value = '';
    if (this.destroyed) return;
    this._applyImported(text, `文件「${file.name}」`);
  }

  _disarmReset() {
    if (this.resetArmTimer) {
      clearTimeout(this.resetArmTimer);
      this.resetArmTimer = null;
    }
    this.resetArmed = false;
    if (this.elReset) {
      this.elReset.classList.remove('is-armed');
      this.elResetLabel.textContent = '恢复默认设置';
    }
  }

  _handleReset() {
    if (!this.resetArmed) {
      this.resetArmed = true;
      this.elReset.classList.add('is-armed');
      this.elResetLabel.textContent = '再次点击确认恢复默认';
      if (this.resetArmTimer) clearTimeout(this.resetArmTimer);
      this.resetArmTimer = setTimeout(() => {
        this.resetArmTimer = null;
        if (!this.destroyed) this._disarmReset();
      }, 5000);
      return;
    }
    this._disarmReset();
    this.elJson.value = '';
    this._hideImportError();
    this._commit(createDefaultSettings());
    this._toast('已恢复默认设置', 'ok');
  }

  // ----- Close / destroy -----

  focusDialog() {
    if (!this.destroyed) this.dialog.focus({ preventScroll: true });
  }

  close(reason = 'close') {
    if (this.destroyed) return;
    this.destroy(reason);
  }

  destroy(reason = 'close') {
    if (this.destroyed) return;
    this.destroyed = true;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    if (this.saveFlashTimer) clearTimeout(this.saveFlashTimer);
    this._disarmReset();
    window.removeEventListener('keydown', this._handleWindowKeyDown, true);
    this.closeBtn.removeEventListener('click', this._onCloseClick);
    this.backdrop.removeEventListener('click', this._onBackdropClick);
    for (const tab of TABS) {
      this.navBtns[tab].removeEventListener('click', this._onNavClick);
    }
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
    if (this.onClose) {
      try {
        this.onClose(reason);
      } catch (error) {
        console.warn('[AttachmentPreview] Settings close listener failed:', error);
      }
    }
  }
}

let activePanel = null;

export function openSettingsPanel(options = {}) {
  if (activePanel && !activePanel.destroyed) {
    activePanel.state = getSettings();
    activePanel._syncAll();
    if (options.tab && TABS.includes(options.tab)) activePanel._showTab(options.tab, false);
    activePanel.focusDialog();
    return activePanel;
  }
  const userOnClose = typeof options.onClose === 'function' ? options.onClose : null;
  activePanel = new SettingsPanel({
    ...options,
    onClose: (reason) => {
      activePanel = null;
      if (userOnClose) {
        try {
          userOnClose(reason);
        } catch (error) {
          console.warn('[AttachmentPreview] Settings close callback failed:', error);
        }
      }
    }
  });
  return activePanel;
}

export function closeSettingsPanel() {
  if (activePanel && !activePanel.destroyed) activePanel.close('api');
}

export function isSettingsPanelOpen() {
  return !!(activePanel && !activePanel.destroyed);
}
