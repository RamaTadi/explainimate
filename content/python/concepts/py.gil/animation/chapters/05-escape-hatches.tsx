'use client';
import { Box, Label, NetNode, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const view = c.pick({ 0: 'proc', 2: 'cext', 3: 'async', 4: 'ft', 6: 'table' });
  return (
    <>
      <SceneTitle sub="pick the tool by the kind of work">Ways around the GIL</SceneTitle>
      {view === 'proc' && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <Box x={170 + i * 220} y={300} w={180} h={150} tone={c.at(1) ? 'success' : 'ink'} label={`process ${i + 1}`} sub="its own Python + GIL" labelSize="sm" delay={i * 0.1} />
              <NetNode kind="cpu" x={170 + i * 220} y={520} size={80} label={`core ${i}`} active delay={i * 0.1} />
            </g>
          ))}
          <Label x={500} y={660} size="sm" tone="muted" show={c.at(1)} wrap={860}>
            True parallelism. The cost: starting processes, and copying data between them.
          </Label>
        </>
      )}
      {view === 'cext' && (
        <>
          <Box x={500} y={280} w={520} h={110} label="NumPy · hashing · compression" sub="fast code written in C, not Python" labelSize="sm" tone="success" fill="soft" />
          <Label x={500} y={430} size="sm" tone="muted" wrap={820}>
            These libraries let go of the GIL while they crunch numbers, so threads calling them can run in parallel.
          </Label>
        </>
      )}
      {view === 'async' && (
        <>
          <Box x={500} y={280} w={460} h={110} label="asyncio" sub="one thread, many waiting tasks" tone="info" fill="soft" />
          <Label x={500} y={430} size="sm" tone="muted" wrap={820}>
            Great for thousands of tasks that mostly wait on the network. It never makes CPU work faster.
          </Label>
        </>
      )}
      {view === 'ft' && (
        <>
          <Box x={500} y={280} w={620} h={110} label="free-threaded Python" sub="an optional build without the GIL, not the default" labelSize="sm" tone="accent" fill="soft" />
          <Label x={500} y={430} size="sm" tone="muted" show={c.at(5)} wrap={820}>
            It still counts references, but in a way that is safe without one big lock.
          </Label>
        </>
      )}
      {view === 'table' && (
        <Table
          x={70}
          y={170}
          colW={[260, 300, 300]}
          rowH={64}
          columns={['workload', 'use', 'why']}
          rows={[
            ['waiting (network, disk)', 'threads / asyncio', 'waiting lets go of the GIL'],
            ['CPU, pure Python', 'processes', 'one GIL per process'],
            ['CPU, NumPy etc.', 'threads are fine', 'C code lets go of the GIL'],
            ['shared counters', 'a Lock', 'the GIL won’t protect them'],
          ]}
          highlightRows={{ 1: 'accent' }}
        />
      )}
    </>
  );
}

export default defineChapter({
  title: 'Ways around the GIL',
  steps: [
    { caption: 'For CPU-heavy pure Python, use **processes** instead of threads, for example with `concurrent.futures.ProcessPoolExecutor`. Each process runs its own copy of Python, with its own GIL.' },
    { caption: 'Now four cores really work at once. The price: processes are slower to start, and data passed between them has to be copied.' },
    { caption: 'Second option: do the heavy work in libraries written in C, like NumPy. They **let go of the GIL** while they crunch numbers, so threads calling them can run in parallel.' },
    { caption: '**asyncio** is a different tool: one thread juggling many tasks that are waiting on the network. It handles thousands of waiting tasks well, but it never speeds up CPU work.' },
    {
      caption: 'Finally, a newer option.',
      checkpoint: {
        prompt: 'Python now offers an optional build with no GIL. What must it do instead to keep reference counts correct?',
        options: ['Stop counting references', 'Update reference counts in a way that is safe when threads run at once'],
        answer: 1,
        explanation: 'Reference counting is still how memory is freed, so the counts must stay correct. Without one big lock, they are updated with thread-safe techniques instead.',
      },
    },
    { caption: 'A **free-threaded** build of Python removes the GIL and keeps reference counts correct by other means. It is optional and not yet the default, and some libraries don’t support it yet.' },
    { caption: 'Your cheat-sheet: waiting-heavy work → threads or asyncio. CPU-heavy pure Python → processes. NumPy-style work → threads are fine. Shared data you change → **a lock**, always.', duration: 10000 },
  ],
  Scene,
});
