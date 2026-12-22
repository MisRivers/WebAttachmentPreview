// Source code / config text viewer with line numbers, basic syntax highlighting,
// wrap toggle and copy-to-clipboard. Rendering is completely offline and CSP-safe.

import { h, clear } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { decodeText, formatBytes, formatCount } from '../core/text.js';

const MAX_PREVIEW_CHARS = 600000;
const MAX_HIGHLIGHT_CHARS = 180000;
const MAX_LINES = 6000;

const LANG_BY_EXT = {
  html: ['HTML', 'html'], htm: ['HTML', 'html'],
  vue: ['Vue', 'html'], svelte: ['Svelte', 'html'],
  css: ['CSS', 'css'], scss: ['SCSS', 'css'], sass: ['Sass', 'css'], less: ['Less', 'css'],
  js: ['JavaScript', 'js'], mjs: ['JavaScript', 'js'], cjs: ['JavaScript', 'js'],
  jsx: ['React JSX', 'js'], ts: ['TypeScript', 'js'], tsx: ['React TSX', 'js'],
  py: ['Python', 'python'],
  java: ['Java', 'clike'], cpp: ['C++', 'clike'], hpp: ['C++ Header', 'clike'], cs: ['C#', 'clike'],
  go: ['Go', 'clike'], rs: ['Rust', 'clike'], swift: ['Swift', 'clike'], kt: ['Kotlin', 'clike'],
  scala: ['Scala', 'clike'], dart: ['Dart', 'clike'], proto: ['Protobuf', 'clike'],
  php: ['PHP', 'php'], rb: ['Ruby', 'ruby'],
  sh: ['Shell', 'shell'], bash: ['Bash', 'shell'], zsh: ['Zsh', 'shell'],
  bat: ['Batch', 'bat'], ps1: ['PowerShell', 'ps1'],
  sql: ['SQL', 'sql'], lua: ['Lua', 'lua'], graphql: ['GraphQL', 'graphql'],
  diff: ['Diff', 'diff'], patch: ['Patch', 'diff'],
  yaml: ['YAML', 'yaml'], yml: ['YAML', 'yaml'], toml: ['TOML', 'yaml'],
  ini: ['INI', 'ini'], conf: ['Config', 'ini'], env: ['Env', 'ini'], properties: ['Properties', 'ini']
};

function wordsToAlt(words) {
  return String(words || '').trim().split(/\s+/).filter(Boolean)
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
}

function ciWords(words) {
  return `(?:${words.split(/\s+/).filter(Boolean).map((word) => [...word].map((ch) => {
    const lower = ch.toLowerCase();
    const upper = ch.toUpperCase();
    return lower !== upper ? `[${lower}${upper}]` : ch;
  }).join('')).join('|')})`;
}

const JS_KEYWORDS = 'async await break case catch class const continue debugger default delete do else export extends false finally for from function get if import in instanceof let new null of return set static super switch this throw true try typeof undefined var void while with yield interface type enum implements private protected public readonly declare namespace abstract as is keyof infer never unknown any number string boolean object symbol bigint';
const C_KEYWORDS = 'auto break case catch char class const continue default do double else enum extern final float for goto if implements import inline int interface long namespace new operator override private protected public register return short signed sizeof static struct super switch template this throw throws try typedef typename union unsigned using virtual void volatile while var let const function func package module go defer chan map range select struct type fn impl trait pub crate mod use where loop match mut ref move self Self val lazy companion object data sealed open suspend fun when record with assert boolean byte uint usize isize i32 i64 u32 u64 f32 f64 String';
const PY_KEYWORDS = 'and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case self cls';
const SQL_KEYWORDS = 'select from where insert into values update set delete create table alter drop index view join left right inner outer full on as and or not null is in like between order by group having limit offset distinct union all case when then else end exists primary key foreign references default unique check constraint begin commit rollback transaction database schema if replace truncate trigger procedure function returns declare';
const SHELL_KEYWORDS = 'if then else elif fi for in do done while until case esac function return local export readonly source alias echo exit cd set unset test shift trap select time';
const LUA_KEYWORDS = 'and break do else elseif end false for function goto if in local nil not or repeat return then true until while';
const RUBY_KEYWORDS = 'BEGIN END alias and begin break case class def defined? do else elsif end ensure false for if in module next nil not or redo rescue retry return self super then true undef unless until when while yield require include attr_accessor attr_reader attr_writer';
const PHP_KEYWORDS = 'abstract and array as break callable case catch class clone const continue declare default die do echo else elseif empty enddeclare endfor endforeach endif endswitch endwhile eval exit extends final finally fn for foreach function global goto if implements include include_once instanceof insteadof interface isset list match namespace new or print private protected public readonly require require_once return static switch throw trait try unset use var while xor yield true false null self parent';
const GQL_KEYWORDS = 'query mutation subscription fragment on type interface union enum input scalar schema directive extend implements repeatable';

