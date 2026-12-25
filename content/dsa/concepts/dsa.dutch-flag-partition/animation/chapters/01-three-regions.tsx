'use client';
import { Brace, Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   0s region and lo    info
 *   1s region           muted
 *   unchecked region    ink
 *   2s region and hi    warning
 *   mid (being checked) accent
 *   sorted result       success
 */

const START = [2, 0, 2, 1, 1, 0];
const N = START.length;
const CODE = `lo, mid, hi = 0, 0, len(a) - 1
while mid <= hi:
    if a[mid] == 0:
        a[lo], a[mid] = a[mid], a[lo]
        lo += 1; mid += 1
    elif a[mid] == 1:
        mid += 1
    else:
        a[mid], a[hi] = a[hi], a[mid]
        hi -= 1`;

// The pass, computed: state before any step, then after each step (with keys so swaps move).
type S = { arr: number[]; keys: string[]; lo: number; mid: number; hi: number; saw: number | null };
const STATES: S[] = [];
{
  const a = [...START];
  const k = START.map((_, x) => `k${x}`);
  let lo = 0;
  let mid = 0;
  let hi = N - 1;
  STATES.push({ arr: [...a], keys: [...k], lo, mid, hi, saw: null });
  const swap = (x: number, y: number) => {
    [a[x], a[y]] = [a[y]!, a[x]!];
    [k[x], k[y]] = [k[y]!, k[x]!];
  };
  while (mid <= hi) {
    const saw = a[mid]!;
    if (saw === 0) {
      swap(lo, mid);
      lo++;
      mid++;
    } else if (saw === 1) mid++;
    else {
      swap(mid, hi);
      hi--;
    }
    STATES.push({ arr: [...a], keys: [...k], lo, mid, hi, saw });
  }
}
const STEPS = STATES.length - 1; // 6

const AX = 266;
const AY = 250;
const CELL = 72;
const GAP = 6;
const cx = (i: number) => cellX(AX, i, CELL, GAP);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  // steps 2..7 perform pass steps 1..6
  const k = s <= 1 ? 0 : Math.min(s - 1, STEPS);
  const st = STATES[k]!;
  const done = st.mid > st.hi;
  const hl: Record<number, Tone> = {};
  for (let x = 0; x < N; x++) {
    if (s === 0) continue;
    if (done && s >= 7) hl[x] = 'success';
    else if (x < st.lo) hl[x] = 'info';
    else if (x < st.mid) hl[x] = 'muted';
    else if (x > st.hi) hl[x] = 'warning';
  }
  if (!done && s >= 1) hl[st.mid] = 'accent';
  const lines = st.saw === null ? [] : st.saw === 0 ? [3, 4, 5] : st.saw === 1 ? [6, 7] : [8, 9, 10];
  const tracing = s >= 2 && s <= 7;
  const verdict =
    st.saw === 0 ? 'saw 0: swap with a[lo], lo and mid move on' : st.saw === 1 ? 'saw 1: already in place, mid moves on' : 'saw 2: swap with a[hi], hi moves back, mid stays';
  const edge = (i: number) => AX + i * (CELL + GAP);
  const region = (from: number, to: number, label: string, tone: Tone) =>
    to > from ? <Brace key={label} x1={edge(from) + 2} x2={edge(to) - GAP - 2} y={AY + 112} label={label} tone={tone} /> : null;

  return (
    <>
      <SceneTitle sub="three pointers, four regions, one pass">Dutch national flag</SceneTitle>
      <CodeBlock code={CODE} x={30} y={430} w={590} lineH={28} highlight={tracing ? lines : s === 1 ? [1] : []} focus={tracing || s === 1} />

      <Cells values={st.arr} keys={st.keys} x={AX} y={AY} cell={CELL} gap={GAP} highlight={hl} indices={false} />
      <Pointer x={cx(Math.min(st.lo, N - 1))} y={AY - 38} dir="down" label="lo" tone="info" length={26} show={s >= 1 && !(s >= 8)} />
      <Pointer x={cx(Math.max(st.hi, 0))} y={AY - 38} dir="down" label="hi" tone="warning" length={26} show={s >= 1 && st.hi !== st.lo && s < 8} />
      <Pointer x={cx(Math.min(st.mid, N - 1))} y={AY + 38} label="mid" tone="accent" length={26} show={s >= 1 && s < 8 && !done} />

      {s >= 1 && s < 8 && !done && (
        <>
          {region(0, st.lo, '0s', 'info')}
          {region(st.lo, st.mid, '1s', 'muted')}
          {region(st.mid, st.hi + 1, '?', 'ink')}
          {region(st.hi + 1, N, '2s', 'warning')}
        </>
      )}

      <Label x={815} y={500} size="sm" tone="muted" wrap={330} show={s === 0}>only 0s, 1s and 2s: sort in one pass, in place</Label>
      <Label x={650} y={540} anchor="start" size="sm" mono tone="muted" lineHeight={1.5} show={s === 1} delay={0.4}>{'always true:\na[:lo]       all 0\na[lo:mid]    all 1\na[mid:hi+1]  unchecked\na[hi+1:]     all 2'}</Label>
      <Label x={815} y={540} size="sm" wrap={330} tone={st.saw === 2 ? 'warning' : st.saw === 0 ? 'info' : 'muted'} weight={620} show={tracing && !done} key={`v${k}`} delay={0.3}>{verdict}</Label>
      <Label x={815} y={540} size="sm" wrap={330} tone="success" weight={620} show={s === 7}>mid passed hi: nothing unchecked is left. Sorted.</Label>
      <Label x={815} y={540} size="sm" tone="success" weight={620} wrap={330} show={s >= 8}>each step moves mid forward or hi back: at most n steps, O(n) time, O(1) space</Label>
      <Label x={815} y={680} size="sm" mono tone="muted" show={s >= 2 && s < 8}>{`lo=${st.lo}  mid=${st.mid}  hi=${st.hi}`}</Label>
    </>
  );
}

