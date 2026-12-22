// Sample content for the manual 108-format test matrix in tests/harness.html.
// Binary / Office / image formats reuse fixtures in tests/fixtures; code and config formats
// use compact inline samples so every extension has meaningful preview content.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const FORMAT_FIXTURES = {
  // PDF
  pdf: 'sample.pdf',
  // Word / WPS Writer / RTF
  docx: 'sample.docx',
  docm: 'sample.docx',
  dotx: 'sample.docx',
  dotm: 'sample.docx',
  doc: 'legacy-sample.doc',
  dot: 'legacy-sample.doc',
  wps: 'legacy-sample.wps',
  wpt: 'legacy-sample.wps',
  rtf: 'legacy-sample.rtf',
  // Excel / WPS Spreadsheets / CSV
  xlsx: 'sample.xlsx',
  xlsm: 'sample.xlsx',
  xlsb: 'sample.xlsx',
  xltx: 'sample.xlsx',
  xltm: 'sample.xlsx',
  xls: 'sample.xls',
  xlt: 'sample.xls',
  et: 'legacy-sample.et',
  ett: 'legacy-sample.et',
  csv: 'sample.csv',
  // PowerPoint / WPS Presentation
  pptx: 'sample.pptx',
  pptm: 'sample.pptx',
  ppsx: 'sample.pptx',
  ppsm: 'sample.pptx',
  potx: 'sample.pptx',
  potm: 'sample.pptx',
  ppt: 'legacy-sample.ppt',
  pps: 'legacy-sample.ppt',
  pot: 'legacy-sample.ppt',
  dps: 'legacy-simple.dps',
  dpt: 'legacy-simple.dps',
  // Text / Config fixtures
  yaml: 'sample.yaml',
  yml: 'sample.yaml',
  // Front-end fixtures
  html: 'sample.html',
  htm: 'sample.html',
  js: 'sample.js',
  mjs: 'sample.js',
  cjs: 'sample.js',
  // Programming fixtures
  py: 'sample.py',
  diff: 'sample.diff',
  patch: 'sample.diff',
  // Images
  png: 'photo.png',
  jpg: 'sample.jpg',
  jpeg: 'sample.jpg',
  gif: 'sample.gif',
  webp: 'sample.webp',
  bmp: 'sample.bmp',
  avif: 'sample.avif',
  // Design / artwork
  psd: 'sample.psd',
  psb: 'sample.psd',
  ai: 'sample.ai',
  eps: 'sample.eps',
  // CAD
  dxf: 'sample.dxf',
  dwg: 'sample.dwg',
  dwf: 'sample.dwf',
  // Archives
  zip: 'sample.zip',
  rar: 'sample.rar',
  '7z': 'sample.7z',
  tar: 'sample.tar',
  gz: 'sample.tar.gz',
  tgz: 'sample.tar.gz',
  bz2: 'sample.tar.bz2',
  xz: 'sample.tar.xz'
};

const text = (content) => ({ text: content, type: 'text/plain; charset=utf-8' });

