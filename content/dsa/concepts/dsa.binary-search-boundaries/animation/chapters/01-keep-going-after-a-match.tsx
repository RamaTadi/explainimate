'use client';
import { Box, Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the range [lo, hi]           info (lo / hi pointers)
 *   the middle being compared    accent
 *   the best match so far (ans)  success
 *   true / false answers         success / faint
 *   overflow bug                 danger
 */

const A = [1, 3, 3, 3, 5, 8, 9];
const X = 3;
const FIRST = `def first(a, x):
    lo, hi, ans = 0, len(a) - 1, -1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            ans = mid
            hi = mid - 1  # go left
        elif a[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return ans`;
const LAST = FIRST.replace('def first', 'def last').replace('hi = mid - 1  # go left', 'lo = mid + 1  # go right');

const AX = 150;
const AY = 230;
const CELL = 64;
const GAP = 6;
const cx = (i: number) => cellX(AX, i, CELL, GAP);

type St = { lo: number; hi: number; mid?: number; ans: number; lines: number[]; note: string };
const ST: Record<number, St> = {
  0: { lo: 0, hi: 6, mid: 3, ans: -1, lines: [], note: 'plain binary search hits a[3] = 3 and stops. But 3 is also at 1 and 2.' },
  1: { lo: 0, hi: 2, mid: 3, ans: 3, lines: [5, 6, 7], note: 'a[3] = 3: remember ans = 3, then keep looking left: hi = 2' },
  2: { lo: 0, hi: 0, mid: 1, ans: 1, lines: [4, 5, 6, 7], note: 'mid = 1, a[1] = 3: a better match. ans = 1, hi = 0' },
  3: { lo: 1, hi: 0, mid: 0, ans: 1, lines: [8, 9, 12], note: 'a[0] = 1 < 3: lo = 1. Now lo > hi, so stop: return ans = 1' },
  4: { lo: 4, hi: 3, mid: 4, ans: 3, lines: [7], note: 'mid 3 is a 3 (ans 3, go right), mid 5 is 8 and mid 4 is 5 (go left). Stop: last = 3' },
};

const GE = A.map((v) => v >= X); // lower bound: first true
const GT = A.map((v) => v > X); // upper bound: first true
const LOWER = GE.indexOf(true); // 1
const UPPER = GT.indexOf(true); // 4

function Strip({ y, flags, label, mark, markLabel, delay }: { y: number; flags: boolean[]; label: string; mark: number; markLabel: string; delay: number }) {
  return (
    <>
      <Label x={AX - 20} y={y} anchor="end" size="sm" mono tone="muted" delay={delay}>{label}</Label>
      <Cells values={flags.map((f) => (f ? 'T' : 'F'))} x={AX} y={y} cell={CELL} gap={GAP} indices={false} highlight={Object.fromEntries(flags.map((f, i) => [i, (i === mark ? 'accent' : f ? 'success' : 'faint') as Tone]))} delay={delay} stagger={0.06} />
      <Label x={cx(flags.length - 1) + 60} y={y} anchor="start" size="sm" tone="accent" delay={delay + 0.6}>{markLabel}</Label>
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = s <= 4 ? ST[s]! : undefined;
  const hl: Record<number, Tone> = {};
  if (st) {
    if (s === 0) [1, 2, 3].forEach((i) => (hl[i] = 'info'));
    if (st.ans >= 0) hl[st.ans] = 'success';
    if (st.mid !== undefined && st.mid !== st.ans) hl[st.mid] = 'accent';
  }
  const dim = st && s >= 1 ? A.map((_, i) => i).filter((i) => (i < st.lo || i > st.hi) && i !== st.ans) : [];
  const lohiShown = !!st && s >= 1 && st.lo <= st.hi;

  return (
    <>
      <SceneTitle sub="with duplicates, don't stop at the first match you hit">First and last occurrence</SceneTitle>

      <Cells values={A} x={AX} y={AY} cell={CELL} gap={GAP} highlight={s >= 5 ? { [LOWER]: 'info', [LOWER + 1]: 'info', [LOWER + 2]: 'info' } : hl} dim={dim} show={s <= 6} />
      <Label x={AX - 20} y={AY} anchor="end" size="sm" mono tone="muted" show={s <= 6}>a</Label>
      <Label x={680} y={AY} anchor="start" size="sm" mono tone="muted" show={s <= 6}>{`x = ${X}`}</Label>

      {st?.mid !== undefined && <Pointer x={cx(st.mid)} y={AY - 40} dir="down" label="mid" tone="accent" length={30} />}
      {lohiShown && st.lo !== st.hi && <Pointer key="lo" x={cx(st.lo)} y={AY + 62} dir="up" label="lo" tone="info" length={34} />}
      {lohiShown && st.lo !== st.hi && <Pointer key="hi" x={cx(st.hi)} y={AY + 62} dir="up" label="hi" tone="info" length={34} />}
      {lohiShown && st.lo === st.hi && <Pointer key="lohi" x={cx(st.lo)} y={AY + 62} dir="up" label="lo = hi" tone="info" length={34} />}

      <CodeBlock key={s >= 4 ? 'last' : 'first'} x={20} y={360} w={590} lineH={30} code={s >= 4 ? LAST : FIRST} highlight={st?.lines ?? []} show={s <= 4} />
      {st && (
        <>
          <Label x={640} y={400} anchor="start" size="md" mono tone="success" show={s >= 1}>{`ans = ${st.ans}`}</Label>
          <Label key={`n${s}`} x={640} y={540} anchor="start" size="sm" tone={s === 0 ? 'info' : 'ink'} wrap={330} delay={0.3}>{st.note}</Label>
          <Label x={640} y={690} anchor="start" size="sm" tone="success" show={s === 3 || s === 4} delay={1}>{s === 3 ? 'first = 1' : 'count = 3 - 1 + 1 = 3'}</Label>
        </>
      )}

      {/* lower and upper bound as a row of true/false answers */}
      {s === 5 && <Strip y={400} flags={GE} label="a[i] >= 3" mark={LOWER} markLabel={`lower bound = ${LOWER}`} delay={0.3} />}
      {s === 5 && <Strip y={520} flags={GT} label="a[i] > 3" mark={UPPER} markLabel={`upper bound = ${UPPER}`} delay={1.4} />}
      <Label x={500} y={630} size="sm" tone="muted" show={s === 5} delay={2.4}>all false, then all true: binary search finds the switch</Label>
      <Label x={500} y={680} size="sm" mono tone="info" show={s === 5} delay={3}>{`upper - lower = ${UPPER} - ${LOWER} = ${UPPER - LOWER} copies`}</Label>

      {/* overflow-safe middle */}
      <Box x={500} y={410} w={760} h={110} label="mid = (lo + hi) // 2" sub="Java / C++: lo + hi can overflow on huge arrays" labelSize="md" mono tone="danger" fill="soft" show={s === 6} />
      <Box x={500} y={560} w={760} h={110} label="mid = lo + (hi - lo) // 2" sub="same middle, never exceeds hi" labelSize="md" mono tone="success" fill="soft" show={s === 6} delay={0.6} />

      {/* summary */}
      <Box x={500} y={230} w={820} h={84} label="first: on a match, ans = mid, then hi = mid - 1" labelSize="sm" mono tone="success" fill="soft" show={s >= 7} />
      <Box x={500} y={340} w={820} h={84} label="last: on a match, ans = mid, then lo = mid + 1" labelSize="sm" mono tone="success" fill="soft" show={s >= 7} delay={0.3} />
      <Box x={500} y={450} w={820} h={84} label="lower bound: first a[i] >= x · upper: first a[i] > x" labelSize="sm" mono tone="info" fill="soft" show={s >= 7} delay={0.6} />
      <Label x={500} y={560} size="sm" tone="accent" show={s >= 7} delay={0.9}>each is one binary search: O(log n)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Keep going after a match',
  steps: [
    { caption: 'This sorted array has three 3s. Plain binary search checks the middle, finds a 3 at index 3 and stops. But interviewers ask for the **first** and **last** position of 3, and index 3 is neither guaranteed.', duration: 11000 },
    { caption: 'To find the **first** 3, don’t stop at a match. Remember it, ans = 3, and keep looking **left**: hi = mid - 1 = 2. An earlier 3 might be there.', duration: 10000 },
    { caption: 'mid = 1 is another 3, further left: a better answer. ans = 1, and keep looking left: hi = 0.', duration: 8000 },
    {
      caption: 'mid = 0 holds 1, smaller than 3, so lo = 1. Now lo has passed hi, the range is empty, and the search returns ans = **1**: the first 3. The best match was never lost, because ans kept it.',
      duration: 11000,
      checkpoint: { prompt: 'a[0] = 1 is too small, so lo becomes 1 and the loop ends. What does first() return?', options: ['0', '1', '3'], answer: 1, explanation: 'ans always holds the leftmost match seen so far. The last match was at index 1.' },
    },
    { caption: 'For the **last** 3, change one line: on a match keep looking **right**, lo = mid + 1. The search ends with last = 3. Both searches halve the range each step, so they stay **O(log n)**, and the count of 3s is last - first + 1 = 3.', duration: 12500 },
    { caption: 'The same idea has two names. Ask "is a[i] >= 3?" for every index: false, then all true. The first true is the **lower bound**, 1. For "a[i] > 3" the first true is the **upper bound**, 4. Binary search can find the switch point because the answers never go back to false.', duration: 13000 },
    { caption: 'One more boundary bug. In languages with fixed-size integers, such as Java or C++, lo + hi can exceed the largest integer on huge arrays and wrap to a negative index. Write mid = lo + (hi - lo) // 2. Python integers never overflow, but the safe form is a good habit.', duration: 12500 },
    { caption: 'Interview answer: for the first occurrence, record a match and continue left with hi = mid - 1; for the last, continue right with lo = mid + 1. Both stay O(log n). Lower bound is the first index with a[i] >= x, upper bound the first with a[i] > x.', duration: 12000 },
  ],
  Scene,
});
