// Userscript entry: intercept attachment clicks on any page and open the preview modal.

import './core/env.js';
import { installAttachmentInterceptor } from './core/detector.js';
import { openAttachmentPreview } from './core/preview.js';

(function bootstrap() {
  const flag = '__webAttachmentPreviewInstalled__';
  try {
    if (window[flag]) return;
    window[flag] = true;
  } catch {
    // ignore sandbox flag errors
  }

  installAttachmentInterceptor((attachment) => {
    try {
      openAttachmentPreview(attachment);
    } catch (error) {
      console.error('[AttachmentPreview] Failed to open preview:', error);
    }
  });
})();