export const INLINE_SAMPLES = {
  // Text / config
  tsv: {
    type: 'text/tab-separated-values; charset=utf-8',
    text: '姓名\t部门\t金额\n张三\t研发部\t12800\n李四\t市场部\t9600\n'
  },
  txt: {
    type: 'text/plain; charset=utf-8',
    text: '网页附件弹窗预览 · 文本测试样本\n\n点击其他格式可继续测试预览弹窗、下载文件名与关闭行为。\n中文、English、numbers 123456 均可正常显示。\n'
  },
  md: {
    type: 'text/markdown; charset=utf-8',
    text: '# Markdown 测试文档\n\n> 用于验证纯文本预览。\n\n- 支持中文与 **粗体** 标记\n- 代码：`const preview = true;`\n- 链接：[GitHub](https://github.com)\n'
  },
  json: {
    type: 'application/json; charset=utf-8',
    text: '{\n  "app": "WebAttachmentPreview",\n  "version": "1.0.2",\n  "enabled": true,\n  "formats": ["pdf", "docx", "xlsx", "js", "psd", "dxf", "zip"],\n  "limits": { "maxFileSizeMB": 0 }\n}\n'
  },
  xml: {
    type: 'application/xml; charset=utf-8',
    text: '<?xml version="1.0" encoding="UTF-8"?>\n<preview app="WebAttachmentPreview" version="1.0.2">\n  <title>XML 测试样本</title>\n  <formats count="108">\n    <format enabled="true">pdf</format>\n    <format enabled="true">docx</format>\n  </formats>\n</preview>\n'
  },
  toml: {
    type: 'application/toml; charset=utf-8',
    text: '# TOML 配置测试\n[app]\nname = "WebAttachmentPreview"\nversion = "1.0.2"\nenabled = true\nretry = 3\n\n[paths]\nuploads = "/data/uploads"\n'
  },
  ini: {
    type: 'text/plain; charset=utf-8',
    text: '; INI 配置测试\n[preview]\nenabled = true\nmode = fixed\nlimit_mb = 0\n\n[server]\nhost = 127.0.0.1\nport = 3000\n'
  },
  env: {
    type: 'text/plain; charset=utf-8',
    text: '# 环境变量测试\nAPP_NAME=WebAttachmentPreview\nAPP_VERSION=1.0.2\nPREVIEW_ENABLED=true\nMAX_FILE_MB=0\nAPI_BASE="http://127.0.0.1:3000"\n'
  },
  conf: {
    type: 'text/plain; charset=utf-8',
    text: '# 通用配置文件\nserver {\n  listen = 8080\n  enabled = true\n}\npreview.mode = fixed\npreview.formats = 108\n'
  },
  properties: {
    type: 'text/plain; charset=utf-8',
    text: '# 属性文件测试\napp.name=WebAttachmentPreview\napp.version=1.0.2\npreview.enabled=true\npreview.window=fixed\npreview.limitMB=0\n'
  },
  lrc: {
    type: 'text/plain; charset=utf-8',
    text: '[00:00.00]网页附件弹窗预览\n[00:04.20]点击附件即可先预览内容\n[00:08.60]确认后再下载到本地\n[00:12.90]支持 11 大分类 108 种格式\n'
  },
  srt: {
    type: 'text/plain; charset=utf-8',
    text: '1\n00:00:01,000 --> 00:00:04,000\n网页附件弹窗预览\n\n2\n00:00:04,500 --> 00:00:08,000\n点击附件即可先预览内容\n\n3\n00:00:08,500 --> 00:00:12,000\n确认后再下载到本地\n'
  },
  vtt: {
    type: 'text/vtt; charset=utf-8',
    text: 'WEBVTT\n\n00:00:01.000 --> 00:00:04.000\n网页附件弹窗预览\n\n00:00:04.500 --> 00:00:08.000\n支持 11 大分类 108 种格式\n'
  },
  log: {
    type: 'text/plain; charset=utf-8',
    text: '[2026-12-22 10:00:01] INFO  preview booted\n[2026-12-22 10:00:02] INFO  loaded 108 formats\n[2026-12-22 10:00:03] WARN  large file skipped: demo.pptx\n[2026-12-22 10:00:04] INFO  ready\n'
  },

  // Front-end & markup
  css: {
    type: 'text/css; charset=utf-8',
    text: '/* CSS 样式测试 */\n:root {\n  --primary: #2563eb;\n}\n.preview-card {\n  padding: 18px 24px;\n  border-radius: 12px;\n  background: #ffffff;\n  color: #0f172a;\n}\n'
  },
  scss: {
    type: 'text/plain; charset=utf-8',
    text: '// SCSS 样式测试\n$primary: #2563eb;\n$radius: 12px;\n\n.preview-card {\n  padding: 18px 24px;\n  border-radius: $radius;\n  background: lighten($primary, 45%);\n  .title {\n    color: $primary;\n    font-weight: 700;\n  }\n}\n'
  },
  less: {
    type: 'text/plain; charset=utf-8',
    text: '// Less 样式测试\n@primary: #2563eb;\n@radius: 12px;\n\n.preview-card {\n  padding: 18px 24px;\n  border-radius: @radius;\n  background: #ffffff;\n  .title {\n    color: @primary;\n    font-weight: 700;\n  }\n}\n'
  },
  jsx: {
    type: 'text/plain; charset=utf-8',
    text: '// React JSX 测试\nimport React from "react";\n\nexport function PreviewBadge({ format, enabled = true }) {\n  return (\n    <span className={`badge ${enabled ? "is-on" : "is-off"}`}>\n      {format.toUpperCase()}\n    </span>\n  );\n}\n'
  },
  ts: {
    type: 'text/plain; charset=utf-8',
    text: '// TypeScript 测试\ninterface PreviewOptions {\n  format: string;\n  maxFileSizeMB: number;\n}\n\nexport function canPreview(sizeBytes: number, options: PreviewOptions): boolean {\n  if (options.maxFileSizeMB <= 0) return true;\n  return sizeBytes <= options.maxFileSizeMB * 1024 * 1024;\n}\n'
  },
  tsx: {
    type: 'text/plain; charset=utf-8',
    text: '// React TSX 测试\nimport React from "react";\n\ntype Props = { label: string; active?: boolean };\n\nexport const Chip: React.FC<Props> = ({ label, active = false }) => (\n  <span className={active ? "chip is-active" : "chip"}>{label}</span>\n);\n'
  },
  vue: {
    type: 'text/plain; charset=utf-8',
    text: '<template>\n  <div class="preview-card">\n    <h2>{{ title }}</h2>\n    <button type="button" @click="count += 1">点击 {{ count }}</button>\n  </div>\n</template>\n\n<script setup>\nimport { ref } from "vue";\nconst title = "Vue 组件测试";\nconst count = ref(0);\n</script>\n\n<style scoped>\n.preview-card { padding: 16px; }\n</style>\n'
  },
  svelte: {
    type: 'text/plain; charset=utf-8',
    text: '<script>\n  let count = 0;\n  export let title = "Svelte 组件测试";\n</script>\n\n<section class="preview-card">\n  <h2>{title}</h2>\n  <button type="button" on:click={() => (count += 1)}>点击 {count}</button>\n</section>\n\n<style>\n  .preview-card { padding: 16px; }\n</style>\n'
  },

  // Programming & scripts
  java: {
    type: 'text/plain; charset=utf-8',
    text: '// Java 源码测试\npublic class PreviewDemo {\n    private static final int FORMAT_COUNT = 108;\n\n    public static void main(String[] args) {\n        String name = "WebAttachmentPreview";\n        System.out.println("预览格式数量: " + FORMAT_COUNT);\n        if (name != null) {\n            System.out.println("ready");\n        }\n    }\n}\n'
  },
  cpp: {
    type: 'text/plain; charset=utf-8',
    text: '// C++ 源码测试\n#include <iostream>\n#include <string>\n\nint main() {\n    const std::string app = "WebAttachmentPreview";\n    int formats = 108;\n    std::cout << app << " formats=" << formats << std::endl;\n    return 0;\n}\n'
  },
  hpp: {
    type: 'text/plain; charset=utf-8',
    text: '// C++ 头文件测试\n#pragma once\n#include <string>\n\nnamespace preview {\nstruct Options {\n    bool enabled = true;\n    int maxFileSizeMB = 0;\n    std::string mode = "fixed";\n};\n}\n'
  },
  cs: {
    type: 'text/plain; charset=utf-8',
    text: '// C# 源码测试\nusing System;\n\nnamespace PreviewDemo {\n    public class Options {\n        public bool Enabled { get; set; } = true;\n        public int MaxFileSizeMB { get; set; } = 0;\n\n        public void Print() {\n            Console.WriteLine($"Preview enabled: {Enabled}");\n        }\n    }\n}\n'
  },
  go: {
    type: 'text/plain; charset=utf-8',
    text: '// Go 源码测试\npackage main\n\nimport "fmt"\n\ntype Options struct {\n    Enabled bool\n    MaxFileSizeMB int\n}\n\nfunc main() {\n    opts := Options{Enabled: true, MaxFileSizeMB: 0}\n    fmt.Printf("preview enabled=%v limit=%d\\n", opts.Enabled, opts.MaxFileSizeMB)\n}\n'
  },
  rs: {
    type: 'text/plain; charset=utf-8',
    text: '// Rust 源码测试\nstruct Options {\n    enabled: bool,\n    max_file_size_mb: u32,\n}\n\nfn main() {\n    let opts = Options { enabled: true, max_file_size_mb: 0 };\n    println!("preview enabled={} limit={}", opts.enabled, opts.max_file_size_mb);\n}\n'
  },
  php: {
    type: 'text/plain; charset=utf-8',
    text: '<?php\n// PHP 源码测试\n$appName = "WebAttachmentPreview";\n$formats = ["pdf", "docx", "xlsx", "pptx"];\n\nfunction describe($name, $count) {\n    return $name . " supports " . $count . " formats";\n}\n\necho describe($appName, count($formats));\n?>\n'
  },
  rb: {
    type: 'text/plain; charset=utf-8',
    text: '# Ruby 源码测试\nclass PreviewConfig\n  attr_reader :name, :formats\n\n  def initialize(name = "WebAttachmentPreview")\n    @name = name\n    @formats = %w[pdf docx xlsx pptx]\n  end\n\n  def summary\n    "#{@name}: #{@formats.length} core formats"\n  end\nend\n\nputs PreviewConfig.new.summary\n'
  },
  swift: {
    type: 'text/plain; charset=utf-8',
    text: '// Swift 源码测试\nstruct PreviewOptions {\n    var enabled: Bool = true\n    var maxFileSizeMB: Int = 0\n}\n\nlet options = PreviewOptions()\nif options.enabled {\n    print("WebAttachmentPreview ready, limit = \\(options.maxFileSizeMB) MB")\n}\n'
  },
  kt: {
    type: 'text/plain; charset=utf-8',
    text: '// Kotlin 源码测试\ndata class PreviewOptions(val enabled: Boolean = true, val maxFileSizeMB: Int = 0)\n\nfun main() {\n    val options = PreviewOptions()\n    if (options.enabled) {\n        println("WebAttachmentPreview ready, limit=${options.maxFileSizeMB} MB")\n    }\n}\n'
  },
  scala: {
    type: 'text/plain; charset=utf-8',
    text: '// Scala 源码测试\ncase class PreviewOptions(enabled: Boolean = true, maxFileSizeMB: Int = 0)\n\nobject Main extends App {\n  val options = PreviewOptions()\n  val formats = List("pdf", "docx", "xlsx", "pptx")\n  println(s"WebAttachmentPreview: ${formats.size} core formats, enabled=${options.enabled}")\n}\n'
  },
  sh: {
    type: 'text/plain; charset=utf-8',
    text: '#!/bin/sh\n# Shell 脚本测试\nAPP_NAME="WebAttachmentPreview"\nFORMATS=108\n\necho "Starting $APP_NAME"\nif [ "$FORMATS" -gt 0 ]; then\n  echo "Formats available: $FORMATS"\nfi\nexit 0\n'
  },
  bash: {
    type: 'text/plain; charset=utf-8',
    text: '#!/usr/bin/env bash\n# Bash 脚本测试\nset -euo pipefail\nAPP_NAME="WebAttachmentPreview"\nFORMATS=(pdf docx xlsx pptx)\n\necho "App: ${APP_NAME}"\nfor format in "${FORMATS[@]}"; do\n  echo " - ${format}"\ndone\n'
  },
  zsh: {
    type: 'text/plain; charset=utf-8',
    text: '#!/bin/zsh\n# Zsh 脚本测试\nAPP_NAME="WebAttachmentPreview"\ntypeset -a FORMATS=(pdf docx xlsx pptx)\n\nprint "App: $APP_NAME"\nfor format in $FORMATS; do\n  print " - $format"\ndone\n'
  },
  bat: {
    type: 'text/plain; charset=utf-8',
    text: '@echo off\nREM Windows 批处理测试\nset APP_NAME=WebAttachmentPreview\nset FORMATS=108\n\necho Starting %APP_NAME%\nif %FORMATS% GTR 0 (\n  echo Formats available: %FORMATS%\n)\npause\n'
  },
  ps1: {
    type: 'text/plain; charset=utf-8',
    text: '# PowerShell 脚本测试\nparam([string]$AppName = "WebAttachmentPreview")\n$formats = @("pdf", "docx", "xlsx", "pptx")\n\nWrite-Host "App: $AppName"\nforeach ($format in $formats) {\n    Write-Host " - $format"\n}\n'
  },
  sql: {
    type: 'text/plain; charset=utf-8',
    text: '-- SQL 脚本测试\nSELECT id, name, format\nFROM attachments\nWHERE enabled = TRUE\n  AND format IN (\'pdf\', \'docx\', \'xlsx\')\nORDER BY created_at DESC\nLIMIT 20;\n'
  },
  lua: {
    type: 'text/plain; charset=utf-8',
    text: '-- Lua 脚本测试\nlocal app = "WebAttachmentPreview"\nlocal formats = { "pdf", "docx", "xlsx", "pptx" }\n\nlocal function describe(name, count)\n  return string.format("%s supports %d core formats", name, count)\nend\n\nprint(describe(app, #formats))\n'
  },
  dart: {
    type: 'text/plain; charset=utf-8',
    text: '// Dart 源码测试\nclass PreviewOptions {\n  final bool enabled;\n  final int maxFileSizeMB;\n\n  const PreviewOptions({this.enabled = true, this.maxFileSizeMB = 0});\n}\n\nvoid main() {\n  const options = PreviewOptions();\n  print("WebAttachmentPreview enabled=${options.enabled}");\n}\n'
  },
  graphql: {
    type: 'text/plain; charset=utf-8',
    text: '# GraphQL 模式测试\ntype Attachment {\n  id: ID!\n  name: String!\n  format: String!\n  sizeBytes: Int\n}\n\nquery ListAttachments($limit: Int = 20) {\n  attachments(limit: $limit) {\n    id\n    name\n    format\n  }\n}\n'
  },
  proto: {
    type: 'text/plain; charset=utf-8',
    text: '// Protobuf 定义测试\nsyntax = "proto3";\n\npackage preview;\n\nmessage Attachment {\n  string id = 1;\n  string name = 2;\n  string format = 3;\n  int64 size_bytes = 4;\n  bool enabled = 5;\n}\n'
  },
  pl: {
    type: 'text/plain; charset=utf-8',
    text: '#!/usr/bin/perl\n# Perl 脚本测试\nuse strict;\nuse warnings;\n\nmy $app = "WebAttachmentPreview";\nmy @formats = ("pdf", "docx", "xlsx", "pptx");\n\nprint "$app supports " . scalar(@formats) . " core formats\\n";\n'
  },
  svg: {
    type: 'image/svg+xml; charset=utf-8',
    text: '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="180" viewBox="0 0 360 180">\n  <defs>\n    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">\n      <stop offset="0" stop-color="#1d4ed8"/>\n      <stop offset="1" stop-color="#0f172a"/>\n    </linearGradient>\n  </defs>\n  <rect width="360" height="180" rx="18" fill="url(#bg)"/>\n  <circle cx="72" cy="90" r="36" fill="#38bdf8" fill-opacity="0.85"/>\n  <text x="126" y="86" fill="#ffffff" font-family="Microsoft YaHei, sans-serif" font-size="22" font-weight="700">网页附件弹窗预览</text>\n  <text x="126" y="116" fill="#bfdbfe" font-family="Microsoft YaHei, sans-serif" font-size="14">SVG 测试样本 · 11 分类 · 108 格式</text>\n</svg>\n'
  }
};

