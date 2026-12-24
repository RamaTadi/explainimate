'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: characters ink · the run of digits being handled accent · numbers in the set success · a repeat warning · the mistake danger
 */

const CODE = 'import re\n\ndef count_unique_numbers(text):\n    parts = re.findall(r"\\d+", text)\n    numbers = {int(p) for p in parts}\n    return len(numbers)';
const TEXT = 'b8x24k08z5y24'.split('');
const CELL = 58;
const X = 86;
const TY = 445;
const PY = 565;
const NY = 688;
/** Runs of digits: text, first index, last index, slot in the set. */
const RUNS: { t: string; a: number; b: number; slot: number }[] = [
  { t: '8', a: 1, b: 1, slot: 0 },
  { t: '24', a: 3, b: 4, slot: 1 },
  { t: '08', a: 6, b: 7, slot: 0 },
  { t: '5', a: 9, b: 9, slot: 2 },
  { t: '24', a: 11, b: 12, slot: 1 },
];
const mid = (k: number) => (cellX(X, RUNS[k]!.a, CELL) + cellX(X, RUNS[k]!.b, CELL)) / 2;
const SET = ['8', '24', '5'];
/** Step at which each set value arrives. */
const BORN = [3, 3, 5];
const nx = (n: number) => 275 + n * 110;
/** Step → runs converted in it. */
const DO: Record<number, number[]> = { 3: [0, 1], 4: [2], 5: [3], 6: [4] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const now = DO[s] ?? [];
  const repeat = s === 4 || s === 6;
  const trap = s === 8;
  const inSet = s >= 3 && !trap;
  const digits: Record<number, Tone> = {};
  RUNS.forEach((r, k) => {
    if ((s === 1 && k === 0) || (s === 2 && k > 0)) for (let i = r.a; i <= r.b; i++) digits[i] = 'accent';
  });

  return (
    <>
      <SceneTitle sub="digits side by side form one number">Count the different numbers</SceneTitle>
      <CodeBlock x={40} y={125} w={620} lineH={36} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [4], 3: [5], 7: [6], 8: [5], 9: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Cells values={TEXT} x={X} y={TY} cell={CELL} label="text" indices={false} highlight={digits} />

      <Label x={40} y={PY - 50} anchor="start" size="sm" mono tone="muted" show={s >= 1}>parts</Label>
      {RUNS.map((r, k) => {
        const on = now.includes(k);
        const bad = trap && (k === 0 || k === 2);
        const tone: Tone = bad ? 'danger' : on ? (repeat ? 'warning' : 'accent') : 'muted';
        return <Box key={k} x={mid(k)} y={PY} w={r.t.length * 16 + 64} h={52} mono labelSize="sm" label={`"${r.t}"`} tone={tone} fill={tone === 'muted' ? 'surface' : 'soft'} show={k === 0 ? s >= 1 : s >= 2} delay={s === 1 ? 1.2 : s === 2 ? 1 + k * 0.3 : 0} />;
      })}
      {RUNS.map((r, k) => ((s === 1 && k === 0) || (s === 2 && k > 0) ? <Travel key={k} path={[[mid(k), TY], [mid(k), PY]]} label={r.t} tone="accent" delay={s === 1 ? 0.5 : 0.3 + k * 0.3} duration={0.7} absorb /> : null))}

      <Label x={40} y={NY} anchor="start" size="sm" mono tone="muted" show={inSet}>numbers</Label>
      <Box x={385} y={NY} w={345} h={78} dashed tone="faint" fill="none" show={inSet} />
      {SET.map((n, k) => {
        const hit = repeat && RUNS[now[0]!]!.slot === k;
        return <Box key={n} x={nx(k)} y={NY} w={90} h={56} mono label={n} tone={hit ? 'warning' : 'success'} fill={hit || s >= 7 ? 'soft' : 'surface'} show={s >= BORN[k]! && !trap} delay={s === BORN[k] ? 1.5 + (s === 3 ? k * 0.6 : 0) : 0} />;
      })}
      {now.map((k, n) => <Travel key={`${s}-${k}`} path={[[mid(k), PY], [nx(RUNS[k]!.slot), NY]]} label={`int → ${Number(RUNS[k]!.t)}`} tone={repeat ? 'warning' : 'accent'} delay={0.5 + n * 0.6} duration={1} absorb />)}

      <Label key={`r${s}`} x={600} y={NY} anchor="start" size="sm" tone="warning" weight={600} show={repeat} delay={1.5}>{s === 4 ? '8 is already there' : '24 is already there'}</Label>
      <Label x={600} y={NY} anchor="start" size="md" tone="success" weight={650} show={s === 7 || s >= 9}>3 different numbers</Label>
      <Label x={40} y={655} anchor="start" size="sm" mono tone="danger" show={trap} delay={0.4}>{'set(parts) = {"8", "24", "08", "5"}'}</Label>
      <Label x={40} y={702} anchor="start" size="sm" tone="danger" weight={600} show={trap} delay={0.9}>4: as text, &quot;8&quot; and &quot;08&quot; are different</Label>
    </>
  );
}

export default defineChapter({
  title: 'Count the different numbers hidden in a string',
  steps: [
    { caption: 'Letters and digits are mixed in this text. Digits side by side form **one number**. How many different numbers are hidden here?' },
    { caption: 'Search with a **regular expression**, a pattern for text. `\\d` means a digit and `+` means one or more, so `\\d+` catches a whole run of digits. The first run is `"8"`.', duration: 10000 },
    { caption: '`findall` returns every run up to the end. The letters only separate them. The parts are still **text**, not numbers.', duration: 8000 },
    { caption: 'Turn each part into a number with `int` and put it in a **set**, which keeps each value once. 8 and 24 are new.', duration: 7500 },
    {
      caption: '`int("08")` drops the leading zero and gives 8. The set already holds 8, so nothing is added.',
      duration: 7500,
      checkpoint: {
        prompt: 'The set holds 8 and 24. The next part is "08". What happens?',
        options: ['The set grows to 3 values', 'Nothing is added', 'int("08") raises an error'],
        answer: 1,
        explanation: 'int("08") is 8, and 8 is already in the set.',
      },
    },
    { caption: '5 is new, so it goes in.', duration: 4500 },
    { caption: 'The second 24 is a plain repeat. The set stays the same.', duration: 5500 },
    { caption: '`len` counts the values in the set: **3**.', duration: 5000 },
    { caption: 'The trap: without `int` you compare text. `"8"` and `"08"` are different texts, so the count becomes 4.', duration: 8000 },
    { caption: 'In the interview: **find the runs, convert, put them in a set, take the length**. First ask whether minus signs or decimal points can appear, because `\\d+` ignores both.' },
  ],
  Scene,
});
