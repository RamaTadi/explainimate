'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   normal rows info · real fraud rows danger · synthetic (SMOTE) fraud rows danger, hollow
 *   neighbour lines accent · dropped rows faint
 * Illustrative 2-feature training set: 28 normal, 5 fraud. SMOTE uses k = 2 nearest fraud
 * neighbours; the random fractions r are fixed below so the lesson is reproducible.
 */

type P = readonly [number, number];
const NORMAL: P[] = [[2.6, 5.4], [3.8, 5.9], [6.1, 1.1], [0.6, 8.0], [2.8, 2.6], [9.5, 4.7], [8.0, 4.8], [3.2, 0.8], [4.1, 7.7], [4.5, 8.9], [8.4, 1.4], [1.7, 2.5], [6.1, 3.2], [5.1, 4.0], [5.8, 8.6], [8.2, 9.4], [6.5, 2.0], [4.2, 1.9], [3.1, 7.4], [7.0, 3.5], [2.3, 4.2], [3.3, 9.1], [8.6, 3.9], [4.6, 5.2], [0.7, 6.0], [0.7, 1.0], [6.6, 9.2], [3.8, 3.3]];
const FRAUD: P[] = [[6.0, 6.6], [7.1, 7.7], [7.9, 6.1], [6.5, 5.1], [8.5, 7.6]];
const KEEP = new Set([1, 6, 12, 18, 24]); // undersampling keeps 5 normal rows
const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const NEIGH = FRAUD.map((p, i) =>
  FRAUD.map((q, j) => ({ j, d: dist(p, q) }))
    .filter((o) => o.j !== i)
    .sort((a, b) => a.d - b.d)
    .slice(0, 2)
    .map((o) => o.j),
);
const R = [0.4, 0.75, 0.2, 0.6];
// 4 synthetic points per fraud row: 2 on the line to each of its 2 nearest fraud neighbours
const SYN = FRAUD.flatMap((p, i) =>
  R.map((r, k) => {
    const q = FRAUD[NEIGH[i]![k % 2]!]!;
    return { from: i, to: NEIGH[i]![k % 2]!, pt: [p[0] + r * (q[0] - p[0]), p[1] + r * (q[1] - p[1])] as P };
  }),
);

