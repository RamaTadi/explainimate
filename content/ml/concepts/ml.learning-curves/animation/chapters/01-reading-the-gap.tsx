'use client';
import { Fragment } from 'react';
import { Box, Label, LineChart, SceneTitle, Table, defineChapter, useLessonClock, type Series } from '@/lesson';

// Simulation (Python): sine-wave data with noise variance 0.09; models trained on n
// random points, errors = average squared error (train: mean of 400 runs; validation:
// median of 400 runs on 2,000 held-out points). The noise floor is 0.09.
const SIZES = [15, 20, 30, 50, 80, 120, 200, 300];
// high bias: a straight line
const BIAS = { train: [0.24, 0.251, 0.265, 0.271, 0.278, 0.28, 0.284, 0.284], val: [0.319, 0.309, 0.298, 0.292, 0.289, 0.288, 0.286, 0.286] };
// high variance: a degree-9 curve (starts at 30 points; with fewer it is wildly off)
const VAR = { train: [0.062, 0.062, 0.062, 0.072, 0.078, 0.081, 0.085, 0.087], val: [0.177, 0.177, 0.177, 0.114, 0.101, 0.097, 0.093, 0.091] };
const TARGET = 0.1;

const CX = 120;
const CY = 200;
const CW = 500;
const CH = 380;
const L0 = Math.log(15);
const L1 = Math.log(300);
const lx = (n: number) => Math.log(n);
const px = (n: number) => CX + ((lx(n) - L0) / (L1 - L0)) * CW;

