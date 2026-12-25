'use client';
import { Box, Cells, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const TX = 110;
const TY = 190;
const W = [120, 190, 230, 220];
const RH = 52;
const colLeft = (i: number) => TX + W.slice(0, i).reduce((a, b) => a + b, 0);
const TYPES = ['INTEGER', 'INTEGER', 'NUMERIC(10,2)', 'DATE'];

const BASE = [
  [101, 1, '30.00', '2026-01-05'],
  [102, 3, '12.50', '2026-01-07'],
  [103, 1, '8.00', '2026-02-11'],
  [104, 2, '45.00', '2026-02-14'],
];
const NEW = [105, 1, '19.99', '2026-03-01'];

const GUIDE = [
  ['ids, counts', 'INTEGER'],
  ['money', 'NUMERIC(p, s)'],
  ['measurements', 'DOUBLE PRECISION'],
  ['text with a limit', 'VARCHAR(n)'],
  ['fixed-length codes', 'CHAR(n)'],
  ['a day / a moment', 'DATE / TIMESTAMP'],
  ['yes or no', 'BOOLEAN'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tableOn = s <= 3;
  const rows = s >= 1 ? [...BASE, NEW] : BASE;
  const bad = c.pick<{ text: string; err: string } | null>({
    0: null,
    2: { text: "(106, 2, 'abc', '2026-03-02')", err: 'ERROR: invalid input syntax for type numeric: "abc"' },
    3: { text: "(107, 3, '5.00', '2026-02-30')", err: 'ERROR: date/time field value out of range: "2026-02-30"' },
    4: null,
  });
  const badCol = s === 2 ? 2 : 3;
  return (
    <>
      <SceneTitle sub="the database rejects values that do not fit">Data types</SceneTitle>

      {/* steps 0-3: the orders table and its column types */}
      {TYPES.map((t, i) => (
        <Label key={i} x={colLeft(i) + 14} y={TY - 26} anchor="start" size="sm" mono weight={620} tone={bad && i === badCol ? 'danger' : 'accent'} show={tableOn}>
          {t}
        </Label>
      ))}
      <Table x={TX} y={TY} colW={W} rowH={RH} columns={['id', 'customer_id', 'amount', 'ordered_on']} rows={rows} rowKeys={rows.map((r) => r[0] as number)} highlightRows={s === 1 ? { 4: 'success' } : {}} show={tableOn} />
      <Box x={500} y={570} w={600} h={64} mono labelSize="sm" label={bad?.text ?? ''} tone="danger" fill="soft" show={tableOn && bad !== null} />
      <Label x={500} y={640} size="sm" mono tone="danger" wrap={900} show={tableOn && bad !== null}>
        {bad?.err ?? ''}
      </Label>
      <Label x={500} y={690} size="sm" tone="muted" show={tableOn && bad !== null}>
        rejected: the row is never stored
      </Label>

      {/* step 4: CHAR vs VARCHAR */}
      <Label x={140} y={230} anchor="start" size="sm" mono weight={620} tone="accent" show={s === 4}>
        {"CHAR(5) holding 'ab'"}
      </Label>
      <Cells x={140} y={300} values={['a', 'b', '␣', '␣', '␣']} keys={[0, 1, 2, 3, 4]} cell={64} highlight={{ 2: 'warning', 3: 'warning', 4: 'warning' }} indices={false} show={s === 4} />
      <Label x={520} y={300} anchor="start" size="sm" tone="muted" wrap={420} show={s === 4}>
        always exactly 5: padded with spaces
      </Label>
      <Label x={140} y={410} anchor="start" size="sm" mono weight={620} tone="info" show={s === 4}>
        {"VARCHAR(5) holding 'ab'"}
      </Label>
      <Cells x={140} y={480} values={['a', 'b']} keys={[0, 1]} cell={64} indices={false} show={s === 4} />
      <Label x={520} y={480} anchor="start" size="sm" tone="muted" wrap={420} show={s === 4}>
        up to 5, stored as given
      </Label>
      <Label x={500} y={600} size="sm" tone="danger" wrap={860} show={s === 4}>
        {"'toolongname' into VARCHAR(5): rejected, value too long"}
      </Label>

      {/* step 5: float vs numeric for money */}
      <Label x={500} y={200} size="md" mono tone="ink" show={s === 5}>
        0.1 + 0.2
      </Label>
      <Box x={270} y={350} w={420} h={130} label="0.30000000000000004" sub="DOUBLE PRECISION (floating point)" mono tone="danger" fill="soft" show={s === 5} />
      <Box x={730} y={350} w={420} h={130} label="0.3" sub="NUMERIC (exact)" mono tone="success" fill="soft" glow show={s === 5} delay={0.3} />
      <Label x={500} y={500} size="sm" tone="muted" wrap={860} show={s === 5}>
        floats store most decimals in binary, slightly off, like 1/3 written as 0.333 in decimal
      </Label>
      <Label x={500} y={580} size="sm" weight={620} tone="accent" wrap={860} show={s === 5}>
        money: always NUMERIC, never a float
      </Label>

      {/* step 6: a cheat sheet */}
      <Table x={170} y={170} colW={[330, 330]} rowH={52} columns={['to store', 'use']} rows={GUIDE} rowKeys={GUIDE.map((g) => g[0]!)} highlightRows={{ 1: 'accent' }} show={s >= 6} />
    </>
  );
}

export default defineChapter({
  title: 'Every column has a type',
  steps: [
    { caption: 'Every column has a **data type**, chosen when the table is created. Here `id` and `customer_id` are whole numbers, `amount` is an exact decimal with 2 digits after the point, and `ordered_on` is a date.' },
    { caption: 'A new order whose values all fit their columns is accepted and stored as a new row.' },
    { caption: 'Now someone tries to store `abc` as an amount. The database checks the value against the column\'s type and **rejects the whole row** with an error. Bad data never gets in.', duration: 8000 },
    { caption: 'Dates are checked too. February 30th is not a real day, so a `DATE` column refuses it. A spreadsheet would have kept both mistakes.' },
    { caption: 'Text has two common types. `CHAR(5)` always stores exactly 5 characters, padding with spaces. `VARCHAR(5)` stores up to 5, as given, and rejects anything longer.', duration: 9000 },
    {
      caption: 'Money is where types matter most. Floating-point types store most decimals slightly off, so 0.1 + 0.2 is not exactly 0.3. An exact `NUMERIC` column gets 0.3.',
      duration: 9000,
      checkpoint: {
        prompt: 'In a DOUBLE PRECISION (floating-point) column, what does 0.1 + 0.2 give?',
        options: ['0.3', '0.30000000000000004', 'an error', '0.2'],
        answer: 1,
        explanation: 'Floating-point numbers are stored in binary, where 0.1 and 0.2 cannot be represented exactly, so the sum is a hair above 0.3. NUMERIC stores decimals exactly and gives 0.3.',
      },
    },
    { caption: 'A rule of thumb: pick the type that matches the meaning. Whole numbers for ids and counts, `NUMERIC` for money, floats for measurements, `VARCHAR` for text, `DATE` or `TIMESTAMP` for time, `BOOLEAN` for yes or no.', duration: 9000 },
  ],
  Scene,
});
