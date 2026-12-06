'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const ROWS = [
  { id: 1, text: '1 · Asha · Pune' },
  { id: 2, text: '2 · Ben · London' },
  { id: 3, text: '3 · Chen · Pune' },
  { id: 4, text: '4 · Dana · Austin' },
] as const;
const CITY = [
  { k: 'austin', text: 'Austin → 4', to: 4 },
  { k: 'london', text: 'London → 2', to: 2 },
  { k: 'pune1', text: 'Pune → 1', to: 1 },
  { k: 'pune3', text: 'Pune → 3', to: 3 },
] as const;

const SLOT_Y = [440, 490, 570, 620];
const LX = 250;
const RX = 760;
const HEAP_ORDER = [3, 1, 4, 2];

const CODE: Record<number, string> = {
  0: 'id INTEGER PRIMARY KEY   -- clustered (InnoDB, SQL Server)',
  1: 'SELECT * FROM customers WHERE id = 3;',
  2: 'SELECT * FROM customers WHERE id BETWEEN 2 AND 3;',
  3: 'CREATE INDEX idx_city ON customers (city);',
  4: "SELECT name FROM customers WHERE city = 'Pune';",
  6: '-- PostgreSQL: rows in a heap; every index points into it',
  7: '',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const heap = s === 6;
  const right = s >= 3 && !final;

  const rowSlot = (id: number) => (heap ? HEAP_ORDER.indexOf(id) : id - 1);
  const rowTone = (id: number): Tone | undefined => {
    if (s === 1 && id === 3) return 'accent';
    if (s === 2 && (id === 2 || id === 3)) return 'accent';
    if (s === 4 && (id === 1 || id === 3)) return 'success';
    return undefined;
  };
  const cityTone = (k: string): Tone | undefined => (s === 4 && k.startsWith('pune') ? 'accent' : undefined);

  return (
    <>
      <SceneTitle sub="do the index leaves hold the rows, or a pointer to them?">Clustered vs non-clustered</SceneTitle>

      <CodeBlock x={40} y={130} w={920} lineH={40} lang="sql" code={c.pick(CODE)} show={!final} />

      {/* clustered side */}
      <Label x={LX} y={235} size="sm" weight={650} tone={heap ? 'warning' : 'accent'} show={!final}>
        {heap ? 'PostgreSQL heap: rows in no order' : 'clustered index (primary key)'}
      </Label>
      <Box x={LX} y={320} w={260} h={50} label="root: id < 3 | id ≥ 3" labelSize="xs" mono tone={s === 1 || s === 2 ? 'accent' : 'ink'} show={!heap && !final} />
      <Arrow from={[LX, 345]} to={[LX, 407]} tone={s === 2 ? 'accent' : 'faint'} show={!heap && !final} trim={[2, 2]} />
      <Arrow from={[LX - 130, 330]} to={[LX - 170, 595]} bend={0.25} tone={s === 1 || s === 2 ? 'accent' : 'faint'} show={!heap && !final} trim={[2, 2]} />
      <Box x={LX} y={465} w={340} h={115} fill="none" tone="faint" dashed show={!heap && !final} />
      <Box x={LX} y={595} w={340} h={115} fill="none" tone="faint" dashed show={!heap && !final} />
      <Label x={LX - 170} y={685} anchor="start" size="xs" tone="faint" show={!heap && !final && s < 3}>
        leaf pages hold the whole rows, in id order
      </Label>
      {ROWS.map((r) => (
        <Box
          key={r.id}
          x={LX}
          y={heap ? 440 + rowSlot(r.id) * 60 : SLOT_Y[rowSlot(r.id)]!}
          w={300}
          h={44}
          label={r.text}
          mono
          labelSize="sm"
          tone={rowTone(r.id) ?? 'ink'}
          fill={rowTone(r.id) ? 'soft' : 'surface'}
          glow={s === 1 && r.id === 3}
          show={!final}
        />
      ))}

      {/* non-clustered side */}
      <Label x={RX} y={235} size="sm" weight={650} tone="info" show={right}>
        non-clustered index on city
      </Label>
      <Box x={RX} y={320} w={240} h={50} label="root: city < 'M' | ≥ 'M'" labelSize="xs" mono tone={s === 4 ? 'accent' : 'info'} show={right} />
      <Box x={RX} y={465} w={280} h={115} fill="none" tone="faint" dashed show={right} />
      <Box x={RX} y={595} w={280} h={115} fill="none" tone="faint" dashed show={right} />
      {CITY.map((e, i) => (
        <Box key={e.k} x={RX} y={SLOT_Y[i]!} w={240} h={44} label={e.text} mono labelSize="sm" tone={cityTone(e.k) ?? 'info'} fill="soft" show={right} delay={0.1 + i * 0.08} />
      ))}
      <Label x={RX} y={685} size="xs" tone="faint" show={c.during(3, 3)}>
        leaves hold: city + pointer (the row's id)
      </Label>

      {/* second lookups */}
      {CITY.filter((e) => e.k.startsWith('pune')).map((e) => {
        const from: [number, number] = [RX - 120, SLOT_Y[CITY.indexOf(e)]!];
        const to: [number, number] = [LX + 150, heap ? 440 + rowSlot(e.to) * 60 : SLOT_Y[rowSlot(e.to)]!];
        return <Arrow key={`l-${e.k}`} from={from} to={to} tone={heap ? 'warning' : 'success'} bend={-20} trim={[4, 6]} show={s === 4 || s === 6} />;
      })}
      <Label x={500} y={720} size="sm" tone="success" show={c.during(4, 4)}>
        lookup 1: city index → ids · lookup 2: each id in the clustered index
      </Label>

      {/* trade-offs */}
      <Label x={RX} y={378} size="xs" tone="muted" wrap={300} show={c.during(5, 5)}>
        many per table; each needs a second lookup for other columns
      </Label>
      <Label x={500} y={720} size="sm" tone="warning" wrap={900} show={c.during(5, 5)}>
        Clustered key: narrow and ever-increasing. A random key inserts mid-tree and splits pages.
      </Label>
      <Label x={500} y={720} size="sm" tone="warning" wrap={900} show={c.during(6, 6)}>
        Every PostgreSQL index, the primary key's too, points to a row location in the heap.
      </Label>

      {/* summary */}
      <Box x={280} y={350} w={420} h={250} tone="accent" fill="soft" show={final} />
      <Label x={280} y={260} size="md" weight={650} tone="accent" show={final}>
        clustered
      </Label>
      <Label x={280} y={370} size="sm" wrap={360} show={final}>
        leaves are the rows, sorted by the key. One per table. Fast key lookups and ranges.
      </Label>
      <Box x={720} y={350} w={420} h={250} tone="info" fill="soft" show={final} delay={0.15} />
      <Label x={720} y={260} size="md" weight={650} tone="info" show={final} delay={0.15}>
        non-clustered
      </Label>
      <Label x={720} y={370} size="sm" wrap={360} show={final} delay={0.15}>
        leaves are key + pointer. Many per table. A second lookup fetches the row.
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" show={final} delay={0.3}>
        InnoDB and SQL Server cluster on the primary key; PostgreSQL has none.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The rows inside the tree, or a pointer to them',
  steps: [
    { caption: 'In MySQL (InnoDB) and SQL Server, the primary key is a **clustered index**: a B-tree whose leaf pages hold the **complete rows**, stored in id order. The table *is* the index.', duration: 9000 },
    { caption: '`WHERE id = 3` walks down from the root and lands on the leaf that holds Chen\'s **whole row**. One lookup, nothing else to fetch.', duration: 7500 },
    { caption: 'Ranges on the key are fast too: ids 2 and 3 are stored next to each other. Since rows can be physically sorted only one way, a table has **one** clustered index at most.', duration: 9000 },
    { caption: 'A **non-clustered index** on city is a separate B-tree. Its leaves hold each city plus a **pointer** to the row; in InnoDB the pointer is the row\'s primary key.', duration: 8500 },
    {
      caption: "`WHERE city = 'Pune'` finds two entries, ids 1 and 3, then looks **each id up in the clustered index** to fetch the name. Two lookups per row.",
      checkpoint: {
        prompt: "The city index holds `Pune → 1` and `Pune → 3`. The query needs `name`. What happens next?",
        options: ['The name is read from the city index', 'Each id is looked up in the clustered index', 'The whole table is scanned'],
        answer: 1,
        explanation: 'The city index stores only the city and the pointer; the rest of the row lives in the clustered index.',
      },
      duration: 9000,
    },
    { caption: 'A table can have **many** non-clustered indexes, each paying that second lookup. The clustered key should be narrow and ever-increasing, so new rows go at the end of the tree.', duration: 8500 },
    { caption: '**PostgreSQL** has no clustered index that stays sorted. Rows live in a **heap**, in no particular order, and every index, including the primary key, points to a row location.', duration: 9000 },
    { caption: 'Interview answer: a clustered index stores the rows themselves in key order, so there is one per table; a non-clustered index stores key plus pointer and needs a second lookup for the rest of the row.', duration: 8500 },
  ],
  Scene,
});
