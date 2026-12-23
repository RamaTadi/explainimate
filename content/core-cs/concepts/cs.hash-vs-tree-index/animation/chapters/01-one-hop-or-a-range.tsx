'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Table, Travel, Tree, cellX, defineChapter, layoutTree, useLessonClock, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   hash index info · tree index accent
 *   the lookup in flight warning · found success · wasted scanning danger
 * Bucket numbers come from an illustrative hash function.
 */

const BUCKETS = [44, 41, null, 42, null, 40, 45, 43];
const BX = 190;
const BY = 430;
const CELL = 72;

const ROOT: TreeNode = {
  id: 'root',
  keys: [41, 44],
  children: [
    { id: 'l1', keys: [38, 40] },
    { id: 'l2', keys: [41, 42, 43] },
    { id: 'l3', keys: [44, 45, 47] },
  ],
};
const TREE = { x: 500, y: 300, levelGap: 170, nodeGap: 60, keyW: 60, nodeR: 30 };
const LAID = layoutTree(ROOT, TREE);
const pos = (id: string) => LAID.find((l) => l.node.id === id)!;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hash = s <= 3;
  const tree = s >= 4 && s <= 5;

  const hl: Record<number, Tone> =
    s === 1 ? { 3: 'success' } : s === 2 ? { 0: 'warning', 1: 'warning', 3: 'warning', 5: 'warning', 6: 'warning', 7: 'warning' } : s === 3 ? { 0: 'danger', 1: 'danger', 2: 'danger', 3: 'danger', 4: 'danger', 5: 'danger', 6: 'danger', 7: 'danger' } : {};

  const l1 = pos('l1');
  const l2 = pos('l2');
  const l3 = pos('l3');
  const r = pos('root');

  return (
    <>
      <SceneTitle sub="same keys, two kinds of index">Hash index vs tree index</SceneTitle>

      {/* the two questions */}
      <Label x={60} y={170} size="sm" mono anchor="start" tone={s === 1 || s === 4 ? 'ink' : 'faint'} show={s <= 5}>
        Q1: WHERE id = 42
      </Label>
      <Label x={540} y={170} size="sm" mono anchor="start" tone={s === 3 || s === 5 ? 'ink' : 'faint'} show={s <= 5}>
        Q2: WHERE id BETWEEN 40 AND 45
      </Label>

      {/* hash index */}
      <Cells values={BUCKETS} x={BX} y={BY} cell={CELL} highlight={hl} label="hash index: 8 buckets" show={hash} />
      <Box x={cellX(BX, 3, CELL)} y={260} w={220} h={60} label="hash(42) = 3" mono labelSize="sm" tone="info" fill="soft" show={s === 1} />
      {s === 1 && <Travel key="h1" path={[[cellX(BX, 3, CELL), 290], [cellX(BX, 3, CELL), BY - 40]]} label="42" size="xs" tone="warning" absorb duration={1} delay={0.5} />}
      <Label x={500} y={560} size="md" tone="success" show={s === 1} delay={1.6}>
        one hop, however big the table
      </Label>
      <Label x={500} y={560} size="sm" tone="warning" wrap={760} show={s === 2} delay={0.8}>
        40, 41, 42, 43, 44, 45 land in unrelated buckets: the hash scatters them on purpose
      </Label>
      {s === 3 && <Travel key="h3" path={[[cellX(BX, 0, CELL), 330], [cellX(BX, 7, CELL), 330]]} label="check every bucket" size="xs" tone="danger" duration={3} delay={0.4} />}
      <Label x={500} y={560} size="md" tone="danger" show={s === 3} delay={2}>
        a range must scan everything
      </Label>
      <Label x={500} y={630} size="sm" tone="muted" show={s === 3} delay={2.6}>
        same for ORDER BY id and LIKE &apos;ab%&apos;
      </Label>

      {/* tree index */}
      <Tree root={ROOT} {...TREE} highlight={s === 4 ? ['root', 'l2'] : s === 5 ? ['root', 'l1', 'l2', 'l3'] : []} highlightEdges={s === 4 ? [['root', 'l2']] : s === 5 ? [['root', 'l1']] : []} tone="ink" show={tree} />
      <Arrow from={[l1.x + l1.w / 2 + 2, l1.y]} to={[l2.x - l2.w / 2 - 2, l2.y]} tone={s === 5 ? 'accent' : 'muted'} width={s === 5 ? 'bold' : 'base'} draw={false} show={tree} />
      <Arrow from={[l2.x + l2.w / 2 + 2, l2.y]} to={[l3.x - l3.w / 2 - 2, l3.y]} tone={s === 5 ? 'accent' : 'muted'} width={s === 5 ? 'bold' : 'base'} draw={false} show={tree} />
      <Label x={500} y={235} size="sm" tone="accent" show={tree}>
        tree index (B+ tree): keys kept sorted
      </Label>
      {s === 4 && <Travel key="t4" path={[[r.x, 255], [r.x, r.y], [l2.x, l2.y]]} label="42" size="xs" tone="warning" absorb duration={1.6} delay={0.4} />}
      <Label x={500} y={600} size="md" tone="success" show={s === 4} delay={2}>
        a few hops: root to leaf
      </Label>
      {s === 5 && <Travel key="t5" path={[[r.x, 255], [r.x, r.y], [l1.x, l1.y], [l2.x, l2.y], [l3.x, l3.y]]} label="40…45" size="xs" tone="warning" duration={3.2} delay={0.4} />}
      <Label x={500} y={600} size="md" tone="success" show={s === 5} delay={3}>
        find 40, then walk the leaves; stop at 47
      </Label>

      {/* step 6: compare */}
      <Table
        x={60}
        y={180}
        columns={['query', 'hash index', 'tree index']}
        colW={[280, 290, 310]}
        rowH={58}
        rows={[
          ['id = 42', 'one hop', 'a few hops'],
          ['BETWEEN 40 AND 45', 'scan everything', 'walk the leaves'],
          ['ORDER BY id', 'no help', 'already sorted'],
          ["LIKE 'ab%'", 'no help', 'a range of keys'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 6}
        stagger={0.3}
      />
      <Label x={500} y={540} size="sm" tone="info" wrap={820} show={s === 6} delay={1.6}>
        hash fits pure exact-match work: key-value stores, caches, the hash tables built for joins
      </Label>
      <Label x={500} y={630} size="sm" tone="accent" wrap={820} show={s === 6} delay={2.2}>
        the tree handles both kinds of question, so it is the default index
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Hash: one hop for an exact match, but neighbours are scattered, so ranges and sorting scan everything. Tree: a few hops, and sorted leaves serve ranges too.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One hop, or a range',
  steps: [
    { caption: 'Two questions for an index: an **exact match**, `id = 42`, and a **range**, ids 40 to 45. First, a **hash index**: entries spread across numbered **buckets**.', duration: 10000 },
    { caption: 'A **hash function** turns the key into a bucket number: `hash(42) = 3` (illustrative). Go straight to bucket 3: **one hop**, no matter how large the table is.', duration: 10500 },
    { caption: 'Look where the neighbours went. A good hash function **scatters** keys so buckets fill evenly, so 40 to 45 land in unrelated buckets. The index keeps **no order**.', duration: 11000 },
    {
      caption: 'So for the range, nothing says which buckets to read: the database must **check every bucket**, no better than scanning the table. Sorting and prefix searches fail the same way.',
      duration: 11500,
      checkpoint: {
        prompt: 'Keys 40 to 45 are spread over unrelated buckets. How does the hash index answer WHERE id BETWEEN 40 AND 45?',
        options: ['Hash 40 and read the next buckets', 'It has to look in every bucket', 'Hash 40 and 45 and read between them'],
        answer: 1,
        explanation: 'Bucket numbers say nothing about key order, so every bucket could hold a key in the range.',
      },
    },
    { caption: 'A **tree index** (B+ tree) keeps keys **sorted**. For `id = 42` it goes root to leaf: a few hops rather than one, growing only slowly as the table grows.', duration: 10500 },
    { caption: 'For the range, it finds 40, then **walks the linked leaves**: 41, 42, 43, 44, 45, and stops at 47. Sorted order makes ranges, ORDER BY and prefixes cheap.', duration: 11000 },
    { caption: 'Side by side. Hash wins only for pure exact matches, which is why it shows up in key-value stores, caches and join processing. The tree handles both, so it is the **default** index.', duration: 11500 },
    { caption: 'The interview answer: a hash index jumps straight to a key\'s bucket, but hashing destroys order, so ranges, sorting and prefixes scan everything. A B+ tree takes a few hops for equality and also serves ranges by walking sorted leaves.', duration: 12000 },
  ],
  Scene,
});
