'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, Table, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

const CODE: Record<number, string> = {
  0: 'CREATE INDEX ON orders (customer_id);   -- B-tree (default)',
  1: "CREATE INDEX ON orders USING hash (customer_id);\nSELECT * FROM orders WHERE customer_id = 3;",
  2: 'SELECT * FROM orders WHERE customer_id BETWEEN 2 AND 3;',
  3: "-- bitmap index on customers (city)   (Oracle, warehouses)\nWHERE city = 'Pune' OR city = 'Austin'",
  4: "CREATE INDEX ON reviews USING gin (to_tsvector('english', body));\n-- search reviews for the word 'refund'",
  5: "CREATE INDEX ON orders (ordered_on)\n  WHERE status = 'refunded';",
  6: '',
};

// hash: value -> bucket (illustrative)
const HASH: Record<number, number> = { 1: 1, 2: 3, 3: 0, 4: 2 };
const VY = (v: number) => 330 + (v - 1) * 85;
const BY = (b: number) => 330 + b * 85;

const BITS = [
  { city: 'Pune', bits: [1, 0, 1, 0] },
  { city: 'London', bits: [0, 1, 0, 0] },
  { city: 'Austin', bits: [0, 0, 0, 1] },
] as const;
const NAMES = ['Asha', 'Ben', 'Chen', 'Dana'];
const BX = 330;

const WORDS = [
  ['delivery', '1'],
  ['fast', '1'],
  ['late', '2'],
  ['refund', '2, 3'],
  ['quick', '3'],
] as const;

const SUMMARY = [
  ['B-tree', '=, ranges, ORDER BY', '(the default)'],
  ['hash', '= only', 'no ranges, no sorting'],
  ['bitmap', 'AND/OR, few-value columns', 'busy, write-heavy tables'],
  ['full-text', 'words inside text', 'exact order, ranges'],
  ['partial', 'a known subset of rows', 'queries outside its WHERE'],
] as const;

