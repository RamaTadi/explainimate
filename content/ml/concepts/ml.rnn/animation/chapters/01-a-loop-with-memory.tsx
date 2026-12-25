'use client';
import { Arrow, Box, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the RNN cell (always the same weights) info · input words warning
 *   hidden state h (the memory) accent · output success
 * Toy numbers: one number per word and a one-number hidden state, W_x = 0.8, W_h = 0.5, b = 0.
 * h_t = tanh(0.8·x_t + 0.5·h_(t−1)) computed below: 0, 0.16, 0.08, 0.69.
 */

const WORDS = [
  { w: 'the', x: 0 },
  { w: 'movie', x: 0.2 },
  { w: 'was', x: 0 },
  { w: 'great', x: 1 },
];
const WX = 0.8;
const WH = 0.5;
const H: number[] = [];
WORDS.reduce((h, { x }) => {
  const next = Math.tanh(WX * x + WH * h);
  H.push(next);
  return next;
}, 0);
const f2 = (v: number) => v.toFixed(2).replace(/\.?0+$/, '') || '0';

const CY = 390;
const CX = (i: number) => 170 + i * 210;
const CW = 130;
const WY = 590;

/** Step at which word i has been read (unrolled view). */
const READ_AT = [2, 3, 3, 4];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rolled = s === 0;
  const unrolled = s >= 1 && s <= 6;
  const card = s >= 7;
  const readUpTo = s <= 1 ? -1 : s === 2 ? 0 : s === 3 ? 2 : 3;

  return (
    <>
      <SceneTitle sub="read one item at a time, carry a memory">Recurrent neural network</SceneTitle>

      {/* rolled view: one cell with a loop */}
      <Place show={rolled}>
        <Box x={500} y={CY} w={160} h={110} tone="info" fill="soft" label="RNN cell" labelSize="md" />
        <Arrow from={[580, CY - 30]} to={[420, CY - 30]} bend={0.9} tone="accent" width="bold" />
        <Label x={500} y={CY - 175} size="sm" mono tone="accent">
          h (hidden state) loops back
        </Label>
        <Arrow from={[500, WY - 30]} to={[500, CY + 56]} tone="warning" />
        <Box x={500} y={WY} w={120} h={54} tone="warning" fill="soft" label="xₜ" mono labelSize="md" />
        <Label x={500} y={WY + 70} size="sm" tone="muted" wrap={800}>
          the current word, as numbers
        </Label>
      </Place>

      {/* unrolled over time */}
      <Place show={unrolled}>
        <Label x={30} y={CY - 80} anchor="start" size="sm" mono tone="accent">
          h₀=0
        </Label>
        {WORDS.map((wd, i) => {
          const read = i <= readUpTo;
          const focus = (s === 2 && i === 0) || (s === 3 && i >= 1 && i <= 2) || (s === 4 && i === 3);
          return (
            <g key={wd.w}>
              <Box x={CX(i)} y={CY} w={CW} h={100} tone="info" fill="soft" label="cell" sub="same weights" labelSize="sm" glow={focus} glowTone="info" delay={0.15 * i} />
              <Arrow from={[CX(i), WY - 30]} to={[CX(i), CY + 52]} tone="warning" delay={0.15 * i} />
              <Box x={CX(i)} y={WY} w={120} h={54} tone="warning" fill="soft" label={wd.w} labelSize="sm" delay={0.15 * i} />
              <Label x={CX(i)} y={WY + 48} size="xs" mono tone="faint" delay={0.15 * i}>
                {`x = ${f2(wd.x)}`}
              </Label>
              {/* hidden state passed to the right */}
              <Arrow from={[CX(i) - 105 + (i === 0 ? 10 : 0), CY]} to={[CX(i) - CW / 2, CY]} tone="accent" width="bold" show={i === 0} />
              {i < 3 && <Arrow from={[CX(i) + CW / 2, CY]} to={[CX(i + 1) - CW / 2, CY]} tone="accent" width="bold" delay={0.15 * i} />}
              <Label x={i < 3 ? (CX(i) + CX(i + 1)) / 2 : CX(i) + 105} y={CY - 80} size="sm" mono tone="accent" show={read} delay={s === READ_AT[i] ? 1.2 : 0}>
                {`h${'₁₂₃₄'[i]}=${f2(H[i]!)}`}
              </Label>
              {focus && <Travel key={`x${s}${i}`} path={[[CX(i), WY - 30], [CX(i), CY + 50]]} duration={0.7} delay={i === 2 ? 1.2 : 0.2} tone="warning" w={18} h={18} absorb />}
              {focus && i > 0 && <Travel key={`h${s}${i}`} path={[[CX(i - 1) + CW / 2, CY], [CX(i) - CW / 2, CY]]} duration={0.7} delay={i === 2 ? 1.2 : 0.2} tone="accent" w={18} h={18} absorb />}
            </g>
          );
        })}
        <Arrow from={[CX(3) + CW / 2, CY]} to={[CX(3) + CW / 2 + 60, CY]} tone="accent" width="bold" show={s === 4} />
      </Place>

      <Label x={500} y={190} size="sm" mono tone="ink" show={s === 2}>
        hₜ = tanh(Wₓ·xₜ + Wₕ·hₜ₋₁ + b)
      </Label>
      <Label x={500} y={235} size="xs" tone="muted" show={s === 2} delay={0.6}>
        tanh squashes any number into −1 … 1 (toy: one number per word)
      </Label>
      <Label x={500} y={190} size="sm" tone="accent" show={s === 4} wrap={860}>
        “great” + h₃, the summary of “the movie was”
      </Label>

      {/* output from the last state */}
      <Place show={s >= 5 && s <= 6}>
        <Arrow from={[CX(3) + CW / 2, CY]} to={[CX(3) + 70, 230]} tone="success" width="bold" bend={0.25} />
        <Box x={CX(3) + 40} y={190} w={170} h={56} tone="success" fill="soft" label="positive" labelSize="sm" glow={s === 5} glowTone="success" />
        <Label x={CX(1)} y={200} size="sm" tone="success" wrap={420}>
          last hidden state → dense layer → one answer
        </Label>
      </Place>
      <Label x={500} y={700} size="sm" tone="ink" wrap={900} show={s === 6}>
        any length: just more steps · the same weights at every step
      </Label>

      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={840} h={380} tone="ink" fill="surface" />
        <Label x={120} y={290} anchor="start" size="sm" tone="ink" weight={650}>
          Training: backpropagation through the unrolled steps
        </Label>
        <Label x={120} y={340} anchor="start" size="sm" tone="muted">
          (called backpropagation through time)
        </Label>
        <Label x={120} y={420} anchor="start" size="sm" tone="danger">
          steps run one after another: slow
        </Label>
        <Label x={120} y={470} anchor="start" size="sm" tone="danger">
          long sequences: early words fade from memory
        </Label>
        <Label x={120} y={550} anchor="start" size="sm" tone="success" show={s >= 8}>
          h = memory · same weights every step · any length
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'A loop with memory',
  steps: [
    { caption: 'A **recurrent neural network (RNN)** is one cell with a loop. It reads one item, a word turned into numbers, and keeps a memory called the **hidden state** h, which loops back into the cell for the next item.', duration: 11500 },
    { caption: 'Draw the loop out over time, one copy per word of “the movie was great”. This is the **unrolled** view. They look like four cells, but it is **one cell with the same weights**, used four times.', duration: 11000 },
    { caption: 'Step 1: the cell reads “the” together with h₀, which starts at 0, and computes **h₁ = tanh(Wₓ·x₁ + Wₕ·h₀ + b)**. Here every word is one toy number, so h₁ = 0.', duration: 11500 },
    { caption: 'Steps 2 and 3: each step combines the new word with the previous hidden state. h₂ = 0.16 after “movie”, h₃ = 0.08 after “was”. The hidden state is a running summary of everything read so far.', duration: 11500 },
    {
      caption: 'Step 4: the cell reads “great” together with **h₃**. Everything it knows about “the movie was” arrives through h₃. Result: h₄ = 0.69.',
      checkpoint: {
        prompt: 'When the cell reads the 4th word, how does it get information about words 1 to 3?',
        options: ['It re-reads words 1 to 3', 'Only through the hidden state h₃', 'Through separate weights for each position'],
        answer: 1,
        explanation: 'The cell sees just the current word and the previous hidden state. h₃ is its summary of everything before.',
      },
      duration: 10000,
    },
    { caption: 'For a whole-review label, feed the **last hidden state** into a dense layer: **positive**. To tag every word instead, produce an output at every step.', duration: 9000 },
    { caption: 'Why this suits sequences: a longer sentence just means more steps, order is kept, and the **same weights** at every step mean a pattern like “not good” is recognised wherever it appears.', duration: 10000 },
    { caption: 'Training unrolls the steps and runs backpropagation through all of them. Two weaknesses: steps must run **one after another**, which is slow, and over long sequences early words **fade** from the memory.', duration: 11000 },
    { caption: 'Interview answer: an RNN reads a sequence step by step, updating a hidden state from the current input and the previous state with the same weights every step. The hidden state is its memory; the last state, or every step’s state, feeds the output.', duration: 11000 },
  ],
  Scene,
});
