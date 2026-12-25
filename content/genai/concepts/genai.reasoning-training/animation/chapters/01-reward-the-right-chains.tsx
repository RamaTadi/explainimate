'use client';
import { Box, Label, LineChart, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the model (policy) info · the checker and its answer key warning
 *   right / pushed up success · wrong / pushed down danger · the problem ink
 * Arithmetic checked: 17×20 + 17×4 = 408, 10×24 + 7×24 = 408, 17×25 = 425, 17×20 + 7×4 = 368.
 * The training curves are illustrative shapes, not measurements.
 */

const CHAINS = [
  { k: 'A', t: '17×20 + 17×4 = 340 + 68', ans: '408' },
  { k: 'B', t: '10×24 + 7×24 = 240 + 168', ans: '408' },
  { k: 'C', t: '17×24 ≈ 17×25', ans: '425' },
  { k: 'D', t: '17×20 + 7×4 = 340 + 28', ans: '368' },
];
const RY = (i: number) => 300 + i * 80;
const KEY = '408';
const POLICY: [number, number] = [110, 420];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = s >= 1 && s <= 3;
  const ok = (a: string) => a === KEY;

  return (
    <>
      <SceneTitle sub="try several chains, reinforce the ones that are right">Training reasoning with rewards</SceneTitle>

      <Place show={s <= 3}>
        <Box x={330} y={180} w={560} h={70} label="17 × 24 = ?" mono tone="ink" fill="surface" />
        <Box x={790} y={180} w={300} h={70} label={`answer key: ${KEY}`} labelSize="sm" mono tone="warning" fill="soft" />
        <Box x={POLICY[0]} y={POLICY[1]} w={150} h={100} label="model" sub="= the policy" tone="info" fill="soft" glow={s === 3} glowTone="info" />
      </Place>

      {/* sampled reasoning chains */}
      <Place show={rows}>
        <Label x={715} y={250} size="sm" tone="muted">
          final
        </Label>
        <Label x={810} y={250} size="sm" tone="warning" show={s >= 2}>
          reward
        </Label>
        <Label x={915} y={250} size="sm" tone="muted" show={s >= 3}>
          vs avg
        </Label>
      </Place>
      {CHAINS.map((ch, i) => (
        <Place key={ch.k} show={rows} delay={s === 1 ? 0.5 + i * 0.5 : 0}>
          <Label x={225} y={RY(i)} anchor="start" size="sm" weight={650} tone="info">
            {ch.k}
          </Label>
          <Label x={260} y={RY(i)} anchor="start" size="sm" mono>
            {ch.t}
          </Label>
          <Box x={715} y={RY(i)} w={86} h={50} label={ch.ans} mono labelSize="sm" tone={s >= 2 ? (ok(ch.ans) ? 'success' : 'danger') : 'ink'} fill="soft" />
        </Place>
      ))}
      {s === 1 &&
        CHAINS.map((ch, i) => (
          <Travel
            key={`t-${ch.k}`}
            path={[
              [POLICY[0] + 75, POLICY[1]],
              [205, RY(i)],
            ]}
            tone="info"
            w={20}
            h={20}
            duration={0.5}
            delay={i * 0.5}
            absorb
          />
        ))}
      {CHAINS.map((ch, i) => (
        <Place key={`r-${ch.k}`} show={s >= 2 && rows} delay={s === 2 ? 0.8 + i * 0.4 : 0}>
          <Box x={810} y={RY(i)} w={60} h={50} label={ok(ch.ans) ? '1' : '0'} mono labelSize="sm" tone={ok(ch.ans) ? 'success' : 'danger'} fill="solid" />
        </Place>
      ))}
      <Place show={s === 3}>
        {CHAINS.map((ch, i) => (
          <Label key={`u-${ch.k}`} x={915} y={RY(i)} size="sm" mono weight={650} tone={ok(ch.ans) ? 'success' : 'danger'} delay={0.4 + i * 0.2}>
            {ok(ch.ans) ? '+0.5 ↑' : '−0.5 ↓'}
          </Label>
        ))}
      </Place>
      <Label x={500} y={640} size="sm" tone="warning" wrap={880} show={s === 2} delay={1.6}>
        a program checks: final answer == 408? No human, no judgement call.
      </Label>
      <Label x={500} y={640} size="sm" tone="info" wrap={880} show={s === 3} delay={1.2}>
        average reward 0.5 · raise every token of A and B, lower C and D
      </Label>

      {/* many problems later */}
      <Place show={s === 4}>
        <LineChart
          x={120}
          y={230}
          w={660}
          h={340}
          xDomain={[0, 5]}
          yDomain={[0, 1]}
          xLabel="training steps →"
          yLabel="illustrative"
          series={[
            {
              id: 'acc',
              tone: 'success',
              label: 'accuracy',
              points: [
                [0, 0.3],
                [1, 0.45],
                [2, 0.56],
                [3, 0.63],
                [4, 0.68],
                [5, 0.71],
              ],
            },
            {
              id: 'len',
              tone: 'info',
              dashed: true,
              label: 'thinking length',
              points: [
                [0, 0.12],
                [1, 0.3],
                [2, 0.48],
                [3, 0.65],
                [4, 0.8],
                [5, 0.92],
              ],
            },
          ]}
        />
        <Label x={500} y={660} size="sm" wrap={880} delay={1.2}>
          checking and backtracking emerge: nobody wrote them, they earned reward
        </Label>
      </Place>

      {/* verifiable reward vs a learned reward model */}
      <Place show={s === 5}>
        <Box x={265} y={420} w={430} h={330} tone="muted" fill="surface" />
        <Label x={265} y={295} size="sm" weight={650} tone="muted">
          RLHF reward model
        </Label>
        <Label x={265} y={440} size="sm" wrap={380}>
          a learned model guesses human taste; it can be fooled by answers that only sound good
        </Label>
        <Box x={735} y={420} w={430} h={330} tone="warning" fill="soft" delay={0.4} glow glowTone="warning" />
        <Label x={735} y={295} size="sm" weight={650} tone="warning" delay={0.4}>
          verifiable reward
        </Label>
        <Label x={735} y={440} size="sm" wrap={380} delay={0.4}>
          a program checks correctness: exact maths answer, code passes its tests
        </Label>
      </Place>

      {/* limits */}
      <Place show={s === 6}>
        <Box x={500} y={250} w={860} h={90} tone="warning" fill="soft" />
        <Label x={500} y={250} size="sm" wrap={820}>
          only for tasks with an automatic answer check
        </Label>
        <Box x={500} y={380} w={860} h={110} tone="danger" fill="soft" delay={0.5} />
        <Label x={500} y={380} size="sm" wrap={820} delay={0.5}>
          reward hacking: pleasing the checker without solving, e.g. code that special-cases the tests
        </Label>
        <Box x={500} y={520} w={860} h={110} tone="info" fill="soft" delay={1} />
        <Label x={500} y={520} size="sm" wrap={820} delay={1}>
          starts from a strong pretrained model; rewards sharpen skill it already partly has
        </Label>
      </Place>

      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={335} anchor="start" size="sm" weight={650}>
          Reinforcement learning on verifiable rewards
        </Label>
        <Label x={100} y={390} anchor="start" size="sm" tone="info">
          sample several chains per checkable problem
        </Label>
        <Label x={100} y={440} anchor="start" size="sm" tone="warning">
          reward 1 if a program confirms the answer, else 0
        </Label>
        <Label x={100} y={490} anchor="start" size="sm" tone="success">
          push up chains that beat the group average
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Reward the chains that get it right',
  steps: [
    {
      caption: 'Training starts from a problem with a **checkable** answer: 17 × 24, whose answer key is 408. The model being trained is called the **policy**: it picks each next token.',
      duration: 9500,
    },
    {
      caption: 'The policy writes **four reasoning chains** for the same problem, sampled at a temperature above 0 so each takes a different route.',
      duration: 9000,
    },
    {
      caption: 'A **checker** program compares each final answer with the key. Right scores **1**, wrong scores **0**. This is a **verifiable reward**: an objective check, not an opinion.',
      duration: 10500,
    },
    {
      caption:
        'Each reward is compared with the group average, 0.5. A and B beat it and are **pushed up**; C and D fall short and are **pushed down**. A policy-gradient update changes the probability of every token in each chain.',
      checkpoint: {
        prompt: 'Rewards are A 1, B 1, C 0, D 0, average 0.5. Which chains does the update make more likely?',
        options: ['All four, since the model wrote them', 'A and B, which beat the average', 'Only C and D, to fix their mistakes'],
        answer: 1,
        explanation: 'Chains whose reward is above the group average get a positive push, so their tokens become more likely; below-average chains get a negative push.',
      },
      duration: 13000,
    },
    {
      caption:
        'Repeat over thousands of problems. Accuracy climbs, and so does the length of the thinking. Writing more steps, **checking** and **backtracking** were never taught directly; they win because they reach right answers (illustrative curves).',
      duration: 12500,
    },
    {
      caption:
        'Compare RLHF (reinforcement learning from human feedback): its reward comes from a learned **reward model** of human taste, which can be fooled. A verifiable reward comes from a program that checks correctness.',
      duration: 11000,
    },
    {
      caption:
        'The limits: it needs an automatic answer check, so essays and advice do not fit. The model may **reward-hack** the checker. And it sharpens a strong pretrained model; it does not start from nothing.',
      duration: 11500,
    },
    {
      caption:
        'Interview answer: reasoning models are trained with reinforcement learning on verifiable rewards. Sample several chains per checkable problem, reward the right final answers, and push up chains that beat the group average.',
      duration: 11000,
    },
  ],
  Scene,
});
