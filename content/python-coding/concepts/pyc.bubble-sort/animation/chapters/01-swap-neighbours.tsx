'use client';
import { Box, CodeBlock, Label, SceneTitle, Sweep, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the pair being compared info · a swap accent · bars in their final place success · the mistake danger
 */

const CODE = 'def bubble_sort(a):\n    n = len(a)\n    for done in range(n - 1):\n        swapped = False\n        for i in range(n - 1 - done):\n            if a[i] > a[i + 1]:\n                a[i], a[i + 1] = a[i + 1], a[i]\n                swapped = True\n        if not swapped:\n            break\n    return a';
const barX = (i: number) => 100 + i * 104;
const FLOOR = 715;
const barH = (v: number) => 22 + v * 28;
/** The list after each step. */
const AFTER: Record<number, number[]> = { 0: [4, 1, 3, 2, 5], 1: [1, 4, 3, 2, 5], 2: [1, 3, 4, 2, 5], 3: [1, 3, 2, 4, 5], 6: [1, 2, 3, 4, 5] };
const SWAP: Record<number, [number, number]> = { 1: [4, 1], 2: [4, 3], 3: [4, 2], 6: [3, 2] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const list = c.pick(AFTER);
  const running = c.during(1, 7);
  const swap = SWAP[s];
  const i = c.pick({ 0: 0, 2: 1, 3: 2, 4: 3, 5: 0, 6: 1, 7: 0 });
  const pass = c.pick({ 0: 1, 5: 2, 7: 3 });
  const end = s === 8 || s === 10;
  const trap = s === 9;
  const note = c.pick<string>({ 0: '', 1: '4 > 1: swap', 2: '4 > 3: swap', 3: '4 > 2: swap', 4: '4 > 5 is false: leave them', 5: '1 > 3 is false: leave them', 6: '3 > 2: swap', 7: 'no swap in the whole pass: break', 8: '' });
  const tone = (v: number): Tone => {
    if (end || trap) return 'success';
    if (swap?.includes(v)) return 'accent';
    if (v === 5 && s >= 4) return 'success';
    if (v === 4 && s >= 6) return 'success';
    return 'ink';
  };
  const lock = (s === 4 && 1.4) || (s === 6 && 3.4) || 0;

  return (
    <>
      <SceneTitle sub="compare neighbours, swap them if they are the wrong way round">Bubble sort</SceneTitle>
      <CodeBlock x={40} y={125} w={760} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 5, 6, 7, 8], 4: [5, 6], 6: [5, 6, 7, 8], 7: [9, 10], 8: [11], 9: [5], 10: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      {list.map((v) => ({ v, k: list.indexOf(v) })).sort((p, q) => p.v - q.v).map(({ v, k }) => (
        <Box key={v} x={barX(k)} y={FLOOR - barH(v) / 2} w={84} h={barH(v)} mono label={String(v)} tone={lock && ((s === 4 && v === 5) || (s === 6 && v === 4)) ? 'ink' : tone(v)} fill="soft" delay={swap ? 1.1 : 0} />
      ))}
      {s === 4 && <Box key="lock5" x={barX(4)} y={FLOOR - barH(5) / 2} w={84} h={barH(5)} tone="success" fill="soft" delay={lock} />}
      {s === 6 && <Box key="lock4" x={barX(3)} y={FLOOR - barH(4) / 2} w={84} h={barH(4)} tone="success" fill="soft" delay={lock} />}

      <Sweep values={s === 6 ? [0, 1, 1, 2] : s === 7 ? [2, 0, 0, 1] : [i]} times={s === 6 ? [0, 0.12, 0.7, 1] : s === 7 ? [0, 0.2, 0.55, 1] : undefined} duration={3.4}>
        {(v) => <Box x={barX(v) + 52} y={617} w={202} h={222} radius={14} fill="none" tone="info" strokeWidth="bold" show={running} />}
      </Sweep>
      <Box x={barX(4) + 52} y={617} w={202} h={222} radius={14} fill="none" tone="danger" strokeWidth="bold" show={trap} />

      <Label x={655} y={545} anchor="start" size="md" weight={650} show={running}>{`pass ${pass}`}</Label>
      <Label key={`n${s}`} x={655} y={600} anchor="start" size="sm" wrap={320} tone={swap ? 'accent' : 'muted'} show={running} delay={s === 7 ? 3.4 : 0.5}>{note}</Label>
      <Label key={`f${s}`} x={655} y={675} anchor="start" size="sm" mono tone="muted" show={running} delay={swap ? 1.5 : 0.5}>{`swapped = ${swap ? 'True' : s === 4 ? 'True' : 'False'}`}</Label>

      <Label x={655} y={600} anchor="start" size="md" mono tone="success" weight={650} show={end}>[1, 2, 3, 4, 5]</Label>
      <Label x={655} y={665} anchor="start" size="sm" wrap={320} tone="muted" show={s === 10}>already sorted: one pass, O(n). Worst case: O(n²)</Label>
      <Label x={740} y={600} anchor="start" size="sm" wrap={240} tone="danger" show={trap} delay={0.6}>range(n) would compare 5 with a[5], which does not exist</Label>
    </>
  );
}

export default defineChapter({
  title: 'The largest value moves to the end',
  steps: [
    { caption: 'Sort these five numbers from smallest to largest, without `sort`. Bubble sort uses one simple move: compare two **neighbours** and swap them if the left one is larger.' },
    { caption: 'The first walk over the list, **pass 1**, starts at the left. 4 is larger than 1, so they swap.', duration: 7000 },
    { caption: 'Next pair: 4 and 3. Swap again.', duration: 5000 },
    { caption: '4 and 2 swap as well. The 4 keeps moving right until it meets something larger.', duration: 6000 },
    { caption: '4 and 5 are in order, so nothing moves. After pass 1 the **largest** number is at the end for good. The next pass can stop one place earlier.' },
    { caption: '**Pass 2** starts at the left again, and `swapped` is set back to False. 1 and 3 are fine.', duration: 6500 },
    { caption: '3 and 2 swap. Then 3 and 4 are compared and stay. Now 4 is in its final place too.', duration: 7500 },
    {
      caption: '**Pass 3** compares 1 with 2 and 2 with 3, and swaps nothing. If no neighbours are out of order, the list is sorted, so `break` ends the loop.',
      checkpoint: {
        prompt: 'Pass 3 finishes and `swapped` is still False. What does that tell us?',
        options: ['The list is sorted, stop', 'One more pass is needed', 'Something went wrong'],
        answer: 0,
        explanation: 'Every pair of neighbours was already in order. That can only happen in a sorted list.',
      },
    },
    { caption: 'Sorted: **[1, 2, 3, 4, 5]**, after three passes instead of four.', duration: 5500 },
    { caption: 'A trap in line 5: the loop looks at `a[i + 1]`, so it must stop **one before the end**. With `range(n)`, the last step asks for `a[5]` and Python raises an `IndexError`.', duration: 10500 },
    { caption: 'In the interview: swap neighbours, stop after a pass without swaps. The worst case is **O(n²)** for n items, so real code uses `sorted`.' },
  ],
  Scene,
});
