// Renderer registry: map a format definition to a preview controller
// ({ destroy(), handleKeyDown?(), onShow?() }).

import { renderPdfViewer } from './pdf.js';
import { renderDocxViewer } from './docx.js';
import { renderSheetViewer } from './sheet.js';
import { renderPptxViewer } from './pptx.js';
import { renderTextViewer } from './text.js';
import { renderImageViewer } from './image.js';
import { renderUnsupportedViewer } from './unsupported.js';
import { renderLegacyDocViewer } from './legacy-doc.js';
import { renderLegacyPptViewer } from './legacy-ppt.js';
import { renderRtfViewer } from './rtf.js';

export async function renderAttachment(context) {
  const { format } = context;
  switch (format?.renderer) {
    case 'pdf':
      return renderPdfViewer(context);
    case 'docx':
      return renderDocxViewer(context);
    case 'sheet':
      return renderSheetViewer(context);
    case 'pptx':
      return renderPptxViewer(context);
    case 'text':
      return renderTextViewer(context);
    case 'image':
      return renderImageViewer(context);
    case 'unsupported':
      return renderUnsupportedViewer(context);
    case 'legacy-doc':
      return renderLegacyDocViewer(context);
    case 'legacy-ppt':
      return renderLegacyPptViewer(context);
    case 'rtf':
      return renderRtfViewer(context);
    default:
      throw new Error('暂不支持预览此格式，请下载后查看。');
  }
}
