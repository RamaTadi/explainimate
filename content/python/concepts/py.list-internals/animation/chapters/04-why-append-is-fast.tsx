'use client';
import { BarChart, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

// Illustrative: capacity 4 → 8 → 16. Appends 5 and 9 trigger a copy of 4 and 8 references.
const COST = [1, 1, 1, 1, 5, 1, 1, 1, 9, 1, 1, 1, 1, 1, 1, 1];
const ONE_BY_ONE = COST.map((_, i) => i + 1);

function Scene() {
  const c = useLessonClock();
  const growByOne = c.at(5);
  const data = growByOne ? ONE_BY_ONE : COST;
  const bars = data.map((v, i) => ({
    label: String(i + 1),
    value: v,
    tone: growByOne ? ('danger' as const) : v > 1 && c.at(1) ? ('warning' as const) : ('muted' as const),
  }));
  const total = data.reduce((a, b) => a + b, 0);
  return (
    <>
      <SceneTitle sub="occasionally slow, fast on average">Why append is still fast</SceneTitle>
      <BarChart x={90} y={170} w={820} h={360} max={16} bars={bars} yLabel="steps for append #k (illustrative)" />
      <Label x={500} y={640} size="md" mono tone={growByOne ? 'danger' : 'success'} show={c.at(4)}>
        {`${total} steps for 16 appends → ${(total / 16).toFixed(2)} per append`}
      </Label>
      <Label x={500} y={690} size="sm" tone="muted" show={c.during(2, 3)} wrap={860}>
        Each time the list grows, it grows in proportion to its size, so the next copy comes later.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Why append is still fast',
  steps: [
    { caption: 'Let us count the work of 16 appends, starting from an empty list. Most appends cost **1 step**: write one reference into a spare slot.' },
    { caption: 'The spikes are the moments the row was full. Append #5 had to copy 4 references first, and append #9 had to copy 8.' },
    { caption: 'Notice the gaps. Each time the list grows, it makes room in **proportion to its current size**. A bigger list gets more spare slots, so copies become rarer as the list grows.' },
    {
      caption: 'So what is the cost per append on average?',
      checkpoint: {
        prompt: 'Spread over all the appends, how much work does one append cost?',
        options: ['A small constant, no matter how big the list gets', 'It grows with the size of the list'],
        answer: 0,
        explanation: 'The rare copies are paid for by the many cheap appends in between. The average stays a small constant.',
      },
    },
    { caption: '28 steps for 16 appends: under 2 per append, and it stays a small constant however long the list gets. This is called **amortized O(1)**: an occasional append is slow, but the average is constant.', duration: 9000 },
    { caption: 'Compare a list that grew by just **one slot** at a time. Every append would copy the whole list, and the total work would grow like n². Growing in proportion to the size is the whole trick.' },
  ],
  Scene,
});
