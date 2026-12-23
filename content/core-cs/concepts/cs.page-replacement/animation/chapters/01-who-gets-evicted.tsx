'use client';
import { BarChart, Cells, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   reference string ink · page being requested warning
 *   FIFO info · LRU accent · optimal success · evicted page and fault counts danger
 * Every frame state and fault count below is computed by simulate(), not typed in.
 */

type Alg = 'fifo' | 'lru' | 'opt';
type State = { slots: (number | null)[]; fault: boolean; evicted: number | null; slot: number; faults: number };

const REF = [1, 2, 3, 2, 5, 1, 5, 2, 1, 4, 5, 1];
const BELADY = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];

function simulate(ref: readonly number[], alg: Alg, n: number): State[] {
  const slots: (number | null)[] = Array(n).fill(null);
  const loaded = new Map<number, number>();
  const used = new Map<number, number>();
  const out: State[] = [];
  let faults = 0;
  ref.forEach((p, i) => {
    used.set(p, i);
    const at = slots.indexOf(p);
    if (at >= 0) return out.push({ slots: [...slots], fault: false, evicted: null, slot: at, faults });
    let j = slots.indexOf(null);
    let evicted: number | null = null;
    if (j < 0) {
      const score = (k: number) => {
        const q = slots[k]!;
        if (alg === 'fifo') return -loaded.get(q)!;
        if (alg === 'lru') return -used.get(q)!;
        const next = ref.indexOf(q, i + 1);
        return next < 0 ? Infinity : next;
      };
      j = 0;
      for (let k = 1; k < n; k++) if (score(k) > score(j)) j = k;
      evicted = slots[j]!;
    }
    slots[j] = p;
    loaded.set(p, i);
    faults += 1;
    out.push({ slots: [...slots], fault: true, evicted, slot: j, faults });
  });
  return out;
}

const RUNS: Record<Alg, State[]> = { fifo: simulate(REF, 'fifo', 3), lru: simulate(REF, 'lru', 3), opt: simulate(REF, 'opt', 3) };
const B3 = simulate(BELADY, 'fifo', 3).at(-1)!.faults;
const B4 = simulate(BELADY, 'fifo', 4).at(-1)!.faults;

const ROWS: { alg: Alg; name: string; rule: string; tone: Tone; y: number }[] = [
  { alg: 'fifo', name: 'FIFO', rule: 'oldest arrival out', tone: 'info', y: 360 },
  { alg: 'lru', name: 'LRU', rule: 'least recently used out', tone: 'accent', y: 470 },
  { alg: 'opt', name: 'Optimal', rule: 'needed furthest ahead out', tone: 'success', y: 580 },
];
const RX = 180;
const RY = 215;
const FX = 230;

