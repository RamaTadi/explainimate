'use client';
/**
 * Lesson-local composition (primitives only) for drawing C3 merge state:
 * a stack of labelled class lists plus the growing linearization.
 */
import { Cells, Label, type Tone } from '@/lesson';

export interface SeqRow {
  label: string;
  items: readonly string[];
  /** Tones by index in this row (candidate head, conflicting tail entry…). */
  tones?: Readonly<Record<number, Tone>>;
  /** Stable keys if a row can contain the same class twice. */
  keys?: readonly string[];
  dim?: readonly number[];
}

export interface SeqRowsProps {
  rows: readonly SeqRow[];
  /** Left edge of the row labels. */
  x: number;
  /** Center y of the first row. */
  y: number;
  gap?: number;
  cell?: number;
  labelW?: number;
  show?: boolean;
  labelTone?: Tone;
}

/** Vertically stacked class lists: `label  [A][B][C]`. Empty rows show `[ ]`. */
export function SeqRows({ rows, x, y, gap = 90, cell = 64, labelW = 140, show = true, labelTone = 'muted' }: SeqRowsProps) {
  return (
    <>
      {rows.map((r, i) => (
        <g key={i}>
          <Label x={x} y={y + i * gap} anchor="start" size="sm" mono tone={labelTone} show={show}>
            {r.label}
          </Label>
          <Cells x={x + labelW} y={y + i * gap} cell={cell} values={r.items} keys={r.keys ?? r.items} highlight={r.tones ?? {}} dim={r.dim ?? []} indices={false} show={show} />
          <Label x={x + labelW + 8} y={y + i * gap} anchor="start" size="sm" mono tone="faint" show={show && r.items.length === 0}>
            [ ] empty
          </Label>
        </g>
      ))}
    </>
  );
}
