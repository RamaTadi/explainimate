'use client';
import { Arrow, Box, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   context info · instruction accent · the data ink · output format success
 *   a poor answer danger · a partly useful answer warning
 * The answers are illustrative of typical model behaviour.
 */

interface Block {
  key: string;
  tag: string;
  text: string;
  tone: Tone;
  from: number;
  until?: number;
}
const BLOCKS: Block[] = [
  { key: 'ctx', tag: 'context', text: 'You help a phone-support team.', tone: 'info', from: 3 },
  { key: 'vague', tag: 'request', text: 'What about this?', tone: 'muted', from: 1, until: 1 },
  { key: 'ins', tag: 'instruction', text: 'Find the main complaint and the team that should fix it.', tone: 'accent', from: 2 },
  { key: 'data', tag: 'data', text: 'Review: “Battery died after 2 days. Great screen though.”', tone: 'ink', from: 1 },
  { key: 'fmt', tag: 'format', text: 'Reply only as JSON: {"issue": …, "team": …}', tone: 'success', from: 4 },
];
const ANSWERS: Record<number, { text: string; tone: Tone; note: string }> = {
  1: { text: 'Sounds like a mixed experience! Phone batteries can wear out for many reasons, such as heavy apps, heat or age…', tone: 'danger', note: 'rambling, generic' },
  2: { text: 'The main complaint is that the battery died after two days. The screen was praised.', tone: 'warning', note: 'on task, but which team?' },
  3: { text: 'Main complaint: the battery dies after 2 days. This belongs with the hardware team.', tone: 'warning', note: 'right, but free text' },
  4: { text: '{"issue": "battery dies in 2 days", "team": "hardware"}', tone: 'success', note: 'an app can use this' },
};
const BX = 270;
const BW = 470;
const ROW = (i: number) => 200 + i * 112;
const LOOP = ['write', 'run on examples', 'compare', 'revise'];
const LOOP_POS: [number, number][] = [
  [500, 230],
  [760, 400],
  [500, 570],
  [240, 400],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const builder = s >= 1 && s <= 4;
  const visible = BLOCKS.filter((b) => s >= b.from && (b.until === undefined || s <= b.until));
  const a = ANSWERS[s];

  return (
    <>
      <SceneTitle sub="the model only continues the text it is given">The prompt</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* what a prompt is */}
        <Place show={s === 0}>
          <Box x={300} y={400} w={420} h={330} tone="ink" fill="none" dashed tag="the prompt" />
          {['system message', 'user message', 'pasted data'].map((t, i) => (
            <Box key={t} x={300} y={300 + i * 100} w={340} h={66} label={t} labelSize="sm" tone="muted" fill="soft" delay={0.3 + i * 0.3} />
          ))}
          <Arrow from={[520, 400]} to={[650, 400]} tone="muted" delay={1.2} />
          <Box x={780} y={400} w={220} h={90} label="model" sub="continues the text" labelSize="sm" tone="ink" fill="soft" delay={1.4} />
        </Place>

        {/* the prompt builder */}
        {builder &&
          visible.map((b, i) => (
            <Place key={b.key} x={BX} y={ROW(i)}>
              <Box w={BW} h={74} tone={b.tone} fill="soft" tag={b.tag} glow={s === b.from && s >= 2} glowTone={b.tone} />
              <Label x={-BW / 2 + 18} y={0} anchor="start" size="sm" wrap={BW - 36} mono={b.key === 'fmt'}>
                {b.text}
              </Label>
            </Place>
          ))}
        {a && (
          <Place key={`a${s}`}>
            <Travel path={[[515, 380], [560, 380]]} tone={a.tone} w={30} h={30} duration={0.5} absorb />
            <Box x={770} y={380} w={400} h={250} tone={a.tone} fill="soft" tag="answer" delay={0.5} />
            <Label x={590} y={360} anchor="start" size="sm" wrap={360} mono={s === 4} delay={0.7}>
              {a.text}
            </Label>
            <Label x={770} y={545} size="sm" weight={650} tone={a.tone} delay={1.2}>
              {a.note}
            </Label>
          </Place>
        )}

        {/* the engineering loop */}
        <Place show={s === 5}>
          {LOOP.map((t, i) => (
            <Place key={t} delay={0.3 + i * 0.4}>
              <Box x={LOOP_POS[i]![0]} y={LOOP_POS[i]![1]} w={230} h={70} label={t} labelSize="sm" tone={i === 1 ? 'accent' : 'ink'} fill="soft" />
              <Arrow from={LOOP_POS[i]!} to={LOOP_POS[(i + 1) % 4]!} tone="muted" bend={-0.2} trim={[95, 95]} />
            </Place>
          ))}
          <Label x={500} y={400} size="sm" tone="muted" wrap={250} delay={2}>
            prompt engineering
          </Label>
        </Place>

        {/* what it is not */}
        <Place show={s === 6}>
          <Box x={280} y={400} w={400} h={200} tone="danger" fill="soft" />
          <Label x={280} y={340} size="sm" weight={650} tone="danger">
            not magic words
          </Label>
          <Label x={280} y={420} size="sm" wrap={340}>
            a prompt cannot add knowledge the model never learned
          </Label>
          <Box x={720} y={400} w={400} h={200} tone="warning" fill="soft" delay={0.5} />
          <Label x={720} y={340} size="sm" weight={650} tone="warning" delay={0.5}>
            not a guess
          </Label>
          <Label x={720} y={420} size="sm" wrap={340} delay={0.5}>
            a clever-sounding prompt that was never tested is a guess
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>
          A prompt = everything the model receives
        </Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="accent">
          a clear instruction
        </Label>
        <Label x={90} y={435} anchor="start" size="sm" tone="info">
          the context it cannot guess, the data kept separate
        </Label>
        <Label x={90} y={485} anchor="start" size="sm" tone="success">
          the output format
        </Label>
        <Label x={90} y={535} anchor="start" size="sm" tone="muted">
          then test on examples and revise
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Build a better prompt',
  steps: [
    { caption: 'A **prompt** is everything a large language model (LLM) receives: the system message, the user message and any data pasted in. The model only predicts how that text continues.', duration: 9500 },
    { caption: 'A support app pastes in a customer review and asks “What about this?”. The answer is friendly and rambling: the model has to guess what we want.', duration: 9500 },
    { caption: 'Replace the vague request with a clear **instruction**: find the main complaint and the team that should fix it. The answer is now on task, but it cannot name a team it has never heard of.', duration: 11000 },
    { caption: 'Add **context**, the facts the model cannot guess: who it is helping. Now the answer routes the complaint to the hardware team, in a free-text sentence.', duration: 10000 },
    {
      caption: 'Add the **format**: reply only as JSON with an issue and a team. The answer is now data the app can read and route automatically.',
      checkpoint: {
        prompt: 'The app must route each review to a team automatically. Which addition makes the answer something code can read?',
        options: ['A longer instruction', 'More context about the company', 'An output format, such as JSON with fixed keys'],
        answer: 2,
        explanation: 'Instruction and context make the answer right; only a format makes it machine-readable, so code can pick out the team.',
      },
      duration: 11000,
    },
    { caption: '**Prompt engineering** is designing this input and then checking it: write the prompt, run it on a set of real example inputs, compare the outputs with what you expected, revise one thing, repeat.', duration: 11500 },
    { caption: 'It is not magic words. A prompt cannot add knowledge the model never learned, and a clever-sounding prompt that was never tested is just a guess.', duration: 9500 },
    { caption: 'Interview answer: a prompt is all the text the model receives, and the model only continues it. Prompt engineering means a clear instruction, the needed context and an output format, then testing on examples and revising.', duration: 11500 },
  ],
  Scene,
});
