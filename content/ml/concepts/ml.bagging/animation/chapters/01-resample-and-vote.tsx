'use client';
import { Fragment } from 'react';
import { Arrow, Box, Cells, Dim, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   data rows ink · rows drawn twice warning · models info · vote / average accent
 * Bootstrap samples are fixed illustrative draws (with replacement) from rows A–H.
 */

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const SAMPLES = [
  ['C', 'A', 'F', 'C', 'H', 'B', 'F', 'D'],
  ['B', 'B', 'E', 'G', 'A', 'H', 'D', 'G'],
  ['E', 'A', 'D', 'H', 'H', 'C', 'G', 'A'],
];
const VOTES = ['spam', 'spam', 'not'];
const PRICES = [410, 380, 440];
const CELL = 54;
const GAP = 8;
const OX = 260;
const OY = 210;
const SX = 130;
const ROW_Y = [350, 460, 570];
const MODEL_X = 800;

const repeats = (smp: readonly string[]) => {
  const h: Record<number, Tone> = {};
  smp.forEach((v, i) => {
    if (smp.filter((w) => w === v).length > 1) h[i] = 'warning';
  });
  return h;
};
const missing = (smp: readonly string[]) => ROWS.map((r, i) => (smp.includes(r) ? -1 : i)).filter((i) => i >= 0);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(8);
  const shown = s <= 2 ? 1 : 3;
  const models = c.at(4);
  const vote = c.during(5, 5);
  const regression = c.during(6, 6);

  return (
    <>
      <SceneTitle sub="many datasets from one, by drawing with replacement">Bagging</SceneTitle>

      <Dim when={final} to={0.12}>
        <Cells values={ROWS} x={OX} y={OY} cell={CELL} gap={GAP} indices={false} label="original training rows" dim={s === 2 ? missing(SAMPLES[0]!) : []} />

        {/* sample 1 drawn row by row */}
        {s === 1 &&
          SAMPLES[0]!.map((v, j) => (
            <Travel key={`d${j}`} path={[[cellX(OX, ROWS.indexOf(v), CELL, GAP), OY + 34], [cellX(SX, j, CELL, GAP), ROW_Y[0]! - 34]]} label={v} tone="warning" duration={0.7} delay={0.5 + j * 0.75} absorb />
          ))}

        {SAMPLES.map((smp, k) => (
          <Fragment key={k}>
            <Label x={SX - 40} y={ROW_Y[k]!} anchor="end" size="xs" tone="muted" show={k < shown}>
              {`sample ${k + 1}`}
            </Label>
            <Cells
              values={smp}
              x={SX}
              y={ROW_Y[k]!}
              cell={CELL}
              gap={GAP}
              indices={false}
              highlight={s >= 2 ? repeats(smp) : {}}
              show={k < shown}
              delay={k === 0 && s === 1 ? 1.15 : k * 0.3}
              stagger={k === 0 && s === 1 ? 0.75 : 0.04}
            />
            <Arrow from={[cellX(SX, 7, CELL, GAP) + CELL / 2, ROW_Y[k]!]} to={[MODEL_X - 80, ROW_Y[k]!]} tone="faint" show={models} delay={k * 0.15} />
            <Box x={MODEL_X} y={ROW_Y[k]!} w={150} h={64} label={`tree ${k + 1}`} labelSize="sm" tone="info" show={models} delay={0.3 + k * 0.15} />
            <Label x={MODEL_X + 100} y={ROW_Y[k]!} anchor="start" size="sm" mono tone="info" show={vote} delay={0.2}>
              {VOTES[k]!}
            </Label>
            <Label x={MODEL_X + 100} y={ROW_Y[k]!} anchor="start" size="sm" mono tone="info" show={regression} delay={0.2}>
              {`€${PRICES[k]}k`}
            </Label>
          </Fragment>
        ))}

        <Label x={650} y={ROW_Y[0]!} anchor="start" size="sm" tone="warning" wrap={330} show={s === 2} delay={0.4}>
          C and F drawn twice; E and G never
        </Label>

        {/* the vote */}
        {(vote || regression) &&
          ROW_Y.map((y, k) => (
            <Travel key={`v${k}-${s}`} path={[[MODEL_X, y + 32], [MODEL_X - 130, 680]]} tone="info" w={22} h={22} duration={0.9} delay={0.8 + k * 0.25} absorb />
          ))}
        <Box x={MODEL_X - 160} y={690} w={300} h={56} tone="accent" fill="soft" label={vote ? 'vote: spam (2 of 3)' : 'average: €410k'} labelSize="sm" glow show={vote || regression} delay={1.9} />
        <Label x={330} y={690} size="sm" tone="muted" show={vote || regression}>
          {vote ? 'new email arrives' : 'new house arrives'}
        </Label>

        <Box x={420} y={690} w={780} h={64} fill="soft" tone="success" show={c.during(7, 7)} />
        <Label x={420} y={690} size="sm" wrap={750} show={c.during(7, 7)}>
          each tree overfits differently → the vote cancels it
        </Label>
      </Dim>

      <Box x={500} y={360} w={820} h={180} fill="soft" tone="accent" show={final} />
      <Label x={500} y={315} size="md" wrap={760} show={final}>
        Bootstrap samples → one model each → vote or average
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Different data, different mistakes: variance goes down.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Resample, train, vote',
  steps: [
    { caption: 'One training set: eight rows, A to H. An ensemble needs models that make different mistakes, but we only have this one dataset.', duration: 7500 },
    { caption: 'Make a **bootstrap sample**: pick a row at random, copy it, **put it back**, and repeat eight times. Watch the draws: C comes up, then A, F, C again…', duration: 11000 },
    {
      caption: 'Because rows go back after each draw, C and F appear **twice** while E and G are **missing**. On average about a third of the rows are left out of each sample.',
      checkpoint: {
        prompt: 'Sample 1 has 8 rows drawn from 8 originals. Does it contain every original row?',
        options: ['Yes, all eight', 'No: some repeat, so others are missing'],
        answer: 1,
        explanation: 'Drawing with replacement lets a row be picked again. Every repeat takes a slot, so some originals never get drawn.',
      },
      duration: 9500,
    },
    { caption: 'Repeat to get more samples. Each is a different, plausible version of the dataset, with its own repeats and its own gaps.', duration: 7500 },
    { caption: 'Train one model on each sample, usually a deep decision tree. The trees do not depend on each other, so they can train **in parallel**. Different data gives different trees.', duration: 9000 },
    { caption: 'A new email arrives. Each tree predicts: spam, spam, not spam. The ensemble takes the **majority vote**: spam.', duration: 8500 },
    { caption: 'For a number, such as a house price, the ensemble **averages** instead: €410k, €380k and €440k give €410k.', duration: 7500 },
    { caption: 'Why it works: a deep tree has high variance, it overfits the quirks of its sample. Each sample has different quirks, so the mistakes differ and the vote cancels many. Bias stays about the same.', duration: 10500 },
    { caption: 'Interview answer: bagging (bootstrap aggregating) trains models on samples drawn with replacement and votes or averages them. It mainly reduces variance, so it suits deep trees.', duration: 9000 },
  ],
  Scene,
});
