'use client';
import { BarChart, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const LOOP = `s = ''
for w in words:
    s += w          # new string each time?`;
const JOIN = `s = ''.join(words)   # one allocation`;

function Scene() {
  const c = useLessonClock();
  const k = c.pick({ 0: 1, 1: 2, 2: 3, 3: 4 });
  const join = c.at(6);
  // copies per iteration for a 4-word example (each word 1 unit): 1, 2, 3, 4
  const bars = [1, 2, 3, 4].map((n, i) => ({ label: `iter ${i + 1}`, value: i < k ? n : 0, tone: i === k - 1 && !join ? ('accent' as const) : ('muted' as const) }));
  return (
    <>
      <SceneTitle sub="immutability has a cost when you build text piece by piece">Building strings</SceneTitle>
      <CodeBlock x={60} y={140} w={600} size="xs" lineH={36} code={LOOP} highlight={c.during(0, 5) ? [3] : []} focus={c.during(0, 5)} />
      <CodeBlock x={60} y={300} w={600} size="xs" lineH={36} code={JOIN} highlight={join ? [1] : []} highlightTone="success" show={join} />
      <BarChart x={120} y={420} w={520} h={250} max={4} bars={bars} yLabel="chars copied" show={!join || c.during(6, 6)} />
      <Label x={830} y={480} size="md" mono tone="danger" show={c.during(4, 5)}>
        1 + 2 + … + n
      </Label>
      <Label x={830} y={530} size="md" mono tone="danger" show={c.during(4, 5)}>
        = O(n²)
      </Label>
      <Label x={830} y={480} size="md" mono tone="success" show={join}>
        O(n) total
      </Label>
      <Label x={830} y={640} size="sm" tone="muted" show={c.during(5, 5)} wrap={300}>
        CPython can sometimes grow s in place — but only if nothing else refers to it.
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
    { caption: '…and the total is 1 + 2 + … + n, which is **O(n²)**. Building a 1 MB string a few bytes at a time this way can be painfully slow.' },
    {
      caption: 'Two honest caveats. CPython has an optimisation: when nothing else refers to `s`, `+=` may resize the string in place, which makes many loops close to linear. That is an implementation detail, though, and it disappears as soon as another reference exists.',
      duration: 11000,
      notes: 'Measured on CPython 3.13: 10,000 one-char appends took ~0.3 ms per loop with no other reference, but ~25 ms when each intermediate string was also stored in a list (the in-place path is skipped). PyPy and other implementations do not promise the optimisation. Numbers are illustrative.',
    },
    { caption: 'The reliable idiom: collect the pieces in a list, which is mutable and cheap to append to, then `\'\'.join(parts)` once. `join` measures the total length, allocates once and copies each piece once.' },
    { caption: 'The same thinking applies to tuples: `t += (x,)` in a loop copies the tuple every time. Build a list, then convert it with `tuple()` once at the end if you need immutability.' },
  ],
  Scene,
});
