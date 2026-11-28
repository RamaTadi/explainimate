'use client';
import { BarChart, CodeBlock, Label, Packet, Pipeline, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const pipe = c.at(4);
  const at = c.pick({ 4: 0, 5: 0.33, 6: 0.66, 7: 1 });
  return (
    <>
      <SceneTitle sub="one item flows through at a time">Lazy pipelines: O(1) memory</SceneTitle>
      {!pipe && (
        <>
          <CodeBlock x={60} y={140} w={880} size="xs" lineH={38} code={`total = sum([x * x for x in range(100_000_000)])   # list first\ntotal = sum(x * x for x in range(100_000_000))     # generator`} highlight={c.pick({ 0: [], 1: [1], 2: [2] })} focus={c.at(1)} />
          <BarChart
            x={250}
            y={320}
            w={500}
            h={300}
            max={4}
            yLabel="peak extra memory (approx.)"
            format={(v) => (v >= 1 ? `≈ ${v.toFixed(1)} GB` : '~200 B')}
            bars={[
              { label: 'list comprehension', value: c.at(1) ? 3.6 : 0, tone: 'danger' },
              { label: 'generator expression', value: c.at(2) ? 0.02 : 0, tone: 'success' },
            ]}
          />
        </>
      )}
      {pipe && (
        <>
          <CodeBlock x={60} y={140} w={880} size="xs" lineH={34} code={`lines  = open("access.log")                       # lines, lazily\nerrors = (l for l in lines if " 500 " in l)  # filter\nurls   = (l.split()[6] for l in errors)  # map\nfirst  = list(itertools.islice(urls, 10))  # pull 10`} />
          <Pipeline
            x={70}
            y={470}
            colGap={225}
            w={180}
            stages={[
              { id: 'f', label: 'file', col: 0, sub: 'next line', status: at >= 0 ? 'running' : 'idle' },
              { id: 'e', label: 'filter', col: 1, sub: '" 500 " in l', status: at >= 0.33 ? 'running' : 'idle' },
              { id: 'u', label: 'map', col: 2, sub: 'split()[6]', status: at >= 0.66 ? 'running' : 'idle' },
              { id: 'i', label: 'islice', col: 3, sub: 'take 10', status: at >= 1 ? 'done' : 'idle' },
            ]}
            edges={[['f', 'e'], ['e', 'u'], ['u', 'i']]}
          />
          <Packet from={[160, 410]} to={[835, 410]} at={at} label="1 line" w={96} />
          <Label x={500} y={640} size="sm" tone="muted" show={c.at(8)} wrap={860}>
            Pulled, not pushed: islice asks map, map asks filter, filter asks the file. Stops after 10 matches — a 50 GB log costs the same.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Lazy pipelines: O(1) memory',
  steps: [
    { caption: 'Why bother? Compare two ways to sum 100 million squares. They differ by two square brackets.' },
    { caption: 'The list comprehension **materializes** every square first: a list of 100 million pointers (~800 MB) plus the int objects they point to — several gigabytes — before `sum` adds anything.', notes: 'Rough CPython 64-bit numbers: 8 bytes per list slot, ~28–32 bytes per int object beyond the small-int cache. The point is the order of magnitude, not the exact figure.' },
    { caption: 'The generator expression produces **one square at a time**, on demand, as `sum` calls `next()`. Peak extra memory: a generator object — a couple hundred bytes.' },
    {
      caption: 'Same result, same time complexity, wildly different memory: **O(n)** versus **O(1)**. Laziness is the whole point of generators.',
      checkpoint: {
        prompt: 'You only need the first match in a huge file. Which is cheaper: `[l for l in f if p(l)][0]` or `next(l for l in f if p(l))`?',
        options: ['The list version — lists are faster', 'The generator version — it stops at the first match', 'They do identical work'],
        answer: 1,
        explanation: 'The list comprehension scans the whole file and stores every match. The generator stops reading as soon as the first match is produced.',
      },
    },
    { caption: 'Real pipelines chain lazy stages. A file object is itself an iterator over lines. Each stage wraps the previous one.' },
    { caption: 'Nothing happens until the end of the chain asks for an item. `islice` calls `next()` on `urls`, which calls `next()` on `errors`, which pulls a line from the file…' },
    { caption: '…the line is filtered; if it matches, it flows on to be split…' },
    { caption: '…and arrives at the consumer. Then the next one. **One item in flight**, no intermediate lists.' },
    { caption: 'And it stops early: after 10 URLs, nothing pulls anymore, so the rest of the file is never read. That is how you process data bigger than memory.' },
  ],
  Scene,
});
