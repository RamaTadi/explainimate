'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stream values ink · the value arriving now accent · low (max-heap, smaller half) info
 *   high (min-heap, larger half) success · the median warning
 */

const STREAM = [5, 15, 1, 3, 8, 7];
const SX = 284;
const SY = 200;
const SC = 66;
const LOW: Point[] = [
  [300, 350],
  [220, 460],
  [380, 460],
];
const HIGH: Point[] = [
  [700, 350],
  [620, 460],
  [780, 460],
];
const R = 32;
const MED: Point = [500, 350];

interface Move {
  from: 'stream' | 'low' | 'high';
  to: 'low' | 'high';
  v: number;
}
interface State {
  at: number; // stream index arriving, -1 none
  low: number[]; // array order, [0] = top
  high: number[];
  moves: Move[];
  median?: string;
}
const ST: Record<number, State> = {
  0: { at: -1, low: [], high: [], moves: [] },
  1: { at: -1, low: [], high: [], moves: [] },
  2: { at: 0, low: [5], high: [], moves: [{ from: 'stream', to: 'low', v: 5 }, { from: 'low', to: 'high', v: 5 }, { from: 'high', to: 'low', v: 5 }], median: '5' },
  3: { at: 1, low: [5], high: [15], moves: [{ from: 'stream', to: 'low', v: 15 }, { from: 'low', to: 'high', v: 15 }], median: '10' },
  4: { at: 2, low: [5, 1], high: [15], moves: [{ from: 'stream', to: 'low', v: 1 }, { from: 'low', to: 'high', v: 5 }, { from: 'high', to: 'low', v: 5 }], median: '5' },
  5: { at: 3, low: [3, 1], high: [5, 15], moves: [{ from: 'stream', to: 'low', v: 3 }, { from: 'low', to: 'high', v: 5 }], median: '4' },
  6: { at: 4, low: [5, 1, 3], high: [8, 15], moves: [{ from: 'stream', to: 'low', v: 8 }, { from: 'low', to: 'high', v: 8 }, { from: 'high', to: 'low', v: 5 }], median: '5' },
  7: { at: 5, low: [5, 1, 3], high: [7, 15, 8], moves: [{ from: 'stream', to: 'low', v: 7 }, { from: 'low', to: 'high', v: 7 }], median: '6' },
  8: { at: -1, low: [5, 1, 3], high: [7, 15, 8], moves: [], median: '6' },
};

