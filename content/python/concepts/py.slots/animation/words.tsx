'use client';
/**
 * Lesson-local helper: a vertical stack of 8-byte memory words (low address on
 * top), composed only from the `Box` primitive. Used by several chapters of
 * py.slots to draw CPython object layouts consistently.
 */
import { Box, type Tone } from '@/lesson';

export interface Word {
  /** Stable key so words move instead of popping when the layout changes. */
  id: string;
  label: string;
  sub?: string;
  /** Row index (0 = top / lowest address). Lets two stacks align by address. */
  row: number;
  tone?: Tone;
  dashed?: boolean;
  glow?: boolean;
  show?: boolean;
  fill?: 'surface' | 'soft' | 'none';
}

export const WORD_H = 50;
export const WORD_GAP = 8;
/** y-center of a row in a stack whose first row is centered at `top`. */
export const rowY = (top: number, row: number) => top + row * (WORD_H + WORD_GAP);

export function Words({ x, top, w = 280, words, delay = 0 }: { x: number; top: number; w?: number; words: readonly Word[]; delay?: number }) {
  return (
    <>
      {words.map((wd, i) => (
        <Box
          key={wd.id}
          x={x}
          y={rowY(top, wd.row)}
          w={w}
          h={WORD_H}
          label={wd.label}
          sub={wd.sub}
          mono
          labelSize="sm"
          tone={wd.tone ?? 'muted'}
          fill={wd.fill ?? (wd.tone && wd.tone !== 'muted' ? 'soft' : 'surface')}
          dashed={wd.dashed}
          glow={wd.glow}
          show={wd.show ?? true}
          delay={delay + i * 0.04}
          radius={6}
        />
      ))}
    </>
  );
}
