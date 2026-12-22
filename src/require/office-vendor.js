// Remote @require chunk: Office / WPS rendering dependencies.
// Exposes wrappers on the shared dependency store consumed by the lightweight userscript.
// @aiden0z/pptx-renderer (+ ECharts) stays lazily loaded until the first PPTX preview.

import { renderAsync as renderDocxPreview } from 'docx-preview';
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import { readPptContent } from 'ppt-codec';
import { toMarkdown } from '@mdgate/ppt';
import { publishDeps } from './shims/store.js';

let pptxRendererPromise = null;
function loadPptxRenderer() {
  if (!pptxRendererPromise) pptxRendererPromise = import('@aiden0z/pptx-renderer');
  return pptxRendererPromise;
}

publishDeps('office', {
  renderDocxPreview,
  mammoth,
  XLSX,
  readPptContent,
  toMarkdown,
  loadPptxRenderer
});
