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
  yaml: make('yaml', 'text', 'YAML 配置', 'YAML', 'slate', { renderer: 'code' }),
  yml: make('yml', 'text', 'YAML 配置', 'YML', 'slate', { renderer: 'code' }),
  toml: make('toml', 'text', 'TOML 配置', 'TOML', 'slate', { renderer: 'code' }),
  ini: make('ini', 'text', 'INI 配置文件', 'INI', 'slate', { renderer: 'code' }),
  env: make('env', 'text', '环境变量文件', 'ENV', 'slate', { renderer: 'code' }),
  conf: make('conf', 'text', '配置文件', 'CONF', 'slate', { renderer: 'code' }),
  properties: make('properties', 'text', '属性配置文件', 'PROP', 'slate', { renderer: 'code' }),
  lrc: make('lrc', 'text', 'LRC 歌词文件', 'LRC', 'slate', { renderer: 'text' }),
  srt: make('srt', 'text', 'SRT 字幕文件', 'SRT', 'slate', { renderer: 'text' }),
  vtt: make('vtt', 'text', 'WebVTT 字幕', 'VTT', 'slate', { renderer: 'text' }),

  // Front-end source code
  html: make('html', 'code', 'HTML 网页源码', 'HTML', 'orange', { renderer: 'code' }),
  htm: make('htm', 'code', 'HTML 网页源码', 'HTM', 'orange', { renderer: 'code' }),
  css: make('css', 'code', 'CSS 样式表', 'CSS', 'blue', { renderer: 'code' }),
  scss: make('scss', 'code', 'SCSS 样式表', 'SCSS', 'blue', { renderer: 'code' }),
  less: make('less', 'code', 'Less 样式表', 'LESS', 'blue', { renderer: 'code' }),
  js: make('js', 'code', 'JavaScript 脚本', 'JS', 'violet', { renderer: 'code' }),
  mjs: make('mjs', 'code', 'JavaScript 模块', 'MJS', 'violet', { renderer: 'code' }),
  cjs: make('cjs', 'code', 'CommonJS 模块', 'CJS', 'violet', { renderer: 'code' }),
  jsx: make('jsx', 'code', 'React JSX 源码', 'JSX', 'violet', { renderer: 'code' }),
  ts: make('ts', 'code', 'TypeScript 源码', 'TS', 'blue', { renderer: 'code' }),
  tsx: make('tsx', 'code', 'React TSX 源码', 'TSX', 'blue', { renderer: 'code' }),
  vue: make('vue', 'code', 'Vue 单文件组件', 'VUE', 'green', { renderer: 'code' }),
  svelte: make('svelte', 'code', 'Svelte 组件', 'SVE', 'orange', { renderer: 'code' }),

  // General purpose programming / scripting / patches
  py: make('py', 'code', 'Python 源码', 'PY', 'blue', { renderer: 'code' }),
  java: make('java', 'code', 'Java 源码', 'JAVA', 'orange', { renderer: 'code' }),
  cpp: make('cpp', 'code', 'C++ 源码', 'CPP', 'blue', { renderer: 'code' }),
  hpp: make('hpp', 'code', 'C++ 头文件', 'HPP', 'blue', { renderer: 'code' }),
  cs: make('cs', 'code', 'C# 源码', 'CS', 'violet', { renderer: 'code' }),
  go: make('go', 'code', 'Go 源码', 'GO', 'green', { renderer: 'code' }),
  rs: make('rs', 'code', 'Rust 源码', 'RS', 'orange', { renderer: 'code' }),
  php: make('php', 'code', 'PHP 源码', 'PHP', 'violet', { renderer: 'code' }),
  rb: make('rb', 'code', 'Ruby 源码', 'RB', 'red', { renderer: 'code' }),
  swift: make('swift', 'code', 'Swift 源码', 'SWIFT', 'orange', { renderer: 'code' }),
  kt: make('kt', 'code', 'Kotlin 源码', 'KT', 'violet', { renderer: 'code' }),
  scala: make('scala', 'code', 'Scala 源码', 'SCALA', 'red', { renderer: 'code' }),
  sh: make('sh', 'code', 'Shell 脚本', 'SH', 'slate', { renderer: 'code' }),
  bash: make('bash', 'code', 'Bash 脚本', 'BASH', 'slate', { renderer: 'code' }),
  zsh: make('zsh', 'code', 'Zsh 脚本', 'ZSH', 'slate', { renderer: 'code' }),
  bat: make('bat', 'code', 'Windows 批处理', 'BAT', 'slate', { renderer: 'code' }),
  ps1: make('ps1', 'code', 'PowerShell 脚本', 'PS1', 'blue', { renderer: 'code' }),
  sql: make('sql', 'code', 'SQL 脚本', 'SQL', 'green', { renderer: 'code' }),
  lua: make('lua', 'code', 'Lua 脚本', 'LUA', 'blue', { renderer: 'code' }),
  dart: make('dart', 'code', 'Dart 源码', 'DART', 'blue', { renderer: 'code' }),
  diff: make('diff', 'code', 'Diff 差异文件', 'DIFF', 'slate', { renderer: 'code' }),
  patch: make('patch', 'code', '补丁文件', 'PATCH', 'slate', { renderer: 'code' }),
  graphql: make('graphql', 'code', 'GraphQL 模式', 'GQL', 'violet', { renderer: 'code' }),
  proto: make('proto', 'code', 'Protobuf 定义', 'PROTO', 'slate', { renderer: 'code' }),
  pl: make('pl', 'code', 'Perl 脚本', 'PL', 'slate', { renderer: 'code' }),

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
  avif: make('avif', 'image', 'AVIF 图片', 'AVIF', 'violet', { renderer: 'image', image: true }),

  // Design / source artwork
  psd: make('psd', 'design', 'Photoshop 文档', 'PSD', 'blue', { renderer: 'psd' }),
  psb: make('psb', 'design', 'Photoshop 大型文档', 'PSB', 'blue', { renderer: 'psd' }),
  ai: make('ai', 'design', 'Illustrator 矢量文件', 'AI', 'orange', { renderer: 'ai' }),
  eps: make('eps', 'design', 'EPS 矢量图', 'EPS', 'orange', { renderer: 'eps' }),

  // CAD / engineering drawings
  dxf: make('dxf', 'cad', 'AutoCAD DXF 图纸', 'DXF', 'slate', { renderer: 'dxf' }),
  dwg: make('dwg', 'cad', 'AutoCAD DWG 图纸', 'DWG', 'slate', { renderer: 'dwg' }),
  dwf: make('dwf', 'cad', 'Autodesk DWF 图纸', 'DWF', 'slate', { renderer: 'archive' }),

  // Archives
  zip: make('zip', 'archive', 'ZIP 压缩包', 'ZIP', 'green', { renderer: 'archive' }),
  rar: make('rar', 'archive', 'RAR 压缩包', 'RAR', 'violet', { renderer: 'archive' }),
  '7z': make('7z', 'archive', '7Z 压缩包', '7Z', 'orange', { renderer: 'archive' }),
  tar: make('tar', 'archive', 'TAR 归档包', 'TAR', 'slate', { renderer: 'archive' }),
  gz: make('gz', 'archive', 'GZip / TAR.GZ 压缩包', 'GZ', 'slate', { renderer: 'archive' }),
  tgz: make('tgz', 'archive', 'TGZ 压缩包', 'TGZ', 'slate', { renderer: 'archive' }),
  bz2: make('bz2', 'archive', 'BZip2 压缩包', 'BZ2', 'slate', { renderer: 'archive' }),
  xz: make('xz', 'archive', 'XZ 压缩包', 'XZ', 'slate', { renderer: 'archive' })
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
  const match = /\.([A-Za-z0-9]{2,10})\s*$/.exec(String(value).trim());
  if (!match) return '';
  const ext = match[1].toLowerCase();
  return FORMATS[ext] ? ext : '';
}

export function formatFromName(name) {
  if (!name) return null;
  const match = /\.([A-Za-z0-9]{2,10})\s*$/.exec(String(name).trim());
  if (!match) return null;
  return FORMATS[match[1].toLowerCase()] || null;
}
