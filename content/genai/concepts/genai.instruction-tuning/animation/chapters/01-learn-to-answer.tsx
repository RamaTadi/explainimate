'use client';
import { Arrow, Box, Cells, Label, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   instruction / prompt tokens info · response tokens (graded) accent
 *   base model muted · tuned model success · template markers faint
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * The model outputs and dataset rows are illustrative.
 */

const PAIRS = [
  ['Translate to French: Good morning', 'Bonjour'],
  ['Give a synonym for "happy"', 'Joyful'],
  ['Is 7 a prime number?', 'Yes, 7 is prime.'],
];

const PROMPT = ['User:', 'Translate', 'to', 'French:', 'Good', 'morning'];
const ANSWER = ['Model:', 'Bonjour', '<end>'];
const CELL = 140;
const GAP = 8;
const rowX = (n: number) => 500 - (n * (CELL + GAP) - GAP) / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const before = s === 0;
  const data = s === 1;
  const strip = s >= 2 && s <= 4;
  const after = s === 5;
  const learns = s === 6;
  const card = s === 7;

  const graded = s >= 3;
  const hlPrompt: Record<number, Tone> = { 0: 'muted', 1: 'info', 2: 'info', 3: 'info', 4: 'info', 5: 'info' };
  const hlAnswer: Record<number, Tone> = { 0: 'muted', 1: graded ? 'accent' : 'ink', 2: graded ? 'accent' : 'ink' };

  return (
    <>
      <SceneTitle sub="same next-token training, new examples">Instruction tuning</SceneTitle>

      {/* the request, same in before and after */}
      <Place show={before || after}>
        <Box x={500} y={215} w={640} h={60} label="You: Translate to French: Good morning" labelSize="sm" tone="info" fill="soft" />
      </Place>
      <Place show={before}>
        <Box x={500} y={420} w={760} h={220} tone="muted" fill="surface" tag="base model (only pretrained)" delay={0.5} />
        <Label x={500} y={420} size="sm" tone="muted" wrap={700} delay={0.8}>
          {'Translate to French: Good night. Translate to French: Thank you. Translate to Spanish: Good morning. Exercise 4: ...'}
        </Label>
        <Label x={500} y={600} size="sm" tone="muted" delay={1.4}>
          it continues the text like a worksheet; it never answers
        </Label>
      </Place>

      {/* the dataset of pairs */}
      <Place show={data}>
        <Table columns={['instruction (written by people)', 'good response']} rows={PAIRS} x={60} y={200} colW={[580, 300]} rowH={64} stagger={0.3} delay={0.2} />
        <Label x={500} y={520} size="sm" tone="muted" delay={1.3}>
          … thousands to a few hundred thousand pairs
        </Label>
        <Label x={500} y={580} size="sm" tone="ink" wrap={760} delay={1.8}>
          tiny next to pretraining's trillions of tokens, but carefully written
        </Label>
      </Place>

      {/* one pair as one text, with the loss on the response only */}
      <Place show={strip}>
        <Cells values={PROMPT} x={rowX(6)} y={250} cell={CELL} gap={GAP} highlight={hlPrompt} dim={graded ? [0, 1, 2, 3, 4, 5] : []} indices={false} mono={false} stagger={0.08} />
        <Cells values={ANSWER} x={rowX(3)} y={430} cell={CELL} gap={GAP} highlight={hlAnswer} dim={graded ? [0] : []} indices={false} mono={false} stagger={0.08} delay={0.5} />
        <Label x={500} y={338} size="xs" tone="info" weight={650} show={graded}>
          prompt: no loss
        </Label>
        <Label x={500} y={518} size="xs" tone="accent" weight={650} show={graded}>
          response: graded
        </Label>
      </Place>
      <Place show={s === 2} delay={0.6}>
        <Box x={500} y={600} w={760} h={80} tone="ink" fill="surface" />
        <Label x={500} y={600} size="sm" tone="ink" wrap={700}>
          the training task is still: predict the next token
        </Label>
      </Place>
      <Place show={s === 3} delay={0.5}>
        <Label x={500} y={580} size="sm" tone="accent" wrap={760}>
          loss = −log p(Bonjour) − log p({'<end>'}), only for the response tokens
        </Label>
        <Label x={500} y={635} size="sm" tone="muted" wrap={760}>
          the model is not graded on predicting the user's words
        </Label>
      </Place>
      <Place show={s === 4}>
        <Box x={260} y={650} w={260} h={90} label="model weights" sub="nudged slightly" labelSize="sm" tone="success" fill="soft" glow glowTone="success" delay={1} />
        <Arrow from={[648, 505]} to={[648, 612]} tone="accent" />
        <Box x={700} y={650} w={300} h={64} label="loss on response" labelSize="sm" tone="accent" fill="soft" />
      </Place>
      {s === 4 && <Travel path={[[550, 650], [390, 650]]} tone="accent" label="−∇" size="xs" duration={0.8} delay={0.3} absorb />}

      {/* after tuning */}
      <Place show={after}>
        <Box x={500} y={400} w={760} h={140} tone="success" fill="soft" tag="tuned model" delay={0.5} glow glowTone="success" />
        <Label x={500} y={400} size="md" tone="ink" delay={0.8}>
          Bonjour
        </Label>
        <Label x={500} y={540} size="sm" tone="success" wrap={760} delay={1.3}>
          it answers, then stops: it learned to produce the end marker too
        </Label>
      </Place>

      {/* what it does and does not learn */}
      <Place show={learns}>
        {(
          [
            ['learns: answer the request', 'success'],
            ['learns: format, tone, when to stop', 'success'],
            ['does not reliably learn: new facts', 'danger'],
          ] as [string, Tone][]
        ).map(([t, tone], i) => (
          <Box key={t} x={500} y={250 + i * 110} w={720} h={80} label={t} labelSize="sm" tone={tone} fill="soft" delay={0.3 + i * 0.4} />
        ))}
        <Label x={500} y={600} size="sm" tone="muted" wrap={760} delay={1.8}>
          knowledge comes from pretraining; for new facts, retrieve them at question time
        </Label>
      </Place>

      <Place show={card} delay={0.3}>
        <Box x={500} y={430} w={840} h={270} tone="ink" fill="surface" />
        <Label x={110} y={335} anchor="start" size="sm" weight={650}>
          Instruction tuning (supervised fine-tuning, SFT)
        </Label>
        <Label x={110} y={390} anchor="start" size="sm" tone="info">
          data: instruction–response pairs written by people
        </Label>
        <Label x={110} y={440} anchor="start" size="sm" tone="accent">
          loss: next-token, usually on the response only
        </Label>
        <Label x={110} y={490} anchor="start" size="sm" tone="success">
          result: a model that answers instead of rambling
        </Label>
        <Label x={110} y={540} anchor="start" size="sm" tone="muted">
          teaches behaviour, not new knowledge
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'From rambling to answering',
  steps: [
    { caption: 'A **base model** (one that is only pretrained) has read a lot of text, but its only skill is continuing text. Ask it to translate and it writes more exercises, as if your request were the top of a worksheet.', duration: 10500 },
    { caption: '**Instruction tuning**, also called **supervised fine-tuning (SFT)**, fixes this with examples. People write pairs: an instruction and a good response. A few thousand to a few hundred thousand pairs is enough.', duration: 10500 },
    { caption: 'Each pair is written as one text, with markers saying who is speaking (a **chat template**). Training is the same as pretraining: predict the next token. Only the examples have changed.', duration: 10000 },
    {
      caption: 'One difference: the loss usually counts only the **response** tokens. The model is graded on writing "Bonjour" and the end marker, not on predicting the user\'s words.',
      checkpoint: {
        prompt: 'In this pair, which tokens does the model usually get graded on?',
        options: ['Every token, prompt included', 'Only the response tokens: "Bonjour" and the end marker', 'Only the last token of the prompt'],
        answer: 1,
        explanation: 'The prompt is given, not something the model must produce. Masking it out of the loss focuses training on writing good answers.',
      },
      duration: 11000,
    },
    { caption: 'Backpropagation and gradient descent nudge the weights to make the response more likely, exactly as in pretraining. The weights move only a little: the base model already knows French.', duration: 10000 },
    { caption: 'After tuning, the same request gets an answer: **Bonjour**, and then it stops. Thousands of examples taught a general habit: treat the input as a request, answer it, and end.', duration: 10000 },
    { caption: 'Instruction tuning shapes **behaviour**: following requests, format, tone, when to stop. It does not reliably add **new facts**; those come from pretraining, or from retrieving documents at question time.', duration: 11000 },
    { caption: 'Interview answer: a base model only continues text. Instruction tuning trains it with the same next-token loss on instruction–response pairs, usually grading only the response, so it learns to answer. It changes behaviour, not knowledge.', duration: 11000 },
  ],
  Scene,
});
