'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   duplicate danger · wrong type info · null warning · outlier accent
 *   clean result success · quarantine (rejected rows) keeps the tone of its reason
 */

type Row = { key: string; v: (string | number | null)[] };

const RAW: Row[] = [
  { key: 'r1', v: [1, 'c1', '"40"', 'Pune'] },
  { key: 'r2', v: [2, 'c2', '"$25"', null] },
  { key: 'r2b', v: [2, 'c2', '"$25"', null] },
  { key: 'r3', v: [3, null, '"10"', 'Delhi'] },
  { key: 'r4', v: [4, 'c3', '"99999"', 'Delhi'] },
  { key: 'r5', v: [5, 'c4', '"60"', 'Pune'] },
];
const NUM: Record<string, number> = { r1: 40, r2: 25, r3: 10, r4: 99999, r5: 60 };

const TX = 40;
const TY = 200;
const RH = 50;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

const CODE: Record<number, string> = {
  2: 'df = df.drop_duplicates()',
  3: 'df["amount"] = pd.to_numeric(df["amount"].str.lstrip("$"))',
  4: 'df["city"] = df["city"].fillna("unknown")\nbad = df["customer"].isna()',
  5: 'bad = df["customer"].isna() | (df["amount"] > 10_000)',
};

const PROFILE: { text: string; tone: Tone }[] = [
  { text: 'rows: 6', tone: 'ink' },
  { text: 'duplicate rows: 1', tone: 'danger' },
  { text: 'amount stored as text', tone: 'info' },
  { text: 'nulls: city 2, customer 1', tone: 'warning' },
  { text: 'amount: max 99999', tone: 'accent' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5;

  let rows = RAW;
  if (s >= 2) rows = rows.filter((r) => r.key !== 'r2b');
  if (s >= 4) rows = rows.filter((r) => r.key !== 'r3');
  if (s >= 5) rows = rows.filter((r) => r.key !== 'r4');
  const shown = rows.map((r) => {
    const v = [...r.v];
    if (s >= 3) v[2] = NUM[r.key]!;
    if (s >= 4 && v[3] === null) v[3] = 'unknown';
    return v;
  });
  const idx = (k: string) => rows.findIndex((r) => r.key === k);

  const hlRows: Record<number, Tone> = {};
  if (s === 1) {
    hlRows[idx('r2b')] = 'danger';
  }
  if (s === 4) hlRows[idx('r2')] = 'warning';
  if (s === 6) rows.forEach((_, i) => (hlRows[i] = 'success'));
  const hlCols: Record<number, Tone> = s === 3 ? { 2: 'info' } : s === 4 ? { 3: 'warning' } : {};

  const quarantine: (string | number)[][] = [];
  if (s >= 4) quarantine.push([3, 'customer missing']);
  if (s >= 5) quarantine.push([4, 'outlier: ask source']);

  const counts = ['6 rows', '6 rows', '6 → 5 rows', '5 rows', '5 → 4 rows', '4 → 3 rows', '3 clean rows'];

  return (
    <>
      <SceneTitle sub="duplicates, types, nulls, outliers: one rule each">Cleaning one dirty table</SceneTitle>

      <Table x={TX} y={TY} label={s === 6 ? 'clean' : 'orders (raw)'} columns={['id', 'customer', 'amount', 'city']} colW={[60, 140, 140, 140]} rowH={RH} rows={shown} rowKeys={rows.map((r) => r.key)} highlightRows={hlRows} highlightCols={hlCols} show={s <= 6} />
      <Label x={TX + 480} y={TY - 22} anchor="end" size="sm" tone={s === 6 ? 'success' : 'muted'} show={s <= 6}>
        {counts[s] ?? ''}
      </Label>

      {/* the duplicate leaves */}
      <Label x={760} y={rowY(2)} size="sm" tone="danger" wrap={380} show={s === 2} delay={0.6}>
        exact repeat of order 2 removed
      </Label>

      {/* profile panel */}
      <Box x={770} y={390} w={380} h={340} tone="accent" fill="surface" show={s === 1}>
        <Label y={-135} size="sm" tone="muted">
          quick profile
        </Label>
        {PROFILE.map((p, i) => (
          <Label key={p.text} x={-165} y={-80 + i * 52} anchor="start" size="sm" tone={p.tone} delay={0.3 + i * 0.35}>
            {p.text}
          </Label>
        ))}
      </Box>

      {/* quarantine */}
      <Table x={560} y={TY} label="quarantine" columns={['id', 'reason']} colW={[60, 340]} rowH={RH} rows={quarantine} rowKeys={quarantine.map((q) => String(q[0]))} highlightRows={{ 0: 'warning', 1: 'accent' }} show={s >= 4 && s <= 6} delay={s === 4 ? 1.1 : 0} />
      {s === 4 && <Travel key="q3" path={[[TX + 480, rowY(2)], [560, rowY(0)]]} label="id 3" tone="warning" absorb />}
      {s === 5 && <Travel key="q4" path={[[TX + 480, rowY(2)], [560, rowY(1)]]} label="id 4" tone="accent" absorb glow />}
      <Label x={760} y={470} size="sm" tone="warning" wrap={380} show={s === 4} delay={1.6}>
        city is optional: fill "unknown". customer is required: reject the row.
      </Label>
      <Label x={760} y={470} size="sm" tone="accent" wrap={380} show={s === 5} delay={1.6}>
        typo or a real big order? flag it and ask; never delete or average it quietly
      </Label>

      {/* the code for the current fix */}
      {CODE[s] && <CodeBlock key={`code${s}`} x={40} y={590} w={920} code={CODE[s]!} highlight={[CODE[s]!.split('\n').length]} lineNumbers={false} />}

      {/* reconcile */}
      <Box x={760} y={500} w={400} h={110} tone="success" fill="soft" show={s === 6} delay={0.8}>
        <Label y={-20} size="md" tone="ink" mono>6 = 3 + 2 + 1</Label>
        <Label y={24} size="xs" tone="muted">in = clean + quarantined + duplicate</Label>
      </Box>
      <Label x={500} y={640} size="sm" tone="muted" wrap={880} show={s === 6} delay={1.4}>
        every input row is accounted for: nothing vanished by accident
      </Label>

      {/* summary */}
      <Table
        x={60}
        y={190}
        columns={['defect', 'rule']}
        colW={[200, 680]}
        rowH={64}
        rows={[
          ['duplicates', 'remove repeats, or keep one row per key'],
          ['wrong type', 'cast; what cannot be cast is rejected'],
          ['nulls', 'optional: default; required: reject'],
          ['outliers', 'flag and ask the source; never silent'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'info', 2: 'warning', 3: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={880} show={s === 7} delay={0.6}>
        measure first, quarantine rejects with a reason, reconcile the counts
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Cleaning one dirty table',
  steps: [
    { caption: 'Six raw order rows, straight from a source. They look fine at a glance, but this table has all four classic defects. A total computed from it right now would be wrong, and nothing would warn you.', duration: 9500 },
    { caption: '**Measure first.** A quick count per column, called **profiling**, finds the defects: one repeated row, amounts stored as text, nulls (missing values) in `city` and `customer`, and a maximum amount of 99,999.', duration: 11000 },
    { caption: '**Duplicates.** Order 2 appears twice, identical. Left in, it would be counted twice in revenue. `drop_duplicates` keeps one copy: six rows become five.', duration: 9500 },
    { caption: '**Types.** `amount` is text such as `"$25"`, so it cannot be summed. Strip the `$` and cast to a number. A value that cannot be cast is rejected, never turned into a silent 0.', duration: 10500 },
    { caption: '**Nulls** need a rule per column. `city` is optional, so a clear default `unknown` is fine. `customer` is required and cannot be guessed, so row 3 goes to a **quarantine** table: rejected rows kept with a reason.', duration: 12500 },
    {
      caption: '**Outliers.** Orders are usually 10 to 60, so 99,999 is far outside the normal range. It could be a typo or a real big order. It is **flagged** and quarantined, and someone asks the source.',
      duration: 11500,
      checkpoint: {
        prompt: 'Orders are normally 10 to 60, and one amount is 99,999. What should cleaning do with it?',
        options: ['Delete the row: it is obviously wrong', 'Replace it with the average amount', 'Flag it, set it aside with a reason, and check with the source'],
        answer: 2,
        explanation: 'You do not know yet whether it is a typo or a real order. Deleting or averaging hides the question and may change revenue. Flag it and ask.',
      },
    },
    { caption: '**Reconcile the counts.** Six rows came in: three are clean, two are in quarantine with a reason, one was a duplicate. 6 = 3 + 2 + 1, so no row vanished by accident.', duration: 10000 },
    { caption: 'The interview answer: profile first, then one rule per defect. Remove duplicates, cast types, default optional nulls and reject required ones, flag outliers. Quarantine rejects with a reason and check the counts add up.', duration: 11000 },
  ],
  Scene,
});
