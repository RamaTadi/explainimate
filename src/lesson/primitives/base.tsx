'use client';
/**
 * Base layer of the lesson primitive library: tones (token colors), transitions,
 * placement/entrance, text, stage and camera. Every primitive builds on these —
 * so every animation follows the same timing, easing and color rules.
 *
 * Coordinates: SVG user units on a 1000 × 750 stage (unless a chapter overrides
 * viewBox). Node-like primitives are positioned by their CENTER.
 */
import { AnimatePresence, motion, type Transition } from 'motion/react';
import { useMemo, type ReactNode } from 'react';
import { useLessonClock } from '../clock';
import { dur, ease } from '@/design/motion';

export type Tone = 'ink' | 'muted' | 'faint' | 'accent' | 'success' | 'danger' | 'warning' | 'info';
export type TextSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'hero';
export type Point = readonly [number, number];

const toneVar: Record<Tone, string> = {
  ink: 'ink',
  muted: 'ink-2',
  faint: 'ink-3',
  accent: 'accent',
  success: 'success',
  danger: 'danger',
  warning: 'warning',
  info: 'info',
};
/** Solid token color for a tone. */
export const ink = (t: Tone = 'ink') => `var(--c-${toneVar[t]})`;
/** Low-alpha wash of a tone, for fills and halos. */
export const wash = (t: Tone = 'ink') => `var(--c-${toneVar[t]}-soft)`;
export const CANVAS = 'var(--c-canvas)';
export const SURFACE = 'var(--c-surface)';
export const SURFACE_2 = 'var(--c-surface-2)';
export const LINE = 'var(--c-line)';
export const fontSize = (s: TextSize = 'md') => `var(--lx-fs-${s})`;
export const STROKE = { hair: 'var(--lx-stroke-hair)', base: 'var(--lx-stroke)', bold: 'var(--lx-stroke-bold)' };
/** Numeric font sizes (user units) — used for layout math (text width estimates). */
export const FS: Record<TextSize, number> = { xs: 20, sm: 24, md: 30, lg: 38, xl: 52, hero: 76 };

/** Estimated rendered width of a string (sans ≈ 0.56em, mono = 0.6em per char). */
export function textWidth(text: string, size: TextSize = 'md', mono = false): number {
  return text.length * FS[size] * (mono ? 0.6 : 0.56);
}

/** Greedy word wrap to an approximate max width in user units. */
export function wrapText(text: string, maxWidth: number, size: TextSize = 'md', mono = false): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const cand = line ? `${line} ${word}` : word;
      if (line && textWidth(cand, size, mono) > maxWidth) {
        out.push(line);
        line = word;
      } else line = cand;
    }
    out.push(line);
  }
  return out;
}

export interface TransitionOpts {
  delay?: number;
  /** 'fast' | 'md' | 'slow' | 'insight' or seconds at 1×. */
  duration?: keyof typeof dur | number;
  ease?: keyof typeof ease;
}

/** Token-driven transition, scaled by player speed and disabled under reduced motion. */
export function useT(opts: TransitionOpts = {}): Transition {
  const { speed, reduced } = useLessonClock();
  const d = typeof opts.duration === 'number' ? opts.duration : dur[opts.duration ?? 'slow'];
  return useMemo(
    () =>
      reduced
        ? { duration: 0, delay: 0 }
        : { duration: d / speed, delay: (opts.delay ?? 0) / speed, ease: [...ease[opts.ease ?? 'out']] },
    [d, speed, reduced, opts.delay, opts.ease],
  );
}

export type Entrance = 'fade' | 'up' | 'down' | 'left' | 'right' | 'scale' | 'none';
const ENTRANCE: Record<Entrance, { dx: number; dy: number; s: number }> = {
  fade: { dx: 0, dy: 0, s: 1 },
  up: { dx: 0, dy: 24, s: 1 },
  down: { dx: 0, dy: -24, s: 1 },
  left: { dx: 24, dy: 0, s: 1 },
  right: { dx: -24, dy: 0, s: 1 },
  scale: { dx: 0, dy: 0, s: 0.85 },
  none: { dx: 0, dy: 0, s: 1 },
};

export interface PlaceProps {
  x?: number;
  y?: number;
  show?: boolean;
  /** Seconds at 1× before entering / moving. */
  delay?: number;
  from?: Entrance;
  scale?: number;
  opacity?: number;
  children?: ReactNode;
}

/**
 * Positions children at (x, y), animates moves, fades/slides in on mount and
 * out on unmount. Hidden content is unmounted (keeps long lessons light).
 */
export function Place({ x = 0, y = 0, show = true, delay = 0, from = 'fade', scale = 1, opacity = 1, children }: PlaceProps) {
  const t = useT({ delay });
  const e = ENTRANCE[from];
  return (
    <AnimatePresence initial={true}>
      {show && (
        <motion.g
          initial={from === 'none' ? false : { opacity: 0, x: x + e.dx, y: y + e.dy, scale: e.s * scale }}
          animate={{ opacity, x, y, scale }}
          exit={{ opacity: 0, transition: { duration: t.duration ? Math.min(Number(t.duration), 0.35) : 0 } }}
          transition={t}
        >
          {children}
        </motion.g>
      )}
    </AnimatePresence>
  );
}

