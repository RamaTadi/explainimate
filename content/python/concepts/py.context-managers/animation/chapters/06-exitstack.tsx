'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const CODE = `from contextlib import ExitStack

with ExitStack() as stack:
    files = [stack.enter_context(open(p))
             for p in paths]
    stack.callback(print, "all done")
    merge(files)`;

const POP = `def open_all(paths):
    with ExitStack() as stack:
        fs = [stack.enter_context(open(p))
              for p in paths]
        rest = stack.pop_all()
    return fs, rest  # caller: rest.close()`;

interface Entry {
  id: string;
  label: string;
  sub: string;
  tone?: Tone;
  order?: number;
}

const BASE_Y = 640;
const GAP = 86;

function Stack({ entries, x = 790, title = 'exit stack (top = runs first)' }: { entries: readonly Entry[]; x?: number; title?: string }) {
  return (
    <>
      <Label x={x} y={170} size="xs" tone="faint">
        {title}
      </Label>
      <Label x={x} y={BASE_Y + 62} size="xs" tone="faint" show={entries.length === 0}>
        (empty)
      </Label>
      {entries.map((e, i) => (
        <Box key={e.id} x={x} y={BASE_Y - i * GAP} w={330} h={70} label={e.label} sub={e.sub} mono labelSize="sm" tone={e.tone ?? 'ink'} fill={e.tone && e.tone !== 'ink' ? 'soft' : 'surface'} from="down" />
      ))}
      {entries.map((e, i) =>
        e.order ? (
          <Label key={`o-${e.id}`} x={x + 188} y={BASE_Y - i * GAP} size="sm" tone="accent" weight={650}>
            {String(e.order)}
          </Label>
        ) : null,
      )}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const part = c.pick({ 0: 'main', 5: 'fail', 6: 'suppress', 7: 'pop', 8: 'api' });
  const files: Entry[] = [
    { id: 'a', label: 'a.txt.__exit__', sub: 'closes a.txt' },
    { id: 'b', label: 'b.txt.__exit__', sub: 'closes b.txt' },
    { id: 'c', label: 'c.txt.__exit__', sub: 'closes c.txt' },
    { id: 'cb', label: 'print("all done")', sub: 'plain callback' },
  ];
  const count = c.pick({ 0: 0, 1: 1, 2: 3, 3: 4 });
  const unwinding = c.step === 4;
  const mainEntries = files.slice(0, count).map((e, i) => ({
    ...e,
    tone: (unwinding ? 'success' : i === count - 1 && c.step > 0 ? 'accent' : 'ink') as Tone,
    order: unwinding ? count - i : undefined,
  }));
  return (
    <>
      <SceneTitle sub="contextlib.ExitStack · CPython 3.12">ExitStack: a run-time number of contexts</SceneTitle>
      {part === 'main' && (
        <>
          <CodeBlock
            x={30}
            y={140}
            w={580}
            size="xs"
            lineH={36}
            code={CODE}
            highlight={c.pick<number[]>({ 0: [4, 5], 1: [4], 3: [6], 4: [3, 7] })}
            focus={c.at(1)}
          />
          <Stack entries={mainEntries} />
          <Label x={320} y={480} size="sm" tone="ink" wrap={560} show={c.step === 0}>
            How many files? Only known at run time — you can’t write N nested with statements.
          </Label>
          <Label x={320} y={480} size="sm" tone="ink" wrap={560} show={c.during(1, 2)}>
            enter_context(cm): calls cm.__enter__() now, pushes its __exit__, returns the value.
          </Label>
          <Label x={320} y={480} size="sm" tone="ink" wrap={560} show={c.step === 3}>
            callback(fn, *args): any plain function can be a cleanup.
          </Label>
          <Label x={320} y={480} size="sm" tone="success" wrap={560} show={unwinding}>
            Block ends → unwind LIFO: “all done” prints first, then c, b, a close.
          </Label>
        </>
      )}
      {part === 'fail' && (
        <>
          <CodeBlock x={30} y={140} w={580} size="xs" lineH={36} code={CODE} highlight={[4]} highlightTone="danger" focus />
          <Stack
            entries={[
              { id: 'a', label: 'a.txt.__exit__', sub: 'closes a.txt', tone: 'success', order: 2 },
              { id: 'b', label: 'b.txt.__exit__', sub: 'closes b.txt', tone: 'success', order: 1 },
            ]}
          />
          <Box x={790} y={BASE_Y - 2 * GAP - 20} w={330} h={70} label="open(c.txt)" sub="OSError — never pushed" mono labelSize="sm" tone="danger" dashed />
          <Label x={320} y={480} size="sm" tone="ink" wrap={560}>
            The OSError leaves the with block, so the stack unwinds what it has: b closes, then a. Then the OSError propagates.
          </Label>
        </>
      )}
      {part === 'suppress' && (
        <>
          <Stack
            x={500}
            title="exception travels down the stack"
            entries={[
              { id: 'outer', label: 'outer.__exit__', sub: 'sees None, None, None', tone: 'muted' },
              { id: 'middle', label: 'middle.__exit__', sub: 'sees KeyError → returns True', tone: 'success' },
              { id: 'inner', label: 'inner.__exit__', sub: 'sees KeyError → returns False', tone: 'accent' },
            ]}
          />
          <Label x={500} y={260} size="sm" tone="danger" mono>
            raise KeyError ↓
          </Label>
        </>
      )}
      {part === 'pop' && (
        <>
          <CodeBlock x={30} y={150} w={580} size="xs" lineH={38} code={POP} highlight={[5, 6]} focus />
          <Box x={810} y={260} w={320} h={110} label="any open fails" sub="earlier files are closed" labelSize="sm" tone="danger" fill="soft" />
          <Box x={810} y={430} w={320} h={110} label="all succeed" sub="pop_all() moves the callbacks out" labelSize="sm" tone="success" fill="soft" />
          <Label x={500} y={640} size="sm" tone="muted" wrap={860}>
            All-or-nothing acquisition: the with exits an empty stack; the caller now owns rest.
          </Label>
        </>
      )}
      {part === 'api' && (
        <Table
          x={60}
          y={180}
          colW={[360, 520]}
          rowH={66}
          columns={['ExitStack method', 'does']}
          rows={[
            ['enter_context(cm)', 'enter now, push cm.__exit__'],
            ['callback(fn, *a)', 'push fn(*a) (exception not passed)'],
            ['push(exit_fn)', 'push an __exit__-style callable'],
            ['pop_all()', 'move everything to a new stack'],
            ['close()', 'unwind right now'],
          ]}
        />
      )}
    </>
  );
}

export default defineChapter({
  title: 'ExitStack: a run-time number of contexts',
  steps: [
    { caption: 'Merge a list of files whose length you only learn at run time. You can’t write a variable number of nested `with` statements. `ExitStack` is a context manager that **holds other exits**.' },
    { caption: '`stack.enter_context(cm)` calls `cm.__enter__()` **immediately**, pushes `cm.__exit__` onto the stack, and returns what `__enter__` returned — here the open file.' },
    { caption: 'The comprehension pushes one exit per file: `a`, `b`, `c`. They are all open now, and the stack remembers how to close each.' },
    { caption: '`stack.callback(fn, *args)` pushes a plain function. No context manager needed — any cleanup can join the stack.' },
    {
      caption: 'When the block ends, the stack unwinds **last-in, first-out**: the callback prints `all done` first, then `c`, `b`, `a` close — exactly the order nested `with` statements would give.',
      notes: 'Verified on 3.12.3 with three @contextmanager resources plus a callback: callback output first, then the resources in reverse order.',
    },
    {
      caption: 'Partial failure is handled for free. If `open("c.txt")` raises, it was never pushed — but `b` and `a` were, so they are closed before the `OSError` propagates.',
      duration: 8500,
      checkpoint: {
        prompt: 'Opening the third file raises `OSError` inside the `with ExitStack()` block. What happens to the two files already opened?',
        options: ['They leak — the block never finished', 'They are closed, b then a, and OSError propagates', 'They are closed, a then b, and OSError is suppressed'],
        answer: 1,
        explanation: 'The OSError leaves the with block, so ExitStack.__exit__ runs every registered exit, newest first, then lets the error continue.',
      },
      notes: 'Verified: output open a, open b, close b, close a, then OSError caught by the caller.',
    },
    {
      caption: 'Exceptions travel through the stack with nested-`with` semantics. Each exit sees the current exception; if one returns truthy, the ones below it see **three `None`s**.',
      notes: 'Verified on 3.12: inner sees KeyError, middle sees KeyError and returns True, outer sees None. If a callback raises, the new exception replaces the old one for the remaining exits (with __context__ set).',
    },
    { caption: '`pop_all()` moves every registered exit to a **new** `ExitStack`. Acquire everything inside the `with`; if anything fails, all earlier resources are released — if all succeed, ownership passes to the caller.' },
    {
      caption: 'The rest of the API: `push(exit_fn)` registers an `__exit__`-style callable, `close()` unwinds immediately. And since 3.11, `enter_context()` on a non-context-manager raises `TypeError`.',
      notes: 'callback() functions are called without exception details and cannot suppress; push() callables receive (type, exc, tb) and can suppress by returning True.',
    },
  ],
  Scene,
});
