'use client';
import { Cells, Label, Pointer, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   buckets and stored items ink · the item being added or looked up info (in flight)
 *   the bucket being checked accent · found / kept success · duplicate or absent danger
 */

const BX = 60;
const BY = 360;
const CELL = 92;
const GAP = 8;
const NX = 60;
const NY = 560;
const NUMS = [4, 1, 4, 2, 1];

// Set contents per step, bucket index = value % 8 (a simplified table of 8 buckets).
function bucketsFor(items: number[]) {
  const b: (number | null)[] = Array(8).fill(null);
  for (const x of items) b[x % 8] = x;
  return b;
}

const OP: Record<number, string> = { 0: 's = set()', 1: 's.add(7)', 2: 's.add(3)', 3: 's.add(7)', 4: '3 in s', 5: '5 in s', 6: 'remove duplicates', 9: '' };
const CALC: Record<number, string> = { 0: '8 empty buckets', 1: '7 % 8 = bucket 7', 2: '3 % 8 = bucket 3', 3: 'bucket 7 already holds 7', 4: 'bucket 3 holds 3: True', 5: 'bucket 5 is empty: False', 6: '', 9: '' };
const ITEM: Record<number, number | null> = { 0: null, 1: 7, 2: 3, 3: 7, 4: 3, 5: 5, 6: null };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dedupe = s >= 6 && s <= 8;
  const contents = s >= 6 ? (s === 6 ? [] : s === 7 ? [4, 1] : [4, 1, 2]) : s >= 3 ? [7, 3] : s === 2 ? [7] : [];
  const added = s === 1 ? 7 : s === 2 ? 3 : null;
  const buckets = bucketsFor(contents);
  const op = c.pick(OP);
  const calc = c.pick(CALC);
  const item = c.pick(ITEM);
  const target = item === null ? null : item % 8;
  const checkTone: Tone = s === 3 || s === 5 ? 'danger' : s === 4 ? 'success' : 'accent';
  const hl: Record<number, Tone> = target !== null && s >= 1 ? { [target]: checkTone } : {};
  const cur = c.pick<number | null>({ 0: null, 7: 2, 8: 4, 9: null });
  const result = s === 7 ? [4, 1] : s === 8 ? [4, 1, 2] : [];

  return (
    <>
      <SceneTitle sub="a hash map that keeps only keys">Hash set</SceneTitle>
      <Label x={60} y={190} anchor="start" size="lg" mono tone="info" weight={650} show={op !== ''}>{op}</Label>
      <Label x={60} y={250} anchor="start" size="sm" mono tone="muted" show={calc !== ''}>{calc}</Label>
      <Label x={940} y={190} anchor="end" size="xs" tone="faint" show={s <= 8}>simplified: bucket = x % 8</Label>

      <Cells values={buckets} keys={[0, 1, 2, 3, 4, 5, 6, 7]} x={BX} y={BY} cell={CELL} gap={GAP} highlight={hl} label={s >= 6 ? 'seen' : 'buckets'} show={s <= 8} />

      {/* the item flies to its bucket */}
      {item !== null && s >= 1 && s <= 5 && (
        <Travel key={`t${s}`} path={[[300, 250], [cellX(BX, target!, CELL, GAP), 250], [cellX(BX, target!, CELL, GAP), BY - 48]]} label={String(item)} tone="info" duration={1.2} delay={0.4} absorb />
      )}
      {added !== null && (
        <Label key={`n${added}`} x={cellX(BX, added % 8, CELL, GAP)} y={BY} size="md" mono weight={560} delay={1.5}>{String(added)}</Label>
      )}
      <Label x={500} y={480} size="sm" tone="danger" show={s === 3} delay={1.6}>duplicate: the set stays {'{3, 7}'}</Label>
      <Label x={500} y={480} size="sm" tone="success" show={s === 4} delay={1.6}>one bucket checked, no scan: O(1) on average</Label>
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 5} delay={1.6}>a list would compare 5 with every item: O(n)</Label>

      {/* de-duplication */}
      <Cells values={NUMS} x={NX} y={NY} cell={72} highlight={s === 7 ? { 2: 'danger' } : s === 8 ? { 4: 'danger' } : {}} label="nums" show={dedupe} />
      <Pointer x={cellX(NX, cur ?? 0)} y={NY + 62} label="x" tone="accent" length={30} show={dedupe && cur !== null} />
      <Cells values={result} keys={result} x={560} y={NY} cell={72} highlight={{ 0: 'success', 1: 'success', 2: 'success' }} label="result" show={dedupe} />
      <Label x={560} y={NY + 90} anchor="start" size="sm" tone="danger" show={s === 7} delay={0.8}>second 4 is in seen: skip</Label>
      <Label x={560} y={NY + 90} anchor="start" size="sm" tone="success" show={s === 8} delay={0.8}>one pass: O(n)</Label>
      <Label x={60} y={250} anchor="start" size="sm" tone="muted" wrap={880} show={s === 6}>keep each x only if x is not in seen yet</Label>

      {/* summary */}
      <Label x={60} y={300} anchor="start" size="md" tone="ink" show={s >= 9}>set: is this item in here?</Label>
      <Label x={60} y={370} anchor="start" size="sm" tone="success" show={s >= 9} delay={0.2}>add and membership: O(1) on average</Label>
      <Label x={60} y={430} anchor="start" size="sm" tone="success" show={s >= 9} delay={0.4}>duplicates are ignored</Label>
      <Label x={60} y={490} anchor="start" size="sm" tone="muted" show={s >= 9} delay={0.6}>no order; items must be hashable</Label>
      <Label x={60} y={550} anchor="start" size="sm" tone="muted" show={s >= 9} delay={0.8}>need a value per key? use a map instead</Label>
    </>
  );
}

