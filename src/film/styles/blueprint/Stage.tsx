'use client';
import type { ComponentType } from 'react';
import type { StageProps } from '../../types';
import { W, H, C, pr, inOut, r2 } from './kit';
import { Hook, Ram } from './scenes-memory';
import { Arrays, Growing } from './scenes-arrays';
import { Linked, StackQueue } from './scenes-links';
import { Hash, TreesGraphs, Next } from './scenes-lookup';

export interface SceneProps { s: number }
const SCENES: { at: number; to: number; S: ComponentType<SceneProps> }[] = [
  { at: 0, to: 15, S: Hook },
  { at: 15, to: 40, S: Ram },
  { at: 40, to: 65, S: Arrays },
  { at: 65, to: 90, S: Growing },
  { at: 90, to: 115, S: Linked },
  { at: 115, to: 135, S: StackQueue },
  { at: 135, to: 155, S: Hash },
  { at: 155, to: 170, S: TreesGraphs },
  { at: 170, to: 180, S: Next },
];
const FADE = 0.7;

/** Line-art explainer on charcoal. Every scene is a pure function of its local time. */
export function Stage({ t, width, height, reducedMotion }: StageProps) {
  const drift = reducedMotion ? 0 : t;
  const now = SCENES.find((c) => t >= c.at && t < c.to);
  const chapter = now ? (t - now.at) / (now.to - now.at) : 1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={width} height={height} preserveAspectRatio="xMidYMid slice" role="img" aria-label="Animated introduction to data structures and algorithms" style={{ display: 'block', background: C.bg, userSelect: 'none' }}>
      <defs>
        <pattern id="bp-grid" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform={`translate(${r2(-(drift * 2.2) % 40)} ${r2(-(drift * 1.1) % 40)})`}>
          <circle cx="20" cy="20" r="1.5" fill="#ffffff" opacity="0.13" />
        </pattern>
        <radialGradient id="bp-light" cx="50%" cy="42%" r="75%">
          <stop offset="0" stopColor="#2b2b31" stopOpacity="0.75" />
          <stop offset="1" stopColor={C.bg} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={C.bg} />
      <rect width={W} height={H} fill="url(#bp-light)" />
      <rect width={W} height={H} fill="url(#bp-grid)" />
      {SCENES.map(({ at, to, S }) => {
        const last = to >= 180;
        if (t < at || (t >= to && !last)) return null;
        const i = at === 0 ? 1 : pr(t, at, FADE, inOut);
        const o = last ? 1 : 1 - pr(t, to - FADE, FADE, inOut);
        const k = 0.975 + 0.025 * i + 0.02 * (1 - o);
        return (
          <g key={at} opacity={r2(i * o)} transform={`translate(${W / 2} ${H / 2}) scale(${Math.round(k * 10000) / 10000}) translate(${-W / 2} ${-H / 2})`}>
            <S s={t - at} />
          </g>
        );
      })}
      {/* hairline: how far through the current chapter */}
      <rect x={0} y={H - 11} width={r2(W * chapter)} height={5} fill={C.mint} opacity={0.75} />
    </svg>
  );
}