function onesTone(bits: readonly number[]): Record<number, Tone> {
  const out: Record<number, Tone> = {};
  bits.forEach((x, i) => {
    if (x) out[i] = 'info';
  });
  return out;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(6);
  const hash = s === 1 || s === 2;

  const bucketTone = (b: number): Tone | undefined => {
    if (s === 1 && b === HASH[3]) return 'success';
    if (s === 2 && (b === HASH[2] || b === HASH[3])) return 'danger';
    return undefined;
  };

  return (
    <>
      <SceneTitle sub="each gives up something the B-tree does, to be better at one job">Other kinds of index</SceneTitle>

      <CodeBlock x={40} y={130} w={920} lineH={40} lang="sql" code={c.pick(CODE)} show={!final} />

      {/* B-tree recap */}
      <Cells x={140} y={420} values={[1, 1, 2, 3, 3, 3, 4, 4]} keys={['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']} cell={72} gap={10} indices={false} label="B-tree leaf entries: customer_id, sorted" highlight={{ 2: 'accent', 3: 'accent', 4: 'accent', 5: 'accent' }} show={c.during(0, 0)} />
      <Label x={500} y={540} size="sm" tone="accent" show={c.during(0, 0)}>
        BETWEEN 2 AND 3: the matches are neighbours, read them in one sweep
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" show={c.during(0, 0)}>
        Sorted order serves =, ranges and ORDER BY.
      </Label>

      {/* hash */}
      {[1, 2, 3, 4].map((v) => (
        <Box key={`v${v}`} x={230} y={VY(v)} w={160} h={56} label={`value ${v}`} mono labelSize="sm" tone={(s === 1 && v === 3) || (s === 2 && (v === 2 || v === 3)) ? 'accent' : 'ink'} fill="surface" show={hash} />
      ))}
      {[0, 1, 2, 3].map((b) => (
        <Box key={`b${b}`} x={740} y={BY(b)} w={200} h={56} label={`bucket ${b}`} mono labelSize="sm" tone={bucketTone(b) ?? 'info'} fill="soft" glow={s === 1 && b === HASH[3]} show={hash} />
      ))}
      {[1, 2, 3, 4].map((v) => {
        const on = (s === 1 && v === 3) || (s === 2 && (v === 2 || v === 3));
        return <Arrow key={`h${v}`} from={[310, VY(v)]} to={[640, BY(HASH[v]!)]} tone={on ? (s === 2 ? 'danger' : 'success') : 'faint'} trim={[4, 6]} show={hash} />;
      })}
      <Label x={485} y={290} size="xs" tone="faint" show={hash}>
        hash function (illustrative buckets)
      </Label>
      <Label x={500} y={710} size="sm" tone="success" show={c.during(1, 1)}>
        = 3: compute the bucket, jump straight there
      </Label>
      <Label x={500} y={710} size="sm" tone="danger" wrap={900} show={c.during(2, 2)}>
        2 and 3 land in unrelated buckets: no order, so no ranges and no ORDER BY
      </Label>

      {/* bitmap */}
      {NAMES.map((n, i) => (
        <Label key={n} x={cellX(BX, i, 64, 12)} y={290} size="xs" tone="muted" show={c.during(3, 3)}>
          {n}
        </Label>
      ))}
      {BITS.map((b, r) => (
        <Label key={`l-${b.city}`} x={290} y={350 + r * 85} anchor="end" size="sm" mono tone={b.city === 'London' ? 'faint' : 'ink'} show={c.during(3, 3)}>
          {b.city}
        </Label>
      ))}
      {BITS.map((b, r) => (
        <Cells key={`c-${b.city}`} x={BX} y={350 + r * 85} values={[...b.bits]} cell={64} gap={12} indices={false} highlight={b.city === 'London' ? {} : onesTone(b.bits)} show={c.during(3, 3)} />
      ))}
      <Label x={290} y={620} anchor="end" size="sm" mono weight={650} tone="accent" show={c.during(3, 3)}>
        OR
      </Label>
      <Cells x={BX} y={620} values={[1, 0, 1, 1]} cell={64} gap={12} indices={false} highlight={{ 0: 'accent', 2: 'accent', 3: 'accent' }} show={c.during(3, 3)} delay={0.4} />
      <Label x={660} y={620} anchor="start" size="sm" tone="accent" wrap={320} show={c.during(3, 3)} delay={0.4}>
        → Asha, Chen, Dana
      </Label>
      <Label x={660} y={420} anchor="start" size="sm" tone="muted" wrap={320} show={c.during(3, 3)}>
        one bit string per value, one bit per row
      </Label>

      {/* full-text */}
      <Table
        x={40}
        y={320}
        label="reviews"
        columns={['id', 'body']}
        colW={[60, 380]}
        rowH={50}
        rows={[
          [1, 'fast delivery'],
          [2, 'late, asked for a refund'],
          [3, 'refund was quick'],
        ]}
        highlightRows={{ 1: 'accent', 2: 'accent' }}
        show={c.during(4, 4)}
      />
      <Label x={720} y={290} size="sm" tone="muted" show={c.during(4, 4)}>
        inverted index: word → rows (simplified)
      </Label>
      {WORDS.map(([w, rows], i) => (
        <Box key={w} x={720} y={350 + i * 62} w={280} h={50} label={`${w} → ${rows}`} mono labelSize="sm" tone={w === 'refund' ? 'accent' : 'info'} fill="soft" glow={w === 'refund'} show={c.during(4, 4)} delay={i * 0.08} />
      ))}
      <Label x={60} y={600} anchor="start" size="sm" tone="muted" wrap={500} show={c.during(4, 4)}>
        LIKE '%refund%' must read every row; the word index jumps to rows 2 and 3.
      </Label>

      {/* partial */}
      <Table
        x={40}
        y={310}
        label="orders (stored table)"
        columns={['id', 'status', 'ordered_on']}
        colW={[80, 150, 160]}
        rowH={46}
        rows={[
          [101, 'paid', '2026-01-05'],
          [102, 'paid', '2026-01-07'],
          [103, 'refunded', '2026-02-11'],
          [104, 'paid', '2026-02-14'],
          [105, 'paid', '2026-03-01'],
          [106, 'paid', '2026-03-02'],
        ]}
        highlightRows={{ 2: 'accent' }}
        dimRows={[0, 1, 3, 4, 5]}
        show={c.during(5, 5)}
      />
      <Box x={720} y={450} w={260} h={60} label="2026-02-11 → 103" mono labelSize="sm" tone="accent" fill="soft" show={c.during(5, 5)} delay={0.3} />
      <Label x={720} y={390} size="sm" tone="muted" show={c.during(5, 5)}>
        partial index: refunded rows only
      </Label>
      <Arrow from={[440, (310 + 46 * 3 + 23)]} to={[590, 450]} tone="accent" trim={[6, 6]} show={c.during(5, 5)} delay={0.3} />
      <Label x={720} y={560} size="sm" tone="muted" wrap={460} show={c.during(5, 5)}>
        Tiny and cheap to maintain; used only by queries that also say status = 'refunded'.
      </Label>

      {/* summary */}
      <Table
        x={50}
        y={190}
        label="which index for which job"
        columns={['type', 'good for', 'weak at']}
        colW={[150, 370, 380]}
        rowH={70}
        rows={SUMMARY}
        highlightRows={{ 0: 'accent' }}
        show={final}
      />
    </>
  );
}

export default defineChapter({
  title: 'Beyond the B-tree',
  steps: [
    { caption: 'Recap: a **B-tree** keeps its entries **sorted**, so the same index serves `=`, ranges like `BETWEEN`, and `ORDER BY`. That is why it is the default.', duration: 7500 },
    { caption: 'A **hash index** runs the value through a **hash function**, a formula that turns it into a bucket number. For `= 3` it computes the bucket and jumps straight there.', duration: 8000 },
    {
      caption: 'But neighbouring values land in **unrelated buckets**. A hash index cannot answer a range or help a sort: use it only for pure `=` lookups.',
      checkpoint: {
        prompt: 'With only a hash index on customer_id, can `WHERE customer_id BETWEEN 2 AND 3` use it?',
        options: ['Yes', 'No: hashing destroys the order'],
        answer: 1,
        explanation: 'Values 2 and 3 go to unrelated buckets; there is nothing to sweep through in order.',
      },
      duration: 8000,
    },
    { caption: 'A **bitmap index** keeps one **bit string per value**, one bit per row. `Pune OR Austin` is a bitwise OR of two strings. Fast on few-value columns in read-mostly warehouses, poor on busy tables.', duration: 10000 },
    { caption: "A **full-text index** (an inverted index) lists each **word** with the rows that contain it, like the index at the back of a book. `LIKE '%refund%'` would read every row.", duration: 8500 },
    { caption: "A **partial index** has a `WHERE`: only refunded orders are indexed. It is tiny and cheap to keep up to date, and is used by queries whose condition matches its WHERE.", duration: 8500 },
    { caption: 'Interview answer: B-tree is the default because sorted order serves equality, ranges and sorting. Hash is equality only, bitmap suits low-cardinality warehouse columns, full-text maps words to rows, and partial indexes cover a subset.', duration: 10000 },
  ],
  Scene,
});
