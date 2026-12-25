'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Table, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stored keys ink · keys the query returns accent · slots or buckets checked for nothing warning
 *   a cheap cost success · an expensive cost danger
 */

const KEYS = [3, 7, 9, 12, 14];
const LX = 40;
const AX = 262;
const AYR = 225; // array row
const HYR = 375; // hash row
const TYR = 480; // tree row (root)
const ACELL = 38;
const AGAP = 6;
const HCELL = 56;
const HGAP = 8;

const ARR: (number | null)[] = Array.from({ length: 16 }, (_, i) => (KEYS.includes(i) ? i : null));
const BUCKETS: (number | null)[] = Array.from({ length: 8 }, (_, b) => KEYS.find((k) => k % 8 === b) ?? null);

// balanced tree laid out by array-style index
const TREE: Record<number, number> = { 0: 9, 1: 7, 2: 12, 3: 3, 6: 14 };
const TCX = 610;
const TW = 420;
function tpos(i: number): Point {
  const d = Math.floor(Math.log2(i + 1));
  const k = i - (2 ** d - 1);
  const span = TW / 2 ** d;
  return [TCX - TW / 2 + span * (k + 0.5), TYR + d * 78];
}
const R = 26;

interface Q {
  name: string;
  arr: Record<number, Tone>;
  hash: Record<number, Tone>;
  tree: number[]; // keys touched, in order
  hits: number[];
  cost: [string, string, string];
  good: [boolean, boolean, boolean];
  hashNote?: string;
}
const allArr = (hits: number[], from = 0, to = 15): Record<number, Tone> => {
  const o: Record<number, Tone> = {};
  for (let i = from; i <= to; i++) o[i] = hits.includes(i) ? 'accent' : 'warning';
  return o;
};
const allHash = (hits: number[]): Record<number, Tone> => {
  const o: Record<number, Tone> = {};
  BUCKETS.forEach((k, b) => (o[b] = k !== null && hits.includes(k) ? 'accent' : 'warning'));
  return o;
};
const QS: Record<number, Q> = {
  1: { name: 'get(12)', arr: { 12: 'accent' }, hash: { 4: 'accent' }, tree: [9, 12], hits: [12], cost: ['O(1)', 'O(1) average', 'O(log n)'], good: [true, true, true], hashNote: '12 % 8 = 4' },
  2: { name: 'all keys in order', arr: allArr(KEYS), hash: allHash(KEYS), tree: [3, 7, 9, 12, 14], hits: KEYS, cost: ['O(key range)', 'O(n log n)', 'O(n): inorder'], good: [false, false, true], hashNote: 'bucket order 9 3 12 14 7: not sorted' },
  3: { name: 'keys from 5 to 10', arr: allArr([7, 9], 5, 10), hash: allHash([7, 9]), tree: [9, 7, 9], hits: [7, 9], cost: ['O(range width)', 'O(n): all keys', 'O(log n + k)'], good: [true, false, true], hashNote: 'must check every key' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 6;
  const q = QS[s];
  const rows = s <= 4;
  const tHit = (k: number) => !!q && q.tree.includes(k);

  return (
    <>
      <SceneTitle sub="the same five keys, three structures, three questions">Hash map vs array vs tree map</SceneTitle>

      {rows && (
        <>
          {[
            ['array', 'index = key', AYR],
            ['hash map', 'bucket = key % 8', HYR],
            ['tree map', 'balanced BST', TYR + 40],
          ].map(([t, sub, y], k) => (
            <g key={String(t)}>
              <Label x={LX} y={Number(y) - 14} anchor="start" size="sm" weight={650}>{String(t)}</Label>
              <Label x={LX} y={Number(y) + 16} anchor="start" size="xs" mono tone="muted" show={!q}>{String(sub)}</Label>
              <Label x={LX} y={Number(y) + 18} anchor="start" size="sm" tone={q?.good[k] ? 'success' : 'danger'} wrap={210} show={!!q} delay={1}>
                {q?.cost[k] ?? ''}
              </Label>
            </g>
          ))}

          <Cells values={ARR} x={AX} y={AYR} cell={ACELL} gap={AGAP} highlight={q?.arr ?? {}} />
          <Cells values={BUCKETS} x={AX} y={HYR} cell={HCELL} gap={HGAP} highlight={q?.hash ?? {}} />
          <Label x={AX + 8 * (HCELL + HGAP) + 20} y={HYR} anchor="start" size="xs" mono tone="muted" wrap={200} show={!!q?.hashNote} delay={0.5}>
            {q?.hashNote ?? ''}
          </Label>

          {Object.keys(TREE).map(Number).map((i) =>
            i === 0 ? null : <Arrow key={`e${i}`} from={tpos(Math.floor((i - 1) / 2))} to={tpos(i)} head="none" trim={R} draw={false} tone={tHit(TREE[i]!) && tHit(TREE[Math.floor((i - 1) / 2)]!) ? 'accent' : 'faint'} />,
          )}
          {Object.entries(TREE).map(([i, k]) => {
            const on = tHit(k);
            return <Box key={`t${k}`} x={tpos(Number(i))[0]} y={tpos(Number(i))[1]} w={2 * R} h={2 * R} radius={R} label={String(k)} mono labelSize="sm" tone={on ? 'accent' : 'ink'} fill={on ? 'soft' : 'surface'} delay={on && q ? q.tree.indexOf(k) * 0.3 : 0} />;
          })}

          <Label x={500} y={700} size="md" mono weight={650} tone="accent" show={!!q}>
            {q ? `${q.name}${s >= 2 ? `  →  ${q.hits.join(' ')}` : ''}` : ''}
          </Label>
          <Label x={500} y={700} size="sm" tone="warning" wrap={900} show={s === 4}>
            key 1000000 or "ann"? an array has no sensible slot for that
          </Label>
        </>
      )}

      {s === 5 && (
        <Table
          columns={['need', 'array', 'hash map', 'tree map']}
          rows={[
            ['get / put', 'O(1)', 'O(1) avg', 'O(log n)'],
            ['keys in order', 'O(range)', 'O(n log n)', 'O(n)'],
            ['range a..b', 'O(b - a)', 'O(n)', 'O(log n + k)'],
            ['any key type', 'small ints', 'yes', 'comparable'],
          ]}
          colW={[230, 200, 220, 250]}
          rowH={64}
          x={50}
          y={200}
          highlightCols={{ 2: 'accent' }}
        />
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>choose by the questions you will ask</Label>
          <Label x={500} y={320} size="sm" tone="ink" wrap={860}>array: keys are small, dense integers</Label>
          <Label x={500} y={380} size="sm" tone="accent" wrap={860}>hash map: any key, exact lookups only, O(1) average</Label>
          <Label x={500} y={440} size="sm" tone="ink" wrap={860}>tree map: order, ranges, min and max, O(log n)</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={860}>Python: dict is a hash map; no built-in tree map</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Three maps, three questions',
  steps: [
    { caption: 'Five keys, 3, 7, 9, 12, 14, stored three ways: an **array** where the key is the index, a **hash map** with 8 buckets (bucket = key % 8), and a **tree map**: a balanced binary search tree.', duration: 11000 },
    { caption: '**Look up key 12.** The array jumps to slot 12, the hash map computes bucket 4: both O(1). The tree walks 9 → 12, one level per step: O(log n).', duration: 10000 },
    { caption: '**List all keys in order.** The tree\'s inorder walk gives 3 7 9 12 14 directly: O(n). The array must scan every slot, even empty ones. The hash map\'s buckets follow hash order, not key order, so you must sort: O(n log n).', duration: 13000 },
    {
      caption: '**Keys from 5 to 10.** The tree finds 7 in O(log n) and walks on in order until it passes 10. The array scans slots 5 to 10. The hash map has no idea where those keys live, so it checks **every** key: O(n).',
      checkpoint: {
        prompt: 'Find all keys between 5 and 10. Which structure has to look at every key?',
        options: ['The hash map', 'The tree map', 'The array'],
        answer: 0,
        explanation: 'Hashing scatters nearby keys into unrelated buckets, so a range tells it nothing. The tree and the array both keep keys in order.',
      },
      duration: 13000,
    },
    { caption: 'The array looks great, but only because these keys are small whole numbers. Key 1,000,000 needs a million slots, and a key like "ann" has no slot at all. A hash map accepts any key that can be hashed.', duration: 11000 },
    { caption: 'The scorecard. The hash map is the default for exact lookups. The tree map wins whenever **order** matters: sorted output, ranges, smallest, largest. A plain array wins only for small, dense integer keys.', duration: 11000 },
    { caption: 'Interview answer: use an array when keys are small dense integers; a hash map for O(1) average exact lookups on any hashable key, with no order; a balanced tree map (Java\'s TreeMap) for O(log n) operations plus sorted iteration and range queries.', duration: 12500 },
  ],
  Scene,
});
