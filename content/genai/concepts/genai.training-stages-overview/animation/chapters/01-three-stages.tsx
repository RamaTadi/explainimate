'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   raw text muted · base model info · instruction-tuned model warning
 *   aligned model success · the user's question ink
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * The three answers are illustrative.
 */

interface Stage {
  id: string;
  label: string;
  sub: string;
  tone: Tone;
  step: number; // step where this box becomes the focus
}
const STAGES: Stage[] = [
  { id: 'raw', label: 'raw text', sub: 'web, books, code', tone: 'muted', step: 1 },
  { id: 'base', label: 'base model', sub: 'after pretraining', tone: 'info', step: 2 },
  { id: 'sft', label: 'tuned model', sub: 'after instructions', tone: 'warning', step: 3 },
  { id: 'aligned', label: 'aligned model', sub: 'after preferences', tone: 'success', step: 4 },
];
const BX = [125, 375, 625, 875];
const BY = 230;
const BW = 196;

const ARROW_NAMES = ['1 pretrain', '2 instruct', '3 align'];

const ANSWER: Record<number, [string, Tone, string]> = {
  2: ['How do I fry an egg? How long do eggs keep? How do I peel an egg?', 'info', 'base model: it just continues the text'],
  3: ['Boil the egg for 9 minutes.', 'warning', 'tuned model: it answers the request'],
  4: ['Lower the egg into boiling water. Cook 6 minutes for a soft yolk or 9 for firm, then cool it in cold water.', 'success', 'aligned model: the answer people prefer'],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const ans = ANSWER[s];
  const card = s === 6;
  const meters = s === 5;
  return (
    <>
      <SceneTitle sub="pretrain, then instruct, then align">How a chat model is trained</SceneTitle>

      <Place opacity={card ? 0.2 : 1}>
        {STAGES.map((st, i) => {
          const on = s >= st.step || s === 0;
          const focus = s === st.step;
          return (
            <Box key={st.id} x={BX[i]!} y={BY} w={BW} h={96} label={st.label} sub={st.sub} labelSize="sm" tone={st.tone} fill={focus ? 'soft' : 'surface'} glow={focus} glowTone={st.tone} opacity={on ? 1 : 0.3} />
          );
        })}
        {ARROW_NAMES.map((n, i) => (
          <g key={n}>
            <Arrow from={[BX[i]! + BW / 2 + 4, BY]} to={[BX[i + 1]! - BW / 2 - 4, BY]} tone={s === i + 2 ? STAGES[i + 1]!.tone : 'faint'} width={s === i + 2 ? 'bold' : 'base'} draw={false} />
            <Label x={(BX[i]! + BX[i + 1]!) / 2} y={BY - 78} size="xs" tone={s === i + 2 ? STAGES[i + 1]!.tone : 'faint'} weight={650}>
              {n}
            </Label>
          </g>
        ))}
        {s >= 2 && s <= 4 && <Travel key={`t${s}`} path={[[BX[s - 2]! + BW / 2, BY], [BX[s - 1]! - BW / 2, BY]]} tone={STAGES[s - 1]!.tone} w={20} h={20} duration={0.7} delay={0.2} absorb />}
      </Place>

      {/* the user's question, constant across stages */}
      <Place show={!meters && !card}>
        <Box x={500} y={375} w={560} h={62} label="You: How do I boil an egg?" labelSize="sm" tone="ink" fill="surface" />
        <Label x={500} y={428} size="xs" tone="faint" show={s >= 2}>
          same question to each model
        </Label>
      </Place>

      {s === 1 && (
        <Label x={500} y={540} size="sm" tone="muted" wrap={760}>
          trillions of tokens of plain text: no questions paired with answers, just text
        </Label>
      )}

      {ans && (
        <Place key={`a${s}`} delay={0.9}>
          <Label x={500} y={480} size="xs" tone={ans[1]} weight={650}>
            {ans[2]}
          </Label>
          <Box x={500} y={570} w={760} h={120} tone={ans[1]} fill="soft" />
          <Label x={500} y={570} size="sm" tone="ink" wrap={700}>
            {ans[0]}
          </Label>
        </Place>
      )}

      {/* what each stage costs */}
      <Place show={meters} delay={0.3}>
        <Label x={100} y={360} anchor="start" size="sm" weight={650}>
          Data and compute per stage (relative, illustrative)
        </Label>
        <Meter x={100} y={430} w={620} h={22} value={meters ? 0.95 : 0} tone="info" label="1 pretraining: trillions of tokens of raw text" duration={1.6} delay={0.4} />
        <Meter x={100} y={510} w={620} h={22} value={meters ? 0.06 : 0} tone="warning" label="2 instruction tuning: thousands of written examples" duration={0.6} delay={1.2} />
        <Meter x={100} y={590} w={620} h={22} value={meters ? 0.05 : 0} tone="success" label="3 alignment: many human A-vs-B choices" duration={0.6} delay={1.6} />
        <Label x={760} y={445} anchor="start" size="sm" tone="info" show={meters} delay={2}>
          knowledge
        </Label>
        <Label x={760} y={555} anchor="start" size="sm" tone="ink" show={meters} delay={2.2}>
          behaviour
        </Label>
      </Place>

      <Place show={card} delay={0.3}>
        <Box x={500} y={430} w={800} h={270} tone="ink" fill="surface" />
        <Label x={130} y={335} anchor="start" size="sm" weight={650}>
          Three stages, one model
        </Label>
        <Label x={130} y={390} anchor="start" size="sm" tone="info">
          pretrain: predict the next token on raw text
        </Label>
        <Label x={130} y={440} anchor="start" size="sm" tone="warning">
          instruct: learn from instruction–answer pairs
        </Label>
        <Label x={130} y={490} anchor="start" size="sm" tone="success">
          align: move toward answers people prefer
        </Label>
        <Label x={130} y={540} anchor="start" size="sm" tone="muted">
          knowledge comes from stage 1; behaviour from 2 and 3
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'One question, three stages',
  steps: [
    { caption: 'Ask a chat assistant "How do I boil an egg?" and it answers helpfully. It was not born that way. It is built in **three training stages**, and we will watch the answer to this one question change after each.', duration: 10000 },
    { caption: 'Everything starts with **raw text**: a huge pile of web pages, books and code. There are no questions paired with answers here, just text, measured in trillions of **tokens** (words or pieces of words).', duration: 9500 },
    { caption: 'Stage 1, **pretraining**: the model learns to predict the next token across all that text. The result is a **base model**. Asked our question, it just continues the text, as if it were a web page full of questions.', duration: 11000 },
    {
      caption: 'Stage 2, **instruction tuning** (also called supervised fine-tuning, SFT): the same next-token training, but on thousands of examples of an instruction paired with a good answer. Now the model answers the request.',
      checkpoint: {
        prompt: 'The base model only continues text. What teaches it to answer a question instead?',
        options: ['Pretraining on even more web text', 'Training on examples of instructions paired with good answers', 'Making the model bigger'],
        answer: 1,
        explanation: 'Instruction tuning shows the model thousands of instruction–answer pairs, so it learns that the input is a request to answer.',
      },
      duration: 11000,
    },
    { caption: 'Stage 3, **preference alignment**: people see two answers and pick the better one, and training pushes the model toward the preferred kind. Methods are called RLHF (reinforcement learning from human feedback) and DPO (direct preference optimisation). The answer gets clearer and more useful.', duration: 12500 },
    { caption: 'The stages are very uneven. Pretraining uses almost all the data and compute, and it is where the **knowledge** comes from. Stages 2 and 3 are small and shape **behaviour**: answering, tone, safety. That is why they rarely add new facts.', duration: 11500 },
    { caption: 'Interview answer: pretraining on huge text to predict the next token makes a base model that only continues text; instruction tuning on example pairs teaches it to answer; preference alignment (RLHF or DPO) steers it toward answers people prefer.', duration: 10500 },
  ],
  Scene,
});
