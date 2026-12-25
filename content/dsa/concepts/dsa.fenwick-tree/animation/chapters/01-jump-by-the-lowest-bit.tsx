'use client';
import { Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   array items and blocks ink · the lowest set bit info · blocks a prefix query adds success
 *   blocks an update changes accent · the jumping index warning
 */

const N = 8;
const A = [0, 5, 2, 6, 1, 3, 4, 7, 2]; // 1-indexed: A[1..8]
const low = (i: number) => i & -i;
const block = (arr: number[], i: number) => arr.slice(i - low(i) + 1, i + 1).reduce((x, y) => x + y, 0);
const A2 = A.map((v, i) => (i === 3 ? v + 5 : v));

const STEP_X = 104;
const cx = (i: number) => 120 + (i - 1) * STEP_X;
const ROW_Y: Record<number, number> = { 8: 196, 4: 280, 2: 364, 1: 448 };
const barY = (i: number) => ROW_Y[low(i)] ?? 448;
const barX = (i: number) => (cx(i - low(i) + 1) + cx(i)) / 2;
const barW = (i: number) => (low(i) - 1) * STEP_X + 94;
const ITEM_Y = 560;
const bin = (i: number) => i.toString(2).padStart(4, '0');

const QUERY = [7, 6, 4];
const UPDATE = [3, 4, 8];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  const arr = s >= 6 ? A2 : A;
  const barsShown = (i: number) => s >= 2 || (s === 1 && i === 6);
  const qShown = c.pick<number[]>({ 0: [], 3: [7], 4: QUERY, 6: [] });

  const tone = (i: number): Tone => {
    if (qShown.includes(i)) return 'success';
    if (s === 6 && UPDATE.includes(i)) return 'accent';
    if (s === 1 && i === 6) return 'info';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="slot i stores a block that ends at i; its length is i's lowest set bit">Fenwick tree (binary indexed tree)</SceneTitle>

      {!card && s <= 6 && s !== 5 && (
        <>
          {/* blocks stored in the Fenwick array */}
          {Array.from({ length: N }, (_, k) => k + 1).map((i) => {
            const t = tone(i);
            return (
              <Box
                key={`b${i}`}
                x={barX(i)}
                y={barY(i)}
                w={barW(i)}
                h={44}
                label={String(block(arr, i))}
                tag={`t[${i}]`}
                mono
                labelSize="sm"
                tone={t}
                fill={t === 'ink' ? 'surface' : 'soft'}
                glow={(s === 6 && UPDATE.includes(i)) || (s === 4 && i === 4)}
                glowTone={s === 6 ? 'accent' : 'success'}
                show={barsShown(i)}
                delay={s === 2 ? (i % 2 === 1 ? 0 : low(i) === 2 ? 0.5 : low(i) === 4 ? 1 : 1.5) : s === 6 ? UPDATE.indexOf(i) * 0.7 + 0.3 : 0}
              />
            );
          })}

          {/* the array items with their 1-based index in binary */}
          {Array.from({ length: N }, (_, k) => k + 1).map((i) => (
            <g key={`a${i}`}>
              <Box x={cx(i)} y={ITEM_Y} w={70} h={56} label={String(arr[i])} mono labelSize="sm" tone={s === 6 && i === 3 ? 'accent' : 'muted'} />
              <Label x={cx(i)} y={ITEM_Y + 48} size="xs" mono tone="faint">{`a[${i}]`}</Label>
              <Label x={cx(i)} y={ITEM_Y + 76} size="xs" mono tone={s === 1 && i === 6 ? 'info' : 'faint'} show={s >= 1 && s <= 2}>
                {bin(i)}
              </Label>
            </g>
          ))}

          {/* the jumping index */}
          {s === 4 && <Travel key="q" path={QUERY.map((i): Point => [cx(i), barY(i)])} duration={2.2} delay={0.3} w={22} h={22} tone="warning" />}
          {s === 6 && <Travel key="u" path={UPDATE.map((i): Point => [cx(i), barY(i)])} duration={2} delay={0.3} w={22} h={22} tone="warning" />}

          <Label x={500} y={700} size="sm" tone="muted" wrap={900} show={s === 0} delay={0.4}>
            positions start at 1 here, which makes the bit trick work
          </Label>
          <Label x={500} y={700} size="sm" tone="info" wrap={900} show={s === 1} delay={0.6}>
            6 = 0110 → lowest set bit = 2 → t[6] covers a[5..6]
          </Label>
          <Label x={500} y={700} size="sm" tone="ink" wrap={900} show={s === 2} delay={2}>
            odd slots hold 1 item · 2 and 6 hold 2 · 4 holds 4 · 8 holds all 8
          </Label>
          <Label x={500} y={700} size="sm" mono tone="warning" wrap={900} show={s === 3} delay={0.4}>
            {'while i > 0:  s += t[i];  i -= i & -i'}
          </Label>
          <Label x={500} y={700} size="sm" mono tone="success" wrap={900} show={s === 4} delay={2.4}>
            sum(a[1..7]) = t[7] + t[6] + t[4] = 7 + 7 + 14 = 28
          </Label>
          <Label x={500} y={700} size="sm" mono tone="accent" wrap={900} show={s === 6} delay={0.4}>
            {'while i <= n:  t[i] += 5;  i += i & -i'}
          </Label>
        </>
      )}

      {s === 5 && (
        <>
          <Label x={500} y={260} size="md" weight={650}>any range from two prefix sums</Label>
          <Label x={500} y={350} size="sm" mono tone="success">sum(a[l..r]) = prefix(r) − prefix(l − 1)</Label>
          <Label x={500} y={420} size="sm" mono tone="ink" delay={0.8}>sum(a[3..7]) = prefix(7) − prefix(2) = 28 − 7 = 21</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={820} delay={1.6}>each prefix takes one jump per set bit: at most log n jumps</Label>
        </>
      )}

      {s === 7 && (
        <>
          <Box x={270} y={390} w={400} h={280} tone="success" fill="soft" />
          <Label x={270} y={290} size="sm" weight={650} tone="success">Fenwick tree</Label>
          <Label x={270} y={400} size="sm" tone="ink" wrap={340}>one array of n + 1 numbers, a few lines of code; prefix-based sums; O(log n) update and query</Label>
          <Box x={730} y={390} w={400} h={280} tone="info" fill="soft" delay={0.6} />
          <Label x={730} y={290} size="sm" weight={650} tone="info" delay={0.6}>segment tree</Label>
          <Label x={730} y={400} size="sm" tone="ink" wrap={340} delay={0.6}>about 2n nodes and more code, but also handles min or max over any range; O(log n) too</Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>blocks sized by the lowest set bit</Label>
          <Label x={500} y={330} size="sm" mono tone="success">query: i -= i & -i, adding t[i]</Label>
          <Label x={500} y={390} size="sm" mono tone="accent">update: i += i & -i, changing t[i]</Label>
          <Label x={500} y={460} size="sm" tone="ink" wrap={860}>both O(log n) · range = prefix(r) − prefix(l − 1)</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={860}>smaller and simpler than a segment tree; sums only</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Jump by the lowest bit',
  steps: [
    { caption: 'A **Fenwick tree**, also called a **binary indexed tree**, solves the same problem as a segment tree: prefix sums that stay fast while the array changes. It is just one extra array, `t`, with the positions counted from 1.', duration: 11000 },
    { caption: 'Each slot `t[i]` stores the sum of a block that **ends at i**. The block\'s length is the **lowest set bit** of i: the value of the rightmost 1 in its binary form. 6 is 0110, its lowest set bit is 2, so `t[6] = a[5] + a[6]`.', duration: 13000 },
    { caption: 'Every slot follows the same rule. Odd positions end in a 1 bit, so they hold one item. 2 and 6 hold two, 4 holds four, and 8 holds all eight. In code the lowest set bit is `i & -i`.', duration: 11500 },
    { caption: 'To get the prefix sum up to 7, start at i = 7. Add `t[7]`, then **subtract** the lowest set bit from i to jump to the next block that ends just before this one.', duration: 10500 },
    {
      caption: '7 jumps to 6, 6 jumps to 4, 4 jumps to 0 and stops. The blocks 7, 5–6 and 1–4 fit together exactly: 7 + 7 + 14 = **28**. Each jump clears one bit, so there are at most **log n** jumps.',
      duration: 12500,
      checkpoint: {
        prompt: 'The query is at i = 6, which is 0110 in binary. Subtracting its lowest set bit, which slot does it jump to next?',
        options: ['5', '4', '2'],
        answer: 1,
        explanation: '6 & -6 is 2, and 6 − 2 = 4. Slot 4 covers a[1..4], exactly the part not yet added.',
      },
    },
    { caption: 'Any range sum comes from two prefix sums: `prefix(r) − prefix(l − 1)`. Both take at most log n jumps.', duration: 9000 },
    { caption: 'Update: a[3] grows by 5. Now **add** the lowest set bit to climb: 3 → 4 → 8. Those are exactly the blocks that contain position 3, and each one gets +5. Also **O(log n)**.', duration: 12000 },
    { caption: 'Compared with a segment tree: a Fenwick tree is smaller and has much shorter code, but it is built around prefix sums. A segment tree costs more space and code but can also answer things like the minimum of any range.', duration: 12000 },
    { caption: 'Interview answer: a Fenwick tree stores, at each position i, the sum of a block whose length is i\'s lowest set bit. A prefix query subtracts that bit to jump down, an update adds it to jump up, so both are O(log n) with a single array.', duration: 12000 },
  ],
  Scene,
});
