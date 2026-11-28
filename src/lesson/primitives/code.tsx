'use client';
import { motion } from 'motion/react';
import { tokenizeLine, type TokType } from '@/lib/highlight';
import { Place, STROKE, SURFACE, fontSize, ink, useT, wash, type TextSize, type Tone } from './base';

const tokFill: Record<TokType, string> = {
  kw: 'var(--c-code-keyword)',
  str: 'var(--c-code-string)',
  num: 'var(--c-code-number)',
  com: 'var(--c-code-comment)',
  bi: 'var(--c-code-builtin)',
  plain: 'var(--c-code-plain)',
};

export interface CodeBlockProps {
  code: string;
  lang?: string;
  /** Top-left corner. */
  x: number;
  y: number;
  w: number;
  lineH?: number;
  size?: TextSize;
  /** 1-based line numbers to highlight. */
  highlight?: readonly number[];
  highlightTone?: Tone;
  /** Dim lines that are not highlighted. */
  focus?: boolean;
  /** 1-based line the execution cursor (▶) sits on. */
  cursor?: number;
  title?: string;
  lineNumbers?: boolean;
  /** Reveal only the first N lines (typing-in effect across steps). */
  reveal?: number;
  show?: boolean;
  delay?: number;
}

/** Syntax-highlighted code with line highlights, focus dimming and an execution cursor. */
export function CodeBlock({ code, lang = 'python', x, y, w, lineH = 42, size = 'sm', highlight = [], highlightTone = 'accent', focus = false, cursor, title, lineNumbers = true, reveal, show = true, delay = 0 }: CodeBlockProps) {
  const lines = code.replace(/\n$/, '').split('\n');
  const head = title ? 44 : 0;
  const H = head + lines.length * lineH + 24;
  const gutter = lineNumbers ? 52 : 18;
  const t = useT({ delay, duration: 'md' });
  return (
    <Place x={x} y={y} show={show} delay={delay}>
      <rect width={w} height={H} rx={14} style={{ fill: SURFACE, stroke: 'var(--c-line-strong)', strokeWidth: STROKE.hair }} />
      {title && (
        <>
          <text x={20} y={26} className="mono" style={{ fill: ink('faint'), fontSize: fontSize('xs') }}>
            {title}
          </text>
          <line x1={0} y1={head} x2={w} y2={head} style={{ stroke: 'var(--c-line)', strokeWidth: 1 }} />
        </>
      )}
      {lines.map((ln, i) => {
        const n = i + 1;
        const ly = head + 12 + i * lineH + lineH / 2;
        const on = highlight.includes(n);
        const visible = reveal === undefined || n <= reveal;
        return (
          <motion.g key={i} initial={false} animate={{ opacity: !visible ? 0 : focus && highlight.length && !on ? 0.32 : 1 }} transition={t}>
            <motion.rect initial={false} animate={{ opacity: on ? 1 : 0 }} transition={t} x={4} y={ly - lineH / 2 + 2} width={w - 8} height={lineH - 4} rx={6} style={{ fill: wash(highlightTone) }} />
            {on && <rect x={4} y={ly - lineH / 2 + 2} width={4} height={lineH - 4} rx={2} style={{ fill: ink(highlightTone) }} />}
            {lineNumbers && (
              <text x={36} y={ly} textAnchor="end" className="mono" style={{ fill: ink('faint'), fontSize: fontSize('xs') }}>
                {n}
              </text>
            )}
            <text x={gutter} y={ly} className="mono" style={{ fontSize: fontSize(size), whiteSpace: 'pre' }} xmlSpace="preserve">
              {tokenizeLine(ln, lang).map((tok, j) => (
                <tspan key={j} style={{ fill: tokFill[tok.t], fontStyle: tok.t === 'com' ? 'italic' : undefined }}>
                  {tok.v}
                </tspan>
              ))}
            </text>
          </motion.g>
        );
      })}
      {cursor !== undefined && (
        <motion.path initial={false} animate={{ y: head + 12 + (cursor - 1) * lineH + lineH / 2 }} transition={t} d="M -22 -9 L -8 0 L -22 9 Z" style={{ fill: ink('accent') }} />
      )}
    </Place>
  );
}

/** Height a CodeBlock will occupy (for layout). */
export const codeHeight = (code: string, lineH = 42, title = false) => (title ? 44 : 0) + code.replace(/\n$/, '').split('\n').length * lineH + 24;
/** y-center of line n (1-based) inside a CodeBlock placed at y. */
export const codeLineY = (y: number, n: number, lineH = 42, title = false) => y + (title ? 44 : 0) + 12 + (n - 1) * lineH + lineH / 2;