/** Points up to size `upTo`, padded with the last visible point so the count stays fixed. */
function upToSize(ys: readonly number[], upTo: number, from = 15) {
  let last: readonly [number, number] = [lx(from), ys[SIZES.indexOf(from)]!];
  return SIZES.map((n, i) => {
    if (n >= from && n <= upTo) last = [lx(n), ys[i]!];
    return n < from ? ([lx(from), ys[SIZES.indexOf(from)]!] as const) : last;
  });
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const variance = s >= 4 && s <= 5;
  const upTo = c.pick<number>({ 0: 15, 1: 50, 3: 300, 4: 50, 5: 300 });
  const data = variance ? VAR : BIAS;
  const from = variance ? 30 : 15;
  const series: Series[] =
    s === 0
      ? [{ id: 'target', points: [[L0, TARGET], [L1, TARGET]], tone: 'success', dashed: true }]
      : [
          { id: 'target', points: [[L0, TARGET], [L1, TARGET]], tone: 'success', dashed: true },
          { id: 'train', points: upToSize(data.train, upTo, from), tone: 'ink' },
          { id: 'val', points: upToSize(data.val, upTo, from), tone: 'info' },
        ];
  const chart = !final && s !== 6;

  return (
    <>
      <SceneTitle sub="error against the amount of training data">Learning curves</SceneTitle>

      <LineChart x={CX} y={CY} w={CW} h={CH} xDomain={[L0, L1]} yDomain={[0, 0.4]} yLabel="error" series={series} draw={false} show={chart} />
      {[15, 30, 50, 120, 300].map((n) => (
        <Label key={n} x={px(n)} y={CY + CH + 28} size="xs" tone="faint" mono show={chart}>
          {String(n)}
        </Label>
      ))}
      <Label x={CX + CW} y={CY + CH + 64} anchor="end" size="xs" tone="faint" show={chart}>
        training examples →
      </Label>

      {[
        { t: 'train', tone: 'ink' as const, x: 120, show: s >= 1 },
        { t: 'validation', tone: 'info' as const, x: 280, show: s >= 1 },
        { t: 'goal', tone: 'success' as const, x: 480, show: true },
      ].map((l) => (
        <Fragment key={l.t}>
          <Box x={l.x + 18} y={690} w={36} h={5} radius={2} fill="solid" tone={l.tone} show={chart && l.show} />
          <Label x={l.x + 46} y={690} anchor="start" size="sm" tone={l.tone} show={chart && l.show}>
            {l.t}
          </Label>
        </Fragment>
      ))}

      <Label x={810} y={240} size="sm" weight={650} tone={variance ? 'info' : 'warning'} show={s >= 1 && s <= 5}>
        {variance ? 'a very flexible curve' : 'a straight line'}
      </Label>
      <Label x={810} y={390} size="sm" wrap={280} show={c.during(1, 1)}>
        Few examples: easy to fit, so training error starts low; validation error starts high
      </Label>
      <Label x={810} y={340} size="sm" wrap={280} tone="warning" show={c.during(2, 2)}>
        both curves flat, close together, above the goal
      </Label>
      <Label x={810} y={340} size="sm" wrap={280} tone="warning" show={c.during(3, 3)}>
        6 times the data: no change. High bias. Fix the model, not the data.
      </Label>
      <Label x={810} y={340} size="sm" wrap={280} tone="info" show={c.during(4, 4)}>
        big gap, validation error still falling
      </Label>
      <Label x={810} y={340} size="sm" wrap={280} tone="success" show={c.during(5, 5)}>
        more data closes the gap and reaches the goal. High variance.
      </Label>

      <Table
        x={135}
        y={240}
        label="what the curves say"
        columns={['curves look like', 'diagnosis', 'next step']}
        colW={[300, 170, 260]}
        rowH={64}
        rows={[
          ['flat, close, high', 'bias', 'fix the model'],
          ['big gap, falling', 'variance', 'more data'],
        ]}
        highlightRows={{ 0: 'warning', 1: 'info' }}
        show={c.during(6, 6)}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={800} show={c.during(6, 6)} delay={0.3}>
        Both curves already at the goal? The model is good enough.
      </Label>

      <Box x={500} y={330} w={800} h={150} fill="soft" tone="accent" show={final} />
      <Label x={500} y={330} size="md" wrap={740} show={final}>
        A learning curve tells you whether more data will help
      </Label>
      <Label x={500} y={500} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Small gap at a high level: bias. Large gap still closing: variance.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Reading the gap',
  steps: [
    { caption: 'Your model misses the **goal** error. Should you spend a month collecting more data? A **learning curve** answers that: train on bigger and bigger slices of the data and plot the errors.', duration: 9000 },
    { caption: 'Two lines. **Training error** starts low, because a few examples are easy to fit, and rises as there are more to fit. **Validation error**, on held-out data, starts high and falls as the model sees more examples.', duration: 10000 },
    { caption: 'For this straight-line model both curves have **flattened**, close together, well above the goal.', duration: 7000 },
    {
      caption: 'Six times more data changes almost nothing. The line cannot bend, so extra examples teach it nothing new. This is **high bias**: change the model or the features instead.',
      checkpoint: {
        prompt: 'Both curves are flat and close together, above the goal. Will collecting 6 times more data help?',
        options: ['Yes, validation error will drop to the goal', 'No, the curves have already met'],
        answer: 1,
        explanation: 'Once training and validation error meet at a plateau, the model has learned all it can. Its limit is its own simplicity.',
      },
      duration: 9500,
    },
    { caption: 'Now a very flexible curve on the same problem. Training error is low but validation error is much higher: a **big gap**, and validation error is still falling.', duration: 8500 },
    { caption: 'Here more data helps. Each new example pins the curve down, so the gap closes and validation error reaches the goal. This is **high variance**.', duration: 8000 },
    { caption: 'So read two things: the **gap** between the curves and whether validation error is **still falling**. Small gap at a high plateau means bias. Big gap that is still closing means variance.', duration: 9500 },
    { caption: 'Interview answer: a learning curve plots training and validation error against training-set size. If they meet high, more data won’t help; if there is a large gap that is still closing, more data or regularization will.', duration: 10000 },
  ],
  Scene,
});
