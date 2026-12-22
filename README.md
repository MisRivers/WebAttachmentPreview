<p align="center">
  <img src="https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/assets/icon-128.png" width="96" height="96" alt="网页附件弹窗预览图标">
</p>

<h1 align="center">网页附件弹窗预览</h1>

---

<p align="right">
  <a href="README_EN.md">English</a> | <strong>简体中文</strong>
</p>

网页附件弹窗预览是一个运行在 **Tampermonkey（篡改猴）/ ScriptCat（脚本猫）** 环境的用户脚本。它在网页内拦截附件点击并弹窗预览 PDF、Office、WPS、代码、图片、设计素材、CAD 图纸与压缩包，确认后再下载；支持自定义适配域名、格式开关与 JSON 配置导入导出。

[GitHub](https://github.com/MisRivers/WebAttachmentPreview) · [安装完整离线版](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.user.js) · [安装轻量 @require 版](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.require.user.js) · [问题反馈](https://github.com/MisRivers/WebAttachmentPreview/issues) · [版本记录](#版本记录) · [MIT 许可](LICENSE)

[![Version](https://img.shields.io/badge/version-1.0.2-2563eb)](https://github.com/MisRivers/WebAttachmentPreview)
[![License](https://img.shields.io/badge/license-MIT-16a34a)](LICENSE)
[![Platform](https://img.shields.io/badge/Tampermonkey%20%7C%20ScriptCat-userscript-f97316)](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.user.js)
[![Offline Size](https://img.shields.io/badge/offline-6.34%20MB%20%E5%8D%95%E6%96%87%E4%BB%B6-7c3aed)](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.user.js)
[![Lite Size](https://img.shields.io/badge/%40require%20lite-0.52%20MB-0ea5e9)](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.require.user.js)

---

## 为什么选择它

很多政务网站、企业文档中心和内容平台只提供附件下载链接，想确认文件内容必须先下载到本地。网页附件弹窗预览把“确认内容”这一步放到当前页面内完成，不跳转、不打断阅读流程，下载时仍沿用网页展示的附件名称。

- **即点即预览，确认后下载**：左键点击附件即可弹窗预览；居中固定（1040 × 720）与全屏两种统一尺寸，右下角常驻下载按钮。
- **格式覆盖完整**：PDF、Word、Excel、PPT、WPS、旧版 Office、代码/配置、图片、PSD/AI/EPS、DXF/DWG/DWF、ZIP/TAR.GZ/RAR/7Z/BZ2/XZ 等 11 大分类 108 种受控格式。
- **普通网页不误判**：正文附近存在附件时，普通文章链接、`.html` 页面、多级路由链接与「查看详情」等导航链接保持原生跳转，不会误弹预览。
- **离线自包含**：完整离线版将全部解析器、渲染器、字体、CMap 与压缩解码器打包进单个约 6.34 MB 的用户脚本，不依赖 CDN、不上传文件、不收集数据。
- **两种构建可选**：除完整离线单文件版外，另提供**轻量 @require 版**（入口约 0.52 MB，约为 2 MB 代码长度上限的 26%）；PDF 与 Office 大依赖拆分为同版本远程包，通过附带 `#sha256=` SRI 完整性校验的 jsDelivr `@require` 加载，可直接导入 Greasy Fork 等有 2 MB 代码长度限制的平台。
- **样式隔离与 CSP 兼容**：预览弹窗和设置面板均在独立 Shadow DOM 中渲染，支持 `style-src 'none'` 的严格 CSP 页面。
- **可视化设置中心**：在脚本管理器菜单或预览右上角齿轮打开；白/黑名单、一键添加当前泛域名、分类格式开关、预览行为、JSON 导入导出全部可视化配置。
- **登录态与异常兼容**：同源 Cookie 自动携带；跨域附件通过 `GM_xmlhttpRequest` 携带凭据与 Referer；加密、损坏、空文件、大文件、格式关闭都有明确提示并保留下载。
- **模块化可扩展**：格式元数据、识别器与渲染器独立注册，便于继续接入更多文件类型。

## 安装

### 版本选择

| 版本 | 入口文件 | 入口大小 | 依赖加载方式 | 适用场景 |
| --- | --- | --- | --- | --- |
| 完整离线版 | `dist/attachment-preview.user.js` | 约 6.34 MB | 全部依赖内置，不请求 CDN | Tampermonkey / ScriptCat 本地安装、离线或内网环境、GitHub 直装 |
| 轻量 @require 版 | `dist/attachment-preview.require.user.js` | 约 0.52 MB | `@require` 从 jsDelivr 加载带 `#sha256=` SRI 校验的同版本 PDF / Office 依赖包 | Greasy Fork 等限制脚本代码不超过 2,097,152 字符的平台、希望快速导入脚本 |

两个版本功能一致，请**二选一启用**，不要同时开启。

### 从 GitHub 安装完整离线版（推荐）

1. 安装 **Tampermonkey（篡改猴）** 或 **ScriptCat（脚本猫）** 浏览器扩展。
2. 打开 [attachment-preview.user.js](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.user.js)，脚本管理器会自动进入安装页。
3. 点击确认安装即可。脚本头 `@downloadURL` 与 `@updateURL` 指向本仓库 `main` 分支构建产物，后续可自动检查更新。

### 安装轻量 @require 版（适合 Greasy Fork）

1. 打开 [attachment-preview.require.user.js](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.require.user.js) 安装或导入 Greasy Fork。入口脚本约 533.1 KB（545,900 字节，约为 Greasy Fork 2,097,152 字符上限的 26%），不会出现“Code过长”导入失败。
2. 脚本头声明了两条 `@require`（固定到 `v1.0.2` 标签，由 jsDelivr 提供，并附带构建时根据依赖包字节生成的 `#sha256=` SRI 完整性校验值，满足 Greasy Fork 对未收录外部脚本的导入校验），安装时脚本管理器会自动拉取：
   - `dist/vendor/attachment-preview-pdf.js`（约 3.26 MB）：pdf.js、worker 与中文 CMap / 标准字体资源
   - `dist/vendor/attachment-preview-office.js`（约 2.65 MB）：docx-preview、mammoth、SheetJS、JSZip、ppt-codec、@mdgate/ppt、@aiden0z/pptx-renderer 与 ECharts
3. 代码、PSD、AI、EPS、DXF、DWG、DWF、RAR / 7Z / BZ2 / XZ 等解析器以及设置中心均内置在入口脚本中；PDF / DOCX / XLSX / PPT 等预览由远程依赖包提供。若 jsDelivr 或 GitHub 访问受限，对应预览会提示“远程依赖尚未加载”，可刷新重试或改用完整离线版。
4. 轻量版同样包含完整的设置中心、域名过滤、格式开关与 JSON 配置导入导出。

### ScriptCat 首次使用

ScriptCat 首次使用时，需要在扩展详情页开启 **「允许用户脚本」**，否则脚本不会被注入到网页。

### 从脚本猫商店安装

在脚本猫商店搜索「网页附件弹窗预览」后安装。

### 本地安装

克隆或下载本仓库并执行 `npm install && npm run build`，构建会生成：

- `dist/attachment-preview.user.js`（完整离线单文件版）
- `dist/attachment-preview.require.user.js`（轻量 @require 入口）
- `dist/vendor/attachment-preview-pdf.js` 与 `dist/vendor/attachment-preview-office.js`（轻量版远程依赖包）

在 Tampermonkey / ScriptCat 管理面板中选择「添加新脚本」或「导入脚本」，导入所需版本的入口脚本并保存。轻量版本地测试时请保持 `dist/vendor/` 与入口脚本放在同一仓库目录结构下；正式发布通过 jsDelivr `@require` 加载同标签的远程依赖（URL 附带 `#sha256=` SRI 校验值，Greasy Fork 可正常导入，脚本管理器加载时会校验依赖完整性）。

## 快速开始

1. 在网页中左键点击附件链接；`Ctrl / Cmd / Shift / Alt` 修饰键点击与中键点击保持浏览器原生行为。
2. 脚本在当前页面弹出预览窗口；右下角「下载附件」按钮在文件可下载时始终可用，下载文件名显示在弹窗左下角。
3. 按 `Esc` 或右上角关闭按钮退出；右上角齿轮按钮可直接进入设置。

**打开设置**：点击浏览器工具栏的脚本图标 → 在「网页附件弹窗预览」脚本菜单中点击 **「附件预览设置」**；或在预览弹窗右上角点击 **齿轮按钮**。设置修改后自动保存并立即生效；已打开的预览不会中断，新设置作用于之后打开的预览或错误页中的重试。

### 键盘快捷键

| 场景 | 按键 | 作用 |
| --- | --- | --- |
| 预览弹窗 | `Esc` | 关闭弹窗 |
| 预览弹窗 | `F` | 切换居中固定 / 全屏 |
| PDF | `←` / `PageUp`、`→` / `PageDown` | 上一页 / 下一页 |
| PDF | `Home` / `End` | 第 1 页 / 最后一页 |
| PDF | `+` / `=`、`-` / `_` | 放大 / 缩小 |
| PDF | `0` | 重置为适应宽度 |
| PPT | `←` / `→`、`Home` / `End` | 上一张 / 下一张、第一张 / 最后一张 |
| 设置面板 | `Esc` | 关闭设置面板（不关闭下层预览弹窗） |
| 设置面板 | `Tab` / `Shift+Tab` | 在面板内循环聚焦 |
| 设置面板标签栏 | `↑` `↓` `←` `→` | 切换设置分类 |

## 设置中心

设置面板分为 4 个分类标签页，顶部实时显示「已自动保存 / 已保存」状态。所有修改即时保存并立即生效。

### 通用与域名

- **总开关**：关闭后不再拦截任何附件链接，完全恢复浏览器原生行为；其他设置保留，重新开启后立即生效。
- **适配模式**：
  - `全部域名`（默认）：所有网站生效。
  - `白名单模式`：仅列表内域名生效。
  - `黑名单模式`：列表内域名不生效，其他网站生效。
- **两套独立列表**：白名单与黑名单分别存储，切换模式不会互相覆盖。
- **匹配规则**：
  - 普通域名（如 `sz.gov.cn`）同时匹配自身及所有子域名（`stic.sz.gov.cn`）。
  - 支持 `*` 通配符：`*.sz.gov.cn` 匹配 `sz.gov.cn` 与任意子域名，`mail.*` 等规则同样支持，`*` 匹配全部。
  - 输入或粘贴完整网址时自动提取 hostname，忽略协议、路径、端口、查询串与账号信息；支持 IDN 转 Punycode 与 IPv6 字面量（如 `[::1]`）。
  - 自动去重、忽略无效输入；每套列表最多 200 条规则。
  - 支持多行文本框批量粘贴网址/域名，点击「添加」或按 `Enter` 添加（输入法组合输入期间不会误触发），输入框高度自动调整。
- **快捷添加当前网站**：
  - `泛域名 *.misrivers.cn`：将当前站点泛域名加入当前激活列表；支持 `gov.cn / com.cn / org.cn / edu.cn / ac.cn / co.uk / com.hk / co.jp / com.au` 等多级公共后缀，例如 `wm.misrivers.cn → *.misrivers.cn`、`stic.sz.gov.cn → *.sz.gov.cn`。
  - `当前域名 wm.misrivers.cn`：添加当前精确域名。
  - IP 地址或 `localhost` 不显示无意义的泛域名按钮，仅保留「当前域名」。
- 面板顶部实时显示当前页面生效状态，如「当前页面 wm.misrivers.cn · 已生效（命中白名单）」「未生效（不在白名单）」「未生效（命中黑名单）」「未生效（已暂停）」。

### 文件格式

按 11 个分类卡片展示全部 108 种受控格式，包含分类色标、说明、启用计数（如 `13/13`）、分类开关、单个格式卡片开关、顶部总进度条与「全部开启 / 全部关闭」。

| 分类 | 数量 | 扩展名 |
| --- | --- | --- |
| PDF 文档 | 1 | `pdf` |
| Word / WPS 文字 | 9 | `docx` `docm` `dotx` `dotm` `doc` `dot` `wps` `wpt` `rtf` |
| Excel / WPS 表格 | 11 | `xlsx` `xlsm` `xlsb` `xltx` `xltm` `xls` `xlt` `et` `ett` `csv` `tsv` |
| PPT / WPS 演示 | 11 | `pptx` `pptm` `ppsx` `ppsm` `potx` `potm` `ppt` `pps` `pot` `dps` `dpt` |
| 文本 / 配置 | 15 | `txt` `md` `json` `xml` `yaml` `yml` `toml` `ini` `env` `conf` `properties` `lrc` `srt` `vtt` `log` |
| 前端与标记 | 13 | `html` `htm` `css` `scss` `less` `js` `mjs` `cjs` `jsx` `ts` `tsx` `vue` `svelte` |
| 编程与脚本 | 25 | `py` `java` `cpp` `hpp` `cs` `go` `rs` `php` `rb` `swift` `kt` `scala` `sh` `bash` `zsh` `bat` `ps1` `sql` `lua` `dart` `diff` `patch` `graphql` `proto` `pl` |
| 图片文件 | 8 | `png` `jpg` `jpeg` `gif` `webp` `bmp` `svg` `avif` |
| 设计 / 图片素材 | 4 | `psd` `psb` `ai` `eps` |
| CAD / 工程图纸 | 3 | `dxf` `dwg` `dwf` |
| 压缩包 | 8 | `zip` `rar` `7z` `tar` `gz` `tgz` `bz2` `xz` |

- 关闭某格式后，网页中该格式的点击恢复浏览器原生打开 / 下载，不再拦截。
- 分类开关支持开启、关闭、混合三种状态；混合状态点击后全部开启，再点一次全部关闭。
- 无扩展名的下载端点会先拦截并嗅探真实格式，再检查格式开关；若已关闭，显示提示页并可下载、打开格式设置、重试或在新标签页打开。
- `ofd` 不在可开关列表中，始终显示不支持提示与下载。

### 预览行为

| 选项 | 取值与默认 | 说明 |
| --- | --- | --- |
| 默认弹窗尺寸 | `fixed` 居中（默认）/ `fullscreen` 全屏 | 首次打开预览的窗口尺寸，预览中仍可按 `F` 切换 |
| PDF 默认视图 | `continuous` 连续多页（默认）/ `single` 单页 | PDF 首次打开视图，工具栏可手动切换 |
| 点击遮罩关闭预览 | 开启（默认）/ 关闭 | 仅影响居中弹窗；关闭后可用 `Esc` 或关闭按钮退出 |
| 大文件预览上限 | `0` 不限制（默认）/ `0.1–2048` MB | 超过上限跳过解析，显示过大提示，可下载、调整上限或重试 |
| 预设按钮 | 不限制 / 50 MB / 100 MB / 200 MB | 一键设置大文件上限，也可直接输入数值 |

### 配置管理

- **当前配置概览**：实时显示运行状态、适配域名模式与数量、已启用格式数、默认窗口、PDF 默认视图、大文件上限。
- **导出**：一键下载 `attachment-preview-settings.json`，或复制 JSON 到剪贴板（失败时回退选中文本复制）。
- **导入**：选择不超过 2 MB 的 JSON 文件，或粘贴 JSON 文本后点击「应用粘贴的配置」。导入成功后覆盖全部设置、刷新界面并保存；失败时在输入框下方显示原因且不修改现有配置。支持导出包装格式与裸 `settings` 对象，校验 `app` 字段并规范化字段值。
- **恢复默认设置**：连续点击两次确认（第一次进入待确认状态，5 秒未确认自动取消）；恢复全部域名、全部格式、居中弹窗、PDF 连续多页、不限制大小、遮罩可关闭、总开关开启。

导出的 JSON 结构示例：

```json
{
  "app": "web-attachment-preview",
  "schemaVersion": 1,
  "exportedAt": "2026-12-22T00:00:00.000Z",
  "settings": {
    "schemaVersion": 1,
    "enabled": true,
    "domainMode": "all",
    "whitelist": [],
    "blacklist": [],
    "formats": {
      "pdf": true,
      "docx": true,
      "xlsx": true,
      "pptx": true,
      "js": true,
      "psd": true,
      "dxf": true,
      "zip": true
    },
    "defaultMode": "fixed",
    "pdfMode": "continuous",
    "maxFileSizeMB": 0,
    "closeOnBackdrop": true
  }
}
```

| 字段 | 类型 | 取值与说明 |
| --- | --- | --- |
| `enabled` | boolean | 总开关；仅显式 `false` 视为关闭 |
| `domainMode` | string | `all` / `whitelist` / `blacklist` |
| `whitelist` / `blacklist` | string[] | 规范化后的域名 / 通配符规则 |
| `formats` | object | 键为扩展名、值为 boolean；仅显式 `false` 关闭，缺失项默认开启 |
| `defaultMode` | string | `fixed` / `fullscreen` |
| `pdfMode` | string | `continuous` / `single` |
| `maxFileSizeMB` | number | `0` 不限制；正数上限 2048，保留 1 位小数 |
| `closeOnBackdrop` | boolean | 仅显式 `false` 视为关闭 |
| `domains`（兼容字段） | string[] | 旧版单列表字段；按当前 `domainMode` 自动迁移到 `whitelist` 或 `blacklist` |

### 配置持久化

1. 优先使用脚本管理器存储 `GM_getValue` / `GM_setValue`（键 `attachment-preview.settings.v1`）。GM 存储可用时作为唯一数据源，避免清除脚本存储后被旧 `localStorage` 回滚。
2. 无 GM 存储或调用失败时，回退浏览器 `localStorage`（键 `attachment-preview-settings-v1`）。
3. 均不可用时回退内存存储（仅当前页面会话有效）。

设置面板底部显示当前存储后端（如「ScriptCat 脚本存储」「Tampermonkey 脚本存储」「浏览器本地存储」）。

### 面板交互

- 设置面板使用独立 Shadow DOM 宿主（`data-web-attachment-settings`、`data-ap-ignore`），不触发附件拦截逻辑。
- 预览打开时再打开设置，`Esc`、`Tab` 与预览快捷键由设置面板优先接管；关闭设置后焦点回到预览的齿轮按钮，预览保持打开。
- 390 px 移动端视口下，对话框适配屏幕，4 个分类标签变为四等分横向导航；严格 CSP 页面同样可用。

## 支持格式

| 类别 | 扩展名 | 预览方式与能力 |
| --- | --- | --- |
| PDF | `pdf` | 连续多页 / 单页、页码跳转、缩放、适应宽度、CMap 与标准字体 |
| Word | `docx` `docm` `dotx` `dotm` | docx-preview 真实分页排版，mammoth 兜底 |
| 旧版 Word / WPS 文字 | `doc` `dot` `wps` `wpt` | 二进制解析，还原字体、字号、行距、缩进、表格 |
| RTF | `rtf` | 颜色、粗斜体、下划线、高亮、中文转义 |
| Excel | `xlsx` `xlsm` `xlsb` `xltx` `xltm` `xls` `xlt` `et` `ett` | SheetJS 表格渲染，多工作表、合并单元格、列宽 |
| CSV / TSV | `csv` `tsv` | 表格展示，保留前导零与引号内容 |
| PowerPoint | `pptx` `pptm` `ppsx` `ppsm` `potx` `potm` | 高保真幻灯片、母版 / 版式继承、图表、SmartArt、缩略图 |
| 旧版 PPT / WPS 演示 | `ppt` `pps` `pot` `dps` `dpt` | 结构化解析，必要时降级为文字大纲 |
| 文本 / 配置 | `txt` `md` `json` `xml` `yaml` `yml` `toml` `ini` `env` `conf` `properties` `lrc` `srt` `vtt` `log` | 纯文本或配置语法高亮 |
| 前端代码 | `html` `htm` `css` `scss` `less` `js` `mjs` `cjs` `jsx` `ts` `tsx` `vue` `svelte` | 行号、语法高亮、自动换行、复制代码 |
| 编程与脚本 | `py` `java` `cpp` `hpp` `cs` `go` `rs` `php` `rb` `swift` `kt` `scala` `sh` `bash` `zsh` `bat` `ps1` `sql` `lua` `dart` `diff` `patch` `graphql` `proto` `pl` | 行号、语法高亮、自动换行、复制代码；Diff 增删着色 |
| 图片 | `png` `jpg` `jpeg` `gif` `webp` `bmp` `svg` `avif` | 原图按比例缩放显示 |
| Photoshop | `psd` `psb` | 8 位合并预览图（RGB / 灰度 / CMYK / 索引色，Raw / RLE） |
| Illustrator | `ai` | 含 PDF 兼容内容时按 PDF 渲染 |
| EPS | `eps` | 内置 PostScript 子集渲染（路径、曲线、填充、文字、缩放平移） |
| CAD | `dxf` | 常见二维图元渲染、缩放、平移、适应窗口 |
| AutoCAD DWG | `dwg` | 提取内嵌 PNG / JPEG / BMP 预览缩略图（不解析矢量图元） |
| DWF / DWFx | `dwf` | ZIP 图纸包目录列表（不解析 W2D / XPS 矢量图纸） |
| 压缩包 | `zip` `tar` `gz` `tgz` `bz2` `xz` | 目录列表、统计、筛选；`gz` 识别 TAR.GZ，`bz2` / `xz` 在线解压识别 TAR.BZ2 / TAR.XZ |
| RAR / 7Z | `rar` `7z` | RAR4/5、7Z 目录索引（不解压文件内容） |
| 版式文档 | `ofd` | 提示暂不支持在线预览，可下载 |

## 格式能力与限制

### PDF

- 基于内置 pdf.js 3.11.174 离线渲染；通过内联 worker handler 兼容严格 CSP。
- 默认多页连续滚动与懒渲染，可切换「连续 / 单页」；支持页码跳转、缩放（40%–400%）、适应宽度、全屏与滚动同步页码。
- 内置中文 CMap 与标准字体数据，中文 PDF 与非嵌入字体 PDF 可正常显示；密码保护 PDF 给出明确提示。

### Word / WPS 文字 / RTF

- `.docx / .docm / .dotx / .dotm`：`docx-preview` 真实分页渲染页边距、表格边框、合并单元格、图片、页眉页脚与样式；异常时回退 `mammoth`。
- `.doc / .dot / .wps / .wpt`：内置旧版 Word 二进制解析器，还原字体表、字号、行距、段落缩进、对齐、颜色与表格。
- `.rtf`：颜色表、粗体 / 斜体 / 下划线、高亮、段落与中文转义。
- 限制：旧版 `.doc / .wps` 的复杂浮动图形、多栏版式可能与 Word / WPS 略有差异。

### Excel / WPS 表格 / CSV / TSV

- 基于 SheetJS 渲染多工作表、合并单元格、列宽、公式缓存值与空白行截断；CSV / TSV 保留前导零、引号与换行内容。
- 限制：`.xlsx / .xls` 保留内容、合并单元格与列宽，不还原全部单元格配色与条件格式。

### PowerPoint / WPS 演示

- `.pptx / .pptm / .ppsx / .ppsm / .potx / .potm`：`@aiden0z/pptx-renderer` 高保真渲染，支持母版 / 版式继承、表格、图片、原生图表（ECharts）、SmartArt、渐变与阴影；提供底部缩略图、方向键翻页与计数器。
- `.ppt / .pps / .pot / .dps / .dpt`：`ppt-codec` / `@mdgate/ppt` 解析旧版二进制演示文稿；遇到非常规图形时降级为文字大纲预览（保留文字、列表、表格内容）。
- 限制：旧版演示文稿降级为大纲后不保留原始版式。

### 代码与配置文件

- 前端与标记：`html htm css scss less js mjs cjs jsx ts tsx vue svelte`；编程与脚本：`py java cpp hpp cs go rs php rb swift kt scala sh bash zsh bat ps1 sql lua dart diff patch graphql proto pl`；文本 / 配置：`txt md json xml yaml yml toml ini env conf properties lrc srt vtt log`。
- `txt / md / json / xml / log / lrc / srt / vtt` 使用纯文本查看器；YAML、TOML、INI、ENV、CONF、properties 使用代码查看器进行键值高亮。
- 代码查看器支持行号、等宽字体、语法高亮、自动换行开关、复制代码按钮（带成功反馈）；Diff / Patch 按新增、删除、区块位置与元信息着色。
- 限制：最多显示前 600,000 个字符 / 6,000 行；超过 180,000 个字符保留行号但不再高亮并显示截断提示；纯文本预览最多 1,000,000 个字符。
- `.html / .htm` 仅在链接明确为附件 / 下载时按源码预览；普通网页跳转不拦截。

### Photoshop PSD / PSB

- 自研解析器读取 PSD / PSB 合并预览图（Flattened Composite），支持 8 位深度 RGB、灰度、CMYK、索引色与 Raw / PackBits RLE 压缩。
- 通道数为颜色通道 + 1 时作为 Alpha 通道；透明区域显示棋盘格背景；画布最大 36,000,000 像素。
- 顶部提示仅显示合并预览图，不展开图层、文字与智能对象。
- 限制：不支持 ZIP / ZIP Prediction 压缩图像数据、16 / 32 位深度、位图 / 多通道 / 双色调 / Lab 模式；遇到时说明原因并保留下载。

### Adobe Illustrator AI / EPS

- `.ai` 扫描到 `%PDF-` 兼容数据时复用 pdf.js 渲染，拥有 PDF 的连续 / 单页、缩放、翻页全部能力；顶部提示仅读取 PDF 兼容内容，不显示画板外编辑数据、图层与特殊字体。
- 旧版纯 EPS / PostScript AI 文件或损坏文件会显示错误页，提示在 Illustrator 中勾选「创建 PDF 兼容文件」另存或下载后打开。
- `.eps`：使用内置 PostScript 子集解释器渲染：支持常见路径运算符（`newpath / moveto / lineto / curveto / arc / arcn / closepath / stroke / fill / eofill / rectfill / rectstroke`）、状态栈（`gsave / grestore`）、变换（`translate / scale / rotate / concat / setmatrix`）、颜色（`setrgbcolor / setgray / setcmykcolor / sethsbcolor`）、线型（`setlinewidth / setlinecap / setlinejoin / setdash`）、字体（`findfont / scalefont / makefont / setfont / show`）、过程与栈/控制运算（`def / bind / exec / if / ifelse / repeat / for / forall / dup / exch / add / mul / div` 等）；按 `%%BoundingBox` 绘制白色页面，支持滚轮缩放、拖拽平移、双击与按钮适应窗口。
- 限制：EPS 不解释 `image / colorimage` 图像、渐变/阴影、裁剪路径与自定义 Type 3 字体；遇到时跳过并在顶部列出未还原指令；纯图像 EPS 会给出无法绘制提示并保留下载。

### AutoCAD DXF

- 解析 ASCII DXF 的 `ENTITIES` 与 `BLOCKS` 段，支持 `LINE`、`LWPOLYLINE`、`POLYLINE / VERTEX / SEQEND`、`CIRCLE`、`ARC`、`ELLIPSE`、`SPLINE`、`POINT`、`TEXT`、`MTEXT`、`INSERT`（基点、缩放、旋转与多层嵌套，最大深度 5）。
- SPLINE 在提供节点时使用 de Boor 采样，无节点时按控制点连线；ELLIPSE / ARC / CIRCLE 采样为折线绘制；MTEXT 去除常见格式码并还原 `\P` 换行。
- 颜色支持 ACI 1–9 基础色与默认浅色；深色工程画布 + 点阵网格；支持滚轮以光标为中心缩放、拖拽平移、双击适应窗口、工具栏放大 / 缩小 / 适应窗口与缩放比例显示（窗口适配为 100%）。
- 限制：三维实体、填充图案（HATCH）、标注细节、外部参照（XREF）、线型 / 线宽与图层显隐不渲染；最多渲染 30,000 个图元；二进制 DXF 需另存为 ASCII DXF。

### AutoCAD DWG

- DWG 为 AutoCAD 专有二进制格式，当前不解析矢量图元；脚本扫描文件中内嵌的预览缩略图（PNG / JPEG / BMP），提取并限制最大 16 MB 后按原图显示，支持居中弹窗与全屏。
- 预览顶部提示“已提取 DWG 内嵌预览图”，并说明完整图纸需下载后使用 CAD 软件打开，或另存为 DXF 后预览。
- 限制：未包含可识别 PNG / JPEG / BMP 预览图、或预览图损坏的 DWG 会显示明确错误并保留下载；不提取 CAD 图层、图块与三维实体。

### Autodesk DWF / DWFx

- DWF 6 / DWFx 为 ZIP 图纸包容器：解析 ZIP 中央目录，展示包内文件（如 `manifest.xml`、`section*.w2d`、预览图）、原始大小、压缩后大小、修改时间，并支持文件名筛选与汇总统计。
- 限制：仅展示包内目录结构，不解析 W2D / XPS 矢量图纸；非 ZIP 的旧版 DWF 或损坏文件会给出明确提示；完整图纸请下载后使用 Autodesk 查看器打开。

### 压缩包

- **ZIP**：读取 EOCD 与中央目录，支持 ZIP64 扩展字段、带前置自解压数据的偏移修正；文件名支持 UTF-8 标志、UTF-8 严格尝试与 GB18030 回退；展示文件名、原始大小、压缩后大小、修改时间与加密标记。
- **TAR**：解析 512 字节 ustar 头、前缀路径、GNU 长文件名（`L`）与 PAX `path` 头；跳过目录并统计文件夹数量；展示文件名、大小与修改时间。
- **GZ / TAR.GZ / TGZ**：使用原生 `DecompressionStream('gzip')` 在线解压（上限 128 MB）；解压后为 TAR 则展示完整目录，否则展示单文件信息与解压后大小；浏览器不支持时降级为仅展示压缩包基本信息。
- **RAR（RAR4 / RAR5）**：顺序解析 RAR 1.5–4.x 与 RAR5 文件头（含 LEB128 变长整数与 extra area 加密标记），展示文件名、原始大小、压缩后大小、修改时间、目录与加密标记；支持 Unix 权限位与 Windows 属性目录识别；不解压文件数据。
- **7Z**：解析 7Z 起始头与文件头；支持 LZMA 压缩的文件头（内置 LZMA-JS 解码器）与未压缩 Header，解析 PackInfo / UnpackInfo / SubStreamsInfo / FilesInfo，展示文件名、原始大小、目录与修改时间；不解压文件数据。
- **BZ2 / TAR.BZ2**：使用 `seek-bzip` 纯 JS 解码器在线解压（压缩包上限 64 MB，解压后上限 128 MB）；解压后为 TAR 时展示 `TAR.BZ2` 完整目录，否则展示单文件信息。
- **XZ / TAR.XZ**：使用内嵌 base64 WASM 的 `xz-decompress` 在线解压（压缩包上限 64 MB，解压后上限 128 MB）；解压后为 TAR 时展示 `TAR.XZ` 完整目录，否则展示单文件信息；页面 CSP 禁止 WebAssembly 时给出明确提示并保留下载。
- 通用能力：顶部汇总统计（文件数、文件夹数、解压后总大小、压缩包大小）、文件名筛选与匹配计数、无结果提示、加密条目提示；目录解析上限 20,000 条，列表最多渲染前 3,000 条。
- 限制：仅展示目录索引，不解压 RAR / 7Z 内部文件到磁盘、不执行内部内容；ZIP 加密条目仅列出名称；RAR5 加密头与 7Z 加密头会提示下载；7Z 文件头使用 LZMA2 / 复合编码链等暂不支持的算法时会给出说明；BZ2 / XZ 仅支持单文件解压信息或其中 TAR 目录，不支持任意内部文件解压预览。

### 文本、图片与其他

- 图片附件通过 Blob URL 原图显示，保持比例适应弹窗；只有显式图片附件才拦截。
- `.ofd` 与加密文件暂不支持在线预览，给出提示并保留下载。
- 后续版本考虑的范围：视频、音频、电子书（EPUB / MOBI）、邮件（EML / MSG）、思维导图、3D 模型、字体文件、DWG 矢量图元解析、DWF W2D / XPS 渲染、RAR / 7Z 文件内容解压、7Z LZMA2 文件头解码、PSD 图层树与 ZIP 压缩图像解码等。

## 识别与容错

### 附件识别与下载命名

点击事件在 `window` 捕获阶段处理，支持普通链接、表格行内「下载 / 查看」按钮、带 `download` 属性链接、带 `data-url` 等属性的链接，以及开放 Shadow DOM 中的链接（通过 `composedPath`）。

名称与扩展名按以下优先级提取：

1. 链接文字中明确的文件名（如「附件：项目申报基本条件.docx」）
2. 链接自身的 `download`、`data-filename`、`title`、`aria-label` 属性
3. 同一文件行 / 文件卡片中的文件名（如表格单元格「2026年度预算明细.xlsx」）
4. 链接附近的标题文字（如链接文字为「下载」，左侧是附件标题）
5. 下载地址路径 / 查询参数中的文件名
6. 以上均无法判断时，通过响应内容嗅探真实格式，并在下载时补全真实扩展名

下载名使用页面展示名称并规范化为真实格式扩展名；例如页面显示「附件1.高级职业技术经理人评定申请表.docx」时，下载名即为该名称，而不是链接里的 `export_docx_tmp.docx`。

### 避免误判普通跳转

- 普通网页地址（`.html`、`.htm`、`.shtml`、`.php`、`.asp`、`.aspx`、`.jsp`、目录路径等）在无 `download` 属性且非下载端点时直接放行。
- 链接文字本身没有扩展名且位于正文区域时，不再仅凭附近出现附件文件名就拦截；上下文文件名推断仅用于下载端点或带 `download` 属性的非网页地址。
- 代码 / 文本扩展名出现在标题中（如「Node.js 教程」「Vue.js 实战」）时，要求链接文字本身就是文件名，或地址为文件地址 / 下载端点。
- 与真实顶级域名重合的扩展名（`.ai`、`.sh`、`.pl`、`.rs`、`.zip`、`.md`）需要明确的文件地址、下载端点或附件属性才拦截。
- `.html / .htm` 默认视为普通网页，仅在文字 / 属性明确是文件，或存在 `download` 属性 / 下载端点时按源码预览。
- 普通图片链接默认放行；仅当页面明确以文件名、属性或下载标记标注图片附件时才拦截。

### 文件获取与登录态兼容

- 同源附件使用页面会话的 `fetch`，自动携带 Cookie。
- 跨域附件通过 `GM_xmlhttpRequest` 请求，携带凭据与页面 `Referer`，兼容需要登录的跨域下载地址。
- HTTP 401 / 403 提示权限或登录问题，提供「重试」「在新标签页打开原链接」。
- 服务器返回登录页 / 权限 HTML 时提示「需要登录后才能获取附件」，提供「在新标签页打开（登录）」与「登录后重试」。
- 支持取消请求、重试，以及获取进度、已下载大小与百分比显示。

### 格式识别

先根据页面提示得到候选格式，再按响应内容确认真实类型：

- PDF：识别 `%PDF-` 魔数（兼容前置少量字节），错误扩展名可纠正。
- 图片：PNG / JPEG / GIF / WebP / BMP / AVIF 魔数；SVG 识别 `<svg>` 文本。
- Office / WPS：ZIP 容器读取中央目录条目，区分 DOCX / XLSX / PPTX / XLSB 及 WPS 的 OOXML 变体，避免把 PPTX 内嵌 XLSX 误判为表格；OLE 复合文档识别 `.doc / .xls / .ppt / .wps / .et / .dps` 与加密的 OOXML 容器。
- 新增格式：PSD / PSB `8BPS`、PDF 兼容 AI、RAR、7Z、GZip、BZip2、XZ、TAR（`ustar`）、DXF（ASCII 结构）；普通 ZIP 识别为压缩包。
- 文本：UTF-16 LE / BE BOM、UTF-8，失败时回退 GB18030；`text/plain` 等无扩展名响应可识别为文本。
- RTF：识别 `{\rtf` 头。
- HTML 响应：明确的 `.html / .htm` 附件按源码预览；其他候选格式遇到登录页 HTML 时判为登录 / 权限错误（兼容部分导出为 HTML 表格的 `.xls`）。

### 异常处理

| 场景 | 处理 |
| --- | --- |
| 空文件（0 字节） | 提示内容为空，无法预览 |
| HTTP 403 / 404 / 500 | 显示状态码与说明，可重试或打开原链接；临时 500 可重试恢复 |
| 登录页 / 权限 HTML | 引导登录后重试 |
| 加密 / 受密码保护的 Office、PDF | 明确提示加密，可下载后用本地软件输入密码打开 |
| 格式不受支持（OFD、纯图像 EPS、加密头 RAR/7Z、非 ZIP DWF 等） | 显示提示卡片或错误说明与下载按钮 |
| 超过大文件预览上限 | 跳过解析，提示大小与当前上限，可下载 / 调整上限 / 重试 |
| 实际格式被格式开关关闭（嗅探型下载端点） | 提示格式已关闭，可下载 / 打开格式设置 / 重试 / 新标签页打开 |
| 渲染解析失败 | 显示错误原因，保留下载、重试、新标签页打开 |
| 解析超过 22 秒 | 超时保护，显示错误页，可下载或重试 |
| 大文件预览上限 | 默认 `0`（不限制）；设置后超过上限的附件跳过在线解析 |

## 兼容性与实现说明

- **脚本管理器**：Tampermonkey、ScriptCat；ScriptCat 需开启「允许用户脚本」。脚本头 `@match *://*/*`、`@run-at document-idle`。
- **权限声明**：`GM_xmlhttpRequest`（跨域 / 登录态抓取）、`GM_getValue` / `GM_setValue`（配置持久化）、`GM_registerMenuCommand`（扩展菜单入口）、`@connect *`。
- **ScriptCat 兼容**：`src/core/env.js` 将 `setImmediate` / `clearImmediate` 替换为 `setTimeout` 实现，规避 ScriptCat 沙箱中基于 `postMessage` 的 `setImmediate` 不回调导致 JSZip / Office 解析卡住的问题。
- **样式隔离**：预览弹窗与设置面板均使用独立 Shadow DOM + `adoptedStyleSheets`（不可用时回退 `<style>`）+ CSSOM 内联定位样式；不污染宿主页面，不受宿主页面样式影响，兼容 `style-src 'none'`。
- **离线自包含**：无 `@require`、无 CDN 请求；PDF CMap 与标准字体以 gzip + base64 内嵌在脚本中，首次构建后缓存于 `.cache/pdf-assets-module.js`。
- **体积**：构建产物约 6.34 MB（未压缩单文件 IIFE，包含全部依赖、字体、CMap、LZMA / BZip2 / XZ 解码器）。

## 常见问题

**点击附件后没有弹窗，而是直接打开或下载？**

检查设置中总开关是否开启、当前页面域名是否被白名单 / 黑名单排除、该附件格式是否被关闭；也可点击扩展菜单「附件预览设置」查看当前页面生效状态。使用 `Ctrl / Cmd / Shift / Alt` 点击或中键点击保持原生行为。

**普通文章链接被弹成登录页？**

1.0.2 已修复正文中存在附件文件名时普通文章 / 导航链接被误判的问题。如果仍遇到具体误判页面，可先将该站点加入黑名单模式排除，或反馈具体页面地址。

**ScriptCat 中 PDF / Excel 正常，但 Word / PPT 一直卡在解析？**

确认使用的是包含 `setImmediate` 兼容处理的当前版本；脚本已内置定时器回退。若仍异常，请检查扩展是否拦截了脚本的 `GM_xmlhttpRequest` 或页面是否限制脚本注入。

**附件需要登录才能下载，预览提示需要登录？**

点击错误页中的「在新标签页打开（登录）」完成登录后，回到原页面点击「登录后重试」；跨域附件通过 `GM_xmlhttpRequest` 自动携带 Cookie 与 Referer。

**下载的文件名不对？**

脚本优先取页面显示名称；如果链接文字是通用文案（如「下载」），会尝试读取同行 / 同卡片的文件名、`download` / `title` / `aria-label` 或 URL 中的文件名；最终扩展名以响应内容识别出的真实格式为准。

**PSD / AI / EPS / DWG / 压缩包为什么有时仍提示不支持？**

PSD 仅支持 8 位 Raw / RLE 合并图；AI 仅支持含 PDF 兼容数据的文件；EPS 仅支持内置 PostScript 子集（不处理图像、渐变与自定义字体）；DXF 仅支持 ASCII 二维常见图元；DWG 仅提取内嵌 PNG / JPEG / BMP 预览缩略图；DWF 仅展示 ZIP 图纸包目录；RAR / 7Z 仅解析目录索引（加密头或特殊 7Z 压缩头会提示）；BZ2 / XZ 仅支持在线解压后展示单文件信息或其中的 TAR 目录。具体原因会在错误页或提示中说明，且始终可以下载。

**设置保存在哪里？如何迁移或重置？**

保存在脚本管理器的 `GM_getValue / GM_setValue` 存储（键 `attachment-preview.settings.v1`），无 GM 存储时回退 `localStorage`。在「设置 → 配置管理」中导出 JSON，在另一浏览器 / 设备中导入即可迁移；连续点击两次「恢复默认设置」可重置全部配置。

## 开发

### 环境与命令

```bash
npm install          # 安装依赖
npm run build        # 构建完整离线版、轻量 @require 版与 dist/vendor 依赖包
npm run test:unit    # 运行 Node 单元测试
npm run test:e2e     # 运行 Edge 浏览器端到端测试（需本机安装 Edge）
npm run test:site    # 启动本地手动测试站点（含 11 分类 108 格式测试台）
npm test             # 单元测试 + 端到端测试
npm run fixtures     # 重新生成测试样本（Word / Excel / PPT / PDF / 新格式样本）
```

- 构建脚本：`scripts/build.mjs`，使用 esbuild 打包为 IIFE，CSS 以文本方式内联（loader `.css: 'text'`），元数据 banner 写入产物头部，版本号取自 `package.json`（当前 `1.0.2`），`__APP_VERSION__` 通过 `define` 注入设置面板。每次 `npm run build` 会依次构建完整离线版、PDF 依赖包、Office 依赖包与轻量 @require 入口：根据最终 vendor 字节自动计算 SHA-256 并写入 `@require` 的 `#sha256=` SRI 校验值（Greasy Fork 仅允许带 SRI 哈希的未收录外部脚本），同时校验轻量入口长度低于 Greasy Fork 的 2,097,152 字节上限、未意外打入大依赖。
- 轻量版实现：`src/require/pdf-vendor.js` 与 `src/require/office-vendor.js` 将依赖挂到共享全局 `__WEB_ATTACHMENT_PREVIEW_DEPS__`；`src/require/shims/` 中的虚模块在轻量入口里替代 `pdfjs-dist`、`docx-preview`、`mammoth`、`xlsx`、`ppt-codec`、`@mdgate/ppt`、`@aiden0z/pptx-renderer` 与 `virtual:pdf-assets`，运行时可延迟读取远程依赖并在缺失时给出明确错误提示。
- PDF 资源：构建时读取 `node_modules/pdfjs-dist/cmaps` 与 `standard_fonts`，gzip 后 base64 写入虚拟模块 `virtual:pdf-assets`，缓存到 `.cache/pdf-assets-module.js`；完整版内嵌进主脚本，轻量版内嵌进 PDF 依赖包。
- 测试：`playwright-core` 驱动本机 Edge（路径 `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`），通过 `page.addInitScript` 注入构建后的用户脚本，并用 `tests/harness.html` 与 `tests/fixtures` 中的真实 / 合成样本验证；当前包含 42 项单元测试与 43 项浏览器端到端测试，覆盖打包元数据与轻量 @require 长度/依赖校验、轻量版依赖分包渲染与依赖缺失降级、PDF、Office / WPS / 旧格式、登录态、CSP、移动端、设置面板、误判回归、代码 / PSD / AI / EPS / DWG / DXF / RAR / 7Z / BZ2 / XZ / DWF 及 11 分类 108 格式矩阵全部样本预览。
- 手动测试：运行 `npm run test:site` 后打开终端输出的 `http://127.0.0.1:<port>/page.html`；页面顶部「格式测试台」列出 11 大分类 108 种受控格式，支持按分类、关键字筛选与“仅显示未点击”，点击任一格式链接即可预览 `/download/format/<ext>` 提供的对应样本，并记录点击进度（保存在浏览器本地）。

### 目录结构

```text
src/
  main.js                     脚本入口：注册菜单命令、安装拦截器
  styles.css                  预览弹窗与渲染器样式
  core/
    env.js                    ScriptCat setImmediate / clearImmediate 兼容
    detector.js               附件链接识别、页面命名、点击拦截、误判防护
    filename.js               文件名提取、清理、规范化、扩展名补全
    formats.js                109 项格式元数据（含 OFD，受控 108 项）与查询
    sniff.js                  响应内容 / 魔数 / ZIP 目录 / OLE 格式识别
    fetcher.js                同源 fetch 与跨域 GM_xmlhttpRequest 抓取
    preview.js                预览会话：抓取、识别、限制、错误、渲染调度
    settings.js               设置模型、域名匹配、格式判断、GM/localStorage 持久化、JSON 导入导出
    psd.js                    PSD / PSB 合并图解析器
    archive.js                ZIP / TAR / GZ / RAR / 7Z / BZ2 / XZ / DWF 目录解析入口
    rar.js                    RAR4 / RAR5 文件头解析器
    7z.js                     7Z 起始头、LZMA 压缩头与文件目录解析器
    eps.js                    EPS / PostScript 子集解释器
    dwg.js                    DWG 内嵌预览缩略图提取器
    text.js                   文本解码（UTF-16 / UTF-8 / GB18030）与大小格式化
    pdf-assets.js             内嵌 PDF CMap / 标准字体读取
    pptx-engine.js            @aiden0z/pptx-renderer 懒加载封装
    download.js               Blob 下载与文件名保存
  require/
    pdf-vendor.js             @require PDF 依赖包入口（pdf.js / worker / CMap / 字体）
    office-vendor.js          @require Office 依赖包入口（docx-preview / mammoth / xlsx / PPT 引擎）
    shims/                    轻量版依赖代理与全局共享 store.js
  renderers/
    index.js                  渲染器注册与分发
    pdf.js                    pdf.js 查看器
    docx.js                   DOCX 渲染（docx-preview + mammoth）
    sheet.js                  Excel / CSV / TSV 表格渲染
    pptx.js                   PPTX 高保真渲染
    legacy-doc.js             旧版 DOC / WPS 文字渲染
    legacy-ppt.js             旧版 PPT / WPS 演示渲染
    rtf.js                    RTF 渲染
    text.js                   纯文本 / 日志 / 字幕查看器
    code.js                   代码 / 配置查看器（高亮、行号、换行、复制）
    image.js                  图片预览
    psd.js                    PSD / PSB 画布渲染
    ai.js                     Illustrator PDF 兼容预览
    dxf.js                    DXF 二维图纸画布查看器
    eps.js                    EPS 矢量页面画布查看器
    dwg.js                    DWG 内嵌预览缩略图渲染
    archive.js                压缩包 / DWF 图纸包目录查看器
    unsupported.js            不支持格式提示卡片
  ui/
    modal.js                  预览弹窗外壳、两套尺寸、下载栏、Toast
    settings.js / settings.css 设置面板与样式
    dom.js                    DOM 创建辅助函数
    icons.js                  内联 SVG 图标
  vendor/
    doc-preview/              旧版 Word 二进制解析器（MIT）
    lzma-decoder.js           LZMA-JS 2.3.2 精简 LZMA 解码器（MIT，用于 7Z 压缩文件头）
scripts/
  build.mjs                   构建脚本
tests/
  harness.html                端到端测试页面 + 顶部 11 分类 108 格式手动测试台
  test-server.mjs             测试 HTTP 服务（主站 + 跨域站 + /download/format/<ext>）
  serve-harness.mjs           启动本地手动测试站点（npm run test:site）
  format-fixtures.mjs         108 种格式的样本映射与内置代码 / 配置示例
  run-tests.mjs / unit-tests.mjs
  fixtures/                   测试样本（DOCX / XLSX / PPTX / PDF / 图片 / PSD / AI / DXF / 压缩包 / 代码等）
  make-fixtures.mjs / make-extra-pdfs.mjs / make-new-fixtures.mjs
dist/
  attachment-preview.user.js          完整离线版（单文件约 6.34 MB）
  attachment-preview.require.user.js  轻量 @require 版入口（约 0.52 MB）
  vendor/
    attachment-preview-pdf.js         PDF 远程依赖包（约 3.26 MB）
    attachment-preview-office.js      Office 远程依赖包（约 2.65 MB）
```

## 第三方组件与许可

| 组件 | 许可 | 用途 |
| --- | --- | --- |
| pdf.js 3.11.174 | Apache-2.0 | PDF 渲染、PDF 兼容 AI 渲染 |
| docx-preview 0.4.1 / mammoth 1.13.1 | Apache-2.0 / BSD-2-Clause | DOCX 高保真分页与兜底解析 |
| SheetJS (xlsx) 0.18.5 | Apache-2.0 | Excel / CSV / TSV 表格渲染 |
| @aiden0z/pptx-renderer 1.4.0 + ECharts 6 | Apache-2.0 | PPTX 高保真渲染与原生图表 |
| ppt-codec 2.2.30 / @mdgate/ppt 0.6.26 | MIT | 旧版 PPT / WPS 演示解析与大纲回退 |
| JSZip 3.10.1 | MIT / GPLv3 | Office 压缩包解析 |
| doc-preview 解析器 | MIT（Copyright (c) 2025 zhenghy） | 旧版 DOC / WPS 二进制解析，vendored 于 `src/vendor/doc-preview` |
| seek-bzip 2.0.0 | MIT | BZip2 纯 JS 解压 |
| xz-decompress 0.2.3 | MIT | XZ 流式解压（内嵌 WASM） |
| LZMA-JS 2.3.2 | MIT | 7Z 压缩文件头 LZMA 解码，vendored 于 `src/vendor/lzma-decoder.js` |
| buffer 6.0.3 | MIT | 仅解压 BZip2 时临时提供浏览器 Buffer 兼容 |
| PSD / ZIP / TAR / RAR / 7Z / EPS / DXF / DWG 预览 / 代码高亮实现 | MIT | 本项目自研，随脚本一起分发 |

## 版本记录

- **1.0.2**
  - 新增可视化设置中心：通用与域名、文件格式、预览行为、配置管理。
  - 新增适配域名白名单 / 黑名单、一键添加当前泛域名 / 当前域名、分类格式开关、JSON 配置导入导出、两步骤恢复默认。
  - 新增总开关、默认弹窗尺寸、PDF 默认视图、点击遮罩关闭、大文件预览上限；新增 `GM_getValue` / `GM_setValue` / `GM_registerMenuCommand` 权限与跨网站配置持久化。
  - 格式体系扩展为 11 大分类 108 种：新增代码 / 配置语法高亮、PSD / PSB、PDF 兼容 AI、EPS 矢量子集渲染、DXF 二维查看器、DWG 内嵌预览图、DWF / DWFx 图纸包目录、ZIP / TAR / GZ / TAR.GZ / TGZ / RAR4 / RAR5 / 7Z 目录索引、BZ2 / XZ 在线解压与 TAR.BZ2 / TAR.XZ 目录预览。
  - 修复正文附近存在附件时普通文章 / 导航链接被误判为附件的问题，增加网页 URL、弱扩展名、品牌名 / 域名同名保护。
  - 新增轻量 `@require` 版入口脚本 `dist/attachment-preview.require.user.js`（约 0.52 MB，满足 Greasy Fork 2,097,152 字符代码长度限制）：将 pdf.js / PDF 资源与 Office 大依赖拆分为 `dist/vendor/attachment-preview-pdf.js`（约 3.26 MB）和 `attachment-preview-office.js`（约 2.65 MB），通过 jsDelivr `@require` 按 `v1.0.2` 标签加载，并为两条 `@require` 自动附带 `#sha256=` SRI 校验值以通过 Greasy Fork 外部脚本校验；完整离线单文件版继续提供。
- **1.0.1**
  - 修复 ScriptCat 沙箱下 JSZip 因 `setImmediate` 不回调导致非 Excel / PDF 预览卡住的问题。
  - 使用 `@aiden0z/pptx-renderer` 高保真渲染 PPTX；DOCX 改用 `docx-preview` 真实分页。
  - 修复旧版 DOC / WPS 行距、字体表偏移与表格压平问题；加密 Office 给出明确提示。
  - 补充脚本图标、命名空间、更新地址与作者 MisRivers。

## 许可

[MIT License](LICENSE) © 2026 MisRivers