function jsRules() {
  return [
    { type: 'comment', pattern: '\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*' },
    { type: 'string', pattern: '`(?:\\\\[\\s\\S]|[^`\\\\])*`|"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'' },
    { type: 'keyword', pattern: `\\b(?:${wordsToAlt(JS_KEYWORDS)})\\b` },
    { type: 'literal', pattern: '\\b(?:true|false|null|undefined|NaN|Infinity)\\b' },
    { type: 'number', pattern: '\\b(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)\\b' }
  ];
}

function clikeRules() {
  return [
    { type: 'comment', pattern: '\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*' },
    { type: 'string', pattern: '"""[\\s\\S]*?"""|"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'|`(?:\\\\[\\s\\S]|[^`\\\\])*`' },
    { type: 'keyword', pattern: `\\b(?:${wordsToAlt(C_KEYWORDS)})\\b` },
    { type: 'literal', pattern: '\\b(?:true|false|null|nil|None|undefined|NaN|Infinity)\\b' },
    { type: 'number', pattern: '\\b(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?[uUlLfF]*)\\b' }
  ];
}

function pythonRules() {
  return [
    { type: 'comment', pattern: '#[^\\n]*' },
    { type: 'tag', pattern: '@[A-Za-z_][\\w.]*' },
    { type: 'string', pattern: '(?:[rRbBuUfF]{1,2})?(?:"""[\\s\\S]*?"""|\'\'\'[\\s\\S]*?\'\'\'|"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\')' },
    { type: 'keyword', pattern: `\\b(?:${wordsToAlt(PY_KEYWORDS)})\\b` },
    { type: 'literal', pattern: '\\b(?:True|False|None)\\b' },
    { type: 'number', pattern: '\\b(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?j?)\\b' }
  ];
}

function htmlRules() {
  return [
    { type: 'comment', pattern: '<!--[\\s\\S]*?-->' },
    { type: 'meta', pattern: '<!DOCTYPE[^>]*>' },
    { type: 'keyword', pattern: '<\\/?[A-Za-z][\\w:.-]*' },
    { type: 'tag', pattern: '\\/?>' },
    { type: 'string', pattern: '"[^"\\n]*"|\'[^\'\\n]*\'' },
    { type: 'attr', pattern: '[A-Za-z_:@#][\\w:.-]*(?=\\s*=)' },
    { type: 'literal', pattern: '&[a-zA-Z][a-zA-Z0-9#]*;' }
  ];
}

function cssRules() {
  return [
    { type: 'comment', pattern: '\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*' },
    { type: 'string', pattern: '"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'' },
    { type: 'keyword', pattern: '@[\\w-]+|!important\\b' },
    { type: 'literal', pattern: '#[0-9a-fA-F]{3,8}\\b' },
    { type: 'number', pattern: '(?:\\b\\d+(?:\\.\\d+)?(?:px|em|rem|%|vh|vw|vmin|vmax|ch|ex|s|ms|deg|turn|fr)?\\b|\\.\\d+(?:px|em|rem|%|s|ms)?)' },
    { type: 'attr', pattern: '[-A-Za-z][\\w-]*(?=\\s*:)' },
    { type: 'tag', pattern: '[.#][A-Za-z_][\\w-]*' }
  ];
}

function phpRules() {
  return [
    { type: 'comment', pattern: '\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*|#[^\\n]*' },
    { type: 'string', pattern: '"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\'' },
    { type: 'keyword', pattern: '<\\?php|<\\?=|\\?>' },
    { type: 'attr', pattern: '\\$[A-Za-z_][\\w]*' },
    { type: 'keyword', pattern: `\\b(?:${wordsToAlt(PHP_KEYWORDS)})\\b` },
    { type: 'number', pattern: '\\b(?:0[xX][0-9a-fA-F]+|\\d+(?:\\.\\d+)?)\\b' }
  ];
}

function rubyRules() {
  return [
    { type: 'comment', pattern: '#[^\\n]*' },
    { type: 'string', pattern: '"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\'|%[wWiIqQ]?\\[[^\\]]*\\]' },
    { type: 'attr', pattern: '@{1,2}[A-Za-z_][\\w]*|\\$[A-Za-z_][\\w]*' },
    { type: 'literal', pattern: ':[A-Za-z_][\\w]*[!?]?' },
    { type: 'keyword', pattern: `\\b(?:${wordsToAlt(RUBY_KEYWORDS)})\\b` },
    { type: 'number', pattern: '\\b\\d+(?:\\.\\d+)?\\b' }
  ];
}

function shellRules() {
  return [
    { type: 'comment', pattern: '#[^\\n]*' },
    { type: 'string', pattern: '"(?:\\\\.|[^"\\\\])*"|\'[^\']*\'' },
    { type: 'attr', pattern: '\\$\\{?[A-Za-z_][\\w]*\\}?|\\$[0-9@#?*!$-]' },
    { type: 'keyword', pattern: `\\b(?:${wordsToAlt(SHELL_KEYWORDS)})\\b` },
    { type: 'number', pattern: '\\b\\d+\\b' }
  ];
}

function batRules() {
  return [
    { type: 'comment', pattern: '(?:^|[ \\t])(?:::)[^\\n]*|^[ \\t]*' + ciWords('rem') + '\\b[^\\n]*' },
    { type: 'attr', pattern: '%[^%\\n]+%|![^!\\n]+!' },
    { type: 'string', pattern: '"(?:[^"\\n])*"' },
    { type: 'keyword', pattern: ciWords('echo set if else for in do call goto exit cd dir copy move del rename start pause title cls setlocal endlocal not exist defined errorlevel') },
    { type: 'number', pattern: '\\b\\d+\\b' }
  ];
}

function ps1Rules() {
  return [
    { type: 'comment', pattern: '<#[\\s\\S]*?#>|#[^\\n]*' },
    { type: 'string', pattern: '"(?:`.|[^"\\n])*"|\'[^\']*\'' },
    { type: 'attr', pattern: '\\$[A-Za-z_][\\w:]*|-[A-Za-z][\\w]*' },
    { type: 'keyword', pattern: '\\b(?:function|param|if|elseif|else|foreach|for|while|do|switch|default|break|continue|return|try|catch|finally|throw|class|enum|begin|process|end|true|false|null)\\b' },
    { type: 'number', pattern: '\\b\\d+(?:\\.\\d+)?\\b' }
  ];
}

