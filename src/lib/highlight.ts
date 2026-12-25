/**
 * Tiny, dependency-free syntax tokenizer used by both the lesson <CodeBlock>
 * primitive and explanation markdown. Output token classes map to color tokens
 * (--c-code-*), so highlighting follows the active theme automatically.
 */
export type TokType = 'kw' | 'str' | 'num' | 'com' | 'bi' | 'plain';
export interface Tok {
  t: TokType;
  v: string;
}

const PY_KW = new Set(
  'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case type'.split(
    ' ',
  ),
);
const PY_BI = new Set(
  'print len range list dict set tuple int float str bool object type id iter next isinstance super sum map filter zip enumerate open sorted reversed min max abs any all repr hash getattr setattr hasattr callable property staticmethod classmethod functools sys gc threading time os'.split(
    ' ',
  ),
);
const SQL_KW = new Set(
  'select from where group by order having limit offset join left right inner outer full cross on as and or not in is null insert into values update set delete create table index unique primary key foreign references drop alter add distinct union all exists case when then else end with over partition rows between asc desc begin commit rollback explain analyze'.split(
    ' ',
  ),
);
const JS_KW = new Set(
  'const let var function return if else for while do break continue new class extends import export from default async await yield try catch finally throw typeof instanceof in of this null undefined true false switch case'.split(
    ' ',
  ),
);

export type Lang = 'python' | 'sql' | 'js' | 'ts' | 'bash' | 'text';

function langOf(lang: string | undefined): Lang {
  const l = (lang ?? '').toLowerCase();
  if (l === 'py' || l === 'python' || l === 'pycon') return 'python';
  if (l === 'sql' || l === 'postgres' || l === 'postgresql') return 'sql';
  if (l === 'js' || l === 'javascript' || l === 'jsx') return 'js';
  if (l === 'ts' || l === 'typescript' || l === 'tsx') return 'ts';
  if (l === 'sh' || l === 'bash' || l === 'shell' || l === 'console') return 'bash';
  return 'text';
}

const TOKEN_RE =
  /("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(#.*$|--.*$|\/\/.*$)|(\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?j?\b|\b0x[0-9a-f]+\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|(.)/gim;

export function tokenizeLine(line: string, lang?: string): Tok[] {
  const L = langOf(lang);
  if (L === 'text') return [{ t: 'plain', v: line }];
  const out: Tok[] = [];
  TOKEN_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TOKEN_RE.exec(line))) {
    const [all, str, com, num, word] = m;
    if (str) out.push({ t: 'str', v: all });
    else if (com) {
      const marker = com.slice(0, 2);
      const ok =
        (L === 'python' || L === 'bash') ? com.startsWith('#') : L === 'sql' ? marker === '--' : marker === '//';
      if (ok) out.push({ t: 'com', v: all });
      else {
        // Not a comment in this language: emit first char and continue after it.
        out.push({ t: 'plain', v: all[0] ?? '' });
        TOKEN_RE.lastIndex = m.index + 1;
      }
    } else if (num) out.push({ t: 'num', v: all });
    else if (word) {
      const w = word;
      let t: TokType = 'plain';
      if (L === 'python') t = PY_KW.has(w) ? 'kw' : PY_BI.has(w) ? 'bi' : 'plain';
      else if (L === 'sql') t = SQL_KW.has(w.toLowerCase()) ? 'kw' : 'plain';
      else if (L === 'js' || L === 'ts') t = JS_KW.has(w) ? 'kw' : 'plain';
      out.push({ t, v: w });
    } else out.push({ t: 'plain', v: all });
  }
  // Merge adjacent plain tokens to keep DOM small.
  const merged: Tok[] = [];
  for (const tok of out) {
    const last = merged[merged.length - 1];
    if (last && last.t === tok.t && tok.t === 'plain') last.v += tok.v;
    else merged.push({ ...tok });
  }
  return merged;
}

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c] ?? c);

/** Highlight a full code block to HTML (used at build time for markdown). */
export function highlightToHtml(code: string, lang?: string): string {
  return code
    .split('\n')
    .map((line) =>
      tokenizeLine(line, lang)
        .map((tok) => (tok.t === 'plain' ? escapeHtml(tok.v) : `<span class="tok-${tok.t}">${escapeHtml(tok.v)}</span>`))
        .join(''),
    )
    .join('\n');
}
