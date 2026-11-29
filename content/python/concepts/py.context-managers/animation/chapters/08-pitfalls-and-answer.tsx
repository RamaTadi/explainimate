'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const POOL = `class Pool:
    def __init__(self):
        self.conn = connect()   # acquired here
    def __enter__(self):
        return self.conn
    def __exit__(self, *exc):
        self.conn.close()

pool = Pool()
setup_logging()        # raises → conn leaks
with pool as conn: ...`;

const SQLITE = `conn = sqlite3.connect("app.db")
with conn:                 # a transaction
    conn.execute("insert ...")
# committed (or rolled back) — still open!

with closing(sqlite3.connect("app.db")) as c:
    ...                    # closed at exit`;

const LOCK = `lock = threading.Lock()
with lock:
    with lock:      # same thread
        ...`;

const FLOW = [
  { id: 'lookup', label: 'type(m) lookup', sub: 'enter + exit' },
  { id: 'enter', label: '__enter__()', sub: 'result → as' },
  { id: 'body', label: 'body', sub: 'inside try' },
  { id: 'exit', label: '__exit__(…)', sub: 'exc info / Nones' },
];

function Scene() {
  const c = useLessonClock();
  const part = c.pick({ 0: 'init', 1: 'sqlite', 2: 'lock', 3: 'reuse', 4: 'toolbox', 5: 'flow', 6: 'answer' });
  return (
    <>
      <SceneTitle sub="CPython 3.12 · what goes wrong in real code">Pitfalls and the interview answer</SceneTitle>
      {part === 'init' && (
        <>
          <CodeBlock x={30} y={140} w={600} size="xs" lineH={36} code={POOL} highlight={[3, 10]} highlightTone="danger" focus />
          <Label x={820} y={250} size="sm" tone="ink" wrap={300}>
            The with guarantee starts only when __enter__ succeeds.
          </Label>
          <Label x={820} y={420} size="sm" tone="success" wrap={300}>
            Acquire inside __enter__ — or create the object right in the with line, like with open(p).
          </Label>
        </>
      )}
      {part === 'sqlite' && (
        <>
          <CodeBlock x={30} y={150} w={640} size="xs" lineH={38} code={SQLITE} highlight={[2, 4, 6]} focus />
          <Label x={500} y={520} size="sm" tone="ink" wrap={860}>
            What __exit__ does is up to the type: sqlite3.Connection commits or rolls back — it does not close.
          </Label>
          <Label x={500} y={610} size="sm" tone="muted" wrap={860}>
            contextlib.closing(x) calls x.close() at exit for anything with a close() method.
          </Label>
        </>
      )}
      {part === 'lock' && (
        <>
          <CodeBlock x={200} y={180} w={600} size="sm" code={LOCK} highlight={[3]} highlightTone="danger" focus />
          <Label x={500} y={480} size="sm" tone="muted" wrap={820}>
            The inner with calls lock.acquire() while this thread already holds the lock.
          </Label>
        </>
      )}
      {part === 'reuse' && (
        <>
          <Table
            x={40}
            y={180}
            colW={[400, 190, 330]}
            rowH={70}
            columns={['manager', 'kind', 'what that means']}
            rows={[
              ['tag("x") (@contextmanager)', 'single-use', 'enter once, ever'],
              ['threading.Lock()', 'reusable', 'reuse, but never nest'],
              ['threading.RLock()', 'reentrant', 'nest in same thread'],
            ]}
            highlightRows={{ 1: 'danger', 2: 'success' }}
          />
          <Label x={500} y={540} size="sm" tone="muted" wrap={860}>
            The contextlib docs use exactly these three terms. Check which one you have before nesting or reusing.
          </Label>
        </>
      )}
      {part === 'toolbox' && (
        <Table
          x={60}
          y={170}
          colW={[400, 480]}
          rowH={64}
          columns={['contextlib', 'use it for']}
          rows={[
            ['suppress(*excs)', 'ignore listed exceptions'],
            ['closing(x)', 'call x.close() at exit'],
            ['nullcontext(v)', 'a do-nothing stand-in'],
            ['redirect_stdout(f)', 'capture print output'],
            ['chdir(path)  (3.11+)', 'cd in, cd back out'],
            ['ExitStack / AsyncExitStack', 'run-time number of exits'],
          ]}
        />
      )}
      {part === 'flow' && (
        <>
          {FLOW.map((f, i) => (
            <Box key={f.id} x={140 + i * 240} y={300} w={200} h={110} label={f.label} sub={f.sub} mono labelSize="xs" tone={i === 3 ? 'accent' : 'ink'} delay={i * 0.12} />
          ))}
          {FLOW.slice(0, -1).map((f, i) => (
            <Arrow key={`a-${f.id}`} from={[240 + i * 240, 300]} to={[280 + i * 240, 300]} tone="muted" trim={[2, 2]} delay={i * 0.12 + 0.1} />
          ))}
          <Arrow from={[860, 355]} to={[700, 500]} tone="success" trim={[4, 8]} label="truthy" labelSize="xs" />
          <Arrow from={[860, 355]} to={[860, 500]} tone="danger" trim={[4, 8]} />
          <Box x={600} y={550} w={260} h={90} label="suppressed" sub="continue after with" labelSize="sm" tone="success" fill="soft" />
          <Box x={880} y={550} w={220} h={90} label="re-raised" sub="falsy result" labelSize="sm" tone="danger" fill="soft" />
          <Label x={250} y={550} size="sm" tone="faint" wrap={360}>
            no exception → result ignored
          </Label>
        </>
      )}
      {part === 'answer' && (
        <Box x={500} y={440} w={900} h={520} tone="accent" fill="surface" glow>
          <Label y={-225} size="sm" tone="faint">
            interview answer
          </Label>
          <Label y={10} size="md" wrap={820}>
            “with looks up __enter__ and __exit__ on the type, calls __enter__ and binds its result, then runs the block in a try so __exit__ always runs — with three Nones, or with the exception’s type, value and traceback, which it suppresses only by returning something truthy. @contextmanager does the same with a generator by throwing the exception in at the yield; async with awaits __aenter__/__aexit__.”
          </Label>
        </Box>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Pitfalls and the interview answer',
  steps: [
    { caption: '**Acquire in `__enter__`, not `__init__`.** Here the connection opens when `Pool()` is constructed. If anything raises before the `with` line, `__exit__` will never run and the connection leaks.' },
    {
      caption: '**Know what `__exit__` actually does.** `with sqlite3_connection:` manages a *transaction* — commit on success, rollback on error — and leaves the connection **open**. Wrap it in `contextlib.closing()` to close it.',
      notes: 'Verified on 3.12: after the with block the connection is still usable; an exception inside it rolls the insert back. Documented in the sqlite3 docs under “How to use the connection context manager”.',
    },
    {
      caption: '**Nesting a lock.** The outer `with lock:` acquires a plain `threading.Lock`. Then the same thread enters `with lock:` again.',
      checkpoint: {
        prompt: 'Same thread, `with lock:` inside `with lock:`, where `lock = threading.Lock()`. What happens?',
        options: ['Fine — the thread already owns the lock', 'The thread blocks forever (self-deadlock)', 'RuntimeError: lock already held'],
        answer: 1,
        explanation: 'Lock has no owner tracking: the second acquire() waits for a release that can never come. RLock counts re-entries from the owning thread.',
      },
    },
    {
      caption: 'It **deadlocks**: a `Lock` is reusable but not **reentrant**. `RLock` is reentrant, and a `@contextmanager` object is **single-use**. The contextlib docs use exactly these three categories.',
      notes: 'Verified on 3.12: inside `with lock:`, lock.acquire(timeout=0.2) returns False; nested `with rlock:` works.',
    },
    {
      caption: 'Before writing a class, check `contextlib`: `suppress`, `closing`, `nullcontext`, `redirect_stdout`, `chdir` (3.11+), and the two exit stacks cover most everyday needs.',
      notes: 'Also: aclosing() (3.10+) for async generators; nullcontext supports async with since 3.10.',
    },
    { caption: 'The whole model on one line: look up both methods on the **type**, call `__enter__` and bind its result, run the body in a `try`, and always call `__exit__` — whose result matters only when there is an exception: truthy suppresses, falsy re-raises.' },
    {
      caption: 'The interview answer: `with` looks up `__enter__`/`__exit__` on the type, guarantees `__exit__` runs, passes it the exception, and suppresses only on a **truthy** return. `@contextmanager` throws the exception in at the `yield`; `async with` awaits both halves.',
      duration: 13000,
    },
  ],
  Scene,
});
