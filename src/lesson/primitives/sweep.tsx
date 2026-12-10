'use client';
/**
 * Sweep: continuous motion for maths and plot scenes. A single number (a
 * parameter such as a slope, a step index or a learning-rate run) is animated
 * through keyframes over time, and the scene is redrawn from it on every frame,
 * so everything that depends on it (the fitted line, the residual squares, the
 * ball on the loss curve, the loss readout) moves together and stays exact.
 *
 * While a Sweep is running every lesson primitive inside it renders instantly
 * (no per-element tween), so positions follow the swept value frame by frame.
 * When it is still (a single value, or finished) its children animate as
 * usual, so dimming or moving them on a later step still tweens. Keep one
 * Sweep mounted across steps (no `key` per step) and change `values`: the
 * children stay mounted and the new sweep starts from `values[0]`.
 */
import { animate, motionValue } from 'motion/react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ClockProvider, useLessonClock } from '../clock';
import { ease as easeTok } from '@/design/motion';
import type { Point } from './base';

export interface SweepProps {
  /** Keyframe values, visited in order (at least one). The scene is drawn for the last one when still. */
  values: readonly number[];
  /** Seconds at 1× for the whole sweep. */
  duration?: number;
  /** Seconds at 1× before the sweep starts (cause first, then effect). */
  delay?: number;
  /**
   * Easing between each pair of keyframes. 'inOut' eases every segment, so a
   * sweep over 0, 1, 2, 3 reads as discrete hops (gradient-descent steps);
   * 'linear' is a steady glide; 'out' decelerates into each keyframe.
   */
  ease?: 'inOut' | 'out' | 'linear';
  /** Optional keyframe times 0..1, same length as `values` (uneven pacing, pauses). */
  times?: readonly number[];
  /** Draw the scene for value `v`. Called on every animation frame while sweeping. */
  children: (v: number) => ReactNode;
  show?: boolean;
}

/**
 * Animate one number through `values` and redraw `children(v)` each frame.
 * Restarts whenever `values` change (e.g. a new step). Under reduced motion,
 * and in server renders, it draws the final value only.
 */
export function Sweep({ values, duration = 2, delay = 0, ease = 'inOut', times, children, show = true }: SweepProps) {
  const clock = useLessonClock();
  const { speed, reduced } = clock;
  const last = values[values.length - 1] ?? 0;
  const sig = values.join(',') + '|' + (times ?? []).join(',');
  const [v, setV] = useState<number>(reduced ? last : (values[0] ?? 0));
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (reduced || values.length < 2) {
      setV(last);
      setRunning(false);
      return;
    }
    setV(values[0]!);
    setRunning(true);
    const mv = motionValue(values[0]!);
    const unsub = mv.on('change', (x) => setV(x));
    const seg = ease === 'linear' ? 'linear' : [...easeTok[ease]];
    const ctrl = animate(mv, [...values], {
      duration: duration / speed,
      delay: delay / speed,
      ease: values.slice(1).map(() => seg) as never,
      times: times ? [...times] : undefined,
      onComplete: () => setRunning(false),
    });
    return () => {
      ctrl.stop();
      unsub();
    };
    // `sig` captures values/times; re-run only when they or the timing change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, duration, delay, ease, speed, reduced]);

  // While sweeping, children render instantly: their positions come from `v`, not from tweens.
  // Same tree either way, so children never remount when a sweep starts or ends.
  const inner = useMemo(
    () => ({ step: clock.step, progress: clock.progress, speed, reduced: running || reduced }),
    [clock.step, clock.progress, speed, running, reduced],
  );
  if (!show) return null;
  return <ClockProvider value={inner}>{children(v)}</ClockProvider>;
}

/**
 * The point at fractional index `v` along `points` (0 = first, 1 = second,
 * 1.5 = halfway between the second and third). Pair with Sweep to move a
 * marker hop by hop: `<Sweep values={[0, 1, 2, 3]}>{(v) => <Dot at={along(pts, v)} />}</Sweep>`.
 */
export function along(points: readonly Point[], v: number): Point {
  if (points.length === 0) return [0, 0];
  const i = Math.max(0, Math.min(points.length - 1, Math.floor(v)));
  const j = Math.min(points.length - 1, i + 1);
  const f = Math.max(0, Math.min(1, v - i));
  const a = points[i]!;
  const b = points[j]!;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}

/** Linear interpolation between keyframe numbers at fractional index `v` (same rule as `along`). */
export function alongValue(values: readonly number[], v: number): number {
  return along(
    values.map((y, i) => [i, y] as const),
    v,
  )[1];
}
