'use client';
import { Arrow, BarChart, Box, Label, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   logits (raw scores) info · probabilities muted, the true token accent
 *   loss danger · gradients warning · improved result success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 *
 * Numbers (checked in Python, illustrative): logits [2.0, 1.5, 0.5, −1.0] →
 * p = [0.532, 0.323, 0.119, 0.026]; loss = −ln 0.323 = 1.13; grad = p − y =
 * [+0.53, −0.68, +0.12, +0.03]. Step of size 1 on the logits → [1.47, 2.18, 0.38, −1.03],
 * p = [0.29, 0.59, 0.10, 0.02], loss 0.53. −ln: 0.9 → 0.11, 0.5 → 0.69, 0.1 → 2.30, 0.01 → 4.61.
 */

const TOK = ['floor', 'mat', 'sofa', 'moon'];
const LOGITS = [2.0, 1.5, 0.5, -1.0];
const LOGITS2 = [1.47, 2.18, 0.38, -1.03];
const P1 = [0.53, 0.32, 0.12, 0.03];
const P2 = [0.29, 0.59, 0.1, 0.02];
const GRAD = [0.53, -0.68, 0.12, 0.03];

const COL = [50, 370, 690];
const CW = 270;
const CY = 270;
const CH = 210;
const BASE = 380; // baseline of the gradient column
const gx = (i: number) => COL[2]! + (CW / 4) * (i + 0.5);

const FORMULA: Record<number, [string, Tone]> = {
  0: ['one logit (raw score) per token in the vocabulary', 'info'],
  1: ['softmax: p = e^logit / sum of all e^logit', 'muted'],
  2: ['loss = −Σ target × log p = −log p(mat) = −log 0.32 ≈ 1.13', 'danger'],
  3: ['confident and wrong → very large loss', 'danger'],
  4: ['gradient on each logit = p − target', 'warning'],
  5: ['logit ← logit − step × gradient · loss 1.13 → 0.53', 'success'],
  6: ['backprop carries the logit gradients to every weight', 'warning'],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const after = s >= 5 && s <= 6;
  const logits = after ? LOGITS2 : LOGITS;
  const probs = after ? P2 : P1;
  const card = s === 7;
  const f = FORMULA[s];
  const showGrad = s >= 4 && s <= 6;

  return (
    <>
      <SceneTitle sub="softmax, −log p(true token), gradient = p − target">Cross-entropy for next-token prediction</SceneTitle>
      <Label x={500} y={176} size="sm" tone="muted" show={!card}>
        {'context: "The cat sat on the"  ·  true next token: mat'}
      </Label>

      <Place opacity={card ? 0.15 : s === 6 ? 0.35 : 1}>
        {/* column 1: logits */}
        <Label x={COL[0]! + CW / 2} y={CY - 42} size="sm" tone="info" weight={650}>
          logits
        </Label>
        <BarChart x={COL[0]!} y={CY} w={CW} h={CH} max={2.4} format={(v) => v.toFixed(2)} bars={TOK.map((t, i) => ({ label: t, value: logits[i]!, tone: 'info' as Tone }))} />

        {/* column 2: probabilities */}
        <Place show={s >= 1}>
          <Label x={COL[1]! + CW / 2} y={CY - 42} size="sm" tone="ink" weight={650}>
            probabilities
          </Label>
          <BarChart x={COL[1]!} y={CY} w={CW} h={CH} max={0.65} format={(v) => v.toFixed(2)} bars={TOK.map((t, i) => ({ label: t, value: probs[i]!, tone: (i === 1 && s >= 2 ? (after ? 'success' : 'accent') : 'muted') as Tone }))} />
        </Place>
        {s === 1 && <Travel path={[[COL[0]! + CW, CY + CH / 2], [COL[1]!, CY + CH / 2]]} tone="info" w={18} h={18} duration={0.6} delay={0.1} absorb />}

        {/* column 3a: one-hot target */}
        <Place show={s >= 2 && s <= 3}>
          <Label x={COL[2]! + CW / 2} y={CY - 42} size="sm" tone="accent" weight={650}>
            target (one-hot)
          </Label>
          {TOK.map((t, i) => (
            <g key={t}>
              <Box x={gx(i)} y={CY + 60} w={56} h={56} label={i === 1 ? '1' : '0'} mono labelSize="sm" tone={i === 1 ? 'accent' : 'faint'} fill={i === 1 ? 'soft' : 'surface'} />
              <Label x={gx(i)} y={CY + 120} size="xs" tone="muted">
                {t}
              </Label>
            </g>
          ))}
        </Place>

        {/* column 3b: gradient arrows on each logit */}
        <Place show={showGrad}>
          <Label x={COL[2]! + CW / 2} y={CY - 42} size="sm" tone="warning" weight={650}>
            gradient · arrow = move
          </Label>
          <line x1={COL[2]!} y1={BASE} x2={COL[2]! + CW} y2={BASE} style={{ stroke: 'var(--c-ink-3)', strokeWidth: 2 }} />
          {TOK.map((t, i) => {
            const move = -GRAD[i]!; // descent goes against the gradient
            const len = Math.max(16, Math.abs(move) * 110);
            const to = BASE - Math.sign(move) * len;
            return (
              <g key={t}>
                <Arrow from={[gx(i), BASE]} to={[gx(i), to]} tone={i === 1 ? 'accent' : 'warning'} width="bold" delay={0.3 + i * 0.15} />
                <Label x={gx(i)} y={BASE + 98} size="xs" mono tone={i === 1 ? 'accent' : 'warning'} weight={650} delay={0.6 + i * 0.15}>
                  {`${GRAD[i]! > 0 ? '+' : '−'}${Math.abs(GRAD[i]!).toFixed(2)}`}
                </Label>
                <Label x={gx(i)} y={BASE + 132} size="xs" tone="muted">
                  {t}
                </Label>
              </g>
            );
          })}
        </Place>
      </Place>

      {/* the loss scale */}
      <Table columns={['p(true)', 'loss']} rows={[['0.9', '0.11'], ['0.5', '0.69'], ['0.1', '2.30'], ['0.01', '4.61']]} x={COL[2]!} y={430} colW={[130, 130]} rowH={44} highlightRows={{ 3: 'danger' }} show={s === 3} stagger={0.2} />

      {/* backprop to the weights */}
      <Place show={s === 6} delay={0.2}>
        <Box x={500} y={600} w={300} h={70} label="all the model's weights" labelSize="sm" tone="warning" fill="soft" />
      </Place>
      {s === 6 && <Travel path={[[gx(1), BASE + 100], [gx(1), 600], [650, 600]]} tone="warning" label="∂loss" size="xs" duration={1} delay={0.4} absorb />}

      {f && <Box key={`f${s}`} x={500} y={s === 3 || s === 6 ? 700 : 640} w={900} h={60} label={f[0]} mono labelSize="sm" tone={f[1]} fill="soft" delay={0.4} glow={s === 2} glowTone="danger" />}

      <Place show={card} delay={0.3}>
        <Box x={500} y={430} w={840} h={270} tone="ink" fill="surface" />
        <Label x={110} y={335} anchor="start" size="sm" weight={650}>
          The LLM training signal
        </Label>
        <Label x={110} y={390} anchor="start" size="sm" tone="info">
          logits → softmax → one probability per token
        </Label>
        <Label x={110} y={440} anchor="start" size="sm" tone="danger">
          loss = −log p(true next token)
        </Label>
        <Label x={110} y={490} anchor="start" size="sm" tone="warning">
          gradient on each logit = p − target
        </Label>
        <Label x={110} y={540} anchor="start" size="sm" tone="muted">
          true token up, confident wrong ones down most
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Cross-entropy over the vocabulary',
  steps: [
    { caption: 'The model has read "The cat sat on the". For every token in its **vocabulary** (here just four, for illustration) it outputs a raw score called a **logit**. Higher means "more likely", but logits are not probabilities yet.', duration: 10500 },
    { caption: '**Softmax** turns the logits into probabilities: exponentiate each one, divide by the total. They are now between 0 and 1 and sum to 1. The model favours **floor** at 0.53.', duration: 9500 },
    { caption: 'The true next token was **mat**. The target is **one-hot**: 1 for mat, 0 for everything else. Cross-entropy multiplies each target by −log p and adds them up, so only mat counts: −log 0.32 ≈ **1.13**.', duration: 12000 },
    { caption: 'The −log makes the loss grow fast as the true token’s probability falls. p = 0.9 costs 0.11, but p = 0.01 costs **4.61**. Being confident and wrong is punished hard.', duration: 10000 },
    {
      caption: 'The slope of this loss for each logit is just **probability − target**. Gradient descent moves against the slope: mat (0.32 − 1 = −0.68) goes **up**, and each wrong token goes **down** by the probability it took. **floor** falls the most.',
      checkpoint: {
        prompt: 'The true token is mat. Which logit does gradient descent push DOWN the most?',
        options: ['floor, the confident wrong guess', 'moon, the least likely token', 'All wrong tokens equally'],
        answer: 0,
        explanation: 'The gradient on a wrong token is its probability minus 0. Floor took 0.53, the most probability, so it is pushed down hardest; moon at 0.03 barely moves.',
      },
      duration: 13000,
    },
    { caption: 'Take one illustrative step. The logits shift, softmax runs again, and **mat** now gets 0.59. The loss falls from 1.13 to **0.53**.', duration: 9000 },
    { caption: 'The logits are computed from the weights, so **backpropagation** carries these logit gradients back to every weight. Real training averages the loss over every position of many sequences (a **batch**) before each update.', duration: 11000 },
    { caption: 'Interview answer: LLMs train with cross-entropy. Softmax turns logits into probabilities; the loss is −log of the true token’s probability; the gradient on each logit is probability minus target, so the true token rises and wrong tokens fall in proportion to their probability.', duration: 11500 },
  ],
  Scene,
});
