<p align="center">
  <img src="https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/assets/icon-128.png" width="96" height="96" alt="Web Attachment Preview icon">
</p>

<h1 align="center">Web Attachment Preview</h1>

---

<p align="right">
  <strong>English</strong> | <a href="README.md">简体中文</a>
</p>

Web Attachment Preview is a userscript for **Tampermonkey / ScriptCat**. It intercepts attachment clicks on any web page and opens an in-page preview for PDFs, Office/WPS documents, source code, images, design assets, CAD drawings and archives before you decide to download. It supports custom domain rules, per-format toggles and JSON configuration import/export.

[GitHub](https://github.com/MisRivers/WebAttachmentPreview) · [Install Offline Version](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.user.js) · [Install Lite @require Version](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.require.user.js) · [Issues](https://github.com/MisRivers/WebAttachmentPreview/issues) · [Changelog](#changelog) · [MIT License](LICENSE)

[![Version](https://img.shields.io/badge/version-1.0.2-2563eb)](https://github.com/MisRivers/WebAttachmentPreview)
[![License](https://img.shields.io/badge/license-MIT-16a34a)](LICENSE)
[![Platform](https://img.shields.io/badge/Tampermonkey%20%7C%20ScriptCat-userscript-f97316)](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.user.js)
[![Offline Size](https://img.shields.io/badge/offline-6.34%20MB%20single%20file-7c3aed)](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.user.js)
[![Lite Size](https://img.shields.io/badge/%40require%20lite-0.52%20MB-0ea5e9)](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.require.user.js)

---

## Why This Project

Many government portals, enterprise document centers and content platforms only expose attachment download links. Checking what is inside usually means downloading the file first. Web Attachment Preview moves that check into the current page: no navigation, no interrupted reading flow, and downloads keep the attachment name shown on the page.

- **Preview first, download after confirming**: left-click an attachment to open a preview; choose between a centered fixed window (1040 × 720) and a fullscreen window, with a persistent download button at the bottom-right.
- **Broad format coverage**: PDF, Word, Excel, PowerPoint, WPS, legacy Office, source code/config, images, PSD/AI/EPS, DXF/DWG/DWF, ZIP/TAR.GZ/RAR/7Z/BZ2/XZ and more — 108 controlled formats across 11 categories.
- **No false positives on normal navigation**: article links, `.html` pages, multi-level routes and "View details" links stay native even when attachment filenames appear nearby.
- **Offline and self-contained**: the full offline version bundles every parser, renderer, font, CMap and archive decoder into a single ~6.34 MB userscript — no CDN, no file uploads, no data collection.
- **Two builds available**: besides the full offline single-file script, a **lite `@require` version** is provided (entry script ~0.52 MB, about 26% of the 2 MB code-length limit). Heavy PDF and Office dependencies are split into version-pinned remote chunks loaded from jsDelivr via `@require` with `#sha256=` SRI integrity hashes, so the script can be imported directly into Greasy Fork and other platforms with a 2,097,152-character script limit.
- **Style isolation and CSP support**: both the preview modal and settings panel live in isolated Shadow DOM roots and work on pages with `style-src 'none'`.
- **Visual settings center**: opened from the script manager menu or the gear button in the preview header; manage allow/block lists, one-click current wildcard domain, per-category format toggles, preview behavior and JSON import/export.
- **Login-aware and fault tolerant**: same-origin cookies are sent automatically; cross-origin attachments use `GM_xmlhttpRequest` with credentials and Referer; encrypted, corrupt, empty, oversized or disabled-format files get clear messages and keep the download action.
- **Modular and extensible**: format metadata, sniffers and renderers are registered independently so more file types can be added incrementally.

## Installation

### Choose a Build

| Build | Entry file | Entry size | Dependency loading | Best for |
| --- | --- | --- | --- | --- |
| Full offline | `dist/attachment-preview.user.js` | ~6.34 MB | Everything bundled; no CDN requests | Local Tampermonkey / ScriptCat install, offline or intranet use, direct GitHub install |
| Lite `@require` | `dist/attachment-preview.require.user.js` | ~0.52 MB | `@require` loads version-pinned PDF / Office chunks from jsDelivr with `#sha256=` SRI hashes | Greasy Fork and platforms limiting script code to 2,097,152 characters; fast import |

Both builds have identical features. Enable **only one** of them.

### Install the Full Offline Build from GitHub (recommended)

1. Install the **Tampermonkey** or **ScriptCat** browser extension.
2. Open [attachment-preview.user.js](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.user.js); your userscript manager will open the installation page.
3. Confirm the installation. The script header includes `@downloadURL` and `@updateURL` pointing to the `main` branch build, so updates can be checked automatically.

### Install the Lite `@require` Build (for Greasy Fork)

1. Open [attachment-preview.require.user.js](https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.require.user.js) or import it into Greasy Fork. The entry script is ~533.1 KB (545,900 bytes, about 26% of Greasy Fork's 2,097,152-character limit), avoiding the "code too long" import error.
2. The metadata declares two `@require` entries pinned to tag `v1.0.2` via jsDelivr, each carrying a `#sha256=` SRI integrity hash computed from the final vendor chunk bytes; this satisfies Greasy Fork's validation for external scripts outside its allowlist, and the userscript manager downloads them during installation:
   - `dist/vendor/attachment-preview-pdf.js` (~3.26 MB): pdf.js, worker and Chinese CMap / standard font assets
   - `dist/vendor/attachment-preview-office.js` (~2.65 MB): docx-preview, mammoth, SheetJS, JSZip, ppt-codec, @mdgate/ppt, @aiden0z/pptx-renderer and ECharts
3. Code, PSD, AI, EPS, DXF, DWG, DWF, RAR / 7Z / BZ2 / XZ parsers and the settings center are built into the entry script; PDF / DOCX / XLSX / PPT previews use the remote chunks. If jsDelivr or GitHub is unreachable, those previews show a "remote dependency not loaded" message; retry after refreshing or switch to the full offline build.
4. The lite build includes the full settings center, domain filters, per-format toggles and JSON configuration import/export.

### First-time ScriptCat setup

On first use, enable **"Allow userscripts"** in the ScriptCat extension details page; otherwise the script will not be injected into pages.

### Install from ScriptCat Store

Search for **「网页附件弹窗预览」** in the ScriptCat Store and install it.

### Local installation

Clone or download this repository and run `npm install && npm run build`. The build produces:

- `dist/attachment-preview.user.js` (full offline single-file build)
- `dist/attachment-preview.require.user.js` (lite `@require` entry)
- `dist/vendor/attachment-preview-pdf.js` and `dist/vendor/attachment-preview-office.js` (remote dependency chunks for the lite build)

Add or import the desired entry script from the Tampermonkey / ScriptCat dashboard. For local lite-build testing, keep `dist/vendor/` in the same repository layout; published lite builds load the matching tag from jsDelivr via `@require` (the URLs carry `#sha256=` SRI hashes, so Greasy Fork accepts the script and userscript managers verify dependency integrity on load).

## Quick Start

1. Left-click an attachment link on a web page. Clicks with `Ctrl / Cmd / Shift / Alt` or the middle mouse button keep the browser's native behavior.
2. The preview modal opens on the current page. The bottom-right **Download Attachment** button stays available whenever the file is downloadable; the suggested filename is shown at the bottom-left.
3. Press `Esc` or click the top-right close button to exit. The gear button in the modal header opens settings directly.

**Open settings**: click the userscript manager toolbar icon → choose **「附件预览设置」** under Web Attachment Preview; or click the **gear button** in the preview modal header. Changes are saved and applied immediately. An already-open preview is not interrupted; new settings apply to subsequent previews or retries from error pages.

### Keyboard shortcuts

| Context | Keys | Action |
| --- | --- | --- |
| Preview modal | `Esc` | Close modal |
| Preview modal | `F` | Toggle centered / fullscreen |
| PDF | `←` / `PageUp`, `→` / `PageDown` | Previous / next page |
| PDF | `Home` / `End` | First / last page |
| PDF | `+` / `=`, `-` / `_` | Zoom in / out |
| PDF | `0` | Reset to fit width |
| PowerPoint | `←` / `→`, `Home` / `End` | Previous / next slide, first / last slide |
| Settings panel | `Esc` | Close settings without closing the preview underneath |
| Settings panel | `Tab` / `Shift+Tab` | Cycle focus inside the panel |
| Settings tabs | `↑` `↓` `←` `→` | Switch settings category |

## Settings Center

The settings panel contains four tabs and shows a live "Auto-saved" status badge. Every change is persisted immediately.

### General & Domains

- **Master switch**: when off, no attachment link is intercepted and native browser behavior is fully restored. Other settings are preserved and take effect when re-enabled.
- **Domain modes**:
  - `All domains` (default): active on every website.
  - `Whitelist`: active only on listed domains.
  - `Blacklist`: inactive on listed domains; active everywhere else.
- **Two independent lists**: whitelist and blacklist are stored separately; switching modes never overwrites the other list.
- **Matching rules**:
  - A plain domain (e.g. `sz.gov.cn`) matches itself and all subdomains (e.g. `stic.sz.gov.cn`).
  - Wildcards are supported: `*.sz.gov.cn` matches `sz.gov.cn` and any subdomain; `mail.*` also works; `*` matches everything.
  - Pasting full URLs extracts the hostname automatically, ignoring scheme, path, port, query and credentials. IDN domains are converted to Punycode; IPv6 literals such as `[::1]` are preserved.
  - Entries are deduplicated; invalid input is ignored; each list holds up to 200 rules.
  - Multi-line input accepts URLs/domains separated by newlines, commas or semicolons. Add via the button or press `Enter` (ignored while an IME composition is active); the textarea grows automatically.
- **Quick add for the current site**:
  - `Wildcard *.misrivers.cn`: adds the current site's wildcard to the active list. Common multi-level public suffixes are handled (`gov.cn`, `com.cn`, `org.cn`, `edu.cn`, `ac.cn`, `co.uk`, `com.hk`, `co.jp`, `com.au`, etc.): `wm.misrivers.cn → *.misrivers.cn`, `stic.sz.gov.cn → *.sz.gov.cn`.
  - `Current domain wm.misrivers.cn`: adds the exact current hostname.
  - IP addresses and `localhost` hide the meaningless wildcard button and keep only the current domain.
- A live status pill shows whether the current page is active, e.g. `Current page wm.misrivers.cn · Active (whitelist match)`, `Inactive (not in whitelist)`, `Inactive (blacklist match)` or `Inactive (paused)`.

### File Formats

All 108 controlled formats are shown in 11 category cards with a color badge, description, enabled counter (e.g. `13/13`), category switch, per-format toggle tiles, an overall progress bar and "Enable all / Disable all" actions.

| Category | Count | Extensions |
| --- | --- | --- |
| PDF | 1 | `pdf` |
| Word / WPS Writer | 9 | `docx` `docm` `dotx` `dotm` `doc` `dot` `wps` `wpt` `rtf` |
| Excel / WPS Spreadsheets | 11 | `xlsx` `xlsm` `xlsb` `xltx` `xltm` `xls` `xlt` `et` `ett` `csv` `tsv` |
| PowerPoint / WPS Presentation | 11 | `pptx` `pptm` `ppsx` `ppsm` `potx` `potm` `ppt` `pps` `pot` `dps` `dpt` |
| Text / Config | 15 | `txt` `md` `json` `xml` `yaml` `yml` `toml` `ini` `env` `conf` `properties` `lrc` `srt` `vtt` `log` |
| Front-end & Markup | 13 | `html` `htm` `css` `scss` `less` `js` `mjs` `cjs` `jsx` `ts` `tsx` `vue` `svelte` |
| Programming & Scripts | 25 | `py` `java` `cpp` `hpp` `cs` `go` `rs` `php` `rb` `swift` `kt` `scala` `sh` `bash` `zsh` `bat` `ps1` `sql` `lua` `dart` `diff` `patch` `graphql` `proto` `pl` |
| Images | 8 | `png` `jpg` `jpeg` `gif` `webp` `bmp` `svg` `avif` |
| Design / Artwork | 4 | `psd` `psb` `ai` `eps` |
| CAD / Engineering | 3 | `dxf` `dwg` `dwf` |
| Archives | 8 | `zip` `rar` `7z` `tar` `gz` `tgz` `bz2` `xz` |

- Disabling a format restores the browser's native open/download behavior for that format.
- Category switches support on, off and mixed states. Clicking a mixed switch enables the whole category; clicking again disables it.
- Extensionless download endpoints are intercepted first and sniffed; if the detected format is disabled, the preview shows a notice with Download, Open format settings, Retry and Open in new tab actions.
- `ofd` is not part of the toggle list and always shows an unsupported notice with a download button.

### Preview Behavior

| Option | Values / default | Description |
| --- | --- | --- |
| Default window size | `fixed` centered (default) / `fullscreen` | Initial preview size; can still be toggled with `F` |
| PDF default view | `continuous` (default) / `single` | Initial PDF view; can still be switched from the toolbar |
| Close on backdrop click | On (default) / Off | Applies to centered mode only; when off, use `Esc` or the close button |
| Large file preview limit | `0` unlimited (default) / `0.1–2048` MB | Files above the limit skip parsing and show a notice with Download, Adjust limit and Retry |
| Presets | Unlimited / 50 MB / 100 MB / 200 MB | Quick limit buttons; a custom value can also be typed |

### Configuration Management

- **Current configuration overview**: live summary of enabled state, domain mode and count, enabled format count, default window, PDF view and file size limit.
- **Export**: download `attachment-preview-settings.json` or copy the JSON to the clipboard (falls back to selected-text copy).
- **Import**: choose a JSON file up to 2 MB, or paste JSON text and click Apply. A successful import replaces all settings, refreshes the UI and saves immediately; errors are shown inline without changing existing settings. Both the exported wrapper format and a bare `settings` object are accepted; the `app` field is validated and values are normalized.
- **Reset to defaults**: requires two consecutive clicks (the first arms a 5-second confirmation). Resets to all domains, all formats, centered window, continuous PDF, unlimited file size, close on backdrop and master switch on.

Exported JSON example:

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

| Field | Type | Values / notes |
| --- | --- | --- |
| `enabled` | boolean | Master switch; only explicit `false` disables |
| `domainMode` | string | `all` / `whitelist` / `blacklist` |
| `whitelist` / `blacklist` | string[] | Normalized domain / wildcard rules |
| `formats` | object | Extension keys mapped to booleans; only explicit `false` disables; missing keys default to enabled |
| `defaultMode` | string | `fixed` / `fullscreen` |
| `pdfMode` | string | `continuous` / `single` |
| `maxFileSizeMB` | number | `0` unlimited; positive values capped at 2048 with one decimal |
| `closeOnBackdrop` | boolean | Only explicit `false` disables |
| `domains` (legacy) | string[] | Legacy single-list field; migrated into `whitelist` or `blacklist` according to `domainMode` |

### Configuration Persistence

1. Userscript manager storage is preferred: `GM_getValue` / `GM_setValue` under key `attachment-preview.settings.v1`. When GM storage is available it is the single source of truth, preventing stale `localStorage` from restoring data after script storage is cleared.
2. Falls back to `localStorage` (key `attachment-preview-settings-v1`) when GM storage is unavailable or fails.
3. Falls back to in-memory storage (current session only) when neither is available.

The panel footer shows the active backend, such as `ScriptCat script storage`, `Tampermonkey script storage` or `Browser local storage`.

### Panel Behavior

- The settings panel uses its own Shadow DOM host (`data-web-attachment-settings`, `data-ap-ignore`) and never triggers attachment interception itself.
- When opened over an existing preview, `Esc`, `Tab` and preview shortcuts are handled by the settings panel first; closing settings restores focus to the gear button and keeps the preview open.
- On 390 px mobile viewports the dialog fits the screen and the four category tabs become a four-column horizontal nav. It also works on strict CSP pages.

## Supported Formats

| Category | Extensions | Preview capabilities |
| --- | --- | --- |
| PDF | `pdf` | Continuous / single page, page jump, zoom, fit width, CMap and standard fonts |
| Word | `docx` `docm` `dotx` `dotm` | Real page layout via docx-preview, mammoth fallback |
| Legacy Word / WPS Writer | `doc` `dot` `wps` `wpt` | Binary parsing with fonts, sizes, line spacing, indentation, tables |
| RTF | `rtf` | Colors, bold/italic, underline, highlight, Chinese escapes |
| Excel | `xlsx` `xlsm` `xlsb` `xltx` `xltm` `xls` `xlt` `et` `ett` | SheetJS table rendering, multiple sheets, merged cells, column widths |
| CSV / TSV | `csv` `tsv` | Table view preserving leading zeros and quoted content |
| PowerPoint | `pptx` `pptm` `ppsx` `ppsm` `potx` `potm` | High-fidelity slides, master/layout inheritance, charts, SmartArt, thumbnails |
| Legacy PPT / WPS Presentation | `ppt` `pps` `pot` `dps` `dpt` | Structured parsing with outline fallback when necessary |
| Text / Config | `txt` `md` `json` `xml` `yaml` `yml` `toml` `ini` `env` `conf` `properties` `lrc` `srt` `vtt` `log` | Plain text or config syntax highlighting |
| Front-end code | `html` `htm` `css` `scss` `less` `js` `mjs` `cjs` `jsx` `ts` `tsx` `vue` `svelte` | Line numbers, syntax highlighting, word wrap, copy code |
| Programming & scripts | `py` `java` `cpp` `hpp` `cs` `go` `rs` `php` `rb` `swift` `kt` `scala` `sh` `bash` `zsh` `bat` `ps1` `sql` `lua` `dart` `diff` `patch` `graphql` `proto` `pl` | Line numbers, highlighting, wrap, copy; diff add/remove coloring |
| Images | `png` `jpg` `jpeg` `gif` `webp` `bmp` `svg` `avif` | Original image scaled proportionally |
| Photoshop | `psd` `psb` | 8-bit flattened composite (RGB / Grayscale / CMYK / Indexed, Raw / RLE) |
| Illustrator | `ai` | Rendered as PDF when PDF-compatible data is present |
| EPS | `eps` | Built-in PostScript subset rendering (paths, curves, fills, text, zoom/pan) |
| CAD | `dxf` | Common 2D entities with zoom, pan and fit-to-window |
| AutoCAD DWG | `dwg` | Extracts embedded PNG / JPEG / BMP preview thumbnails (no vector entity parsing) |
| DWF / DWFx | `dwf` | ZIP drawing-package directory listing (no W2D / XPS vector rendering) |
| Archives | `zip` `tar` `gz` `tgz` `bz2` `xz` | Directory listing, statistics and filtering; `gz` detects TAR.GZ, `bz2` / `xz` decompress to list TAR.BZ2 / TAR.XZ |
| RAR / 7Z | `rar` `7z` | RAR4/5 and 7Z directory index (no file extraction) |
| Fixed-layout document | `ofd` | Notice that online preview is unsupported; download available |

## Format Capabilities & Limits

### PDF

- Offline rendering with bundled pdf.js 3.11.174; inline worker handler keeps it working under strict CSP.
- Continuous multi-page scrolling with lazy rendering by default; switch between continuous and single-page; page jump, zoom (40%–400%), fit width, fullscreen and scroll-synced page number.
- Bundled Chinese CMaps and standard fonts handle Chinese and non-embedded-font PDFs. Password-protected PDFs show a clear message.

### Word / WPS Writer / RTF

- `.docx / .docm / .dotx / .dotm`: `docx-preview` renders real pages with margins, table borders, merged cells, images, headers/footers and styles; falls back to `mammoth` on parse failure.
- `.doc / .dot / .wps / .wpt`: built-in legacy Word binary parser restores font tables, sizes, line spacing, paragraph indentation, alignment, colors and tables.
- `.rtf`: color tables, bold/italic, underline, highlight, paragraphs and Chinese escapes.
- Limit: complex floating shapes and multi-column layouts in legacy `.doc / .wps` may differ slightly from Word / WPS.

### Excel / WPS Spreadsheets / CSV / TSV

- SheetJS renders multiple sheets, merged cells, column widths, cached formula values and blank-row truncation; CSV/TSV preserves leading zeros, quotes and newlines.
- Limit: `.xlsx / .xls` keeps content, merged cells and column widths but does not reproduce every cell color or conditional format.

### PowerPoint / WPS Presentation

- `.pptx / .pptm / .ppsx / .ppsm / .potx / .potm`: high-fidelity rendering with `@aiden0z/pptx-renderer`, including master/layout inheritance, tables, images, native charts (ECharts), SmartArt, gradients and shadows; thumbnail filmstrip, arrow-key navigation and counter.
- `.ppt / .pps / .pot / .dps / .dpt`: legacy binary parsing with `ppt-codec` / `@mdgate/ppt`; unusual shapes fall back to a text outline (text, lists and tables preserved).
- Limit: outline fallback does not preserve the original slide layout.

### Code & Config Files

- Front-end & markup: `html htm css scss less js mjs cjs jsx ts tsx vue svelte`; programming & scripts: `py java cpp hpp cs go rs php rb swift kt scala sh bash zsh bat ps1 sql lua dart diff patch graphql proto pl`; text/config: `txt md json xml yaml yml toml ini env conf properties lrc srt vtt log`.
- `txt / md / json / xml / log / lrc / srt / vtt` use the plain text viewer; YAML, TOML, INI, ENV, CONF and properties use the code viewer with key/value highlighting.
- Code viewer: line numbers, monospace font, syntax highlighting, word-wrap toggle and a copy-code button with feedback. Diff / Patch are colored by added, removed, hunk and metadata lines.
- Limits: only the first 600,000 characters / 6,000 lines are shown; above 180,000 characters line numbers remain but highlighting is skipped with a truncation notice; plain text previews show at most 1,000,000 characters.
- `.html / .htm` are previewed as source only when the link is explicitly an attachment/download; normal page navigation is never intercepted.

### Photoshop PSD / PSB

- Custom parser reads the flattened composite image of PSD / PSB files: 8-bit RGB, Grayscale, CMYK and Indexed color, Raw or PackBits RLE compression.
- An extra channel beyond the color channels is treated as Alpha; transparency is shown over a checkerboard; maximum canvas size is 36,000,000 pixels.
- The top notice explains that only the merged preview is shown; layers, text and smart objects are not expanded.
- Limits: ZIP / ZIP Prediction compressed image data, 16/32-bit depth, Bitmap / Multichannel / Duotone / Lab modes are unsupported; clear errors are shown and download remains available.

### Adobe Illustrator AI / EPS

- `.ai`: when `%PDF-` compatible data is found, the built-in pdf.js engine renders it with full PDF capabilities (continuous/single page, zoom, paging). The notice explains that only PDF-compatible content is shown, not editing data, layers or special fonts outside the artboard.
- Legacy EPS/PostScript-only AI files or corrupt files show an error explaining how to re-save with "Create PDF Compatible File" in Illustrator, or download the file.
- `.eps`: rendered with a built-in PostScript subset interpreter covering common path operators (`newpath / moveto / lineto / curveto / arc / arcn / closepath / stroke / fill / eofill / rectfill / rectstroke`), graphics state (`gsave / grestore`), transforms (`translate / scale / rotate / concat / setmatrix`), colors (`setrgbcolor / setgray / setcmykcolor / sethsbcolor`), line styles (`setlinewidth / setlinecap / setlinejoin / setdash`), fonts (`findfont / scalefont / makefont / setfont / show`), and procedures/stack/control operators (`def / bind / exec / if / ifelse / repeat / for / forall / dup / exch / add / mul / div`, etc.). Draws a white page from `%%BoundingBox` with wheel zoom, drag panning, double-click and button fit-to-window.
- EPS limits: `image / colorimage`, gradients/shadings, clipping paths and custom Type 3 fonts are skipped and listed in a top warning; raster-only EPS files show a clear message and keep the download action.

### AutoCAD DXF

- Parses the `ENTITIES` and `BLOCKS` sections of ASCII DXF and supports `LINE`, `LWPOLYLINE`, `POLYLINE / VERTEX / SEQEND`, `CIRCLE`, `ARC`, `ELLIPSE`, `SPLINE`, `POINT`, `TEXT`, `MTEXT` and `INSERT` (block base point, scale, rotation and nested blocks up to depth 5).
- SPLINE uses de Boor sampling when knots are present, otherwise connects control points; ELLIPSE / ARC / CIRCLE are sampled into polylines; MTEXT strips common formatting codes and converts `\P` to new lines.
- Colors support ACI 1–9 and a default light color. Dark engineering canvas with dotted grid; mouse-wheel zoom centered on cursor, drag panning, double-click fit, toolbar zoom in / out / fit and zoom percentage (window fit = 100%).
- Limits: 3D entities, HATCH fills, annotation details, XREFs, linetypes/lineweights and layer visibility are not rendered; up to 30,000 primitives are drawn (extras truncated with a notice); binary DXF asks you to save as ASCII DXF.

### AutoCAD DWG

- DWG is a proprietary AutoCAD binary format; vector entities are not parsed. The script scans for embedded preview thumbnails (PNG / JPEG / BMP, limited to 16 MB) and renders them at original resolution in centered/fullscreen modes.
- A top notice explains that an embedded DWG preview image is shown and that full drawings should be downloaded and opened in CAD software or saved as DXF.
- Limits: DWG files without a recognizable PNG / JPEG / BMP preview, or with corrupt thumbnails, show a clear error and keep the download action; CAD layers, blocks and 3D entities are not extracted.

### Autodesk DWF / DWFx

- DWF 6 / DWFx files are ZIP drawing packages. The ZIP central directory is parsed to show package files (such as `manifest.xml`, `section*.w2d`, preview images), original size, compressed size and modification time, with filename filtering and summary statistics.
- Limits: directory structure only — W2D / XPS vector drawings are not rendered; legacy non-ZIP DWF or corrupt files show a clear notice. Download and open in an Autodesk viewer for the full drawing.

### Archives

- **ZIP**: reads EOCD and central directory, supports ZIP64 extra fields and offset correction for prepended self-extractor data; filenames support the UTF-8 flag, strict UTF-8 and GB18030 fallback. Shows name, original size, compressed size, modification time and encryption marker.
- **TAR**: parses 512-byte ustar headers, prefix paths, GNU long names (`L`) and PAX `path` headers; directories are skipped and counted separately; shows name, size and modification time.
- **GZ / TAR.GZ / TGZ**: decompresses in-browser with native `DecompressionStream('gzip')` (128 MB limit); if the payload is TAR, shows the full directory, otherwise shows single-file info and uncompressed size; falls back to basic archive info when `DecompressionStream` is unavailable.
- **RAR (RAR4 / RAR5)**: sequentially parses RAR 1.5–4.x and RAR5 headers (including LEB128 varints and extra-area encryption flags) to show file names, original size, compressed size, modification time, folders and encryption markers; Unix permission and Windows attribute directory detection; no data extraction.
- **7Z**: parses the 7Z start header and file header; supports LZMA-compressed headers (via the bundled LZMA-JS decoder) and plain headers, parsing PackInfo / UnpackInfo / SubStreamsInfo / FilesInfo to show names, original sizes, folders and modification times; no data extraction.
- **BZ2 / TAR.BZ2**: decompresses in-browser with the pure-JS `seek-bzip` decoder (64 MB compressed / 128 MB decompressed limit); lists a TAR.BZ2 directory when the payload is TAR, otherwise shows single-file info.
- **XZ / TAR.XZ**: decompresses in-browser with `xz-decompress` (inline base64 WASM; 64 MB compressed / 128 MB decompressed limit); lists a TAR.XZ directory when the payload is TAR, otherwise shows single-file info; when page CSP blocks WebAssembly, a clear message is shown and download remains available.
- Shared features: summary statistics (files, folders, total uncompressed size, archive size), filename filter with match counter, empty-state notice and encrypted-entry notice; parsing stops at 20,000 entries and the list renders at most the first 3,000 rows.
- Limits: directory index only — RAR / 7Z contents are not extracted to disk or executed; encrypted ZIP entries only show names; encrypted RAR5 / 7Z headers ask you to download; 7Z headers using LZMA2 or compound coder chains report an unsupported-header message; BZ2 / XZ output is limited to single-file info or an inner TAR directory, not arbitrary inner-file previews.

### Text, Images and Others

- Image attachments render from a Blob URL at original resolution, scaled to fit the modal; only explicit image attachments are intercepted.
- `.ofd` and encrypted files are not previewed online; clear notices keep the download action.
- Planned scope for future versions: video, audio, ebooks (EPUB / MOBI), email (EML / MSG), mind maps, 3D models, font files, DWG vector entity parsing, DWF W2D / XPS rendering, RAR / 7Z content extraction, 7Z LZMA2 header decoding, PSD layer trees and ZIP-compressed PSD image decoding.

## Detection & Error Handling

### Attachment Identification & Download Naming

Clicks are handled in the `window` capture phase. Supported links include plain anchors, "Download / View" buttons inside table rows, links with `download` or `data-url` attributes, and links inside open Shadow DOM (via `composedPath`).

Name and extension priority:

1. An explicit filename in the link text (e.g. `附件：项目申报基本条件.docx`)
2. Link attributes: `download`, `data-filename`, `title`, `aria-label`
3. A filename in the same file row / card (e.g. a table cell `2026年度预算明细.xlsx`)
4. Nearby title text when the link itself says only "Download"
5. Filename in the download URL path / query string
6. When none of the above identifies the type, sniff the response bytes and append the real extension on download

The download name uses the page-displayed name normalized to the real format extension. For example, when the page shows `附件1.高级职业技术经理人评定申请表.docx`, the download uses that name instead of `export_docx_tmp.docx` from the URL.

### Avoiding False Positives

- Ordinary web page URLs (`.html`, `.htm`, `.shtml`, `.php`, `.asp`, `.aspx`, `.jsp`, directory paths, etc.) are ignored unless they carry a `download` attribute or are download endpoints.
- When link text has no extension and sits in article content, a nearby attachment filename alone no longer triggers interception; contextual filename inference is only used for download endpoints or non-page URLs with a `download` attribute.
- Code/text extensions inside article titles (e.g. "Node.js 教程", "Vue.js 实战") require the link text to be the filename itself, or the URL to be a file URL / download endpoint.
- Extensions that collide with real top-level domains (`.ai`, `.sh`, `.pl`, `.rs`, `.zip`, `.md`) require an explicit file URL, download endpoint or attachment attribute.
- `.html / .htm` are treated as normal web pages by default; they are previewed as source only when the text/attributes explicitly name a file, or a `download` attribute / download endpoint exists.
- Ordinary image links are ignored; only explicit image attachments marked by filename, attribute or download marker are intercepted.

### Fetching & Login Compatibility

- Same-origin attachments use the page session `fetch`, automatically sending cookies.
- Cross-origin attachments use `GM_xmlhttpRequest` with credentials and page `Referer`, supporting login-protected cross-origin download URLs.
- HTTP 401 / 403 shows permission/login guidance with Retry and Open original link actions.
- When the server returns a login/permission HTML page, the modal explains that login is required and offers Open in new tab (login) plus Retry after login.
- Requests can be cancelled or retried; progress, downloaded size and percentage are shown during fetching.

### Format Sniffing

A candidate format from page hints is confirmed by response content:

- PDF: `%PDF-` magic (tolerating a few leading bytes); wrong extensions are corrected.
- Images: PNG / JPEG / GIF / WebP / BMP / AVIF magic; SVG detected from `<svg>` text.
- Office / WPS: reads ZIP central directory entries to distinguish DOCX / XLSX / PPTX / XLSB and WPS OOXML variants, avoiding misclassifying an embedded XLSX inside a PPTX as a spreadsheet; OLE compound documents identify `.doc / .xls / .ppt / .wps / .et / .dps` and encrypted OOXML containers.
- New formats: PSD / PSB `8BPS`, PDF-compatible AI, RAR, 7Z, GZip, BZip2, XZ, TAR (`ustar`) and DXF (ASCII structure); plain ZIP is recognized as an archive.
- Text: UTF-16 LE/BE BOM, UTF-8, then GB18030 fallback; extensionless `text/plain` responses are recognized as text.
- RTF: `{\rtf` header.
- HTML responses: explicit `.html / .htm` attachments preview as source; HTML login pages for other candidate formats are treated as login/permission errors (with an exception for `.xls` exported as an HTML table).

### Error Handling

| Scenario | Handling |
| --- | --- |
| Empty file (0 bytes) | Reports empty content, cannot preview |
| HTTP 403 / 404 / 500 | Shows status and guidance; Retry or open original link; transient 500 can recover via Retry |
| Login / permission HTML | Guides the user to log in and retry |
| Encrypted / password-protected Office or PDF | Clearly reports encryption; download available for opening locally with a password |
| Unsupported format (OFD, raster-only EPS, encrypted RAR/7Z headers, non-ZIP DWF, etc.) | Shows a notice card or explanatory error with a download button |
| File exceeds preview size limit | Skips parsing; reports size and current limit; offers Download, Adjust limit and Retry |
| Detected format is disabled (sniffed endpoints) | Shows a format-disabled notice with Download, Open format settings, Retry and Open in new tab |
| Renderer parse failure | Shows the reason and keeps Download, Retry and Open in new tab |
| Parsing exceeds 22 seconds | Timeout guard shows an error page; download or retry remain available |
| Large-file preview limit | Default `0` (unlimited); files over the configured limit skip online parsing |

## Compatibility & Implementation Notes

- **Userscript managers**: Tampermonkey and ScriptCat; ScriptCat requires "Allow userscripts". Header uses `@match *://*/*` and `@run-at document-idle`.
- **Grants**: `GM_xmlhttpRequest` (cross-origin / login-aware fetching), `GM_getValue` / `GM_setValue` (settings persistence), `GM_registerMenuCommand` (extension menu entry) and `@connect *`.
- **ScriptCat compatibility**: `src/core/env.js` replaces `setImmediate` / `clearImmediate` with `setTimeout`-based implementations, avoiding the ScriptCat sandbox issue where the `postMessage`-based `setImmediate` never invokes callbacks and JSZip / Office parsing hangs.
- **Style isolation**: both the preview modal and settings panel use isolated Shadow DOM + `adoptedStyleSheets` (falling back to `<style>`) + CSSOM inline positioning styles. They do not pollute or inherit host page styles and work with `style-src 'none'`.
- **Offline and self-contained**: no `@require`, no CDN requests. PDF CMaps and standard fonts are gzip + base64 embedded in the script and cached at `.cache/pdf-assets-module.js` after the first build.
- **Size**: the built userscript is about 6.34 MB (uncompressed single-file IIFE including all dependencies, fonts, CMaps and archive decoders).

## FAQ

**Clicking an attachment opens or downloads it directly instead of showing a preview?**

Check that the master switch is on, the current page domain is not excluded by whitelist/blacklist mode, and the attachment format is enabled. Open 「附件预览设置」 from the extension menu to see the live status for the current page. Clicks with `Ctrl / Cmd / Shift / Alt` or the middle button intentionally keep native behavior.

**A normal article link opened a login preview?**

Version 1.0.2 fixes false positives when attachment filenames appear near article/navigation links. If you still find a specific page, add that site to blacklist mode as a workaround or report the page URL.

**In ScriptCat, PDF/Excel work but Word/PPT stays on "Parsing…"?**

Make sure you are using the current version with the `setImmediate` compatibility shim. If the issue persists, check whether the extension blocks `GM_xmlhttpRequest` or script injection on the page.

**An attachment requires login; preview says login is required?**

Click "Open in new tab (login)" on the error page, finish logging in, return to the original page and click "Retry after login". Cross-origin attachments send cookies and Referer through `GM_xmlhttpRequest`.

**The downloaded filename is wrong?**

The script prefers the page-displayed name. When the link text is generic (such as "Download"), it checks the row/card filename, `download` / `title` / `aria-label` attributes or the URL filename. The final extension comes from the sniffed response content.

**Why do PSD / AI / EPS / DWG / archives still show unsupported notices sometimes?**

PSD supports only 8-bit Raw/RLE flattened composites; AI requires PDF-compatible content; EPS supports a built-in PostScript subset (no images, shadings or custom fonts); DXF supports common ASCII 2D entities; DWG only extracts embedded PNG / JPEG / BMP preview thumbnails; DWF only lists ZIP drawing-package contents; RAR / 7Z only parse directory indexes (encrypted headers or special 7Z headers show a notice); BZ2 / XZ only decompress to single-file info or an inner TAR directory. The specific reason is shown on the error page or notice, and download is always available.

**Where are settings stored? How do I migrate or reset?**

Stored in userscript manager storage via `GM_getValue` / `GM_setValue` (key `attachment-preview.settings.v1`), falling back to `localStorage`. Export JSON from Settings → Configuration and import it on another browser/device to migrate. Click "Reset to defaults" twice to restore all defaults.

## Development

### Commands

```bash
npm install          # install dependencies
npm run build        # build full offline, lite @require entry and dist/vendor chunks
npm run test:unit    # run Node unit tests
npm run test:e2e     # run Edge browser end-to-end tests (local Edge required)
npm run test:site    # start the local manual test site (11 categories / 108 format matrix)
npm test             # unit tests + end-to-end tests
npm run fixtures     # regenerate test fixtures (Word / Excel / PPT / PDF / new formats)
```

- Build script: `scripts/build.mjs`, uses esbuild to produce IIFE outputs, inlines CSS as text (`.css: 'text'` loader), writes the metadata banner to the output header, reads the version from `package.json` (currently `1.0.2`), and injects `__APP_VERSION__` into the settings panel via `define`. Each `npm run build` builds the full offline script, PDF vendor chunk, Office vendor chunk and lite `@require` entry: it computes SHA-256 from the final vendor bytes and appends `#sha256=` SRI hashes to the `@require` URLs (Greasy Fork only accepts external scripts outside its allowlist when they carry an SRI hash), then asserts the lite entry stays below Greasy Fork's 2,097,152-byte limit and contains no accidentally bundled heavy dependencies.
- Lite build implementation: `src/require/pdf-vendor.js` and `src/require/office-vendor.js` publish dependencies onto a shared `__WEB_ATTACHMENT_PREVIEW_DEPS__` global; virtual modules under `src/require/shims/` replace `pdfjs-dist`, `docx-preview`, `mammoth`, `xlsx`, `ppt-codec`, `@mdgate/ppt`, `@aiden0z/pptx-renderer` and `virtual:pdf-assets` inside the lite entry, lazily reading the remote dependencies and returning a clear error if they are missing.
- PDF assets: reads `node_modules/pdfjs-dist/cmaps` and `standard_fonts` at build time, gzips and base64-encodes them into the virtual module `virtual:pdf-assets`, cached at `.cache/pdf-assets-module.js`; embedded into the full script or the PDF vendor chunk depending on the build.
- Tests: `playwright-core` drives local Edge (`C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`), injects the built userscript with `page.addInitScript`, and verifies against `tests/harness.html` and real/synthetic samples in `tests/fixtures`. Currently 42 unit tests and 43 browser end-to-end tests cover packaging metadata plus lite-build size/vendor checks, lite-build vendor rendering and missing-dependency fallback, PDF, Office / WPS / legacy formats, login sessions, CSP, mobile viewport, settings panel, false-positive regressions, code / PSD / AI / EPS / DWG / DXF / RAR / 7Z / BZ2 / XZ / DWF and previews for every sample in the 11-category / 108-format matrix.
- Manual testing: run `npm run test:site` and open the printed `http://127.0.0.1:<port>/page.html`. The **Format Test Bench** at the top lists all 108 controlled formats across 11 categories with category/keyword filters, an "only untested" toggle and click-progress tracking; each format link previews the matching sample from `/download/format/<ext>` (progress is stored locally in the browser).

### Project Structure

```text
src/
  main.js                     Userscript entry: menu command, interceptor setup
  styles.css                  Preview modal and renderer styles
  core/
    env.js                    ScriptCat setImmediate / clearImmediate shim
    detector.js               Attachment detection, page naming, click interception, false-positive guards
    filename.js               Filename extraction, cleaning, normalization, extension completion
    formats.js                Format metadata (109 entries incl. OFD; 108 controlled) and queries
    sniff.js                  Response / magic / ZIP directory / OLE format sniffing
    fetcher.js                Same-origin fetch and cross-origin GM_xmlhttpRequest fetching
    preview.js                Preview session: fetch, sniff, limits, errors, renderer dispatch
    settings.js               Settings model, domain matching, format gates, GM/localStorage persistence, JSON import/export
    psd.js                    PSD / PSB flattened composite parser
    archive.js                ZIP / TAR / GZ / RAR / 7Z / BZ2 / XZ / DWF directory entry point
    rar.js                    RAR4 / RAR5 header parser
    7z.js                     7Z start header, LZMA header decoder and directory parser
    eps.js                    EPS / PostScript subset interpreter
    dwg.js                    DWG embedded preview thumbnail extractor
    text.js                   Text decoding (UTF-16 / UTF-8 / GB18030) and size formatting
    pdf-assets.js             Embedded PDF CMap / standard font reader
    pptx-engine.js            Lazy loader for @aiden0z/pptx-renderer
    download.js               Blob download and filename handling
  require/
    pdf-vendor.js             @require PDF chunk entry (pdf.js / worker / CMap / fonts)
    office-vendor.js          @require Office chunk entry (docx-preview / mammoth / xlsx / PPT engines)
    shims/                    Lite-build dependency proxies and shared global store.js
  renderers/
    index.js                  Renderer registry and dispatch
    pdf.js                    pdf.js viewer
    docx.js                   DOCX rendering (docx-preview + mammoth)
    sheet.js                  Excel / CSV / TSV table renderer
    pptx.js                   High-fidelity PPTX renderer
    legacy-doc.js             Legacy DOC / WPS Writer renderer
    legacy-ppt.js             Legacy PPT / WPS Presentation renderer
    rtf.js                    RTF renderer
    text.js                   Plain text / log / subtitle viewer
    code.js                   Code / config viewer (highlighting, line numbers, wrap, copy)
    image.js                  Image preview
    psd.js                    PSD / PSB canvas renderer
    ai.js                     Illustrator PDF-compatible preview
    dxf.js                    DXF 2D canvas viewer
    eps.js                    EPS vector page canvas viewer
    dwg.js                    DWG embedded preview thumbnail renderer
    archive.js                Archive / DWF package directory viewer
    unsupported.js            Unsupported format notice card
  ui/
    modal.js                  Preview shell, two sizes, download bar, toast
    settings.js / settings.css Settings panel and styles
    dom.js                    DOM helper functions
    icons.js                  Inline SVG icons
  vendor/
    doc-preview/              Legacy Word binary parser (MIT)
    lzma-decoder.js           LZMA-JS 2.3.2 raw LZMA decoder (MIT, used for 7Z compressed headers)
scripts/
  build.mjs                   Build script
tests/
  harness.html                End-to-end test page + 11-category / 108-format manual test bench
  test-server.mjs             Test HTTP servers (main + cross-origin + /download/format/<ext>)
  serve-harness.mjs           Starts the local manual test site (npm run test:site)
  format-fixtures.mjs         Sample mapping and inline code/config samples for all 108 formats
  run-tests.mjs / unit-tests.mjs
  fixtures/                   Test fixtures (DOCX / XLSX / PPTX / PDF / images / PSD / AI / DXF / archives / code, etc.)
  make-fixtures.mjs / make-extra-pdfs.mjs / make-new-fixtures.mjs
dist/
  attachment-preview.user.js          Full offline build (single file, ~6.34 MB)
  attachment-preview.require.user.js  Lite @require entry (~0.52 MB)
  vendor/
    attachment-preview-pdf.js         Remote PDF chunk (~3.26 MB)
    attachment-preview-office.js      Remote Office chunk (~2.65 MB)
```

## Third-Party Components & Licenses

| Component | License | Purpose |
| --- | --- | --- |
| pdf.js 3.11.174 | Apache-2.0 | PDF rendering and PDF-compatible AI rendering |
| docx-preview 0.4.1 / mammoth 1.13.1 | Apache-2.0 / BSD-2-Clause | High-fidelity DOCX paging and fallback parsing |
| SheetJS (xlsx) 0.18.5 | Apache-2.0 | Excel / CSV / TSV table rendering |
| @aiden0z/pptx-renderer 1.4.0 + ECharts 6 | Apache-2.0 | High-fidelity PPTX rendering and native charts |
| ppt-codec 2.2.30 / @mdgate/ppt 0.6.26 | MIT | Legacy PPT / WPS Presentation parsing and outline fallback |
| JSZip 3.10.1 | MIT / GPLv3 | Office archive parsing |
| doc-preview parser | MIT (Copyright (c) 2025 zhenghy) | Legacy DOC / WPS binary parsing, vendored under `src/vendor/doc-preview` |
| seek-bzip 2.0.0 | MIT | Pure-JS BZip2 decompression |
| xz-decompress 0.2.3 | MIT | Streaming XZ decompression (inline WASM) |
| LZMA-JS 2.3.2 | MIT | 7Z compressed-header LZMA decoding, vendored under `src/vendor/lzma-decoder.js` |
| buffer 6.0.3 | MIT | Temporary browser Buffer polyfill while decompressing BZip2 |
| PSD / ZIP / TAR / RAR / 7Z / EPS / DXF / DWG preview / code highlighting | MIT | Built in-house for this project and distributed with the script |

## Changelog

- **1.0.2**
  - Added the visual settings center: General & Domains, File Formats, Preview Behavior and Configuration Management.
  - Added domain whitelist/blacklist modes, one-click current wildcard / current domain, per-category format toggles, JSON configuration import/export and two-step reset.
  - Added master switch, default window size, PDF default view, close-on-backdrop and large-file preview limit; added `GM_getValue` / `GM_setValue` / `GM_registerMenuCommand` grants and cross-site persistence.
  - Expanded formats to 11 categories / 108 formats: code/config syntax highlighting, PSD/PSB, PDF-compatible AI, EPS vector subset rendering, DXF 2D viewer, DWG embedded preview thumbnails, DWF / DWFx package directory, ZIP/TAR/GZ/TAR.GZ/TGZ/RAR4/RAR5/7Z directory indexes, BZ2/XZ decompression and TAR.BZ2/TAR.XZ directory previews.
  - Fixed false positives on normal article/navigation links when attachment filenames appear nearby, with web-page URL, weak-extension and brand/domain-name guards.
  - Added a lite `@require` entry script `dist/attachment-preview.require.user.js` (~0.52 MB, below Greasy Fork's 2,097,152-character code limit): pdf.js / PDF assets and heavy Office dependencies are split into `dist/vendor/attachment-preview-pdf.js` (~3.26 MB) and `attachment-preview-office.js` (~2.65 MB), loaded via jsDelivr `@require` pinned to tag `v1.0.2` with automatically generated `#sha256=` SRI hashes on both `@require` URLs so Greasy Fork's external-script validation passes; the full offline single-file build remains available.
- **1.0.1**
  - Fixed JSZip-based previews hanging in ScriptCat due to its `setImmediate` implementation via the timer shim.
  - Switched PPTX to high-fidelity `@aiden0z/pptx-renderer` and DOCX to real paged `docx-preview`.
  - Fixed legacy DOC / WPS line spacing, font table offsets and flattened tables; added clear encrypted-Office messages.
  - Added script icon, namespace, update URLs and author MisRivers.

## License

[MIT License](LICENSE) © 2026 MisRivers
