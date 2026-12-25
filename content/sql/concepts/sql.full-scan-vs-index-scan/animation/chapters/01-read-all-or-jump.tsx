'use client';
import { Arrow, Cells, CodeBlock, Label, LineChart, SceneTitle, Tree, cellX, defineChapter, layoutTree, useLessonClock, type Tone, type TreeNode } from '@/lesson';

const PX = 600;
const CELL = 56;
const GAP = 8;
const ROW1 = 200;
const ROW2 = 280;
const PAGES1 = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
const PAGES2 = ['p7', 'p8', 'p9', 'p10', 'p11', 'p12'];
const BOTTOM = 722;

const INDEX: TreeNode = {
  id: 'root',
  keys: ['2023', '2025'],
  children: [
    { id: 'l1', keys: ['2021', '2022'] },
    { id: 'l2', keys: ['2023', '2024'] },
    { id: 'l3', keys: ['2025', '2026'] },
  ],
};
const TREE = { x: 290, y: 400, levelGap: 120, nodeGap: 30, keyW: 56, nodeR: 32 };
const laid = layoutTree(INDEX, TREE);
const leaf = (id: string) => laid.find((l) => l.node.id === id)!;

const pageCenter = (i: number): [number, number] => (i < 6 ? [cellX(PX, i, CELL, GAP), ROW1] : [cellX(PX, i - 6, CELL, GAP), ROW2]);

const Q_ONE = "SELECT *\nFROM orders\nWHERE ordered_on = '2026-01-07';";
const Q_MANY = "SELECT *\nFROM orders\nWHERE ordered_on >= '2020-01-01';";

