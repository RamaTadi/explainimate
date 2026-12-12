'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   keys ink · frequency buckets info · the key being used right now accent
 *   min_freq pointer warning · the evicted key danger
 */

const ROW_Y: Record<number, number> = { 3: 250, 2: 370, 1: 490 };
const BX = 120; // bucket label x
const itemX = (i: number) => 280 + i * 120;
const KW = 90;
const KH = 64;

type Buckets = Record<number, string[]>; // freq -> keys, newest first
const STATE: Record<number, Buckets> = {
  0: { 1: [], 2: [], 3: [] },
  1: { 1: ['c', 'b', 'a'], 2: [], 3: [] },
  2: { 1: ['c', 'b'], 2: ['a'], 3: [] },
  3: { 1: ['c', 'b'], 2: [], 3: ['a'] },
  4: { 1: ['c'], 2: ['b'], 3: ['a'] },
  5: { 1: ['d'], 2: ['b'], 3: ['a'] },
  6: { 1: [], 2: ['d', 'b'], 3: ['a'] },
  7: { 1: ['e'], 2: ['d'], 3: ['a'] },
};
const MIN_FREQ: Record<number, number> = { 0: 1, 6: 2, 7: 1 };
const TOUCH: Record<number, string> = { 2: 'a', 3: 'a', 4: 'b', 5: 'd', 6: 'd', 7: 'e' };
const EVICT: Record<number, string> = { 5: 'c', 7: 'b' };
const OP: Record<number, string> = { 0: 'capacity = 3', 1: 'put a, put b, put c', 2: 'get(a)', 3: 'get(a) again', 4: 'get(b)', 5: 'put(d): full, evict c', 6: 'get(d): bucket 1 empties', 7: 'put(e): full, evict b' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  const buckets = c.pick(STATE);
  const minF = c.pick(MIN_FREQ);
  const touched = TOUCH[s] ?? '';
  const evicted = EVICT[s];
  const keys = Object.entries(buckets).flatMap(([f, ks]) => ks.map((k, i) => ({ k, f: Number(f), i })));

  return (
    <>
      <SceneTitle sub="evict the least used key; ties go to the least recently used">LFU cache: frequency buckets</SceneTitle>

      {!card && (
        <>
          <Label x={itemX(0) - 50} y={180} anchor="start" size="xs" tone="faint">newest</Label>
          <Label x={itemX(2) + 50} y={180} anchor="end" size="xs" tone="faint">oldest</Label>
          {[3, 2, 1].map((f) => (
            <g key={`b${f}`}>
              <Label x={BX} y={ROW_Y[f]!} size="sm" mono tone="info" weight={650}>{`freq ${f}`}</Label>
              <Box x={itemX(1)} y={ROW_Y[f]!} w={3 * 120 + 30} h={KH + 26} tone="info" fill="none" dashed radius={14} />
            </g>
          ))}

          {keys.map(({ k, f, i }) => {
            const t: Tone = k === touched ? 'accent' : 'ink';
            return <Box key={`k-${k}`} x={itemX(i)} y={ROW_Y[f]!} w={KW} h={KH} label={k} mono tone={t} fill={t === 'accent' ? 'soft' : 'surface'} from="down" glow={k === touched && (s === 6 || s === 7)} />;
          })}

          {/* evicted key leaves */}
          {evicted && <Box key={`ev-${s}`} x={640} y={640} w={150} h={KH} label={`${evicted} out`} mono labelSize="sm" tone="danger" fill="soft" from="up" delay={0.2} />}

          {/* min_freq pointer */}
          <Box x={870} y={ROW_Y[minF]!} w={200} h={64} label={`min_freq = ${minF}`} mono labelSize="sm" tone="warning" fill="soft" show={s >= 1} glow={s === 6 || s === 7} glowTone="warning" />
          <Arrow from={[766, ROW_Y[minF]!]} to={[612, ROW_Y[minF]!]} tone="warning" show={s >= 1} draw={false} />

          <Label x={300} y={640} size="sm" mono tone={evicted ? 'danger' : 'ink'} show={!!OP[s]} delay={0.2}>{OP[s] ?? ''}</Label>
        </>
      )}

      {card && (
        <>
          <Box x={500} y={250} w={760} h={84} tone="ink" fill="surface" label="key → (value, freq)" labelSize="md" mono />
          <Box x={500} y={360} w={760} h={84} tone="info" fill="soft" label="freq → bucket, newest to oldest" labelSize="md" mono delay={0.3} />
          <Box x={500} y={470} w={760} h={84} tone="warning" fill="soft" label="min_freq: lowest count present" labelSize="md" mono delay={0.6} />
          <Label x={500} y={580} size="sm" tone="ink" wrap={760} delay={0.9}>use: move up one bucket · evict: oldest key in the min_freq bucket</Label>
          <Label x={500} y={640} size="sm" tone="success" delay={1.1}>every step is O(1)</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Frequency buckets',
  steps: [
    { caption: 'An **LFU cache** (least frequently used cache) evicts the key used the **fewest times**. Here it holds 3 keys. Keys are grouped into **buckets** by their use count, called the frequency.', duration: 10000 },
    { caption: '`put a`, `put b`, `put c`: each new key has been used once, so all three sit in bucket 1. Inside a bucket the newest key is at the front, the oldest at the back, just like an LRU list. `min_freq`, the lowest count present, is 1.', duration: 12000 },
    { caption: '`get(a)`: a has now been used twice, so it moves from bucket 1 to the front of bucket 2.', duration: 7500 },
    { caption: '`get(a)` again: up to bucket 3. A key climbs one bucket per use, and each move is a few pointer changes.', duration: 8000 },
    { caption: '`get(b)`: b moves up to bucket 2. Only c is still at count 1.', duration: 6500 },
    { caption: '`put(d)` with the cache full: evict the oldest key in the `min_freq` bucket, which is **c**. The new key d enters bucket 1, and `min_freq` is set back to 1 because nothing can be lower.', duration: 11000 },
    { caption: '`get(d)`: d moves to bucket 2, and bucket 1 is now empty. Because it was the `min_freq` bucket, `min_freq` becomes 2. No search is needed: a used key can only move up by one.', duration: 11000 },
    {
      caption: '`put(e)` with the cache full: bucket 2 holds d and b, a tie. Inside the bucket the oldest key is at the back, so **b** is evicted, exactly like LRU. Then e enters bucket 1 and `min_freq` is 1 again.',
      duration: 12000,
      checkpoint: { prompt: 'min_freq is 2 and bucket 2 holds d (newest) and b (oldest). put(e) evicts which key?', options: ['d', 'b', 'a'], answer: 1, explanation: 'Both have the lowest count, 2. The tie goes to the least recently used one, b, which sits at the back of the bucket.' },
    },
    { caption: 'Interview answer: LFU evicts the least frequently used key, ties broken by recency. Keep `key -> (value, freq)`, `freq -> bucket` (an LRU-ordered list) and `min_freq`. A use moves the key up one bucket; eviction pops the oldest key of the `min_freq` bucket. `get` and `put` are O(1).', duration: 13000 },
  ],
  Scene,
});