export default defineChapter({
  title: 'Three pointers, four regions',
  steps: [
    { caption: 'Sort an array that holds only **0s, 1s and 2s**, in place and in **one pass**. Counting them first would take two passes. Three pointers can do it in one.', duration: 8500 },
    { caption: 'The pointers split the array into four regions: 0s before `lo`, 1s from `lo` up to `mid`, **unchecked** from `mid` to `hi`, and 2s after `hi`. At the start everything is unchecked.', duration: 12000 },
    {
      caption: '`a[mid]` is 2, so swap it with `a[hi]` and move `hi` back: the 2 joins the 2s. `mid` **stays**, because the 0 that just arrived from the end has not been checked yet.',
      duration: 12000,
      checkpoint: {
        prompt: 'mid sees a 2 and swaps it with a[hi], then hi moves back. Why doesn\'t mid move forward too?',
        options: ['The value that came from hi has not been checked yet', 'mid only ever moves on a 1', 'It would go out of the array'],
        answer: 0,
        explanation: 'The item swapped in from position hi was in the unchecked region. It could be a 0, 1 or 2, so mid must look at it next.',
      },
    },
    { caption: '`a[mid]` is 0: swap it with `a[lo]` (here the same slot) and move both `lo` and `mid` forward. The 0s region grows.', duration: 9000 },
    { caption: 'Another 0: same move. `a[:2]` is now all 0s.', duration: 6000 },
    { caption: '`a[mid]` is 2 again: swap it with `a[hi]`. The 1 from position 4 comes forward, and `hi` moves back. `mid` stays to check that 1.', duration: 10000 },
    { caption: '`a[mid]` is 1: it already belongs in the 1s region, so only `mid` moves forward.', duration: 7000 },
    { caption: 'One more 1, `mid` moves on, and now `mid` is past `hi`: nothing unchecked is left. The array is `[0, 0, 1, 1, 2, 2]`.', duration: 9000 },
    { caption: 'Every step moves `mid` forward or `hi` back, so the unchecked region shrinks by one each time. At most n steps: **O(n)** time, **O(1)** extra space, one pass.', duration: 10000 },
    { caption: 'Interview answer: three pointers keep four regions, 0s before lo, 1s from lo to mid, unchecked from mid to hi, 2s after hi. A 0 swaps to lo, a 1 stays, a 2 swaps to hi without moving mid. One pass, O(n), O(1) space.', duration: 12000 },
  ],
  Scene,
});
