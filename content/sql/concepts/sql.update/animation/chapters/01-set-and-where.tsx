'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BASE = [
  [1, 'Asha', 'Pune'],
  [2, 'Ben', 'London'],
  [3, 'Chen', 'Pune'],
  [4, 'Dana', 'Austin'],
] as const;

const Q_ONE = "UPDATE customers\nSET city = 'Mumbai'\nWHERE id = 3;";
const Q_ALL = "UPDATE customers\nSET city = 'Mumbai';";
const Q_CHECK = 'SELECT *\nFROM customers\nWHERE id = 3;';

const TX = 540;
const TY = 190;
const RH = 52;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const all = s === 3 || s === 4;
  const rows = BASE.map((r) => {
    if (all) return [r[0], r[1], 'Mumbai'];
    if ((s === 2) && r[0] === 3) return [r[0], r[1], 'Mumbai'];
    return [...r];
  });
  const hl: Record<number, Tone> = {};
  if (s === 1 || s === 5 || s === 6) hl[2] = 'accent';
  if (s === 2) hl[2] = 'success';
  if (all) [0, 1, 2, 3].forEach((i) => (hl[i] = 'danger'));
  const code = c.pick<string>({ 0: Q_ONE, 3: Q_ALL, 5: Q_CHECK });
  const codeHl = c.pick<number[]>({ 0: [], 1: [3], 2: [2], 3: [2], 5: [3] });
  return (
    <>
      <SceneTitle sub="WHERE picks the rows, SET gives the new values">UPDATE</SceneTitle>

      <CodeBlock x={40} y={150} w={460} lang="sql" code={code} highlight={codeHl} highlightTone={all ? 'danger' : 'accent'} title="query" />
      <Table x={TX} y={TY} colW={[70, 110, 140]} rowH={RH} columns={['id', 'name', 'city']} rows={rows} rowKeys={BASE.map((r) => r[0])} highlightRows={hl} highlightCols={c.during(2, 4) ? { 2: s === 2 ? 'success' : 'danger' } : {}} dimRows={s === 1 || s >= 5 ? [0, 1, 3] : []} label={s >= 5 ? "customers (before the mistake)" : "customers (stored table)"} />

      {/* step 1: WHERE tests each row */}
      {BASE.map((r, i) => (
        <Label key={r[0]} x={TX + 340} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone={r[0] === 3 ? 'success' : 'faint'} show={s === 1} delay={0.2 + i * 0.25}>
          {r[0] === 3 ? 'TRUE' : 'FALSE'}
        </Label>
      ))}
      <Label x={TX + 340} y={TY + RH / 2} anchor="start" size="xs" mono tone="muted" show={s === 1}>
        id = 3?
      </Label>

      <Label x={270} y={380} size="sm" mono weight={650} tone="success" show={s === 2}>
        UPDATE 1
      </Label>
      <Label x={270} y={430} size="sm" tone="muted" wrap={440} show={s === 2}>
        PostgreSQL reports how many rows changed
      </Label>

      <Label x={270} y={340} size="sm" mono weight={650} tone="danger" show={all}>
        UPDATE 4
      </Label>
      <Label x={270} y={400} size="sm" tone="danger" wrap={440} show={s === 3}>
        no WHERE means no filter: every row matches
      </Label>
      <Label x={270} y={400} size="sm" tone="danger" wrap={440} show={s === 4}>
        Pune, London, Austin are overwritten. No warning, no undo button.
      </Label>

      {/* steps 5-6: the safe habit */}
      <Table x={40} y={420} colW={[70, 110, 140]} rowH={RH} columns={['id', 'name', 'city']} rows={[[3, 'Chen', 'Pune']]} rowKeys={[3]} highlightRows={{ 0: 'accent' }} label="result: 1 row" show={s >= 5} />
      <Label x={40} y={580} anchor="start" size="sm" tone="success" wrap={440} show={s >= 5}>
        exactly the row you meant? Only then run the UPDATE.
      </Label>
      <Label x={500} y={680} size="sm" weight={650} tone="accent" wrap={900} show={s === 6}>
        SELECT with the same WHERE → UPDATE → check the count
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'SET the values, WHERE picks the rows',
  steps: [
    { caption: '**`UPDATE`** changes rows that already exist. This one says: in `customers`, set `city` to Mumbai, but only `WHERE id = 3`.' },
    { caption: 'First the `WHERE` is tested on **every row**, exactly as in a `SELECT`. Only Chen\'s row gives TRUE.', duration: 7000 },
    { caption: 'Then `SET` writes the new value into the matching row only. The others are untouched, and PostgreSQL reports **`UPDATE 1`**: one row changed.', duration: 7500 },
    {
      caption: 'Now the same statement with the `WHERE` forgotten. There is no filter, so **every row matches**, and every city becomes Mumbai.',
      duration: 8000,
      checkpoint: {
        prompt: 'UPDATE customers SET city = \'Mumbai\'; has no WHERE. How many rows change?',
        options: ['None: PostgreSQL requires a WHERE', 'Only Chen\'s row', 'All 4 rows'],
        answer: 2,
        explanation: 'Without WHERE there is no filter, so every row in the table matches and is updated.',
      },
    },
    { caption: 'There is no warning and no "are you sure?". The old cities are simply gone; only a backup, or a not-yet-committed transaction (covered later), can bring them back.', duration: 8000 },
    { caption: 'Back before that mistake, the safe habit: run the **same `WHERE` as a `SELECT`** first. It returns exactly one row, Chen, so the condition is right.', duration: 7500 },
    { caption: 'The interview line: `UPDATE` changes existing rows; `WHERE` picks them and `SET` gives the new values. Without `WHERE`, **every row** changes, so check with a `SELECT` first and compare the reported count.', duration: 9000 },
  ],
  Scene,
});
