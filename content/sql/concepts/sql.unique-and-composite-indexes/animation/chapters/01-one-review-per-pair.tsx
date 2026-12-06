'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Row = readonly [number, number | null, number];
const BASE: Row[] = [
  [1, 10, 5],
  [1, 11, 4],
  [2, 10, 3],
];
const R_112: Row = [1, 12, 5];
const R_211: Row = [2, 11, 3];
const R_N1: Row = [3, null, 4];
const R_N2: Row = [3, null, 1];

const key = (r: Row) => `(${r[0]}, ${r[1] === null ? 'NULL' : r[1]})`;
const cmp = (a: Row, b: Row) => a[0] - b[0] || (a[1] ?? 1e9) - (b[1] ?? 1e9);

const CODE: Record<number, string> = {
  0: '-- rule: one review per customer per product',
  1: 'CREATE UNIQUE INDEX\n  ON reviews (customer_id, product_id);',
  2: 'INSERT INTO reviews VALUES (1, 12, 5);',
  3: 'INSERT INTO reviews VALUES (2, 11, 3);',
  4: 'INSERT INTO reviews VALUES (1, 10, 2);',
  6: 'INSERT INTO reviews VALUES (3, NULL, 4),\n                           (3, NULL, 1);',
  7: '',
};

const IX = 800;
const IY0 = 340;
const IH = 52;
const iy = (i: number) => IY0 + i * IH;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);

  const stored: Row[] = [...BASE];
  if (s >= 2) stored.push(R_112);
  if (s >= 3) stored.push(R_211);
  if (s >= 6) stored.push(R_N1, R_N2);
  const index = [...stored].sort(cmp);
  const entryKeys = index.map((r, i) => (r[1] === null ? `n${i}` : key(r)));

  const probe: Row | null = c.pick<Row | null>({ 0: null, 2: R_112, 3: R_211, 4: [1, 10, 2], 6: null });
  const probeKey = probe ? key(probe) : '';
  const hit = s === 4 || s === 5;
  const target = probe ? index.findIndex((r) => key(r) === probeKey) : -1;

  const entryTone = (r: Row): Tone | undefined => {
    if (hit && key(r) === '(1, 10)') return 'danger';
    if ((s === 2 || s === 3) && probe && key(r) === probeKey) return 'success';
    if (s === 6 && r[1] === null) return 'success';
    return undefined;
  };
  const rowTones: Record<number, Tone> = {};
  if (s === 2) rowTones[3] = 'success';
  if (s === 3) rowTones[4] = 'success';
  if (s === 6) Object.assign(rowTones, { 5: 'success', 6: 'success' });
  if (hit) rowTones[0] = 'danger';

  return (
    <>
      <SceneTitle sub="the rule is UNIQUE; the tool that checks it is an index">Unique indexes</SceneTitle>

      <CodeBlock x={40} y={130} w={660} lineH={40} lang="sql" code={c.pick(CODE)} highlight={hit ? [1] : []} highlightTone="danger" show={!final} />

      <Table
        x={40}
        y={310}
        label="reviews (stored table)"
        columns={['customer_id', 'product_id', 'stars']}
        colW={[150, 140, 90]}
        rowH={42}
        rows={stored}
        rowKeys={stored.map((r, i) => `${key(r)}-${i}`)}
        highlightRows={rowTones}
        highlightCols={c.during(1, 1) ? { 0: 'accent', 1: 'accent' } : {}}
        show={!final}
      />

      {/* the unique index */}
      <Label x={IX} y={270} size="sm" tone="muted" wrap={300} show={c.at(1) && !final}>
        unique index: sorted (customer_id, product_id)
      </Label>
      {index.map((r, i) => (
        <Box
          key={entryKeys[i]}
          x={IX}
          y={iy(i)}
          w={180}
          h={42}
          label={key(r)}
          mono
          labelSize="sm"
          tone={entryTone(r) ?? 'ink'}
          fill={entryTone(r) ? 'soft' : 'surface'}
          glow={hit && key(r) === '(1, 10)' && s === 4}
          show={c.at(1) && !final}
        />
      ))}

      {/* the lookup */}
      <Box
        x={540}
        y={target >= 0 ? iy(target) : iy(0)}
        w={170}
        h={42}
        label={probeKey}
        mono
        labelSize="sm"
        tone={hit ? 'danger' : 'accent'}
        fill="soft"
        dashed
        show={probe !== null && !final}
      />
      <Arrow from={[625, target >= 0 ? iy(target) : iy(0)]} to={[710, target >= 0 ? iy(target) : iy(0)]} tone={hit ? 'danger' : 'accent'} show={probe !== null && !final} trim={[2, 2]} />
      <Label x={540} y={(target >= 0 ? iy(target) : iy(0)) - 44} size="xs" tone={hit ? 'danger' : 'accent'} show={probe !== null && !final}>
        {hit ? 'found: already there' : 'not found: insert here'}
      </Label>

      <Label x={40} y={650} anchor="start" size="sm" tone="success" wrap={920} show={c.during(3, 3)}>
        Customer 2 and product 11 each appear already, but the pair (2, 11) is new: accepted.
      </Label>

      {/* the error */}
      <Label x={40} y={650} anchor="start" size="xs" mono weight={600} tone="danger" show={c.during(4, 4)}>
        ERROR:  duplicate key value violates unique constraint
      </Label>
      <Label x={40} y={690} anchor="start" size="xs" mono tone="danger" show={c.during(4, 4)}>
        DETAIL:  Key (customer_id, product_id)=(1, 10) already exists.
      </Label>
      <Label x={40} y={660} anchor="start" size="sm" tone="muted" wrap={620} show={c.during(5, 5)}>
        A few steps down the sorted tree, not a read of every row.
      </Label>

      <Label x={40} y={715} anchor="start" size="sm" tone="success" wrap={920} show={c.during(6, 6)}>
        NULL is unknown, never equal to another NULL, so (3, NULL) twice is allowed.
      </Label>

      {/* summary */}
      <Box x={500} y={320} w={820} h={250} tone="accent" fill="soft" show={final}>
        <Label y={-70} size="md" weight={650}>
          UNIQUE is checked with a unique index
        </Label>
        <Label y={15} size="sm" wrap={740}>
          Each insert looks its key up in the sorted index; found means rejected. On several columns only the combination must be unique.
        </Label>
      </Box>
      <Label x={500} y={540} size="sm" tone="muted" show={final} delay={0.3}>
        NULLs never count as duplicates; add NOT NULL if pairs must be complete.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One review per customer per product',
  steps: [
    { caption: 'A shop stores product reviews. The rule: **one review per customer per product**. How does the database stop a second one?' },
    { caption: 'A **unique index** on the pair `(customer_id, product_id)`: a B-tree index whose entries are sorted pairs, and which refuses a second entry with the same key. A `UNIQUE (customer_id, product_id)` constraint builds exactly this index.', duration: 9000 },
    { caption: 'On every insert the database first **searches the index** for the new pair. (1, 12) is not there, so the row is stored and the pair slides into its sorted place.', duration: 8000 },
    { caption: 'Only the **combination** must be unique. Customer 2 and product 11 each appear already, but the pair (2, 11) is new, so it is accepted.', duration: 8000 },
    {
      caption: 'Now (1, 10, 2). The search lands on **(1, 10), already in the index**, so the insert fails and nothing is stored.',
      checkpoint: {
        prompt: 'The index holds (1, 10), (1, 11), (1, 12), (2, 10), (2, 11). Is `INSERT ... VALUES (1, 10, 2)` accepted?',
        options: ['Yes: stars is different', 'No: the pair (1, 10) is already there', 'Yes: customer 1 may have several reviews'],
        answer: 1,
        explanation: 'Uniqueness is on (customer_id, product_id). The stars value is not part of the key.',
      },
      duration: 8500,
    },
    { caption: 'Why an index? The check runs on **every** insert and update. Walking down a sorted tree takes a few steps even with millions of rows; without it, each insert would read the whole table.', duration: 8500 },
    { caption: '**NULL** is never a duplicate: it means unknown, and one unknown is not equal to another. So (3, NULL) can be stored twice. Add `NOT NULL` if every pair must be complete.', duration: 8500 },
    { caption: 'Interview answer: UNIQUE is enforced by a unique index; each insert looks its key up and is rejected if found. A multi-column unique key makes the **combination** unique, so each column alone may repeat.', duration: 8500 },
  ],
  Scene,
});
