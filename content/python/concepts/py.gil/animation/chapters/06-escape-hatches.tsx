'use client';
import { Box, Label, NetNode, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const view = c.pick({ 0: 'proc', 2: 'cext', 3: 'async', 4: 'sub', 5: 'ft', 8: 'table' });
  return (
    <>
      <SceneTitle sub="pick the tool by the kind of work">Escape hatches and the free-threaded future</SceneTitle>
      {view === 'proc' && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <Box x={170 + i * 220} y={300} w={180} h={150} tone={c.at(1) ? 'success' : 'ink'} label={`process ${i + 1}`} sub="own interpreter + GIL" labelSize="sm" delay={i * 0.1} />
              <NetNode kind="cpu" x={170 + i * 220} y={520} size={80} label={`core ${i}`} active delay={i * 0.1} />
            </g>
          ))}
          <Label x={500} y={660} size="sm" tone="muted" show={c.at(1)} wrap={860}>
            multiprocessing / ProcessPoolExecutor: true parallelism. Cost: process start-up, and arguments/results are pickled between processes.
          </Label>
        </>
      )}
      {view === 'cext' && (
        <>
          <Box x={500} y={280} w={520} h={110} label="np.dot(A, B)  ·  hashlib  ·  zlib" sub="C code releases the GIL around heavy loops" mono labelSize="sm" tone="success" fill="soft" />
          <Label x={500} y={430} size="sm" tone="muted" wrap={820}>
            Most of the heavy lifting in NumPy, SciPy, many ML libraries and parts of the stdlib happens with the GIL released — so threads calling them can run in parallel.
          </Label>
        </>
      )}
      {view === 'async' && (
        <>
          <Box x={500} y={280} w={460} h={110} label="asyncio" sub="one thread, cooperative switching at await" tone="info" fill="soft" />
          <Label x={500} y={430} size="sm" tone="muted" wrap={820}>
            Great for thousands of concurrent I/O tasks. It never gives CPU parallelism — and blocking calls inside a coroutine stall the whole loop.
          </Label>
        </>
      )}
      {view === 'sub' && (
        <>
          <Box x={300} y={300} w={300} h={120} label="interpreter 1" sub="own GIL" tone="success" />
          <Box x={700} y={300} w={300} h={120} label="interpreter 2" sub="own GIL" tone="success" />
          <Label x={500} y={440} size="sm" tone="muted" wrap={860}>
            Per-interpreter GIL (PEP 684, 3.12). Python-level API: concurrent.interpreters (PEP 734, 3.14). Isolated state, one process.
          </Label>
        </>
      )}
      {view === 'ft' && (
        <>
          <Box x={500} y={250} w={680} h={110} label="free-threaded CPython (PEP 703)" sub="3.13t experimental · 3.14t supported · not the default" labelSize="sm" tone="accent" fill="soft" glow />
          <Label x={500} y={380} size="sm" show={c.at(6)}>
            How it survives without the GIL:
          </Label>
          <Label x={500} y={440} size="sm" tone="muted" show={c.at(6)} wrap={760}>
            biased reference counting · immortal objects · per-object locks · thread-safe allocator (mimalloc)
          </Label>
          <Label x={500} y={560} size="sm" tone="warning" show={c.at(7)} wrap={860}>
            Trade-offs: some single-threaded slowdown, and C extensions must declare support or the GIL is re-enabled at import.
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
            ['I/O-bound', 'threads / asyncio', 'waits release the GIL'],
            ['CPU, pure Python', 'processes', 'one GIL per process'],
            ['CPU, NumPy etc.', 'threads are fine', 'C code drops the GIL'],
            ['shared counters', 'a Lock', 'GIL ≠ your invariants'],
          ]}
          highlightRows={{ 1: 'accent' }}
        />
      )}
    </>
  );
}

export default defineChapter({
  title: 'Escape hatches and the free-threaded future',
  steps: [
    { caption: 'For CPU-bound pure Python, use **processes**: `multiprocessing` or `concurrent.futures.ProcessPoolExecutor`. Each process has its own interpreter and its own GIL.' },
    { caption: 'Now four cores really work at once. The price: starting processes, and **pickling** arguments and results across process boundaries — keep messages small and work chunks large.' },
    { caption: 'Second hatch: push the hot loop into **C code that releases the GIL**. NumPy matrix multiply, `hashlib` on large buffers, `zlib` compression — threads calling these run in parallel.' },
    { caption: '**asyncio** is concurrency, not parallelism: one thread switching at every `await`. Ideal for many I/O tasks; useless for CPU-bound work.' },
    { caption: 'Since **3.12**, each sub-interpreter can have its **own GIL** (PEP 684); **3.14** adds `concurrent.interpreters` to use them from Python (PEP 734). Parallelism inside one process, with isolated state.' },
    {
      caption: 'And the big one: **free-threaded CPython** (PEP 703). Experimental in 3.13 (`python3.13t`), officially supported in 3.14 — but still a separate build, not the default.',
      checkpoint: {
        prompt: 'If CPython has no GIL, what has to replace it to keep reference counts correct?',
        options: ['Nothing — refcounts are no longer used', 'Atomic / biased reference counting and finer-grained locks', 'A garbage collector that runs on every bytecode'],
        answer: 1,
        explanation: 'The free-threaded build keeps refcounting but makes it safe: biased refcounting (cheap for the owning thread, atomic for others), immortal objects, and per-object locks.',
      },
    },
    { caption: 'It keeps reference counting but makes it safe: **biased reference counting** (cheap non-atomic counts for the owning thread), **immortal** objects, per-object locks, and a thread-safe allocator.' },
    { caption: 'The costs: some single-threaded slowdown, and C extensions must declare they are free-threading safe — otherwise importing them turns the GIL back on.', notes: 'The free-threading docs for 3.14 describe single-threaded overhead in the range of roughly 5–10% depending on platform; check the current docs for your version.' },
    { caption: 'Your interview cheat-sheet: I/O-bound → threads or asyncio; CPU-bound pure Python → processes; NumPy-style C work → threads are fine; shared mutable state → **a lock**, always.' },
  ],
  Scene,
});
