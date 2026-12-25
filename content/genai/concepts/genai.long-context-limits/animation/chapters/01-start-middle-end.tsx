'use client';
import { Box, Dim, Label, LineChart, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the long document ink · the hidden facts info · reliably found success
 *   often missed warning · costs of long input danger · fixes accent
 * The U-shaped curve is illustrative: its depth varies by model and task.
 */

const DOC_Y = 250;
const FACTS = [
  { key: 'start', label: 'fact at the start', x: 160, found: true },
  { key: 'middle', label: 'fact in the middle', x: 500, found: false },
  { key: 'end', label: 'fact at the end', x: 840, found: true },
];
const LINES = Array.from({ length: 23 }, (_, i) => 105 + i * 36);

const CURVE: [number, number][] = [
  [0, 0.92],
  [10, 0.85],
  [25, 0.72],
  [40, 0.62],
  [50, 0.6],
  [60, 0.63],
  [75, 0.72],
  [90, 0.84],
  [100, 0.9],
];

const COSTS: { title: string; why: string; tone: Tone }[] = [
  { title: 'money', why: 'pay for every input token', tone: 'danger' },
  { title: 'time', why: 'read it all before replying', tone: 'danger' },
  { title: 'distraction', why: 'similar but wrong passages', tone: 'danger' },
];
const FIXES = ['send only the relevant passages', 'key facts and instructions at the edges', 'test with hidden facts at your real lengths'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const docPart = s <= 3;
  const final = s === 7;
  const asked = s >= 1 && s <= 3;

  return (
    <>
      <SceneTitle sub="a bigger window is not used evenly">Lost in the middle</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* the long document with three hidden facts */}
        <Place show={docPart}>
          <Label x={500} y={160} size="sm" tone="muted">
            one long input: a 100-page report
          </Label>
          <Box x={500} y={DOC_Y} w={860} h={90} tone="ink" fill="surface" />
          {LINES.map((lx) => (
            <Box key={lx} x={lx} y={DOC_Y} w={22} h={56} tone="faint" fill="soft" radius={3} strokeWidth="hair" />
          ))}
          {FACTS.map((f, i) => (
            <Box key={f.key} x={f.x} y={DOC_Y} w={60} h={70} tone="info" fill="solid" delay={0.3 + i * 0.3} glow={s === 0} glowTone="info" />
          ))}
          {FACTS.map((f) => (
            <Label key={`l${f.key}`} x={f.x} y={DOC_Y + 75} size="sm" tone="info">
              {f.label}
            </Label>
          ))}
        </Place>

        {/* the question at the end of the prompt */}
        <Place show={asked}>
          <Box x={500} y={430} w={600} h={64} tone="warning" fill="soft" label="then a question about one fact" labelSize="sm" />
        </Place>

        {FACTS.map((f) => (
          <Place key={`r${f.key}`} show={(s === 2 && f.found) || (s === 3)} delay={0.3}>
            <Box x={f.x} y={560} w={250} h={90} tone={f.found ? 'success' : 'warning'} fill="soft" glow={s === 3 && !f.found} glowTone="warning" />
            <Label x={f.x} y={545} size="sm" weight={650} tone={f.found ? 'success' : 'warning'}>
              {f.found ? '✓ found reliably' : '✗ often missed'}
            </Label>
            <Label x={f.x} y={580} size="xs" tone="muted">
              {f.found ? (f.key === 'start' ? 'read first' : 'next to the question') : 'buried in the middle'}
            </Label>
          </Place>
        ))}

        {/* the U-shaped curve */}
        <Place show={s === 4}>
          <LineChart x={170} y={200} w={680} h={340} xDomain={[0, 100]} yDomain={[0, 1]} xLabel="where the fact sits in the input (%) →" yLabel="chance of a correct answer (illustrative)" series={[{ id: 'u', points: CURVE, tone: 'accent' }]} />
          <Label x={170} y={590} size="sm" tone="success">
            start
          </Label>
          <Label x={510} y={390} size="sm" tone="warning" weight={650} delay={1.2}>
            the dip: lost in the middle
          </Label>
          <Label x={850} y={590} size="sm" tone="success">
            end
          </Label>
        </Place>

        {/* other costs of long input */}
        {COSTS.map((k, i) => (
          <Place key={k.title} show={s === 5} delay={i * 0.35} from="up">
            <Box x={200 + i * 300} y={330} w={270} h={150} tone={k.tone} fill="soft" />
            <Label x={200 + i * 300} y={295} size="md" weight={650} tone={k.tone}>
              {k.title}
            </Label>
            <Label x={200 + i * 300} y={355} size="sm" wrap={240}>
              {k.why}
            </Label>
          </Place>
        ))}

        {/* fixes */}
        {FIXES.map((f, i) => (
          <Place key={f} show={s === 6} delay={i * 0.4} from="left">
            <Box x={500} y={250 + i * 120} w={760} h={84} tone="accent" fill="soft" />
            <Label x={150} y={250 + i * 120} anchor="start" size="sm">
              {`${i + 1} · ${f}`}
            </Label>
          </Place>
        ))}
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={340} anchor="start" size="sm" weight={650}>
          Bigger window ≠ evenly used window
        </Label>
        <Label x={100} y={395} anchor="start" size="sm" tone="warning">
          middle facts are missed more than start or end
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="danger">
          long input: more cost, slower, more distraction
        </Label>
        <Label x={100} y={505} anchor="start" size="sm" tone="accent">
          send less, put key facts at the edges, test
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Start, middle and end',
  steps: [
    { caption: 'A large context window lets you paste a whole report into one call. To see how well the model uses it, hide one fact near the **start**, one in the **middle** and one near the **end**.', duration: 10000 },
    { caption: 'Then ask a question about each fact, placed after the report. This is a **needle-in-a-haystack** test: one small fact hidden in a lot of text.', duration: 8500 },
    { caption: 'The facts at the start and at the end are found **reliably**. The start is read first; the end sits right before the question.', duration: 8500 },
    {
      caption: 'The fact in the middle is **missed more often**, even though it is inside the window. The model is allowed to read it, but does not use it as reliably.',
      checkpoint: {
        prompt: 'The middle fact is inside the context window. Is it found as reliably as the facts at the start and end?',
        options: ['Yes: everything inside the window is used equally', 'No: middle facts are missed more often', 'It is never found'],
        answer: 1,
        explanation: 'Fitting in the window only means the model can read it. In practice models use the start and the end of a long input most reliably.',
      },
      duration: 10000,
    },
    { caption: 'Plot the chance of a correct answer against where the fact sits and you get a **U shape**. The dip is called **lost in the middle**. Its depth varies by model and task (this curve is illustrative), so measure it.', duration: 12000 },
    { caption: 'Long inputs cost in other ways too: you **pay** for every input token, the reply comes **later** because the model reads it all first, and similar but irrelevant text can **distract** it.', duration: 11000 },
    { caption: 'So: send only the **relevant passages**, put the instructions and key facts at the **start or end**, and **test** with hidden facts at the lengths you really use.', duration: 10000 },
    { caption: 'Interview answer: a bigger window lets the model read more, not use it evenly. Middle facts get lost more often, and long inputs are costly, slow and distracting, so send less and put key facts at the edges.', duration: 11000 },
  ],
  Scene,
});
