'use client';
import { Box, Cells, CodeBlock, Counter, Highlight, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   right edge (expands) accent · left edge (shrinks) info
 *   window while valid success · rule broken danger
 *   letters that already left the window faint (dimmed)
 */

const S = 'abcbde'.split('');
const CODE = `def longest_unique(s):
    seen = set()
    left = best = 0
    for right, ch in enumerate(s):
        while ch in seen:
            seen.remove(s[left])
            left += 1
        seen.add(ch)
        best = max(best, right - left + 1)
    return best`;

// Window state per step: left, right (-1 = nothing read yet), best so far.
const STATE: Record<number, { l: number; r: number; best: number }> = {
  0: { l: 0, r: -1, best: 0 },
  1: { l: 0, r: 0, best: 1 },
  2: { l: 0, r: 2, best: 3 },
  3: { l: 0, r: 3, best: 3 },
  4: { l: 2, r: 3, best: 3 },
  5: { l: 2, r: 4, best: 3 },
  6: { l: 2, r: 5, best: 4 },
  7: { l: 2, r: 5, best: 4 },
  8: { l: 2, r: 5, best: 4 },
};
const LINES: Record<number, number[]> = { 0: [], 1: [8, 9], 3: [5], 4: [6, 7], 5: [8, 9], 7: [4, 5], 8: [] };

const CELL = 80;
const GAP = 10;
const AX = 235;
const AY = 620;
const cx = (i: number) => cellX(AX, i, CELL, GAP);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const { l, r, best } = c.pick(STATE);
  const broken = s === 3;
  const winTone: Tone = broken ? 'danger' : 'success';
  // the set holds the window's letters; on the broken step the new b is not added yet
  const inSet = r < 0 ? [] : S.slice(l, broken ? r : r + 1);
  const hl: Record<number, Tone> = {};
  for (let i = l; i <= r; i++) hl[i] = winTone;
  if (broken) {
    hl[1] = 'danger';
    hl[3] = 'danger';
  }
  if (r >= 0 && s !== 3 && s < 7) hl[r] = 'accent';
  const dim = S.map((_, i) => i).filter((i) => i < l);
  const len = r < 0 ? 0 : broken ? r - l : r - l + 1;

  return (
    <>
      <SceneTitle sub="right expands, left shrinks when the rule breaks">Variable-size sliding window</SceneTitle>
      <CodeBlock code={CODE} x={30} y={135} w={620} lineH={32} highlight={c.pick(LINES)} focus={s >= 1 && s <= 7} />

      <Box x={830} y={200} w={260} h={70} tag="seen: letters inside" mono label={`{${inSet.join(', ')}}`} labelSize="md" tone={broken ? 'danger' : 'success'} fill="soft" />
      <Box x={765} y={330} w={120} h={70} tag="length" mono label={String(len)} labelSize="md" tone="muted" fill="surface" />
      <Box x={895} y={330} w={120} h={70} tag="best" mono label={String(best)} labelSize="md" tone="accent" fill="soft" glow={s === 6} />
      <Label x={830} y={420} size="sm" tone="danger" weight={620} wrap={260} show={broken}>b is already inside: rule broken</Label>
      <Label x={830} y={420} size="sm" tone="info" weight={620} wrap={260} show={s === 4}>a and b leave from the left</Label>

      <Highlight x={(cx(l) + cx(Math.max(r, l))) / 2} y={AY} w={(Math.max(r, l) - l + 1) * (CELL + GAP) + 14} h={CELL + 22} tone={winTone} show={r >= 0} />
      <Cells values={S} x={AX} y={AY} cell={CELL} gap={GAP} highlight={hl} dim={dim} indices={false} label="s" />
      <Pointer x={cx(Math.max(r, 0))} y={AY - CELL / 2 - 8} dir="down" label="right" tone="accent" show={r >= 0} />
      <Pointer x={cx(l)} y={AY + CELL / 2 + 18} dir="up" length={30} label="left" tone="info" show={r >= 0} />

      <Counter x={765} y={425} value={s >= 7 ? 6 : 0} size="lg" tone="accent" label="right moves" show={s === 7} />
      <Counter x={895} y={425} value={s >= 7 ? 2 : 0} size="lg" tone="info" label="left moves" show={s === 7} delay={0.4} />
    </>
  );
}

export default defineChapter({
  title: 'Expand and shrink',
  steps: [
    { caption: 'Find the longest stretch of `"abcbde"` with **no repeated letter**. Trying every substring is O(n²) or worse. Instead keep a **window** from `left` to `right` and a set of the letters inside it.', duration: 10000 },
    { caption: '**Expand:** `right` reads `a`. It is not in the set, so add it. The window is `a`, length 1, and the best so far is 1.', duration: 8000 },
    { caption: '`right` keeps expanding: `b` and `c` are new too. The window `abc` has length 3, so best becomes 3.', duration: 8000 },
    { caption: '`right` reads `b`, but `b` is already in the set. The rule "no repeats" is **broken**. The window must shrink from the left until the old `b` is gone.', duration: 9500 },
    {
      caption: '**Shrink:** remove `a` and move `left` on; `b` is still inside, so remove `b` too. Now the old `b` is out, add the new one. The window is `cb`.',
      duration: 10500,
      checkpoint: { prompt: 'The window is `abc` and another `b` arrives. How many letters must leave from the left?', options: ['One: just a', 'Two: a, then the old b', 'All three: start again'], answer: 1, explanation: 'Shrink only until the rule holds again. After a leaves, the old b is still inside, so it leaves too; c can stay.' },
    },
    { caption: 'Expand again: `d` is new. The window `cbd` has length 3, which only ties the best.', duration: 7000 },
    { caption: '`e` is new as well. The window `cbde` has length **4**, a new best. The scan has reached the end: the answer is 4.', duration: 8500 },
    { caption: 'There is a `while` inside the `for`, yet it is O(n). `right` moved 6 times and `left` only 2. Neither ever moves back, so each letter enters once and leaves at most once: at most 2n moves.', duration: 11000 },
    { caption: 'Interview answer: two indices that only move forward. Right expands the window; while a rule is broken, left shrinks it; then record the answer, length `right - left + 1`. Each item enters and leaves once, so it is O(n).', duration: 11000 },
  ],
  Scene,
});
