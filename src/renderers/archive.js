// Archive preview: directory listing for ZIP / TAR / GZ / TGZ / RAR / 7Z / BZ2 / XZ and
// DWF/DWFx package containers. File contents are never extracted to disk or executed.

import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { formatBytes, formatCount } from '../core/text.js';
import { getFormat } from '../core/formats.js';
import { loadArchiveIndex } from '../core/archive.js';

const MAX_ROWS = 3000;

function fileBadge(name) {
  const match = /\.([A-Za-z0-9]{2,10})$/.exec(name || '');
  const ext = match ? match[1].toLowerCase() : '';
  const format = ext ? getFormat(ext) : null;
  const short = format?.short || (ext ? ext.toUpperCase().slice(0, 4) : 'FILE');
  const tone = format?.tone || 'slate';
  return h('span', { class: `ap-archive-file-badge ap-tone-${tone}`, 'aria-hidden': 'true' }, short);
}

export async function renderArchiveViewer(context) {
  const { format, container } = context;
  const ext = String(format?.ext || '').toLowerCase();
  const archive = await loadArchiveIndex(ext, context.bytes, context.fileName);
  const files = archive.entries.filter((entry) => !entry.isDir);
  const folders = archive.entries.filter((entry) => entry.isDir);
  const totalSize = files.reduce((sum, entry) => sum + (Number(entry.size) || 0), 0);
  const encryptedCount = files.filter((entry) => entry.encrypted).length;
  const displayFiles = files.slice(0, MAX_ROWS);
  const rowsTruncated = files.length > displayFiles.length;

  const root = h('div', { class: 'ap-viewer ap-archive-viewer' });

  const stats = [
    `共 ${formatCount(files.length)} 个文件`,
    folders.length ? `${formatCount(folders.length)} 个文件夹` : '',
    `解压后 ${formatBytes(totalSize)}`,
    `压缩包 ${formatBytes(context.bytes.length)}`
  ].filter(Boolean).join(' · ');

  const filterInput = h('input', {
    type: 'search',
    class: 'ap-archive-filter',
    'data-archive-filter': '',
    placeholder: '筛选文件名…',
    'aria-label': '筛选压缩包内文件',
    autocomplete: 'off',
    spellcheck: 'false'
  });
  const filterCount = h('span', { class: 'ap-archive-filter-count', 'data-archive-filter-count': '' }, `${formatCount(files.length)} 项`);

  const badgeLabel = archive.badge || (archive.kindLabel === 'TAR.GZ' ? 'TGZ' : archive.kindLabel);
  const isDwf = archive.kind === 'dwf';
  const titleText = isDwf ? 'DWF 图纸包目录' : (files.length ? '压缩包目录' : '空压缩包');
  const head = h('div', { class: 'ap-archive-head' },
    h('div', { class: 'ap-archive-summary' },
      h('span', { class: `ap-archive-badge ap-tone-${format?.tone || 'green'}` }, badgeLabel),
      h('div', { class: 'ap-archive-summary-copy' },
        h('div', { class: 'ap-archive-title' }, titleText, h('span', { class: 'ap-archive-kind' }, ` · ${archive.kindLabel}`)),
        h('div', { class: 'ap-archive-stats', 'data-archive-stats': '' }, stats)
      )
    ),
    h('div', { class: 'ap-archive-filter-wrap' }, filterInput, filterCount)
  );
  root.appendChild(head);

  const notices = [...(archive.notes || [])];
  if (encryptedCount) notices.push(`其中 ${formatCount(encryptedCount)} 个文件已加密，仅列出文件名，无法读取其内容。`);
  if (archive.truncated) notices.push('压缩包条目数量过多，仅读取前 20000 项目录。');
  if (rowsTruncated) notices.push(`文件数量较多，当前仅展示前 ${formatCount(MAX_ROWS)} 项，完整目录请下载后查看。`);
  if (notices.length) {
    root.appendChild(h('div', { class: 'ap-viewer-notice' }, notices.join(' ')));
  }

  const scroll = h('div', { class: 'ap-archive-scroll' });
  const list = h('div', { class: 'ap-archive-list', role: 'table', 'aria-label': `${archive.kindLabel} 压缩包目录` });
  const headerRow = h('div', { class: 'ap-archive-row ap-archive-header-row', role: 'row' },
    h('span', { class: 'ap-archive-cell ap-archive-name-col', role: 'columnheader' }, '文件名称'),
    h('span', { class: 'ap-archive-cell ap-archive-num-col', role: 'columnheader' }, '原始大小'),
    h('span', { class: 'ap-archive-cell ap-archive-num-col ap-archive-packed-col', role: 'columnheader' }, '压缩后'),
    h('span', { class: 'ap-archive-cell ap-archive-date-col', role: 'columnheader' }, '修改时间')
  );
  list.appendChild(headerRow);

  const rowInfo = [];
  for (const entry of displayFiles) {
    const slash = entry.name.lastIndexOf('/');
    const dir = slash >= 0 ? entry.name.slice(0, slash + 1) : '';
    const base = slash >= 0 ? entry.name.slice(slash + 1) : entry.name;
    const nameEl = h('span', { class: 'ap-archive-name', title: entry.name },
      dir ? h('span', { class: 'ap-archive-dir' }, dir) : null,
      h('span', { class: 'ap-archive-base' }, base),
      entry.encrypted ? h('span', { class: 'ap-archive-lock' }, '加密') : null
    );
    const row = h('div', { class: 'ap-archive-row', role: 'row', 'data-archive-row': '' },
      h('span', { class: 'ap-archive-cell ap-archive-name-col', role: 'cell' }, fileBadge(entry.name), nameEl),
      h('span', { class: 'ap-archive-cell ap-archive-num-col', role: 'cell' }, entry.size === null || entry.size === undefined ? '—' : formatBytes(entry.size)),
      h('span', { class: 'ap-archive-cell ap-archive-num-col ap-archive-packed-col', role: 'cell' }, entry.compressedSize === null || entry.compressedSize === undefined ? '—' : formatBytes(entry.compressedSize)),
      h('span', { class: 'ap-archive-cell ap-archive-date-col', role: 'cell' }, entry.date || '—')
    );
    rowInfo.push({ el: row, name: entry.name.toLowerCase() });
    list.appendChild(row);
  }

  const noResults = h('div', { class: 'ap-empty ap-archive-no-results', 'data-archive-no-results': '', hidden: true },
    h('div', { class: 'ap-empty-title' }, '没有匹配的文件'),
    h('div', null, '换个关键字试试，或清空筛选条件查看全部目录。')
  );
  if (!files.length) {
    list.appendChild(h('div', { class: 'ap-empty', 'data-archive-empty': '' },
      h('div', { class: 'ap-empty-title' }, '压缩包内没有文件'),
      h('div', null, '该压缩包仅包含空文件夹或目录条目，没有可列出的文件。')
    ));
  }
  list.appendChild(noResults);
  scroll.appendChild(list);
  root.appendChild(scroll);

  root.appendChild(h('div', { class: 'ap-archive-foot' },
    icon('info', 14),
    h('span', null, isDwf
      ? '仅展示 DWF / DWFx 图纸包内目录结构，不解析 W2D / XPS 矢量图纸；请下载后使用 Autodesk 查看器打开。'
      : '仅展示压缩包目录索引，不会解压或执行内部文件；如需查看文件内容请下载到本地解压。')
  ));

  if (files.length) {
    filterInput.addEventListener('input', () => {
      const query = filterInput.value.trim().toLowerCase();
      let visible = 0;
      for (const item of rowInfo) {
        const show = !query || item.name.includes(query);
        item.el.hidden = !show;
        if (show) visible += 1;
      }
      noResults.hidden = visible > 0;
      filterCount.textContent = query ? `${formatCount(visible)} / ${formatCount(displayFiles.length)} 项` : `${formatCount(displayFiles.length)} 项`;
    });
  } else {
    filterInput.hidden = true;
    filterCount.hidden = true;
  }

  container.appendChild(root);
  return { destroy() {} };
}