const px = (x: number) => 90 + x * 56;
const py = (y: number) => 670 - y * 50;
const RX = 700;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const plot = s <= 6;
  const over = s === 1;
  const under = s === 2;
  const smote = s >= 3 && s <= 6;
  const fraudCount = over ? 25 : s >= 5 && s <= 6 ? 5 + SYN.length : 5;
  const normalCount = under ? 5 : 28;
  const first = FRAUD[0]!;
  const demo = SYN[0]!;

  return (
    <>
      <SceneTitle sub="three ways to rebalance the training data">Oversampling, undersampling, SMOTE</SceneTitle>

      <Box x={px(5)} y={py(5)} w={560} h={500} radius={4} fill="none" tone="faint" strokeWidth="hair" show={plot} />

      {NORMAL.map((p, i) => (
        <Box key={`n${i}`} x={px(p[0])} y={py(p[1])} w={20} h={20} radius={10} fill="soft" tone={under && !KEEP.has(i) ? 'faint' : 'info'} opacity={under && !KEEP.has(i) ? 0.2 : smote && s < 5 ? 0.45 : 1} show={plot} delay={i * 0.02} />
      ))}

      {/* oversampling: stacked copies */}
      {FRAUD.map((p, i) =>
        [1, 2, 3, 4].map((k) => (
          <Box key={`copy${i}-${k}`} x={px(p[0]) + k * 5} y={py(p[1]) - k * 5} w={22} h={22} radius={11} fill="solid" tone="danger" opacity={0.55} show={over} delay={0.4 + k * 0.15} />
        )),
      )}
      {FRAUD.map((p, i) => (
        <Label key={`x5${i}`} x={px(p[0]) + 34} y={py(p[1]) - 26} size="xs" mono tone="danger" show={over} delay={1.1}>
          ×5
        </Label>
      ))}

      {/* SMOTE: neighbour lines */}
      {NEIGH.map((ns, i) =>
        ns.map((j) => (
          <Arrow key={`l${i}-${j}`} from={[px(FRAUD[i]![0]), py(FRAUD[i]![1])]} to={[px(FRAUD[j]![0]), py(FRAUD[j]![1])]} head="none" dashed tone="accent" width="hair" trim={0} show={(s >= 3 && s <= 4 && i === 0) || (s >= 5 && s <= 6)} delay={0.3} />
        )),
      )}
      {/* the first synthetic point travels out along its line */}
      <Travel key="demo" path={[[px(first[0]), py(first[1])], [px(demo.pt[0]), py(demo.pt[1])]]} tone="danger" w={22} h={22} duration={1.2} delay={0.4} show={s === 4} glow />
      {SYN.map((o, i) => (
        <Box key={`syn${i}`} x={px(o.pt[0])} y={py(o.pt[1])} w={20} h={20} radius={10} fill="none" tone="danger" strokeWidth="bold" show={s >= 5 && s <= 6} delay={0.2 + i * 0.06} />
      ))}

      {FRAUD.map((p, i) => (
        <Box key={`f${i}`} x={px(p[0])} y={py(p[1])} w={22} h={22} radius={11} fill="solid" tone="danger" show={plot} glow={(s === 3 || s === 4) && i === 0} glowTone="accent" />
      ))}
      <Label x={px(first[0]) - 20} y={py(first[1]) + 34} anchor="end" size="xs" tone="accent" show={s === 3}>
        2 nearest fraud neighbours
      </Label>

      {/* readouts */}
      <Label x={RX} y={200} anchor="start" size="sm" weight={650} tone="info" show={plot}>
        {`normal: ${normalCount}`}
      </Label>
      <Label x={RX} y={240} anchor="start" size="sm" weight={650} tone="danger" show={plot}>
        {`fraud: ${fraudCount}`}
      </Label>
      {(
        [
          [1, 'danger', 'copies add nothing new: the model can memorise these 5 spots'],
          [2, 'danger', 'balanced, but 23 real rows thrown away'],
          [3, 'accent', 'SMOTE: pick a fraud row and its nearest fraud neighbours'],
          [4, 'accent', 'new row = point + r × (neighbour − point), r random in 0..1'],
          [5, 'success', 'new rows spread along the lines between real fraud rows'],
          [6, 'warning', 'training data only, inside each fold; check class overlap'],
        ] as const
      ).map(([step, tone, text]) => (
        <Label key={step} x={RX} y={340} anchor="start" size="sm" tone={tone} wrap={270} show={s === step} delay={0.6}>
          {text}
        </Label>
      ))}
      <Label x={RX} y={480} anchor="start" size="xs" tone="muted" wrap={260} show={s === 6} delay={1}>
        class weights reach a similar effect with no new rows: try them first
      </Label>

      <Box x={500} y={380} w={820} h={200} fill="soft" tone="accent" show={final} />
      <Label x={500} y={335} size="md" wrap={760} show={final}>
        Copy, drop, or interpolate between rare neighbours
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Resample only the training data, and try class weights first.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Copy, drop or invent',
  steps: [
    { caption: 'A training set with two features: 28 normal transactions (blue) and only **5 fraud** (red). The model barely sees fraud, so it learns to ignore it. Let us rebalance the training data three ways.', duration: 10000 },
    { caption: '**Random oversampling** copies each fraud row, here 5 times: 28 normal, 25 fraud. Balanced, but the copies sit on the same 5 spots, so the model can memorise exactly those points: **overfitting**.', duration: 11000 },
    { caption: '**Random undersampling** drops normal rows instead, keeping 5 of 28. Balanced and quick, but 23 real examples are **thrown away**, so the model learns from very little.', duration: 10000 },
    { caption: '**SMOTE**, synthetic minority oversampling, invents new fraud rows. Step 1: take a fraud row and find its **nearest fraud neighbours**, here the 2 closest.', duration: 9500 },
    {
      caption: 'Step 2: place a new point at a random spot **on the line** between the row and one neighbour: point + r × (neighbour − point), with r between 0 and 1. Here r = 0.4.',
      checkpoint: {
        prompt: 'Where does SMOTE put a new synthetic fraud row?',
        options: ['On top of an existing fraud row', 'Somewhere on the line between a fraud row and a nearby fraud row', 'Anywhere at random in the plot'],
        answer: 1,
        explanation: 'SMOTE interpolates: it picks a random point along the segment joining a rare row to one of its nearest rare neighbours, so new rows are similar but not identical.',
      },
      duration: 11000,
    },
    { caption: 'Repeat for every fraud row: 20 new synthetic rows (hollow) now spread along the lines **between** real fraud cases. The model learns a fraud area, not 5 exact dots.', duration: 9500 },
    { caption: 'Two rules. Resample **only training data**, inside each cross-validation round, or synthetic copies of validation rows leak into training. And SMOTE assumes the space between fraud rows is fraud: if classes overlap, it plants fraud among normal rows. Class weights often do the job with no new rows.', duration: 14000 },
    { caption: 'Interview answer: oversampling copies rare rows and risks overfitting, undersampling drops common rows and loses information, SMOTE interpolates new rare rows between nearest rare neighbours. Resample only the training data, and consider class weights first.', duration: 11000 },
  ],
  Scene,
});
