'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the step being applied accent · converted success · could not be read warning · error or lost value danger
 */

const CODE = 'clean = raw.astype(str).str.replace(",", "")\nnums = pd.to_numeric(clean, errors="coerce")\nbad = raw[nums.isna() & raw.notna()]';
const FIRST_TRY = 'nums = pd.to_numeric(raw)';
const COERCE = 'nums = pd.to_numeric(raw, errors="coerce")';
const RAW = ['120', '"85.5"', '"N/A"', '"1,200"', '" 40 "', 'None'];
const CLEAN = ['"120"', '"85.5"', '"N/A"', '"1200"', '" 40 "', 'NaN'];
/** Converting raw directly, without line 1. */
const DIRECT = ['120.0', '85.5', 'NaN', 'NaN', '40.0', 'NaN'];
const NUMS = ['120.0', '85.5', 'NaN', '1200.0', '40.0', 'NaN'];
const X = 40;
const TY = 325;
const RH = 54;
const W = 165;
const y = (i: number) => TY + RH * (i + 1.5);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const direct = c.during(2, 3);
  const shown = c.pick({ 0: 0, 2: 3, 3: 6, 4: 0, 5: 6 });
  const from = c.pick({ 0: 0, 3: 3, 4: 0 });
  const vals = direct ? DIRECT : NUMS;
  const tint: Record<number, Tone> = c.pick<Record<number, Tone>>({
    0: {},
    1: { 2: 'danger' },
    2: { 2: 'warning' },
    3: { 3: 'danger' },
    4: { 3: 'accent' },
    5: { 3: 'success' },
    6: { 2: 'warning' },
    7: { 0: 'success', 1: 'success', 2: 'warning', 3: 'success', 4: 'success' },
  });
  const note = c.pick<[string, Tone]>({
    0: ['One real number, four texts (in quotes) and one missing entry.', 'muted'],
    1: ['ValueError: Unable to parse string "N/A"', 'danger'],
    2: ['errors="coerce": write NaN and carry on', 'warning'],
    3: ['"1,200" was a good price. Now it is lost, without an error.', 'danger'],
    4: ['everything is text, commas are gone', 'accent'],
    5: ['now "1200" can be read', 'success'],
    6: ['bad = ["N/A"]\nIt had a value before and has none now. The entry None was empty from the start.', 'warning'],
    7: ['four prices saved, one entry to ask about', 'success'],
  });

  return (
    <>
      <SceneTitle sub="numbers, text and gaps in one price column">Turn messy text into numbers</SceneTitle>
      <CodeBlock x={40} y={125} w={710} lineH={36} code={s < 2 ? FIRST_TRY : s < 4 ? COERCE : CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [1], 4: [1], 5: [2], 6: [3], 7: [] })} highlightTone={s === 1 || s === 3 ? 'danger' : 'accent'} />

      <Table columns={['raw', 'clean', 'nums']} colW={W} rowH={RH} x={X} y={TY} rows={RAW.map((r) => [r])} highlightRows={tint} />
      {CLEAN.map((v, i) => (
        <Label key={`c${i}`} x={X + W + 14} y={y(i)} anchor="start" size="sm" mono tone={i === 5 ? 'muted' : i === 3 && s === 4 ? 'accent' : 'ink'} show={s >= 4} delay={s === 4 ? 0.4 + i * 0.2 : 0}>{v}</Label>
      ))}
      {vals.map((v, i) => (
        <Label key={`${direct ? 'd' : 'n'}${i}`} x={X + 2 * W + 14} y={y(i)} anchor="start" size="sm" mono weight={700} tone={v === 'NaN' ? (s === 3 && i === 3 ? 'danger' : i === 5 ? 'muted' : 'warning') : 'success'} show={i < shown} delay={(c.during(2, 3) || s === 5) && i >= from ? 0.5 + (i - from) * 0.25 : 0}>{v}</Label>
      ))}

      <Label key={`n${s}`} x={580} y={510} anchor="start" size="sm" weight={650} tone={note[1]} wrap={375} delay={s === 3 || s === 5 ? 1.5 : 0.5}>{note[0]}</Label>
    </>
  );
}

export default defineChapter({
  title: 'Turn a messy text column into numbers',
  steps: [
    { caption: 'A price column straight from a file. One entry is a number, others are text, one is missing. We cannot add these up until they are all **numbers**.' },
    { caption: '`to_numeric` does the converting. On its own it stops with an **error** at the first entry it cannot read, here "N/A".' },
    { caption: 'With `errors="coerce"` it doesn\'t stop. It writes `NaN`, the marker for a missing number, and goes on.', duration: 7000 },
    {
      caption: 'But look further down: "1,200" also becomes `NaN`, because of the comma. A real price disappears and **nobody is told**.',
      duration: 9500,
      checkpoint: {
        prompt: 'What does to_numeric with errors="coerce" make of the text "1,200"?',
        options: ['1200.0', '1.2', 'NaN'],
        answer: 2,
        explanation: 'It does not understand the comma between the digits, so the entry is treated like any other unreadable text.',
      },
    },
    { caption: 'So we clean first, in a new line 1. `astype(str)` makes every entry text, and `replace` removes the commas.', duration: 7500 },
    { caption: 'Now convert the clean column. "1200" becomes **1200.0**. The spaces around 40 were never a problem.', duration: 7500 },
    { caption: 'Line 3 checks what was lost: entries that **had** a value in `raw` but are `NaN` in `nums`. Only "N/A" is left, and that is fine.', duration: 9000 },
    { caption: 'In the interview: clean the known patterns, convert with `errors="coerce"`, then **look at what turned into NaN**. Coerce hides problems, so always check.' },
  ],
  Scene,
});
