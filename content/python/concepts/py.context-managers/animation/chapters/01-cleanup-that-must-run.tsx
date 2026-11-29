'use client';
import { Arrow, Box, Callout, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BARE = `lock.acquire()
work()          # raises ValueError
lock.release()`;

const TRY = `lock.acquire()
try:
    work()
finally:
    lock.release()`;

const WITH = `with lock:
    work()`;

const ROWS = [
  ['open(path)', 'returns the file', 'f.close()'],
  ['threading.Lock()', 'acquire()', 'release()'],
  ['sqlite3 conn', 'returns conn', 'commit / rollback'],
  ['mock.patch(...)', 'swap in a mock', 'restore original'],
  ['TemporaryDirectory()', 'mkdir, return path', 'delete the tree'],
];

function Scene() {
  const c = useLessonClock();
  const code = c.pick({ 0: BARE, 3: TRY, 4: WITH });
  const codeView = c.during(0, 4);
  const lockHeld = c.during(0, 3);
  const lockTone: Tone = c.at(2) && c.step < 3 ? 'danger' : c.step === 4 ? 'success' : 'accent';
  return (
    <>
      <SceneTitle sub="CPython 3.12 · threading.Lock">The cleanup that must always run</SceneTitle>
      <CodeBlock
        x={60}
        y={170}
        w={540}
        code={code}
        highlight={c.pick<number[]>({ 0: [1, 3], 1: [2], 2: [3], 3: [4, 5], 4: [1] })}
        highlightTone={c.during(1, 2) ? 'danger' : c.step >= 3 ? 'success' : 'accent'}
        focus={c.during(1, 4)}
        show={codeView}
      />
      <Label x={330} y={360} size="sm" tone="danger" show={c.during(1, 2)}>
        ValueError leaves at line 2 — line 3 never runs
      </Label>
      <Label x={330} y={480} size="sm" tone="success" wrap={520} show={c.step === 3}>
        finally runs on every way out: normal end, exception, return
      </Label>
      <Label x={330} y={330} size="sm" tone="success" wrap={520} show={c.step === 4}>
        same guarantee — the release can’t be forgotten
      </Label>

      <Box x={810} y={250} w={300} h={110} label="lock" sub={lockHeld ? 'held by thread A' : 'free'} labelSize="md" tone={lockTone} fill="soft" glow={c.step === 2} show={codeView} />
      <Box x={810} y={440} w={300} h={110} label="thread B" sub="lock.acquire() … blocked forever" labelSize="sm" tone="danger" fill="surface" show={c.during(2, 2)} delay={0.3} />
      <Arrow from={[810, 385]} to={[810, 310]} trim={[0, 6]} tone="danger" dashed show={c.during(2, 2)} delay={0.3} />
      <Label x={810} y={570} size="sm" tone="danger" show={c.during(2, 2)} delay={0.5}>
        deadlock
      </Label>

      <Table x={55} y={170} colW={[320, 290, 290]} rowH={60} columns={['with …', 'on enter', 'on exit (always)']} rows={ROWS} highlightCols={c.step === 5 ? { 2: 'accent' } : {}} show={c.at(5)} />
      <Callout at={[500, 640]} width={820} show={c.at(6)} text="How does with know what to call, and in which order? Two special methods — and an exact rewrite rule in the language reference." />
    </>
  );
}

export default defineChapter({
  title: 'The cleanup that must always run',
  steps: [
    { caption: 'A lock guards shared state. Thread A acquires it, calls `work()`, then releases it. Three lines that look perfectly fine.' },
    { caption: 'Now `work()` raises a `ValueError`. An exception leaves the function **immediately** — the line after it never runs.' },
    {
      caption: 'So `lock.release()` is skipped and the lock stays **held**. The next thread that calls `lock.acquire()` blocks forever: a deadlock caused by one exception.',
      duration: 8000,
      checkpoint: {
        prompt: '`work()` raised and the exception propagated out of the function. What state is the lock in?',
        options: ['Free — Python releases it when the exception leaves the function', 'Still held — the next acquire() blocks forever', 'Free once the lock object is garbage-collected'],
        answer: 1,
        explanation: 'Nothing releases a lock automatically. The release line was skipped, and the lock is still referenced, so it stays held.',
      },
      notes: 'For files the damage is often hidden in CPython: when the last reference to a file object disappears, refcounting closes it (with a ResourceWarning under -X dev). But a live traceback keeps frames — and their locals — alive, and PyPy closes files only at GC time. A lock has no such rescue.',
    },
    { caption: 'The manual fix is `try/finally`: the `finally` block runs on **every** way out of the `try` — normal completion, an exception, a `return`, a `break`.' },
    { caption: '`with lock:` gives the same guarantee in two lines. The lock object itself knows how to acquire and release, so the pairing can’t be forgotten or misplaced.' },
    {
      caption: 'This setup/teardown pairing is everywhere: files, locks, database transactions, test patches, temporary directories. Each is an object that knows its own **exit** action, which runs no matter how the block ends.',
      notes: 'sqlite3.Connection as a context manager commits on success and rolls back on an exception; it does NOT close the connection (verified on 3.12). Chapter 8 returns to this.',
    },
    { caption: 'Two questions drive the rest of the lesson: what exactly does `with` call — and what happens to an exception on the way out?' },
  ],
  Scene,
});
