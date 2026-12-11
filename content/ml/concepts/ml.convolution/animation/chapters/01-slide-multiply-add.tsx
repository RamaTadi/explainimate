'use client';
import { Box, Label, Place, SceneTitle, Sweep, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input pixels ink (bright pixels shaded) · the sliding window accent
 *   filter weights: −1 info, +1 warning, 0 muted · feature map success (shade = value)
 * Illustrative 5 × 5 image (0 = dark, 1 = bright) with a slanted dark-to-bright edge.
 * Feature map computed below in code: [[1,3,2],[2,2,1],[3,1,0]].
 */

const IMG = [
  [0, 0, 0, 1, 1],
  [0, 0, 0, 1, 1],
  [0, 0, 1, 1, 1],
  [0, 1, 1, 1, 1],
  [0, 1, 1, 1, 1],
];
const K = [
  [-1, 0, 1],
  [-1, 0, 1],
  [-1, 0, 1],
];
const OUT = [0, 1, 2].map((i) => [0, 1, 2].map((j) => K.reduce((acc, row, a) => acc + row.reduce((s, w, b) => s + w * IMG[i + a]![j + b]!, 0), 0)));
const MAX = Math.max(...OUT.flat());

const IX = 60;
const IY = 180;
const C = 70;
const ix = (j: number) => IX + j * C + C / 2;
const iy = (i: number) => IY + i * C + C / 2;
const FX = 560;
const FY = 200;
const FC = 50;
const OX = 700;
const OY = 360;
const OC = 70;
const wTone = (w: number): Tone => (w < 0 ? 'info' : w > 0 ? 'warning' : 'muted');
const wText = (w: number) => (w > 0 ? '+1' : w < 0 ? '−1' : '0');

/** Window position for a (possibly fractional) output index p = 0..8. */
function win(p: number): [number, number] {
  const k = Math.min(8, Math.floor(p));
  const f = p - k;
  const a = [Math.floor(k / 3), k % 3];
  const b = k < 8 ? [Math.floor((k + 1) / 3), (k + 1) % 3] : a;
  return [a[0]! + (b[0]! - a[0]!) * f, a[1]! + (b[1]! - a[1]!) * f];
}

const POS: Record<number, number[]> = { 0: [0], 3: [0, 1], 4: [1, 8] };

function sums(r: number, col: number) {
  const left = [0, 1, 2].map((a) => IMG[r + a]![col]!);
  const right = [0, 1, 2].map((a) => IMG[r + a]![col + 2]!);
  return { left, right, total: right.reduce((x, y) => x + y, 0) - left.reduce((x, y) => x + y, 0) };
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const windowOn = s >= 2 && s <= 4;
  const many = s >= 7;
  const pos = c.pick(POS);
  const showSums = s === 2 || s === 3;
  const here = s === 3 ? sums(0, 1) : sums(0, 0);

  return (
    <>
      <SceneTitle sub="a small filter slides over the image">Convolution</SceneTitle>

      <Place show={!many}>
        <Label x={IX + 2.5 * C} y={IY - 28} size="sm" tone="muted">
          image (0 dark, 1 bright)
        </Label>
        {IMG.flatMap((row, i) =>
          row.map((v, j) => (
            <Box key={`i${i}${j}`} x={ix(j)} y={iy(i)} w={C - 6} h={C - 6} radius={6} tone={v ? 'ink' : 'faint'} fill={v ? 'soft' : 'none'} strokeWidth="hair" label={String(v)} mono labelSize="sm" />
          )),
        )}
      </Place>

      {/* the filter */}
      <Place show={s >= 1 && !many}>
        <Label x={FX + 1.5 * FC} y={FY - 30} size="sm" tone="ink">
          filter (kernel)
        </Label>
        {K.flatMap((row, a) =>
          row.map((w, b) => (
            <Box key={`k${a}${b}`} x={FX + b * FC + FC / 2} y={FY + a * FC + FC / 2} w={FC - 4} h={FC - 4} radius={5} tone={wTone(w)} fill="soft" label={wText(w)} mono labelSize="xs" delay={0.2 + (a * 3 + b) * 0.05} />
          )),
        )}
        <Label x={FX + 3 * FC + 20} y={FY + 1.5 * FC} anchor="start" size="sm" tone="muted" wrap={250} show={s === 1} delay={1}>
          9 weights: dark left, bright right = a vertical edge
        </Label>
      </Place>

      <Sweep values={pos} duration={s === 4 ? 5.5 : 0.9} delay={0.4} ease="inOut">
        {(p) => {
          const [r, col] = win(p);
          return (
            <>
              {/* the sliding window, with the weights it applies */}
              <Place show={windowOn}>
                <Box x={IX + (col + 1.5) * C} y={IY + (r + 1.5) * C} w={3 * C + 4} h={3 * C + 4} radius={10} tone="accent" fill="none" strokeWidth="bold" glow />
                {showSums &&
                  K.flatMap((row, a) =>
                    row.map((w, b) => (
                      <Label key={`w${a}${b}`} x={IX + (col + b) * C + C - 10} y={IY + (r + a) * C + C - 14} anchor="end" size="xs" mono tone={wTone(w)}>
                        {`×${wText(w)}`}
                      </Label>
                    )),
                  )}
              </Place>

              {/* the feature map */}
              <Place show={s >= 2 && !many}>
                <Label x={OX + 1.5 * OC} y={OY - 28} size="sm" tone="success">
                  feature map
                </Label>
                {OUT.flatMap((row, i) =>
                  row.map((v, j) => {
                    const k = i * 3 + j;
                    const on = k <= p + 0.001;
                    return (
                      <Box key={`o${i}${j}`} x={OX + j * OC + OC / 2} y={OY + i * OC + OC / 2} w={OC - 6} h={OC - 6} radius={6} tone={on ? 'success' : 'faint'} fill={on ? 'soft' : 'none'} dashed={!on} opacity={on ? 0.35 + 0.65 * (v / MAX) : 0.6} label={on ? String(v) : ''} mono labelSize="sm" glow={on && s === 5 && v === MAX} glowTone="success" />
                    );
                  }),
                )}
              </Place>
            </>
          );
        }}
      </Sweep>

      {/* the multiply-and-add, worked out from the data */}
      <Place show={showSums} delay={1}>
        <Label x={60} y={600} anchor="start" size="sm" mono tone="info">
          {`left column × −1:  ${here.left.join(' + ')}  → ${here.left.some(Boolean) ? '−' : ''}${here.left.reduce((a, b) => a + b, 0)}`}
        </Label>
        <Label x={60} y={640} anchor="start" size="sm" mono tone="warning">
          {`right column × +1: ${here.right.join(' + ')}  → +${here.right.reduce((a, b) => a + b, 0)}`}
        </Label>
        <Label x={60} y={690} anchor="start" size="sm" mono tone="success" weight={650} delay={1.2}>
          {`sum = ${here.total}`}
        </Label>
      </Place>

      <Label x={500} y={640} size="sm" tone="success" wrap={880} show={s === 5}>
        high along the edge, 0 where the image is flat
      </Label>
      <Label x={500} y={640} size="sm" tone="ink" wrap={880} show={s === 6}>
        the same 9 weights at every position: weight sharing
      </Label>

      {/* many filters → many feature maps (channels) */}
      <Place show={many} delay={0.3}>
        <Box x={400} y={360} w={200} h={200} tone="info" fill="soft" label="" delay={0.6} />
        <Box x={370} y={390} w={200} h={200} tone="warning" fill="soft" label="" delay={0.4} />
        <Box x={340} y={420} w={200} h={200} tone="success" fill="soft" label="map 1" labelSize="sm" delay={0.2} />
        <Label x={560} y={330} anchor="start" size="md" tone="ink" wrap={380}>
          32 filters → 32 feature maps
        </Label>
        <Label x={560} y={420} anchor="start" size="sm" tone="muted" wrap={380}>
          stacked as output channels
        </Label>
        <Label x={500} y={660} size="sm" tone="muted" wrap={880} show={s === 7}>
          each filter learns its own pattern: edges, colour blobs, textures
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Slide, multiply, add',
  steps: [
    { caption: 'A tiny image as numbers: 0 is dark, 1 is bright (illustrative). A slanted edge runs between the dark left side and the bright right side.', duration: 8000 },
    { caption: 'A **filter**, also called a **kernel**, is a small grid of weights. This 3 × 3 one has −1 on its left column and +1 on its right: it looks for dark on the left, bright on the right, a vertical edge.', duration: 11000 },
    { caption: 'Place the filter on the top-left patch. Multiply each pixel by the weight on top of it and add the nine products: 0 + 1 = **1**. That number becomes the first cell of the output.', duration: 11000 },
    {
      caption: 'Slide one pixel right. The left column is all dark and the right column all bright: 0 + 3 = **3**, the strongest response so far.',
      checkpoint: {
        prompt: 'The window moves one pixel right: its left column is 0, 0, 0 and its right column is 1, 1, 1. What number comes out?',
        options: ['0', '1', '3'],
        answer: 2,
        explanation: 'Left column × −1 gives 0, right column × +1 gives 3, middle × 0 gives 0. Sum: 3, a strong edge.',
      },
      duration: 9500,
    },
    { caption: 'Keep sliding, row by row, until the filter has visited every position. The grid of results is the **feature map**.', duration: 9000 },
    { caption: 'Read the map: it is high exactly where the edge runs and **0** in the bottom-right corner, where the patch is flat and the −1s cancel the +1s. The filter marks where its pattern appears.', duration: 10500 },
    { caption: 'The same 9 weights were used at every position: **weight sharing**. So the layer needs few weights, looks only at neighbouring pixels, and finds the pattern anywhere in the image. Backpropagation learns the weights.', duration: 11500 },
    { caption: 'A real layer has many filters, say 32. Each learns its own pattern and produces its own feature map; stacked together they are the layer’s output **channels**.', duration: 9500 },
    { caption: 'Interview answer: a convolution layer slides small learned filters over the input, multiplying each patch by the weights and summing, to produce feature maps that are high where a pattern appears. The weights are shared across positions.', duration: 10500 },
  ],
  Scene,
});