export default defineChapter({
  title: 'Keys only',
  steps: [
    { caption: 'A **hash set** is a hash map with keys and no values. Inside it is an array of **buckets**. To keep the picture simple, this one has 8, and an item goes to bucket *item % 8*.', duration: 9500 },
    { caption: '`s.add(7)`: the set works out the bucket from the item itself, 7 % 8 = 7, and files 7 there.', duration: 7000 },
    { caption: '`s.add(3)`: 3 % 8 = 3, so 3 goes to bucket 3.', duration: 5500 },
    {
      caption: '`s.add(7)` again goes to bucket 7, finds 7 already there, and does **nothing**. A set can never hold the same item twice.',
      checkpoint: {
        prompt: 'The set holds 3 and 7. What does it hold after `s.add(7)`?',
        options: ['{3, 7}', '{3, 7, 7}', 'An error'],
        answer: 0,
        explanation: 'Adding goes to 7’s bucket, sees 7 is already there and leaves the set unchanged. Duplicates are ignored, not errors.',
      },
      duration: 8500,
    },
    { caption: '`3 in s` computes the same bucket and checks just that one: found, `True`. No scanning, so a membership test is **O(1) on average**, however many items the set holds.', duration: 9500 },
    { caption: '`5 in s` lands on bucket 5, which is empty: `False` at once. A list would have to compare 5 with every item to say no: O(n).', duration: 8500 },
    { caption: 'Now a classic use: remove the duplicates from `nums = [4, 1, 4, 2, 1]`, keeping the first of each. Scan once and keep a set called `seen`.', duration: 8000 },
    { caption: '4 and 1 are new, so each goes into `seen` and into the result. The second 4 is already in `seen`, so it is **skipped**.', duration: 8000 },
    { caption: '2 is new and kept; the last 1 is skipped. The result is `[4, 1, 2]`: one pass of O(1) checks, so **O(n)** time instead of O(n²).', duration: 8500 },
    { caption: 'Interview answer: a hash set is a hash map without values. The hash picks a bucket, so add and membership are O(1) on average and duplicates are ignored. To de-duplicate in order, scan once with a `seen` set.', duration: 10000 },
  ],
  Scene,
});