function sqlRules() {
  return [
    { type: 'comment', pattern: '--[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/' },
    { type: 'string', pattern: '\'(?:\'\'|[^\'])*\'|"(?:""|[^"])*"' },
    { type: 'keyword', pattern: `\\b${ciWords(SQL_KEYWORDS)}\\b` },
    { type: 'number', pattern: '\\b\\d+(?:\\.\\d+)?\\b' }
  ];
}

function luaRules() {
  return [
    { type: 'comment', pattern: '--\\[[\\s\\S]*?\\]\\]|--[^\\n]*' },
    { type: 'string', pattern: '\\[\\[[\\s\\S]*?\\]\\]|"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'' },
    { type: 'keyword', pattern: `\\b(?:${wordsToAlt(LUA_KEYWORDS)})\\b` },
    { type: 'number', pattern: '\\b(?:0[xX][0-9a-fA-F]+|\\d+(?:\\.\\d+)?)\\b' }
  ];
}

function graphqlRules() {
  return [
    { type: 'comment', pattern: '#[^\\n]*' },
    { type: 'string', pattern: '"""[\\s\\S]*?"""|"(?:\\\\.|[^"\\\\\\n])*"' },
    { type: 'attr', pattern: '\\$[A-Za-z_][\\w]*' },
    { type: 'keyword', pattern: `\\b(?:${wordsToAlt(GQL_KEYWORDS)})\\b` },
    { type: 'literal', pattern: '\\b(?:true|false|null)\\b' },
    { type: 'number', pattern: '\\b\\d+(?:\\.\\d+)?\\b' }
  ];
}

function yamlRules() {
  return [
    { type: 'comment', pattern: '#[^\\n]*' },
    { type: 'string', pattern: '"""[\\s\\S]*?"""|\'\'\'[\\s\\S]*?\'\'\'|"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'' },
    { type: 'tag', pattern: '^[ \\t]*\\[[^\\]\\n]+\\]' },
    { type: 'attr', pattern: '^[ \\t]*(?:-[ \\t]+)?[A-Za-z0-9_.$/-]+(?=[ \\t]*[:=])' },
    { type: 'keyword', pattern: '^[ \\t]*(?:export\\b|include\\b|import\\b)' },
    { type: 'literal', pattern: '\\b(?:true|false|null|yes|no|on|off|True|False|None)\\b' },
    { type: 'number', pattern: '(?<=[:=\\s])\\d+(?:\\.\\d+)?(?=\\s|$)' }
  ];
}

function iniRules() {
  return [
    { type: 'comment', pattern: '(?:^|[ \\t])[#;][^\\n]*' },
    { type: 'string', pattern: '"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'' },
    { type: 'tag', pattern: '^[ \\t]*\\[[^\\]\\n]+\\]' },
    { type: 'attr', pattern: '^[ \\t]*[A-Za-z0-9_.$/-]+(?=[ \\t]*[=:])' },
    { type: 'keyword', pattern: '^[ \\t]*export\\b' },
    { type: 'literal', pattern: '\\b(?:true|false|null|yes|no)\\b' },
    { type: 'number', pattern: '(?<=[=:\\s])\\d+(?:\\.\\d+)?(?=\\s|$)' }
  ];
}

function getRules(mode) {
  switch (mode) {
    case 'js': return jsRules();
    case 'python': return pythonRules();
    case 'html': return htmlRules();
    case 'css': return cssRules();
    case 'php': return phpRules();
    case 'ruby': return rubyRules();
    case 'shell': return shellRules();
    case 'bat': return batRules();
    case 'ps1': return ps1Rules();
    case 'sql': return sqlRules();
    case 'lua': return luaRules();
    case 'graphql': return graphqlRules();
    case 'yaml': return yamlRules();
    case 'ini': return iniRules();
    case 'clike': return clikeRules();
    default: return [];
  }
}

function tokenize(text, rules) {
  if (!rules || !rules.length) return [{ type: 'plain', text }];
  let regex;
  try {
    regex = new RegExp(rules.map((rule) => `(${rule.pattern})`).join('|'), 'gm');
  } catch {
    return [{ type: 'plain', text }];
  }
  const tokens = [];
  let pos = 0;
  while (pos < text.length) {
    regex.lastIndex = pos;
    const match = regex.exec(text);
    if (!match) break;
    if (match.index > pos) tokens.push({ type: 'plain', text: text.slice(pos, match.index) });
    let index = 1;
    while (index < match.length && match[index] === undefined) index += 1;
    const rule = rules[index - 1] || { type: 'plain' };
    tokens.push({ type: rule.type, text: match[0] });
    pos = match.index + match[0].length;
    if (match[0].length === 0) regex.lastIndex += 1;
  }
  if (pos < text.length) tokens.push({ type: 'plain', text: text.slice(pos) });
  return tokens;
}

function tokensToLines(tokens) {
  const lines = [[]];
  for (const token of tokens) {
    const parts = token.text.split('\n');
    for (let i = 0; i < parts.length; i += 1) {
      if (i > 0) lines.push([]);
      if (parts[i]) lines[lines.length - 1].push({ type: token.type, text: parts[i] });
    }
  }
  return lines;
}

function diffToLines(text) {
  return text.split('\n').map((line) => {
    let type = 'plain';
    if (/^(?:diff |index |--- |\+\+\+ )/.test(line)) type = 'meta';
    else if (/^@@/.test(line)) type = 'keyword';
    else if (line.startsWith('+')) type = 'added';
    else if (line.startsWith('-')) type = 'removed';
    else if (line.startsWith('!')) type = 'literal';
    return line ? [{ type, text: line }] : [];
  });
}

async function copyText(text) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall back to execCommand
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
    document.body.appendChild(area);
    area.select();
    const ok = typeof document.execCommand === 'function' && document.execCommand('copy');
    area.remove();
    return !!ok;
  } catch {
    return false;
  }
}

export async function renderCodeViewer({ bytes, format, container }) {
  const ext = String(format?.ext || '').toLowerCase();
  const [langLabel, mode] = LANG_BY_EXT[ext] || [ext.toUpperCase() || '代码', 'clike'];
  const normalized = decodeText(bytes).replace(/\r\n?/g, '\n');
  let text = normalized;
  let truncated = false;
  if (text.length > MAX_PREVIEW_CHARS) {
    text = text.slice(0, MAX_PREVIEW_CHARS);
    truncated = true;
  }
  let rawLines = text.split('\n');
  if (rawLines.length > MAX_LINES) {
    rawLines = rawLines.slice(0, MAX_LINES);
    text = rawLines.join('\n');
    truncated = true;
  }

  const root = h('div', { class: 'ap-viewer ap-code-viewer' });
  if (!normalized.trim()) {
    root.appendChild(h('div', { class: 'ap-empty', style: { margin: 'auto' } },
      h('div', { class: 'ap-empty-title' }, '文件内容为空'),
      h('div', null, '当前源码文件中没有可显示的文本内容。')
    ));
    container.appendChild(root);
    return { destroy() {} };
  }

  if (truncated) {
    root.appendChild(h('div', { class: 'ap-viewer-notice' },
      `源码内容较长，仅预览前 ${formatCount(text.length)} 个字符 / ${formatCount(rawLines.length)} 行，完整内容请下载查看。`
    ));
  }

  const lineCount = rawLines.length;
  const langBadge = h('span', { class: 'ap-code-lang' },
    h('span', { class: 'ap-code-lang-dot', 'aria-hidden': 'true' }),
    langLabel
  );
  const stats = h('span', { class: 'ap-code-stats' }, `${formatCount(lineCount)} 行 · ${formatBytes(bytes.length)}`);

  const wrapBtn = h('button', {
    type: 'button',
    class: 'ap-code-tool',
    'aria-pressed': 'false',
    title: '切换自动换行',
    onclick: () => {
      wrap = !wrap;
      root.classList.toggle('ap-code-wrap', wrap);
      wrapBtn.setAttribute('aria-pressed', wrap ? 'true' : 'false');
    }
  });
  wrapBtn.append(icon('wrap', 14), h('span', null, '自动换行'));

  const copyLabel = h('span', null, '复制代码');
  let copiedTimer = null;
  const copyBtn = h('button', {
    type: 'button',
    class: 'ap-code-tool',
    title: '复制全部代码到剪贴板',
    onclick: async () => {
      const ok = await copyText(normalized);
      if (destroyed) return;
      clear(copyBtn);
      copyBtn.append(icon(ok ? 'check' : 'alert', 14), h('span', null, ok ? '已复制' : '复制失败'));
      copyBtn.classList.toggle('is-ok', ok);
      if (copiedTimer) clearTimeout(copiedTimer);
      copiedTimer = setTimeout(() => {
        copiedTimer = null;
        if (destroyed) return;
        clear(copyBtn);
        copyBtn.append(icon('copy', 14), copyLabel);
        copyBtn.classList.remove('is-ok');
      }, 1800);
    }
  });
  copyBtn.append(icon('copy', 14), copyLabel);

  const toolbar = h('div', { class: 'ap-toolbar ap-code-toolbar' },
    h('div', { class: 'ap-tb-group' }, langBadge, stats),
    h('div', { class: 'ap-tb-group ap-code-actions' }, wrapBtn, copyBtn)
  );
  root.appendChild(toolbar);

  let lines;
  if (mode === 'diff') {
    lines = diffToLines(text);
  } else if (text.length > MAX_HIGHLIGHT_CHARS) {
    lines = text.split('\n').map((line) => (line ? [{ type: 'plain', text: line }] : []));
  } else {
    lines = tokensToLines(tokenize(text, getRules(mode)));
  }

  const linesEl = h('div', { class: 'ap-code-lines', role: 'presentation' });
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < lines.length; i += 1) {
    const segments = lines[i];
    const line = h('div', { class: 'ap-code-line' });
    const number = h('span', { class: 'ap-code-no', 'aria-hidden': 'true' }, String(i + 1));
    const code = h('span', { class: 'ap-code-text' });
    if (!segments.length) code.appendChild(document.createTextNode(' '));
    else {
      for (const seg of segments) {
        if (seg.type === 'plain') code.appendChild(document.createTextNode(seg.text));
        else code.appendChild(h('span', { class: `ap-tok ap-tok-${seg.type}` }, seg.text));
      }
    }
    line.append(number, code);
    fragment.appendChild(line);
  }
  linesEl.appendChild(fragment);
  const scroll = h('div', { class: 'ap-code-scroll', tabindex: '0', 'aria-label': `${langLabel} 源码` }, linesEl);
  root.appendChild(scroll);
  container.appendChild(root);

  let wrap = false;
  let destroyed = false;
  return {
    destroy() {
      destroyed = true;
      if (copiedTimer) clearTimeout(copiedTimer);
    }
  };
}