export interface LabelProps extends Omit<PlaceProps, 'children'> {
  children: ReactNode;
  size?: TextSize;
  tone?: Tone;
  anchor?: 'start' | 'middle' | 'end';
  mono?: boolean;
  weight?: number;
  /** Wrap to this width (user units). Only for string children. */
  wrap?: number;
  lineHeight?: number;
  italic?: boolean;
}

/** Text. Multi-line via "\n" or `wrap`. Vertically centered on y. */
export function Label({
  children,
  size = 'md',
  tone = 'ink',
  anchor = 'middle',
  mono = false,
  weight = 500,
  wrap,
  lineHeight = 1.3,
  italic,
  ...place
}: LabelProps) {
  const lines =
    typeof children === 'string' ? (wrap ? wrapText(children, wrap, size, mono) : children.split('\n')) : null;
  const lh = FS[size] * lineHeight;
  return (
    <Place {...place}>
      <text
        className={mono ? 'mono' : undefined}
        textAnchor={anchor}
        style={{ fill: ink(tone), fontSize: fontSize(size), fontWeight: weight, fontStyle: italic ? 'italic' : undefined }}
      >
        {lines
          ? lines.map((ln, i) => (
              <tspan key={i} x={0} y={(i - (lines.length - 1) / 2) * lh}>
                {ln}
              </tspan>
            ))
          : children}
      </text>
    </Place>
  );
}

/** Title at the top of a scene (consistent placement across all lessons). */
export function SceneTitle({ children, sub, show = true }: { children: string; sub?: string; show?: boolean }) {
  return (
    <>
      <Label x={60} y={58} anchor="start" size="lg" weight={650} show={show} from="up">
        {children}
      </Label>
      {sub && (
        <Label x={60} y={100} anchor="start" size="sm" tone="faint" show={show} delay={0.1}>
          {sub}
        </Label>
      )}
    </>
  );
}

export interface StageProps {
  w?: number;
  h?: number;
  children?: ReactNode;
  label?: string;
  grid?: boolean;
  className?: string;
}

/** The SVG canvas every scene renders into. */
export function Stage({ w = 1000, h = 750, children, label, grid, className }: StageProps) {
  return (
    <svg
      className={`lx stage ${className ?? ''}`}
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
    >
      <rect width={w} height={h} style={{ fill: CANVAS }} />
      {grid && <Grid w={w} h={h} />}
      {children}
    </svg>
  );
}

export function Grid({ w, h, step = 50 }: { w: number; h: number; step?: number }) {
  const lines: ReactNode[] = [];
  for (let x = step; x < w; x += step)
    lines.push(<line key={`x${x}`} x1={x} y1={0} x2={x} y2={h} style={{ stroke: LINE, strokeWidth: 1 }} />);
  for (let y = step; y < h; y += step)
    lines.push(<line key={`y${y}`} x1={0} y1={y} x2={w} y2={y} style={{ stroke: LINE, strokeWidth: 1 }} />);
  return <g opacity={0.5}>{lines}</g>;
}

export interface CameraProps {
  /** Point (stage coords) to center on. */
  x?: number;
  y?: number;
  zoom?: number;
  /** Stage size (to compute centering). */
  w?: number;
  h?: number;
  children: ReactNode;
  duration?: TransitionOpts['duration'];
}

/** Camera-like pan/zoom over everything inside it. Default: identity. */
export function Camera({ x, y, zoom = 1, w = 1000, h = 750, children, duration = 'insight' }: CameraProps) {
  const t = useT({ duration, ease: 'inOut' });
  const cx = x ?? w / 2;
  const cy = y ?? h / 2;
  const tx = w / 2 - cx * zoom;
  const ty = h / 2 - cy * zoom;
  return (
    <motion.g
      initial={false}
      animate={{ x: tx, y: ty, scale: zoom }}
      transition={t}
      style={{ transformOrigin: '0px 0px', transformBox: 'view-box' }}
    >
      {children}
    </motion.g>
  );
}

/** Soft accent ring around a region — "look here". Center-based. */
export function Highlight({
  x,
  y,
  w,
  h,
  tone = 'accent',
  show = true,
  delay = 0,
  radius = 14,
  label,
  labelPos = 'top',
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: Tone;
  show?: boolean;
  delay?: number;
  radius?: number;
  label?: string;
  labelPos?: 'top' | 'bottom';
}) {
  const t = useT({ delay });
  return (
    <Place x={x} y={y} show={show} delay={delay} from="scale">
      <motion.rect
        initial={false}
        animate={{ attrX: -w / 2, attrY: -h / 2, width: w, height: h }}
        transition={t}
        rx={radius}
        style={{ fill: wash(tone), stroke: ink(tone), strokeWidth: STROKE.base, strokeDasharray: '2 0' }}
      />
      {label && (
        <text
          y={labelPos === 'top' ? -h / 2 - 20 : h / 2 + 24}
          textAnchor="middle"
          style={{ fill: ink(tone), fontSize: fontSize('sm'), fontWeight: 600 }}
        >
          {label}
        </text>
      )}
    </Place>
  );
}

/** Group with a token-driven opacity (dim non-focus content without hiding it). */
export function Dim({ when, children, to = 0.25 }: { when: boolean; children: ReactNode; to?: number }) {
  const t = useT({ duration: 'md' });
  return (
    <motion.g initial={false} animate={{ opacity: when ? to : 1 }} transition={t}>
      {children}
    </motion.g>
  );
}
