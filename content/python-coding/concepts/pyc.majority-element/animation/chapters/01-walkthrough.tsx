'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: current item accent · counters info · the half line warning · majority found success · the mistake danger
 */

const CODE = 'def majority(nums):\n    counts = {}\n    for x in nums:\n        counts[x] = counts.get(x, 0) + 1\n        if counts[x] > len(nums) // 2:\n            return x\n    return None';
const NUMS = [3, 5, 3, 3, 8, 3, 5];
const SMALL = [3, 5, 3, 8];
const VALUES = [3, 5, 8];
const X = 60;
const NY = 520;
const colX = (v: number) => 690 + VALUES.indexOf(v) * 115;
const BASE = 620;
const U = 53;
/** Items handled after each step. */
const DONE: Record<number, number> = { 0: 0, 1: 1, 2: 2, 3: 4, 4: 5, 5: 6 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const small = s === 7;
  const nums = small ? SMALL : NUMS;
  const n = small ? 4 : c.pick(DONE);
  const before = small ? 0 : s >= 1 && s <= 5 ? DONE[s - 1]! : n;
  const half = small ? 2 : 3;
  const lineY = BASE - half * U;
  const running = c.during(1, 5);
  const seen = [0, 0, 0];
  const blocks = nums.slice(0, n).map((x, i) => ({ x, i, level: seen[VALUES.indexOf(x)]!++ }));
  const found = s >= 5 && !small;
  const hl: Record<number, Tone> = {};
  if (running) for (let i = before; i < n; i++) hl[i] = 'accent';
  if (s >= 6 && !small) nums.forEach((x, i) => { if (x === 3 && i < 6) hl[i] = 'success'; });

  return (
    <>
      <SceneTitle sub="more than half of the list, or None">Majority element</SceneTitle>
      <CodeBlock x={40} y={125} w={645} lineH={36} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 5: [5, 6], 6: [6], 7: [5, 7], 8: [] })} highlightTone={small ? 'danger' : 'accent'} />

      <Cells key={small ? 'small' : 'big'} values={nums} x={X} y={NY} label="nums" indices={false} cell={68} highlight={hl} dim={s === 6 ? [6] : running ? nums.map((_, i) => i).filter((i) => i < before) : []} />

      <Box x={805} y={BASE + 2} w={350} h={3} tone="muted" fill="solid" radius={1} />
      {VALUES.map((v) => (
        <Label key={v} x={colX(v)} y={BASE + 28} size="md" mono tone="muted">{String(v)}</Label>
      ))}
      <Label x={805} y={BASE + 66} size="sm" mono tone="muted">counts</Label>

      {blocks.map(({ x, i, level }) => (
        <Box
          key={`${small}${i}`}
          x={colX(x)}
          y={BASE - U * (level + 0.5)}
          w={84}
          h={U - 6}
          radius={6}
          fill="soft"
          tone={small ? (x === 3 ? 'danger' : 'info') : found && x === 3 ? 'success' : 'info'}
          delay={small ? 0.2 + i * 0.15 : i >= before && running ? 1.4 + (i - before) * 0.5 : 0}
        />
      ))}
      {running && blocks.filter((b) => b.i >= before).map(({ x, i, level }) => (
        <Travel key={i} path={[[cellX(X, i, 68), NY], [colX(x), BASE - U * (level + 0.5)]]} label={String(x)} tone="accent" delay={0.4 + (i - before) * 0.5} duration={1} absorb />
      ))}

      <Box x={805} y={lineY} w={350} h={4} tone="warning" fill="solid" radius={2} />
      <Label x={980} y={lineY - 22} anchor="end" size="sm" tone="warning" weight={650}>{small ? 'half: 4 // 2 = 2' : 'half: 7 // 2 = 3'}</Label>

      <Label key={`n${s}`} x={X} y={655} anchor="start" size="sm" weight={650} tone={small ? 'danger' : found ? 'success' : 'muted'} wrap={520} delay={running ? 1.9 : 0.6}>
        {c.pick({
          0: '7 items: a majority needs at least 4',
          1: 'counts[3] = 1',
          2: 'counts[5] = 1',
          3: 'counts[3] = 3: not over the line',
          4: 'counts[8] = 1',
          5: 'counts[3] = 4, and 4 > 3: return 3',
          6: 'the last item is never read',
          7: '3 is the most common, but 2 > 2 is false: None',
          8: 'one dictionary, one pass: O(n)',
        })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the majority element',
  steps: [
    { caption: 'Which value fills **more than half** of this list? There are 7 items, so it has to appear at least 4 times.' },
    { caption: 'Keep one counter per value in a dictionary. The first item is 3, so the counter for 3 goes from 0 to 1.', duration: 6500 },
    { caption: '5 gets its own counter.', duration: 4500 },
    { caption: 'Two more 3s. The counter reaches 3, which is exactly **on** the line. The test is `>`, so that isn’t enough yet.', duration: 8000 },
    { caption: '8 starts a counter as well.', duration: 4500 },
    {
      caption: 'Another 3: the counter is 4, and `4 > 3` is true. We have the majority: **3**.',
      duration: 7000,
      checkpoint: {
        prompt: 'counts[3] is 3 and the next item is another 3. Half of 7 rounded down is 3. What happens?',
        options: ['The function returns 3', 'It must read the last item first', 'Nothing, 4 is still too few'],
        answer: 0,
        explanation: '4 > 3 is true, and no other value can also fill more than half.',
      },
    },
    { caption: 'We can stop here. Two values can’t both fill more than half of a list, so the last item can’t change the answer.', duration: 7000 },
    { caption: 'A trap: in this shorter list 3 is the **most common** value, but it fills exactly half. That is no majority, so the answer is `None`.', duration: 8500 },
    { caption: 'In the interview: count in a dictionary, return when a count passes half the length, otherwise `None`. **O(n)** time and memory.' },
  ],
  Scene,
});
