'use client';
import { AnimatePresence, motion } from 'motion/react';
import { Arrow } from './shapes';
import { Place, STROKE, SURFACE, fontSize, ink, useT, wash, type Tone } from './base';

/* ─────────────────────────── Tree / B-tree ─────────────────────────── */

export interface TreeNode {
  id: string;
  /** Single label (binary trees, ASTs). */
  label?: string;
  /** Multiple keys (B-tree / B+tree nodes). */
  keys?: readonly (string | number)[];
  tone?: Tone;
  children?: readonly TreeNode[];
}

interface Laid {
  node: TreeNode;
  x: number;
  y: number;
  w: number;
  parent?: string;
}

/** Tidy layout: leaves placed left→right, parents centered over children. */
export function layoutTree(root: TreeNode, opts: { x: number; y: number; levelGap: number; nodeGap: number; keyW: number; nodeR: number }): Laid[] {
  const out: Laid[] = [];
  const widthOf = (n: TreeNode) => (n.keys ? Math.max(1, n.keys.length) * opts.keyW : opts.nodeR * 2);
  let cursor = 0;
  const visit = (n: TreeNode, depth: number, parent?: string): number => {
    const kids = n.children ?? [];
    const w = widthOf(n);
    let cx: number;
    if (kids.length === 0) {
      cx = cursor + w / 2;
      cursor += w + opts.nodeGap;
    } else {
      const xs = kids.map((k) => visit(k, depth + 1, n.id));
      cx = ((xs[0] ?? 0) + (xs[xs.length - 1] ?? 0)) / 2;
    }
    out.push({ node: n, x: cx, y: opts.y + depth * opts.levelGap, w, parent });
    return cx;
  };
  visit(root, 0);
  const total = cursor - opts.nodeGap;
  for (const l of out) l.x += opts.x - total / 2;
  return out;
}

export interface TreeProps {
  root: TreeNode;
  /** Horizontal center of the whole tree. */
  x: number;
  /** y of the root. */
  y: number;
  levelGap?: number;
  nodeGap?: number;
  keyW?: number;
  nodeR?: number;
  highlight?: readonly string[];
  highlightEdges?: readonly (readonly [string, string])[];
  tone?: Tone;
  show?: boolean;
  delay?: number;
}

