'use client';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { useEffect } from 'react';
import { Place, STROKE, SURFACE, fontSize, ink, useT, wash, type TextSize, type Tone } from './base';
import { useLessonClock } from '../clock';
import { dur, ease } from '@/design/motion';

/** Number that animates (tweens) to `value`. */
export function Counter({ x, y, value, format = (v) => Math.round(v).toLocaleString('en-US'), size = 'xl', tone = 'ink', label, show = true, delay = 0, anchor = 'middle', mono = true }: { x: number; y: number; value: number; format?: (v: number) => string; size?: TextSize; tone?: Tone; label?: string; show?: boolean; delay?: number; anchor?: 'start' | 'middle' | 'end'; mono?: boolean }) {
  const { speed, reduced } = useLessonClock();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => format(v));
  useEffect(() => {
    if (reduced) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: dur.insight / speed, ease: [...ease.out], delay: delay / speed });
    return () => c.stop();
  }, [value, speed, reduced, delay, mv]);
  return (
    <Place x={x} y={y} show={show} delay={delay}>
      <motion.text textAnchor={anchor} className={mono ? 'mono' : undefined} style={{ fill: ink(tone), fontSize: fontSize(size), fontWeight: 650, fontVariantNumeric: 'tabular-nums' }}>
        {text}
      </motion.text>
      {label && (
        <text y={size === 'hero' ? 62 : 44} textAnchor={anchor} style={{ fill: ink('faint'), fontSize: fontSize('xs'), letterSpacing: '0.08em' }}>
          {label}
        </text>
      )}
    </Place>
  );
}

export interface Bar {
  label: string;
  value: number;
  tone?: Tone;
}

/** Vertical bar chart. (x, y) = top-left of plot area. */
export function BarChart({ bars, x, y, w, h, max, format = (v) => String(v), yLabel, show = true, delay = 0 }: { bars: readonly Bar[]; x: number; y: number; w: number; h: number; max?: number; format?: (v: number) => string; yLabel?: string; show?: boolean; delay?: number }) {
  const t = useT({ delay });
  const m = max ?? Math.max(1, ...bars.map((b) => b.value));
  const bw = (w / bars.length) * 0.62;
  const gap = w / bars.length;
  return (
    <Place show={show} delay={delay}>
      <line x1={x} y1={y + h} x2={x + w} y2={y + h} style={{ stroke: ink('faint'), strokeWidth: STROKE.base }} />
      {yLabel && (
        <text x={x} y={y - 20} style={{ fill: ink('faint'), fontSize: fontSize('xs') }}>
          {yLabel}
        </text>
      )}
      {bars.map((b, i) => {
        const bh = (Math.max(0, b.value) / m) * h;
        const bx = x + i * gap + (gap - bw) / 2;
        return (
          <g key={b.label}>
            <motion.rect initial={{ height: 0, attrY: y + h }} animate={{ height: bh, attrY: y + h - bh }} transition={{ ...t, delay: (Number(t.delay) || 0) + i * 0.06 }} x={bx} width={bw} rx={6} style={{ fill: b.tone ? ink(b.tone) : wash('ink'), stroke: ink(b.tone ?? 'muted'), strokeWidth: STROKE.hair }} />
            <motion.text initial={false} animate={{ y: y + h - bh - 18 }} transition={t} x={bx + bw / 2} textAnchor="middle" className="mono" style={{ fill: ink(b.tone ?? 'ink'), fontSize: fontSize('xs'), fontWeight: 600 }}>
              {format(b.value)}
            </motion.text>
            <text x={bx + bw / 2} y={y + h + 26} textAnchor="middle" style={{ fill: ink('muted'), fontSize: fontSize('xs') }}>
              {b.label}
            </text>
          </g>
        );
      })}
    </Place>
  );
}

export interface Series {
  id: string;
  points: readonly (readonly [number, number])[];
  tone?: Tone;
  label?: string;
  dashed?: boolean;
}

/** Line chart with linear axes. (x, y) = top-left of plot area. */
export function LineChart({ series, x, y, w, h, xDomain, yDomain, xLabel, yLabel, show = true, delay = 0, draw = true }: { series: readonly Series[]; x: number; y: number; w: number; h: number; xDomain: readonly [number, number]; yDomain: readonly [number, number]; xLabel?: string; yLabel?: string; show?: boolean; delay?: number; draw?: boolean }) {
  const t = useT({ delay, duration: 'insight' });
  const sx = (v: number) => x + ((v - xDomain[0]) / (xDomain[1] - xDomain[0] || 1)) * w;
  const sy = (v: number) => y + h - ((v - yDomain[0]) / (yDomain[1] - yDomain[0] || 1)) * h;
  return (
    <Place show={show} delay={delay}>
      <path d={`M ${x} ${y} V ${y + h} H ${x + w}`} style={{ fill: 'none', stroke: ink('faint'), strokeWidth: STROKE.base }} />
      {xLabel && (
        <text x={x + w} y={y + h + 30} textAnchor="end" style={{ fill: ink('faint'), fontSize: fontSize('xs') }}>
          {xLabel}
        </text>
      )}
      {yLabel && (
        <text x={x} y={y - 20} style={{ fill: ink('faint'), fontSize: fontSize('xs') }}>
          {yLabel}
        </text>
      )}
      {series.map((s) => {
        const d = s.points.map(([a, b], i) => `${i ? 'L' : 'M'} ${sx(a)} ${sy(b)}`).join(' ');
        const last = s.points[s.points.length - 1];
        return (
          <g key={s.id}>
            <motion.path initial={draw ? { pathLength: 0 } : false} animate={{ pathLength: 1, d }} transition={t} style={{ fill: 'none', stroke: ink(s.tone ?? 'ink'), strokeWidth: STROKE.bold, strokeLinejoin: 'round', strokeLinecap: 'round', strokeDasharray: s.dashed ? '10 10' : undefined }} />
            {s.label && last && (
              <text x={sx(last[0]) + 10} y={sy(last[1])} style={{ fill: ink(s.tone ?? 'ink'), fontSize: fontSize('xs'), fontWeight: 600 }}>
                {s.label}
              </text>
            )}
          </g>
        );
      })}
    </Place>
  );
}

