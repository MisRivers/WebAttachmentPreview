// Remote @require chunk: PDF engine (pdf.js + worker) and embedded PDF CMap / standard font assets.
// Exposes everything on the shared dependency store consumed by the lightweight userscript.

import pdfjsLib from 'pdfjs-dist/build/pdf.js';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.js';
import { CMAPS, STANDARD_FONTS } from 'virtual:pdf-assets';
import { publishDeps } from './shims/store.js';

publishDeps('pdf', { pdfjsLib, pdfjsWorker, CMAPS, STANDARD_FONTS });
