'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   buckets muted · stored pairs ink · the operation being run info
 *   the pair being written or compared accent · found / updated success · the load-factor trigger warning
 */

const INIT = 'buckets = [[] for _ in range(4)]\ncount = 0\n\ndef _bucket(key):\n    i = hash(key) % len(buckets)\n    return buckets[i]';
const PUT = 'def put(key, value):\n    b = _bucket(key)\n    for pair in b:\n        if pair[0] == key:\n            pair[1] = value\n            return\n    b.append([key, value])\n    count += 1';
const GET = 'def get(key):\n    for k, v in _bucket(key):\n        if k == key:\n            return v\n    return None';
const REMOVE = 'def remove(key):\n    b = _bucket(key)\n    for i, pair in enumerate(b):\n        if pair[0] == key:\n            b.pop(i)\n            count -= 1\n            return';
const GROW = '# at the end of put:\ncount += 1\nif count / len(buckets) > 0.75:\n    resize()';
const RESIZE = 'def resize():\n    old = buckets\n    n = 2 * len(old)\n    buckets = [[] for _ in range(n)]\n    for b in old:\n        for k, v in b:\n            _bucket(k).append([k, v])';

type Pair = [number, string];
// Bucket contents after each step (hash(int) is the int itself, bucket = key % size).
const STATE: Record<number, Pair[][]> = {
  0: [[], [], [], []],
  2: [[], [[5, 'a']], [], []],
  3: [[], [[5, 'a'], [9, 'b']], [], []],
  4: [[], [[5, 'a'], [9, 'b']], [[2, 'c']], []],
  5: [[], [[5, 'a'], [9, 'z']], [[2, 'c']], []],
  7: [[], [[9, 'z']], [[2, 'c']], []],
  8: [[], [[9, 'z'], [13, 'e']], [[2, 'c'], [6, 'd']], []],
  9: [[], [[9, 'z']], [[2, 'c']], [], [], [[13, 'e']], [[6, 'd']], []],
};
const TONES: Record<number, Record<number, Tone>> = {
  0: {}, 2: { 5: 'accent' }, 3: { 9: 'accent' }, 4: { 2: 'accent' }, 5: { 9: 'success' }, 6: { 5: 'accent', 9: 'success' }, 7: { 9: 'ink' }, 8: { 13: 'accent', 6: 'accent' }, 9: { 9: 'accent', 13: 'accent' }, 10: {},
};
const OP: Record<number, string> = { 0: 'MyHashMap()', 1: '_bucket(key)', 2: "put(5, 'a')", 3: "put(9, 'b')", 4: "put(2, 'c')", 5: "put(9, 'z')", 6: 'get(9)', 7: 'remove(5)', 8: "put(13, 'e')", 9: 'resize()', 10: '' };
const NOTE: Record<number, string> = { 0: '', 1: '5 % 4 = 1, 9 % 4 = 1, 2 % 4 = 2', 2: '5 % 4 = bucket 1', 3: '9 % 4 = bucket 1: shares a list with 5', 4: '2 % 4 = bucket 2', 5: '9 is already in bucket 1: update', 6: "bucket 1: 5 ≠ 9, then 9 == 9: 'z'", 7: 'bucket 1: 5 found, popped', 8: '4 pairs / 4 buckets = 1.0 > 0.75', 9: 'every pair re-placed with % 8', 10: '' };
const CODE: Record<number, string> = { 0: INIT, 2: PUT, 6: GET, 7: REMOVE, 8: GROW, 9: RESIZE };
const HL: Record<number, number[]> = { 0: [1, 2], 1: [4, 5, 6], 2: [2, 7, 8], 3: [3, 4, 7], 4: [2, 7], 5: [4, 5, 6], 6: [2, 3, 4], 7: [3, 4, 5, 6], 8: [3, 4], 9: [3, 4, 5, 6, 7], 10: [] };

