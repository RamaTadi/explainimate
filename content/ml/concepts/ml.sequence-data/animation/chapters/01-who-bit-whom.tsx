'use client';
import { Arrow, Box, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   sentence 1 info · sentence 2 warning · the bag of counts muted · the same-answer problem danger
 *   position slots and their separate weights: one faint box per slot, the slot in focus accent
 *   what a sequence model needs success
 */

const S1 = ['dog', 'bites', 'man'];
const S2 = ['man', 'bites', 'dog'];
const WX = (i: number) => 120 + i * 150;
const Y1 = 230;
const Y2 = 340;
const BAG_X = 720;
const COUNTS = ['dog', 'bites', 'man'].map((w) => ({ w, a: S1.filter((x) => x === w).length, b: S2.filter((x) => x === w).length }));

const SLOTS = 6;
const SX = (i: number) => 175 + i * 130;
const A = ['not', 'good', '', '', '', ''];
const B = ['the', 'film', 'was', 'not', 'good', ''];

function Sentence({ words, y, tone, show, bagged }: { words: string[]; y: number; tone: Tone; show: boolean; bagged: boolean }) {
  return (
    <Place show={show}>
      {words.map((w, i) => (
        <Box key={i} x={WX(i)} y={y} w={130} h={64} tone={tone} fill="soft" label={w} labelSize="md" opacity={bagged ? 0.35 : 1} delay={i * 0.15} />
      ))}
      {words.slice(1).map((_, i) => (
        <Arrow key={`a${i}`} from={[WX(i) + 65, y]} to={[WX(i + 1) - 65, y]} tone="faint" width="hair" show={!bagged} />
      ))}
    </Place>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const top = s <= 2;
  const slots = s === 3 || s === 4;
  const card = s >= 5;

  return (
    <>
      <SceneTitle sub="same words, different meaning">Sequences: order matters</SceneTitle>

      {/* the two sentences */}
      <Place show={top}>
        <Sentence words={S1} y={Y1} tone="info" show bagged={s >= 1} />
        <Sentence words={S2} y={Y2} tone="warning" show={s >= 0} bagged={s >= 1} />
        <Label x={WX(1)} y={430} size="sm" tone="muted" show={s === 0} delay={1}>
          the same three words in a different order
        </Label>
      </Place>

      {/* bag of words */}
      <Place show={s >= 1 && s <= 2}>
        {[Y1, Y2].map((y, k) => (
          <g key={k}>
            {[0, 1, 2].map((i) => (
              <Travel key={`t${k}${i}`} path={[[WX(i), y], [BAG_X - 100, y]]} duration={1} delay={0.2 + i * 0.2 + k * 0.4} tone={k === 0 ? 'info' : 'warning'} w={20} h={20} absorb />
            ))}
            <Box x={BAG_X + 60} y={y} w={340} h={84} radius={30} tone="muted" fill="surface" delay={0.2} />
            <Label x={BAG_X + 60} y={y} size="sm" mono tone="ink" delay={1.4 + k * 0.4}>
              {COUNTS.map((x) => `${x.w}:${k === 0 ? x.a : x.b}`).join('  ')}
            </Label>
          </g>
        ))}
        <Label x={BAG_X + 60} y={152} size="sm" tone="muted">
          bag of words (counts)
        </Label>
      </Place>
      <Place show={s === 2}>
        <Box x={BAG_X + 60} y={(Y1 + Y2) / 2} w={380} h={210} radius={34} tone="danger" fill="none" strokeWidth="bold" glow glowTone="danger" />
        <Label x={500} y={490} size="md" tone="danger">
          identical inputs → the same prediction
        </Label>
        <Label x={500} y={550} size="sm" tone="muted" wrap={860}>
          the model can never tell who bit whom
        </Label>
      </Place>

      {/* one slot per position */}
      <Place show={slots}>
        <Label x={500} y={175} size="sm" tone="muted">
          an MLP with one input slot per position
        </Label>
        {Array.from({ length: SLOTS }, (_, i) => (
          <g key={`s${i}`}>
            <Label x={SX(i)} y={225} size="xs" mono tone="faint">
              {`slot ${i + 1}`}
            </Label>
            <Box x={SX(i)} y={290} w={112} h={58} tone="info" fill={A[i] ? 'soft' : 'none'} dashed={!A[i]} label={A[i] || 'pad'} labelSize="sm" opacity={A[i] ? 1 : 0.5} glow={s === 4 && A[i] === 'not'} />
            <Box x={SX(i)} y={420} w={112} h={58} tone="warning" fill={B[i] ? 'soft' : 'none'} dashed={!B[i]} label={B[i] || 'pad'} labelSize="sm" opacity={B[i] ? 1 : 0.5} glow={s === 4 && B[i] === 'not'} />
            <Box x={SX(i)} y={530} w={112} h={44} tone={s === 4 && (i === 0 || i === 3) ? 'accent' : 'faint'} fill="surface" label={`weights ${i + 1}`} labelSize="xs" show={s === 4} delay={0.3 + i * 0.08} />
          </g>
        ))}
        <Label x={500} y={630} size="sm" tone="ink" wrap={880} show={s === 3}>
          fixed length: short sentences are padded, long ones cut
        </Label>
        <Label x={500} y={630} size="sm" tone="danger" wrap={880} show={s === 4} delay={1}>
          “not” at slot 1 and at slot 4 hits different weights: learned twice
        </Label>
      </Place>

      {/* what we need */}
      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={820} h={360} tone="ink" fill="surface" />
        <Label x={140} y={300} anchor="start" size="sm" tone="ink" weight={650}>
          A sequence model should:
        </Label>
        <Label x={140} y={360} anchor="start" size="sm" tone="success">
          read the items one at a time, in order
        </Label>
        <Label x={140} y={415} anchor="start" size="sm" tone="success">
          keep a memory of what came before
        </Label>
        <Label x={140} y={470} anchor="start" size="sm" tone="success">
          use the same weights at every position
        </Label>
        <Label x={140} y={540} anchor="start" size="sm" tone="muted">
          → a recurrent neural network (RNN)
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Who bit whom?',
  steps: [
    { caption: '“Dog bites man” is ordinary; “man bites dog” is news. Same three words, different **order**, different meaning. Data like this, where position carries meaning, is **sequence data**.', duration: 9500 },
    { caption: 'A simple way to feed text to a multilayer perceptron (MLP): a **bag of words**, counting how often each word appears. It gives a fixed-size list of numbers. Count both sentences…', duration: 9500 },
    {
      caption: 'Both give **dog 1, bites 1, man 1**: exactly the same input. So the model must give the same answer for both. The order, and with it the meaning, is gone.',
      checkpoint: {
        prompt: 'Count the words of “dog bites man” and of “man bites dog”. Do the two bags of words differ?',
        options: ['Yes, the order differs', 'No, the counts are identical', 'Only the count of “bites” differs'],
        answer: 1,
        explanation: 'A bag of words only counts words: both sentences contain dog, bites and man once each, so the inputs are identical.',
      },
      duration: 9500,
    },
    { caption: 'Second try: give the MLP one input **slot per position**. Order is kept now, but the MLP has a fixed number of inputs, so short sentences are filled with blanks (**padding**) and long ones are cut.', duration: 11000 },
    { caption: 'Worse, each slot has **its own weights**. The model learns “not good” at slots 1 and 2, but when “not good” appears at slots 4 and 5 it hits different weights and must be learned again. Nothing is **shared across positions**.', duration: 12000 },
    { caption: 'So a sequence model should read items **one at a time, in order**, keep a **memory** of what came before, and use the **same weights at every step**. That is a recurrent neural network (RNN), the next concept.', duration: 10500 },
    { caption: 'Interview answer: in sequence data the order carries meaning. A bag of words loses it, and an MLP with one slot per position needs a fixed length and learns every position separately. Sequence models read step by step, keep a memory and share weights.', duration: 11000 },
  ],
  Scene,
});
