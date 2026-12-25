'use client';
import { Arrow, Box, Label, Place, SceneTitle, Sweep, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   feature map values ink · the 2 × 2 window accent · the value it keeps success
 *   pooled output success · average pooling info
 * Illustrative 4 × 4 feature map; pooled values are computed below in code.
 */

const MAP = [
  [1, 3, 2, 0],
  [5, 6, 1, 2],
  [0, 2, 8, 4],
  [1, 1, 3, 7],
];
// the same map after the strong "6" moves one pixel up-left (still inside its patch)
const MOVED = [
  [6, 3, 2, 0],
  [5, 1, 1, 2],
  [0, 2, 8, 4],
  [1, 1, 3, 7],
];
const WIN = [
  [0, 0],
  [0, 2],
  [2, 0],
  [2, 2],
] as const;
const patch = (m: number[][], w: number) => {
  const [r, c] = WIN[w]!;
  return [m[r]![c]!, m[r]![c + 1]!, m[r + 1]![c]!, m[r + 1]![c + 1]!];
};
const maxOf = (m: number[][], w: number) => Math.max(...patch(m, w));
const avgOf = (m: number[][], w: number) => patch(m, w).reduce((a, b) => a + b, 0) / 4;

const IX = 80;
const IY = 190;
const C = 90;
const OX = 640;
const OY = 260;
const OC = 110;

const W: Record<number, number[]> = { 0: [-1], 1: [0], 3: [0, 3] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const m = s === 5 ? MOVED : MAP;
  const avg = s === 6;
  const card = s >= 7;
  const w = c.pick(W);

  return (
    <>
      <SceneTitle sub="2 × 2 window, stride 2: keep one number per patch">Max pooling</SceneTitle>

      <Sweep values={w} duration={s === 3 ? 3.6 : 0.6} delay={0.5} ease="inOut">
        {(v) => {
          const k = Math.max(0, Math.min(3, Math.floor(v)));
          const f = Math.max(0, v - k);
          const a = WIN[k]!;
          const b = WIN[Math.min(3, k + 1)]!;
          const wr = a[0] + (b[0] - a[0]) * f;
          const wc = a[1] + (b[1] - a[1]) * f;
          const done = s >= 3 ? Math.floor(v + 0.001) : s >= 2 ? 0 : -1;
          return (
            <Place show={!card}>
              <Label x={IX + 2 * C} y={IY - 32} size="sm" tone="muted">
                {s === 5 ? 'the 6 moved one pixel' : 'feature map (4 × 4)'}
              </Label>
              {m.flatMap((row, r) =>
                row.map((val, col) => {
                  const win = Math.floor(r / 2) * 2 + Math.floor(col / 2);
                  const isMax = !avg && val === maxOf(m, win) && win <= done;
                  const moved = s === 5 && val !== MAP[r]![col];
                  return (
                    <Box key={`${r}${col}`} x={IX + col * C + C / 2} y={IY + r * C + C / 2} w={C - 8} h={C - 8} radius={8} tone={isMax ? 'success' : moved ? 'warning' : 'ink'} fill={isMax ? 'soft' : 'surface'} strokeWidth={isMax ? 'base' : 'hair'} label={String(val)} mono labelSize="md" glow={isMax && win === k && s === 2} glowTone="success" />
                  );
                }),
              )}
              {/* patch borders */}
              <Box x={IX + 2 * C} y={IY + 2 * C} w={4 * C} h={4 * C} radius={10} tone="faint" fill="none" strokeWidth="hair" />
              <Arrow from={[IX + 2 * C, IY]} to={[IX + 2 * C, IY + 4 * C]} tone="faint" head="none" dashed width="hair" />
              <Arrow from={[IX, IY + 2 * C]} to={[IX + 4 * C, IY + 2 * C]} tone="faint" head="none" dashed width="hair" />
              <Box x={IX + (wc + 1) * C} y={IY + (wr + 1) * C} w={2 * C + 6} h={2 * C + 6} radius={12} tone="accent" fill="none" strokeWidth="bold" show={v >= 0 && s <= 3} />

              {/* pooled output */}
              <Label x={OX + OC} y={OY - 40} size="sm" tone={avg ? 'info' : 'success'} show={s >= 1}>
                {avg ? 'average pooling' : 'max pooling (2 × 2)'}
              </Label>
              {[0, 1, 2, 3].map((win) => {
                const on = avg || (s >= 4 ? true : win <= done);
                const val = avg ? avgOf(m, win) : maxOf(m, win);
                return (
                  <Box key={`o${win}`} x={OX + (win % 2) * OC + OC / 2} y={OY + Math.floor(win / 2) * OC + OC / 2} w={OC - 10} h={OC - 10} radius={10} tone={on ? (avg ? 'info' : 'success') : 'faint'} fill={on ? 'soft' : 'none'} dashed={!on} label={on ? String(val) : ''} mono labelSize="md" show={s >= 1} glow={s === 5 && win === 0} glowTone="success" />
                );
              })}
            </Place>
          );
        }}
      </Sweep>

      <Label x={OX + OC} y={560} size="sm" tone="ink" wrap={340} show={s === 3} delay={4.4}>
        4 × 4 → 2 × 2: half the width and height
      </Label>
      <Label x={OX + OC} y={560} size="sm" tone="muted" wrap={340} show={s === 4}>
        no weights: a fixed rule, nothing to learn
      </Label>
      <Label x={OX + OC} y={570} size="sm" tone="success" wrap={340} show={s === 5} delay={0.8}>
        same output: small shifts don’t matter
      </Label>
      <Label x={OX + OC} y={570} size="sm" tone="info" wrap={340} show={s === 6}>
        the mean of each patch: a smoother summary
      </Label>

      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={820} h={360} tone="ink" fill="surface" />
        <Label x={140} y={300} anchor="start" size="sm" tone="success" weight={650}>
          keeps: “the pattern is somewhere in this patch”
        </Label>
        <Label x={140} y={360} anchor="start" size="sm" tone="muted">
          drops: exactly where it was
        </Label>
        <Label x={140} y={430} anchor="start" size="sm" tone="ink">
          smaller maps → less computation
        </Label>
        <Label x={140} y={480} anchor="start" size="sm" tone="ink">
          later filters see a wider area of the image
        </Label>
        <Label x={140} y={530} anchor="start" size="sm" tone="ink">
          tolerant to small shifts
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Keep the strongest',
  steps: [
    { caption: 'A 4 × 4 **feature map**, the output of a convolution filter (illustrative numbers). A big number means the filter’s pattern was found strongly at that spot.', duration: 8500 },
    { caption: '**Max pooling** looks at a 2 × 2 window and replaces it with one number. With **stride 2** the windows do not overlap: the map splits into four patches.', duration: 9000 },
    {
      caption: 'It keeps the **largest** value in the patch: **6**. The other three numbers are dropped.',
      checkpoint: {
        prompt: 'The top-left patch holds 1, 3, 5 and 6. What does max pooling output for it?',
        options: ['15, the sum', '3.75, the average', '6, the largest'],
        answer: 2,
        explanation: 'Max pooling keeps only the maximum of each window: 6.',
      },
      duration: 7500,
    },
    { caption: 'The window jumps to the next patch, then the next. Each keeps its maximum: 6, 2, 2, 8. The 4 × 4 map has become **2 × 2**: half the width and half the height.', duration: 9500 },
    { caption: 'Pooling has **no weights**. It is a fixed rule applied to every channel separately, so it adds nothing to learn, and the number of channels stays the same.', duration: 8500 },
    { caption: 'Now the strong 6 moves one pixel, but stays inside its patch. The pooled output is **unchanged**. Max pooling keeps “the pattern is in this area” and drops its exact position, so small shifts don’t matter.', duration: 11500 },
    { caption: '**Average pooling** keeps the mean of each patch instead: 3.75, 1.25, 1, 5.5. It is a smoother summary. Averaging a whole map into one number per channel is called global average pooling.', duration: 10500 },
    { caption: 'Why pool: smaller maps mean **less computation**, later 3 × 3 filters cover a **wider area** of the original image, and the network becomes tolerant to small shifts.', duration: 9500 },
    { caption: 'Interview answer: max pooling slides a 2 × 2 window with stride 2 over each feature map and keeps the largest value, halving width and height. It has no weights, cuts computation, widens what later layers see and adds tolerance to small shifts.', duration: 11000 },
  ],
  Scene,
});