const BX = 702;
const nx = (j: number) => BX + 92 + j * 110;
const by = (size: number, i: number) => (size === 4 ? 240 + i * 105 : 190 + i * 62);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const state = c.pick(STATE);
  const tones = c.pick(TONES);
  const size = state.length;
  const note = c.pick(NOTE);
  const summary = s >= 10;

  return (
    <>
      <SceneTitle sub="buckets, chaining and resizing in a few lines">Build a hash map</SceneTitle>
      <CodeBlock x={40} y={135} w={600} code={c.pick(CODE)} lineH={38} highlight={c.pick(HL)} focus show={!summary} />
      <Label x={60} y={135 + 8 * 38 + 70} anchor="start" size="sm" mono tone={s === 8 ? 'warning' : 'muted'} wrap={600} show={note !== '' && !summary}>{note}</Label>
      <Label x={60} y={705} anchor="start" size="xs" tone="faint" show={!summary}>self. is left out to save space</Label>

      <Label x={BX - 28} y={150} anchor="start" size="sm" mono tone="info" weight={650} show={!summary && OP[s] !== ''}>{OP[s] ?? ''}</Label>

      {/* buckets */}
      {Array.from({ length: 8 }, (_, i) => (
        <Box key={`b${i}`} x={BX} y={by(size, i)} w={56} h={size === 4 ? 56 : 48} label={String(i)} labelSize="sm" mono tone={s === 8 ? 'warning' : 'muted'} show={i < size && !summary} />
      ))}

      {/* pairs, keyed by key so they slide when the table grows */}
      {!summary &&
        state.flatMap((bucket, b) =>
          bucket.map(([k, v], j) => (
            <g key={`p${k}`}>
              <Arrow from={[j === 0 ? BX + 28 : nx(j - 1) + 50, by(size, b)]} to={[nx(j) - 50, by(size, b)]} tone="muted" trim={[2, 3]} />
              <Box x={nx(j)} y={by(size, b)} w={100} h={size === 4 ? 52 : 46} label={`${k}: ${v}`} labelSize="sm" mono tone={tones[k] ?? 'ink'} glow={tones[k] === 'success'} glowTone="success" />
            </g>
          )),
        )}

      {summary && (
        <>
          <Label x={500} y={230} size="md" tone="ink" wrap={860}>buckets: a list of [key, value] lists</Label>
          <Label x={500} y={300} size="sm" tone="muted" wrap={860} delay={0.2}>bucket = hash(key) % len(buckets); collisions share a list</Label>
          <Label x={500} y={370} size="sm" tone="success" wrap={860} delay={0.4}>put updates or appends; get and remove scan one bucket</Label>
          <Label x={500} y={440} size="sm" tone="warning" wrap={860} delay={0.6}>past 0.75 pairs per bucket: double and re-place every pair</Label>
          <Label x={500} y={520} size="md" tone="accent" wrap={860} delay={0.8}>O(1) average, O(n) worst case</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Build it',
  steps: [
    { caption: 'Our hash map is just a list of 4 **buckets**, each an empty Python list, plus a `count` of the pairs stored.', duration: 7000 },
    { caption: '`_bucket` turns a key into a bucket: take `hash(key)` and keep the remainder after dividing by the number of buckets. In Python a small integer hashes to itself, so 5 and 9 both pick bucket 1.', duration: 10500 },
    { caption: "`put(5, 'a')`: bucket 1 is empty, so the loop finds nothing and the pair `[5, 'a']` is appended. `count` becomes 1.", duration: 8000 },
    { caption: "`put(9, 'b')` also lands in bucket 1. That **collision** needs no special code: the loop compares 9 with 5, finds no match, and appends a second pair to the same list.", duration: 10000 },
    { caption: "`put(2, 'c')`: 2 % 4 = 2, so it goes alone into bucket 2.", duration: 5500 },
    {
      caption: "`put(9, 'z')`: the loop finds a pair whose key is 9 and **overwrites its value**, then returns. A key is never stored twice.",
      checkpoint: {
        prompt: "Bucket 1 holds `[5, 'a']` and `[9, 'b']`. What does `put(9, 'z')` do?",
        options: ['Appends a third pair, [9, z]', 'Updates the existing pair to [9, z]', 'Raises an error'],
        answer: 1,
        explanation: 'The loop checks each pair in the bucket first. It finds key 9, overwrites the value and returns before reaching the append. Skipping that check is the classic bug that stores duplicate keys.',
      },
      duration: 9000,
    },
    { caption: "`get(9)` scans only bucket 1: 5 is not 9, then 9 is, so it returns `'z'`. The other buckets are never touched.", duration: 8000 },
    { caption: '`remove(5)` finds the pair for 5 in bucket 1, pops it from the list and lowers `count`. The pair for 9 stays.', duration: 7500 },
    { caption: "`put(6, 'd')` and then `put(13, 'e')`. Now 4 pairs share 4 buckets: a **load factor** of 1.0, past our limit of 0.75. Chains are getting long, so `put` calls `resize`.", duration: 9500 },
    { caption: '`resize` makes 8 buckets and re-places every pair with `% 8`. 9 and 13 shared bucket 1; now 13 moves to bucket 5. Every key must move, because its bucket depends on the table size.', duration: 11500 },
    { caption: 'Interview answer: an array of buckets of key-value pairs, bucket = hash(key) % size. Put updates or appends, get and remove scan one bucket, and the table doubles past a 0.75 load factor: O(1) average, O(n) worst case.', duration: 11000 },
  ],
  Scene,
});