/** pages holding the few rows of 2026-01-07 */
const FEW = [3, 9];

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  const tint = (offset: number): Record<number, Tone> => {
    const out: Record<number, Tone> = {};
    for (let i = 0; i < 6; i++) {
      const p = i + offset;
      if (s === 1) out[i] = 'accent';
      if (s === 2 && FEW.includes(p)) out[i] = 'success';
      if (s === 3) out[i] = 'warning';
    }
    return out;
  };
  const dimFew = (offset: number) => (s === 2 ? [0, 1, 2, 3, 4, 5].filter((i) => !FEW.includes(i + offset)) : []);

  const l3 = leaf('l3');
  const treeHi = s === 2 ? ['root', 'l3'] : s === 3 ? ['root', 'l1', 'l2', 'l3'] : [];

  return (
    <>
      <SceneTitle sub="the planner picks one per query">Full scan vs index scan</SceneTitle>

      <CodeBlock x={40} y={130} w={520} lineH={36} lang="sql" code={s >= 3 ? Q_MANY : Q_ONE} highlight={s === 0 ? [] : [3]} highlightTone={s === 3 ? 'warning' : 'accent'} />

      <Label x={PX} y={ROW1 - 52} anchor="start" size="sm" tone="muted">
        orders (stored table): 12 pages
      </Label>
      <Cells values={PAGES1} x={PX} y={ROW1} cell={CELL} gap={GAP} indices={false} highlight={tint(0)} dim={dimFew(0)} />
      <Cells values={PAGES2} x={PX} y={ROW2} cell={CELL} gap={GAP} indices={false} highlight={tint(6)} dim={dimFew(6)} />

      {/* full scan: a reader sweeps every page in order */}
      <Arrow from={[PX - 10, ROW1 - 44]} to={[PX + 6 * (CELL + GAP), ROW1 - 44]} tone="accent" show={s === 1} draw label="read in order" labelSize="xs" />
      <Arrow from={[PX - 10, ROW2 + 44]} to={[PX + 6 * (CELL + GAP), ROW2 + 44]} tone="accent" show={s === 1} draw delay={0.5} />

      <Label x={50} y={TREE.y - 60} anchor="start" size="sm" tone="muted" show={s >= 2 && s <= 3}>
        index on ordered_on (B-tree)
      </Label>
      <Tree root={INDEX} x={TREE.x} y={TREE.y} levelGap={TREE.levelGap} nodeGap={TREE.nodeGap} keyW={TREE.keyW} highlight={treeHi} highlightEdges={s === 2 ? [['root', 'l3']] : []} tone={s === 3 ? 'muted' : 'ink'} show={s >= 2 && s <= 3} />

      {FEW.map((p, k) => (
        <Arrow key={p} from={[l3.x + 20, l3.y - 27]} to={pageCenter(p)} bend={0.15} tone="success" trim={[4, 34]} show={s === 2} draw delay={0.6 + k * 0.3} />
      ))}
      {Array.from({ length: 12 }, (_, p) => (
        <Arrow key={`m${p}`} from={[leaf(p < 4 ? 'l1' : p < 8 ? 'l2' : 'l3').x, TREE.y + TREE.levelGap - 27]} to={pageCenter(p)} bend={0.1 * ((p % 3) - 1)} tone="warning" dashed trim={[4, 34]} show={s === 3} draw delay={0.3 + p * 0.08} />
      ))}

      <Label x={PX} y={600} anchor="start" size="sm" mono weight={650} tone="accent" show={s === 1}>
        pages read: 12 of 12
      </Label>
      <Label x={PX} y={600} anchor="start" size="sm" mono weight={650} tone="success" show={s === 2} wrap={380}>
        pages read: 2 index + 2 table
      </Label>
      <Label x={PX} y={600} anchor="start" size="sm" mono weight={650} tone="warning" show={s === 3} wrap={380}>
        index: a jump per row, every page, again and again
      </Label>

      <LineChart
        x={PX}
        y={400}
        w={340}
        h={210}
        xDomain={[0, 100]}
        yDomain={[0, 100]}
        xLabel="% of rows that match"
        yLabel="cost"
        show={s >= 4}
        series={[
          { id: 'full', points: [[0, 50], [100, 50]], tone: 'accent', label: 'full scan' },
          { id: 'index', points: [[0, 4], [45, 100]], tone: 'success', label: 'index' },
        ]}
      />
      <Label x={PX + 40} y={655} anchor="start" size="xs" tone="success" show={s >= 4}>
        few match: index
      </Label>
      <Label x={PX + 340} y={655} anchor="end" size="xs" tone="accent" show={s >= 4}>
        many match: full scan
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        a table lives on disk as pages, each holding many rows
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 1}>
        full table scan (PostgreSQL: Seq Scan): cost = size of the table
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={900} show={s === 2}>
        index scan: walk the tree, then jump only to matching rows
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 3}>
        nearly every row matches: reading every page once is cheaper
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 5}>
        a full scan is fine when most rows match; suspicious when few do
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Read every page, or jump to a few',
  steps: [
    { caption: '`orders` has grown to a million rows, stored on disk in fixed-size blocks called **pages**. We want one day\'s orders, and there is an index on `ordered_on`. How does the database find them?', duration: 8500 },
    { caption: 'Option 1, the **full table scan**: read every page from first to last and test each row against the `WHERE`. Simple and steady, but the cost is the size of the whole table, however few rows match.', duration: 8500 },
    { caption: 'Option 2, the **index scan**: walk the B-tree from root to leaf to that date, then follow each entry\'s pointer straight to the page holding the row. Two table pages instead of twelve.', duration: 9000 },
    {
      caption: 'Now ask for every order since 2020: nearly **every row** matches. The index would jump to a page per row, in no useful order, revisiting pages again and again. Reading all pages once is cheaper, so the planner picks the **full scan**.',
      checkpoint: {
        prompt: 'The index exists, but almost every row matches the WHERE. Which plan is cheaper?',
        options: ['Index scan: indexes are always faster', 'Full table scan: one pass over every page', 'Neither: the query fails'],
        answer: 1,
        explanation: 'With almost every row matching, the index would cause one jump per row across all pages. Reading every page once, in order, costs less.',
      },
      duration: 10500,
    },
    { caption: 'The **planner** (the part of the database that chooses how to run a query) estimates what fraction of rows will match, the **selectivity**. Few rows: index scan. Many rows, or a tiny table: full scan. The lines cross somewhere in between.', duration: 10000 },
    { caption: 'Interview judgment: a full scan is not automatically a bug. Ask **how many rows it returns**. Keeping 2% of a big table through a full scan means a missing or unusable index; returning 90% of it is the right plan.', duration: 9500 },
  ],
  Scene,
});
