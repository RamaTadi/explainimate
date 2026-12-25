'use client';
import { Box, Callout, Dim, Label, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   role block info · task block accent · context block warning · format block success
 *   the model ink · a vague / unusable answer danger
 * Example messages and replies are illustrative.
 */

interface Block {
  key: string;
  tag: string;
  text: string;
  tone: Tone;
  y: number;
  from: number;
}
const BLOCKS: Block[] = [
  { key: 'role', tag: 'role', text: 'You are a support assistant for an online bookshop.', tone: 'info', y: 195, from: 4 },
  { key: 'task', tag: 'task', text: 'Classify the message as refund, delivery or other.', tone: 'accent', y: 290, from: 1 },
  { key: 'ctx', tag: 'context', text: 'Message: “My parcel never arrived.”', tone: 'warning', y: 385, from: 2 },
  { key: 'fmt', tag: 'format', text: 'Reply with one word.', tone: 'success', y: 480, from: 3 },
];
const BX = 340;
const BW = 600;
const INPUTS = [
  ['I want my money back', 'refund'],
  ['Where is my order?', 'delivery'],
  ['Do you sell gift cards?', 'other'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const template = s >= 7;
  const answered = s === 5;

  return (
    <>
      <SceneTitle sub="labelled parts leave nothing to guess">Anatomy of a good prompt</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* the vague prompt */}
        <Place show={s === 0}>
          <Box x={BX} y={290} w={BW} h={80} tone="muted" fill="surface" dashed />
          <Label x={BX} y={290} size="sm" wrap={540}>
            Look at this: My parcel never arrived.
          </Label>
          <Box x={830} y={420} w={300} h={210} tone="danger" fill="soft" delay={0.8} />
          <Label x={830} y={420} size="sm" wrap={260} delay={0.8}>
            I’m so sorry! Parcels can be delayed for many reasons. You could check the tracking page, contact…
          </Label>
          <Label x={830} y={560} size="sm" tone="danger" delay={1.4}>
            long, vague, unusable
          </Label>
        </Place>

        {/* the labelled blocks */}
        {BLOCKS.map((b) => (
          <Place key={b.key} show={s >= b.from && s >= 1} from="left">
            <Box x={BX} y={b.y} w={BW} h={80} tone={b.tone} fill="soft" glow={s === b.from && s <= 4} glowTone={b.tone} dashed={template && b.key === 'ctx'} />
            <Label x={BX - BW / 2 + 20} y={b.y} anchor="start" size="sm" mono weight={650} tone={b.tone}>
              {b.tag}
            </Label>
            <Label x={BX - BW / 2 + 160} y={b.y} anchor="start" size="sm" wrap={420} mono={template && b.key === 'ctx'}>
              {template && b.key === 'ctx' ? 'Message: {message}' : b.text}
            </Label>
          </Place>
        ))}

        {/* the model and its answer */}
        <Place show={s >= 1 && s <= 5}>
          <Box x={830} y={230} w={220} h={90} label="LLM" sub="reads the whole prompt" tone="ink" fill="surface" />
        </Place>
        {s === 5 && <Travel key="in" path={[[650, 340], [830, 340], [830, 280]]} tone="accent" label="prompt" w={110} h={38} duration={0.9} absorb />}
        {s === 5 && <Travel key="out" path={[[830, 280], [830, 400]]} tone="success" w={26} h={26} duration={0.6} delay={1} absorb />}
        <Place show={answered} delay={s === 5 ? 1.5 : 0}>
          <Box x={830} y={440} w={240} h={80} label="delivery" mono tone="success" fill="soft" glow={s === 5} glowTone="success" />
          <Label x={830} y={510} size="sm" tone="success">
            one word, ready for code
          </Label>
        </Place>
        <Callout target={[BX + BW / 2, 195]} at={[830, 360]} width={300} tone="info" text="A role changes tone, vocabulary and focus. It adds no new knowledge." show={s === 6} />

        {/* the template */}
        <Label x={BX} y={540} size="sm" tone="warning" show={template && !final} delay={0.3}>
          {'{message} is a slot: a new input fills it each time'}
        </Label>
        <Table x={60} y={580} columns={['message (fills the slot)', 'reply']} colW={[520, 200]} rowH={40} rows={INPUTS} show={s === 7} delay={0.6} stagger={0.4} />
        {s === 7 &&
          INPUTS.map((r, i) => (
            <Travel key={`t${i}`} path={[[810, 600 + i * 40], [810, 385], [660, 385]]} tone="warning" w={26} h={26} duration={0.9} delay={0.8 + i * 0.6} absorb />
          ))}
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={445} w={860} h={320} tone="ink" fill="surface" />
        <Label x={100} y={330} anchor="start" size="sm" weight={650}>
          A good prompt, part by part
        </Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="accent">
          task: one clear instruction
        </Label>
        <Label x={100} y={425} anchor="start" size="sm" tone="warning">
          context: the data, kept apart from instructions
        </Label>
        <Label x={100} y={470} anchor="start" size="sm" tone="success">
          format: what the output must look like
        </Label>
        <Label x={100} y={515} anchor="start" size="sm" tone="info">
          role: tone and focus, not knowledge
        </Label>
        <Label x={100} y={560} anchor="start" size="sm" tone="muted">
          template: fixed parts + slots, reused for every input
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'From blocks to a template',
  steps: [
    { caption: 'A vague prompt: “Look at this: My parcel never arrived.” The model must **guess** what you want, so it returns a long, polite paragraph that your app cannot use.', duration: 10000 },
    { caption: 'Start with the **task**: one clear instruction, said plainly. “Classify the message as refund, delivery or other.”', duration: 8000 },
    { caption: 'Add the **context**: the data the model needs, clearly labelled so it is not mixed up with the instructions. Here it is the customer’s message.', duration: 9000 },
    { caption: 'Add the **format**: what the output must look like. “Reply with one word.” This is what makes the answer usable by code.', duration: 8500 },
    { caption: 'Optionally add a **role**: who the model should act as. “You are a support assistant for an online bookshop.”', duration: 8000 },
    {
      caption: 'The model reads all four parts as one prompt and replies with a single word: **delivery**. Nothing was left to guess.',
      checkpoint: {
        prompt: 'With the task, context, format and role in place, what reply do you expect?',
        options: ['A friendly paragraph of advice', 'The single word “delivery”', 'The single word “refund”'],
        answer: 1,
        explanation: 'The task names the three labels, the context is about a missing parcel, and the format asks for one word, so the reply is “delivery”.',
      },
      duration: 9000,
    },
    { caption: 'Does “act as an expert” help? A **role** shifts tone, vocabulary and focus. It adds **no new knowledge**: if the model never learned a fact, no persona supplies it. Facts belong in the context.', duration: 11000 },
    { caption: 'Once the prompt works, freeze it as a **template**: the fixed parts stay, and the message becomes a slot, `{message}`. Each new input fills the slot, and every request uses the same tested structure.', duration: 12000 },
    { caption: 'Interview answer: state the task plainly, give the context separately, fix the output format, and add a role only for tone. Store the working prompt as a template with slots so every call is consistent and testable.', duration: 11000 },
  ],
  Scene,
});
