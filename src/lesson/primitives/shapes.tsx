'use client';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import {
  FS,
  Place,
  STROKE,
  SURFACE,
  fontSize,
  ink,
  useT,
  wash,
  wrapText,
  type Point,
  type PlaceProps,
  type TextSize,
  type Tone,
} from './base';

export type Fill = 'none' | 'surface' | 'soft' | 'solid';

export interface BoxProps extends Omit<PlaceProps, 'children'> {
  w: number;
  h: number;
  label?: string;
  sub?: string;
  tone?: Tone;
  fill?: Fill;
  dashed?: boolean;
  radius?: number;
  mono?: boolean;
  labelSize?: TextSize;
  /** Accent halo — use for "the thing that just changed". */
  glow?: boolean;
  /** Halo tone (default accent). Use the actor's own tone in role-coloured scenes. */
  glowTone?: Tone;
  /** Small caption above the box (e.g. a variable name or address). */
  tag?: string;
  strokeWidth?: keyof typeof STROKE;
  /** Rendered in local coordinates (0,0 = box center). */
  children?: ReactNode;
}

function fillFor(fill: Fill, tone: Tone) {
  if (fill === 'none') return 'transparent';
  if (fill === 'surface') return SURFACE;
  if (fill === 'soft') return wash(tone);
  return ink(tone);
}

/** Rounded rectangle node with optional label/sub-label. Center-based. */
export function Box({
  w,
  h,
  label,
  sub,
  tone = 'ink',
  fill = 'surface',
  dashed,
  radius = 10,
  mono,
  labelSize = 'md',
  glow,
  glowTone = 'accent',
  tag,
  strokeWidth = 'base',
  children,
  ...place
}: BoxProps) {
  const t = useT({ delay: place.delay });
  const textTone = fill === 'solid' ? 'var(--c-canvas)' : ink(tone === 'faint' ? 'muted' : 'ink');
  return (
    <Place {...place}>
      {glow && (
        <motion.rect
          initial={{ opacity: 0, attrX: -w / 2 - 8, attrY: -h / 2 - 8, width: w + 16, height: h + 16 }}
          animate={{ opacity: 1, attrX: -w / 2 - 8, attrY: -h / 2 - 8, width: w + 16, height: h + 16 }}
          transition={t}
          rx={radius + 6}
          style={{ fill: wash(glowTone), stroke: 'none' }}
        />
      )}
      <motion.rect
        initial={false}
        animate={{ attrX: -w / 2, attrY: -h / 2, width: w, height: h }}
        transition={t}
        rx={radius}
        style={{
          fill: fillFor(fill, tone),
          stroke: ink(tone),
          strokeWidth: STROKE[strokeWidth],
          strokeDasharray: dashed ? '8 7' : undefined,
        }}
      />
      {tag && (
        <text
          x={-w / 2 + 4}
          y={-h / 2 - 16}
          className="mono"
          style={{ fill: ink('faint'), fontSize: fontSize('xs') }}
        >
          {tag}
        </text>
      )}
      {label && (
        <text
          y={sub ? -FS[labelSize] * 0.38 : 0}
          textAnchor="middle"
          className={mono ? 'mono' : undefined}
          style={{ fill: textTone, fontSize: fontSize(labelSize), fontWeight: 560 }}
        >
          {label}
        </text>
      )}
      {sub && (
        <text
          y={label ? FS[labelSize] * 0.62 : 0}
          textAnchor="middle"
          className={mono ? 'mono' : undefined}
          style={{ fill: fill === 'solid' ? 'var(--c-canvas)' : ink('muted'), fontSize: fontSize('xs') }}
        >
          {sub}
        </text>
      )}
      {children}
    </Place>
  );
}

export interface ArrowProps {
  from: Point;
  to: Point;
  /** Perpendicular bend as a fraction of length (0 = straight, ±0.3 = gentle curve). */
  bend?: number;
  tone?: Tone;
  dashed?: boolean;
  label?: string;
  /** Distance trimmed from each end so arrows stop at node edges. */
  trim?: number | readonly [number, number];
  head?: 'end' | 'both' | 'none';
  show?: boolean;
  delay?: number;
  /** Animate the stroke drawing on first appearance. */
  draw?: boolean;
  width?: keyof typeof STROKE;
  labelSize?: TextSize;
  /** Offset of the label from the curve midpoint (perpendicular, user units). */
  labelOffset?: number;
}

