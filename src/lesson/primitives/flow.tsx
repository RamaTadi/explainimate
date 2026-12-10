'use client';
/**
 * Flow vocabulary: actors in side-by-side lanes, items travelling between them,
 * and meters that fill to compare speed or load. Built for "each role keeps one
 * tone" scenes: give every actor a Tone and reuse it for its lane, its node, the
 * items it owns and its meter.
 */
import { AnimatePresence, motion } from 'motion/react';
import { useMemo } from 'react';
import { FS, Place, STROKE, fontSize, ink, textWidth, wash, type Point, type TextSize, type Tone } from './base';
import { useLessonClock } from '../clock';
import { ease } from '@/design/motion';

/* ─────────────────────────── Swimlane ─────────────────────────── */

export interface SwimlaneProps {
  /** Top-left corner (stage units). */
  x: number;
  y: number;
  w: number;
  h: number;
  title?: string;
  sub?: string;
  /** The actor's identity tone: tints the fill, border and title. */
  tone?: Tone;
  /** Brighter border + stronger wash: "this actor is doing the work now". */
  active?: boolean;
  /** Seconds at 1× before an `active`/`tone` change shows (cause first, then effect). */
  focusDelay?: number;
  /** Fade the whole lane back: it is context, not the subject of this step. */
  dim?: boolean;
  show?: boolean;
  delay?: number;
}

/**
 * A tinted column (or row) that belongs to one actor: a server, a shard, a
 * client. Lanes sit side by side so parallel work can be compared at once.
 * Tone changes (e.g. a replica promoted to primary) cross-fade.
 */
export function Swimlane({ x, y, w, h, title, sub, tone = 'ink', active, focusDelay = 0, dim, show = true, delay = 0 }: SwimlaneProps) {
  const { speed, reduced } = useLessonClock();
  const fd = reduced ? 0 : focusDelay / speed;
  const fdur = reduced ? 0 : 0.6 / speed;
  const fade = ['fill', 'stroke', 'fill-opacity', 'stroke-opacity'].map((p) => `${p} ${fdur}s ease ${fd}s`).join(', ');
  return (
    <Place show={show} delay={delay} from="up" opacity={dim ? 0.28 : 1}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={18}
        style={{ fill: wash(tone), fillOpacity: active ? 1 : 0.45, stroke: ink(tone), strokeOpacity: active ? 0.9 : 0.4, strokeWidth: active ? STROKE.base : STROKE.hair, transition: fade }}
      />
      {title && (
        <text x={x + 18} y={y + 34} style={{ fill: ink(tone), fontSize: fontSize('sm'), fontWeight: 650, transition: fade }}>
          {title}
        </text>
      )}
      {sub && (
        <text x={x + 18} y={y + 64} style={{ fill: ink('muted'), fontSize: fontSize('sm') }}>
          {sub}
        </text>
      )}
    </Place>
  );
}

/* ─────────────────────────── Travel ─────────────────────────── */

function segLens(path: readonly Point[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < path.length; i++) out.push(Math.hypot(path[i]![0] - path[i - 1]![0], path[i]![1] - path[i - 1]![1]));
  return out;
}

/** The part of `path` from its start to fraction `f` (0..1) of its length. */
export function cutPath(path: readonly Point[], f: number): Point[] {
  if (path.length < 2 || f >= 1) return [...path];
  const lens = segLens(path);
  let left = Math.max(0, f) * lens.reduce((a, b) => a + b, 0);
  const out: Point[] = [path[0]!];
  for (let i = 0; i < lens.length; i++) {
    const a = path[i]!;
    const b = path[i + 1]!;
    const l = lens[i]!;
    if (left <= l) {
      const k = l === 0 ? 0 : left / l;
      out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
      return out;
    }
    out.push(b);
    left -= l;
  }
  return out;
}

export interface TravelProps {
  /** Waypoints, start → end. Use corners to route around other actors. */
  path: readonly Point[];
  /** Stop part-way: fraction of the path length (0..1). "Still on the way". */
  until?: number;
  /** Seconds at 1× before leaving (use for cause → effect and staggering). */
  delay?: number;
  /** Seconds at 1× for the FULL path (a cut path takes proportionally less). */
  duration?: number;
  label?: string;
  /** Tone of the thing in flight (keep one tone per kind of item). */
  tone?: Tone;
  size?: TextSize;
  w?: number;
  h?: number;
  /** Fade out on arrival (the item is absorbed by the receiver). */
  absorb?: boolean;
  /** Soft halo in the item's tone. */
  glow?: boolean;
  show?: boolean;
}

