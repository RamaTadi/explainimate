'use client';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { motionValue, type MotionValue } from 'motion/react';

export interface ClockState {
  step: number;
  /** 0..1 progress within the current step (MotionValue — no React re-render per frame). */
  progress: MotionValue<number>;
  speed: number;
  reduced: boolean;
}

const fallback: ClockState = { step: 0, progress: motionValue(1), speed: 1, reduced: false };
const ClockCtx = createContext<ClockState>(fallback);

export function ClockProvider({ value, children }: { value: ClockState; children?: ReactNode }) {
  return <ClockCtx.Provider value={value}>{children}</ClockCtx.Provider>;
}

export interface LessonClock extends ClockState {
  /** True once the chapter has reached step n. */
  at: (n: number) => boolean;
  /** True while step is in [a, b] inclusive. */
  during: (a: number, b: number) => boolean;
  /**
   * Keyframes by step: returns the value of the latest key ≤ current step.
   * `pick({ 0: 100, 4: 300 })` → 100 for steps 0–3, 300 from step 4 on.
   */
  pick: <T>(frames: Record<number, T>) => T;
}

export function makeClock(s: ClockState): LessonClock {
  const keysCache = new WeakMap<object, number[]>();
  return {
    ...s,
    at: (n) => s.step >= n,
    during: (a, b) => s.step >= a && s.step <= b,
    pick: <T,>(frames: Record<number, T>): T => {
      let keys = keysCache.get(frames);
      if (!keys) {
        keys = Object.keys(frames)
          .map(Number)
          .sort((a, b) => a - b);
        keysCache.set(frames, keys);
      }
      let chosen = keys[0] ?? 0;
      for (const k of keys) if (k <= s.step) chosen = k;
      return frames[chosen] as T;
    },
  };
}

/** Declarative timeline helper for chapter scenes. */
export function useLessonClock(): LessonClock {
  const s = useContext(ClockCtx);
  return useMemo(() => makeClock(s), [s]);
}
