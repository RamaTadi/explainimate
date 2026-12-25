'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const CODE: Record<number, string> = {
  0: 'SELECT 5 / 2;',
  1: 'SELECT CAST(5 AS NUMERIC) / 2;   -- or 5::numeric / 2',
  2: "SELECT CAST('42' AS INTEGER) + 1;\nSELECT CAST('abc' AS INTEGER);",
  3: "SELECT CAST('07001' AS INTEGER);",
  4: 'SELECT 1 + 2.5;\nSELECT * FROM customers WHERE zip = 78701;',
  5: 'SELECT * FROM customers\nWHERE CAST(zip AS INTEGER) = 78701;',
  6: "SELECT * FROM customers\nWHERE zip = '78701';",
};

type Line = { expr: string; out: string; tone: Tone; note: string };
const LINES: Record<number, Line[]> = {
  2: [
    { expr: "CAST('42' AS INTEGER) + 1", out: '43', tone: 'success', note: 'the text looks like a number, so it converts' },
    { expr: "CAST('abc' AS INTEGER)", out: 'ERROR', tone: 'danger', note: 'invalid input syntax for type integer: "abc"' },
  ],
  3: [{ expr: "CAST('07001' AS INTEGER)", out: '7001', tone: 'warning', note: 'the leading zero is gone: codes stay as text' }],
  4: [
    { expr: '1 + 2.5', out: '3.5', tone: 'success', note: 'safe: the integer 1 is quietly widened to a decimal' },
    { expr: 'zip = 78701   (zip is TEXT)', out: 'ERROR', tone: 'danger', note: 'operator does not exist: text = integer' },
  ],
};

const ZIPS = [
  [1, 'Asha', '411001'],
  [2, 'Ben', 'E1 6AN'],
  [3, 'Chen', '411001'],
  [4, 'Dana', '78701'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const boxes = s <= 1;
  const lines = LINES[s];
  const table = s >= 5;
  const tint: Record<number, Tone> = s === 5 ? { 0: 'info', 1: 'danger' } : s === 6 ? { 3: 'success' } : {};

  return (
    <>
      <SceneTitle sub="convert a value from one data type to another">CAST and implicit conversion</SceneTitle>

      <CodeBlock key={s} x={40} y={140} w={920} lineH={40} lang="sql" code={CODE[s] ?? ''} highlight={s === 5 ? [2] : s === 6 ? [2] : []} highlightTone={s === 5 ? 'danger' : 'success'} />

      {/* steps 0-1: typed operands */}
      <Box x={170} y={400} w={180} h={110} label="5" sub={s === 1 ? 'NUMERIC' : 'INTEGER'} mono labelSize="lg" tone={s === 1 ? 'accent' : 'ink'} fill={s === 1 ? 'soft' : 'surface'} glow={s === 1} show={boxes} />
      <Label x={300} y={400} size="lg" mono show={boxes}>
        /
      </Label>
      <Box x={430} y={400} w={180} h={110} label="2" sub="INTEGER" mono labelSize="lg" show={boxes} />
      <Arrow from={[530, 400]} to={[620, 400]} tone="muted" show={boxes} />
      <Box
        key={`res${s}`}
        x={790}
        y={400}
        w={300}
        h={110}
        label={s === 1 ? '2.5000000000000000' : '2'}
        sub={s === 1 ? 'NUMERIC' : 'INTEGER'}
        mono
        labelSize={s === 1 ? 'sm' : 'lg'}
        tone={s === 1 ? 'success' : 'warning'}
        fill="soft"
        show={boxes}
        delay={0.3}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 0}>
        integer divided by integer gives an integer: the .5 is dropped
      </Label>
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 1}>
        one side is now an exact decimal, so the division is decimal too
      </Label>

      {/* steps 2-4: expression → result */}
      {(lines ?? []).map((l, i) => (
        <g key={`${s}-${i}`}>
          <Label x={60} y={330 + i * 150} anchor="start" size="sm" mono show={!!lines} delay={i * 0.4}>
            {l.expr}
          </Label>
          <Label x={560} y={330 + i * 150} anchor="start" size="md" mono weight={650} tone={l.tone} show={!!lines} delay={0.2 + i * 0.4}>
            {`→ ${l.out}`}
          </Label>
          <Label x={60} y={380 + i * 150} anchor="start" size={l.tone === 'danger' ? 'xs' : 'sm'} mono={l.tone === 'danger'} tone={l.tone === 'danger' ? 'danger' : 'muted'} wrap={880} show={!!lines} delay={0.3 + i * 0.4}>
            {l.note}
          </Label>
        </g>
      ))}

      {/* steps 5-6: casting the column vs the value */}
      <Table x={40} y={330} label="customers (stored table)" columns={['id', 'name', 'zip (TEXT)']} colW={[60, 100, 170]} rows={ZIPS} rowKeys={[1, 2, 3, 4]} highlightRows={tint} highlightCols={s === 5 ? { 2: 'accent' } : {}} show={table} />
      <Label x={400} y={405} anchor="start" size="sm" mono tone="info" show={s === 5}>
        {"'411001' → 411001"}
      </Label>
      <Label x={400} y={455} anchor="start" size="xs" mono tone="danger" wrap={560} show={s === 5} delay={0.4}>
        {'ERROR: invalid input syntax for type integer: "E1 6AN"'}
      </Label>
      <Box x={670} y={600} w={570} h={90} label="index on zip: sorted text values" sub={s === 5 ? 'useless for CAST(zip AS INTEGER): full table read' : "used for zip = '78701': jumps to the row"} labelSize="sm" tone={s === 5 ? 'danger' : 'success'} fill="soft" show={table} delay={0.6} />
      <Label x={400} y={480} anchor="start" size="sm" tone="success" weight={620} wrap={560} show={s === 6}>
        text compared with text: no conversion
      </Label>
    </>
  );
}

export default defineChapter({
  title: "Changing a value's type",
  steps: [
    { caption: '`SELECT 5 / 2` returns **2**. Both numbers are integers (whole numbers), so the division gives an integer and the .5 is simply dropped.' },
    { caption: '**`CAST(value AS type)`** converts a value to another type. Make the 5 a `NUMERIC` (an exact decimal) and the division becomes decimal: **2.5**. PostgreSQL also accepts the short form `5::numeric`.', duration: 9000 },
    { caption: 'Text can be cast to a number too, but only if it really looks like one. `\'42\'` becomes 43 after adding 1; `\'abc\'` is an **error**.', duration: 8000 },
    {
      caption: 'Casting can **lose information**: `\'07001\'` becomes 7001 and the leading zero is gone. That is why zip codes and phone numbers are stored as text.',
      duration: 8500,
      checkpoint: {
        prompt: "What does SELECT CAST('07001' AS INTEGER); return?",
        options: ["'07001'", '7001', 'An error'],
        answer: 1,
        explanation: 'The text is a valid whole number, so it converts. Integers have no leading zeros, so it comes back as 7001.',
      },
    },
    { caption: '**Implicit conversion** is a cast the database does for you. PostgreSQL does it only when nothing can be lost, like widening 1 to a decimal. Comparing a text column with a number is risky, so it **refuses**.', duration: 10000 },
    { caption: 'Casting the **column** converts every row before comparing. It fails at `\'E1 6AN\'`, and an **index** on zip (a sorted lookup structure, its own lesson) holds text, not numbers, so it cannot help.', duration: 10500 },
    { caption: 'The fix: cast the **value**, not the column. Write the constant in the column\'s own type, `zip = \'78701\'`. No conversion, no error, and the index works. That is the interview answer.', duration: 9000 },
  ],
  Scene,
});
