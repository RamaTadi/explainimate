'use client';
import { Arrow, Box, CodeBlock, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the source text ink · the model's reply info · the schema accent
 *   parses / valid success · parse failure danger · wrong content warning
 * Replies are illustrative.
 */

const SCHEMA = `schema = {
  "type": "object",
  "properties": {
    "name":   {"type": "string"},
    "amount": {"type": "number"}},
  "required": ["name", "amount"],
}`;

interface Reply {
  prompt: string;
  text: string;
  verdict: string;
  tone: Tone;
}
const REPLIES: Record<number, Reply> = {
  1: { prompt: 'prompt: “Who paid, and how much?”', text: 'Sure! Asha paid 500 rupees.', verdict: 'json.loads → error', tone: 'danger' },
  2: { prompt: 'prompt: “Reply only with JSON: name, amount.”', text: 'Here you go:\n{"name": "Asha", "amount": "500 rupees"}', verdict: 'extra text, wrong type', tone: 'danger' },
  4: { prompt: 'structured output: the schema is sent with the request', text: '{"name": "Asha", "amount": 500}', verdict: 'parses ✓  matches schema ✓', tone: 'success' },
  5: { prompt: 'structured output: the schema is sent with the request', text: '{"name": "Asha", "amount": 5000}', verdict: 'parses ✓  matches schema ✓  but wrong', tone: 'warning' },
};
const PIPE = ['parse', 'check schema', 'check rules', 'use it'];
const PX = (i: number) => 150 + i * 235;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const r = REPLIES[s];

  return (
    <>
      <SceneTitle sub="code needs data, not prose">Structured output</SceneTitle>

      <Dim when={final} to={0.08}>
        <Box x={500} y={185} w={900} h={56} tone="ink" fill="soft" />
        <Label x={70} y={185} anchor="start" size="sm" mono>
          {'source: "Asha paid 500 rupees on 3 March."'}
        </Label>
        <Label x={70} y={240} anchor="start" size="sm" tone="muted" show={s === 0}>
          the app wants:  {'{"name": …, "amount": …}'}  to store in a database
        </Label>

        {/* the prompt used and the reply that came back */}
        {r && (
          <Place key={`r${s}`}>
            <Label x={70} y={250} anchor="start" size="sm" tone="muted">
              {r.prompt}
            </Label>
            <Travel path={[[500, 275], [500, 320]]} tone="info" label="reply" w={90} h={34} duration={0.6} absorb />
            <Box x={340} y={410} w={600} h={150} tone="info" fill="soft" delay={0.5} />
            <Label x={60} y={410} anchor="start" size="sm" mono wrap={560} delay={0.6}>
              {r.text}
            </Label>
            <Box x={820} y={410} w={300} h={150} tone={r.tone} fill="soft" delay={1.2} glow={s === 5} glowTone="warning" />
            <Label x={820} y={410} size="sm" weight={650} tone={r.tone} wrap={260} delay={1.3}>
              {r.verdict}
            </Label>
          </Place>
        )}
        <Label x={500} y={560} size="sm" tone="danger" wrap={860} show={s === 2} delay={1.6}>
          works most of the time, but sometimes adds text, a code block, misses a key or uses the wrong type
        </Label>
        <Label x={500} y={560} size="sm" tone="success" wrap={860} show={s === 4} delay={1.6}>
          JSON mode: guaranteed to parse. Structured outputs: also guaranteed to match the schema.
        </Label>
        <Label x={500} y={560} size="sm" tone="warning" wrap={860} show={s === 5} delay={1.6}>
          the schema fixes the format, not the facts: the source said 500
        </Label>

        {/* the schema */}
        <Place show={s === 3}>
          <CodeBlock code={SCHEMA} x={40} y={270} w={560} lineH={40} highlight={[4, 5, 6]} highlightTone="accent" title="a JSON schema" />
          <Arrow from={[620, 430]} to={[760, 430]} tone="accent" label="sent with the request" />
          <Label x={850} y={500} size="sm" tone="accent" wrap={240} delay={0.6}>
            required keys and their types
          </Label>
        </Place>

        {/* the app still checks */}
        <Place show={s === 6}>
          <Label x={70} y={270} anchor="start" size="sm" tone="muted">
            the app’s side, for every reply:
          </Label>
          {PIPE.map((p, i) => (
            <Place key={p} delay={0.2 + i * 0.4}>
              <Box x={PX(i)} y={380} w={200} h={70} label={p} labelSize="sm" tone={i === 3 ? 'success' : 'ink'} fill="soft" />
              {i < 3 && <Arrow from={[PX(i) + 100, 380]} to={[PX(i + 1) - 100, 380]} tone="muted" />}
            </Place>
          ))}
          <Arrow from={[PX(1), 415]} to={[PX(1) + 70, 527]} tone="danger" dashed delay={1.8} label="fail" />
          <Arrow from={[PX(2), 415]} to={[PX(2) - 70, 527]} tone="danger" dashed delay={1.8} />
          <Box x={(PX(1) + PX(2)) / 2} y={560} w={380} h={64} tone="danger" fill="soft" label="retry with the error, or flag" labelSize="sm" delay={2} />
          <Label x={500} y={660} size="sm" tone="muted" wrap={860} delay={2.4}>
            rules: amount above 0, a known customer, matches the source
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>
          Getting data out of an LLM
        </Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="danger">
          ask for JSON in the prompt: usually works
        </Label>
        <Label x={90} y={435} anchor="start" size="sm" tone="info">
          JSON mode: always parses
        </Label>
        <Label x={90} y={485} anchor="start" size="sm" tone="accent">
          structured outputs: always matches your schema
        </Label>
        <Label x={90} y={535} anchor="start" size="sm" tone="warning">
          content can still be wrong: validate, retry, flag
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'From text to data',
  steps: [
    { caption: 'An app reads payment notes and must store who paid and how much. It needs **data**: a name and a number it can save and add up, not a sentence.', duration: 9000 },
    { caption: 'Ask a plain question and the large language model (LLM) answers like a person: “Sure! Asha paid 500 rupees.” The code calls `json.loads` to turn text into a dict, and it fails.', duration: 10500 },
    { caption: 'Ask for **JSON** (JavaScript Object Notation: keys and values, like a Python dict) in the prompt. It works most of the time, but sometimes a sentence sneaks in, or the amount comes back as the text “500 rupees”.', duration: 11500 },
    { caption: 'The stronger option: send a **JSON schema** with the request. A schema is a description of the shape you need: which keys are required and what type each value has.', duration: 10000 },
    { caption: '**JSON mode** guarantees the reply parses as JSON. **Structured outputs** go further: the reply always matches your schema, so `amount` is a number, every time.', duration: 10500 },
    {
      caption: 'But the reply says 5000 while the source said 500. It parses and matches the schema perfectly, and it is still **wrong**. The schema fixes the format, not the facts.',
      checkpoint: {
        prompt: 'The reply now always matches the schema. Is the data inside it guaranteed to be correct?',
        options: ['Yes: the schema checks it', 'No: the shape is guaranteed, the content is not'],
        answer: 1,
        explanation: 'A schema says “amount is a number”, not “amount is the right number”. The model can still misread the source or invent a value.',
      },
      duration: 11000,
    },
    { caption: 'So the app still checks every reply: parse it, check the schema, check **business rules** (amount above 0, a known customer). On failure, retry with the error message or flag it for a human.', duration: 11500 },
    { caption: 'Interview answer: prompting for JSON usually works, JSON mode guarantees it parses, structured outputs guarantee it matches my schema. The content can still be wrong, so I validate, retry and flag failures.', duration: 11500 },
  ],
  Scene,
});
