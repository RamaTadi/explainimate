'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: danger = wasted work, info = the index, accent = where we are looking, success = matching rows.
const SLOW = `SELECT id, amount
FROM orders
WHERE DATE(ordered_at) = '2026-03-02';`;
const FAST = `SELECT id, amount
FROM orders
WHERE ordered_at >= '2026-03-02'
  AND ordered_at < '2026-03-03';`;

const ORDERS = [
  [1, 40, 'Mar 3 09:10'],
  [2, 25, 'Mar 1 18:30'],
  [3, 60, 'Mar 2 08:15'],
  [4, 35, 'Mar 4 11:00'],
  [5, 80, 'Mar 2 21:40'],
  [6, 15, 'Feb 28 14:05'],
  [7, 50, 'Mar 5 10:20'],
] as const;
/** The index: the same dates in sorted order, each with the id of its row. */
const INDEX = [
  ['Feb 28 14:05', 6],
  ['Mar 1 18:30', 2],
  ['Mar 2 08:15', 3],
  ['Mar 2 21:40', 5],
  ['Mar 3 09:10', 1],
  ['Mar 4 11:00', 4],
  ['Mar 5 10:20', 7],
] as const;
const TY = 362;
const RH = 41;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const TX = 40;
const T_END = TX + 360;
const IX = 700;
const SCAN: Point[] = [
  [TX - 18, rowY(0)],
  [TX - 18, rowY(6)],
];
const JUMP: Point[] = [
  [IX - 60, 330],
  [IX - 60, rowY(2)],
  [IX - 22, rowY(2)],
];
const READ: Point[] = [
  [IX - 22, rowY(2)],
  [IX - 22, rowY(4)],
];
const FETCH: Point[][] = [
  [[IX, rowY(2)], [T_END, rowY(2)]],
  [[IX, rowY(3)], [T_END, rowY(4)]],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const slow = s <= 3;
  const tTint: Record<number, Tone> = s === 3 || s >= 7 ? { 2: 'success', 4: 'success' } : {};
  const iTint: Record<number, Tone> = s === 5 ? { 2: 'accent' } : s >= 6 ? { 2: 'success', 3: 'success' } : {};

  return (
    <>
      <SceneTitle>{slow ? 'Why is this query slow?' : 'Same rows, far less reading'}</SceneTitle>
      <CodeBlock x={40} y={95} w={630} lineH={38} lang="sql" code={SLOW} title="slow" highlight={c.pick<number[]>({ 0: [], 1: [3] })} highlightTone="danger" show={slow} />
      <CodeBlock x={40} y={95} w={630} lineH={34} lang="sql" code={FAST} title="fast" highlight={c.pick<number[]>({ 0: [], 4: [3, 4], 5: [3], 6: [4], 7: [1], 8: [3, 4] })} show={!slow} />

      <Table
        label="orders"
        columns={['id', 'amount', 'ordered_at']}
        rows={ORDERS}
        x={TX}
        y={TY}
        rowH={RH}
        colW={[50, 105, 205]}
        highlightRows={tTint}
        dimRows={s === 3 || s >= 7 ? [0, 1, 3, 5, 6] : c.during(4, 6) ? [0, 1, 2, 3, 4, 5, 6] : []}
      />
      <Table
        label="index (sorted)"
        columns={['ordered_at', 'id']}
        rows={INDEX}
        x={IX}
        y={TY}
        rowH={RH}
        colW={[205, 50]}
        highlightRows={iTint}
        dimRows={c.during(1, 3) ? [0, 1, 2, 3, 4, 5, 6] : []}
      />

      {ORDERS.map((o, i) => (
        <Label key={o[0]} x={T_END + 20} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone={i === 2 || i === 4 ? 'success' : 'danger'} show={s === 2 || s === 3} delay={s === 2 ? 0.4 + i * 0.32 : 0}>
          {`${o[2].split(' ').slice(0, 2).join(' ')} ${i === 2 || i === 4 ? 'yes' : 'no'}`}
        </Label>
      ))}
      <Label x={T_END + 20} y={TY + RH / 2} anchor="start" size="xs" mono tone="muted" show={s === 2 || s === 3}>
        DATE(...)
      </Label>
      {s === 2 && <Travel path={SCAN} w={16} h={16} tone="danger" delay={0.4} duration={2} />}

      <Label x={IX} y={150} anchor="start" size="sm" weight={650} tone="info" wrap={280} show={s === 0}>
        ordered_at has an index: a sorted copy that points to the rows
      </Label>
      <Label x={IX} y={150} anchor="start" size="sm" weight={650} tone="danger" wrap={280} show={s === 1} delay={0.4}>
        The index knows ordered_at. It does not know DATE(ordered_at).
      </Label>
      <Label x={IX} y={190} anchor="start" weight={700} tone="danger" wrap={280} show={s === 3} delay={0.3}>
        7 rows read for 2 matches
      </Label>
      <Label x={IX} y={150} anchor="start" size="sm" weight={650} tone="accent" wrap={280} show={s === 4} delay={0.4}>
        The column stands alone. March 2 becomes a start and an end.
      </Label>

      {s === 5 && <Travel path={JUMP} w={18} h={18} tone="accent" delay={0.3} duration={1.1} />}
      {s === 6 && <Travel path={READ} w={18} h={18} tone="accent" delay={0.3} duration={1.4} />}
      <Label x={IX - 40} y={rowY(2)} anchor="end" size="sm" weight={650} tone="accent" show={s === 5} delay={1.5}>
        jump here
      </Label>
      <Label x={IX - 40} y={rowY(4)} anchor="end" size="sm" weight={650} tone="danger" show={s === 6} delay={1.8}>
        March 3: stop
      </Label>
      {c.at(7) && FETCH.map((p, i) => <Arrow key={i} from={p[0]!} to={p[1]!} tone="success" trim={[4, 6]} delay={s === 7 ? 0.2 + i * 0.3 : 0} />)}
      <Label x={IX} y={190} anchor="start" weight={700} tone="success" wrap={280} show={s === 7} delay={0.9}>
        2 rows read for 2 matches
      </Label>
      <Label x={IX} y={150} anchor="start" size="sm" weight={650} tone="success" wrap={280} show={s === 8} delay={0.3}>
        {'EXPLAIN shows it.\nSlow: Seq Scan\nFast: index scan'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From reading everything to reading a range',
  steps: [
    { caption: 'We want all orders of March 2. The table is stored in no useful order, but `ordered_at` has an **index**: its values in sorted order, each pointing to a row.', duration: 9000 },
    { caption: 'The slow query wraps the column in a function. The index is sorted by `ordered_at`, not by `DATE(ordered_at)`, so the database cannot look the value up there.', duration: 9500 },
    { caption: 'What is left is a **full scan**: read every row, compute its date, and compare. Every row costs work, match or not.', duration: 8000 },
    { caption: 'Seven rows read to find two. With millions of orders, it would read millions of rows for one day.' },
    { caption: 'The rewrite leaves the column alone and asks for a **range**: from the start of March 2 up to, but not including, March 3. The matching rows are the same.', duration: 9000 },
    { caption: 'Now the sorted order helps. The database jumps straight to the first entry that is not before March 2.' },
    { caption: 'It reads forward while the dates are still March 2. At the first March 3 entry it can **stop**, because everything after it is later.', duration: 8000 },
    {
      caption: 'The two index entries lead to rows 3 and 5. Only those rows are fetched from the table.',
      checkpoint: {
        prompt: 'The slow query read all 7 table rows. How many table rows must the fast query fetch?',
        options: ['7', '3', '2'],
        answer: 2,
        explanation: 'The index already tells which rows match, so only the two matching rows are fetched.',
      },
    },
    { caption: 'Prove it with `EXPLAIN`, which shows the plan. Say it as: *keep the indexed column bare and turn the function into a range*. On a tiny table the database may still scan, because that is cheap.', duration: 11000 },
  ],
  Scene,
});