const where = (p: 'stream' | 'low' | 'high', at: number): Point => (p === 'stream' ? [cellX(SX, at, SC), SY] : p === 'low' ? LOW[0]! : HIGH[0]!);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 9;
  const st = c.pick(ST);
  const settle = 0.3 + st.moves.length * 1.0; // when the travels have landed
  const seen = st.at >= 0 ? STREAM.slice(0, st.at + 1) : s >= 8 ? STREAM : [];
  const sorted = [...seen].sort((a, b) => a - b);
  const sortedHl: Record<number, Tone> = {};
  sorted.forEach((v, i) => (sortedHl[i] = st.low.includes(v) ? 'info' : 'success'));
  const streamHl: Record<number, Tone> = st.at >= 0 ? { [st.at]: 'accent' } : {};
  const streamDim = STREAM.map((_, i) => i).filter((i) => st.at >= 0 && i < st.at);

  const heap = (vals: number[], pos: Point[], side: 'l' | 'h', tone: Tone) => (
    <>
      {vals.length > 1 && <Arrow from={pos[0]!} to={pos[1]!} head="none" trim={R} draw={false} tone="faint" />}
      {vals.length > 2 && <Arrow from={pos[0]!} to={pos[2]!} head="none" trim={R} draw={false} tone="faint" />}
      {vals.map((v, i) => (
        <Box key={`${side}${v}`} x={pos[i]![0]} y={pos[i]![1]} w={2 * R} h={2 * R} radius={R} label={String(v)} mono labelSize="sm" tone={tone} fill="soft" glow={i === 0 && s >= 2 && s <= 8} glowTone={tone} delay={st.moves.length ? settle - 0.4 : 0} />
      ))}
    </>
  );

  return (
    <>
      <SceneTitle sub="the smaller half and the larger half meet at the median">Two heaps: running median</SceneTitle>

      {!card && (
        <>
          <Cells values={STREAM} x={SX} y={SY} cell={SC} label="stream" indices={false} highlight={streamHl} dim={streamDim} />

          {/* the two halves */}
          <Label x={300} y={545} size="sm" tone="info" show={s >= 1}>
            low: max-heap
          </Label>
          <Label x={300} y={578} size="xs" tone="muted" show={s >= 1}>
            smaller half, top = its largest
          </Label>
          <Label x={700} y={545} size="sm" tone="success" show={s >= 1}>
            high: min-heap
          </Label>
          <Label x={700} y={578} size="xs" tone="muted" show={s >= 1}>
            larger half, top = its smallest
          </Label>
          {heap(st.low, LOW, 'l', 'info')}
          {heap(st.high, HIGH, 'h', 'success')}

          {/* each number's route: into low, low's largest up to high, maybe back */}
          {st.moves.map((m, k) => (
            <Travel key={`m${s}${k}`} path={[where(m.from, st.at), where(m.to, st.at)]} label={String(m.v)} tone="accent" w={56} h={40} duration={0.9} delay={0.3 + k * 1.0} absorb />
          ))}

          {/* the median between the tops */}
          <Box x={MED[0]} y={MED[1]} w={120} h={76} label={st.median ?? ''} mono tone="warning" fill="soft" tag="median" show={!!st.median} glow={st.moves.length > 0} glowTone="warning" delay={st.moves.length ? settle : 0} />
          <Label x={500} y={350} size="sm" tone="muted" wrap={300} show={s === 1} delay={0.6}>
            median lives between the tops
          </Label>

          {/* a sorted view, only for checking */}
          <Label x={500} y={622} size="xs" tone="faint" show={sorted.length > 0}>
            sorted view, for checking only
          </Label>
          <Cells values={sorted} keys={sorted.map((v) => `s${v}`)} x={500 - (sorted.length * (56 + 6)) / 2} y={675} cell={56} indices={false} highlight={sortedHl} show={sorted.length > 0} delay={st.moves.length ? settle : 0} />

          <Label x={60} y={270} anchor="start" size="sm" tone="muted" wrap={880} show={s === 0} delay={0.6}>
            report the median after every number · sorting each time costs too much
          </Label>
          <Label x={500} y={270} size="sm" tone="ink" wrap={880} show={s === 8}>
            every low ≤ every high · size(low) = size(high) or one more
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>Two heaps</Label>
          <Label x={500} y={320} size="sm" tone="info" wrap={820}>low = max-heap of the smaller half</Label>
          <Label x={500} y={370} size="sm" tone="success" wrap={820}>high = min-heap of the larger half</Label>
          <Label x={500} y={430} size="sm" tone="accent" wrap={820}>add: into low, low&apos;s top up to high, rebalance sizes</Label>
          <Label x={500} y={490} size="sm" tone="warning" wrap={820}>median = low&apos;s top, or the average of both tops</Label>
          <Label x={500} y={560} size="sm" tone="muted" wrap={820}>O(log n) add · O(1) median</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Two halves, median on top',
  steps: [
    { caption: 'Numbers arrive one at a time, and after each one we must report the **median**: the middle value in sorted order, or the average of the two middle values. Re-sorting every time is far too slow.', duration: 10000 },
    { caption: 'Split the numbers into two halves. **low** holds the smaller half in a **max-heap**, so its top is the largest small number. **high** holds the larger half in a **min-heap**, so its top is the smallest big number.', duration: 11500 },
    { caption: 'Every number takes the same route: into low, then low\'s largest moves up to high, and if high is now bigger than low, its smallest comes back. 5 ends in low. Median: **5**.', duration: 11500 },
    { caption: '15 enters low, and low\'s largest, 15, moves up. Sizes are equal now, so the median is the average of the tops: (5 + 15) / 2 = **10**.', duration: 10000 },
    { caption: '1 enters low, and low\'s largest, 5, moves up. high is now bigger, so its smallest, 5, comes back down. low = {5, 1}, high = {15}. Median: low\'s top, **5**.', duration: 11500 },
    {
      caption: '3 enters low, and low\'s largest, 5, moves up to high. low = {3, 1}, high = {5, 15}: equal sizes, so the median is (3 + 5) / 2 = **4**.',
      duration: 11000,
      checkpoint: {
        prompt: 'low holds {5, 1}, high holds {15}. Now 3 arrives: into low, then low\'s largest moves to high. What is the median?',
        options: ['3', '4', '5'],
        answer: 1,
        explanation: '5 moves up, leaving low = {3, 1} and high = {5, 15}. Equal sizes, so the median is the average of the tops: (3 + 5) / 2 = 4.',
      },
    },
    { caption: '8 goes into low and straight up to high. high now has one more, so its smallest, 5, drops back. Median: low\'s top, **5**.', duration: 10000 },
    { caption: '7 goes into low and moves up to high. Sizes are 3 and 3: the median is (5 + 7) / 2 = **6**. The sorted view below agrees.', duration: 9500 },
    { caption: 'The route keeps two rules: every value in low is at most every value in high, and low has the same size or one more. So the tops are the middle. Each add is a few heap operations, **O(log n)**; the median reads two tops, **O(1)**.', duration: 13000 },
    { caption: 'Interview answer: keep the smaller half in a max-heap and the larger half in a min-heap, balanced so the lower half has equal or one more. Route each number through low into high, rebalance, and read the median from the tops.', duration: 11000 },
  ],
  Scene,
});
