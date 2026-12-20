'use client';
import { Arrow, Box, Dim, Label, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   prompt v1 muted · prompt v2 (the edit) accent · correct output success
 *   wrong output / regression danger · the test set ink · noise warning
 * The test set and model outputs are illustrative; scores computed: 4/6 = 0.67, 5/6 = 0.83.
 */

const TESTS: [string, string, string, string][] = [
  ['My parcel never arrived', 'delivery', 'delivery', 'delivery'],
  ['Charged twice for one book', 'refund', 'other', 'refund'],
  ['Can I return a damaged book?', 'refund', 'refund', 'refund'],
  ['Do you sell gift cards?', 'other', 'other', 'refund'],
  ['Where is my order?', 'delivery', 'delivery', 'delivery'],
  ['Still waiting for my refund', 'refund', 'delivery', 'refund'],
];
const TX = 40;
const TY = 290;
const COLS = [430, 150, 170, 170];
const RH = 50;
const colMid = (i: number) => TX + COLS.slice(0, i).reduce((a, b) => a + b, 0) + COLS[i]! / 2;
const mark = (got: string, want: string) => `${got} ${got === want ? '✓' : '✗'}`;
const LOOP = ['edit prompt', 'run test set', 'compare scores', 'read failures'];
const LOOP_P: [number, number][] = [
  [500, 300],
  [760, 450],
  [500, 600],
  [240, 450],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const loop = s === 7;
  const single = s <= 1;
  const rowsIdx = single ? [1] : TESTS.map((_, i) => i);
  const showV1 = s === 0 || s === 1 || s >= 3;
  const showV2 = s === 1 || s >= 4;
  const rows = rowsIdx.map((i) => {
    const [m, want, a, b] = TESTS[i]!;
    return [m, want, showV1 ? mark(a, want) : '', showV2 ? mark(b, want) : ''];
  });
  const highlight: Record<number, Tone> = {};
  if (s >= 5 && s <= 6) highlight[3] = 'danger';
  if (single) highlight[0] = s === 0 ? 'danger' : 'success';

  return (
    <>
      <SceneTitle sub="score both versions on the same examples">Is the new prompt better?</SceneTitle>

      <Dim when={final || loop} to={final ? 0.08 : 0}>
        {/* the prompt and its edit */}
        <Box x={500} y={195} w={920} h={76} tone={s >= 1 ? 'accent' : 'muted'} fill="surface" />
        <Label x={60} y={s >= 1 ? 178 : 195} anchor="start" size="sm" mono tone="muted">
          v1: Classify as refund, delivery or other.
        </Label>
        <Label x={60} y={212} anchor="start" size="sm" mono tone="accent" show={s >= 1}>
          v2: + Charges and money back count as refund.
        </Label>

        <Table x={TX} y={TY} columns={['message', 'expected', 'v1', 'v2']} colW={COLS} rowH={RH} rows={rows} rowKeys={rowsIdx.map((i) => TESTS[i]![0])} highlightRows={highlight} highlightCols={s === 3 ? { 2: 'muted' } : s === 4 ? { 3: 'accent' } : {}} stagger={0.15} />

        <Label x={colMid(3)} y={TY + 2 * RH + 30} size="sm" tone="success" show={s === 1} delay={0.4}>
          fixed! ship it?
        </Label>

        {/* scores */}
        <Place show={s >= 3}>
          <Label x={colMid(2)} y={TY + 7 * RH + 30} size="md" weight={650} tone="muted">
            4/6
          </Label>
          <Label x={colMid(1) - 40} y={TY + 7 * RH + 30} size="sm" tone="muted">
            score:
          </Label>
        </Place>
        <Label x={colMid(3)} y={TY + 7 * RH + 30} size="md" weight={650} tone="accent" show={s >= 4} delay={s === 4 ? 1.2 : 0}>
          5/6
        </Label>
        {s === 3 && <Travel key="r1" path={[[colMid(2), TY + RH], [colMid(2), TY + 7 * RH]]} tone="muted" w={20} h={20} duration={1} absorb />}
        {s === 4 && <Travel key="r2" path={[[colMid(3), TY + RH], [colMid(3), TY + 7 * RH]]} tone="accent" w={20} h={20} duration={1} absorb />}

        <Label x={colMid(0)} y={TY + 8 * RH + 22} size="sm" tone="danger" show={s === 5}>
          regression: it worked before
        </Label>
        <Label x={500} y={TY + 8 * RH + 22} size="sm" tone="warning" show={s === 6}>
          outputs vary: temperature 0 or repeat runs
        </Label>
      </Dim>

      {/* the loop */}
      <Place show={loop}>
        {LOOP.map((t, i) => (
          <Box key={t} x={LOOP_P[i]![0]} y={LOOP_P[i]![1]} w={230} h={70} label={t} labelSize="sm" tone={i === 0 ? 'accent' : i === 3 ? 'danger' : 'ink'} fill="surface" delay={i * 0.3} />
        ))}
        {LOOP.map((t, i) => {
          const a = LOOP_P[i]!;
          const b = LOOP_P[(i + 1) % 4]!;
          return <Arrow key={`a-${t}`} from={a} to={b} trim={[80, 80]} bend={0.25} tone="faint" delay={0.3 + i * 0.3} />;
        })}
        <Label x={500} y={450} size="sm" tone="muted" wrap={300} delay={1.4}>
          add every real failure to the test set
        </Label>
      </Place>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={345} anchor="start" size="sm" weight={650}>
          Testing a prompt change
        </Label>
        <Label x={100} y={400} anchor="start" size="sm" tone="accent">
          run old and new on the same test set; compare scores
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="danger">
          read the failures: look for regressions
        </Label>
        <Label x={100} y={500} anchor="start" size="sm" tone="warning">
          control noise; grow the set with real failures
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Before and after, on a test set',
  steps: [
    { caption: 'A support bot labels “Charged twice for one book” as **other**. It should be **refund**. Time to change the prompt.', duration: 8000 },
    { caption: 'Prompt v2 adds one line: “Charges and money back count as refund.” Retry that one message: **refund**. Fixed! It is tempting to ship now.', duration: 9500 },
    { caption: 'Instead, use a **test set**: realistic inputs, each with its known correct answer. Here, six messages (illustrative). Every prompt version runs on all of them.', duration: 10000 },
    { caption: 'Run the old prompt, v1, over the whole set. It gets 4 of 6 right: a **score** of 0.67. This is the number to beat.', duration: 9000 },
    {
      caption: 'Now run v2 over the same six. It fixes both refund messages, so the score rises to **5 of 6**, 0.83. Better, but look closely at the column.',
      checkpoint: {
        prompt: 'v2 fixed the “charged twice” message. What will v2 score on all six?',
        options: ['6/6: everything still passes', '5/6: better overall, but something else broke', '4/6: no change'],
        answer: 1,
        explanation: 'v2 fixes two refund messages but now labels “Do you sell gift cards?” as refund: 5 of 6.',
      },
      duration: 10500,
    },
    { caption: '“Do you sell gift cards?” used to pass and now fails: a **regression**. The new rule was applied too widely. Retrying one example would never have shown it. Read the failures, then edit again.', duration: 11500 },
    { caption: 'Watch the noise too: the same prompt can give different outputs run to run. Use temperature 0 or run each case a few times, and do not trust a one-example difference on a tiny set.', duration: 11000 },
    { caption: 'So prompt work is a **loop**: edit the prompt, run the test set, compare scores, read the failures, and edit again. Every real failure you meet becomes a new test case.', duration: 10500 },
    { caption: 'Interview answer: run the old and new prompt on the same test set of inputs with known answers, compare the scores, and read the failures for regressions. One fixed example proves nothing.', duration: 10500 },
  ],
  Scene,
});
