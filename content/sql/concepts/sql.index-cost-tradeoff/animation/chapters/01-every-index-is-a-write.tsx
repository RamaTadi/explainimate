'use client';
import { Arrow, Box, CodeBlock, Counter, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const TARGETS = [
  { id: 'table', label: 'orders', sub: 'the table row', from: 0 },
  { id: 'pk', label: 'id', sub: 'primary key index', from: 0 },
  { id: 'cust', label: 'customer_id', sub: 'index', from: 1 },
  { id: 'date', label: 'ordered_on', sub: 'index', from: 3 },
  { id: 'amt', label: 'amount', sub: 'index', from: 3 },
] as const;
const TX = [120, 300, 480, 660, 840];
const TY = 500;
const SRC: [number, number] = [500, 330];

const CODE: Record<number, string> = {
  0: "INSERT INTO orders\nVALUES (105, 4, 20.00, '2026-03-01');",
  1: 'CREATE INDEX ON orders (customer_id);\nSELECT * FROM orders WHERE customer_id = 3;',
  2: "INSERT INTO orders\nVALUES (106, 2, 15.00, '2026-03-02');",
  3: "CREATE INDEX ON orders (ordered_on);\nCREATE INDEX ON orders (amount);\nINSERT INTO orders VALUES (107, ...);",
  4: 'UPDATE orders SET amount = 25.00\nWHERE id = 105;\nDELETE FROM orders WHERE id = 106;',
  5: '-- which queries use each index?',
  7: '',
};

const USED: Record<string, string> = {
  table: '',
  pk: 'used: WHERE id = ?',
  cust: 'used: WHERE customer_id = ?',
  date: 'used: monthly report',
  amt: 'no query uses it',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const visible = TARGETS.filter((t) => s >= t.from);
  const writes = c.pick({ 0: 2, 1: 2, 2: 3, 3: 5 });
  const writing = s === 0 || s === 2 || s === 3;

  const tone = (id: string): Tone => {
    if (s === 1 && id === 'cust') return 'success';
    if (writing) return 'accent';
    if (s === 4) return id === 'amt' ? 'warning' : 'ink';
    if (s === 5 || s === 6) return id === 'amt' ? 'danger' : id === 'table' ? 'ink' : 'success';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="faster reads, paid for on every write">Why not index everything?</SceneTitle>

      <CodeBlock x={40} y={130} w={680} lineH={40} lang="sql" code={c.pick(CODE)} show={!final} />

      <Counter x={860} y={190} value={writes} tone={s === 3 ? 'danger' : 'accent'} label="WRITES PER INSERT" show={s <= 3} />

      {/* where one write lands */}
      <Box x={SRC[0]} y={SRC[1]} w={220} h={56} label="one new row" labelSize="sm" tone="accent" fill="soft" show={writing} />
      {visible.map((t, i) => (
        <Arrow key={`a-${t.id}`} from={SRC} to={[TX[i]!, TY - 55]} tone="accent" trim={[30, 6]} show={writing} delay={i * 0.12} />
      ))}
      {visible.map((t, i) => (
        <Box
          key={t.id}
          x={TX[i]!}
          y={TY}
          w={164}
          h={100}
          label={t.label}
          sub={t.sub}
          mono
          labelSize="sm"
          tone={tone(t.id)}
          fill={t.id === 'table' ? 'surface' : 'soft'}
          strokeWidth={t.id === 'table' ? 'bold' : 'base'}
          glow={s === 3 && t.from === 3}
          show={!final}
        />
      ))}

      {/* read side */}
      <Label x={480} y={600} size="sm" tone="success" wrap={300} show={c.during(1, 1)}>
        lookup 3 in sorted order: a few steps
      </Label>
      <Label x={120} y={600} size="sm" tone="muted" wrap={220} show={c.during(1, 1)}>
        without it: read every row
      </Label>

      {/* update / delete */}
      <Label x={660} y={610} size="xs" tone="warning" wrap={340} show={c.during(4, 4)}>
        UPDATE amount: move the entry in the amount index
      </Label>
      <Label x={300} y={610} size="xs" tone="muted" wrap={340} show={c.during(4, 4)}>
        DELETE: remove from the table and every index
      </Label>
      <Label x={500} y={690} size="sm" tone="muted" wrap={880} show={c.during(4, 4)}>
        Every index also takes disk space and memory.
      </Label>

      {/* used or not */}
      {visible.map((t, i) => (
        <Label key={`u-${t.id}`} x={TX[i]!} y={590} size="xs" tone={t.id === 'amt' ? 'danger' : 'success'} wrap={170} show={c.during(5, 6) && t.id !== 'table'}>
          {USED[t.id]!}
        </Label>
      ))}
      <Label x={500} y={680} size="sm" tone="danger" wrap={880} show={c.during(5, 5)}>
        The amount index costs a write on every insert and speeds up nothing.
      </Label>
      <Label x={60} y={660} anchor="start" size="sm" weight={620} tone="success" wrap={880} show={c.during(6, 6)}>
        Index what real queries filter, join and sort by. Verify with EXPLAIN and the database's per-index usage counts; drop what is never used.
      </Label>

      {/* summary */}
      <Box x={290} y={330} w={400} h={240} tone="success" fill="soft" show={final} />
      <Label x={290} y={250} size="md" weight={650} tone="success" show={final}>
        an index gives
      </Label>
      <Label x={290} y={350} size="sm" wrap={340} show={final}>
        fast lookups for queries that filter, join or sort by its columns
      </Label>
      <Box x={710} y={330} w={400} h={240} tone="danger" fill="soft" show={final} delay={0.15} />
      <Label x={710} y={250} size="md" weight={650} tone="danger" show={final} delay={0.15}>
        an index costs
      </Label>
      <Label x={710} y={350} size="sm" wrap={340} show={final} delay={0.15}>
        a write on every insert and delete, rework on updates, disk and memory
      </Label>
      <Label x={500} y={540} size="sm" weight={620} tone="muted" show={final} delay={0.3}>
        Keep the indexes your queries use. Drop the rest.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Every index is another write',
  steps: [
    { caption: 'Inserting a row into `orders` writes it into the table. The primary key `id` already has an index, so the new id is added there too: **2 writes**.' },
    { caption: 'A query searches by customer and reads every row. An **index on customer_id** lets it look up 3 in sorted order instead. A great trade for reads.', duration: 7500 },
    { caption: 'But the next insert must also add its customer_id to that index, in its sorted place. Every index is a separate structure: **3 writes** now.', duration: 7500 },
    {
      caption: 'Index two more columns and one insert becomes **5 writes**: the table plus four indexes. The more indexes, the slower every insert.',
      checkpoint: {
        prompt: '`orders` has a primary key and indexes on customer_id, ordered_on and amount. How many structures does one INSERT write to?',
        options: ['1: just the table', '4', '5'],
        answer: 2,
        explanation: 'The table, the primary key index and the three other indexes: each one gets the new entry.',
      },
      duration: 8000,
    },
    { caption: '`DELETE` removes the row from the table and every index. `UPDATE` of an indexed column must move its entry. And every index takes disk space and memory.', duration: 8000 },
    { caption: 'Now ask which queries **use** each index. Nothing filters, joins or sorts by amount, so that index is pure cost.', duration: 7000 },
    { caption: 'So index from the **queries**, not the columns: what is filtered, joined and sorted often, on big tables. Then verify the index is used, and drop the ones nothing reads.', duration: 8500 },
    { caption: 'Interview answer: indexes speed up reads, but every insert and delete writes to every index, updates move entries, and each index costs space. Index what real queries need; drop the rest.', duration: 8500 },
  ],
  Scene,
});
