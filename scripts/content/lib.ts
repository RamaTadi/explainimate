import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

export const ROOT = join(import.meta.dirname, '..', '..');
export const CONTENT = join(ROOT, 'content');
export const rel = (p: string) => relative(ROOT, p);

export const listDirs = (p: string) => (existsSync(p) ? readdirSync(p).filter((n) => !n.startsWith('.') && statSync(join(p, n)).isDirectory()).sort() : []);
export const listFiles = (p: string, ext?: string) =>
  existsSync(p) ? readdirSync(p).filter((n) => !n.startsWith('.') && statSync(join(p, n)).isFile() && (!ext || n.endsWith(ext))).sort() : [];

export function readJson(p: string): unknown {
  return JSON.parse(readFileSync(p, 'utf8'));
}

/** Patterns that indicate a hardcoded color. Animations must use tokens (var(--c-*)) only. */
const COLOR_PATTERNS: { re: RegExp; why: string }[] = [
  { re: /#[0-9a-fA-F]{3,8}\b(?![-\w])/g, why: 'hex color literal' },
  { re: /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/g, why: 'color function literal' },
  {
    re: /\b(?:fill|stroke|color|background|backgroundColor|stopColor|floodColor)\s*[:=]\s*\{?\s*['"`](?!var\(|none|transparent|currentColor|inherit|url\(|surface['"`]|soft['"`]|solid['"`])[a-zA-Z]+['"`]/g,
    why: 'named color literal',
  },
];

export function findColorLiterals(source: string): { line: number; text: string; why: string }[] {
  const hits: { line: number; text: string; why: string }[] = [];
  const lines = source.split('\n');
  lines.forEach((ln, i) => {
    // ignore line comments that explain the rule itself
    if (/^\s*(\/\/|\*)/.test(ln)) return;
    for (const p of COLOR_PATTERNS) {
      p.re.lastIndex = 0;
      const m = p.re.exec(ln);
      if (m) hits.push({ line: i + 1, text: m[0], why: p.why });
    }
  });
  return hits;
}
