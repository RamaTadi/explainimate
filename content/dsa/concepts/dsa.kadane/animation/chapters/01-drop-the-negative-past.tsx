'use client';
import { Box, Cells, Highlight, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the item being read accent · the current run (subarray ending here) info
 *   a restart (start fresh) warning · the best subarray found success
 */

const A = [-2, 1, -3, 4, -1, 2, 1, -5, 4];

// Kadane over the whole array, keeping cur, best and where the current run starts.
const TRACE: { cur: number; best: number; start: number; restart: boolean; bestL: number; bestR: number }[] = [];
{
  let cur = A[0]!;
  let best = A[0]!;
  let start = 0;
  let bestL = 0;
  let bestR = 0;
  TRACE.push({ cur, best, start, restart: true, bestL, bestR });
  for (let i = 1; i < A.length; i++) {
    const x = A[i]!;
    const restart = x > cur + x;
    if (restart) start = i;
    cur = Math.max(x, cur + x);
    if (cur > best) {
      best = cur;
      bestL = start;
      bestR = i;
    }
    TRACE.push({ cur, best, start, restart, bestL, bestR });
  }
}

// step -> last index read (-1 = none)
const AT: Record<number, number> = { 0: -1, 1: 0, 2: 1, 3: 2, 4: 3, 5: 6, 6: 8, 7: 8 };

const STRIDE = 95;
const BX = (i: number) => 120 + i * STRIDE;
const BASE = 420;
const UNIT = 26;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const at = c.pick(AT);
  const t = at >= 0 ? TRACE[at]! : null;
  const done = s >= 6;
  const runL = done ? t!.bestL : t?.start ?? 0;
  const runR = done ? t!.bestR : at;

  const barTone = (i: number): Tone => {
    if (at < 0) return 'muted';
    if (done) return i >= t!.bestL && i <= t!.bestR ? 'success' : 'faint';
    if (i === at) return TRACE[i]!.restart && i > 0 ? 'warning' : 'accent';
    if (i >= t!.start && i < at) return 'info';
    return i < at ? 'faint' : 'muted';
  };
  const curVals = A.map((_, i) => (i <= at ? TRACE[i]!.cur : null));
  const curHl: Record<number, Tone> = {};
  if (at >= 0 && !done) curHl[at] = TRACE[at]!.restart && at > 0 ? 'warning' : 'accent';
  if (done) curHl[t!.bestR] = 'success';

  return (
    <>
      <SceneTitle sub="largest sum of a run of neighbouring items">Maximum subarray (Kadane)</SceneTitle>
      <Label x={60} y={185} size="sm" mono tone="muted" anchor="start" show={s >= 1}>cur = max(x, cur + x)  ·  best = max(best, cur)</Label>
      <Box x={880} y={225} w={170} h={70} tag="best so far" mono label={t ? String(t.best) : '·'} labelSize="md" tone="success" fill="soft" glow={s === 5 || s === 6} />

      <Highlight x={(BX(runL) + BX(Math.max(runR, runL))) / 2} y={BASE} w={(Math.max(runR, runL) - runL + 1) * STRIDE - 6} h={272} tone={done ? 'success' : 'info'} show={at >= 0} radius={12} />
      <line x1={70} x2={930} y1={BASE} y2={BASE} style={{ stroke: 'var(--c-line)', strokeWidth: 2 }} />
      {A.map((v, i) => (
        <Box key={`b${i}`} x={BX(i)} y={BASE - (v * UNIT) / 2} w={70} h={Math.abs(v) * UNIT} label={String(v)} labelSize="sm" mono tone={barTone(i)} fill="soft" radius={6} />
      ))}

      <Cells values={curVals} x={BX(0) - 36} y={630} cell={72} gap={STRIDE - 72} highlight={curHl} indices={false} label="cur: best sum ending here" />
      <Label x={500} y={712} size="sm" tone="warning" weight={620} show={s === 2 || s === 4}>{s === 2 ? 'start fresh: 1 beats −2 + 1' : 'start fresh: 4 beats −2 + 4'}</Label>
      <Label x={500} y={712} size="sm" tone="success" weight={620} show={s === 6}>answer 6 = 4 − 1 + 2 + 1</Label>
      <Label x={500} y={712} size="sm" tone="muted" show={s === 7}>O(n) time · O(1) space · all negative [−3, −1, −2] → −1, not 0</Label>
      <Label x={500} y={712} size="sm" tone="muted" show={s === 0}>trying every start and end: O(n²)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Drop the negative past',
  steps: [
    { caption: 'Find the largest sum of a **contiguous subarray**, a run of neighbouring items, in `[-2, 1, -3, 4, -1, 2, 1, -5, 4]`. Trying every start and end is O(n²). One pass is enough.', duration: 10000 },
    { caption: 'At each index ask a smaller question: what is the best sum of a run that **ends here**? Call it `cur`. At the first item there is only one run: `cur = -2`, and best = -2.', duration: 10000 },
    {
      caption: 'Read 1. Extending gives -2 + 1 = -1; **starting fresh** gives 1. The negative past only hurts, so start a new run at 1. best = 1.',
      duration: 10000,
      checkpoint: { prompt: 'The best run ending at the previous index sums to −2. The next item is 1. Extend (−2 + 1) or start fresh at 1?', options: ['Extend: −1', 'Start fresh: 1', 'They are equal'], answer: 1, explanation: 'cur = max(x, cur + x) = max(1, −1) = 1. A negative running sum can only drag later sums down, so drop it.' },
    },
    { caption: 'Read -3. Extending gives 1 − 3 = -2, better than -3 alone, so extend. `cur = -2`; best stays 1.', duration: 8000 },
    { caption: 'Read 4. The run so far is negative (-2), so start fresh again: `cur = 4`, and best becomes 4.', duration: 8000 },
    { caption: 'Read -1, 2, 1. The run is positive, so keep extending: `cur` goes 3, 5, 6. Even the -1 is worth carrying, because the run stays positive. best = **6**.', duration: 10000 },
    { caption: 'Read -5 and 4: `cur` drops to 1, then 5, never beating 6. The answer is **6**, from the run `[4, -1, 2, 1]`.', duration: 8500 },
    { caption: 'Each item is read once with two `max` calls: **O(n)** time, and only `cur` and `best` are kept: O(1) space. Start both at the first item, not 0, so an all-negative array returns its largest item.', duration: 10500 },
    { caption: 'Interview answer: track the best sum of a subarray ending at each index, either extending the previous run or starting fresh, whichever is bigger. The answer is the largest such value. O(n) time, O(1) space.', duration: 10000 },
  ],
  Scene,
});