export interface Segment {
  start: number;
  end: number;
  tone?: Tone;
  label?: string;
  /** Hatched/ghost segment (e.g. waiting). */
  ghost?: boolean;
}
export interface Lane {
  id: string;
  label: string;
  segments: readonly Segment[];
}

/**
 * Horizontal time lanes (threads on a CPU, request lifecycles, job schedules).
 * `until` reveals time progressively; `cursor` draws a "now" line.
 */
export function Timeline({ lanes, x, y, w, laneH = 64, domain, until, cursor, ticks, tickFormat = (v) => String(v), labelW = 150, show = true, delay = 0 }: { lanes: readonly Lane[]; x: number; y: number; w: number; laneH?: number; domain: readonly [number, number]; until?: number; cursor?: number; ticks?: readonly number[]; tickFormat?: (v: number) => string; labelW?: number; show?: boolean; delay?: number }) {
  const t = useT({ delay, duration: 'insight', ease: 'inOut' });
  const px = x + labelW;
  const pw = w - labelW;
  const sx = (v: number) => px + ((v - domain[0]) / (domain[1] - domain[0] || 1)) * pw;
  const limit = until ?? domain[1];
  const H = lanes.length * laneH;
  return (
    <Place show={show} delay={delay}>
      {lanes.map((ln, i) => {
        const ly = y + i * laneH;
        return (
          <g key={ln.id}>
            <text x={x} y={ly + laneH / 2} className="mono" style={{ fill: ink('muted'), fontSize: fontSize('sm'), fontWeight: 560 }}>
              {ln.label}
            </text>
            <line x1={px} y1={ly + laneH / 2} x2={px + pw} y2={ly + laneH / 2} style={{ stroke: 'var(--c-line)', strokeWidth: STROKE.hair }} />
            {ln.segments.map((s, j) => {
              const a = sx(Math.min(s.start, limit));
              const b = sx(Math.min(s.end, limit));
              const visible = s.start < limit;
              return (
                <g key={j}>
                  <motion.rect initial={{ width: 0 }} animate={{ width: visible ? Math.max(0, b - a) : 0, opacity: visible ? 1 : 0 }} transition={t} x={a} y={ly + 12} height={laneH - 24} rx={6} style={{ fill: s.ghost ? 'transparent' : s.tone ? ink(s.tone) : wash('ink'), stroke: ink(s.tone ?? 'muted'), strokeWidth: STROKE.hair, strokeDasharray: s.ghost ? '5 5' : undefined }} />
                  {s.label && visible && b - a > 40 && (
                    <motion.text initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={t} x={(a + b) / 2} y={ly + laneH / 2} textAnchor="middle" className="mono" style={{ fill: s.tone && !s.ghost ? 'var(--c-canvas)' : ink('muted'), fontSize: fontSize('xs'), fontWeight: 650 }}>
                      {s.label}
                    </motion.text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
      {ticks?.map((tk) => (
        <g key={tk}>
          <line x1={sx(tk)} y1={y + H + 4} x2={sx(tk)} y2={y + H + 14} style={{ stroke: ink('faint'), strokeWidth: STROKE.hair }} />
          <text x={sx(tk)} y={y + H + 34} textAnchor="middle" className="mono" style={{ fill: ink('faint'), fontSize: fontSize('xs') }}>
            {tickFormat(tk)}
          </text>
        </g>
      ))}
      {cursor !== undefined && <motion.line initial={false} animate={{ x1: sx(cursor), x2: sx(cursor) }} transition={t} y1={y - 10} y2={y + H + 6} style={{ stroke: ink('accent'), strokeWidth: STROKE.base }} />}
    </Place>
  );
}

/** Side-by-side comparison panels. Children render in each panel's local coordinates. */
export function Split({ x = 40, y = 140, w = 920, h = 560, left, right, leftTitle, rightTitle, leftTone = 'muted', rightTone = 'accent', show = true, delay = 0 }: { x?: number; y?: number; w?: number; h?: number; left?: React.ReactNode; right?: React.ReactNode; leftTitle?: string; rightTitle?: string; leftTone?: Tone; rightTone?: Tone; show?: boolean; delay?: number }) {
  const pw = (w - 24) / 2;
  return (
    <Place show={show} delay={delay}>
      {[
        { px: x, title: leftTitle, tone: leftTone, body: left },
        { px: x + pw + 24, title: rightTitle, tone: rightTone, body: right },
      ].map((p, i) => (
        <g key={i}>
          <rect x={p.px} y={y} width={pw} height={h} rx={18} style={{ fill: SURFACE, stroke: ink(p.tone), strokeWidth: STROKE.hair }} />
          {p.title && (
            <text x={p.px + 24} y={y + 34} style={{ fill: ink(p.tone), fontSize: fontSize('sm'), fontWeight: 650, letterSpacing: '0.04em' }}>
              {p.title}
            </text>
          )}
          <g transform={`translate(${p.px}, ${y})`}>{p.body}</g>
        </g>
      ))}
    </Place>
  );
}
