'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: Ana info · Ben warning · Cara accent · final result success · the mistake danger
 */

const CODE = 'result = (grades\n    .groupby("name")\n    ["grade"]\n    .mean())';
type Row = [id: number, name: string, grade: number | 'NaN'];
const ROWS: Row[] = [[0, 'Ana', 90], [1, 'Ben', 70], [2, 'Ana', 80], [3, 'Cara', 60], [4, 'Ben', 'NaN'], [5, 'Ana', 100]];
const GROUPED = [0, 2, 5, 1, 4, 3].map((k) => ROWS[k]!);
const TONE: Record<string, Tone> = { Ana: 'info', Ben: 'warning', Cara: 'accent' };
const TY = 370;
const RH = 48;
const y = (i: number) => TY + RH * (i + 1.5);
const RX = 700;
const RY = 418;
const RRH = 56;
const ry = (i: number) => RY + RRH * (i + 1.5);
/** Centre of each group in the sorted table. */
const MID = [y(1), (y(3) + y(4)) / 2, y(5)];
const NAMES = ['Ana', 'Ben', 'Cara'];
const MEAN = ['90.0', '70.0', '60.0'];
const SUMS = ['(90 + 80 + 100) / 3', '70 / 1', '60 / 1'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const rows = s >= 1 ? GROUPED : ROWS;
  const done = c.pick({ 0: 0, 3: 1, 4: 2, 5: 3 });
  const g = s - 3;
  const working = c.during(3, 5);
  const tint: Record<number, Tone> = {};
  rows.forEach((r, i) => {
    if (s >= 1) tint[i] = trap && r[2] === 'NaN' ? 'danger' : TONE[r[1]] ?? 'ink';
  });
  const dim = working ? rows.map((r, i) => (r[1] === NAMES[g] ? -1 : i)).filter((i) => i >= 0) : [];
  const resTint: Record<number, Tone> = {};
  NAMES.forEach((n, i) => {
    resTint[i] = s === 7 ? 'success' : trap && i === 1 ? 'danger' : TONE[n] ?? 'ink';
  });
  const note = c.pick<[string, Tone]>({
    0: ['Ben missed one test: NaN', 'muted'],
    1: ['split: one group per name', 'accent'],
    2: ['only this column is averaged', 'accent'],
    3: ['three grades, one average', 'info'],
    4: ['NaN is skipped: not added, not counted', 'warning'],
    5: ['a group can have a single row', 'accent'],
    6: ['fillna(0) says Ben scored zero. Do we know that?', 'danger'],
    7: ['split by name, average, one row each', 'success'],
  });

  return (
    <>
      <SceneTitle sub="one row per test, one grade is missing">Average grade per student</SceneTitle>
      <CodeBlock x={40} y={125} w={430} lineH={38} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3], 3: [4], 6: [], 7: [] })} />
      <Label key={`n${s}`} x={520} y={210} anchor="start" size="sm" weight={650} tone={note[1]} wrap={420} delay={0.5}>{note[0]}</Label>

      <Table label="grades" columns={['name', 'grade']} colW={[110, 120]} rowH={RH} x={40} y={TY} rows={rows.map((r) => [r[1], trap && r[2] === 'NaN' ? 0 : r[2]])} rowKeys={rows.map((r) => r[0])} highlightRows={tint} highlightCols={s === 2 ? { 1: 'accent' } : {}} dimRows={dim} />

      {NAMES.map((n, i) => (
        <Label key={n} x={310} y={MID[i]!} anchor="start" size="sm" mono tone={TONE[n]} show={i < done && !(trap && i === 1)} delay={working && i === g ? 0.4 : 0}>{SUMS[i]!}</Label>
      ))}
      <Label x={310} y={MID[1]!} anchor="start" size="sm" mono tone="danger" show={trap} delay={0.4}>(70 + 0) / 2</Label>

      <Table label="result" columns={['name', 'grade']} colW={[110, 130]} rowH={RRH} x={RX} y={RY} rows={NAMES.slice(0, done).map((n, i) => [n, trap && i === 1 ? '35.0' : MEAN[i]!])} rowKeys={NAMES.slice(0, done)} highlightRows={resTint} show={s >= 3} delay={working ? 2 : 0} />
      {working && <Travel key={`t${s}`} path={[[430, MID[g]!], [RX + 150, ry(g)]]} label={MEAN[g]} tone={TONE[NAMES[g]!]} delay={1} duration={1} absorb />}
    </>
  );
}

export default defineChapter({
  title: 'Average grade per student with groupby',
  steps: [
    { caption: 'Six test results for three students, all mixed up. One of Ben\'s grades is missing and shows as `NaN`. We want the **average grade per student**.' },
    { caption: '`groupby("name")` **splits** the table: rows with the same name form one group. Nothing is calculated yet.' },
    { caption: '`["grade"]` picks the column we want to average.', duration: 4500 },
    { caption: '`mean()` works on one group at a time. **Mean** is another word for average. Ana: 270 divided by 3 is **90**.', duration: 8000 },
    {
      caption: 'Ben has one grade and one gap. `mean()` **skips** the gap completely, so the average is 70 divided by 1, which is **70**.',
      duration: 8500,
      checkpoint: {
        prompt: 'Ben has the grades 70 and NaN. What is his average?',
        options: ['35', '70', 'NaN'],
        answer: 1,
        explanation: 'pandas ignores missing values in mean(): it adds up what is there and divides by how many there are.',
      },
    },
    { caption: 'Cara has a single test, so the average is that grade: **60**. The groups are now combined into one result, one row per student.', duration: 7500 },
    { caption: 'A trap: filling the gap with 0 first. Ben\'s average drops to **35**, as if that test had been a zero. The data only says that the grade is unknown.', duration: 8500 },
    { caption: 'In the interview: *group by name, pick the grade column, take the mean*. Then ask whether a missing grade should be skipped or count as zero.' },
  ],
  Scene,
});
