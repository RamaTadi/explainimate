'use client';
import { Box, Label, Place, SceneTitle, Table, Tree, layoutTree, defineChapter, useLessonClock, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   a comparison (yes/no question)   ink
 *   a final order (leaf)             info
 *   the path one input takes         accent
 *   the bound / conclusion           success
 *   not enough outcomes              danger
 */

// Decision tree of insertion-style comparisons for three items a, b, c.
const leaf = (id: string, order: string): TreeNode => ({ id, keys: [order], tone: 'info' });
const TREE: TreeNode = {
  id: 'r',
  keys: ['a<b?'],
  children: [
    { id: 'L', keys: ['b<c?'], children: [leaf('L1', 'a b c'), { id: 'L2', keys: ['a<c?'], children: [leaf('L2a', 'a c b'), leaf('L2b', 'c a b')] }] },
    { id: 'R', keys: ['a<c?'], children: [leaf('R1', 'b a c'), { id: 'R2', keys: ['b<c?'], children: [leaf('R2a', 'b c a'), leaf('R2b', 'c b a')] }] },
  ],
};
const OPTS = { x: 400, y: 200, levelGap: 105, nodeGap: 14, keyW: 100, nodeR: 30 };
const LAID = layoutTree(TREE, OPTS);
const POS = new Map(LAID.map((l) => [l.node.id, l]));
const ORDERS = ['a b c', 'a c b', 'c a b', 'b a c', 'b c a', 'c b a'];

// The path for input a = 2, b = 9, c = 4: computed by walking the tree.
const VALS: Record<string, number> = { a: 2, b: 9, c: 4 };
const PATH: string[] = [];
{
  let n: TreeNode | undefined = TREE;
  while (n) {
    PATH.push(n.id);
    const k: string = String(n.keys?.[0] ?? '');
    if (!n.children) break;
    const yes: boolean = VALS[k[0]!]! < VALS[k[2]!]!;
    n = n.children[yes ? 0 : 1];
  }
}
const PATH_EDGES = PATH.slice(1).map((id, k) => [PATH[k]!, id] as const);
const DEPTH = Math.max(...LAID.map((l) => Math.round((l.y - OPTS.y) / OPTS.levelGap)));

// log2(n!) as a sum of logs (no overflow), for the table.
const log2Fact = (n: number) => Array.from({ length: n }, (_, k) => Math.log2(k + 1)).reduce((a, b) => a + b, 0);
function factLabel(n: number) {
  if (n <= 12) return Array.from({ length: n }, (_, k) => k + 1).reduce((a, b) => a * b, 1).toLocaleString('en-US');
  const l10 = log2Fact(n) * Math.log10(2);
  const e = Math.floor(l10);
  const sup = String(e).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
  return `about ${Math.pow(10, l10 - e).toFixed(1)} × 10${sup}`;
}
const ROWS = [3, 10, 100].map((n) => [String(n), factLabel(n), `at least ${Math.ceil(log2Fact(n))}`, (n * Math.log2(n)).toFixed(0)]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const treeOn = s >= 3 && s <= 5;
  const tracing = s === 4;
  return (
    <>
      <SceneTitle sub="every comparison sort is a tree of yes/no questions">Why sorting needs n log n</SceneTitle>

      <Place show={s === 0}>
        <Box x={500} y={330} w={260} h={90} label="is a < b ?" mono tone="accent" fill="soft" glow />
        <Label x={500} y={430} size="sm" tone="muted">yes or no: the only thing a comparison sort ever learns</Label>
        <Label x={500} y={520} size="sm" tone="ink">bubble · insertion · merge · quick</Label>
      </Place>

      {/* step 1-2: the six possible orders, then the first question splits them */}
      <Place show={s >= 1 && s <= 2}>
        <Label x={500} y={190} size="sm" tone="ink">three items a, b, c: 3 × 2 × 1 = 6 possible orders (n!)</Label>
        {ORDERS.map((o, k) => {
          const yes = k < 3;
          const x = s === 2 ? (yes ? 150 + k * 110 : 520 + (k - 3) * 110 + 30) : 225 + k * 110;
          return <Box key={o} x={x} y={s === 2 ? 420 : 320} w={96} h={56} label={o} mono labelSize="sm" tone="info" fill="soft" />;
        })}
        <Place show={s === 2}>
          <Box x={500} y={290} w={130} h={56} label="a<b?" mono labelSize="sm" tone="ink" />
          <Label x={260} y={360} size="sm" tone="muted">yes</Label>
          <Label x={740} y={360} size="sm" tone="muted">no</Label>
          <Label x={500} y={520} size="sm" tone="ink" wrap={820}>one answer can only cut the possibilities into two groups</Label>
        </Place>
      </Place>

      {/* the full decision tree */}
      <Place show={treeOn}>
        <Tree root={TREE} x={OPTS.x} y={OPTS.y} levelGap={OPTS.levelGap} nodeGap={OPTS.nodeGap} keyW={OPTS.keyW} highlight={tracing ? PATH : []} highlightEdges={tracing ? PATH_EDGES : []} />
        {LAID.filter((l) => l.parent).map((l) => {
          const p = POS.get(l.parent!)!;
          const yes = p.node.children?.[0]?.id === l.node.id;
          return (
            <Label key={`yn-${l.node.id}`} x={(p.x + l.x) / 2 + (yes ? -30 : 30)} y={(p.y + l.y) / 2 - 6} size="xs" tone="faint">
              {yes ? 'yes' : 'no'}
            </Label>
          );
        })}
        <Place show={tracing}>
          <Label x={840} y={200} size="sm" mono tone="accent">a=2, b=9, c=4</Label>
          <Label x={840} y={250} size="sm" tone="accent" wrap={260}>{`${PATH.length - 1} comparisons to reach "a c b"`}</Label>
        </Place>
        <Place show={s === 5}>
          {[0, 1, 2, 3].map((d) => (
            <Label key={d} x={770} y={OPTS.y + d * OPTS.levelGap} size="sm" tone={d === 2 ? 'danger' : d === 3 ? 'success' : 'muted'} anchor="start" weight={d >= 2 ? 620 : 500}>
              {`≤ ${2 ** d} ${d === 0 ? 'leaf' : 'leaves'}`}
            </Label>
          ))}
          <Label x={770} y={140} size="xs" tone="faint" anchor="start">most leaves at this depth</Label>
          <Label x={500} y={640} size="sm" tone="ink" weight={620} wrap={900}>6 orders need 6 leaves: 2^d ≥ 6, so d ≥ 3</Label>
        </Place>
      </Place>

      {/* general n */}
      <Place show={s === 6}>
        <Table x={40} y={190} colW={[90, 380, 270, 180]} rowH={56} columns={['n', 'orders n!', 'comparisons needed', 'n log₂ n']} rows={ROWS} highlightCols={{ 2: 'success' }} />
        <Label x={500} y={480} size="sm" tone="ink" weight={620}>2^d ≥ n!  ⟹  d ≥ log₂(n!)</Label>
        <Label x={500} y={530} size="sm" tone="muted" wrap={880}>half the factors of n! are at least n/2, so log₂(n!) ≥ (n/2)·log₂(n/2)</Label>
        <Label x={500} y={600} size="md" mono tone="success" weight={650}>log₂(n!) grows like n log n</Label>
      </Place>

      <Place show={s >= 7}>
        <Label x={500} y={230} size="md" tone="success" weight={650}>every comparison sort: Ω(n log n) worst case</Label>
        <Label x={500} y={300} size="sm" tone="muted">Ω means "at least this much"</Label>
        <Box x={290} y={430} w={380} h={120} label="merge sort" sub="O(n log n): already optimal" tone="success" fill="soft" />
        <Box x={710} y={430} w={380} h={120} label="counting / radix sort" sub="no comparisons: bound does not apply" tone="info" fill="soft" />
        <Label x={500} y={600} size="sm" tone="ink" wrap={880} show={s === 8}>n! orders · ≤ 2^d leaves · d ≥ log₂(n!) ≈ n log n</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'The decision tree argument',
  steps: [
    { caption: 'Could someone invent a sort faster than **O(n log n)**? If the sort only **compares** items, the answer is no. Bubble, insertion, merge and quick sort all learn about the input only by asking "is a < b?".', duration: 11000 },
    { caption: 'Take three items a, b, c. They could be in any of **6 orders**: 3 × 2 × 1, written **n!** ("n factorial"). The sort must work out which order it was given, so it can undo it.', duration: 10500 },
    { caption: 'Each comparison is a yes/no question. The first one, `a<b?`, splits the 6 possible orders into two groups of 3. One answer can never separate more than two groups.', duration: 10000 },
    { caption: 'Keep asking until every group has one order left: that is a **decision tree**. Each box is a comparison, each branch an answer, and each **leaf** a final order. Any comparison sort on 3 items can be drawn like this.', duration: 12000 },
    { caption: 'Running the sort on one input follows **one path** from the top to a leaf. For a = 2, b = 9, c = 4: yes, no, yes, and the answer is "a c b". The number of comparisons is the **length of the path**.', duration: 11500 },
    {
      caption: 'Each level at most **doubles** the leaves: 1, 2, 4, 8. With 2 comparisons a sort tells apart at most 4 outcomes, fewer than 6 orders. So some input of 3 items always needs **at least 3 comparisons**, whatever the algorithm.',
      duration: 13000,
      checkpoint: {
        prompt: 'Using at most 2 yes/no comparisons, how many different outcomes can a sort tell apart?',
        options: ['2', '4', '6'],
        answer: 1,
        explanation: 'Each comparison can at most double the number of outcomes: 2 × 2 = 4. That is fewer than the 6 orders of three items, so 2 comparisons cannot always be enough.',
      },
    },
    { caption: 'Now n items: the tree needs n! leaves, so its depth d must satisfy 2^d ≥ n!, which gives **d ≥ log₂(n!)**. Half the factors of n! are at least n/2, so log₂(n!) grows like **n log n**: about 22 comparisons for 10 items, 525 for 100.', duration: 13500 },
    { caption: 'So every comparison sort needs **Ω(n log n)** comparisons in the worst case (Ω means "at least"). Merge sort already achieves O(n log n), so it is optimal. Counting and radix sort beat it only by not comparing at all.', duration: 12000 },
    { caption: 'Interview answer: a comparison sort is a decision tree of yes/no comparisons with one leaf per possible order. There are n! orders and a tree of depth d has at most 2^d leaves, so the worst case needs at least log₂(n!) ≈ n log n comparisons.', duration: 12000 },
  ],
  Scene,
});