const CONTENT_TYPES = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  docm: 'application/vnd.ms-word.document.macroEnabled.12',
  dotx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.template',
  dotm: 'application/vnd.ms-word.template.macroEnabled.12',
  doc: 'application/msword',
  dot: 'application/msword',
  wps: 'application/octet-stream',
  wpt: 'application/octet-stream',
  rtf: 'application/rtf',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  xlsm: 'application/vnd.ms-excel.sheet.macroEnabled.12',
  xlsb: 'application/vnd.ms-excel.sheet.binary.macroEnabled.12',
  xltx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.template',
  xltm: 'application/vnd.ms-excel.template.macroEnabled.12',
  xls: 'application/vnd.ms-excel',
  xlt: 'application/vnd.ms-excel',
  et: 'application/octet-stream',
  ett: 'application/octet-stream',
  csv: 'text/csv; charset=utf-8',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  pptm: 'application/vnd.ms-powerpoint.presentation.macroEnabled.12',
  ppsx: 'application/vnd.openxmlformats-officedocument.presentationml.slideshow',
  ppsm: 'application/vnd.ms-powerpoint.slideshow.macroEnabled.12',
  potx: 'application/vnd.openxmlformats-officedocument.presentationml.template',
  potm: 'application/vnd.ms-powerpoint.template.macroEnabled.12',
  ppt: 'application/vnd.ms-powerpoint',
  pps: 'application/vnd.ms-powerpoint',
  pot: 'application/vnd.ms-powerpoint',
  dps: 'application/octet-stream',
  dpt: 'application/octet-stream',
  yaml: 'application/yaml; charset=utf-8',
  yml: 'application/yaml; charset=utf-8',
  html: 'text/html; charset=utf-8',
  htm: 'text/html; charset=utf-8',
  js: 'application/javascript; charset=utf-8',
  mjs: 'application/javascript; charset=utf-8',
  cjs: 'application/javascript; charset=utf-8',
  py: 'text/x-python; charset=utf-8',
  diff: 'text/plain; charset=utf-8',
  patch: 'text/plain; charset=utf-8',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  bmp: 'image/bmp',
  avif: 'image/avif',
  psd: 'image/vnd.adobe.photoshop',
  psb: 'image/vnd.adobe.photoshop',
  ai: 'application/illustrator',
  eps: 'application/postscript',
  dxf: 'application/dxf',
  dwg: 'image/vnd.dwg',
  dwf: 'application/vnd.dwf',
  zip: 'application/zip',
  rar: 'application/vnd.rar',
  '7z': 'application/x-7z-compressed',
  tar: 'application/x-tar',
  gz: 'application/gzip',
  tgz: 'application/x-gtar',
  bz2: 'application/x-bzip2',
  xz: 'application/x-xz'
};

export function buildFormatSample(fixturesDir, ext) {
  const key = String(ext || '').toLowerCase();
  const inline = INLINE_SAMPLES[key];
  if (inline) {
    return {
      buffer: Buffer.from(inline.text, 'utf8'),
      contentType: inline.type || 'text/plain; charset=utf-8'
    };
  }
  const fixtureName = FORMAT_FIXTURES[key];
  if (!fixtureName) return null;
  const filePath = join(fixturesDir, fixtureName);
  if (!existsSync(filePath)) return null;
  return {
    buffer: readFileSync(filePath),
    contentType: CONTENT_TYPES[key] || 'application/octet-stream'
  };
}
