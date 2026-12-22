// Starts the local manual-testing site (tests/harness.html) with all fixture and
// /download/format/<ext> endpoints, then prints the URL to open in a browser.

import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMainServer, createCrossServer, listen } from './test-server.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fixturesDir = join(root, 'tests', 'fixtures');
const harnessPath = join(root, 'tests', 'harness.html');

const crossServer = createCrossServer({ fixturesDir });
const crossPort = await listen(crossServer);
const mainServer = createMainServer({
  fixturesDir,
  harnessPath,
  crossBase: `http://127.0.0.1:${crossPort}`
});
const port = await listen(mainServer);

console.log('');
console.log(`测试站点已启动：http://127.0.0.1:${port}/page.html`);
console.log('页面顶部“格式测试台”包含 11 大分类 / 108 种受控格式，可按分类、关键字筛选并记录点击进度。');
console.log('请先在 Tampermonkey / ScriptCat 中安装并启用 dist/attachment-preview.user.js，再逐个点击测试预览。');
console.log('未启用脚本时，点击格式链接会直接下载对应测试样本。');
console.log('按 Ctrl+C 停止服务。');
console.log('');