/** Tree with auto layout. Nodes keyed by id so splits/rotations animate. */
export function Tree({ root, x, y, levelGap = 120, nodeGap = 30, keyW = 56, nodeR = 32, highlight = [], highlightEdges = [], tone = 'ink', show = true, delay = 0 }: TreeProps) {
  const t = useT({ delay });
  const laid = layoutTree(root, { x, y, levelGap, nodeGap, keyW, nodeR });
  const pos = new Map(laid.map((l) => [l.node.id, l]));
  const hEdge = new Set(highlightEdges.map(([a, b]) => `${a}>${b}`));
  return (
    <Place show={show} delay={delay}>
      {laid.map((l) => {
        if (!l.parent) return null;
        const p = pos.get(l.parent);
        if (!p) return null;
        const isB = !!l.node.keys;
        const h = isB ? 54 : nodeR * 2;
        const on = hEdge.has(`${l.parent}>${l.node.id}`);
        return (
          <Arrow key={`e-${l.node.id}`} from={[p.x, p.y + h / 2]} to={[l.x, l.y - h / 2]} head="none" tone={on ? 'accent' : 'faint'} width={on ? 'bold' : 'base'} trim={0} draw={false} />
        );
      })}
      <AnimatePresence>
        {laid.map((l) => {
          const n = l.node;
          const on = highlight.includes(n.id);
          const nodeTone: Tone = n.tone ?? (on ? 'accent' : tone);
          return (
            <motion.g key={n.id} initial={{ opacity: 0, x: l.x, y: l.y - 20 }} animate={{ opacity: 1, x: l.x, y: l.y }} exit={{ opacity: 0, scale: 0.8 }} transition={t}>
              {n.keys ? (
                <>
                  <rect x={-l.w / 2} y={-27} width={l.w} height={54} rx={8} style={{ fill: on || n.tone ? wash(nodeTone) : SURFACE, stroke: ink(nodeTone), strokeWidth: on ? STROKE.bold : STROKE.base }} />
                  {n.keys.map((k, i) => (
                    <g key={i}>
                      {i > 0 && <line x1={-l.w / 2 + i * keyW} y1={-27} x2={-l.w / 2 + i * keyW} y2={27} style={{ stroke: ink('faint'), strokeWidth: STROKE.hair }} />}
                      <text x={-l.w / 2 + i * keyW + keyW / 2} textAnchor="middle" className="mono" style={{ fill: ink(), fontSize: fontSize('sm') }}>
                        {String(k)}
                      </text>
                    </g>
                  ))}
                </>
              ) : (
                <>
                  <circle r={nodeR} style={{ fill: on || n.tone ? wash(nodeTone) : SURFACE, stroke: ink(nodeTone), strokeWidth: on ? STROKE.bold : STROKE.base }} />
                  <text textAnchor="middle" className="mono" style={{ fill: ink(), fontSize: fontSize('sm'), fontWeight: 560 }}>
                    {n.label ?? ''}
                  </text>
                </>
              )}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </Place>
  );
}

/* ─────────────────────────── Graph ─────────────────────────── */

export interface GraphNode {
  id: string;
  x: number;
  y: number;
  label?: string;
  tone?: Tone;
  r?: number;
}
export interface GraphEdge {
  from: string;
  to: string;
  label?: string;
  directed?: boolean;
  tone?: Tone;
  bend?: number;
  dashed?: boolean;
}

export function Graph({ nodes, edges, r = 34, show = true, delay = 0, directed = false }: { nodes: readonly GraphNode[]; edges: readonly GraphEdge[]; r?: number; show?: boolean; delay?: number; directed?: boolean }) {
  const t = useT({ delay });
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return (
    <Place show={show} delay={delay}>
      {edges.map((e) => {
        const a = byId.get(e.from);
        const b = byId.get(e.to);
        if (!a || !b) return null;
        return (
          <Arrow key={`${e.from}-${e.to}`} from={[a.x, a.y]} to={[b.x, b.y]} trim={[(a.r ?? r) + 4, (b.r ?? r) + 6]} head={(e.directed ?? directed) ? 'end' : 'none'} tone={e.tone ?? 'muted'} label={e.label} bend={e.bend ?? 0} dashed={e.dashed} width={e.tone === 'accent' ? 'bold' : 'base'} draw={false} />
        );
      })}
      {nodes.map((n) => (
        <motion.g key={n.id} initial={false} animate={{ x: n.x, y: n.y }} transition={t}>
          <circle r={n.r ?? r} style={{ fill: n.tone ? wash(n.tone) : SURFACE, stroke: ink(n.tone ?? 'ink'), strokeWidth: n.tone === 'accent' ? STROKE.bold : STROKE.base }} />
          <text textAnchor="middle" className="mono" style={{ fill: ink(), fontSize: fontSize('sm'), fontWeight: 560 }}>
            {n.label ?? n.id}
          </text>
        </motion.g>
      ))}
    </Place>
  );
}

/* ─────────────────────────── Pipeline / DAG ─────────────────────────── */

export type StageStatus = 'idle' | 'running' | 'done' | 'failed' | 'skipped';
export interface PipelineStage {
  id: string;
  label: string;
  col: number;
  row?: number;
  status?: StageStatus;
  sub?: string;
}

const statusTone: Record<StageStatus, Tone> = { idle: 'muted', running: 'accent', done: 'success', failed: 'danger', skipped: 'faint' };

/** Left-to-right DAG of stages (ETL jobs, build steps, transformer blocks…). */
export function Pipeline({ stages, edges, x, y, colGap = 230, rowGap = 120, w = 180, h = 72, show = true, delay = 0 }: { stages: readonly PipelineStage[]; edges: readonly (readonly [string, string])[]; x: number; y: number; colGap?: number; rowGap?: number; w?: number; h?: number; show?: boolean; delay?: number }) {
  const t = useT({ delay });
  const pos = new Map(stages.map((s) => [s.id, { x: x + s.col * colGap + w / 2, y: y + (s.row ?? 0) * rowGap }]));
  return (
    <Place show={show} delay={delay}>
      {edges.map(([a, b]) => {
        const p = pos.get(a);
        const q = pos.get(b);
        if (!p || !q) return null;
        const done = stages.find((s) => s.id === a)?.status === 'done';
        return <Arrow key={`${a}-${b}`} from={[p.x + w / 2, p.y]} to={[q.x - w / 2, q.y]} trim={[2, 6]} tone={done ? 'success' : 'faint'} bend={p.y === q.y ? 0 : 0.12} draw={false} />;
      })}
      {stages.map((s) => {
        const p = pos.get(s.id)!;
        const tone = statusTone[s.status ?? 'idle'];
        return (
          <motion.g key={s.id} initial={false} animate={{ x: p.x, y: p.y }} transition={t}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} style={{ fill: s.status && s.status !== 'idle' ? wash(tone) : SURFACE, stroke: ink(tone), strokeWidth: s.status === 'running' ? STROKE.bold : STROKE.base, strokeDasharray: s.status === 'skipped' ? '6 6' : undefined }} />
            <circle cx={-w / 2 + 18} cy={-h / 2 + 18} r={5} style={{ fill: ink(tone) }} />
            <text y={s.sub ? -9 : 0} textAnchor="middle" style={{ fill: ink(), fontSize: fontSize('sm'), fontWeight: 560 }}>
              {s.label}
            </text>
            {s.sub && (
              <text y={18} textAnchor="middle" className="mono" style={{ fill: ink('muted'), fontSize: fontSize('xs') }}>
                {s.sub}
              </text>
            )}
          </motion.g>
        );
      })}
    </Place>
  );
}
