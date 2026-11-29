'use client';
import { Box, CodeBlock, Label, SceneTitle, Timeline, defineChapter, useLessonClock } from '@/lesson';

const CONN = `class Conn:
    async def __aenter__(self):
        await self.connect()
        return self
    async def __aexit__(self, exc_type, exc, tb):
        await self.close()
        return False

async def main():
    async with Conn() as c:
        await c.query("select 1")`;

const DESUGAR = `manager = (EXPRESSION)
aenter = type(manager).__aenter__
aexit = type(manager).__aexit__
value = await aenter(manager)
hit_except = False

try:
    TARGET = value
    SUITE
except:
    hit_except = True
    if not await aexit(manager, *sys.exc_info()):
        raise
finally:
    if not hit_except:
        await aexit(manager, None, None, None)`;

const WRONG = `async def main():
    with Conn() as c:      # plain with
        ...

def sync_main():
    async with Conn():     # in a def
        ...`;

const ACM = `from contextlib import asynccontextmanager

@asynccontextmanager
async def session(url):
    conn = await connect(url)
    try:
        yield conn
    finally:
        await conn.close()`;

const AES = `from contextlib import AsyncExitStack

async with AsyncExitStack() as stack:
    conns = [await stack.enter_async_context(
                 session(u)) for u in urls]
    stack.enter_context(open("log.txt"))
    stack.push_async_callback(flush, conns)`;

const STDLIB = `async with asyncio.timeout(0.01):
    await asyncio.sleep(1)       # TimeoutError

async with asyncio.TaskGroup() as tg:
    tg.create_task(fetch(a))
    tg.create_task(fetch(b))
# exit awaits both tasks`;