/**
 * An item (row, packet, log entry, request) that travels along a polyline once
 * when it mounts, at constant speed, then rests at the end (or is absorbed).
 * Give it a new `key` to send it again. Collapses to the end state under
 * reduced motion.
 */
export function Travel({ path, until = 1, delay = 0, duration = 1.2, label, tone = 'warning', size = 'sm', w, h, absorb, glow, show = true }: TravelProps) {
  const { speed, reduced } = useLessonClock();
  const pts = useMemo(() => cutPath(path, until), [path, until]);
  const times = useMemo(() => {
    const lens = segLens(pts);
    const total = lens.reduce((a, b) => a + b, 0) || 1;
    let acc = 0;
    return [0, ...lens.map((l) => (acc += l) / total)];
  }, [pts]);
  const pw = w ?? Math.max(56, textWidth(label ?? '', size, true) + 30);
  const ph = h ?? FS[size] + 16;
  const end = pts[pts.length - 1]!;
  const d = reduced ? 0 : (duration * Math.max(0.05, Math.min(1, until))) / speed;
  const dl = reduced ? 0 : delay / speed;
  const move = reduced
    ? { duration: 0 }
    : { duration: d, delay: dl, times, ease: pts.length === 2 ? ease.inOut : ('linear' as const) };
  const fadeIn = { duration: reduced ? 0 : 0.18 / speed, delay: dl };
  return (
    <AnimatePresence>
      {show && (
        <motion.g
          initial={reduced ? { x: end[0], y: end[1], opacity: 1 } : { x: pts[0]![0], y: pts[0]![1], opacity: 0 }}
          animate={
            absorb && !reduced
              ? { x: pts.map((p) => p[0]), y: pts.map((p) => p[1]), opacity: [0, 1, 1, 0] }
              : { x: pts.map((p) => p[0]), y: pts.map((p) => p[1]), opacity: absorb ? 0 : 1 }
          }
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          transition={{
            x: move,
            y: move,
            opacity: absorb && !reduced ? { duration: d + 0.35 / speed, delay: dl, times: [0, 0.08, 0.85, 1] } : fadeIn,
          }}
        >
          {glow && <rect x={-pw / 2 - 9} y={-ph / 2 - 9} width={pw + 18} height={ph + 18} rx={ph / 2 + 9} style={{ fill: wash(tone) }} />}
          <rect x={-pw / 2} y={-ph / 2} width={pw} height={ph} rx={ph / 2} style={{ fill: ink(tone) }} />
          {label && (
            <text textAnchor="middle" dominantBaseline="central" className="mono" style={{ fill: 'var(--c-canvas)', fontSize: fontSize(size), fontWeight: 700 }}>
              {label}
            </text>
          )}
        </motion.g>
      )}
    </AnimatePresence>
  );
}

/* ─────────────────────────── Meter ─────────────────────────── */

export interface MeterProps {
  /** Top-left of the bar. The label sits above it. */
  x: number;
  y: number;
  w: number;
  h?: number;
  /** Fill fraction 0..1. Changes tween from the current fill. */
  value: number;
  tone?: Tone;
  label?: string;
  /** Text at the right end above the bar, e.g. "3×" or "done". */
  valueLabel?: string;
  /** Seconds at 1× to fill — use different durations to show relative speed. */
  duration?: number;
  delay?: number;
  dim?: boolean;
  show?: boolean;
}

/** Horizontal progress / load bar that fills over time (relative speed, load, capacity). */
export function Meter({ x, y, w, h = 16, value, tone = 'accent', label, valueLabel, duration = 1, delay = 0, dim, show = true }: MeterProps) {
  const { speed, reduced } = useLessonClock();
  const v = Math.max(0, Math.min(1, value));
  const t = reduced ? { duration: 0 } : { duration: duration / speed, delay: delay / speed, ease: ease.out };
  return (
    <Place show={show} opacity={dim ? 0.28 : 1}>
      {label && (
        <text x={x} y={y - 12} style={{ fill: ink('muted'), fontSize: fontSize('sm') }}>
          {label}
        </text>
      )}
      {valueLabel && (
        <text x={x + w} y={y - 12} textAnchor="end" className="mono" style={{ fill: ink(tone), fontSize: fontSize('sm'), fontWeight: 650 }}>
          {valueLabel}
        </text>
      )}
      <rect x={x} y={y} width={w} height={h} rx={h / 2} style={{ fill: wash('ink'), stroke: 'var(--c-line)', strokeWidth: STROKE.hair }} />
      <motion.rect x={x} y={y} height={h} rx={h / 2} initial={{ width: 0 }} animate={{ width: v * w }} transition={t} style={{ fill: ink(tone) }} />
    </Place>
  );
}
