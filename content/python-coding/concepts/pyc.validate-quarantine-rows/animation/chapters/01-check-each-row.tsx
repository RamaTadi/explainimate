'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the row being checked accent · valid success · rejected danger
 */

const CODE = 'def find_problem(row):\n    parts = row.split(",")\n    if len(parts) != 3:\n        return "not 3 fields"\n    name, age, email = parts\n    if not age.isdigit():\n        return "age not a number"\n    if "@" not in email:\n        return "email has no @"\n    return None';
const ROWS = ['Ana,31,ana@x.io', 'Ben,abc,ben@x.io', 'Cara,28', 'Dev,45,dev.x.io', 'Eli,52,eli@x.io'];
const REASON = ['', 'age not a number', 'not 3 fields', 'email has no @', ''];
const VALID: [string, number, string][] = [['Ana', 31, 'ana@x.io'], ['Eli', 52, 'eli@x.io']];
const RX = 790;
const rowY = (i: number) => 168 + i * 50;
const TY = 520;
const RH = 42;
const BX = 380;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const running = c.during(1, 5);
  const i = s - 1;
  const trap = s === 6;
  const nValid = c.pick({ 0: 0, 1: 1, 5: 2 });
  const nBad = c.pick({ 0: 0, 2: 1, 3: 2, 4: 3 });
  const bad = running && REASON[i] !== '';
  const toneOf = (k: number): Tone => {
    if (running && k === i) return 'accent';
    if (trap) return k === 2 ? 'danger' : 'faint';
    if (s === 0 || (running && k > i)) return 'ink';
    return REASON[k] ? 'danger' : 'success';
  };
  const note = c.pick<[string, Tone]>({
    0: ['Which rows are good?', 'muted'],
    1: ['all checks pass: None', 'success'],
    2: ['"abc" is not a number', 'danger'],
    3: ['only 2 parts: stop here', 'danger'],
    4: ['no @ in dev.x.io', 'danger'],
    5: ['all checks pass: None', 'success'],
    6: ['3 names but only 2 parts: ValueError', 'danger'],
    7: ['2 valid + 3 rejected = 5 rows in', 'success'],
  });
  const target: [number, number] = bad ? [BX + 120, TY + RH * (nBad + 0.5)] : [150, TY + RH * (nValid + 0.5)];

  return (
    <>
      <SceneTitle sub="keep the good rows, set the bad ones aside with a reason">Validate and quarantine rows</SceneTitle>
      <CodeBlock x={40} y={125} w={560} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 6, 8, 10], 2: [6, 7], 3: [3, 4], 4: [8, 9], 5: [3, 6, 8, 10], 6: [5], 7: [] })} highlightTone={bad || trap ? 'danger' : 'accent'} />

      {ROWS.map((r, k) => (
        <Box key={r} x={RX} y={rowY(k)} w={300} h={42} mono labelSize="sm" label={r} tone={toneOf(k)} fill={toneOf(k) === 'ink' || toneOf(k) === 'faint' ? 'surface' : 'soft'} />
      ))}
      <Label key={`n${s}`} x={RX - 150} y={438} anchor="start" size="sm" weight={650} tone={note[1]} wrap={330} delay={running ? 0.6 : 0.3}>{note[0]}</Label>

      <Table label="valid" columns={['name', 'age', 'email']} colW={[80, 70, 150]} rowH={RH} x={40} y={TY} rows={VALID.slice(0, nValid)} rowKeys={['Ana', 'Eli'].slice(0, nValid)} highlightRows={{ 0: 'success', 1: 'success' }} show={s >= 1} delay={running && !bad ? 2.2 : 0} />
      <Table label="rejected" columns={['row', 'reason']} colW={[265, 270]} rowH={RH} x={BX} y={TY} rows={[1, 2, 3].slice(0, nBad).map((k) => [ROWS[k]!, REASON[k]!])} rowKeys={[1, 2, 3].slice(0, nBad)} highlightRows={{ 0: 'danger', 1: 'danger', 2: 'danger' }} show={s >= 1} delay={bad ? 2.2 : 0} />
      {running && <Travel key={`t${s}`} path={[[RX, rowY(i)], target]} label={ROWS[i]} tone={bad ? 'danger' : 'success'} delay={1.2} duration={1.1} absorb />}
    </>
  );
}

export default defineChapter({
  title: 'Validate rows and set the bad ones aside with a reason',
  steps: [
    { caption: 'Each row should be `name,age,email`. Good rows go on. Bad rows are not thrown away: they are set aside with a reason. That is called **quarantine**.' },
    { caption: 'Ana\'s row has three parts, the age is made of digits and the email contains an @. No problem found, so the function returns `None` and the row is **valid**.', duration: 9000 },
    { caption: 'Ben\'s age is `abc`. The function returns the **reason**, and the original row is stored next to it.', duration: 7500 },
    {
      caption: 'Cara\'s row has only two parts. The first check catches it and the function stops there.',
      duration: 7500,
      checkpoint: {
        prompt: 'The row is `Cara,28`. Which reason is returned?',
        options: ['age not a number', 'not 3 fields', 'email has no @'],
        answer: 1,
        explanation: 'The number of parts is checked first. There is no email to look at, so the later checks never run.',
      },
    },
    { caption: 'Dev\'s email has no @. Another row for the rejected list.', duration: 6000 },
    { caption: 'Eli\'s row is fine. The bad rows before it did not stop the work.', duration: 6000 },
    { caption: 'A trap: line 5 needs **exactly three** parts. Without the count check before it, Cara\'s row raises an error, and one bad row stops the whole job.', duration: 9000 },
    { caption: 'In the interview: one function returns a reason or `None`, and the loop fills two lists. Then check the count: **2 valid + 3 rejected = 5 rows in**, so nothing was lost.' },
  ],
  Scene,
});
