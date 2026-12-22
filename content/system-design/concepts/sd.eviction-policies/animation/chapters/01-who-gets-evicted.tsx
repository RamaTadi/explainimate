'use client';
import { Cells, Label, SceneTitle, Swimlane, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   FIFO warning · LRU accent · LFU info · the current request ink (highlighted accent)
 *   a hit success · the evicted item danger
 * In every lane the item on the LEFT is the next to be evicted.
 */

const SEQ = ['A', 'B', 'B', 'C', 'A', 'D'];
// state after each request (index = request number); left = next out. Computed with a small Python simulation.
const STATES: Record<'fifo' | 'lru' | 'lfu', string[][]> = {
  fifo: [[], ['A'], ['A', 'B'], ['A', 'B'], ['A', 'B', 'C'], ['A', 'B', 'C'], ['B', 'C', 'D']],
  lru: [[], ['A'], ['A', 'B'], ['A', 'B'], ['A', 'B', 'C'], ['B', 'C', 'A'], ['C', 'A', 'D']],
  lfu: [[], ['A'], ['A', 'B'], ['A', 'B'], ['A', 'C', 'B'], ['C', 'B', 'A'], ['D', 'B', 'A']],
};
// use counts for LFU after each request
const COUNTS: Record<string, number>[] = [{}, { A: 1 }, { A: 1, B: 1 }, { A: 1, B: 2 }, { A: 1, B: 2, C: 1 }, { A: 2, B: 2, C: 1 }, { A: 2, B: 2, D: 1 }];
const HIT = [false, false, true, false, true, false];

const LANES: { k: 'fifo' | 'lru' | 'lfu'; x: number; title: string; sub: string; tone: Tone; evicted: string }[] = [
  { k: 'fifo', x: 25, title: 'FIFO', sub: 'drops the oldest arrival', tone: 'warning', evicted: 'A' },
  { k: 'lru', x: 350, title: 'LRU', sub: 'drops the least recent', tone: 'accent', evicted: 'B' },
  { k: 'lfu', x: 675, title: 'LFU', sub: 'drops the least used', tone: 'info', evicted: 'C' },
];
const CELL = 80;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const n = Math.min(s, 6); // requests processed so far
  const lanes = s <= 7;
  const cur = n - 1;

  return (
    <>
      <SceneTitle sub="room for 3 items; the cache is full and D arrives">Eviction: LRU, LFU, FIFO</SceneTitle>

      {/* the request sequence */}
      <Cells
        x={260}
        y={200}
        cell={60}
        gap={10}
        values={SEQ}
        indices={false}
        label="requests, in order"
        highlight={cur >= 0 ? { [cur]: 'accent' } : {}}
        dim={SEQ.map((_, i) => i).filter((i) => i > cur && s > 0)}
        show={lanes}
      />
      <Label key={`hm${n}`} x={760} y={200} size="md" weight={650} anchor="start" tone={HIT[cur] ? 'success' : 'danger'} show={lanes && cur >= 0} delay={0.3}>
        {HIT[cur] ? 'hit' : cur === 5 ? 'miss, full' : 'miss'}
      </Label>

      {LANES.map((l) => {
        const vals = STATES[l.k][n]!;
        const shown = l.k === 'lfu' ? vals.map((v) => `${v}·${COUNTS[n]![v]}`) : vals;
        const hi: Record<number, Tone> = {};
        vals.forEach((v, i) => {
          if (cur >= 0 && v === SEQ[cur]) hi[i] = HIT[cur] ? 'success' : l.tone;
        });
        return (
          <g key={l.k}>
            <Swimlane x={l.x} y={270} w={300} h={330} title={l.title} sub={l.sub} tone={l.tone} active={s === 6 || s === 7} show={lanes} />
            <Cells x={l.x + 22} y={430} cell={CELL} gap={8} values={shown} keys={vals} indices={false} highlight={hi} show={lanes} delay={0.2} />
            <Label x={l.x + 22} y={500} size="xs" tone="faint" anchor="start" show={lanes}>
              ← evicted first
            </Label>
            <Label x={l.x + 150} y={555} size="md" weight={650} tone="danger" show={s >= 6 && lanes} delay={0.6}>
              {`evicted: ${l.evicted}`}
            </Label>
          </g>
        );
      })}
      <Label x={500} y={660} size="sm" tone="muted" wrap={880} show={s === 0}>
        LFU shows each item with its use count, e.g. B·2 = used twice
      </Label>
      <Label x={500} y={660} size="sm" tone="muted" wrap={880} show={s === 7} delay={0.3}>
        FIFO threw out A though it was just used · LRU kept what was recent · LFU kept what was popular
      </Label>

      {/* trade-offs */}
      <Table
        x={60}
        y={170}
        columns={['policy', 'keeps', 'weak spot']}
        colW={[150, 330, 400]}
        rowH={72}
        rows={[
          ['LRU', 'recently used', 'one big scan flushes it'],
          ['LFU', 'often used', 'slow to forget old hits'],
          ['FIFO', 'newest arrivals', 'ignores use entirely'],
        ]}
        highlightRows={{ 0: 'accent' }}
        show={s >= 8}
      />
      <Label x={500} y={510} size="sm" tone="muted" wrap={860} show={s >= 8} delay={0.4}>
        LRU is the usual default: popularity shifts over time and LRU adapts quickly.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Who gets thrown out?',
  steps: [
    { caption: 'A cache has room for **3** items. When it is full and a new item arrives, the **eviction policy** decides which item to throw out. Three policies, the same requests. In each lane the item on the left goes first.', duration: 11000 },
    { caption: 'Request A: a miss, so A is loaded into every cache.', duration: 5000 },
    { caption: 'Request B: another miss. B joins A.', duration: 5000 },
    { caption: 'B again: a **hit**. LFU counts it, so B now has 2 uses and moves away from the eviction end.', duration: 7000 },
    { caption: 'Request C: a miss. Every cache is now **full**.', duration: 5000 },
    { caption: 'A again: a hit. **LRU** moves A to the "most recent" end. LFU gives A a second use. **FIFO** does not move anything: it only remembers who arrived first.', duration: 10000 },
    {
      caption: 'D arrives and every cache is full. Each policy evicts the item on its left: FIFO drops **A**, LRU drops **B**, LFU drops **C**.',
      duration: 10000,
      checkpoint: {
        prompt: 'Requests were A B B C A. Now D arrives into the full cache. Which key does **LRU** evict?',
        options: ['A', 'B', 'C'],
        answer: 1,
        explanation: 'A was used just now and C just before it, so B has gone the longest without use. LRU evicts B.',
      },
    },
    { caption: 'Why: FIFO threw out A though it was just used. LRU kept what was used **recently**. LFU kept what was used **often**; C had only one use.', duration: 9000 },
    { caption: 'Each has a weak spot. LRU: one big scan of rarely used items can push out the hot ones. LFU: slow to forget items that *used to* be popular. FIFO: ignores use completely.', duration: 11000 },
    { caption: 'The interview answer: when the cache is full, the eviction policy picks what to remove. LRU drops the item unused longest, LFU the one used least, FIFO the oldest. LRU is the default because it adapts as popularity shifts.', duration: 11000 },
  ],
  Scene,
});
