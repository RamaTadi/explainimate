'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = a staging row on its way, warning = update of an existing row, success = new row, danger = error.
const QUERY = `INSERT INTO products (id, name, price)
SELECT id, name, price
FROM staging
ON CONFLICT (id) DO UPDATE
SET name = EXCLUDED.name,
    price = EXCLUDED.price;`;

const TY = 385;
const RH = 48;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const SX = 40;
const PX = 690;
const go = (from: number, to: number): Point[] => [
  [SX + 130, rowY(from)],
  [PX + 90, rowY(to)],
];
const MUG = go(0, 1);
const BAG = go(1, 2);
const CAP = go(2, 3);
const CAP2 = go(3, 4);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const twice = s === 7;
  const capIn = c.at(5);
  const sTint: Record<number, Tone> = c.pick<Record<number, Tone>>({ 0: {}, 2: { 0: 'info' }, 4: { 1: 'info' }, 5: { 2: 'info' }, 6: {}, 7: { 2: 'danger', 3: 'danger' }, 8: {} });
  const pTint: Record<number, Tone> = c.pick<Record<number, Tone>>({ 0: {}, 2: { 1: 'warning' }, 4: { 2: 'warning' }, 5: {}, 6: {}, 7: {}, 8: { 1: 'warning', 3: 'success' } });
  const mid = c.pick<string>({ 0: '', 1: 'id is the primary key: no two rows can share it', 2: 'id 2 already exists: conflict', 3: 'UPDATE: price 8 becomes 9', 4: 'id 3 exists: UPDATE with the same values', 5: 'id 4 is new: INSERT', 6: 'Run it again: nothing changes', 7: '', 8: '' });
  const midTone = c.pick<Tone>({ 0: 'ink', 2: 'warning', 5: 'success', 6: 'ink' });

  return (
    <>
      <SceneTitle>Update if it exists, insert if it is new</SceneTitle>
      <CodeBlock x={40} y={92} w={640} lineH={34} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [4], 2: [1, 4], 3: [5, 6], 4: [4, 5, 6], 5: [1, 2], 6: [], 7: [4], 8: [] })} highlightTone={twice ? 'danger' : 'accent'} />

      <Table
        label="staging (new data)"
        columns={['id', 'name', 'price']}
        rows={twice ? [[2, 'Mug', 9], [3, 'Bag', 30], [4, 'Cap', 15], [4, 'Cap', 16]] : [[2, 'Mug', 9], [3, 'Bag', 30], [4, 'Cap', 15]]}
        x={SX}
        y={TY}
        rowH={RH}
        colW={[65, 95, 100]}
        highlightRows={sTint}
      />
      {twice ? (
        <Table label="products (target)" columns={['id', 'name', 'price']} rows={[[1, 'Pen', 2], [2, 'Mug', 8], [3, 'Bag', 30]]} x={PX} y={TY} rowH={RH} colW={[65, 95, 100]} />
      ) : (
        <Table label="products (target)" columns={['id', 'name', 'price']} rows={[[1, 'Pen', 2], [2, 'Mug', ''], [3, 'Bag', 30]]} x={PX} y={TY} rowH={RH} colW={[65, 95, 100]} highlightRows={pTint} />
      )}
      <Label x={PX + 174} y={rowY(1)} anchor="start" size="sm" mono show={s < 3}>
        8
      </Label>
      <Label x={PX + 174} y={rowY(1)} anchor="start" size="sm" mono weight={700} tone="warning" show={c.at(3) && !twice} delay={s === 3 ? 1.4 : 0}>
        9
      </Label>
      {[
        ['4', 14],
        ['Cap', 79],
        ['15', 174],
      ].map(([v, dx]) => (
        <Label key={v} x={PX + Number(dx)} y={rowY(3)} anchor="start" size="sm" mono weight={700} tone="success" show={capIn && !twice} delay={s === 5 ? 1.5 : 0}>
          {String(v)}
        </Label>
      ))}

      <Label key={s} x={495} y={rowY(s === 4 ? 0 : s === 5 ? 1 : 3)} size="sm" weight={650} tone={midTone} wrap={290} show={mid !== ''} delay={s === 2 ? 1.3 : s === 3 ? 1.4 : s === 4 || s === 5 ? 1.4 : 0.3}>
        {mid}
      </Label>

      {s === 2 && <Travel path={MUG} until={0.72} label="2 Mug 9" tone="info" delay={0.2} duration={1.4} />}
      {s === 3 && <Travel path={MUG_REST} label="2 Mug 9" tone="warning" delay={0.2} duration={1} absorb />}
      {s === 4 && <Travel path={BAG} label="3 Bag 30" tone="warning" delay={0.2} duration={1.2} absorb />}
      {s === 5 && <Travel path={CAP} label="4 Cap 15" tone="success" delay={0.2} duration={1.3} absorb />}
      {twice && <Travel path={CAP} until={0.6} label="4 Cap 15" tone="danger" delay={0.3} duration={1.4} />}
      {twice && <Travel path={CAP2} until={0.6} label="4 Cap 16" tone="danger" delay={0.6} duration={1.4} />}
      <Label x={40} y={680} anchor="start" size="sm" weight={650} tone="danger" wrap={900} show={twice} delay={1.6}>
        ERROR: ON CONFLICT DO UPDATE command cannot affect row a second time
      </Label>
      <Label x={40} y={690} anchor="start" size="sm" weight={650} show={s === 0}>
        Goal: make products match the new data, in one statement
      </Label>
      <Label x={495} y={690} weight={700} tone="success" show={s === 8} delay={0.3}>
        1 untouched, 2 updated, 1 inserted
      </Label>
    </>
  );
}
/** The Mug row continues from where step 2 stopped it. */
const MUG_REST: Point[] = [
  [MUG[0]![0] + (MUG[1]![0] - MUG[0]![0]) * 0.72, MUG[0]![1] + (MUG[1]![1] - MUG[0]![1]) * 0.72],
  MUG[1]!,
];

export default defineChapter({
  title: 'Each staging row updates or inserts',
  steps: [
    { caption: 'New data arrives in a helper table called `staging`. We must load it into `products`: **update** products that exist, **insert** those that do not.' },
    { caption: '`ON CONFLICT (id)` needs a rule that makes `id` unique. Here `id` is the primary key, so the database can notice "this row already exists".', duration: 9000 },
    { caption: 'The database tries to insert the Mug row. `id` 2 is already in `products`, so there is a **conflict**.' },
    { caption: 'Instead of failing, it runs the `UPDATE`. `EXCLUDED` means "the row that could not be inserted", so the price becomes 9.', duration: 8500 },
    { caption: 'Bag also exists. It is updated with the same values, so nothing looks different.' },
    {
      caption: 'Cap has `id` 4, which is new. There is no conflict, so it is simply **inserted**.',
      checkpoint: {
        prompt: '`products` had 3 rows and `staging` has 3 rows. How many rows does `products` have after the load?',
        options: ['3', '4', '6'],
        answer: 1,
        explanation: 'Mug and Bag update existing rows. Only Cap is new, so 3 + 1 = 4.',
      },
    },
    { caption: 'If the job runs twice by accident, the second run gives the same table. A load that is safe to repeat is called **idempotent**.', duration: 8000 },
    { caption: 'One trap: if `staging` contains `id` 4 twice, the whole statement fails and changes nothing. Remove duplicates from `staging` first.', duration: 9000 },
    { caption: 'The final table. Say it as: *insert from staging, and on a key conflict update with the EXCLUDED values*. `MERGE` does the same job in standard SQL.', duration: 9000 },
  ],
  Scene,
});
