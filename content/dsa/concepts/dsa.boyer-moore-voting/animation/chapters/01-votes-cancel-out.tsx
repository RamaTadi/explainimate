'use client';
import { Arrow, Box, Cells, Label, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the value being read accent · votes still counted for the candidate success
 *   cancelled pairs danger (then dimmed) · the candidate box info
 */

const A = [2, 2, 1, 1, 1, 2, 2];

// Voting over the first `upto` items; also records which index cancelled which.
function run(upto: number) {
  let candidate: number | null = null;
  let count = 0;
  const alive: number[] = []; // indices whose vote currently stands for the candidate
  const pairs: [number, number][] = [];
  for (let i = 0; i < upto; i++) {
    const x = A[i]!;
    if (count === 0) candidate = x;
    if (x === candidate) {
      count++;
      alive.push(i);
    } else {
      count--;
      pairs.push([alive.pop()!, i]);
    }
  }
  return { candidate, count, alive, pairs };
}

// step -> items read
const UPTO: Record<number, number> = { 0: 0, 1: 0, 2: 2, 3: 4, 4: 5, 5: 6, 6: 7 };
// step -> items read on the previous step (to know which are new)
const PREV: Record<number, number> = { 0: 0, 2: 0, 3: 2, 4: 4, 5: 5, 6: 6 };

const CELL = 84;
const GAP = 20;
const X = 146;
const Y = 430;
const cx = (i: number) => cellX(X, i, CELL, GAP);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const upto = c.pick(UPTO);
  const prev = c.pick(PREV);
  const { candidate, count, alive, pairs } = run(upto);
  const hl: Record<number, Tone> = {};
  const cancelled = new Set(pairs.flat());
  for (let i = 0; i < upto; i++) {
    if (alive.includes(i)) hl[i] = 'success';
    else if (cancelled.has(i)) hl[i] = 'danger';
  }
  for (let i = prev; i < upto && s <= 6; i++) if (!cancelled.has(i) || pairs.some(([, b]) => b === i)) hl[i] = hl[i] === 'danger' ? 'danger' : 'accent';
  const dim = [...cancelled].filter((i) => !pairs.some(([a, b]) => (a === i || b === i) && b >= prev));

  return (
    <>
      <SceneTitle sub="the value that appears more than half the time">Majority element: Boyer-Moore voting</SceneTitle>
      <Label x={500} y={200} size="sm" tone="muted" show={s >= 2}>count 0 → take x as candidate · x = candidate → +1 · otherwise −1</Label>

      <Cells values={A} x={X} y={Y} cell={CELL} gap={GAP} highlight={hl} dim={s >= 7 ? [] : dim} />
      {pairs.map(([a, b]) => (
        <Arrow key={`p${a}-${b}`} from={[cx(a), Y - CELL / 2 - 8]} to={[cx(b), Y - CELL / 2 - 8]} bend={-0.45} head="none" tone="danger" draw label="cancel" labelSize="xs" />
      ))}

      <Box x={400} y={620} w={200} h={80} tag="candidate" mono label={candidate === null ? '–' : String(candidate)} labelSize="lg" tone="info" fill="soft" glow={s === 6} show={s >= 2} />
      <Box x={620} y={620} w={160} h={80} tag="count" mono label={String(count)} labelSize="lg" tone={count === 0 ? 'danger' : 'success'} fill="soft" show={s >= 2} />

      <Label x={500} y={600} size="sm" tone="muted" wrap={760} show={s === 0}>a hash map of counts works, but needs O(n) extra memory</Label>
      <Label x={500} y={600} size="sm" tone="success" weight={620} wrap={760} show={s === 1}>2 has 4 votes, everything else 3: pairs of different votes cancel, 2 survives</Label>
      <Label x={500} y={720} size="sm" tone="warning" weight={620} show={s === 7}>no majority guaranteed? count the candidate in a second pass</Label>
    </>
  );
}

export default defineChapter({
  title: 'Votes cancel out',
  steps: [
    { caption: 'In `[2, 2, 1, 1, 1, 2, 2]`, which value appears **more than half** the time? That is the **majority element**. Counting with a hash map works but needs O(n) memory. Two variables are enough.', duration: 10500 },
    { caption: 'Think of each item as a vote. Pair each vote with a vote for a **different** value and cancel both. The majority has more votes than everyone else together, so it cannot be cancelled completely.', duration: 11000 },
    { caption: 'In one pass keep a **candidate** and a **count**. Read 2: count is 0, so 2 becomes the candidate, count 1. Read 2 again: it matches, count 2.', duration: 9500 },
    { caption: 'Read 1: different, so it cancels one vote for 2, count 1. Read the next 1: it cancels the other, count 0. Both pairs are thrown away.', duration: 9500 },
    { caption: 'Read 1 with count 0: it becomes the new candidate, count 1. The candidate can change on the way; what matters is who survives at the end.', duration: 9000 },
    { caption: 'Read 2: different from the candidate 1, so they cancel. Count 0 again.', duration: 6500 },
    {
      caption: 'Read the last 2 with count 0: it becomes the candidate with count 1. The scan is over, and the survivor **2** is the majority: it appears 4 times out of 7.',
      duration: 10000,
      checkpoint: { prompt: 'The count is 0 and the last value, 2, arrives. What happens?', options: ['2 becomes the candidate with count 1', 'The candidate stays 1 and the count becomes −1', 'The answer is "no majority"'], answer: 0, explanation: 'At count 0 the current value always takes over as candidate, then it counts its own vote: candidate 2, count 1.' },
    },
    { caption: 'One pass, O(n) time, and only two variables, O(1) space. The guarantee holds only if a majority exists: for `[1, 2, 3]` it still returns 3. If the input does not promise one, count the candidate in a **second pass**.', duration: 11500 },
    { caption: 'Interview answer: keep a candidate and a count. Matching values add a vote, different values cancel one, and at zero the next value takes over. The majority cannot be cancelled out, so it survives: O(n) time, O(1) space.', duration: 10500 },
  ],
  Scene,
});
