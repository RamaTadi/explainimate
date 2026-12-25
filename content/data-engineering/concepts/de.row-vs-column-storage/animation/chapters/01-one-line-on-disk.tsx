'use client';
import { Brace, Cells, Counter, Label, SceneTitle, Table, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   row layout info · column layout success · the amount column accent
 *   a whole-record lookup warning · blocks read but wasted faint (dimmed)
 */

const COLS = ['id', 'customer', 'country', 'amount'];
const ROWS = [
  ['101', 'Ana', 'PT', '30'],
  ['102', 'Bo', 'US', '12'],
  ['103', 'Cy', 'PT', '8'],
  ['104', 'Di', 'IN', '45'],
];
const AMOUNT = 3;
const LOOKUP = 2; // order 103

type Slot = { key: string; value: string; r: number; c: number };
const ROW_ORDER: Slot[] = ROWS.flatMap((row, r) => row.map((value, c) => ({ key: `${r}-${c}`, value, r, c })));
const COL_ORDER: Slot[] = COLS.flatMap((_, c) => ROWS.map((row, r) => ({ key: `${r}-${c}`, value: row[c]!, r, c })));

const X0 = 52;
const CELL = 52;
const GAP = 4;
const STRIP_Y = 470;
const blockX = (b: number) => [cellX(X0, b * 4, CELL, GAP) - CELL / 2, cellX(X0, b * 4 + 3, CELL, GAP) + CELL / 2] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const columnar = s >= 4;
  const order = columnar ? COL_ORDER : ROW_ORDER;

  // which query is running: sum (amount column) or lookup (order 103)
  const sum = s === 3 || s === 5;
  const lookup = s === 2 || s === 6;
  const wanted = (sl: Slot) => (sum ? sl.c === AMOUNT : lookup ? sl.r === LOOKUP : false);
  // blocks a reader must load: any block holding a wanted value
  const blocksRead = [0, 1, 2, 3].filter((b) => order.slice(b * 4, b * 4 + 4).some(wanted));
  const queryTone: Tone = sum ? 'accent' : 'warning';

  const highlight: Record<number, Tone> = {};
  const dim: number[] = [];
  order.forEach((sl, i) => {
    if (wanted(sl)) highlight[i] = queryTone;
    else if ((sum || lookup) && !blocksRead.includes(Math.floor(i / 4))) dim.push(i);
    if (s === 7 && sl.c === 2) highlight[i] = 'success';
  });

  const layoutTone: Tone = columnar ? 'success' : 'info';
  const query = sum ? 'SELECT SUM(amount) FROM orders' : lookup ? 'SELECT * FROM orders WHERE id = 103' : '';

  return (
    <>
      <SceneTitle sub="a table is 2-D; a disk is one long line">Row vs column storage</SceneTitle>

      <Table
        x={140}
        y={150}
        columns={COLS}
        colW={180}
        rowH={42}
        rows={ROWS}
        highlightCols={sum ? { [AMOUNT]: 'accent' } : s === 7 ? { 2: 'success' } : {}}
        highlightRows={lookup ? { [LOOKUP]: 'warning' } : {}}
        show={s <= 7}
      />

      <Label x={60} y={STRIP_Y - 62} anchor="start" size="sm" weight={650} tone={layoutTone} show={s >= 1 && s <= 7}>
        {columnar ? 'on disk, column by column' : 'on disk, row by row'}
      </Label>
      <Label x={940} y={STRIP_Y - 62} anchor="end" size="sm" mono tone={queryTone} show={sum || lookup}>
        {query}
      </Label>
      <Cells values={order.map((o) => o.value)} keys={order.map((o) => o.key)} x={X0} y={STRIP_Y} cell={CELL} gap={GAP} indices={false} highlight={highlight} dim={dim} show={s >= 1 && s <= 7} />
      {[0, 1, 2, 3].map((b) => {
        const [x1, x2] = blockX(b);
        const read = blocksRead.includes(b);
        const label = columnar ? COLS[b]! : `order ${ROWS[b]![0]}`;
        return <Brace key={b} x1={x1 + 2} x2={x2 - 2} y={STRIP_Y + 36} label={label} tone={(sum || lookup) && read ? queryTone : layoutTone} show={s >= 1 && s <= 7} />;
      })}
      <Label x={500} y={STRIP_Y + 120} size="xs" tone="faint" show={s === 1}>
        a disk reads whole blocks: here, one block = 4 values
      </Label>

      {(sum || lookup) && (
        <>
          <Counter x={330} y={672} value={blocksRead.length} size="xl" tone={queryTone} label="blocks read" />
          <Label x={640} y={672} size="sm" tone="muted" wrap={480} delay={0.5}>
            {sum
              ? blocksRead.length === 4
                ? 'every block, to use one value from each'
                : 'one block: only the amounts'
              : blocksRead.length === 1
                ? 'one block: the whole order sits together'
                : 'every block, one value from each'}
          </Label>
        </>
      )}
      <Label x={500} y={660} size="sm" tone="success" wrap={860} show={s === 7}>
        one column = one type, often repeating values (PT … PT): it compresses far better
      </Label>

      {/* step 8: summary */}
      <Table
        x={60}
        y={180}
        columns={['', 'row storage', 'column storage']}
        colW={[260, 310, 310]}
        rowH={62}
        rows={[
          ['keeps together', 'one record', 'one column'],
          ['fast at', 'one whole record', 'scan a few columns'],
          ['compression', 'weaker', 'strong'],
          ['workload', 'OLTP', 'OLAP'],
          ['examples', 'app DB, CSV, Avro', 'Parquet, ORC'],
        ]}
        highlightCols={{ 1: 'info', 2: 'success' }}
        show={s >= 8}
      />
    </>
  );
}

