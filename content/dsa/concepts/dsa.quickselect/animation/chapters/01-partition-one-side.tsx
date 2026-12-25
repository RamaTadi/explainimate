'use client';
import { Box, Highlight, Label, Place, Pointer, SceneTitle, Sweep, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pivot                       accent
 *   smaller than pivot          info
 *   not smaller                 warning
 *   target index k / answer     success
 *   thrown away                 faint
 */

const START = [7, 2, 9, 4, 1, 8, 5];
const K = START.length - 3; // 3rd largest = index 4 after sorting
interface Frame { arr: number[]; lo: number; hi: number; i: number; j: number; pivot: number; placed: number; note: string }

// Quickselect with last-value pivots, every partition step computed here.
const FR: Frame[] = [];
const ROUND_END: number[] = [];
const ROUNDS: { lo: number; hi: number; p: number; pivot: number }[] = [];
{
  const a = [...START];
  let lo = 0;
  let hi = a.length - 1;
  FR.push({ arr: [...a], lo, hi, i: -1, j: -1, pivot: -1, placed: -1, note: '' });
  for (;;) {
    const pivot = a[hi]!;
    let i = lo;
    FR.push({ arr: [...a], lo, hi, i, j: -1, pivot, placed: -1, note: `pivot = ${pivot}` });
    for (let j = lo; j < hi; j++) {
      FR.push({ arr: [...a], lo, hi, i, j, pivot, placed: -1, note: a[j]! < pivot ? `${a[j]} < ${pivot}: move left` : `${a[j]} ≥ ${pivot}: leave it` });
      if (a[j]! < pivot) {
        [a[i], a[j]] = [a[j]!, a[i]!];
        i++;
        FR.push({ arr: [...a], lo, hi, i, j, pivot, placed: -1, note: `${a[i - 1]} < ${pivot}: move left` });
      }
    }
    [a[i], a[hi]] = [a[hi]!, a[i]!];
    FR.push({ arr: [...a], lo, hi, i, j: -1, pivot, placed: i, note: `pivot ${pivot} lands at index ${i}` });
    ROUND_END.push(FR.length - 1);
    ROUNDS.push({ lo, hi, p: i, pivot });
    if (i === K) break;
    if (i < K) lo = i + 1;
    else hi = i - 1;
    FR.push({ arr: [...a], lo, hi, i: -1, j: -1, pivot: -1, placed: -1, note: '' });
  }
}
const LAST = FR.length - 1;
const ANSWER = FR[LAST]!.arr[K]!;

const X0 = 248;
const PITCH = 84;
const AY = 260;
const sx = (k: number) => X0 + k * PITCH;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function Row({ v }: { v: number }) {
  const f = Math.max(0, Math.min(LAST, Math.floor(v)));
  const A = FR[f]!;
  const B = FR[Math.min(LAST, f + 1)]!;
  const t = v - f;
  const cur = t > 0.02 ? B : A;
  const found = cur.placed === K;
  return (
    <>
      <Highlight x={sx(K)} y={AY} w={94} h={94} tone="success" />
      {START.map((val) => {
        const ia = A.arr.indexOf(val);
        const ib = B.arr.indexOf(val);
        const arc = ia === ib ? 0 : Math.sin(Math.PI * t) * (ib < ia ? -60 : 60);
        const k = cur.arr.indexOf(val);
        let tone: Tone = 'ink';
        if (k < cur.lo || k > cur.hi) tone = 'faint';
        else if (found && k === K) tone = 'success';
        else if (val === cur.pivot) tone = 'accent';
        else if (cur.pivot >= 0 && cur.placed >= 0) tone = val < cur.pivot ? 'info' : 'warning';
        else if (cur.pivot >= 0 && k < cur.i) tone = 'info';
        else if (cur.pivot >= 0 && k <= cur.j) tone = 'warning';
        return (
          <Box key={val} x={lerp(sx(ia), sx(ib), t)} y={AY + arc} w={72} h={72} label={String(val)} mono tone={tone} fill={tone === 'ink' || tone === 'faint' ? 'surface' : 'soft'} glow={found && k === K} glowTone="success" />
        );
      })}
      {START.map((_, k) => (
        <Label key={`ix-${k}`} x={sx(k)} y={AY + 58} size="xs" mono tone={k === K ? 'success' : 'faint'}>{String(k)}</Label>
      ))}
      <Pointer x={sx(Math.max(0, Math.min(cur.i, 6)))} y={AY + 72} dir="up" label="i" tone="info" show={cur.i >= 0 && cur.placed < 0} />
      <Pointer x={sx(Math.max(0, cur.j))} y={AY - 50} dir="down" label="j" tone="muted" show={cur.j >= 0} />
      <Label x={sx(K)} y={AY + 175} size="sm" mono tone="success" weight={620}>{`k = ${K}`}</Label>
      <Label x={500} y={500} size="sm" mono tone={found ? 'success' : 'accent'} weight={620} show={cur.note !== ''}>{cur.note}</Label>
    </>
  );
}

const CHAIN = [8, 4, 2, 1];
const STAIR = [8, 7, 6, 5, 4, 3, 2, 1];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const r1 = ROUNDS[0]!;
  const values = s === 1 ? Array.from({ length: ROUND_END[0]! + 1 }, (_, k) => k) : s === 2 ? [ROUND_END[0]!, ROUND_END[0]! + 1] : s === 3 ? Array.from({ length: LAST - ROUND_END[0]! }, (_, k) => ROUND_END[0]! + 1 + k) : s === 0 ? [0] : [LAST];
  const U = 46;
  return (
    <>
      <SceneTitle sub="partition like quick sort, then keep only the side with index k">Quickselect</SceneTitle>
      <Place show={s <= 3}>
        <Label x={500} y={150} size="sm" tone="ink" show={s === 0}>3rd largest of 7 values = the value at index 7 - 3 = 4 after sorting</Label>
        <Sweep values={values} duration={s === 1 ? 7.5 : s === 3 ? 4 : 1.2} delay={0.4} ease="inOut">
          {(v) => <Row v={v} />}
        </Sweep>
        <Label x={500} y={560} size="sm" tone="warning" weight={620} show={s === 2}>{`p = ${r1.p} < k = ${K}: the answer is on the right`}</Label>
        <Label x={500} y={605} size="sm" tone="muted" show={s === 2}>the left side is never looked at again</Label>
        <Label x={500} y={570} size="md" mono tone="success" weight={650} show={s === 3}>{`p = k: the 3rd largest is ${ANSWER}`}</Label>
      </Place>

      <Place show={s === 4 || s === 5}>
        <Label x={250} y={170} size="sm" tone="success" weight={620}>pivot halves the range</Label>
        {CHAIN.map((size, L) => (
          <Box key={`c-${L}`} x={66 + (size * U) / 2} y={225 + L * 60} w={size * U - 6} h={46} label={String(size)} labelSize="sm" mono tone="success" fill="soft" delay={L * 0.35} />
        ))}
        <Label x={250} y={490} size="sm" tone="ink">n + n/2 + n/4 + … &lt; 2n</Label>
        <Label x={250} y={535} size="md" mono tone="success" weight={650}>O(n) average</Label>
        <Place show={s === 5}>
          <Label x={745} y={170} size="sm" tone="danger" weight={620}>pivot always the min or max</Label>
          {STAIR.map((size, L) => (
            <Box key={`b-${L}`} x={560 + (size * U) / 2} y={215 + L * 40} w={size * U - 6} h={32} label={String(size)} labelSize="xs" mono tone="danger" fill="soft" delay={L * 0.2} />
          ))}
          <Label x={745} y={560} size="sm" tone="ink">n + (n-1) + … + 1</Label>
          <Label x={745} y={605} size="md" mono tone="danger" weight={650}>O(n²) worst</Label>
          <Label x={500} y={680} size="sm" tone="accent" weight={620}>random pivot: the worst case becomes very unlikely</Label>
        </Place>
        <Label x={500} y={640} size="xs" tone="faint" show={s === 4}>range sizes for n = 8 (illustrative)</Label>
      </Place>

      <Place show={s >= 6}>
        <Table
          x={50}
          y={190}
          colW={[245, 330, 320]}
          rowH={56}
          columns={['', 'quickselect', 'heap of size k']}
          rows={[
            ['time', 'O(n) avg, O(n²) worst', 'O(n log k) always'],
            ['extra space', 'O(1), in place', 'O(k)'],
            ['input array', 'reordered', 'left unchanged'],
            ['streaming data', 'no, needs all of it', 'yes'],
          ]}
          highlightCols={s === 6 ? { 1: 'accent', 2: 'info' } : {}}
        />
        <Label x={500} y={545} size="sm" tone="muted" wrap={860}>heap: a structure that hands back its smallest item quickly (taught later)</Label>
        <Label x={500} y={630} size="sm" tone="ink" weight={620} wrap={860} show={s === 7}>partition · keep only the side holding index k · O(n) average</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Partition, then keep only one side',
  steps: [
    { caption: 'Find the **3rd largest** of `[7, 2, 9, 4, 1, 8, 5]`. After sorting it would sit at index 7 - 3 = **4**. Sorting everything costs O(n log n), but we only need **one position**: which value belongs at index 4?', duration: 11500 },
    { caption: 'Partition exactly like quick sort, with the last value 5 as pivot. Smaller values move left, and the pivot lands at its **final index**, 3.', duration: 11000 },
    { caption: 'Index 3 is not 4. Since 3 < 4, the value we want is somewhere on the **right**. The left side is thrown away for good. Quick sort would sort both sides; **quickselect keeps only one**.', duration: 11000 },
    {
      caption: 'Partition just `[9, 8, 7]` around 7. Nothing is smaller, so 7 lands at index 4: exactly the target. The **3rd largest is 7**, and most of the array was never sorted.',
      duration: 11000,
      checkpoint: {
        prompt: 'Only [9, 8, 7] (indices 4–6) is left, and the pivot is 7. At which index does 7 land?',
        options: ['Index 4: the target, so we are done', 'Index 6: it stays at the end', 'Index 5: the middle'],
        answer: 0,
        explanation: 'Neither 9 nor 8 is smaller than 7, so no value moves left and the pivot swaps into the first slot of the range, index 4. That is k, so 7 is the answer.',
      },
    },
    { caption: 'Cost: each round partitions only the side that is left. If the pivot roughly halves it, the work is n + n/2 + n/4 + … which is **less than 2n**. So quickselect is **O(n) on average**, faster than sorting.', duration: 11500 },
    { caption: 'Worst case: if every pivot is the smallest or largest value, each round removes just one item: n + (n - 1) + … = **O(n²)**. A **random pivot** makes that very unlikely.', duration: 10500 },
    { caption: 'The usual follow-up: **heap or quickselect?** A heap of the k largest values costs O(n log k) every time, keeps the input unchanged and works on streaming data. Quickselect is faster on average but reorders the array and has an O(n²) worst case.', duration: 13000 },
    { caption: 'Interview answer: quickselect partitions around a pivot, then continues only into the side that contains index k. Average O(n), because the work shrinks like n + n/2 + …; worst case O(n²), made unlikely by a random pivot. A heap gives O(n log k) guaranteed and handles streams.', duration: 12500 },
  ],
  Scene,
});
