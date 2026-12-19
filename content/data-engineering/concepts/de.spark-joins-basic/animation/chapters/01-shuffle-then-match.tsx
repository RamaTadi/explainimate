'use client';
import { Arrow, Box, Label, SceneTitle, Swimlane, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   orders rows info · customers rows success · executors / partitions ink
 *   shuffle traffic danger · the key we follow (customer 7) and matches accent
 * Illustrative hash: hash(id) = id, so the partition is id % 3.
 */

const LANE_X = [40, 360, 680];
const LW = 280;
const mid = (l: number) => LANE_X[l]! + LW / 2;
const rowY = (k: number) => 260 + k * 58;

type Item = { id: string; label: string; key: number; table: 'o' | 'c' };
const ITEMS: Item[] = [
  { id: 'o1', label: 'o1 · 7', key: 7, table: 'o' },
  { id: 'o2', label: 'o2 · 2', key: 2, table: 'o' },
  { id: 'o3', label: 'o3 · 5', key: 5, table: 'o' },
  { id: 'o4', label: 'o4 · 7', key: 7, table: 'o' },
  { id: 'o5', label: 'o5 · 3', key: 3, table: 'o' },
  { id: 'o6', label: 'o6 · 1', key: 1, table: 'o' },
  { id: 'c3', label: 'c3', key: 3, table: 'c' },
  { id: 'c5', label: 'c5', key: 5, table: 'c' },
  { id: 'c1', label: 'c1', key: 1, table: 'c' },
  { id: 'c7', label: 'c7', key: 7, table: 'c' },
  { id: 'c2', label: 'c2', key: 2, table: 'c' },
];
// where each row starts: [lane, slot]
const BEFORE: Record<string, [number, number]> = { o1: [0, 0], o2: [0, 1], o3: [1, 0], o4: [1, 1], o5: [2, 0], o6: [2, 1], c3: [0, 0], c5: [0, 1], c1: [1, 0], c7: [2, 0], c2: [2, 1] };
// after the shuffle: lane = key % 3, slots sorted by key (ready for the sort-merge join)
const AFTER: Record<string, [number, number]> = { o5: [0, 0], o6: [1, 0], o1: [1, 1], o4: [1, 2], o2: [2, 0], o3: [2, 1], c3: [0, 0], c1: [1, 0], c7: [1, 1], c2: [2, 0], c5: [2, 1] };
// matches drawn after the local join: [order, customer]
const MATCHES: [string, string][] = [['o5', 'c3'], ['o6', 'c1'], ['o1', 'c7'], ['o4', 'c7'], ['o2', 'c2'], ['o3', 'c5']];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 4;
  const shuffled = s >= 2;
  const where = shuffled ? AFTER : BEFORE;
  const pos = (id: string, table: 'o' | 'c'): [number, number] => {
    const [l, k] = where[id]!;
    return [mid(l) + (table === 'o' ? -62 : 70), rowY(k)];
  };
  const follow = s === 1 || s === 2;

  return (
    <>
      <SceneTitle sub="orders JOIN customers ON customer_id">Joins in Spark</SceneTitle>

      {LANE_X.map((x, l) => (
        <Swimlane key={`lane${l}`} x={x} y={160} w={LW} h={400} title={shuffled ? `partition ${l}: id % 3 = ${l}` : `executor ${l + 1}`} tone="ink" active={s === 4} show={diagram} />
      ))}
      {LANE_X.map((_, l) => (
        <g key={`hd${l}`}>
          <Label x={mid(l) - 62} y={222} size="xs" tone="info" show={diagram}>
            orders · cust
          </Label>
          <Label x={mid(l) + 70} y={222} size="xs" tone="success" show={diagram}>
            customers
          </Label>
        </g>
      ))}

      {ITEMS.map((it) => {
        const [x, y] = pos(it.id, it.table);
        const hot = follow && it.key === 7;
        return (
          <Box
            key={it.id}
            x={x}
            y={y}
            w={it.table === 'o' ? 128 : 90}
            h={44}
            label={it.label}
            labelSize="sm"
            mono
            tone={hot ? 'accent' : it.table === 'o' ? 'info' : 'success'}
            fill="soft"
            glow={hot}
            show={diagram}
            delay={s === 2 ? 0.4 + (it.table === 'c' ? 0.6 : 0) : 0}
          />
        );
      })}

      <Label x={500} y={600} size="sm" tone="accent" wrap={900} show={s === 1} delay={0.3}>
        customer 7&apos;s orders are on executors 1 and 2, customer 7 is on executor 3: no task sees both
      </Label>
      <Label x={500} y={600} size="sm" tone="danger" wrap={900} show={s === 2} delay={1.2}>
        shuffle: every row goes to partition hash(customer_id) % 3, both tables, same rule
      </Label>
      <Label x={500} y={640} size="xs" tone="faint" show={s === 2} delay={1.2}>
        illustrative hash: hash(id) = id
      </Label>
      <Label x={500} y={600} size="sm" tone="danger" wrap={900} show={s === 3} delay={0.3}>
        both whole tables crossed the network and were written to shuffle files
      </Label>

      {/* local sort-merge join: equal keys matched inside each partition */}
      {MATCHES.map(([o, cu], i) => {
        const a = pos(o, 'o');
        const b = pos(cu, 'c');
        return <Arrow key={`m${i}`} from={[a[0] + 64, a[1]]} to={[b[0] - 45, b[1]]} head="none" tone="accent" show={s === 4} delay={0.3 + i * 0.25} />;
      })}
      <Label x={500} y={600} size="sm" tone="accent" wrap={900} show={s === 4} delay={0.3}>
        each task joins only its own partition: both sides sorted by key, walked together
      </Label>

      <Table
        x={60}
        y={180}
        columns={['', 'what happens']}
        colW={[280, 600]}
        rowH={62}
        rows={[
          ['shuffle', 'both tables by hash(key) % N'],
          ['local join', 'sort-merge: sort, then zip'],
          ['in explain()', 'Exchange + Sort on each side'],
          ['avoid it', 'broadcast a small table; bucketing'],
        ]}
        highlightRows={{ 0: 'danger' }}
        show={s >= 5}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.3}>
        Same key, same partition, then a local join. The double shuffle is the cost.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Shuffle, then match',
  steps: [
    { caption: 'Two DataFrames: **orders** (each with a `customer_id`) and **customers**. Both are split into partitions spread over three executors. We want an inner join on the customer id.', duration: 9500 },
    { caption: 'Follow **customer 7**. Its orders `o1` and `o4` sit on executors 1 and 2; its customer row `c7` sits on executor 3. A **task** only sees its own partition, so no task can match them where they are.', duration: 11000 },
    {
      caption: 'So Spark **shuffles both tables**: every row is sent to partition `hash(customer_id) % 3`. Same function, same number of partitions for both tables, so every row with key 7 lands in **partition 1**.',
      duration: 12000,
      checkpoint: {
        prompt: 'Both tables are shuffled by hash(customer_id) % 3. Where do order o1 (customer 7) and customer row c7 end up?',
        options: ['They stay on their executors', 'In the same partition, because they share the key', 'Both are sent to the driver to be joined'],
        answer: 1,
        explanation: 'The same key always gives the same hash, so both rows go to the same partition number (7 % 3 = 1 with this illustrative hash).',
      },
    },
    { caption: 'That regrouping moved **both whole tables** across the network and wrote them to local shuffle files. This is why joins are often the most expensive step of a job.', duration: 9500 },
    { caption: 'Now each task joins **only its own partition**. For two large tables the default is a **sort-merge join**: sort both sides by the key, then walk them together like a zipper, matching equal keys.', duration: 11000 },
    { caption: 'In `explain()` you see an `Exchange` (the shuffle) and a `Sort` on each side under a `SortMergeJoin`. If one table is small, a **broadcast join** avoids shuffling the big one.', duration: 10000 },
    { caption: 'Interview answer: Spark can only join rows in the same partition, so it shuffles both tables by a hash of the join key, sending matching keys together, then each task joins its pair locally, usually with a sort-merge join.', duration: 11500 },
  ],
  Scene,
});
