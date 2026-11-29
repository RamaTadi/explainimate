'use client';
import { BarChart, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const LOOP = `s = ''
for w in words:
    s += w          # new string each time?`;
const JOIN = `s = ''.join(words)   # one allocation`;

function Scene() {
  const c = useLessonClock();
  const k = c.pick({ 0: 1, 1: 2, 2: 3, 3: 4 });
  const join = c.at(5);
  // copies per iteration for a 4-word example (each word 1 unit): 1, 2, 3, 4
  const bars = [1, 2, 3, 4].map((n, i) => ({ label: `iter ${i + 1}`, value: i < k ? n : 0, tone: i === k - 1 && !join ? ('accent' as const) : ('muted' as const) }));
  return (
    <>
      <SceneTitle sub="immutability has a cost when you build text piece by piece">Building strings</SceneTitle>
      <CodeBlock x={60} y={140} w={600} size="xs" lineH={36} code={LOOP} highlight={c.during(0, 5) ? [3] : []} focus={c.during(0, 5)} />
      <CodeBlock x={60} y={300} w={600} size="xs" lineH={36} code={JOIN} highlight={join ? [1] : []} highlightTone="success" show={join} />
      <BarChart x={120} y={420} w={520} h={250} max={4} bars={bars} yLabel="chars copied" show={!join || c.during(5, 5)} />
      <Label x={830} y={480} size="md" mono tone="danger" show={c.during(4, 4)}>
        1 + 2 + … + n
      </Label>
      <Label x={830} y={530} size="md" mono tone="danger" show={c.during(4, 4)}>
        = O(n²)
      </Label>
      <Label x={830} y={480} size="md" mono tone="success" show={join}>
        O(n) total
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Building strings',
  steps: [
    { caption: 'A common pattern: build a string in a loop with `s += w`. Strings are immutable, so in principle each `+=` must build a new string and **copy** everything accumulated so far.' },
    { caption: 'Iteration 2 copies the first word plus the second. The old string is thrown away.' },
    { caption: 'Iteration 3 copies three words’ worth. Each round copies more than the one before.' },
    {
      caption: 'Iteration 4 copies four. Keep going for *n* words…',
      checkpoint: {
        prompt: 'If every `+=` copies the whole string so far, how does total work grow with the number of pieces n?',
        options: ['O(n)', 'O(n log n)', 'O(n²)'],
        answer: 2,
        explanation: '1 + 2 + … + n = n(n+1)/2 characters copied in total, which is quadratic.',
      },
    },
    { caption: '…and the total is 1 + 2 + … + n, which is **O(n²)**. With thousands of pieces this gets painfully slow.' },
    { caption: 'The reliable idiom: collect the pieces in a list, which is mutable and cheap to append to, then `\'\'.join(parts)` once. `join` measures the total length, allocates once and copies each piece once.' },
    { caption: 'The same thinking applies to tuples: `t += (x,)` in a loop copies the tuple every time. Build a list, then convert it with `tuple()` once at the end if you need immutability.' },
  ],
  Scene,
});