// position in the reference string reached by each algorithm, per step (-1 = nothing yet)
const POS: Record<Alg, Record<number, number>> = {
  fifo: { 0: -1, 1: 3, 2: 4, 3: 5, 4: 11 },
  lru: { 0: -1, 1: 3, 2: 4, 3: 5, 4: 11 },
  opt: { 0: -1, 1: 3, 5: 4, 6: 11 },
};
// which rows are the subject of each step
const FOCUS: Record<number, Alg[]> = { 0: ['fifo', 'lru', 'opt'], 2: ['fifo', 'lru'], 5: ['opt'], 6: ['fifo', 'lru', 'opt'] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const belady = s === 7;
  const focus = c.pick(FOCUS);
  const cur = c.pick<number>({ 0: -1, 1: 3, 2: 4, 3: 5, 4: 11, 5: 4, 6: 11, 8: -1 });
  const ref = belady ? BELADY : REF;

  return (
    <>
      <SceneTitle sub="memory is full: which page leaves?">Page replacement</SceneTitle>

      <Cells x={RX} y={RY} cell={56} gap={8} values={ref} keys={ref.map((_, i) => `${belady ? 'b' : 'r'}${i}`)} highlight={cur >= 0 && !belady ? { [cur]: 'warning' } : {}} label="reference string (pages in the order used)" indices={false} />

      {ROWS.map((r) => {
        const i = c.pick(POS[r.alg]);
        const st = i >= 0 ? RUNS[r.alg][i]! : { slots: [null, null, null], fault: false, evicted: null, slot: 0, faults: 0 };
        const on = focus.includes(r.alg);
        const moved = on && (s === 2 || s === 3 || s === 5) && st.fault;
        const done = i === REF.length - 1;
        return (
          <g key={r.alg} opacity={belady ? 0 : on ? 1 : 0.3}>
            <Label x={60} y={r.y - 14} size="sm" tone={r.tone} anchor="start" weight={650}>
              {r.name}
            </Label>
            <Label x={60} y={r.y + 18} size="xs" tone="muted" anchor="start">
              {r.rule}
            </Label>
            <Cells x={FX + 110} y={r.y} cell={64} gap={8} values={st.slots} keys={['a', 'b', 'c']} indices={false} highlight={moved ? { [st.slot]: r.tone } : {}} />
            <Label x={640} y={r.y} size="sm" tone="danger" mono show={moved && st.evicted !== null} delay={1.2}>
              {`out: ${st.evicted ?? ''}`}
            </Label>
            <Label x={940} y={r.y} size="md" tone={done ? 'danger' : 'ink'} mono anchor="end">
              {`${st.faults} faults`}
            </Label>
            {moved && <Travel key={`${r.alg}-${s}`} path={[[cellX(RX, i, 56, 8), RY + 30], [cellX(RX, i, 56, 8), r.y - 60], [cellX(FX + 110, st.slot, 64, 8), r.y - 60], [cellX(FX + 110, st.slot, 64, 8), r.y - 34]]} label={String(REF[i])} size="xs" tone="warning" absorb duration={1.1} delay={0.2} />}
          </g>
        );
      })}

      <Label x={500} y={675} size="sm" tone="muted" wrap={880} show={s === 3} delay={1.6}>
        FIFO throws out 2, which was just used. LRU keeps it.
      </Label>
      <Label x={500} y={675} size="sm" tone="success" wrap={880} show={s === 6} delay={0.6}>
        Fewest possible faults, but only by reading the future
      </Label>

      {/* Belady's anomaly */}
      <BarChart x={260} y={330} w={480} h={250} max={12} show={belady} delay={0.4} bars={[{ label: 'FIFO, 3 frames', value: B3, tone: 'info' }, { label: 'FIFO, 4 frames', value: B4, tone: 'danger' }]} format={(v) => `${v} faults`} />
      <Label x={500} y={665} size="sm" tone="danger" wrap={880} show={belady} delay={1.4}>
        More memory, more faults: Belady&apos;s anomaly (FIFO only)
      </Label>

      <Label x={500} y={675} size="sm" wrap={900} show={s === 8} delay={0.3}>
        FIFO: oldest in. LRU: least recently used. Optimal: needed furthest ahead (a yardstick only).
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Who gets evicted?',
  steps: [
    { caption: 'A process has **3 frames** of RAM. The **reference string** on top is the order it touches pages. When a page is missing and all frames are full, the OS must **evict** one page. Three rules for picking it, run on the same string.', duration: 11000 },
    { caption: 'The first three pages fill the empty frames: 3 page faults for every rule. Then page 2 is used again, and it is already in memory: a **hit**, no fault.', duration: 9500 },
    { caption: 'Page 5 arrives and memory is full. **FIFO** (first in, first out) evicts the page loaded longest ago: 1. **LRU** (least recently used) evicts the page whose last use is oldest: also 1.', duration: 11500 },
    { caption: 'Page 1 comes back. FIFO evicts **2**, because 2 arrived earliest, even though the program used it a moment ago. LRU evicts **3**, unused for longest, and keeps 2.', duration: 11500 },
    { caption: 'Run to the end: FIFO takes **9** faults, LRU **7**. LRU wins because programs reuse the pages they used recently. That habit is called **locality**.', duration: 10000 },
    {
      caption: '**Optimal** looks ahead. When page 5 arrives it evicts **3**, because 3 is never used again, while 1 and 2 return soon.',
      duration: 10500,
      checkpoint: {
        prompt: 'Page 5 arrives; memory holds 1, 2, 3. The rest of the string is 1 5 2 1 4 5 1. Which page does Optimal evict?',
        options: ['1', '2', '3'],
        answer: 2,
        explanation: 'Optimal evicts the page whose next use is furthest away. 1 and 2 come back soon; 3 never comes back.',
      },
    },
    { caption: 'Optimal finishes with **5** faults, the fewest possible. But the OS cannot know future accesses, so optimal is only a yardstick. Real systems approximate LRU, for example with one "recently used" bit per page.', duration: 11500 },
    { caption: 'A FIFO oddity, **Belady\'s anomaly**: on the string 1 2 3 4 1 2 5 1 2 3 4 5, FIFO takes 9 faults with 3 frames but **10** with 4. LRU and optimal never get worse with more frames.', duration: 11500 },
    { caption: 'The interview answer: on a fault with full memory the OS evicts a page. FIFO evicts the oldest-loaded page, LRU the least recently used, optimal the one needed furthest ahead. Optimal needs the future, so real systems approximate LRU.', duration: 12000 },
  ],
  Scene,
});
