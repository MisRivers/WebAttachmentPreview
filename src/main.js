// Userscript entry: intercept attachment clicks on any page and open the preview modal.

import './core/env.js';
import { installAttachmentInterceptor } from './core/detector.js';
import { openAttachmentPreview } from './core/preview.js';
import { getSettings } from './core/settings.js';
import { openSettingsPanel } from './ui/settings.js';

function openSettingsSafely() {
  try {
    openSettingsPanel();
  } catch (error) {
    console.error('[AttachmentPreview] Failed to open settings:', error);
  }
}

function registerMenuCommand() {
  try {
    // Warm the settings cache early so the first preview uses persisted domain/format rules.
    getSettings();
  } catch (error) {
    console.warn('[AttachmentPreview] Failed to load settings:', error);
  }
  try {
    if (typeof GM_registerMenuCommand === 'function') {
      GM_registerMenuCommand('附件预览设置', openSettingsSafely);
    }
  } catch (error) {
    console.warn('[AttachmentPreview] Failed to register menu command:', error);
  }
}

(function bootstrap() {
  const flag = '__webAttachmentPreviewInstalled__';
  try {
    if (window[flag]) return;
    window[flag] = true;
  } catch {
    // ignore sandbox flag errors
  }

  registerMenuCommand();

  installAttachmentInterceptor((attachment) => {
    try {
      openAttachmentPreview(attachment);
    } catch (error) {
      console.error('[AttachmentPreview] Failed to open preview:', error);
    }
  });
})();
