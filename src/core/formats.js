// Supported attachment formats and their presentation metadata.

const make = (ext, kind, label, short, tone, extra = {}) => ({
  ext,
  kind,
  label,
  short,
  tone,
  renderer: extra.renderer || null,
  legacyKind: extra.legacyKind || null,
  supported: extra.supported !== false,
  image: !!extra.image,
  note: extra.note || ''
});

export const FORMATS = {
  pdf: make('pdf', 'pdf', 'PDF 文档', 'PDF', 'red', { renderer: 'pdf' }),

  // Modern Word + templates (OOXML)
  docx: make('docx', 'docx', 'Word 文档', 'DOC', 'blue', { renderer: 'docx' }),
  docm: make('docm', 'docx', 'Word 文档', 'DOC', 'blue', { renderer: 'docx' }),
  dotx: make('dotx', 'docx', 'Word 模板', 'DOC', 'blue', { renderer: 'docx' }),
  dotm: make('dotm', 'docx', 'Word 模板', 'DOC', 'blue', { renderer: 'docx' }),
  // Legacy Word binary + templates
  doc: make('doc', 'doc-legacy', 'Word 文档（97-2003）', 'DOC', 'blue', { renderer: 'legacy-doc' }),
  dot: make('dot', 'doc-legacy', 'Word 模板（97-2003）', 'DOC', 'blue', { renderer: 'legacy-doc' }),
  // WPS Writer binary + template
  wps: make('wps', 'doc-legacy', 'WPS 文字文档', 'WPS', 'blue', { renderer: 'legacy-doc' }),
  wpt: make('wpt', 'doc-legacy', 'WPS 文字模板', 'WPS', 'blue', { renderer: 'legacy-doc' }),

  // Modern Excel + templates (OOXML / BIFF)
  xlsx: make('xlsx', 'sheet', 'Excel 工作簿', 'XLS', 'green', { renderer: 'sheet' }),
  xlsm: make('xlsm', 'sheet', 'Excel 工作簿', 'XLS', 'green', { renderer: 'sheet' }),
  xlsb: make('xlsb', 'sheet', 'Excel 工作簿', 'XLS', 'green', { renderer: 'sheet' }),
  xltx: make('xltx', 'sheet', 'Excel 模板', 'XLS', 'green', { renderer: 'sheet' }),
  xltm: make('xltm', 'sheet', 'Excel 模板', 'XLS', 'green', { renderer: 'sheet' }),
  xls: make('xls', 'sheet', 'Excel 工作簿（97-2003）', 'XLS', 'green', { renderer: 'sheet' }),
  xlt: make('xlt', 'sheet', 'Excel 模板（97-2003）', 'XLS', 'green', { renderer: 'sheet' }),
  csv: make('csv', 'csv', 'CSV 表格', 'CSV', 'green', { renderer: 'sheet' }),
  tsv: make('tsv', 'csv', 'TSV 表格', 'TSV', 'green', { renderer: 'sheet' }),
  // WPS Spreadsheets binary / OOXML + template
  et: make('et', 'sheet', 'WPS 表格', 'ET', 'green', { renderer: 'sheet' }),
  ett: make('ett', 'sheet', 'WPS 表格模板', 'ET', 'green', { renderer: 'sheet' }),

  // Modern PowerPoint + templates / slideshows (OOXML)
  pptx: make('pptx', 'pptx', 'PowerPoint 演示文稿', 'PPT', 'orange', { renderer: 'pptx' }),
  pptm: make('pptm', 'pptx', 'PowerPoint 演示文稿', 'PPT', 'orange', { renderer: 'pptx' }),
  ppsx: make('ppsx', 'pptx', 'PowerPoint 放映', 'PPT', 'orange', { renderer: 'pptx' }),
  ppsm: make('ppsm', 'pptx', 'PowerPoint 放映', 'PPT', 'orange', { renderer: 'pptx' }),
  potx: make('potx', 'pptx', 'PowerPoint 模板', 'PPT', 'orange', { renderer: 'pptx' }),
  potm: make('potm', 'pptx', 'PowerPoint 模板', 'PPT', 'orange', { renderer: 'pptx' }),
  // Legacy PowerPoint binary + templates / slideshows
  ppt: make('ppt', 'legacy-ppt', 'PowerPoint 演示文稿（97-2003）', 'PPT', 'orange', { renderer: 'legacy-ppt' }),
  pps: make('pps', 'legacy-ppt', 'PowerPoint 放映（97-2003）', 'PPT', 'orange', { renderer: 'legacy-ppt' }),
  pot: make('pot', 'legacy-ppt', 'PowerPoint 模板（97-2003）', 'PPT', 'orange', { renderer: 'legacy-ppt' }),
  // WPS Presentation binary / OOXML + template
  dps: make('dps', 'legacy-ppt', 'WPS 演示文稿', 'DPS', 'orange', { renderer: 'legacy-ppt' }),
  dpt: make('dpt', 'legacy-ppt', 'WPS 演示模板', 'DPT', 'orange', { renderer: 'legacy-ppt' }),

  txt: make('txt', 'text', '文本文件', 'TXT', 'slate', { renderer: 'text' }),
  md: make('md', 'text', 'Markdown 文档', 'MD', 'slate', { renderer: 'text' }),
  json: make('json', 'text', 'JSON 文件', 'JSON', 'slate', { renderer: 'text' }),
  xml: make('xml', 'text', 'XML 文件', 'XML', 'slate', { renderer: 'text' }),
  log: make('log', 'text', '日志文件', 'LOG', 'slate', { renderer: 'text' }),

  rtf: make('rtf', 'rtf', 'RTF 富文本', 'RTF', 'slate', { renderer: 'rtf' }),
  ofd: make('ofd', 'legacy', 'OFD 版式文档', 'OFD', 'red', {
    renderer: 'unsupported',
    legacyKind: 'ofd',
    supported: false,
    note: 'OFD 版式文档暂不支持在线预览，请下载后使用 OFD 阅读器打开。'
  }),

  png: make('png', 'image', 'PNG 图片', 'PNG', 'violet', { renderer: 'image', image: true }),
  jpg: make('jpg', 'image', 'JPEG 图片', 'JPG', 'violet', { renderer: 'image', image: true }),
  jpeg: make('jpeg', 'image', 'JPEG 图片', 'JPG', 'violet', { renderer: 'image', image: true }),
  gif: make('gif', 'image', 'GIF 图片', 'GIF', 'violet', { renderer: 'image', image: true }),
  webp: make('webp', 'image', 'WebP 图片', 'WEBP', 'violet', { renderer: 'image', image: true }),
  bmp: make('bmp', 'image', 'BMP 图片', 'BMP', 'violet', { renderer: 'image', image: true }),
  svg: make('svg', 'image', 'SVG 图片', 'SVG', 'violet', { renderer: 'image', image: true }),
  avif: make('avif', 'image', 'AVIF 图片', 'AVIF', 'violet', { renderer: 'image', image: true })
};

