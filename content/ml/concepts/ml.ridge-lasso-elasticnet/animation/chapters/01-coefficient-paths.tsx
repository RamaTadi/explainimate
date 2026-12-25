'use client';
import { Arrow, Label, LineChart, Place, SceneTitle, Sweep, Swimlane, Table, Box, alongValue, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson (one tone per feature):
 *   size info · rooms (almost a copy of size) accent · age warning · weak feature success
 *   the penalty cursor and zero line faint / muted
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

// Coefficient paths computed with coordinate descent on illustrative standardized data:
// 60 houses, size and rooms correlated 0.99, true effects size 1, rooms 1, age −1, weak 0.3.
// 25 penalty strengths, log-spaced from 0.01 to 10; Elastic Net uses a 50/50 mix.
type Paths = readonly (readonly number[])[];
const RIDGE: Paths = [
  [1.33, 1.27, 1.22, 1.17, 1.13, 1.09, 1.06, 1.03, 1.01, 0.98, 0.95, 0.92, 0.89, 0.85, 0.8, 0.75, 0.69, 0.62, 0.55, 0.48, 0.41, 0.34, 0.28, 0.22, 0.18],
  [0.65, 0.71, 0.76, 0.8, 0.84, 0.87, 0.88, 0.9, 0.9, 0.9, 0.89, 0.88, 0.85, 0.82, 0.78, 0.74, 0.68, 0.61, 0.55, 0.47, 0.4, 0.34, 0.28, 0.22, 0.18],
  [-0.94, -0.93, -0.93, -0.93, -0.92, -0.91, -0.9, -0.89, -0.87, -0.85, -0.82, -0.78, -0.74, -0.69, -0.63, -0.57, -0.51, -0.44, -0.38, -0.32, -0.26, -0.21, -0.17, -0.13, -0.1],
  [0.31, 0.31, 0.31, 0.31, 0.3, 0.3, 0.3, 0.3, 0.3, 0.29, 0.29, 0.28, 0.27, 0.26, 0.25, 0.23, 0.22, 0.2, 0.17, 0.15, 0.13, 0.11, 0.09, 0.07, 0.06],
];
const LASSO: Paths = [
  [1.91, 1.91, 1.91, 1.91, 1.91, 1.91, 1.92, 1.92, 1.92, 1.89, 1.86, 1.81, 1.75, 1.66, 1.54, 1.37, 1.14, 0.81, 0.37, 0, 0, 0, 0, 0, 0],
  [0.08, 0.08, 0.07, 0.07, 0.06, 0.05, 0.03, 0.01, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [-0.94, -0.93, -0.93, -0.92, -0.92, -0.91, -0.89, -0.88, -0.86, -0.83, -0.79, -0.74, -0.67, -0.57, -0.45, -0.28, -0.05, 0, 0, 0, 0, 0, 0, 0, 0],
  [0.29, 0.29, 0.29, 0.28, 0.28, 0.27, 0.26, 0.24, 0.22, 0.19, 0.16, 0.11, 0.04, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];
const ENET: Paths = [
  [1.49, 1.42, 1.36, 1.29, 1.24, 1.18, 1.14, 1.09, 1.06, 1.02, 0.99, 0.95, 0.91, 0.86, 0.81, 0.74, 0.66, 0.55, 0.44, 0.31, 0.16, 0.01, 0, 0, 0],
  [0.5, 0.56, 0.62, 0.68, 0.73, 0.78, 0.81, 0.84, 0.86, 0.86, 0.86, 0.85, 0.83, 0.8, 0.76, 0.7, 0.63, 0.53, 0.42, 0.29, 0.15, 0, 0, 0, 0],
  [-0.94, -0.93, -0.93, -0.92, -0.92, -0.91, -0.9, -0.88, -0.86, -0.84, -0.8, -0.76, -0.71, -0.64, -0.56, -0.47, -0.36, -0.23, -0.1, 0, 0, 0, 0, 0, 0],
  [0.3, 0.3, 0.3, 0.3, 0.29, 0.29, 0.28, 0.27, 0.26, 0.25, 0.23, 0.21, 0.18, 0.14, 0.09, 0.03, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];
const FEATURES = [
  { name: 'size', tone: 'info' as const },
  { name: 'rooms', tone: 'accent' as const },
  { name: 'age', tone: 'warning' as const },
  { name: 'weak', tone: 'success' as const },
];
const N = 24; // last index

const PX = 80;
const PY = 200;
const PW = 470;
const PH = 400;
const YD = [-1.1, 2.0] as const;
const sx = (i: number) => PX + (i / N) * PW;
const sy = (v: number) => PY + PH - ((v - YD[0]) / (YD[1] - YD[0])) * PH;

const RX = 600;
const RW = 360;

function cut(path: readonly number[], v: number): (readonly [number, number])[] {
  const pts: (readonly [number, number])[] = [];
  for (let i = 0; i <= Math.floor(v); i++) pts.push([i, path[i]!]);
  if (v < N && v > Math.floor(v)) pts.push([v, alongValue(path, v)]);
  return pts;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const model = c.pick<{ name: string; paths: Paths; sub: string } | null>({
    0: null,
    1: { name: 'Ridge (L2)', paths: RIDGE, sub: 'shrinks, never exactly 0' },
    2: { name: 'Lasso (L1)', paths: LASSO, sub: 'drops weights to exactly 0' },
    4: { name: 'Elastic Net (L1 + L2)', paths: ENET, sub: 'keeps twins together' },
    5: null,
  });
  const sweep = s === 1 || s === 2 || s === 4 ? [0, N] : model ? [N] : [0];
  const chart = s <= 4;
  return (
    <>
      <SceneTitle sub="turn the penalty up and watch every weight">Ridge, Lasso and Elastic Net</SceneTitle>

      <Place show={chart}>
        <LineChart series={[]} x={PX} y={PY} w={PW} h={PH} xDomain={[0, N]} yDomain={YD} xLabel="penalty strength λ → (log scale)" yLabel="weight" />
        <Arrow from={[PX, sy(0)]} to={[PX + PW, sy(0)]} tone="faint" head="none" dashed width="hair" draw={false} />
        <Label x={PX - 12} y={sy(0)} anchor="end" size="xs" tone="faint">
          0
        </Label>
      </Place>

      <Sweep values={sweep} duration={7} delay={0.6} ease="linear">
        {(v) => (
          <>
            {model && chart && (
              <LineChart
                series={model.paths.map((p, k) => ({ id: FEATURES[k]!.name, points: cut(p, v), tone: FEATURES[k]!.tone }))}
                x={PX}
                y={PY}
                w={PW}
                h={PH}
                xDomain={[0, N]}
                yDomain={YD}
                draw={false}
              />
            )}
            <Arrow from={[sx(v), PY]} to={[sx(v), PY + PH]} tone="muted" head="none" width="hair" draw={false} show={!!model && chart} />
            <Place show={chart}>
              <Swimlane x={RX} y={130} w={RW} h={560} title={model ? model.name : 'four features'} sub={model ? model.sub : 'all standardized first'} tone="ink" active={!!model} />
              {FEATURES.map((f, k) => {
                const w = model ? alongValue(model.paths[k]!, v) : null;
                const zero = w !== null && Math.abs(w) < 0.005;
                return (
                  <Label key={f.name} x={RX + 30} y={290 + k * 60} anchor="start" size="sm" mono tone={zero ? 'faint' : f.tone} weight={650}>
                    {w === null ? f.name : `${f.name.padEnd(6)} ${zero ? '0 (dropped)' : w.toFixed(2)}`}
                  </Label>
                );
              })}
            </Place>
          </>
        )}
      </Sweep>
      <Label x={RX + RW / 2} y={570} size="sm" tone="muted" wrap={RW - 40} show={s === 0}>
        size and rooms: almost the same information (correlation 0.99)
      </Label>
      <Label x={RX + RW / 2} y={570} size="sm" tone="accent" wrap={RW - 40} show={s === 3}>
        Lasso kept size and dropped its twin, rooms
      </Label>
      <Label x={500} y={720} size="sm" tone="info" wrap={940} show={s === 1} delay={7.6}>
        the twins share the credit; every weight shrinks, none hits 0
      </Label>
      <Label x={500} y={720} size="sm" tone="success" wrap={940} show={s === 2} delay={7.6}>
        rooms, then weak, then age, then size: each lands on exactly 0
      </Label>
      <Label x={500} y={720} size="sm" tone="accent" wrap={940} show={s === 4} delay={7.6}>
        weak and age are dropped; size and rooms stay or go together
      </Label>

      {/* choosing */}
      <Table
        columns={['use', 'when']}
        rows={[
          ['Ridge', 'many features help a little'],
          ['Lasso', 'only a few should matter'],
          ['Elastic Net', 'many correlated features'],
        ]}
        x={110}
        y={200}
        colW={[230, 550]}
        rowH={68}
        show={s === 5}
        stagger={0.25}
      />
      <Place show={s === 5} delay={1}>
        <Box x={500} y={560} w={780} h={110} tone="accent" fill="soft" />
        <Label x={500} y={540} size="sm" weight={650}>
          standardize features first
        </Label>
        <Label x={500} y={580} size="sm" tone="muted">
          pick λ (and the mix) by cross-validation
        </Label>
      </Place>

      <Place show={s === 6} delay={0.3}>
        <Box x={500} y={420} w={820} h={260} tone="ink" fill="surface" />
        <Label x={120} y={340} anchor="start" size="sm" weight={650}>
          As the penalty grows:
        </Label>
        <Label x={120} y={390} anchor="start" size="sm" tone="info">
          Ridge shrinks every weight smoothly, keeps them all
        </Label>
        <Label x={120} y={435} anchor="start" size="sm" tone="success">
          Lasso drops features to exactly 0, one twin at random
        </Label>
        <Label x={120} y={480} anchor="start" size="sm" tone="accent">
          Elastic Net drops weak features, keeps groups together
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Coefficient paths',
  steps: [
    { caption: 'Four features predict house prices: size, rooms, age and a weak feature. Size and rooms are almost the same information. Features are first **standardized** (rescaled to the same spread), so one penalty treats them fairly. We will turn the penalty λ up and track every weight: a **coefficient path**.', duration: 13000 },
    { caption: '**Ridge** (L2). As λ grows, every weight shrinks **smoothly** toward zero. Size and rooms end up sharing the credit almost equally. Even at the strongest penalty, **no weight is exactly zero**: Ridge keeps every feature.', duration: 12500 },
    {
      caption: '**Lasso** (L1). Weights hit **exactly zero** one after another: rooms first, then the weak feature, then age, and size last. The model gets smaller as λ grows. This is built-in feature selection.',
      checkpoint: {
        prompt: 'Switch from Ridge to Lasso and turn the penalty up. What happens to the weak feature\'s weight?',
        options: ['It reaches exactly 0 and stays there', 'It shrinks but never reaches 0', 'It grows to make up for the penalty'],
        answer: 0,
        explanation: 'The L1 penalty pulls with a constant force, so once a weight is small it is pushed all the way to 0. Ridge\'s pull fades near zero, so it never lands there.',
      },
      duration: 12500,
    },
    { caption: 'Look at the twins. Lasso gave almost everything to size and **dropped rooms** early. With nearly identical features it tends to keep **one** and zero the rest, and which one can flip with a small change in the data.', duration: 11000 },
    { caption: '**Elastic Net** mixes both penalties. It still drops the weak feature and then age to zero, but the L2 part makes the twins **share** the weight and leave together. You get sparsity without arbitrary picks among correlated features.', duration: 12500 },
    { caption: 'In practice: standardize the features, then choose λ, and for Elastic Net the L1/L2 mix, by **cross-validation**. Ridge when many features each help a little; Lasso when you expect only a few to matter or want a small model; Elastic Net when many features are correlated.', duration: 13000 },
    { caption: 'Interview answer: Ridge shrinks all coefficients smoothly and keeps every feature; Lasso drives some to exactly zero, so it selects features, but picks one of a correlated group arbitrarily; Elastic Net combines them, dropping weak features while keeping correlated ones together. Tune λ by cross-validation.', duration: 12500 },
  ],
  Scene,
});
