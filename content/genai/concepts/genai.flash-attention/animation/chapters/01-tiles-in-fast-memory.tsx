'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, Matrix, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   fast on-chip memory (SRAM) success · slow main memory (HBM) info
 *   attention scores accent · data travelling to/from main memory warning
 *   the cost of slow trips danger
 * Traffic bars are illustrative (relative size only).
 */

const N = 8;
const CELL = 44;
const GX = 60;
const GY = 200;
const TILE = 2 * CELL;
const empty = Array.from({ length: N }, () => Array.from({ length: N }, () => ''));
const allCells = Array.from({ length: N * N }, (_, k) => ({ r: Math.floor(k / N), c: k % N, tone: 'accent' as const }));
const tileCells = (tr: number, tc: number) =>
  [0, 1].flatMap((a) => [0, 1].map((b) => ({ r: tr * 2 + a, c: tc * 2 + b, tone: 'accent' as const })));
const tileX = (tc: number) => GX + tc * TILE + TILE / 2;
const tileY = (tr: number) => GY + tr * TILE + TILE / 2;

const MX = 760;
const FAST_Y = 230;
const SLOW_Y = 560;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const standard = s === 1;
  const tiled = s >= 2 && s <= 4;
  const hl = standard ? allCells : s === 2 || s === 3 ? tileCells(0, 0) : [];

  return (
    <>
      <SceneTitle sub="exact attention, computed in tiles that stay in fast memory">FlashAttention</SceneTitle>

      {/* memory hierarchy, right */}
      <Place show={s <= 5}>
        <Box x={MX} y={FAST_Y} w={330} h={110} label="fast on-chip memory" sub="SRAM: tiny, very fast" labelSize="sm" tone="success" fill="soft" glow={s === 0} />
        <Box x={MX} y={SLOW_Y} w={380} h={150} label="GPU main memory" sub="HBM: big, much slower" labelSize="sm" tone="info" fill="soft" />
        <Arrow from={[MX, FAST_Y + 62]} to={[MX, SLOW_Y - 82]} head="both" tone="danger" width="base" dashed show={s === 0} delay={0.6} />
        <Label x={MX + 20} y={(FAST_Y + SLOW_Y) / 2} anchor="start" size="sm" tone="danger" show={s === 0} delay={0.9}>slow trip</Label>
      </Place>

      {/* the attention grid, left */}
      <Place show={s >= 1 && s <= 4}>
        <Label x={GX + (N * CELL) / 2} y={GY - 28} size="xs" tone="muted">{standard ? 'n × n scores, all stored' : 'the same grid, in 2 × 2 tiles'}</Label>
        <Matrix data={empty} x={GX} y={GY} cell={CELL} highlight={hl} brackets={false} />
      </Place>
      {tiled &&
        [0, 1, 2, 3].map((tr) =>
          [0, 1, 2, 3].map((tc) => <Box key={`t-${tr}-${tc}`} x={tileX(tc)} y={tileY(tr)} w={TILE - 4} h={TILE - 4} tone="faint" fill="none" dashed />),
        )}

      {/* step 1: four slow trips of the full grid */}
      {standard && (
        <>
          {['write scores', 'read for softmax', 'write weights', 'read to mix values'].map((t, i) => (
            <Travel key={`trip-${i}`} path={i % 2 === 0 ? [[MX + 80, FAST_Y + 60], [MX + 80, SLOW_Y - 80]] : [[MX + 80, SLOW_Y - 80], [MX + 80, FAST_Y + 60]]} label="n × n" tone="warning" duration={0.9} delay={0.4 + i * 1.1} absorb />
          ))}
          {['1 write scores', '2 read for softmax', '3 write weights', '4 read to mix values'].map((t, i) => (
            <Label key={`tl-${i}`} x={MX - 170} y={330 + i * 32} anchor="start" size="xs" tone="warning" delay={0.6 + i * 1.1}>{t}</Label>
          ))}
        </>
      )}
      <Meter x={GX} y={640} w={352} value={1} tone="danger" label="slow-memory traffic" valueLabel="huge" duration={4} delay={0.4} show={standard} />

      {/* step 2–3: one tile into fast memory */}
      {s === 2 && <Travel key="load" path={[[tileX(0), tileY(0)], [MX - 120, FAST_Y]]} label="Q, K, V block" tone="success" duration={1.4} delay={0.4} glow absorb />}
      <Label x={MX} y={FAST_Y + 90} size="xs" tone="success" show={s === 2} delay={1.6} wrap={330}>scores for this tile: computed, used, thrown away</Label>
      <Place show={s === 3 || s === 4}>
        <Box x={MX} y={360} w={330} h={96} tone="success" fill="surface" />
        <Label x={MX - 145} y={338} anchor="start" size="xs" mono tone="success">den += e^score</Label>
        <Label x={MX - 145} y={382} anchor="start" size="xs" mono tone="success">num += e^score × value</Label>
        <Label x={MX} y={432} size="xs" tone="muted">running sums, kept per row</Label>
      </Place>

      {/* step 4: sweep a row of tiles, then write only the output */}
      {s === 4 &&
        [0, 1, 2, 3].map((tc) => (
          <Fragment key={`sweep-${tc}`}>
            <Box x={tileX(tc)} y={tileY(0)} w={TILE - 4} h={TILE - 4} tone="accent" fill="soft" delay={0.3 + tc * 0.8} glow={tc === 3} />
          </Fragment>
        ))}
      {s === 4 && <Travel key="outw" path={[[MX + 120, FAST_Y + 60], [MX + 120, SLOW_Y - 80]]} label="output only" tone="warning" duration={1} delay={3.6} absorb />}
      <Label x={MX} y={SLOW_Y + 100} size="xs" tone="warning" show={s === 4} delay={4.4}>written once: n rows, not n × n</Label>
      <Meter x={GX} y={640} w={352} value={0.15} tone="success" label="slow-memory traffic" valueLabel="small" duration={1} delay={4} show={s === 4} />

      {/* step 5: compare */}
      <Place show={s === 5}>
        <Label x={60} y={210} anchor="start" size="sm" weight={650}>standard vs FlashAttention</Label>
        <Meter x={60} y={290} w={460} value={1} tone="danger" label="slow-memory traffic: standard" duration={1} delay={0.2} />
        <Meter x={60} y={370} w={460} value={0.15} tone="success" label="slow-memory traffic: Flash" duration={1} delay={0.5} />
        <Label x={60} y={440} anchor="start" size="sm" tone="muted">score memory: n × n → a few tiles</Label>
        <Label x={60} y={490} anchor="start" size="sm" tone="accent">multiplications: n² in both</Label>
        <Label x={60} y={540} anchor="start" size="sm" tone="success" weight={650}>output: exactly the same</Label>
      </Place>

      <Place show={s === 6} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>FlashAttention</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="info">bottleneck: moving data to and from slow main memory</Label>
        <Label x={100} y={430} anchor="start" size="sm" tone="success">tiles live in fast on-chip memory; grid never stored</Label>
        <Label x={100} y={480} anchor="start" size="sm" tone="success">running sums finish each row's softmax exactly</Label>
        <Label x={100} y={530} anchor="start" size="sm" tone="accent">same result, same n² math; faster, linear memory</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Same answer, fewer trips to slow memory',
  steps: [
    { caption: 'A GPU has two memories. **SRAM** is tiny and very fast, right on the chip. **HBM** (high-bandwidth memory) is the big main memory, and far slower to reach. For attention, the arithmetic is cheap: the time goes into **moving data** between them.', duration: 13000 },
    { caption: 'Standard attention computes the whole n × n score grid and writes it to main memory. It reads it back for the softmax, writes the weights, then reads them again to blend the values. An n²-sized object makes **four slow trips**.', duration: 13500 },
    { caption: '**FlashAttention** cuts the grid into tiles. It loads one block of queries and one block of keys and values into fast memory, computes that tile\'s scores there, uses them at once and throws them away. The full grid is never stored.', duration: 13000 },
    {
      caption: 'Softmax divides by the total of a whole row, so for each row FlashAttention keeps two **running sums**: the total of e^score, and the e^score-weighted sum of values. Each tile adds to them; after the last tile, one division gives the exact answer.',
      checkpoint: {
        prompt: 'A tile sees only part of a row, but softmax needs the whole row\'s total. How can FlashAttention still get the exact result?',
        options: ['It approximates the total from the first tile', 'It keeps running sums per row and divides at the end', 'It writes the whole row to main memory first'],
        answer: 1,
        explanation: 'Sums can be built up piece by piece. Keep the running total and the running weighted sum of values, then divide once.',
      },
      notes: 'Real implementations also track a running maximum of the scores and rescale the sums when it changes, to keep the exponentials from overflowing. The final result is unchanged.',
      duration: 14000,
    },
    { caption: 'Tile after tile, the row is finished inside fast memory. Only the **output** goes back to main memory, once: n rows of results, not an n × n grid. The slow-memory traffic shrinks dramatically.', duration: 12500 },
    { caption: 'Compare the two. The output is **exactly the same**, and the number of multiplications is still n². But score memory drops from n × n to a few tiles, so memory grows only **linearly** with length, and far fewer slow trips make attention much faster.', duration: 13000 },
    { caption: 'Interview answer: FlashAttention is exact attention computed in tiles that fit in fast on-chip memory. Running sums finish each row\'s softmax without storing the n × n grid, so it avoids slow trips to main memory: same result and n² compute, but faster with linear memory.', duration: 13000 },
  ],
  Scene,
});