function arrowGeometry(from: Point, to: Point, bend: number, trim: readonly [number, number]) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = (x1 + x2) / 2 + nx * bend * len;
  const cy = (y1 + y2) / 2 + ny * bend * len;
  // point on quadratic at t
  const q = (t: number): Point => [
    (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2,
    (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t * t * y2,
  ];
  // approximate trims as fractions of length
  const t0 = Math.min(0.45, trim[0] / len);
  const t1 = 1 - Math.min(0.45, trim[1] / len);
  const p0 = q(t0);
  const p1 = q(t1);
  const pm = q((t0 + t1) / 2);
  // control point for the trimmed sub-curve (re-fit through midpoint)
  const ccx = 2 * pm[0] - (p0[0] + p1[0]) / 2;
  const ccy = 2 * pm[1] - (p0[1] + p1[1]) / 2;
  const tangentEnd = Math.atan2(p1[1] - ccy, p1[0] - ccx);
  const tangentStart = Math.atan2(p0[1] - ccy, p0[0] - ccx);
  return {
    d: `M ${p0[0]} ${p0[1]} Q ${ccx} ${ccy} ${p1[0]} ${p1[1]}`,
    p0,
    p1,
    mid: pm,
    nx,
    ny,
    angEnd: (tangentEnd * 180) / Math.PI,
    angStart: (tangentStart * 180) / Math.PI,
  };
}

/** Arrowhead as an absolute path (animates via `d`, no CSS transforms on SVG). */
function headPath(p: Point, angDeg: number, len = 16, half = 8) {
  const a = (angDeg * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const pt = (x: number, y: number) => `${p[0] + x * cos - y * sin} ${p[1] + x * sin + y * cos}`;
  return `M ${pt(-len, -half)} L ${pt(0, 0)} L ${pt(-len, half)}`;
}

/** Straight or curved arrow between two points, with optional label. */
export function Arrow({
  from,
  to,
  bend = 0,
  tone = 'ink',
  dashed,
  label,
  trim = 0,
  head = 'end',
  show = true,
  delay = 0,
  draw = true,
  width = 'base',
  labelSize = 'sm',
  labelOffset = 22,
}: ArrowProps) {
  const t = useT({ delay });
  const tr = typeof trim === 'number' ? ([trim, trim] as const) : trim;
  const g = arrowGeometry(from, to, bend, tr);
  const stroke = { stroke: ink(tone), strokeWidth: STROKE[width], fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Place show={show} delay={delay} from="fade">
      <motion.path
        initial={draw ? { pathLength: 0, d: g.d } : false}
        animate={{ pathLength: 1, d: g.d }}
        transition={t}
        style={{ ...stroke, strokeDasharray: dashed ? '9 8' : undefined }}
      />
      {head !== 'none' && (
        <motion.path initial={false} animate={{ d: headPath(g.p1, g.angEnd) }} transition={t} style={stroke} />
      )}
      {head === 'both' && (
        <motion.path initial={false} animate={{ d: headPath(g.p0, g.angStart) }} transition={t} style={stroke} />
      )}
      {label && (
        <motion.text
          initial={false}
          animate={{ x: g.mid[0] + g.nx * -labelOffset, y: g.mid[1] + g.ny * -labelOffset }}
          transition={t}
          textAnchor="middle"
          style={{ fill: ink(tone === 'ink' ? 'muted' : tone), fontSize: fontSize(labelSize), fontWeight: 500 }}
        >
          {label}
        </motion.text>
      )}
    </Place>
  );
}

export interface PointerProps extends Omit<PlaceProps, 'children'> {
  label?: string;
  /** Which way the pointer points (towards the target at x,y). */
  dir?: 'up' | 'down' | 'left' | 'right';
  tone?: Tone;
  length?: number;
  mono?: boolean;
}

/** A labeled pointer whose TIP sits at (x, y) — e.g. `i`, `head`, `top`. */
export function Pointer({ label, dir = 'up', tone = 'accent', length = 46, mono = true, ...place }: PointerProps) {
  const rot = { up: 0, down: 180, left: -90, right: 90 }[dir];
  const labelDist = length + 22;
  const lx = dir === 'left' ? labelDist + 6 : dir === 'right' ? -labelDist - 6 : 0;
  const ly = dir === 'up' ? labelDist : dir === 'down' ? -labelDist : 0;
  return (
    <Place {...place} from={place.from ?? 'scale'}>
      <g transform={`rotate(${rot})`}>
        <path d={`M 0 0 L -11 18 L 11 18 Z`} style={{ fill: ink(tone) }} />
        <line x1={0} y1={18} x2={0} y2={length} style={{ stroke: ink(tone), strokeWidth: STROKE.bold, strokeLinecap: 'round' }} />
      </g>
      {label && (
        <text
          x={lx}
          y={ly}
          textAnchor={dir === 'left' ? 'start' : dir === 'right' ? 'end' : 'middle'}
          className={mono ? 'mono' : undefined}
          style={{ fill: ink(tone), fontSize: fontSize('sm'), fontWeight: 650 }}
        >
          {label}
        </text>
      )}
    </Place>
  );
}

export interface CalloutProps {
  /** Point being explained. */
  target?: Point;
  /** Bubble center. */
  at: Point;
  text: string;
  tone?: Tone;
  width?: number;
  size?: TextSize;
  show?: boolean;
  delay?: number;
  align?: 'start' | 'middle';
}

/** Explanatory bubble with a leader line to a target. */
export function Callout({ target, at, text, tone = 'accent', width = 340, size = 'sm', show = true, delay = 0, align = 'start' }: CalloutProps) {
  const lines = wrapText(text, width - 36, size);
  const lh = FS[size] * 1.3;
  const h = lines.length * lh + 28;
  const t = useT({ delay });
  return (
    <>
      {target && (
        <Arrow from={at} to={target} tone={tone} trim={[Math.min(h, width) / 2, 6]} show={show} delay={delay} head="none" dashed width="hair" />
      )}
      <Place x={at[0]} y={at[1]} show={show} delay={delay} from="scale">
        <motion.rect
          initial={false}
          animate={{ attrX: -width / 2, attrY: -h / 2, width, height: h }}
          transition={t}
          rx={12}
          style={{ fill: SURFACE, stroke: ink(tone), strokeWidth: STROKE.hair }}
        />
        <rect x={-width / 2} y={-h / 2} width={5} height={h} rx={2} style={{ fill: ink(tone) }} />
        <text textAnchor={align} style={{ fill: ink('ink'), fontSize: fontSize(size) }}>
          {lines.map((ln, i) => (
            <tspan key={i} x={align === 'start' ? -width / 2 + 22 : 0} y={(i - (lines.length - 1) / 2) * lh}>
              {ln}
            </tspan>
          ))}
        </text>
      </Place>
    </>
  );
}

/** Curly-ish brace spanning [from,to] horizontally (below) with a label. */
export function Brace({
  x1,
  x2,
  y,
  label,
  tone = 'muted',
  show = true,
  delay = 0,
  flip = false,
}: {
  x1: number;
  x2: number;
  y: number;
  label?: string;
  tone?: Tone;
  show?: boolean;
  delay?: number;
  flip?: boolean;
}) {
  const s = flip ? -1 : 1;
  const m = (x1 + x2) / 2;
  const d = `M ${x1} ${y} q 0 ${12 * s} 14 ${12 * s} L ${m - 14} ${y + 12 * s} q 14 0 14 ${12 * s} q 0 ${-12 * s} 14 ${-12 * s} L ${x2 - 14} ${y + 12 * s} q 14 0 14 ${-12 * s}`;
  return (
    <Place show={show} delay={delay}>
      <path d={d} style={{ fill: 'none', stroke: ink(tone), strokeWidth: STROKE.base, strokeLinecap: 'round' }} />
      {label && (
        <text x={m} y={y + 48 * s} textAnchor="middle" style={{ fill: ink(tone), fontSize: fontSize('sm') }}>
          {label}
        </text>
      )}
    </Place>
  );
}
