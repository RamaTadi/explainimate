'use client';
import { Arrow, Box, Cells, Counter, Label, Matrix, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   entries in use success · empty entries faint · top-level table accent
 *   the lookup in flight warning · cost danger
 */

// pages in use and their frames (illustrative)
const USED: Record<number, number> = { 0: 5, 1: 2, 2: 7, 97: 1, 98: 4, 99: 6 };
const FLAT = Array.from({ length: 10 }, (_, r) => Array.from({ length: 10 }, (_, c) => (USED[r * 10 + c] ?? '·')));
const FLAT_HL = Object.keys(USED).map((p) => ({ r: Math.floor(Number(p) / 10), c: Number(p) % 10, tone: 'success' as Tone }));

const TOP = { x: 170, y: 290, cell: 60, gap: 6 };
const IN0 = { x: 60, y: 470, cell: 42, gap: 4 };
const IN9 = { x: 470, y: 630, cell: 42, gap: 4 };
const inner = (tens: number) => Array.from({ length: 10 }, (_, u) => (USED[tens * 10 + u] ?? '·'));
const usedIdx = (tens: number, tone: Tone): Record<number, Tone> => Object.fromEntries(Object.keys(USED).filter((p) => Math.floor(Number(p) / 10) === tens).map((p) => [Number(p) % 10, tone]));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flat = s <= 1;
  const tree = s >= 3 && s <= 6;
  const walk = s === 5;
  const top = (i: number) => cellX(TOP.x, i, TOP.cell, TOP.gap);

  if (s === 7)
    return (
      <>
        <SceneTitle sub="a tree of small tables instead of one huge array">Multi-level page tables</SceneTitle>
        <Box x={265} y={320} w={440} h={130} label="saves memory" sub="no lower table for unused regions" tone="success" fill="soft" />
        <Box x={735} y={320} w={440} h={130} label="costs lookups" sub="one RAM read per level on a TLB miss" tone="danger" fill="soft" delay={0.3} />
        <Label x={500} y={470} size="sm" tone="muted" wrap={820} delay={0.7}>
          Split the page number; each part indexes one level.
        </Label>
      </>
    );

  return (
    <>
      <SceneTitle sub="a tree of small tables instead of one huge array">Multi-level page tables</SceneTitle>

      {/* the flat table: one entry per page, 00..99 */}
      <Matrix x={60} y={210} cell={44} data={FLAT} highlight={s === 1 ? [] : FLAT_HL} rowHighlight={s === 1 ? Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i + 1, 'danger' as Tone])) : {}} label="flat table: pages 00–99" show={flat} />
      <Label x={740} y={300} size="sm" tone="muted" wrap={380} show={flat}>
        {s === 0 ? 'row = first digit, column = second digit' : 'rows 1–8: entries that say "not used"'}
      </Label>
      <Counter x={flat ? 740 : 650} y={flat ? 440 : 470} value={s >= 4 ? 30 : 100} size="xl" tone={s >= 4 ? 'success' : 'danger'} label="entries stored" show={flat || s >= 4} />

      {/* step 2: split the page number */}
      <Box x={380} y={300} w={200} h={90} label="98" sub="page number" mono tone="warning" fill="soft" show={s === 2} />
      <Box x={300} y={450} w={150} h={80} label="9" sub="top index" mono tone="accent" fill="soft" show={s === 2} delay={0.5} />
      <Box x={470} y={450} w={150} h={80} label="8" sub="lower index" mono tone="info" fill="soft" show={s === 2} delay={0.8} />

      {/* the two-level tree */}
      <Cells x={TOP.x} y={TOP.y} cell={TOP.cell} gap={TOP.gap} values={['→', '·', '·', '·', '·', '·', '·', '·', '·', '→']} highlight={{ 0: 'accent', 9: walk ? 'warning' : 'accent' }} label="top-level table (10 entries)" show={tree} />
      <Label x={top(4.5)} y={TOP.y + 85} size="xs" tone="faint" show={tree} delay={0.4}>
        entries 1–8 empty: no lower table built
      </Label>
      <Arrow from={[top(0), TOP.y + 32]} to={[cellX(IN0.x, 0, IN0.cell, IN0.gap), IN0.y - 24]} tone="accent" show={tree} delay={0.5} />
      <Arrow from={[top(9), TOP.y + 32]} to={[top(9), IN9.y - 24]} tone={walk ? 'warning' : 'accent'} show={tree} delay={0.7} />
      <Cells x={IN0.x} y={IN0.y} cell={IN0.cell} gap={IN0.gap} values={inner(0)} highlight={usedIdx(0, 'success')} label="table 0: pages 00–09" show={tree} delay={0.6} />
      <Cells x={IN9.x} y={IN9.y} cell={IN9.cell} gap={IN9.gap} values={inner(9)} highlight={walk ? { ...usedIdx(9, 'success'), 8: 'warning' } : usedIdx(9, 'success')} label="table 9: pages 90–99" show={tree} delay={0.8} />

      {/* step 5: walk page 98 */}
      {walk && <Travel key="w" path={[[top(9), TOP.y - 70], [top(9), TOP.y]]} label="9" size="xs" tone="warning" absorb duration={0.7} delay={0.2} />}
      {walk && <Travel key="w2" path={[[top(9), TOP.y + 32], [top(9), IN9.y - 24], [cellX(IN9.x, 8, IN9.cell, IN9.gap), IN9.y]]} label="8" size="xs" tone="warning" absorb duration={1.1} delay={1} />}
      <Label x={250} y={630} size="sm" tone="success" show={walk} delay={2.2}>
        page 98 → frame 4
      </Label>

      {/* step 6: cost */}
      <Label x={250} y={600} size="sm" tone="danger" wrap={360} show={s === 6}>
        2 levels = 2 table reads on a TLB miss
      </Label>
      <Label x={250} y={680} size="xs" tone="faint" wrap={360} show={s === 6} delay={0.4}>
        the TLB skips the walk on a hit
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Only build the tables you use',
  steps: [
    { caption: 'A toy address space of 100 pages, 00 to 99 (illustrative). A **flat** page table needs one entry per page, used or not. This process uses only 6: pages 00–02 (code, data) and 97–99 (stack).', duration: 12500 },
    { caption: 'Almost every entry says "not used". Real address spaces have **billions** of pages, so a flat table for each process would be bigger than RAM, and nearly all of it empty.', duration: 11000 },
    { caption: 'The fix: **split the page number**. For page 98, the first digit (9) picks an entry in a small **top-level table**, and the second digit (8) picks an entry in a lower table.', duration: 11000 },
    { caption: 'Now it is a tree. Top-level entries 0 and 9 point to lower tables. Entries 1 to 8 are empty, and their lower tables are simply **never built**: one empty entry stands for 10 unused pages.', duration: 12500 },
    {
      caption: 'Count the entries: 10 in the top table plus 10 in each of the two lower tables is **30**, instead of 100. The emptier the address space, the bigger the saving.',
      duration: 11000,
      checkpoint: {
        prompt: 'The top table has 10 entries and only two lower tables of 10 entries are built. How many entries are stored in total?',
        options: ['100, same as flat', '30', '6, one per used page'],
        answer: 1,
        explanation: '10 (top) + 10 (table 0) + 10 (table 9) = 30. Each lower table is built whole, but only for regions in use.',
      },
    },
    { caption: 'Translating page 98: top-level entry 9 leads to table 9; entry 8 there holds frame 4. Two lookups, one per level.', duration: 10500 },
    { caption: 'That is the cost: each level is one more RAM read when the TLB (the MMU\'s cache of recent translations) misses. Real 64-bit systems use four levels, but the TLB makes the walk rare.', duration: 12000 },
    { caption: 'The interview answer: a flat page table needs an entry for every page, mostly unused. Multi-level tables split the page number and only build lower tables for regions in use, trading memory for extra lookups on a TLB miss.', duration: 11500 },
  ],
  Scene,
});
