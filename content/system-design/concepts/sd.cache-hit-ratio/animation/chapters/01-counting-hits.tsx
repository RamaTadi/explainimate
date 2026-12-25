'use client';
import { BarChart, Box, Cells, Counter, Label, Meter, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   requests in the stream ink · hits success · misses warning
 *   database load and slow averages danger · the change that fixes it accent
 * Timings are illustrative: a hit costs 2 ms, a miss 50 ms.
 * Average = h x 2 + (1 - h) x 50; database queries = 1,000 req/s x (1 - h).
 */

const STREAM = ['p1', 'p2', 'p1', 'p3', 'p1', 'p2', 'p4', 'p1', 'p2', 'p5'];
// first sight of a key is a miss (cache starts empty and is big enough for all five)
const HIT = [false, false, true, false, true, true, false, true, true, false];
const SX = 110;

const ROWS: Record<number, (string | number)[][]> = {
  2: [['50%', '26 ms', '500']],
  3: [['50%', '26 ms', '500'], ['90%', '6.8 ms', '100'], ['99%', '2.5 ms', '10']],
};

const PER_USER = Array.from({ length: 10 }, (_, i) => `u${i + 1}`);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const stream = s <= 1;
  const marked = s >= 1;
  const hl: Record<number, Tone> = marked ? Object.fromEntries(HIT.map((h, i) => [i, h ? 'success' : 'warning'])) : {};
  const rows = s === 2 ? ROWS[2]! : ROWS[3]!;

  return (
    <>
      <SceneTitle sub="hits ÷ all requests, and what moves it">Hit ratio and locality</SceneTitle>

      {/* steps 0-1: a stream of ten reads */}
      <Cells x={SX} y={250} values={STREAM} highlight={hl} label="ten reads, in order (cache starts empty)" indices={false} show={stream} stagger={0.12} />
      <Label x={SX} y={318} anchor="start" size="xs" tone="faint" show={stream && marked} delay={0.4}>
        green = hit (seen before) · yellow = miss (first time)
      </Label>
      <Counter x={300} y={440} value={marked ? 5 : 0} label="HITS" size="xl" tone="success" show={stream} delay={0.6} />
      <Counter x={520} y={440} value={marked ? 5 : 0} label="MISSES" size="xl" tone="warning" show={stream} delay={0.6} />
      <Meter x={200} y={560} w={600} h={22} value={marked ? 0.5 : 0} tone="success" label="hit ratio = 5 / 10" valueLabel="50%" show={stream && marked} delay={1.2} />

      {/* steps 2-3: why the number matters */}
      <Table
        x={110}
        y={190}
        columns={['hit ratio', 'average time', 'DB queries/s']}
        colW={[230, 270, 280]}
        rowH={64}
        rows={rows}
        rowKeys={rows.map((r) => String(r[0]))}
        highlightRows={s === 3 ? { 2: 'accent' } : { 0: 'danger' }}
        show={s === 2 || s === 3}
      />
      <Label x={500} y={480} size="sm" mono tone="muted" show={s === 2 || s === 3} delay={0.4}>
        average = hit% × 2 ms + miss% × 50 ms
      </Label>
      <Label x={500} y={540} size="sm" tone="faint" show={s === 2 || s === 3} delay={0.6}>
        for 1,000 reads per second; times are illustrative
      </Label>
      <Label x={500} y={620} size="sm" tone="accent" wrap={860} show={s === 3} delay={1.2}>
        90% → 99% looks small, but the database load drops 10×
      </Label>

      {/* step 4: locality, a few keys get most reads */}
      <BarChart
        x={140}
        y={210}
        w={720}
        h={300}
        max={500}
        yLabel="reads per minute (illustrative)"
        bars={[
          { label: 'p1', value: 400, tone: 'success' },
          { label: 'p2', value: 250, tone: 'success' },
          { label: 'p3', value: 120, tone: 'success' },
          { label: 'p4', value: 40 },
          { label: 'p5', value: 20 },
          { label: 'p6', value: 10 },
          { label: 'p7', value: 6 },
          { label: 'p8', value: 4 },
        ]}
        show={s === 4}
      />
      <Label x={500} y={610} size="sm" tone="success" wrap={860} show={s === 4} delay={1}>
        3 hot keys get about 90% of reads: caching just them wins most of the benefit
      </Label>

      {/* step 5: same page, two cache keys */}
      <Cells x={SX} y={290} cell={64} gap={14} values={PER_USER} highlight={Object.fromEntries(PER_USER.map((_, i) => [i, 'warning' as Tone]))} indices={false} label='key "page:p1:<user>": one entry per user' show={s === 5} stagger={0.06} />
      <Label x={880} y={350} size="sm" tone="warning" anchor="end" show={s === 5} delay={0.8}>
        10 misses → 0%
      </Label>
      <Cells x={SX} y={480} cell={64} gap={14} values={PER_USER} highlight={Object.fromEntries(PER_USER.map((_, i) => [i, (i === 0 ? 'warning' : 'success') as Tone]))} indices={false} label='key "product:p1": shared by everyone' show={s === 5} delay={1.6} stagger={0.06} />
      <Label x={880} y={540} size="sm" tone="success" anchor="end" show={s === 5} delay={2.4}>
        1 miss, 9 hits → 90%
      </Label>
      <Box x={500} y={640} w={820} h={60} label="cache the shared part; add the per-user bit afterwards" labelSize="sm" tone="accent" fill="soft" show={s === 5} delay={3} />

      <Box x={500} y={300} w={820} h={76} label="read often · changes rarely · same for many users" labelSize="sm" tone="success" fill="soft" show={s >= 6} />
      <Box x={500} y={410} w={820} h={76} label="unique per request · rarely re-read · always changing" labelSize="sm" tone="warning" fill="soft" show={s >= 6} delay={0.5} />
      <Label x={500} y={220} size="sm" tone="muted" show={s >= 6}>
        cache-friendly vs cache-hostile data
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Counting hits',
  steps: [
    {
      caption: 'Ten reads arrive at a cache that starts empty: `p1 p2 p1 p3 p1 p2 p4 p1 p2 p5`. A key is a **hit** if it was read before (its copy is in the cache) and a **miss** the first time.',
      duration: 11000,
    },
    {
      caption: 'Five misses (each key\'s first read) and five hits. The **hit ratio** is hits ÷ all requests = 5 ÷ 10 = **50%**.',
      duration: 10000,
    },
    {
      caption: 'Why the number matters. With a hit at 2 ms and a miss at 50 ms (illustrative), a 50% hit ratio averages 26 ms per read, and half of 1,000 reads per second still reach the database.',
      duration: 13000,
    },
    {
      caption: 'At 90% the average is 6.8 ms and the database sees 100 queries per second. At 99% it is 2.5 ms and only **10** queries per second: each step of the ratio cuts the database load by ten.',
      duration: 13000,
      checkpoint: {
        prompt: 'At a 90% hit ratio the database gets 100 of every 1,000 reads per second. How many does it get at 99%?',
        options: ['About 90', 'About 50', 'About 10'],
        answer: 2,
        explanation: 'Only misses reach the database: 1% of 1,000 is 10. Going from 10% misses to 1% misses is a 10× drop.',
      },
    },
    {
      caption: 'What makes a high ratio possible is **locality**: real traffic is skewed. A few hot keys get most reads, and the same key is read again soon after. Caching just the hot keys catches most requests.',
      duration: 13000,
    },
    {
      caption: 'Design decides the ratio too. If a product page is cached under a key that includes the user, ten users get ten misses: 0%. Cache the shared product data under one key instead and nine of ten are hits.',
      duration: 14000,
    },
    {
      caption: 'The interview answer: hit ratio is hits divided by all requests. Raising it from 90% to 99% cuts database load tenfold. Cache-friendly data is read often, changes rarely and is the same for many users; design keys so popular data is shared.',
      duration: 13000,
    },
  ],
  Scene,
});
