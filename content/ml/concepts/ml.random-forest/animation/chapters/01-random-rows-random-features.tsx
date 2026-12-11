'use client';
import { Fragment } from 'react';
import { Arrow, Box, Dim, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   features (chips) muted → accent when offered to a split · trees info
 *   look-alike trees warning · new example / votes warning · forest answer success
 * Illustrative features, splits and votes.
 */

const FEATURES = ['size', 'rooms', 'age', 'distance'];
const CHIP_X = [230, 410, 590, 770];
const TREES = [
  { x: 190, offered: ['rooms', 'age'], root: 'rooms ≥ 4?', vote: 'expensive', price: 430 },
  { x: 500, offered: ['size', 'distance'], root: 'size > 100?', vote: 'expensive', price: 390 },
  { x: 810, offered: ['age', 'distance'], root: 'distance < 1 km?', vote: 'cheap', price: 320 },
] as const;
const ROOT_Y = 350;
const KID_Y = 460;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(8);
  const randomised = (k: number) => (k === 0 ? s >= 2 : s >= 3);
  const offering = (k: number) => (k === 0 ? s === 2 : s === 3);
  const lookalike = c.during(0, 1);
  const vote = c.during(5, 5);
  const avg = c.during(6, 6);

  return (
    <>
      <SceneTitle sub="bagged trees that may only use some features per split">Random forest</SceneTitle>

      <Dim when={final} to={0.12}>
        {/* feature chips */}
        {FEATURES.map((f, i) => {
          const lit = TREES.some((t, k) => offering(k) && (t.offered as readonly string[]).includes(f));
          return (
            <Box key={f} x={CHIP_X[i]!} y={200} w={150} h={50} radius={25} label={f} labelSize="sm" tone={lit ? 'accent' : f === 'size' && lookalike ? 'warning' : 'muted'} fill={lit ? 'soft' : 'surface'} glow={lit} />
          );
        })}
        <Label x={500} y={258} size="xs" tone="warning" show={c.during(1, 1)}>
          size is the strongest feature
        </Label>
        <Label x={500} y={258} size="xs" tone="accent" show={c.during(2, 3)}>
          random subset offered to this split
        </Label>

        {TREES.map((t, k) => {
          const rand = randomised(k);
          const label = rand ? t.root : 'size > 100?';
          return (
            <Fragment key={k}>
              <Dim when={s === 2 && k > 0} to={0.3}>
                <Box x={t.x} y={ROOT_Y} w={240} h={60} label={label} labelSize="sm" tone={lookalike ? 'warning' : 'info'} glow={offering(k)} delay={k * 0.1} />
                <Arrow from={[t.x, ROOT_Y + 30]} to={[t.x - 60, KID_Y - 22]} head="none" tone="faint" trim={0} />
                <Arrow from={[t.x, ROOT_Y + 30]} to={[t.x + 60, KID_Y - 22]} head="none" tone="faint" trim={0} />
                <Box x={t.x - 60} y={KID_Y} w={90} h={44} label="…" labelSize="sm" tone="info" />
                <Box x={t.x + 60} y={KID_Y} w={90} h={44} label="…" labelSize="sm" tone="info" />
                <Label x={t.x} y={530} size="xs" tone="accent" show={rand && s <= 3}>
                  {`offered: ${t.offered.join(', ')}`}
                </Label>
                <Label x={t.x} y={ROOT_Y - 50} size="xs" tone="muted">
                  {`tree ${k + 1}`}
                </Label>
                <Label x={t.x} y={540} size="xs" tone="accent" show={c.during(4, 4)} delay={0.2 + k * 0.1}>
                  {'random rows\n+ random features'}
                </Label>
                <Label x={t.x} y={560} size="sm" weight={650} mono tone="warning" show={vote} delay={1.4 + k * 0.2}>
                  {t.vote}
                </Label>
                <Label x={t.x} y={560} size="sm" weight={650} mono tone="warning" show={avg} delay={1.4 + k * 0.2}>
                  {`€${t.price}k`}
                </Label>
              </Dim>
              {(vote || avg) && <Travel key={`h${k}-${s}`} path={[[t.x - 130, 285], [t.x, ROOT_Y - 32]]} tone="warning" label="new" duration={1.2} delay={0.2 + k * 0.15} absorb />}
              {(vote || avg) && <Travel key={`v${k}-${s}`} path={[[t.x, 580], [500, 660]]} tone="warning" w={22} h={22} duration={0.8} delay={2.2 + k * 0.2} absorb />}
            </Fragment>
          );
        })}

        <Label x={500} y={600} size="sm" tone="warning" wrap={700} show={c.during(1, 1)} delay={0.3}>
          every tree asks the same first question → similar trees, similar mistakes
        </Label>
        <Box x={500} y={680} w={420} h={60} tone="success" fill="soft" label={vote ? 'forest: expensive (2 of 3)' : 'forest: average €380k'} labelSize="sm" glow glowTone="success" show={vote || avg} delay={3} />

        <Box x={500} y={640} w={800} h={130} fill="soft" tone="success" show={c.during(7, 7)} />
        <Label x={500} y={640} size="sm" wrap={760} lineHeight={1.45} show={c.during(7, 7)}>
          {'more trees: steadier, no extra overfitting\nfewer features per split: more different, each weaker'}
        </Label>
      </Dim>

      <Box x={500} y={360} w={820} h={180} fill="soft" tone="accent" show={final} />
      <Label x={500} y={315} size="md" wrap={760} show={final}>
        Random rows + random features per split → different trees
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Different trees make different mistakes, so the vote cancels more.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Random rows, random features',
  steps: [
    { caption: 'Start from bagging: three deep trees, each trained on its own bootstrap sample of houses. Look at their first questions: all three ask about **size**.', duration: 8500 },
    { caption: 'Size is the strongest feature, so every tree grabs it first. The trees look alike and make **similar mistakes**, and shared mistakes do not cancel in a vote.', duration: 9000 },
    { caption: 'The random forest twist: at **every split**, a tree may only choose among a **random subset** of features. Tree 1 is offered rooms and age, so its best first question is "rooms ≥ 4?".', duration: 10500 },
    { caption: 'Tree 2 is offered size and distance and picks size. Tree 3 gets age and distance and picks distance. A fresh subset is drawn at every split, so the trees now **differ**.', duration: 10000 },
    { caption: 'So each tree gets **random rows** (a bootstrap sample) and **random features** (per split). Trees are grown deep; their errors are less alike, so the vote cancels more of them.', duration: 10000 },
    {
      caption: 'A new house goes down every tree. Two trees say expensive, one says cheap. The forest\'s answer is the **majority**: expensive.',
      checkpoint: {
        prompt: 'Trees vote expensive, expensive, cheap. What does the forest predict?',
        options: ['cheap', 'expensive', 'no answer: the trees disagree'],
        answer: 1,
        explanation: 'For classification the forest takes the majority vote of its trees: 2 of 3 say expensive.',
      },
      duration: 9000,
    },
    { caption: 'For a number, the forest **averages** the trees instead: €430k, €390k and €320k give about €380k.', duration: 7000 },
    { caption: 'Two main knobs. More trees make the answer steadier and do not cause extra overfitting, they only cost time. Fewer features per split make trees more different but each weaker.', duration: 10000 },
    { caption: 'Interview answer: a random forest trains many deep trees on bootstrap samples, with a random subset of features at each split, then votes or averages. Feature randomness decorrelates the trees, so averaging cuts variance more than bagging.', duration: 11000 },
  ],
  Scene,
});
