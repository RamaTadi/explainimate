'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const IGNORE = `class Ignore:
    def __init__(self, *types):
        self.types = types
    def __enter__(self):
        return self
    def __exit__(self, exc_type, exc, tb):
        return isinstance(exc, self.types)

with Ignore(KeyError):
    {}["missing"]
    print("never")
print("still running")`;

const BUFFER = `class Buffer:
    def __init__(self):
        self.pending = ["a", "b", "c"]
    def __enter__(self):
        return self
    def __exit__(self, *exc):
        n = len(self.pending)
        self.pending.clear()
        return n

with Buffer():
    raise ValueError("lost")
print("after")`;

const REPLACE = `class Closer:
    def __enter__(self):
        return self
    def __exit__(self, *exc):
        raise ValueError("close failed")

with Closer():
    raise KeyError("orig")`;

const SUPPRESS = `from contextlib import suppress

with suppress(FileNotFoundError):
    os.remove("cache.tmp")`;

function Scene() {
  const c = useLessonClock();
  const part = c.pick({ 0: 'args', 1: 'gate', 2: 'ignore', 5: 'trap', 7: 'replace', 8: 'suppress' });
  return (
    <>
      <SceneTitle sub="CPython 3.12 · __exit__(exc_type, exc, tb) → truthy means “handled”">Exceptions in, truthy out</SceneTitle>
      {part === 'args' && (
        <>
          <Table
            x={70}
            y={190}
            colW={[200, 250, 410]}
            rowH={72}
            columns={['parameter', 'no exception', 'body raised KeyError']}
            rows={[
              ['exc_type', 'None', 'KeyError'],
              ['exc', 'None', "KeyError('missing')"],
              ['tb', 'None', '<traceback object>'],
            ]}
            highlightCols={{ 2: 'accent' }}
          />
          <Label x={500} y={540} size="sm" tone="muted" wrap={820}>
            exc is the exception instance itself; exc.__traceback__ is tb.
          </Label>
        </>
      )}
      {part === 'gate' && (
        <>
          <Box x={500} y={250} w={420} h={100} label="r = __exit__(type, exc, tb)" mono labelSize="sm" tone="accent" fill="soft" />
          <Arrow from={[400, 300]} to={[260, 440]} tone="success" trim={[4, 8]} label="bool(r) is True" labelSize="xs" />
          <Arrow from={[600, 300]} to={[740, 440]} tone="danger" trim={[4, 8]} label="bool(r) is False" labelSize="xs" />
          <Box x={250} y={510} w={380} h={120} label="suppressed" sub="continue after the with block" labelSize="md" tone="success" fill="soft" />
          <Box x={750} y={510} w={380} h={120} label="re-raised" sub="the original exception propagates" labelSize="md" tone="danger" fill="soft" />
          <Label x={500} y={660} size="sm" tone="faint">
            None (falling off the end) is falsy → re-raised
          </Label>
        </>
      )}
      {part === 'ignore' && (
        <>
          <CodeBlock
            x={30}
            y={140}
            w={590}
            size="xs"
            lineH={34}
            code={c.step === 4 ? IGNORE.replace('{}["missing"]', '1 / 0').replace('print("never")', 'print("skipped")') : IGNORE}
            highlight={c.pick<number[]>({ 2: [10, 7], 3: [11, 12], 4: [10, 7] })}
            highlightTone={c.step === 3 ? 'success' : c.step === 4 ? 'danger' : 'accent'}
            focus
          />
          <Box x={810} y={230} w={320} h={100} label={c.step === 4 ? 'ZeroDivisionError' : 'KeyError'} sub={c.step === 4 ? 'isinstance → False' : 'isinstance → True'} mono labelSize="sm" tone={c.step === 4 ? 'danger' : 'success'} fill="soft" />
          <Label x={680} y={380} anchor="start" size="sm" tone="muted">
            printed:
          </Label>
          <Label x={700} y={425} anchor="start" size="sm" mono tone={c.step === 4 ? 'danger' : 'success'} show={c.step !== 2}>
            {c.step === 4 ? 'Traceback … ZeroDivisionError' : 'still running'}
          </Label>
          <Label x={810} y={520} size="sm" tone="ink" wrap={320} show={c.step === 3}>
            “never” is skipped: suppression resumes AFTER the block, not after the failing line.
          </Label>
        </>
      )}
      {part === 'trap' && (
        <>
          <CodeBlock x={30} y={140} w={590} size="xs" lineH={34} code={c.step === 6 ? BUFFER.replace('return n', 'return n   # 3 → truthy!') : BUFFER} highlight={c.step === 6 ? [9] : [9, 12]} highlightTone={c.step === 6 ? 'danger' : 'accent'} focus />
          <Box x={810} y={260} w={320} h={110} label="ValueError" sub="silently vanished" mono labelSize="sm" tone="danger" fill="soft" glow show={c.step === 6} />
          <Label x={810} y={420} size="sm" tone="ink" wrap={320} show={c.step === 6}>
            Return a truthy value only when you mean “handled”. Otherwise return None or False.
          </Label>
        </>
      )}
      {part === 'replace' && (
        <>
          <CodeBlock x={60} y={150} w={520} size="sm" code={REPLACE} highlight={[5]} highlightTone="danger" focus />
          <Box x={780} y={260} w={360} h={110} label="ValueError" sub="close failed" mono labelSize="md" tone="danger" fill="soft" />
          <Arrow from={[780, 315]} to={[780, 405]} tone="faint" trim={[2, 6]} label="__context__" labelSize="xs" />
          <Box x={780} y={460} w={360} h={100} label="KeyError" sub="'orig' (the one from the body)" mono labelSize="sm" tone="muted" />
          <Label x={500} y={640} size="sm" tone="muted" wrap={860}>
            Traceback shows: “During handling of the above exception, another exception occurred.”
          </Label>
        </>
      )}
      {part === 'suppress' && (
        <>
          <CodeBlock x={160} y={170} w={680} size="sm" code={SUPPRESS} highlight={[3]} />
          <Label x={500} y={420} size="sm" tone="ink" wrap={820}>
            contextlib.suppress is exactly our Ignore class: isinstance check, truthy return.
          </Label>
          <Label x={500} y={510} size="sm" tone="muted" wrap={820}>
            suppress(Exception) still lets KeyboardInterrupt and SystemExit through — they are BaseException, not Exception.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Exceptions in, truthy out: suppression',
  steps: [
    { caption: '`__exit__` receives three arguments: the exception **type**, the exception **instance**, and its **traceback** — or three `None`s if the block finished normally.' },
    { caption: 'Its return value is a decision. **Truthy** means “I handled it”: the exception is suppressed. **Falsy** — including the `None` you get by not returning — means “re-raise it”.' },
    {
      caption: '`Ignore(KeyError)` returns `isinstance(exc, self.types)`. The body raises `KeyError`, so `__exit__` returns `True` — the error is swallowed.',
      notes: 'isinstance(None, (KeyError,)) is False, so the no-exception call returns False, which is ignored anyway on that path.',
    },
    {
      caption: 'Execution resumes **after the `with` block**. `print("never")` is skipped; only `still running` is printed. Suppression is not “resume at the next line”.',
      duration: 8500,
      checkpoint: {
        prompt: '`Ignore(KeyError)` suppresses the `KeyError` raised on line 10. Is `"never"` (line 11) printed?',
        options: ['Yes — execution resumes at the next line', 'No — the rest of the block is skipped; execution continues after it'],
        answer: 1,
        explanation: 'The exception already unwound the block. Suppression only decides whether it keeps propagating past the with statement.',
      },
      notes: 'Verified on CPython 3.12.3: prints only “still running”.',
    },
    { caption: 'With `1 / 0` instead, `isinstance` is `False` for `ZeroDivisionError`, so `__exit__` returns `False` and the exception propagates normally.' },
    {
      caption: 'Here is a real trap. This `__exit__` flushes a buffer and returns how many items it flushed. The body raises `ValueError`.',
      checkpoint: {
        prompt: '`__exit__` returns `n`, the number of pending items (3). What happens to the `ValueError`?',
        options: ['It propagates — __exit__ didn’t return True', 'It is silently swallowed and "after" is printed', 'TypeError: __exit__ must return a bool'],
        answer: 1,
        explanation: 'Any truthy value suppresses. 3 is truthy, so the ValueError disappears without a trace.',
      },
    },
    {
      caption: '`3` is truthy, so the `ValueError` **silently vanishes** and `after` is printed. `with` only checks truthiness — `"yes"`, `3` or a non-empty list all suppress. Return `None`/`False` unless you mean “handled”.',
      duration: 9000,
      notes: 'Verified on 3.12: the exception disappears and "after" prints. The reference only says “if the return value was false, the exception is reraised” — no bool is required.',
    },
    {
      caption: 'If `__exit__` **raises** a new exception, that one wins. The original becomes its `__context__`, and the traceback shows both. Don’t re-raise the passed-in exception yourself either — just return `False`.',
      notes: 'Verified: ValueError("close failed") propagates with __context__ = KeyError("orig").',
    },
    { caption: 'The standard library already ships the `Ignore` pattern: `contextlib.suppress(*exceptions)`. It catches only what you list — and `Exception` does not include `KeyboardInterrupt`.' },
  ],
  Scene,
});
