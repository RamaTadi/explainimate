'use client';
import { AnimatePresence, motion } from 'motion/react';
import { Fragment } from 'react';
import { Arrow } from './shapes';
import { CANVAS, Place, STROKE, SURFACE, fontSize, ink, useT, wash, type Tone } from './base';

/* ─────────────────────────── Cells (arrays) ─────────────────────────── */

export interface CellsProps {
  values: readonly (string | number | null)[];
  /** Left edge of the first cell. */
  x: number;
  /** Vertical center. */
  y: number;
  cell?: number;
  gap?: number;
  /** Stable keys per value so moves (swaps, inserts) animate. Defaults to index. */
  keys?: readonly (string | number)[];
  highlight?: Readonly<Record<number, Tone>>;
  dim?: readonly number[];
  indices?: boolean;
  label?: string;
  mono?: boolean;
  show?: boolean;
  delay?: number;
  /** Stagger entrance per cell (seconds). */
  stagger?: number;
}

/** Center x of cell i — use to aim Pointers and Arrows at cells. */
export const cellX = (x: number, i: number, cell = 72, gap = 6) => x + i * (cell + gap) + cell / 2;

/** Array / list of cells with indices, highlights and keyed movement. */
export function Cells({
  values,
  x,
  y,
  cell = 72,
  gap = 6,
  keys,
  highlight = {},
  dim = [],
  indices = true,
  label,
  mono = true,
  show = true,
  delay = 0,
  stagger = 0.04,
}: CellsProps) {
  const t = useT({ delay });
  return (
    <Place show={show} delay={delay}>
      {label && (
        <text x={x} y={y - cell / 2 - 22} className="mono" style={{ fill: ink('muted'), fontSize: fontSize('sm') }}>
          {label}
        </text>
      )}
      <AnimatePresence initial={true}>
        {values.map((v, i) => {
          const k = keys?.[i] ?? i;
          const tone = highlight[i];
          const cx = cellX(x, i, cell, gap);
          return (
            <motion.g
              key={k}
              initial={{ opacity: 0, x: cx, y: y + 16 }}
              animate={{ opacity: dim.includes(i) ? 0.3 : 1, x: cx, y }}
              exit={{ opacity: 0, y: y - 16 }}
              transition={{ ...t, delay: (Number(t.delay) || 0) + i * stagger }}
            >
              <rect
                x={-cell / 2}
                y={-cell / 2}
                width={cell}
                height={cell}
                rx={8}
                style={{
                  fill: tone ? wash(tone) : SURFACE,
                  stroke: ink(tone ?? 'muted'),
                  strokeWidth: tone ? STROKE.bold : STROKE.base,
                }}
              />
              <text
                textAnchor="middle"
                className={mono ? 'mono' : undefined}
                style={{ fill: ink(v === null ? 'faint' : 'ink'), fontSize: fontSize(cell < 60 ? 'sm' : 'md'), fontWeight: 560 }}
              >
                {v === null ? '·' : String(v)}
              </text>
              {indices && (
                <text y={cell / 2 + 22} textAnchor="middle" className="mono" style={{ fill: ink('faint'), fontSize: fontSize('xs') }}>
                  {i}
                </text>
              )}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </Place>
  );
}

/* ─────────────────────────── Linked list ─────────────────────────── */

export interface ListNode {
  id: string;
  value: string | number;
  tone?: Tone;
}

export function LinkedList({
  nodes,
  x,
  y,
  w = 96,
  h = 64,
  gap = 70,
  nullEnd = true,
  label,
  show = true,
  delay = 0,
}: {
  nodes: readonly ListNode[];
  x: number;
  y: number;
  w?: number;
  h?: number;
  gap?: number;
  nullEnd?: boolean;
  label?: string;
  show?: boolean;
  delay?: number;
}) {
  const t = useT({ delay });
  const step = w + gap;
  const nx = (i: number) => x + i * step + w / 2;
  return (
    <Place show={show} delay={delay}>
      {label && (
        <text x={x} y={y - h / 2 - 22} className="mono" style={{ fill: ink('muted'), fontSize: fontSize('sm') }}>
          {label}
        </text>
      )}
      <AnimatePresence>
        {nodes.map((n, i) => (
          <motion.g key={n.id} initial={{ opacity: 0, x: nx(i), y: y - 30 }} animate={{ opacity: 1, x: nx(i), y }} exit={{ opacity: 0, y: y + 30 }} transition={t}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} style={{ fill: n.tone ? wash(n.tone) : SURFACE, stroke: ink(n.tone ?? 'ink'), strokeWidth: STROKE.base }} />
            <line x1={w / 2 - 28} y1={-h / 2} x2={w / 2 - 28} y2={h / 2} style={{ stroke: ink('faint'), strokeWidth: STROKE.hair }} />
            <text x={-14} textAnchor="middle" className="mono" style={{ fill: ink(), fontSize: fontSize('md') }}>
              {String(n.value)}
            </text>
            <circle cx={w / 2 - 14} cy={0} r={4} style={{ fill: ink('muted') }} />
          </motion.g>
        ))}
      </AnimatePresence>
      {nodes.map((n, i) =>
        i < nodes.length - 1 ? (
          <Arrow key={`a-${n.id}`} from={[nx(i) + w / 2 - 14, y]} to={[nx(i + 1) - w / 2, y]} trim={[0, 4]} delay={delay} />
        ) : null,
      )}
      {nullEnd && nodes.length > 0 && (
        <>
          <Arrow from={[nx(nodes.length - 1) + w / 2 - 14, y]} to={[nx(nodes.length - 1) + w / 2 + gap - 10, y]} tone="faint" trim={[0, 4]} delay={delay} />
          <motion.text initial={false} animate={{ x: nx(nodes.length - 1) + w / 2 + gap + 22 }} transition={t} y={y} textAnchor="middle" className="mono" style={{ fill: ink('faint'), fontSize: fontSize('sm') }}>
            None
          </motion.text>
        </>
      )}
    </Place>
  );
}

/* ─────────────────────────── Queue ─────────────────────────── */

export interface QueueItem {
  id: string;
  label: string;
  tone?: Tone;
}

/** FIFO lane: items enter on the right (back) and leave on the left (front). */
export function Queue({
  items,
  x,
  y,
  slot = 84,
  capacity = 6,
  label,
  show = true,
  delay = 0,
}: {
  items: readonly QueueItem[];
  x: number;
  y: number;
  slot?: number;
  capacity?: number;
  label?: string;
  show?: boolean;
  delay?: number;
}) {
  const t = useT({ delay });
  const W = capacity * slot + 16;
  const H = slot + 16;
  return (
    <Place show={show} delay={delay}>
      <rect x={x} y={y - H / 2} width={W} height={H} rx={14} style={{ fill: 'transparent', stroke: ink('faint'), strokeWidth: STROKE.base, strokeDasharray: '6 6' }} />
      {label && (
        <text x={x} y={y - H / 2 - 20} className="mono" style={{ fill: ink('muted'), fontSize: fontSize('sm') }}>
          {label}
        </text>
      )}
      <text x={x + 8} y={y + H / 2 + 24} style={{ fill: ink('faint'), fontSize: fontSize('xs') }}>
        front
      </text>
      <text x={x + W - 8} y={y + H / 2 + 24} textAnchor="end" style={{ fill: ink('faint'), fontSize: fontSize('xs') }}>
        back
      </text>
      <AnimatePresence>
        {items.map((it, i) => {
          const cx = x + 8 + i * slot + slot / 2;
          return (
            <motion.g key={it.id} initial={{ opacity: 0, x: x + W + slot, y }} animate={{ opacity: 1, x: cx, y }} exit={{ opacity: 0, x: x - slot }} transition={t}>
              <rect x={-slot / 2 + 6} y={-slot / 2 + 6} width={slot - 12} height={slot - 12} rx={10} style={{ fill: it.tone ? wash(it.tone) : SURFACE, stroke: ink(it.tone ?? 'ink'), strokeWidth: STROKE.base }} />
              <text textAnchor="middle" className="mono" style={{ fill: ink(), fontSize: fontSize('sm') }}>
                {it.label}
              </text>
            </motion.g>
          );
        })}
      </AnimatePresence>
    </Place>
  );
}

/* ─────────────────────────── Memory: stack frames + heap ─────────────────────────── */

export interface MemVar {
  name: string;
  /** Object id in the heap this name refers to. */
  ref?: string;
  /** Inline value (for unboxed display); ignored if ref is set. */
  value?: string;
  tone?: Tone;
}
export interface MemFrame {
  id: string;
  name: string;
  vars: readonly MemVar[];
  tone?: Tone;
}
export interface MemObject {
  id: string;
  x: number;
  y: number;
  type: string;
  value: string;
  refcount?: number;
  tone?: Tone;
  w?: number;
  /** Object has been deallocated: shown struck through, then fades. */
  freed?: boolean;
  /** Extra reference arrows from this object to others (e.g. list → element). */
  refs?: readonly { to: string; label?: string; bend?: number }[];
}

export const MEM = { frameX: 60, frameW: 300, varH: 52, frameHeader: 46, frameGap: 22, objH: 86 };

/**
 * Names-and-objects memory diagram: stack frames (left) hold names, the heap
 * (positioned by the author) holds objects, arrows are references.
 */
export function Memory({
  frames,
  objects,
  top = 150,
  frameX = MEM.frameX,
  frameW = MEM.frameW,
  heapLabel = true,
  show = true,
  delay = 0,
}: {
  frames: readonly MemFrame[];
  objects: readonly MemObject[];
  top?: number;
  frameX?: number;
  frameW?: number;
  heapLabel?: boolean;
  show?: boolean;
  delay?: number;
}) {
  const t = useT({ delay });
  const objById = new Map(objects.map((o) => [o.id, o]));
  // Layout frames top-down.
  let cursor = top;
  const placed = frames.map((f) => {
    const h = MEM.frameHeader + f.vars.length * MEM.varH + 12;
    const p = { f, y: cursor, h };
    cursor += h + MEM.frameGap;
    return p;
  });
  const arrows: { key: string; from: [number, number]; to: [number, number]; tone: Tone; bend: number; label?: string }[] = [];
  for (const p of placed)
    p.f.vars.forEach((v, i) => {
      if (!v.ref) return;
      const o = objById.get(v.ref);
      if (!o || o.freed) return;
      const vy = p.y + MEM.frameHeader + i * MEM.varH + MEM.varH / 2;
      const ow = o.w ?? 200;
      arrows.push({ key: `${p.f.id}.${v.name}`, from: [frameX + frameW - 28, vy], to: [o.x - ow / 2, o.y], tone: v.tone ?? 'ink', bend: 0 });
    });
  for (const o of objects)
    for (const r of o.refs ?? []) {
      const target = objById.get(r.to);
      if (!target || o.freed) continue;
      const ow = o.w ?? 200;
      const tw = target.w ?? 200;
      const dx = target.x - o.x;
      const dy = target.y - o.y;
      const h = MEM.objH / 2;
      let from: [number, number];
      let to: [number, number];
      if (Math.abs(dx) < (ow + tw) / 2) {
        // mostly vertical: bottom → top (or top → bottom)
        from = [o.x, o.y + Math.sign(dy || 1) * h];
        to = [target.x, target.y - Math.sign(dy || 1) * h];
      } else {
        from = [o.x + Math.sign(dx) * (ow / 2), o.y];
        to = [target.x - Math.sign(dx) * (tw / 2), target.y];
      }
      arrows.push({ key: `${o.id}->${r.to}`, from, to, tone: 'muted', bend: r.bend ?? 0, label: r.label });
    }
  return (
    <Place show={show} delay={delay}>
      <text x={frameX} y={top - 26} style={{ fill: ink('faint'), fontSize: fontSize('xs'), letterSpacing: '0.14em' }}>
        NAMES (FRAMES)
      </text>
      {heapLabel && (
        <text x={frameX + frameW + 90} y={top - 26} style={{ fill: ink('faint'), fontSize: fontSize('xs'), letterSpacing: '0.14em' }}>
          OBJECTS (HEAP)
        </text>
      )}
      <AnimatePresence>
        {placed.map(({ f, y, h }) => (
          <motion.g key={f.id} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={t}>
            <motion.rect
              initial={false}
              animate={{ attrY: y, height: h }}
              transition={t}
              x={frameX}
              width={frameW}
              rx={12}
              style={{ fill: SURFACE, stroke: ink(f.tone ?? 'muted'), strokeWidth: STROKE.base }}
            />
            <motion.text initial={false} animate={{ y: y + 26 }} transition={t} x={frameX + 18} className="mono" style={{ fill: ink(f.tone ?? 'muted'), fontSize: fontSize('xs'), fontWeight: 600 }}>
              {f.name}
            </motion.text>
            <AnimatePresence>
              {f.vars.map((v, i) => {
                const vy = y + MEM.frameHeader + i * MEM.varH + MEM.varH / 2;
                return (
                  <motion.g key={v.name} initial={{ opacity: 0, y: vy }} animate={{ opacity: 1, y: vy }} exit={{ opacity: 0 }} transition={t}>
                    <text x={frameX + 20} className="mono" style={{ fill: ink(v.tone ?? 'ink'), fontSize: fontSize('sm'), fontWeight: 560 }}>
                      {v.name}
                    </text>
                    {v.ref ? (
                      <circle cx={frameX + frameW - 28} cy={0} r={6} style={{ fill: ink(v.tone ?? 'ink') }} />
                    ) : (
                      <text x={frameX + frameW - 20} textAnchor="end" className="mono" style={{ fill: ink('muted'), fontSize: fontSize('sm') }}>
                        {v.value ?? ''}
                      </text>
                    )}
                  </motion.g>
                );
              })}
            </AnimatePresence>
          </motion.g>
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {objects.map((o) => {
          const w = o.w ?? 200;
          const h = MEM.objH;
          return (
            <motion.g key={o.id} initial={{ opacity: 0, x: o.x, y: o.y, scale: 0.9 }} animate={{ opacity: o.freed ? 0.35 : 1, x: o.x, y: o.y, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={t}>
              <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} style={{ fill: o.tone ? wash(o.tone) : SURFACE, stroke: ink(o.freed ? 'faint' : (o.tone ?? 'ink')), strokeWidth: o.tone ? STROKE.bold : STROKE.base, strokeDasharray: o.freed ? '6 6' : undefined }} />
              <text x={-w / 2 + 14} y={-h / 2 + 20} className="mono" style={{ fill: ink('faint'), fontSize: fontSize('xs') }}>
                {o.type}
              </text>
              {o.refcount !== undefined && (
                <g transform={`translate(${w / 2 - 22}, ${-h / 2 + 20})`}>
                  <rect x={-20} y={-13} width={40} height={26} rx={13} style={{ fill: CANVAS, stroke: ink(o.refcount === 0 ? 'danger' : 'muted'), strokeWidth: STROKE.hair }} />
                  <text textAnchor="middle" className="mono" style={{ fill: ink(o.refcount === 0 ? 'danger' : 'ink'), fontSize: fontSize('xs'), fontWeight: 600 }}>
                    {o.refcount}
                  </text>
                </g>
              )}
              <text y={14} textAnchor="middle" className="mono" style={{ fill: ink(o.freed ? 'faint' : 'ink'), fontSize: fontSize('md'), fontWeight: 560 }}>
                {o.value}
              </text>
              {o.freed && <line x1={-w / 2 + 12} y1={14} x2={w / 2 - 12} y2={14} style={{ stroke: ink('danger'), strokeWidth: STROKE.base }} />}
            </motion.g>
          );
        })}
      </AnimatePresence>
      {arrows.map((a) => (
        <Arrow key={a.key} from={a.from} to={a.to} tone={a.tone} bend={a.bend} label={a.label} trim={[0, 6]} delay={delay} />
      ))}
    </Place>
  );
}

/** y-center of variable `i` in frame `frameIndex`, for aiming callouts (assumes earlier frames' var counts). */
export function memVarY(top: number, varCounts: readonly number[], frameIndex: number, i: number) {
  let y = top;
  for (let f = 0; f < frameIndex; f++) y += MEM.frameHeader + (varCounts[f] ?? 0) * MEM.varH + 12 + MEM.frameGap;
  return y + MEM.frameHeader + i * MEM.varH + MEM.varH / 2;
}

/* ─────────────────────────── Table / rows ─────────────────────────── */

export interface TableProps {
  columns: readonly string[];
  rows: readonly (readonly (string | number | null)[])[];
  x: number;
  y: number;
  colW?: number | readonly number[];
  rowH?: number;
  rowKeys?: readonly (string | number)[];
  highlightRows?: Readonly<Record<number, Tone>>;
  highlightCols?: Readonly<Record<number, Tone>>;
  dimRows?: readonly number[];
  label?: string;
  show?: boolean;
  delay?: number;
  stagger?: number;
}

/** Relational table with row/column highlights and keyed row movement. */
export function Table({ columns, rows, x, y, colW = 160, rowH = 50, rowKeys, highlightRows = {}, highlightCols = {}, dimRows = [], label, show = true, delay = 0, stagger = 0.05 }: TableProps) {
  const t = useT({ delay });
  const widths = columns.map((_, i) => (typeof colW === 'number' ? colW : (colW[i] ?? 160)));
  const W = widths.reduce((a, b) => a + b, 0);
  const colX = (i: number) => widths.slice(0, i).reduce((a, b) => a + b, 0);
  return (
    <Place show={show} delay={delay}>
      {label && (
        <text x={x} y={y - 22} className="mono" style={{ fill: ink('muted'), fontSize: fontSize('sm') }}>
          {label}
        </text>
      )}
      <rect x={x} y={y} width={W} height={rowH} rx={8} style={{ fill: 'var(--c-surface-2)', stroke: ink('muted'), strokeWidth: STROKE.hair }} />
      {columns.map((c, i) => (
        <Fragment key={c}>
          {highlightCols[i] && (
            <rect x={x + colX(i)} y={y} width={widths[i]} height={rowH * (rows.length + 1)} style={{ fill: wash(highlightCols[i]), stroke: 'none' }} />
          )}
          <text x={x + colX(i) + 14} y={y + rowH / 2} className="mono" style={{ fill: ink(highlightCols[i] ?? 'muted'), fontSize: fontSize('xs'), fontWeight: 650 }}>
            {c}
          </text>
        </Fragment>
      ))}
      <AnimatePresence>
        {rows.map((r, ri) => {
          const k = rowKeys?.[ri] ?? ri;
          const tone = highlightRows[ri];
          const ry = y + rowH * (ri + 1);
          return (
            <motion.g key={k} initial={{ opacity: 0, y: ry + 10 }} animate={{ opacity: dimRows.includes(ri) ? 0.3 : 1, y: ry }} exit={{ opacity: 0, x: 30 }} transition={{ ...t, delay: (Number(t.delay) || 0) + ri * stagger }}>
              <rect x={x} y={0} width={W} height={rowH} style={{ fill: tone ? wash(tone) : 'transparent', stroke: 'none' }} />
              <line x1={x} y1={rowH} x2={x + W} y2={rowH} style={{ stroke: 'var(--c-line)', strokeWidth: 1 }} />
              {tone && <rect x={x} y={4} width={4} height={rowH - 8} rx={2} style={{ fill: ink(tone) }} />}
              {r.map((v, ci) => (
                <text key={ci} x={x + colX(ci) + 14} y={rowH / 2} className="mono" style={{ fill: ink(v === null ? 'faint' : 'ink'), fontSize: fontSize('sm') }}>
                  {v === null ? 'NULL' : String(v)}
                </text>
              ))}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </Place>
  );
}

/* ─────────────────────────── Matrix / Tensor ─────────────────────────── */

export interface MatrixProps {
  data: readonly (readonly (number | string)[])[];
  x: number;
  y: number;
  cell?: number;
  highlight?: readonly { r: number; c: number; tone?: Tone }[];
  rowHighlight?: Readonly<Record<number, Tone>>;
  colHighlight?: Readonly<Record<number, Tone>>;
  format?: (v: number | string) => string;
  label?: string;
  /** Stacked depth (tensor): draws N ghost layers behind. */
  depth?: number;
  brackets?: boolean;
  show?: boolean;
  delay?: number;
}

/** Numeric matrix with bracket notation; `depth` turns it into a tensor stack. */
export function Matrix({ data, x, y, cell = 64, highlight = [], rowHighlight = {}, colHighlight = {}, format = (v) => (typeof v === 'number' ? (Number.isInteger(v) ? String(v) : v.toFixed(2)) : v), label, depth = 1, brackets = true, show = true, delay = 0 }: MatrixProps) {
  const rows = data.length;
  const cols = data[0]?.length ?? 0;
  const W = cols * cell;
  const H = rows * cell;
  const hl = new Map(highlight.map((h) => [`${h.r},${h.c}`, h.tone ?? 'accent']));
  return (
    <Place show={show} delay={delay}>
      {Array.from({ length: Math.max(0, depth - 1) }, (_, i) => depth - 1 - i).map((d) => (
        <rect key={d} x={x + d * 14} y={y - d * 14} width={W} height={H} rx={6} style={{ fill: SURFACE, stroke: ink('faint'), strokeWidth: STROKE.hair, opacity: 0.8 }} />
      ))}
      <rect x={x} y={y} width={W} height={H} rx={6} style={{ fill: SURFACE, stroke: 'none' }} />
      {label && (
        <text x={x + W / 2} y={y - 24 - (depth - 1) * 14} textAnchor="middle" className="mono" style={{ fill: ink('muted'), fontSize: fontSize('sm') }}>
          {label}
        </text>
      )}
      {data.map((row, r) =>
        row.map((v, c) => {
          const tone = hl.get(`${r},${c}`) ?? rowHighlight[r] ?? colHighlight[c];
          return (
            <g key={`${r},${c}`} transform={`translate(${x + c * cell + cell / 2}, ${y + r * cell + cell / 2})`}>
              {tone && <rect x={-cell / 2 + 3} y={-cell / 2 + 3} width={cell - 6} height={cell - 6} rx={6} style={{ fill: wash(tone), stroke: ink(tone), strokeWidth: STROKE.hair }} />}
              <text textAnchor="middle" className="mono" style={{ fill: ink(tone ?? 'ink'), fontSize: fontSize(cell < 56 ? 'xs' : 'sm') }}>
                {format(v)}
              </text>
            </g>
          );
        }),
      )}
      {brackets && (
        <>
          <path d={`M ${x + 10} ${y} H ${x} V ${y + H} H ${x + 10}`} style={{ fill: 'none', stroke: ink('muted'), strokeWidth: STROKE.base }} />
          <path d={`M ${x + W - 10} ${y} H ${x + W} V ${y + H} H ${x + W - 10}`} style={{ fill: 'none', stroke: ink('muted'), strokeWidth: STROKE.base }} />
        </>
      )}
    </Place>
  );
}
