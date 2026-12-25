'use client';
import { Box, CodeBlock, Label, Place, SceneTitle, Sweep, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   key (the card picked up)    accent
 *   value shifting right        warning
 *   sorted part so far          info
 *   not looked at yet           ink (plain)
 *   whole array sorted          success
 */

const CODE = `def insertion_sort(a):
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key`;

interface Frame {
  slot: Record<number, number>; // value -> slot it sits over
  key: number | null; // the lifted value
  shifting: number | null; // value that just shifted right
  sortedTo: number; // slots [0, sortedTo) form the sorted part
  done: boolean;
  comps: number;
  shifts: number;
}

// Every lift, shift and drop of insertion sort, computed here.
const START = [5, 2, 4, 6, 1, 3];
const FR: Frame[] = [];
const PASS_END: number[] = [];
{
  const a = [...START];
  const slotsOf = () => Object.fromEntries(a.map((v, k) => [v, k])) as Record<number, number>;
  let comps = 0;
  let shifts = 0;
  FR.push({ slot: slotsOf(), key: null, shifting: null, sortedTo: 1, done: false, comps, shifts });
  for (let i = 1; i < a.length; i++) {
    const key = a[i]!;
    let j = i - 1;
    const slot = slotsOf();
    FR.push({ slot: { ...slot }, key, shifting: null, sortedTo: i, done: false, comps, shifts });
    while (j >= 0) {
      comps++;
      if (a[j]! <= key) break;
      a[j + 1] = a[j]!;
      shifts++;
      slot[a[j]!] = j + 1;
      slot[key] = j; // the lifted key hovers over the new gap
      FR.push({ slot: { ...slot }, key, shifting: a[j]!, sortedTo: i, done: false, comps, shifts });
      j--;
    }
    if (j >= 0) FR.push({ slot: { ...slot }, key, shifting: null, sortedTo: i, done: false, comps, shifts }); // the stopping comparison
    a[j + 1] = key;
    FR.push({ slot: slotsOf(), key: null, shifting: null, sortedTo: i + 1, done: i === a.length - 1, comps, shifts });
    PASS_END.push(FR.length - 1);
  }
}
const LAST = FR.length - 1;

const X0 = 590;
const PITCH = 74;
const AY = 400;
const LIFT = 110;
const sx = (k: number) => X0 + k * PITCH;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function Row({ v, counters }: { v: number; counters: boolean }) {
  const f = Math.max(0, Math.min(LAST, Math.floor(v)));
  const A = FR[f]!;
  const B = FR[Math.min(LAST, f + 1)]!;
  const t = v - f;
  const cur = t > 0.02 ? B : A;
  return (
    <>
      {START.map((val) => {
        const ya = A.key === val ? AY - LIFT : AY;
        const yb = B.key === val ? AY - LIFT : AY;
        const k = cur.slot[val]!;
        let tone: Tone = 'ink';
        if (cur.done) tone = 'success';
        else if (cur.key === val) tone = 'accent';
        else if (cur.shifting === val) tone = 'warning';
        else if (k < cur.sortedTo || (cur.key !== null && k <= cur.sortedTo)) tone = 'info';
        return <Box key={val} x={lerp(sx(A.slot[val]!), sx(B.slot[val]!), t)} y={lerp(ya, yb, t)} w={64} h={64} label={String(val)} mono tone={tone} fill={tone === 'ink' ? 'surface' : 'soft'} glow={cur.key === val} />;
      })}
      {START.map((_, k) => (
        <Label key={`ix-${k}`} x={sx(k)} y={AY + 54} size="xs" mono tone="faint">{String(k)}</Label>
      ))}
      <Label x={sx(2.5)} y={AY - LIFT - 62} size="sm" mono tone="accent" show={cur.key !== null}>{`key = ${cur.key ?? ''}`}</Label>
      <Label x={sx(2.5)} y={520} size="sm" mono tone="muted" show={counters}>{`comparisons ${cur.comps} · shifts ${cur.shifts}`}</Label>
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const range = c.pick<number[]>({ 0: [0], 1: [0, PASS_END[0]!], 2: [PASS_END[0]!, PASS_END[1]!], 3: [PASS_END[1]!, PASS_END[2]!], 4: [PASS_END[2]!, PASS_END[3]!], 5: [PASS_END[3]!, LAST], 6: [LAST] });
  const values = range.length === 1 ? range : Array.from({ length: range[1]! - range[0]! + 1 }, (_, k) => range[0]! + k);
  const hl = c.pick<number[]>({ 0: [2], 1: [3, 5, 6, 8], 3: [5], 4: [5, 6, 7], 5: [8], 6: [5], 7: [] });

  return (
    <>
      <SceneTitle sub="pick up the next card, slide it left into place">Insertion sort</SceneTitle>
      <CodeBlock code={CODE} x={20} y={150} w={500} size="xs" lineH={38} highlight={hl} focus={s >= 1 && s <= 6} />
      <Label x={sx(2.5)} y={160} size="xs" tone="faint" show={s === 0}>a = [5, 2, 4, 6, 1, 3]</Label>
      <Sweep values={values} duration={Math.max(1.4, (values.length - 1) * 0.7)} delay={0.4} ease="inOut">
        {(v) => <Row v={v} counters={s >= 1 && s <= 5} />}
      </Sweep>
      <Label x={sx(0)} y={AY + 100} size="sm" tone="info" anchor="start" show={s === 0}>slot 0 alone is already sorted</Label>
      <Place show={s >= 6}>
        <Table
          x={60}
          y={530}
          colW={[300, 200, 160, 220]}
          rowH={44}
          columns={['input (6 items)', 'comparisons', 'shifts', 'time']}
          rows={[
            ['already sorted', '5', '0', 'O(n)'],
            ['[5, 2, 4, 6, 1, 3]', '12', '9', 'in between'],
            ['reversed', '15', '15', 'O(n²)'],
          ]}
          highlightRows={s === 6 ? { 0: 'success', 2: 'danger' } : {}}
        />
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Slide each card into place',
  steps: [
    { caption: '**Insertion sort** works like sorting a hand of cards: the left part stays in order, and each new card slides left into its place. One card alone is already sorted, so the **sorted part** starts as slot 0.', duration: 10500 },
    { caption: 'Pick up the **key** 2. The 5 is bigger, so it **shifts** one slot right, opening a gap at slot 0. The front is reached, so 2 drops into the gap.', duration: 10000 },
    { caption: 'Key 4: the 5 is bigger and shifts right. The 2 is not bigger, so the walk stops and 4 drops in between them: `[2, 4, 5]`.', duration: 9500 },
    { caption: 'Key 6: one comparison with 5, and 5 is not bigger. No shifts at all: the 6 stays where it is. A key that is already in order costs **one comparison**.', duration: 9500 },
    {
      caption: 'Key 1: 6, 5, 4 and 2 are all bigger, so **all four shift** right one by one and the 1 lands at the front. A small key late in the array is the expensive case.',
      duration: 11000,
      checkpoint: {
        prompt: 'The sorted part is [2, 4, 5, 6] and the key is 1. How many values shift right?',
        options: ['1', '2', '4'],
        answer: 2,
        explanation: 'Every sorted value bigger than the key shifts. All of 2, 4, 5 and 6 are bigger than 1, so all four shift and 1 reaches slot 0.',
      },
    },
    { caption: 'Key 3: 6, 5 and 4 shift, the 2 stops the walk, and 3 drops in. The array is sorted after **12 comparisons and 9 shifts**.', duration: 9500 },
    { caption: 'Each key costs as much as the number of bigger values before it. Sorted input: one comparison per key, **O(n)**. Reversed input: every key travels to the front, n(n - 1)/2 shifts, **O(n²)**. Nearly sorted input moves each key only a little, so it is close to O(n).', duration: 13000 },
    { caption: 'Interview answer: insertion sort takes the next key, shifts bigger sorted values right and drops it into the gap. O(n²) worst case, O(n) on sorted input, fast on small or nearly sorted data. In place with O(1) space, and stable.', duration: 11000 },
  ],
  Scene,
});
