'use client';
import { Arrow, Box, Counter, Label, Place, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   frozen base model faint · real input tokens ink · soft prompt / prefix vectors accent
 *   adapter layers info · cost at answer time warning · LoRA (the comparison) success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

const BX = 430;
const BLOCKS = [280, 400, 520]; // block centres, top block first
const TOK_Y = 640;
const TOKENS = ['Shorten', 'this', 'email'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const stack = s <= 5;
  const soft = s >= 1 && s <= 2;
  const prefix = s === 3;
  const adapters = s >= 4 && s <= 5;
  return (
    <>
      <SceneTitle sub="freeze the base; train a few vectors at the input or a tiny layer per block">Prompt tuning and adapters</SceneTitle>

      {/* the frozen model: a stack of transformer blocks over the input tokens */}
      <Place show={stack}>
        {BLOCKS.map((y, i) => (
          <Box key={y} x={BX} y={y} w={360} h={80} label={`block ${3 - i}`} sub="frozen" labelSize="sm" tone="faint" fill="soft" />
        ))}
        {[0, 1].map((i) => (
          <Arrow key={i} from={[BX, BLOCKS[2 - i]! - 40]} to={[BX, BLOCKS[1 - i]! + 40]} tone="faint" />
        ))}
        <Arrow from={[BX, TOK_Y - 30]} to={[BX, BLOCKS[2]! + 40]} tone="faint" />
        {TOKENS.map((t, i) => (
          <Box key={t} x={BX - 50 + i * 130} y={TOK_Y} w={120} h={50} label={t} labelSize="sm" tone="ink" fill="surface" />
        ))}
        <Label x={BX + 80} y={TOK_Y + 50} size="sm" tone="muted">
          input token embeddings
        </Label>
      </Place>
      <Label x={830} y={300} size="sm" tone="faint" wrap={260} show={s === 0} delay={0.6}>
        LoRA puts its small trainable parts beside the weight matrices; here are two other places
      </Label>

      {/* prompt tuning: soft vectors in front of the input */}
      <Place show={soft}>
        {[0, 1, 2].map((k) => (
          <Box key={k} x={BX - 300 + k * 55} y={TOK_Y} w={46} h={50} label={`P${k + 1}`} labelSize="sm" mono tone="accent" fill="solid" glow={s === 1} delay={0.3 + k * 0.2} />
        ))}
        <Label x={BX - 245} y={TOK_Y - 50} size="sm" tone="accent">
          soft prompt
        </Label>
      </Place>
      <Label x={830} y={330} size="sm" tone="accent" wrap={260} show={s === 1} delay={1}>
        not words: numbers learned by gradient descent; only they train
      </Label>
      <Place show={s === 2}>
        <Counter x={830} y={300} value={81920} size="lg" tone="accent" label="20 VECTORS × 4096" />
        <Label x={830} y={410} size="sm" tone="ink" wrap={260} delay={0.8}>
          trainable numbers for the whole task
        </Label>
        <Label x={830} y={510} size="sm" tone="warning" wrap={260} delay={1.4}>
          steers only from the input: often weaker than LoRA
        </Label>
      </Place>

      {/* prefix tuning: vectors at every block */}
      <Place show={prefix}>
        {BLOCKS.map((y, i) => (
          <Box key={y} x={BX - 245} y={y} w={90} h={60} label="prefix" labelSize="xs" tone="accent" fill="solid" glow delay={0.3 + i * 0.25} />
        ))}
        {BLOCKS.map((y, i) => (
          <Arrow key={`a${y}`} from={[BX - 200, y]} to={[BX - 180, y]} tone="accent" delay={0.4 + i * 0.25} />
        ))}
        <Label x={830} y={330} size="sm" tone="accent" wrap={260} delay={1.2}>
          prefix tuning: trainable vectors at every block, where attention reads them
        </Label>
      </Place>

      {/* adapters: a tiny layer inside each block */}
      <Place show={adapters}>
        {BLOCKS.map((y, i) => (
          <Box key={y} x={BX + 120} y={y} w={90} h={56} label="adapter" labelSize="xs" tone="info" fill="solid" glow={s === 4} glowTone="info" delay={0.3 + i * 0.25} />
        ))}
      </Place>
      <Place show={s === 4}>
        <Box x={830} y={260} w={220} h={50} label="4096 numbers in" labelSize="sm" tone="info" fill="soft" delay={1} />
        <Box x={830} y={340} w={150} h={50} label="shrink to 64" labelSize="sm" tone="info" fill="soft" delay={1.3} />
        <Box x={830} y={420} w={180} h={50} label="nonlinear step" labelSize="sm" tone="info" fill="soft" delay={1.6} />
        <Box x={830} y={500} w={220} h={50} label="expand to 4096" labelSize="sm" tone="info" fill="soft" delay={1.9} />
        <Label x={830} y={570} size="sm" tone="info" wrap={260} delay={2.2}>
          then add to the block's output
        </Label>
      </Place>
      <Label x={830} y={380} size="sm" tone="warning" wrap={270} show={s === 5} delay={0.6}>
        the nonlinear step cannot be folded into W: an extra layer runs on every answer
      </Label>

      {/* step 6: comparison */}
      <Table
        x={35}
        y={190}
        columns={['method', 'trains', 'extra cost per answer']}
        colW={[230, 340, 360]}
        rowH={70}
        rows={[
          ['prompt tuning', 'vectors before input', 'a few extra positions'],
          ['prefix tuning', 'vectors at every block', 'a few extra positions'],
          ['adapters', 'tiny layer per block', 'extra layers to run'],
          ['LoRA', 'B·A beside weights', 'none once merged'],
        ]}
        highlightRows={{ 3: 'success' }}
        show={s === 6}
        stagger={0.3}
      />
      <Label x={500} y={600} size="sm" tone="ink" wrap={860} show={s === 6} delay={1.6}>
        all freeze the base and save a small file per task; LoRA is the usual default
      </Label>

      {/* step 7: interview card */}
      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={880} h={290} tone="ink" fill="surface" />
        <Label x={90} y={320} anchor="start" size="sm" tone="accent">
          prompt tuning: soft vectors before the input
        </Label>
        <Label x={90} y={372} anchor="start" size="sm" tone="accent">
          prefix tuning: soft vectors at every block
        </Label>
        <Label x={90} y={424} anchor="start" size="sm" tone="info">
          adapters: tiny shrink-expand layer in each block
        </Label>
        <Label x={90} y={476} anchor="start" size="sm" tone="success">
          LoRA merges away; adapters add a little cost per answer
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Train a few vectors at the input or a tiny layer in each block',
  steps: [
    { caption: 'A frozen base model: a stack of transformer blocks reading the input token **embeddings**, the lists of numbers that stand for each token. LoRA trains small matrices beside the weights. There are other places to put the trainable part.', duration: 12000 },
    { caption: '**Prompt tuning** puts a few extra vectors in front of the real tokens: a **soft prompt**. They are not words, just numbers learned by gradient descent so the frozen model does the task well.', duration: 11500 },
    { caption: 'It is tiny: 20 vectors of 4096 numbers is 81,920 trainable values for the whole task. But it steers the model only from the input side, so it is often weaker than LoRA.', duration: 11000 },
    { caption: '**Prefix tuning** goes further: it adds trainable vectors at **every block**, where attention can read them. More reach, still a tiny number of values.', duration: 10000 },
    { caption: 'An **adapter** is a tiny layer inserted into each block. It shrinks the output from 4096 numbers to 64, applies a nonlinear step, expands back to 4096 and adds the result to the block\'s output.', duration: 12000 },
    {
      caption: 'Unlike LoRA, an adapter **cannot be merged** into the weights: the nonlinear step is in the way. It stays as an extra layer, and every answer pays a little extra time.',
      checkpoint: {
        prompt: 'After training, LoRA\'s B·A is added into W. Can an adapter be folded into the weights the same way?',
        options: ['Yes, the same way', 'No: its nonlinear step means it stays an extra layer', 'Only if it is small enough'],
        answer: 1,
        explanation: 'B·A is a plain matrix product, so it adds into W. An adapter has a nonlinear function in the middle, so it must run as its own layer on every answer.',
      },
      duration: 11000,
    },
    { caption: 'Side by side: all four freeze the base and save a small file per task. They differ in where the trainable part sits and what it costs per answer. LoRA is the usual default.', duration: 11000 },
    { caption: 'Interview answer: prompt tuning learns soft vectors before the input; prefix tuning adds them at every block. Adapters insert a tiny shrink-and-expand layer per block. Unlike LoRA, adapters cannot be merged, so they add a little cost per answer.', duration: 12000 },
  ],
  Scene,
});
