# 网页附件弹窗预览

> 点击网页附件先预览、确认后再下载，不限制域名。作者：**MisRivers**

![version](https://img.shields.io/badge/version-1.0.1-2563eb)
![license](https://img.shields.io/badge/license-MIT-16a34a)
![platform](https://img.shields.io/badge/Tampermonkey%20%7C%20ScriptCat-userscript-f97316)
![size](https://img.shields.io/badge/size-6.1%20MB%20%E5%8D%95%E6%96%87%E4%BB%B6-7c3aed)

在任意网页点击 PDF、Word、Excel、PPT、WPS、旧版 Office 等附件时，不再直接下载，而是在当前页面弹出预览窗口，看完再决定是否下载。下载时自动使用网页里显示的附件名，而不是链接里那串随机文件名。

脚本为单文件、离线自包含：所有解析与渲染能力都内置在脚本里，不依赖 CDN、不上传文件、不收集任何数据，严格 CSP 的网站也能正常使用。

## 功能特性

- **先预览、后下载**：拦截附件点击，弹窗展示内容，右下角常驻「下载附件」按钮。
- **两种固定尺寸**：网页居中弹窗与全屏弹窗，尺寸统一，不因附件大小而跳动。
- **自动识别附件名**：优先取链接文字、表格行文本、`download` 属性，下载名与网页显示一致。
- **PDF**：默认连续多页滚动，工具栏可切换「连续 / 单页」，支持页码跳转、缩放、适应宽度；内置中文 CMap 与标准字体，中文 PDF 不乱码。
- **Word**：`.docx` 按真实纸张分页，保留页边距、表格边框、合并单元格、图片与页眉页脚；`.doc/.wps/.wpt` 解析二进制格式，还原字体、字号、行距、缩进与表格；`.rtf` 支持颜色、粗斜体、下划线、高亮与中文转义。
- **Excel**：多工作表切换、合并单元格、列宽、公式缓存值。
- **PowerPoint**：按母版/版式继承高保真渲染，表格、图片、原生图表、SmartArt、渐变与阴影均可显示；缩略图导航、方向键翻页。
- **登录态兼容**：同源附件自动携带 Cookie；跨域附件通过 `GM_xmlhttpRequest` 带凭据与 Referer；遇到 401/403 或登录页会提示「需要登录」，登录后可直接重试。
- **容错提示**：按文件真实内容识别格式（不只看扩展名），加密、损坏、空文件、解析超时都有明确提示，且始终可以下载。

## 截图

**PDF：默认连续多页滚动，工具栏可切换单页**

![PDF 连续多页](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/assets/screenshots/pdf-continuous.jpg)

**PDF：手动切换为单页显示**

![PDF 单页](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/assets/screenshots/pdf-single.jpg)

**Word：按真实纸张分页排版，表格与字体与本地 Word 一致**

![Word 文档](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/assets/screenshots/docx-form.jpg)

**PowerPoint：幻灯片高保真渲染，底部缩略图快速跳转**

![PPT 演示文稿](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/assets/screenshots/pptx-slides.jpg)

**Excel：多工作表、合并单元格与列宽还原**

![Excel 表格](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/assets/screenshots/xlsx-sheet.jpg)

**旧版 Word（.doc）：字体、行距、段落缩进与表格还原**

![旧版 Word](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/assets/screenshots/doc-legacy.jpg)

**全屏模式**

![全屏预览](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/assets/screenshots/fullscreen.jpg)

## 支持格式

| 类别 | 扩展名 | 预览方式 |
| --- | --- | --- |
| PDF | `pdf` | 连续多页 / 单页 |
| Word | `docx` `docm` `dotx` `dotm` | 真实分页排版 |
| 旧版 Word / WPS 文字 | `doc` `dot` `wps` `wpt` | 二进制解析，还原字体与表格 |
| RTF | `rtf` | 颜色、粗斜体、下划线、中文转义 |
| Excel | `xlsx` `xlsm` `xlsb` `xltx` `xltm` `xls` `xlt` `et` `ett` `csv` `tsv` | 表格渲染，多表切换 |
| PowerPoint | `pptx` `pptm` `ppsx` `ppsm` `potx` `potm` | 高保真幻灯片 |
| 旧版 PPT / WPS 演示 | `ppt` `pps` `pot` `dps` `dpt` | 结构化解析，必要时降级为文字大纲 |
| 文本 | `txt` `md` `json` `xml` `log` | 等宽文本 |
| 图片 | `png` `jpg` `jpeg` `gif` `webp` `bmp` `svg` `avif` | 原图缩放 |
| 暂不支持 | `ofd` | 提示下载 |

## 安装

### 方式一：从 GitHub 安装（推荐，自动更新）

1. 安装 **篡改猴（Tampermonkey）** 或 **脚本猫（ScriptCat）** 扩展。
2. 打开 [attachment-preview.user.js](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.user.js)，脚本管理器会自动弹出安装页。
3. 脚本猫首次使用，请在扩展详情页开启 **「允许用户脚本」**，否则脚本不会被注入。
4. 之后脚本会通过 `@updateURL` 自动检查 GitHub 上的新版本。

### 方式二：从脚本猫商店安装

在脚本猫商店搜索「网页附件弹窗预览」，点击安装即可。

## 使用说明

- 点击附件打开预览，右上角可切换 **全屏**，右下角 **下载附件**。
- PDF 工具栏：上一页 / 下一页 / 页码输入 / **连续·单页** 切换 / 缩放 / 适应宽度 / 全屏。
- PPT：点击底部缩略图或使用 `←` `→` 翻页，`Home` `End` 跳转首尾。
- 阅读界面与网页样式隔离，不污染页面；支持严格 CSP 页面。
- 下载文件名优先使用网页展示的名称，例如「附件1.高级职业技术经理人评定申请表.docx」，而不是 `12679745.doc`。

## 已知限制

- 旧版 `.doc/.wps` 为纯浏览器解析，复杂浮动图形、分栏可能与 Office 略有差异。
- 旧版 `.ppt/.dps` 遇到非常规图形结构时会降级为「文字大纲」预览（文字、列表、表格内容保留），仍可下载。
- `.xlsx/.xls` 保留内容、合并单元格与列宽，不还原全部单元格配色与条件格式。
- `.ofd` 与加密文件暂不支持在线预览，会给出提示并保留下载。
- 超大或结构异常的文件有 22 秒解析保护，超时后显示错误页，可下载或重试。

## 开发

```bash
npm install          # 安装依赖
npm run build        # 构建 dist/attachment-preview.user.js
npm test             # 单元测试 + 浏览器端到端测试
```

- 构建：esbuild 打包为单文件 IIFE，元数据写在 banner 中，版本号取自 `package.json`。
- 测试：`playwright-core` 驱动本机 Edge，用 `tests/harness.html` 和真实样本文件做端到端验证。
- 目录：`src/core`（识别、抓取、流程）、`src/renderers`（各格式渲染器）、`src/ui`（弹窗与图标）、`src/vendor`（旧版 Word 解析器）、`assets`（图标与截图）。

## 第三方组件

| 组件 | 许可 | 用途 |
| --- | --- | --- |
| pdf.js | Apache-2.0 | PDF 渲染 |
| docx-preview / mammoth | Apache-2.0 / BSD-2-Clause | Word 文档 |
| SheetJS (xlsx) | Apache-2.0 | Excel 表格 |
| @aiden0z/pptx-renderer + ECharts | Apache-2.0 | PowerPoint 渲染与图表 |
| ppt-codec / @mdgate/ppt | MIT | 旧版 PPT 解析与大纲回退 |
| JSZip | MIT / GPLv3 | Office 压缩包解析 |
| doc-preview 解析器 | MIT | 旧版 DOC/WPS 二进制解析 |

## 许可

MIT License © 2026 MisRivers
