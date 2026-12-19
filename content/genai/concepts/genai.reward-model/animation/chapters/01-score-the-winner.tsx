'use client';
import { Arrow, Box, Label, LineChart, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   chosen (preferred) answer success · rejected answer danger
 *   reward model info · loss warning · the human label muted
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 *
 * Numbers (checked in Python, illustrative scores): P(chosen wins) = sigmoid(r_chosen − r_rejected).
 * Before: r_A = 0.3, r_B = 0.8 → diff −0.5 → P = 0.38 → loss = −ln 0.38 = 0.97.
 * After:  r_A = 2.1, r_B = −0.4 → diff 2.5 → P = 0.92 → loss 0.08.
 */

const SIG: [number, number][] = Array.from({ length: 33 }, (_, i) => {
  const d = -4 + i * 0.25;
  return [d, 1 / (1 + Math.exp(-d))];
});
// chart geometry for the sigmoid
const LX = 560;
const LY = 230;
const LW = 380;
const LH = 260;
const Y0 = 450; // zero line of the score bars
const K = 85; // pixels per score unit
const pt = (d: number): [number, number] => [LX + ((d + 4) / 8) * LW, LY + LH - (1 / (1 + Math.exp(-d))) * LH];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const record = s === 0;
  const model = s === 1;
  const scores = s >= 2 && s <= 5;
  const trained = s === 5;
  const proxy = s === 6;
  const card = s === 7;
  const rA = trained ? 2.1 : 0.3;
  const rB = trained ? -0.4 : 0.8;
  const d = rA - rB;
  const P = trained ? '0.92' : '0.38';
  const loss = trained ? '0.08' : '0.97';

  return (
    <>
      <SceneTitle sub="score the preferred answer higher">Training a reward model</SceneTitle>

      {/* one preference record */}
      <Place show={record}>
        <Label x={500} y={200} size="sm" tone="muted">
          one record of preference data
        </Label>
        <Box x={500} y={270} w={800} h={64} label="prompt: Explain recursion to a beginner" labelSize="sm" tone="ink" fill="surface" delay={0.2} />
        <Box x={500} y={380} w={800} h={90} tone="success" fill="soft" tag="chosen" delay={0.6} />
        <Label x={500} y={380} size="sm" wrap={760} delay={0.6}>
          A: A function that calls itself, like nested dolls: each opens a smaller one.
        </Label>
        <Box x={500} y={500} w={800} h={70} label="B: Recursion: see recursion." labelSize="sm" tone="danger" fill="soft" tag="rejected" delay={1} />
        <Label x={500} y={620} size="sm" tone="muted" wrap={820} delay={1.5}>
          tens of thousands of these; a ranking of 4 answers gives 6 such pairs
        </Label>
      </Place>

      {/* the model: an LLM with a one-number output */}
      <Place show={model}>
        <Box x={190} y={400} w={260} h={90} label="prompt + answer" labelSize="sm" tone="ink" fill="surface" />
        <Arrow from={[322, 400]} to={[398, 400]} tone="faint" draw={false} />
        <Box x={540} y={400} w={270} h={150} label="LLM" sub="(often the tuned model)" labelSize="sm" tone="info" fill="soft" />
        <Arrow from={[677, 400]} to={[753, 400]} tone="info" draw={false} delay={0.6} />
        <Box x={850} y={400} w={180} h={90} label="2.1" mono labelSize="md" tone="info" fill="soft" glow glowTone="info" delay={0.9} tag="score" />
        <Label x={540} y={560} size="sm" tone="muted" wrap={760} delay={1.3}>
          the next-token output is replaced by a single number: the reward
        </Label>
      </Place>

      {/* scores, the win probability, the loss */}
      <Place show={scores}>
        <Label x={250} y={200} size="sm" weight={650} tone="info">
          reward model scores
        </Label>
        <line x1={80} y1={Y0} x2={420} y2={Y0} style={{ stroke: 'var(--c-ink-3)', strokeWidth: 2 }} />
        {(
          [
            ['A chosen', rA, 'success', 175],
            ['B rejected', rB, 'danger', 335],
          ] as [string, number, Tone, number][]
        ).map(([n, v, tone, x]) => (
          <g key={n}>
            <Box x={x} y={Y0 - (v * K) / 2} w={90} h={Math.max(4, Math.abs(v) * K)} tone={tone} fill="solid" radius={4} />
            <Label x={x} y={v >= 0 ? Y0 - v * K - 22 : Y0 - v * K + 22} size="sm" mono tone={tone} weight={650}>
              {v.toFixed(1)}
            </Label>
            <Label x={x} y={Y0 + (v < 0 ? -26 : 30)} size="xs" tone="muted">
              {n}
            </Label>
          </g>
        ))}
      </Place>
      <Place show={s >= 3 && s <= 5}>
        <LineChart x={LX} y={LY} w={LW} h={LH} xDomain={[-4, 4]} yDomain={[0, 1]} xLabel="score(A) − score(B)" yLabel="P(A wins)" draw={false} series={[{ id: 'sig', points: SIG, tone: 'muted', label: '' }]} />
        <circle cx={pt(d)[0]} cy={pt(d)[1]} r={11} style={{ fill: 'var(--c-accent)', transition: 'all 0.8s' }} />
      </Place>
      <Place show={s >= 3 && s <= 5} delay={0.4}>
        <Box key={`f${trained}`} x={500} y={610} w={860} h={64} label={`P(A wins) = sigmoid(${rA.toFixed(1)} − ${rB < 0 ? `(−${Math.abs(rB).toFixed(1)})` : rB.toFixed(1)}) = ${P}`} mono labelSize="sm" tone="info" fill="soft" />
      </Place>
      <Place show={s >= 4 && s <= 5} delay={0.6}>
        <Box key={`l${trained}`} x={500} y={690} w={860} h={56} label={`loss = −log ${P} = ${loss}`} mono labelSize="sm" tone={trained ? 'success' : 'warning'} fill="soft" glow={s === 4} glowTone="warning" />
      </Place>
      {s === 4 && (
        <>
          <Travel path={[[255, 440], [255, 300]]} tone="success" label="up" size="xs" duration={0.9} delay={1.2} />
          <Travel path={[[430, 300], [430, 440]]} tone="danger" label="down" size="xs" duration={0.9} delay={1.2} />
        </>
      )}

      {/* a proxy, not the truth */}
      <Place show={proxy}>
        <Box x={270} y={330} w={420} h={130} tone="ink" fill="surface" tag="only differences matter" />
        <Label x={270} y={330} size="sm" wrap={380}>
          A 2.1 vs B −0.4 and A 12.1 vs B 9.6 mean the same thing
        </Label>
        <Box x={730} y={330} w={420} h={130} tone="danger" fill="soft" tag="it is a proxy" delay={0.6} />
        <Label x={730} y={330} size="sm" wrap={380} delay={0.6}>
          if raters liked long answers, it rewards length itself
        </Label>
        <Box x={500} y={560} w={880} h={110} tone="info" fill="soft" delay={1.2} tag="the check" />
        <Label x={500} y={560} size="sm" wrap={820} delay={1.2}>
          measure how often it agrees with humans on held-out pairs, and probe for shortcuts such as length
        </Label>
      </Place>

      <Place show={card} delay={0.3}>
        <Box x={500} y={430} w={840} h={270} tone="ink" fill="surface" />
        <Label x={110} y={335} anchor="start" size="sm" weight={650}>
          Reward model in one breath
        </Label>
        <Label x={110} y={390} anchor="start" size="sm" tone="muted">
          data: prompt, chosen answer, rejected answer
        </Label>
        <Label x={110} y={440} anchor="start" size="sm" tone="info">
          model: an LLM that outputs one score
        </Label>
        <Label x={110} y={490} anchor="start" size="sm" tone="warning">
          loss = −log sigmoid(score chosen − score rejected)
        </Label>
        <Label x={110} y={540} anchor="start" size="sm" tone="danger">
          a proxy for human taste: check it, it can be gamed
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Learning to score the preferred answer higher',
  steps: [
    { caption: 'A **reward model** is trained on **preference data**. Each record holds a prompt, the answer a human **chose** and the one they **rejected**. If a rater ranks four answers instead, that ranking is split into six such pairs.', duration: 11000 },
    { caption: 'The model itself is usually an LLM, often a copy of the instruction-tuned model, with one change: instead of predicting the next token, it outputs **a single number**, the score (also called the reward).', duration: 10500 },
    { caption: 'Before training, its scores are unreliable. It gives the chosen answer A a 0.3 and the rejected answer B a 0.8: the wrong order (illustrative scores).', duration: 8500 },
    { caption: 'Only the **difference** of the two scores matters. The **sigmoid** function, an S-shaped curve from 0 to 1, turns it into the probability that A beats B: sigmoid(0.3 − 0.8) = **0.38**. The human said A, so this is a poor prediction.', duration: 12500 },
    {
      caption: 'The loss is −log of that probability: **0.97**. Gradient descent lowers it by pushing the chosen score **up** and the rejected score **down**, widening the gap.',
      checkpoint: {
        prompt: 'The model gave the chosen answer 0.3 and the rejected answer 0.8. What does a training step do?',
        options: ['Raise both scores', 'Raise the chosen score and lower the rejected one', 'Lower the chosen score so it matches'],
        answer: 1,
        explanation: 'The loss depends only on the gap (chosen minus rejected). Raising A and lowering B widens the gap in the human\'s favour, so the loss falls.',
      },
      duration: 11000,
    },
    { caption: 'After training on many pairs, A scores 2.1 and B scores −0.4. The model now predicts the human choice with probability 0.92, and the loss is just 0.08.', duration: 9500 },
    { caption: 'Two cautions. The scores are only meaningful **relative** to each other. And the reward model is a **proxy**: it learns whatever patterns the raters\' choices contain, including shortcuts like "longer is better". Check it on held-out pairs before trusting it.', duration: 13000 },
    { caption: 'Interview answer: a reward model is an LLM with a single-score output, trained on pairs of chosen and rejected answers. Its loss, −log sigmoid(score chosen − score rejected), pushes preferred answers above rejected ones. It is a proxy for human judgment.', duration: 11500 },
  ],
  Scene,
});
