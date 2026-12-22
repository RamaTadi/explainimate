'use client';
import { Arrow, Box, Cells, Counter, Dim, Label, Meter, Place, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   request A info · request B success · request C warning · later requests D, E ink
 *   reserved-but-empty memory danger · the block table and focus accent
 * 16 blocks of GPU memory; request sizes are illustrative.
 */

const MX = 52;
const MY = 290;
const CELL = 52;
const GAP = 4;
const mx = (i: number) => cellX(MX, i, CELL, GAP);
const NB = 16;
const TONE: Record<string, Tone> = { A: 'info', B: 'success', C: 'warning', D: 'muted', E: 'muted' };

// naive: contiguous reservations sized for the maximum length (6 blocks each)
const NAIVE: (string | null)[] = ['A', 'A', '', '', '', '', 'B', 'B', 'B', '', '', '', null, null, null, null];
// paged: blocks handed out on demand, anywhere
const PAGED3: (string | null)[] = ['A', 'B', 'B', 'A', 'C', 'B', 'C', null, null, null, null, null, null, null, null, null];
const PAGED5: (string | null)[] = ['A', 'B', 'B', 'A', 'C', 'B', 'C', 'D', 'E', 'D', 'D', 'E', null, null, null, null];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const naive = s >= 0 && s <= 2;
  const mem = s <= 2 ? (s === 0 ? Array<string | null>(NB).fill(null) : NAIVE) : s <= 4 ? PAGED3 : PAGED5;
  const hl: Record<number, Tone> = {};
  mem.forEach((v, i) => {
    if (v === '') hl[i] = 'danger';
    else if (v && TONE[v] !== 'muted') hl[i] = TONE[v]!;
  });

  return (
    <>
      <SceneTitle sub="small blocks handed out on demand, tracked by a block table">Paged KV cache</SceneTitle>

      <Dim when={final} to={0.08}>
        <Place show={s <= 5}>
          <Label x={MX} y={MY - 95} anchor="start" size="sm" weight={650}>GPU memory for KV caches: 16 blocks</Label>
          <Cells key={naive ? 'naive' : 'paged'} x={MX} y={MY} cell={CELL} gap={GAP} values={mem} highlight={hl} stagger={naive ? 0.04 : 0.18} />
        </Place>

        {/* 0: the problem */}
        <Label x={500} y={430} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.4}>each request’s cache grows one token at a time, and its final length is unknown</Label>

        {/* 1–2: naive reservations */}
        <Place show={s === 1 || s === 2}>
          <Box x={(mx(0) + mx(5)) / 2} y={MY} w={6 * (CELL + GAP) + 8} h={CELL + 22} tone="info" fill="none" dashed tag="A: reserved for max" />
          <Box x={(mx(6) + mx(11)) / 2} y={MY} w={6 * (CELL + GAP) + 8} h={CELL + 22} tone="success" fill="none" dashed tag="B: reserved for max" />
          <Label x={(mx(2) + mx(5)) / 2} y={MY + 70} size="xs" tone="danger" delay={0.6}>reserved, empty</Label>
          <Label x={(mx(9) + mx(11)) / 2} y={MY + 70} size="xs" tone="danger" delay={0.8}>reserved, empty</Label>
        </Place>
        <Place show={s === 2}>
          <Travel key="c-try" path={[[(mx(12) + mx(15)) / 2, 520], [(mx(12) + mx(15)) / 2, MY + 100]]} label="C needs 6 in a row" tone="warning" duration={1.2} delay={0.3} />
          <Label x={(mx(12) + mx(15)) / 2} y={MY + 155} size="sm" tone="danger" weight={650} delay={1.6}>does not fit</Label>
          <Counter x={260} y={540} value={11} format={(v) => `${Math.round(v)} / 16`} size="xl" tone="danger" label="BLOCKS UNUSED" delay={0.6} />
          <Label x={520} y={600} anchor="start" size="xs" tone="muted" wrap={420} delay={1.8}>and as requests finish, odd-sized holes appear: fragmentation</Label>
        </Place>

        {/* 3–4: paged */}
        <Label x={500} y={430} size="sm" tone="accent" wrap={860} show={s === 3} delay={1.6}>a new block only when the last one is full; any free block will do</Label>
        <Place show={s === 4 || s === 5}>
          <Table
            x={560}
            y={420}
            colW={[150, 260]}
            rowH={46}
            columns={['request', 'its blocks → memory']}
            rows={[
              ['A', '0, 3'],
              ['B', '1, 2, 5'],
              ['C', '4, 6'],
              ...(s === 5 ? [['D', '7, 9, 10'], ['E', '8, 11']] : []),
            ]}
            highlightRows={s === 4 ? { 0: 'accent' } : {}}
            label="block table"
          />
          <Arrow from={[555, 489]} to={[mx(0), MY + 48]} tone="accent" show={s === 4} delay={0.6} />
          <Arrow from={[555, 489]} to={[mx(3), MY + 48]} tone="accent" show={s === 4} delay={0.8} />
          <Label x={60} y={600} anchor="start" size="sm" tone="accent" wrap={440} show={s === 4} delay={1.2}>attention reads A’s keys and values through its table, in order</Label>
        </Place>
        <Place show={s === 5}>
          <Label x={60} y={440} anchor="start" size="sm" tone="ink" weight={650} delay={0.6}>D and E fit too</Label>
          <Label x={60} y={520} anchor="start" size="sm" tone="success" wrap={440} delay={1}>waste: only each request’s last, partly filled block</Label>
        </Place>

        {/* 6: what it buys */}
        <Place show={s === 6}>
          <Meter x={80} y={300} w={840} value={2 / 5} tone="danger" label="requests that fit, worst-case reservations" valueLabel="2" delay={0.3} />
          <Meter x={80} y={400} w={840} value={1} tone="success" label="requests that fit, paged blocks" valueLabel="5" delay={0.7} />
          <Label x={80} y={480} anchor="start" size="sm" tone="accent" wrap={840} delay={1.2}>more requests in memory → bigger batches → higher throughput</Label>
          <Label x={80} y={570} anchor="start" size="sm" tone="muted" wrap={840} delay={1.8}>bonus: requests with the same prompt start can share the same blocks</Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>Paged KV cache</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="danger">naive: reserve the maximum, in one unbroken stretch</Label>
        <Label x={100} y={425} anchor="start" size="sm" tone="success">paged: small equal blocks, handed out on demand</Label>
        <Label x={100} y={470} anchor="start" size="sm" tone="accent">a block table maps each request to its blocks</Label>
        <Label x={100} y={515} anchor="start" size="sm" tone="success">waste under one block per request; no fragmentation</Label>
        <Label x={100} y={560} anchor="start" size="sm" tone="info">more requests fit → bigger batches</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Blocks on demand instead of worst-case reservations',
  steps: [
    { caption: 'A GPU has room for 16 blocks of KV cache. Each request’s cache grows by one entry per generated token, and nobody knows in advance how long an answer will be. Where should each request’s cache go?', duration: 12000 },
    { caption: 'A simple server reserves one **contiguous** region per request, one unbroken stretch, sized for the **maximum** length: six blocks each. A uses two and B uses three. The rest is **reserved but empty**.', duration: 12500 },
    { caption: 'Request C arrives and needs its own six blocks in a row. Only four free blocks remain, so C must wait, although 11 of 16 blocks hold nothing. As requests finish, odd-sized holes appear too: **fragmentation**.', duration: 13500 },
    { caption: '**Paging** fixes it. Memory is cut into small equal blocks, each holding the keys and values of, say, 16 tokens. A request gets a new block only when its last one is full, and any free block will do.', duration: 13000 },
    { caption: 'Because a request’s blocks are scattered, each has a **block table**: its 1st, 2nd, 3rd block → which physical block. A’s tokens live in blocks 0 and 3; attention follows the table to read them in order.', duration: 13000 },
    {
      caption: 'Requests D and E fit too: five requests where there were two. The only waste is the unfilled part of each request’s **last** block, so less than one block per request, and any free block fits anyone.',
      checkpoint: {
        prompt: 'With paged blocks, at most how much KV-cache memory can one request leave unused?',
        options: ['Up to its maximum length', 'Less than one block', 'Nothing at all'],
        answer: 1,
        explanation: 'Blocks are handed out only when the previous one is full, so only the last block can be partly empty.',
      },
      duration: 13500,
    },
    { caption: 'More requests in memory means **bigger batches** and higher throughput on the same GPU. A bonus: requests that start with the same prompt can point their tables at the same blocks instead of storing copies.', duration: 12500 },
    { caption: 'Interview answer: reserving contiguous space for the maximum length wastes most KV-cache memory and fragments it. A paged KV cache allocates small fixed-size blocks on demand through a per-request block table, so waste is under one block per request and many more requests fit.', duration: 13500 },
  ],
  Scene,
});
