'use client';
import { Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: numbers ink · current number accent · the two kept values success · ignored / wrong danger
 */

const CODE = 'def top_two(nums):\n    first = second = float("-inf")\n    for x in nums:\n        if x > first:\n            first, second = x, first\n        elif second < x < first:\n            second = x\n    return first, second';
const NUMS = [12, 30, 7, 25, 30];
const X = 60;
const NY = 525;
const PX = 665;
const PY = 235;
const PC = 130;
const PG = 20;
const podX = (k: number) => cellX(PX, k, PC, PG);
/** [first, second] after each step. */
const TOP: Record<number, [string, string]> = { 0: ['-inf', '-inf '], 2: ['12', '-inf'], 3: ['30', '12'], 5: ['30', '25'] };
const MSG: Record<number, string> = {
  0: '',
  2: '12 > -inf: a new largest',
  3: '30 > 12: a new largest, and 12 moves to second',
  4: '7 is below 12: change nothing',
  5: '25 is between 12 and 30: a new second',
  6: '30 equals first: neither test is true',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const running = c.during(2, 6);
  const i = s - 2;
  const x = NUMS[i] ?? 0;
  const top = c.pick(TOP);
  const skip = s === 4 || s === 6;
  const target = s === 5 ? 1 : 0;
  const trap = s === 8;
  const end = s >= 7;
  const podHl: Record<number, Tone> = end ? { 0: 'success', 1: 'success' } : running && !skip ? { [target]: 'success' } : {};
  const numHl: Record<number, Tone> = running ? { [i]: 'accent' } : trap ? { 1: 'danger', 4: 'danger' } : end ? { 1: 'success', 3: 'success', 4: 'success' } : {};

  return (
    <>
      <SceneTitle sub="two different values, one pass, no sorting">Largest and second largest</SceneTitle>
      <CodeBlock
        x={40} y={125} w={590} lineH={33} code={CODE} focus
        highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3, 4, 5], 4: [3, 4, 6], 5: [3, 6, 7], 6: [3, 4, 6], 7: [8], 8: [] })}
        highlightTone={s === 7 ? 'success' : 'accent'}
      />

      <Label x={podX(0)} y={148} size="sm" mono tone="muted" show={s >= 1}>first</Label>
      <Label x={podX(1)} y={148} size="sm" mono tone="muted" show={s >= 1}>second</Label>
      <Cells values={top.map((v) => v.trim())} keys={top} x={PX} y={PY} cell={PC} gap={PG} indices={false} highlight={podHl} show={s >= 1} stagger={0} delay={s === 1 ? 1 : 1.5} />
      <Cells values={NUMS} x={X} y={NY} label="nums" indices={false} highlight={numHl} dim={running ? NUMS.map((_, k) => k).filter((k) => k < i) : []} />
      {running && (
        <Travel
          key={`t${s}`}
          path={[[cellX(X, i), NY], [podX(skip ? (s === 4 ? 1 : 0) : target), skip ? PY + 90 : PY]]}
          label={String(x)} tone={skip ? 'muted' : 'accent'} delay={0.5} duration={1.1} absorb
        />
      )}

      <Label key={`m${s}`} x={500} y={NY} anchor="start" size="sm" tone={skip ? 'muted' : 'success'} wrap={450} show={running} delay={0.5}>{c.pick(MSG)}</Label>
      <Label x={500} y={NY} anchor="start" size="md" mono tone="success" weight={650} show={end}>(30, 25)</Label>
      <Label x={60} y={630} anchor="start" size="sm" mono tone="danger" show={trap} delay={0.4}>{'sorted(nums) → [7, 12, 25, 30, 30]'}</Label>
      <Label x={60} y={685} anchor="start" size="sm" mono tone="danger" show={trap} delay={0.9}>{'sorted(nums)[-2] → 30, not 25'}</Label>
      <Label x={60} y={630} anchor="start" size="sm" tone="success" show={s >= 9}>one pass: O(n) time, O(1) extra space</Label>
      <Label x={60} y={685} anchor="start" size="sm" tone="muted" show={s >= 9} delay={0.3}>[9, 9, 9] has no second value: second stays -inf</Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the largest and second-largest numbers',
  steps: [
    { caption: 'Find the largest and the second-largest **different** values. 30 appears twice but counts once, so the answer is 30 and 25.', duration: 8000 },
    { caption: 'Keep two variables. Both start at `-inf`, minus infinity, which is smaller than every other number. So any real number will beat it.' },
    { caption: '12 is larger than `first`, so it takes first place. The old first moves to `second`.', duration: 6500 },
    {
      caption: '30 beats 12. Line 5 does two things at once: 30 becomes `first`, and the old champion **12 slides to second**.',
      checkpoint: {
        prompt: 'first is 12 and second is -inf. The next number is 30. What are first and second afterwards?',
        options: ['30 and -inf', '30 and 12', '12 and 30'],
        answer: 1,
        explanation: 'first, second = x, first stores 30 in first and the old first, 12, in second.',
      },
    },
    { caption: '7 is smaller than both. Neither test is true, so nothing changes.', duration: 5500 },
    { caption: '25 does not beat 30, but it is larger than 12. It takes **second** place, and 12 is dropped.', duration: 6500 },
    { caption: 'Another 30. It is not larger than `first`, and `x < first` is false because they are equal. The repeat is ignored, as it should be.', duration: 8500 },
    { caption: 'The list is finished. Return **(30, 25)**.', duration: 4500 },
    { caption: 'The trap: sorting and taking the item before the last. Because 30 appears twice, `sorted(nums)[-2]` is **30** again. Use `sorted(set(nums))[-2]` if you sort.', duration: 10000 },
    { caption: 'In the interview: one pass is **O(n)** for n numbers, while sorting is O(n log n). Ask what to return when there is **no second value**, as in `[9, 9, 9]`.' },
  ],
  Scene,
});
