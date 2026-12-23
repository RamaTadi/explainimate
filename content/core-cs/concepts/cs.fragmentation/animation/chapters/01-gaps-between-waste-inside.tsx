'use client';
import { Box, Brace, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   programs already in memory info · the new request D accent
 *   free gaps faint (dashed) · wasted space danger · the fix success
 */

const X0 = 90;
const KB = 8.2; // stage units per KB (memory strip is 100 KB, illustrative)
const TOP_Y = 285;
const BOT_Y = 580;

interface Block {
  id: string;
  start: number;
  size: number;
  free?: boolean;
}

const FULL: Block[] = [
  { id: 'A', start: 0, size: 20 },
  { id: 'X', start: 20, size: 15 },
  { id: 'B', start: 35, size: 20 },
  { id: 'Y', start: 55, size: 15 },
  { id: 'C', start: 70, size: 15 },
  { id: 'Z', start: 85, size: 15 },
];
const HOLES: Block[] = FULL.map((b) => (['X', 'Y', 'Z'].includes(b.id) ? { ...b, free: true } : b));
const COMPACT: Block[] = [
  { id: 'A', start: 0, size: 20 },
  { id: 'B', start: 20, size: 20 },
  { id: 'C', start: 40, size: 15 },
  { id: 'gap', start: 55, size: 45, free: true },
];

function strip(blocks: Block[], y: number, hot: (b: Block) => boolean) {
  return blocks.map((b) => {
    const w = b.size * KB;
    const tone: Tone = b.free ? 'faint' : 'info';
    return (
      <Box
        key={b.id}
        x={X0 + b.start * KB + w / 2}
        y={y}
        w={w - 4}
        h={70}
        label={b.free ? `${b.size}` : b.id}
        sub={b.free ? 'free' : `${b.size} KB`}
        labelSize="sm"
        tone={tone}
        fill={b.free ? 'none' : 'soft'}
        dashed={b.free}
        glow={hot(b)}
        glowTone="danger"
      />
    );
  });
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const top = s === 0 ? FULL : s >= 3 ? COMPACT : HOLES;
  const internal = s >= 4;

  if (s === 6)
    return (
      <>
        <SceneTitle sub="free memory you cannot use">Fragmentation</SceneTitle>
        <Box x={265} y={340} w={440} h={200} label="external" sub="variable-size blocks: gaps between" tone="info" fill="soft" />
        <Box x={735} y={340} w={440} h={200} label="internal" sub="fixed-size blocks: waste inside" tone="danger" fill="soft" delay={0.3} />
        <Label x={265} y={490} size="sm" tone="success" delay={0.7}>fix: compaction or paging</Label>
        <Label x={735} y={490} size="sm" tone="success" delay={0.9}>limit: smaller blocks</Label>
      </>
    );

  return (
    <>
      <SceneTitle sub="free memory you cannot use">Fragmentation</SceneTitle>

      {/* external: variable-size blocks */}
      <Swimlane x={50} y={160} w={900} h={240} title="variable-size blocks: each gets exactly its size" tone="info" dim={internal} />
      {strip(top, TOP_Y, (b) => s === 2 && !!b.free)}
      <Box x={X0 + 55 * KB + 15 * KB} y={TOP_Y} w={30 * KB - 4} h={70} label="D" sub="30 KB" labelSize="sm" tone="accent" fill="solid" show={s === 3} delay={1.4} />
      {s === 2 && <Travel key="d" path={[[870, 222], [500, 222], [130, 222]]} label="D needs 30 KB" size="xs" tone="accent" duration={2} delay={0.3} />}
      <Label x={500} y={370} size="sm" tone={s === 2 ? 'danger' : 'muted'} show={s >= 1 && s <= 2} delay={s === 1 ? 0.6 : 2.3}>
        {s === 1 ? '45 KB free in total, in three 15 KB gaps' : 'no single gap fits 30 KB: D is refused'}
      </Label>
      <Label x={500} y={370} size="sm" tone="success" show={s === 3} delay={1.6}>
        compaction: slide blocks together, one 45 KB gap, D fits
      </Label>

      {/* internal: fixed-size blocks */}
      <Swimlane x={50} y={420} w={900} h={285} title="fixed-size blocks of 10 KB, like pages: any free block fits" tone="danger" show={internal} />
      {internal &&
        Array.from({ length: 10 }, (_, i) => {
          const used = i < 4;
          return <Box key={`b${i}`} x={X0 + i * 10 * KB + 5 * KB} y={BOT_Y} w={10 * KB - 4} h={70} tone={used ? 'accent' : 'faint'} fill="none" dashed={!used} />;
        })}
      {internal && <Box x={X0 + 17 * KB} y={BOT_Y} w={34 * KB - 4} h={70} tone="accent" fill="soft" delay={0.4} />}
      <Brace x1={X0} x2={X0 + 34 * KB - 4} y={BOT_Y - 42} label="D uses 34 KB" tone="accent" flip show={internal} delay={0.4} />
      {internal && <Box x={X0 + 37 * KB} y={BOT_Y} w={6 * KB - 4} h={70} tone="danger" fill="soft" glow={s === 4} glowTone="danger" delay={0.9} />}
      <Brace x1={X0 + 34 * KB} x2={X0 + 40 * KB} y={BOT_Y + 40} label="6 KB wasted inside" tone="danger" show={internal} delay={1.2} />
      <Label x={X0 + 70 * KB} y={BOT_Y + 70} size="xs" tone="faint" show={internal}>
        4 blocks = 40 KB given out
      </Label>

      <Label x={500} y={375} size="sm" tone="ink" show={s === 5} wrap={900}>
        external: gaps between blocks · internal: waste inside one
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Gaps between, waste inside',
  steps: [
    { caption: 'A strip of 100 KB of memory (illustrative). Each program gets a block of **exactly** the size it asks for, so blocks have different sizes. Right now six programs fill it.', duration: 10000 },
    { caption: 'Programs X, Y and Z finish and free their blocks. That leaves three free **gaps** between the blocks still in use: 45 KB free in total.', duration: 9500 },
    {
      caption: 'Program D asks for 30 KB. There is 45 KB free, but no single gap is bigger than 15 KB, so D is refused. This is **external fragmentation**: free memory wasted *between* blocks, in pieces too small to use.',
      duration: 14000,
      checkpoint: {
        prompt: '45 KB is free, in three gaps of 15 KB. Can a 30 KB request be served?',
        options: ['Yes: 45 KB is more than 30 KB', 'No: no single gap is 30 KB', 'Yes, but only half of it'],
        answer: 1,
        explanation: 'A block must be one continuous range. The free memory is enough in total, but split into gaps that are each too small: external fragmentation.',
      },
    },
    { caption: 'One fix is **compaction**: slide the used blocks together so the free space becomes one 45 KB gap, and D fits. It works, but copying memory is slow and everything pointing into moved blocks must be updated.', duration: 13000 },
    { caption: 'The other fix is **fixed-size blocks**, like pages: here 10 KB each, so any free block fits. But D needs 34 KB, gets 4 blocks (40 KB), and 6 KB sits unused inside the last one. That is **internal fragmentation**: waste *inside* an allocated block.', duration: 15000 },
    { caption: 'Internal waste is always less than one block per request, so it stays small; smaller blocks waste less but mean more blocks to track. External waste can keep growing until large requests fail.', duration: 11500 },
    { caption: 'The interview answer: external fragmentation is free memory split into gaps between blocks, fixed by compaction or paging. Internal fragmentation is unused space inside fixed-size blocks, the cost of rounding requests up.', duration: 11000 },
  ],
  Scene,
});