function Scene() {
  const c = useLessonClock();
  const part = c.pick({ 0: 'proto', 2: 'desugar', 3: 'timeline', 4: 'wrong', 5: 'acm', 6: 'aes', 7: 'stdlib', 8: 'cancel' });
  return (
    <>
      <SceneTitle sub="Python 3.12 · __aenter__ / __aexit__ are awaited">async with</SceneTitle>
      {part === 'proto' && (
        <>
          <CodeBlock x={30} y={140} w={660} size="xs" lineH={34} code={CONN} highlight={c.pick<number[]>({ 0: [3, 6], 1: [2, 5, 10] })} focus />
          <Label x={840} y={230} size="sm" tone="ink" wrap={280} show={c.step === 0}>
            Setup and teardown that must await — connect, close, flush.
          </Label>
          <Label x={840} y={380} size="sm" tone="muted" wrap={280} show={c.step === 0}>
            A plain __exit__ is a normal function: it cannot await.
          </Label>
          <Label x={840} y={230} size="sm" tone="ink" wrap={280} show={c.step === 1}>
            Same shape, async def methods: they return coroutines.
          </Label>
          <Label x={840} y={380} size="sm" tone="muted" wrap={280} show={c.step === 1}>
            Same three exception args, same truthy-suppresses rule.
          </Label>
        </>
      )}
      {part === 'desugar' && (
        <>
          <CodeBlock x={20} y={135} w={650} size="xs" lineH={32} code={DESUGAR} highlight={[2, 3, 4, 12, 16]} focus />
          <Label x={840} y={260} size="sm" tone="ink" wrap={280}>
            Chapter 3’s expansion, with await in front of both calls.
          </Label>
          <Label x={840} y={420} size="sm" tone="muted" wrap={280}>
            Lookups still on the type, enter still outside the try.
          </Label>
        </>
      )}
      {part === 'timeline' && (
        <>
          <Timeline
            x={60}
            y={210}
            w={880}
            laneH={96}
            labelW={170}
            domain={[0, 10]}
            ticks={[0, 2, 4, 6, 8, 10]}
            tickFormat={(v) => `t${v}`}
            lanes={[
              { id: 'main', label: 'main()', segments: [{ start: 0, end: 3, ghost: true, label: 'await __aenter__' }, { start: 3, end: 6, tone: 'accent', label: 'body' }, { start: 6, end: 9, ghost: true, label: 'await __aexit__' }] },
              { id: 'other', label: 'other task', segments: [{ start: 0, end: 3, tone: 'info', label: 'runs' }, { start: 6, end: 9, tone: 'info', label: 'runs' }] },
            ]}
          />
          <Label x={500} y={520} size="sm" tone="ink" wrap={860}>
            Each await is a suspension point: while main() waits for connect or close, the event loop runs other tasks.
          </Label>
          <Label x={500} y={610} size="xs" tone="faint">
            illustrative timing
          </Label>
        </>
      )}
      {part === 'wrong' && (
        <>
          <CodeBlock x={30} y={150} w={560} size="xs" lineH={38} code={WRONG} highlight={[2, 6]} highlightTone="danger" focus />
          <Box x={500} y={510} w={900} h={84} label="TypeError: 'Conn' object does not support the context manager protocol" mono labelSize="xs" tone="danger" fill="soft" />
          <Box x={500} y={630} w={900} h={84} label="SyntaxError: 'async with' outside async function" mono labelSize="xs" tone="danger" fill="soft" />
          <Label x={800} y={250} size="sm" tone="muted" wrap={300}>
            The two protocols are separate methods: neither falls back to the other.
          </Label>
        </>
      )}
      {part === 'acm' && (
        <>
          <CodeBlock x={30} y={150} w={620} size="xs" lineH={38} code={ACM} highlight={[3, 7, 9]} focus />
          <Label x={830} y={250} size="sm" tone="ink" wrap={300}>
            Same trick with an async generator.
          </Label>
          <Label x={830} y={400} size="sm" tone="muted" wrap={300}>
            __aenter__ = anext(gen); an exception is thrown in at the yield with athrow().
          </Label>
        </>
      )}
      {part === 'aes' && (
        <>
          <CodeBlock x={30} y={150} w={700} size="xs" lineH={38} code={AES} highlight={[4, 6, 7]} focus />
          <Label x={500} y={540} size="sm" tone="ink" wrap={860}>
            AsyncExitStack mixes both worlds: async exits are awaited, sync ones called — still LIFO.
          </Label>
        </>
      )}
      {part === 'stdlib' && (
        <>
          <CodeBlock x={40} y={150} w={620} size="xs" lineH={38} code={STDLIB} highlight={[1, 4]} focus />
          <Label x={840} y={230} size="sm" tone="ink" wrap={280}>
            asyncio.timeout() (3.11+): cancels the block, raises TimeoutError at exit.
          </Label>
          <Label x={840} y={420} size="sm" tone="muted" wrap={280}>
            TaskGroup (3.11+): __aexit__ waits for every task it started.
          </Label>
        </>
      )}
      {part === 'cancel' && (
        <>
          <Box x={500} y={280} w={760} h={120} label="asyncio.CancelledError" sub="a BaseException — arrives in __aexit__ like any other exception" mono labelSize="md" tone="warning" fill="soft" />
          <Label x={500} y={440} size="sm" tone="ink" wrap={820}>
            Don’t return True for it: swallowing a cancellation breaks timeouts and TaskGroups.
          </Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={820}>
            Keep __aexit__ cleanup short; it can itself be cancelled while it awaits.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'async with (Python 3.12)',
  steps: [
    { caption: 'Some setup and teardown is I/O: opening a database connection, closing it, flushing a socket. In asyncio code that I/O must be **awaited** — and a plain `__exit__` is an ordinary function that can’t `await`.' },
    { caption: 'So there is a parallel protocol: `__aenter__` and `__aexit__`, written as `async def`. Same arguments, same rule: a truthy result from `__aexit__` suppresses the exception.' },
    {
      caption: 'The reference gives the same expansion as before, with **`await`** in front of the `__aenter__` call and both `__aexit__` calls.',
      notes: 'Python 3.12 language reference §8.8.3 “The async with statement”.',
    },
    { caption: 'Each `await` is a suspension point. While `main()` waits for its connection to open or close, the event loop is free to run **other tasks**.' },
    {
      caption: 'The two protocols don’t mix. A plain `with` on an object that only has `__aenter__`/`__aexit__` fails with `TypeError`; `async with` inside a regular `def` is a `SyntaxError`.',
      checkpoint: {
        prompt: 'Inside `async def main()`, you write `with Conn() as c:` where `Conn` defines only `__aenter__` and `__aexit__`. What happens?',
        options: ['It works; Python awaits the methods for you', 'TypeError: does not support the context manager protocol', 'RuntimeWarning: coroutine was never awaited, but the block runs'],
        answer: 1,
        explanation: '`with` looks up `__enter__`/`__exit__` on the type. They are missing, so TypeError — before anything runs.',
      },
      notes: 'Both errors verified on 3.12.3. A plain `with` inside `async def` is fine for synchronous managers (e.g. a file or threading lock); only blocking I/O there stalls the loop. The SyntaxError does not apply in the `python -m asyncio` REPL, which allows top-level await.',
    },
    {
      caption: '`@asynccontextmanager` is `@contextmanager` for async generators: code before `yield` is `__aenter__`, code after is `__aexit__`, and an exception from the body is thrown in at the `yield` — so `try/finally` again.',
      notes: 'contextlib._AsyncGeneratorContextManager uses anext(gen) and gen.athrow(value) (3.12). Same one-yield rules; the RuntimeError messages mention athrow() instead of throw().',
    },
    { caption: '`AsyncExitStack` is the async `ExitStack`: `enter_async_context()` awaits `__aenter__`, `push_async_callback()` registers a coroutine function, and plain `enter_context()` still works for sync managers.' },
    {
      caption: 'The asyncio library leans on this protocol. `asyncio.timeout()` cancels the block when time runs out and turns that into `TimeoutError` at exit; `TaskGroup`’s `__aexit__` waits for every task it started.',
      notes: 'Both added in Python 3.11. Verified on 3.12: timeout(0.01) around sleep(1) raises TimeoutError.',
    },
    {
      caption: 'One async-specific rule: cancellation arrives as **`CancelledError`**, a `BaseException`, through `__aexit__` like any other exception. Never suppress it — `timeout()` and `TaskGroup` depend on it propagating.',
      notes: 'CancelledError became a BaseException subclass in Python 3.8. A suppressed cancellation is a well-known source of hung shutdowns; asyncio.Task.uncancel() exists (3.11) for structured-concurrency primitives that need to absorb their own cancellations.',
    },
  ],
  Scene,
});