// Placeholder format used for download endpoints whose file type is only known after fetching.
export const UNKNOWN_FORMAT = {
  ext: '',
  kind: 'unknown',
  label: '附件',
  short: 'FILE',
  tone: 'slate',
  renderer: null,
  legacyKind: null,
  supported: false,
  image: false,
  note: ''
};

export const KNOWN_EXTS = Object.keys(FORMATS).sort((a, b) => b.length - a.length);

export const TEXT_EXTS = new Set(['txt', 'md', 'json', 'xml', 'log']);

export const IMAGE_EXTS = new Set(
  Object.keys(FORMATS).filter((ext) => FORMATS[ext].image)
);

export function getFormat(ext) {
  if (!ext) return null;
  return FORMATS[String(ext).toLowerCase().replace(/^\./, '')] || null;
}

/** Strip query/hash/trailing punctuation and return a lower-case extension, if known. */
export function normalizeExt(value) {
  if (!value) return '';
  const match = /\.([A-Za-z0-9]{2,5})\s*$/.exec(String(value).trim());
  if (!match) return '';
  const ext = match[1].toLowerCase();
  return FORMATS[ext] ? ext : '';
}

export function formatFromName(name) {
  if (!name) return null;
  const match = /\.([A-Za-z0-9]{2,5})\s*$/.exec(String(name).trim());
  if (!match) return null;
  return FORMATS[match[1].toLowerCase()] || null;
}
