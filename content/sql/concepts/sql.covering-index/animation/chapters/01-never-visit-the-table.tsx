'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// index entries sorted by (customer_id, ordered_on); `row` = position in the stored table
const ENTRIES = [
  { k: '101', cust: 1, date: '2026-01-05', amount: '30.00', row: 0 },
  { k: '103', cust: 1, date: '2026-02-11', amount: '8.00', row: 2 },
  { k: '104', cust: 2, date: '2026-02-14', amount: '45.00', row: 3 },
  { k: '102', cust: 3, date: '2026-01-07', amount: '12.50', row: 1 },
] as const;
const TABLE_ROWS = [
  [101, 1, '30.00', '2026-01-05'],
  [102, 3, '12.50', '2026-01-07'],
  [103, 1, '8.00', '2026-02-11'],
  [104, 2, '45.00', '2026-02-14'],
] as const;

const IX = 230;
const ey = (i: number) => 360 + i * 62;
const TX = 545;
const TY = 315;
const RH = 46;
const ty = (r: number) => TY + RH * (r + 1) + RH / 2;

const CODE: Record<number, string> = {
  0: 'CREATE INDEX ON orders (customer_id, ordered_on);',
  1: 'SELECT ordered_on FROM orders\nWHERE customer_id = 1;',
  2: 'SELECT ordered_on, amount FROM orders\nWHERE customer_id = 1;',
  3: 'CREATE INDEX ON orders (customer_id, ordered_on)\n  INCLUDE (amount);',
  4: 'EXPLAIN SELECT ordered_on, amount FROM orders\nWHERE customer_id = 1;',
  5: '',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(5);
  const included = s >= 3;
  const lookups = s === 2;
  const tableDim = s === 1 || s === 3 || s === 4;

  const entryTone = (i: number): Tone | undefined => ((s >= 1 && s <= 4 && ENTRIES[i]!.cust === 1) ? (lookups ? 'warning' : 'success') : undefined);
  const rowTones: Record<number, Tone> = lookups ? { 0: 'warning', 2: 'warning' } : {};

  return (
    <>
      <SceneTitle sub="every column the query needs is already in the index">Covering index</SceneTitle>

      <CodeBlock x={40} y={130} w={920} lineH={40} lang="sql" code={c.pick(CODE)} show={!final} />

      {/* the index */}
      <Label x={IX} y={300} size="sm" weight={650} tone="info" show={!final}>
        {included ? 'index entries, now with amount' : 'index entries'}
      </Label>
      {ENTRIES.map((e, i) => (
        <Box
          key={e.k}
          x={IX}
          y={ey(i)}
          w={included ? 400 : 300}
          h={46}
          label={included ? `${e.cust} · ${e.date} · ${e.amount}` : `${e.cust} · ${e.date}`}
          mono
          labelSize="sm"
          tone={entryTone(i) ?? 'info'}
          fill="soft"
          glow={s === 3 && e.cust === 1}
          show={!final}
        />
      ))}

      {/* the table */}
      <Table
        x={TX}
        y={TY}
        label="orders (stored table)"
        columns={['id', 'customer_id', 'amount', 'ordered_on']}
        colW={[70, 130, 100, 140]}
        rowH={RH}
        rows={TABLE_ROWS}
        rowKeys={[101, 102, 103, 104]}
        highlightRows={rowTones}
        highlightCols={lookups ? { 2: 'warning' } : {}}
        dimRows={tableDim ? [0, 1, 2, 3] : []}
        show={!final}
      />

      {/* table lookups */}
      {ENTRIES.filter((e) => e.cust === 1).map((e) => (
        <Arrow key={`l-${e.k}`} from={[IX + 150, ey(ENTRIES.indexOf(e))]} to={[TX, ty(e.row)]} tone="warning" trim={[4, 6]} show={lookups} />
      ))}

      <Label x={60} y={650} anchor="start" size="sm" tone="success" wrap={900} show={c.during(1, 1)}>
        result: 2026-01-05, 2026-02-11, read from the index alone. The table is never visited.
      </Label>
      <Label x={60} y={650} anchor="start" size="sm" tone="warning" wrap={900} show={c.during(2, 2)}>
        amount is not in the index: one extra jump to the table per matching row.
      </Label>
      <Label x={60} y={650} anchor="start" size="sm" tone="success" wrap={900} show={c.during(3, 3)}>
        INCLUDE stores amount in each entry without changing the sort order. Covered again.
      </Label>
      <Label x={60} y={650} anchor="start" size="sm" mono weight={600} tone="success" show={c.during(4, 4)}>
        Index Only Scan using orders_customer_id_ordered_on_amount_idx
      </Label>
      <Label x={60} y={700} anchor="start" size="sm" tone="muted" wrap={900} show={c.during(4, 4)}>
        Not covered, the plan shows a scan that also reads the table.
      </Label>

      {/* summary */}
      <Box x={290} y={340} w={400} h={250} tone="success" fill="soft" show={final} />
      <Label x={290} y={255} size="md" weight={650} tone="success" show={final}>
        covering
      </Label>
      <Label x={290} y={360} size="sm" wrap={340} show={final}>
        every needed column is in the index: answered from it alone (index-only scan)
      </Label>
      <Box x={710} y={340} w={400} h={250} tone="warning" fill="soft" show={final} delay={0.15} />
      <Label x={710} y={255} size="md" weight={650} tone="warning" show={final} delay={0.15}>
        the cost
      </Label>
      <Label x={710} y={360} size="sm" wrap={340} show={final} delay={0.15}>
        a bigger index and slower writes. Cover a few hot, narrow queries; never SELECT *.
      </Label>
      <Label x={500} y={550} size="sm" tone="muted" show={final} delay={0.3}>
        Verify with EXPLAIN: look for Index Only Scan.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Answered from the index alone',
  steps: [
    { caption: 'An index on `(customer_id, ordered_on)` keeps both values in each entry, sorted, plus a pointer to the full row in the table.', duration: 7000 },
    { caption: 'This query needs only customer_id and ordered_on. Both are **in the index**, so the answer comes from the index alone: an **index-only scan**. The index **covers** the query.', duration: 8500 },
    {
      caption: 'Ask for `amount` as well and the index no longer covers it: for **every match** the database jumps to the table row to read amount.',
      checkpoint: {
        prompt: 'The query now selects `ordered_on, amount`. The index is on (customer_id, ordered_on). Can it still be answered from the index alone?',
        options: ['Yes', 'No: amount must be read from each table row'],
        answer: 1,
        explanation: 'amount is not stored in the index entries, so each match needs a table lookup.',
      },
      duration: 8500,
    },
    { caption: "Fix: `INCLUDE (amount)` stores amount in each index entry without making it part of the sort order. Now the query is **covered** again and the table is skipped.", duration: 8500 },
    { caption: 'Verify, don\'t assume: `EXPLAIN` shows **Index Only Scan** when the index covers the query.', duration: 6500 },
    { caption: 'Interview answer: a covering index holds every column a query uses, so the database answers from the index alone. It costs a bigger index and slower writes, so cover only hot, narrow queries.', duration: 8500 },
  ],
  Scene,
});
