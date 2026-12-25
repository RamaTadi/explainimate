'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOTTOM = 722;
const CX = 80;
const CELL = 64;
const GAP = 10;
const CUST_Y = 400;
const ORD_Y = 590;
const CUST = [1, 2, 3, 4];
const NAMES = ['Asha', 'Ben', 'Chen', 'Dana'];
/** orders as stored: id -> customer_id */
const ORD_STORED = [
  { id: 'o101', cid: 1 },
  { id: 'o102', cid: 3 },
  { id: 'o103', cid: 1 },
  { id: 'o104', cid: 2 },
];
const ORD_SORTED = [...ORD_STORED].sort((a, b) => a.cid - b.cid || a.id.localeCompare(b.id));

const BUCKET_X = 770;
const bucketY = (i: number) => 360 + i * 70;

const cx = (i: number) => cellX(CX, i, CELL, GAP);

const NAME: Record<number, string> = { 0: '', 1: 'Nested Loop', 2: 'Hash Join: build', 3: 'Hash Join: probe', 4: 'Merge Join', 5: 'which one?', 6: 'which one?' };
const NAME_TONE: Record<number, Tone> = { 1: 'accent', 2: 'accent', 3: 'success', 4: 'accent' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const merged = s === 4;
  const orders = merged ? ORD_SORTED : ORD_STORED;
  const showInputs = s <= 4;

  return (
    <>
      <SceneTitle sub="same result, three ways to compute it">Join algorithms</SceneTitle>

      <CodeBlock x={40} y={130} w={500} lineH={34} lang="sql" code={'SELECT c.name, o.amount\nFROM customers AS c\nJOIN orders AS o\n  ON o.customer_id = c.id;'} highlight={s >= 1 && s <= 4 ? [4] : []} />
      <Label x={600} y={200} anchor="start" size="lg" weight={650} tone={NAME_TONE[s] ?? 'muted'} show={s >= 1}>
        {NAME[s] ?? ''}
      </Label>

      <Cells values={CUST} keys={CUST.map((k) => `c${k}`)} x={CX} y={CUST_Y} cell={CELL} gap={GAP} indices={false} label="customers.id" show={showInputs} highlight={s === 1 ? { 0: 'accent' } : s === 2 ? { 0: 'accent', 1: 'accent', 2: 'accent', 3: 'accent' } : {}} />
      <Cells
        values={orders.map((o) => o.cid)}
        keys={orders.map((o) => o.id)}
        x={CX}
        y={ORD_Y}
        cell={CELL}
        gap={GAP}
        indices={false}
        label={merged ? 'orders.customer_id (sorted)' : 'orders.customer_id'}
        show={showInputs}
        highlight={s === 1 ? { 0: 'success', 2: 'success' } : s === 3 ? { 0: 'success', 1: 'success', 2: 'success', 3: 'success' } : {}}
      />

      {/* 1. nested loop: outer row 1 compared with every inner row */}
      {ORD_STORED.map((o, j) => (
        <Arrow key={`nl${j}`} from={[cx(0), CUST_Y + CELL / 2]} to={[cx(j), ORD_Y - CELL / 2]} trim={[4, 6]} tone={o.cid === 1 ? 'success' : 'faint'} show={s === 1} draw delay={0.2 + j * 0.25} />
      ))}
      <Label x={420} y={CUST_Y} anchor="start" size="sm" tone="muted" wrap={540} show={s === 1}>
        for each customer, scan every order: 4 × 4 = 16 checks
      </Label>
      <Label x={420} y={CUST_Y + 64} anchor="start" size="sm" tone="success" wrap={540} show={s === 1}>
        with an index on orders.customer_id: 1 lookup each
      </Label>

      {/* 2-3. hash join: build buckets from customers, probe with orders */}
      {CUST.map((k, i) => (
        <Box key={`b${k}`} x={BUCKET_X} y={bucketY(i)} w={300} h={56} label={`id ${k} → ${NAMES[i]}`} mono labelSize="sm" tone={s === 3 ? 'success' : 'accent'} fill="soft" show={s === 2 || s === 3} delay={0.15 * i} />
      ))}
      <Label x={BUCKET_X - 150} y={bucketY(0) - 50} anchor="start" size="sm" tone="muted" show={s === 2 || s === 3}>
        hash table (in memory)
      </Label>
      {CUST.map((k, i) => (
        <Arrow key={`hb${k}`} from={[cx(i), CUST_Y - CELL / 2]} to={[BUCKET_X - 150, bucketY(i)]} bend={-0.15} trim={[4, 6]} tone="accent" show={s === 2} draw delay={0.2 + i * 0.2} />
      ))}
      {ORD_STORED.map((o, j) => (
        <Arrow key={`hp${o.id}`} from={[cx(j), ORD_Y - CELL / 2]} to={[BUCKET_X - 150, bucketY(o.cid - 1)]} bend={0.1} trim={[4, 6]} tone="success" show={s === 3} draw delay={0.2 + j * 0.25} />
      ))}

      {/* 4. merge join: both sorted, walk together */}
      {ORD_SORTED.map((o, j) => (
        <Arrow key={`mj${o.id}`} from={[cx(o.cid - 1), CUST_Y + CELL / 2]} to={[cx(j), ORD_Y - CELL / 2]} trim={[4, 6]} head="none" tone="success" width="bold" show={s === 4} draw delay={0.8 + j * 0.35} />
      ))}
      <Label x={420} y={CUST_Y} anchor="start" size="sm" tone="muted" wrap={540} show={s === 4}>
        both lists sorted by the key: walk down them together
      </Label>
      <Label x={420} y={CUST_Y + 64} anchor="start" size="sm" tone="success" wrap={540} show={s === 4}>
        each input read once, no going back
      </Label>

      {/* 5-6. when each wins */}
      <Box x={500} y={380} w={880} h={84} label="Nested loop" sub="few outer rows + an index on the inner side" tone={s === 6 ? 'warning' : 'ink'} fill="soft" show={s >= 5} />
      <Box x={500} y={490} w={880} h={84} label="Hash join" sub="big, unsorted inputs joined on = (needs memory)" tone="success" fill="soft" glow={s === 5} show={s >= 5} delay={0.15} />
      <Box x={500} y={600} w={880} h={84} label="Merge join" sub="inputs already sorted by the join key" tone="ink" fill="soft" show={s >= 5} delay={0.3} />

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        the planner picks the algorithm; EXPLAIN names it
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 2}>
        build: read customers once into a hash table keyed by id
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={900} show={s === 3}>
        probe: read orders once, one bucket lookup per order
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={900} show={s === 6}>
        a wrong estimate (1 outer row, really 300,000) makes a slow nested loop
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to run a join',
  steps: [
    { caption: 'You say **what** to join; the planner decides **how**. There are three algorithms, and `EXPLAIN` names the one it chose. Our inputs: four customer ids and four orders\' `customer_id`s.', duration: 8000 },
    { caption: '**Nested loop**: for each row of the **outer** side, look for matches on the **inner** side. Without help that is every pair, 16 checks here, hopeless for millions. With an **index** on the inner join column, each outer row is one quick lookup.', duration: 10000 },
    { caption: '**Hash join**, phase 1, **build**: read the smaller input once and put each row into a **hash table**, an in-memory lookup that finds a key in one step, keyed by `customers.id`.', duration: 8500 },
    { caption: 'Phase 2, **probe**: read `orders` once; each order looks up its `customer_id` in the hash table and joins with what it finds. Each input is read only once. It works only for `=` conditions and needs memory.', duration: 9500 },
    { caption: '**Merge join**: sort both inputs by the key (or get them sorted from an index), then walk down both together, like zipping two sorted piles. Matching keys produce rows; nobody goes back.', duration: 9000 },
    {
      caption: 'Two big tables, no useful index, joined on `=`, neither sorted: the planner picks a **hash join**. Few outer rows with an index on the inner side: **nested loop**. Inputs already sorted: **merge join**.',
      checkpoint: {
        prompt: 'Two big tables, no useful index, joined with =, neither sorted. Which algorithm fits best?',
        options: ['Nested loop', 'Hash join', 'Merge join'],
        answer: 1,
        explanation: 'A hash join reads each big input once: build a hash table from one, probe it with the other. A nested loop without an index would compare every pair; a merge join would first need two big sorts.',
      },
      duration: 10500,
    },
    { caption: 'The choice comes from **row estimates**. If the planner thinks the outer side has 1 row but 300,000 arrive, its nested loop does 300,000 lookups. Interview line: name which algorithm fits which shape, then verify with `EXPLAIN ANALYZE`.', duration: 10500 },
  ],
  Scene,
});