export default defineChapter({
  title: 'One line on disk',
  steps: [
    { caption: 'A table has rows and columns. A disk does not: it stores one long sequence of bytes. So every storage format must choose an order to flatten the table.', duration: 8500 },
    { caption: '**Row-oriented** storage writes each record whole, one after another: all of order 101, then all of 102. A disk is read in **blocks**, fixed-size chunks; here one block holds one order.', duration: 10000 },
    { caption: 'An app asks for order 103, a typical OLTP query. Its values sit side by side, so the reader loads **one block** and has the whole record.', duration: 8500 },
    {
      caption: 'Now an analytics query: `SUM(amount)`. The amounts are scattered, one inside every record, so the reader must load **every block**, dragging in ids, names and countries it never uses.',
      duration: 10500,
      checkpoint: {
        prompt: 'With row-by-row storage, how many of the 4 blocks must `SUM(amount)` read?',
        options: ['1: just the amounts', '4: every block holds one amount'],
        answer: 1,
        explanation: 'Each record carries its own amount, so the amounts are spread across all blocks.',
      },
    },
    { caption: '**Column-oriented** storage flips the order: every id, then every customer, every country, every amount. Same values, rearranged so each column sits together.', duration: 9000 },
    { caption: 'Run `SUM(amount)` again: the amounts fill one block, so the reader loads **one block of four**. Real analytics tables often have dozens of columns, so reading one or two saves most of the work.', duration: 11000 },
    { caption: 'The price: fetching all of order 103 now means visiting **every** column\'s block to collect one value from each. Writing one new order also touches every column.', duration: 9000 },
    { caption: 'A bonus for columns: one column holds one type of value, often repeating (`PT`, `PT`). Similar values side by side **compress** much better than mixed rows.', duration: 9000 },
    { caption: 'The interview answer: row storage keeps records together, ideal for OLTP reads and writes of whole records. Column storage keeps columns together, so analytic scans read only what they need and compress well.', duration: 10000 },
  ],
  Scene,
});
