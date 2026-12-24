'use client';
import { Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: item being checked accent · lo and hi info · found success · nothing left / bug danger
 */

const CODE = 'def binary_search(a, target):\n    lo, hi = 0, len(a) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if a[mid] == target:\n            return mid\n        if a[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1';
const A = [3, 8, 15, 21, 34, 47, 52];
const X = 199;
const CELL = 80;
const Y = 585;
const ax = (i: number) => cellX(X, i, CELL);

interface Frame {
  lo?: number;
  hi?: number;
  mid?: number;
  code: number[];
  note: string;
  tone: Tone;
}
const F: Record<number, Frame> = {
  0: { code: [], note: 'the list is sorted', tone: 'muted' },
  1: { lo: 0, hi: 6, code: [2], note: '34 can be anywhere from index 0 to 6', tone: 'info' },
  2: { lo: 0, hi: 6, mid: 3, code: [3, 4, 5, 7], note: 'a[3] = 21, and 21 < 34: too small', tone: 'accent' },
  3: { lo: 4, hi: 6, code: [8], note: 'drop index 0 to 3: lo = 3 + 1 = 4', tone: 'info' },
  4: { lo: 4, hi: 6, mid: 5, code: [3, 4, 9, 10], note: 'a[5] = 47, and 47 > 34: too big, so hi will be 4', tone: 'accent' },
  5: { lo: 4, hi: 4, mid: 4, code: [3, 4, 5, 6], note: 'a[4] = 34: found, return 4', tone: 'success' },
  6: { lo: 4, hi: 4, mid: 4, code: [3, 4, 7, 8], note: 'a[4] = 34, and 34 < 40: too small, so lo will be 5', tone: 'accent' },
  7: { lo: 5, hi: 4, code: [3, 11], note: 'lo = 5 is past hi = 4: nothing left, return -1', tone: 'danger' },
  8: { lo: 4, hi: 4, code: [3], note: 'with lo < hi the loop stops here, and 34 is never checked', tone: 'danger' },
  9: { code: [], note: 'O(log n): each check halves the range', tone: 'success' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const f = c.pick(F);
  const target = s === 6 || s === 7 ? 40 : 34;
  const dim = f.lo === undefined || f.hi === undefined ? [] : A.map((_, i) => i).filter((i) => i < (f.lo ?? 0) || i > (f.hi ?? 6));
  const highlight: Record<number, Tone> = f.mid !== undefined ? { [f.mid]: s === 5 ? 'success' : 'accent' } : s === 8 ? { 4: 'danger' } : s === 9 ? { 4: 'success' } : {};

  return (
    <>
      <SceneTitle sub="look in the middle, throw away half, repeat">Binary search</SceneTitle>
      <CodeBlock x={40} y={125} w={500} lineH={28} code={CODE} focus highlight={f.code} highlightTone={s === 8 ? 'danger' : 'accent'} />

      <Label x={590} y={160} anchor="start" size="sm" mono tone="muted">target</Label>
      <Label key={`t${target}`} x={720} y={160} anchor="start" size="lg" mono weight={650}>{String(target)}</Label>
      <Label key={`n${s}`} x={590} y={280} anchor="start" size="sm" tone={f.tone} wrap={360} delay={f.mid !== undefined ? 0.7 : 0.2}>{f.note}</Label>

      <Cells values={A} x={X} y={Y} cell={CELL} highlight={highlight} dim={dim} delay={s === 3 || s === 5 || s === 7 ? 0.4 : 0} />
      <Label x={X - 30} y={Y} anchor="end" size="sm" mono tone="muted">a</Label>

      <Pointer label="mid" dir="down" x={ax(f.mid ?? 3)} y={Y - 46} length={26} tone={s === 5 ? 'success' : 'accent'} show={f.mid !== undefined} />
      <Pointer label="lo" x={ax(f.lo ?? 0) - 20} y={Y + 80} length={26} tone="info" show={f.lo !== undefined} />
      <Pointer label="hi" x={ax(f.hi ?? 6) + 20} y={Y + 80} length={26} tone="info" show={f.hi !== undefined} />
    </>
  );
}

export default defineChapter({
  title: 'Binary search in a sorted list',
  steps: [
    { caption: 'Find 34 in this list and return its index. We could check every item from the left, but the list is **sorted**, and that lets us skip most of it.' },
    { caption: '`lo` and `hi` mark the first and last index where 34 could still be. At the start that is the whole list, 0 to 6.' },
    { caption: 'Look at the middle: `mid` = (0 + 6) // 2 = 3, and `a[3]` is 21. That is smaller than 34.', duration: 6500 },
    {
      caption: 'The list is sorted, so everything left of 21 is too small as well. Drop them all: `lo` moves to 4.',
      checkpoint: {
        prompt: 'The middle item, 21, is smaller than 34. Where can 34 still be?',
        options: ['Left of 21', 'Right of 21', 'Either side'],
        answer: 1,
        explanation: 'Sorted means everything to the left is 21 or less, so 34 can only be to the right.',
      },
    },
    { caption: 'New middle: (4 + 6) // 2 = 5, and `a[5]` is 47. That is bigger than 34, so drop 47 and everything right of it.', duration: 7000 },
    { caption: 'Now `hi` is 4, and so is `lo`. One item is left: `a[4]` is **34**. Return 4, after only three checks.', duration: 7000 },
    { caption: 'What if the target is missing? Search for **40**. The first two checks go the same way, and the third finds 34, which is smaller than 40.' },
    { caption: 'So `lo` moves to 5, past `hi` at 4. The range is empty, the loop ends, and the function returns **-1**.' },
    { caption: 'The classic bug is `while lo < hi`. When one item is left, `lo` equals `hi`, and the loop would stop **before checking it**. Searching for 34 would return -1. Use `<=`.' },
    { caption: 'In the interview: each check halves the range, so it is **O(log n)**. A million items need at most 20 checks. It only works on sorted data.' },
  ],
  Scene,
});
