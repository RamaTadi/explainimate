'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const TAG = `@contextmanager
def tag(name):
    print(f"<{name}>")
    try:
        yield name.upper()
    finally:
        print(f"</{name}>")

with tag("b") as t:
    raise ValueError("boom")`;

const TAG_OK = TAG.replace('raise ValueError("boom")', 'print(t)');

const NO_FINALLY = `@contextmanager
def tag(name):
    print(f"<{name}>")
    yield name.upper()
    print(f"</{name}>")   # skipped!

with tag("b") as t:
    raise ValueError("boom")`;

const IGNORING = `@contextmanager
def ignoring(*types):
    try:
        yield
    except types:
        pass          # swallowed

with ignoring(KeyError):
    {}["missing"]`;

const MAP = [
  { label: '__enter__()', sub: 'next(gen) → value after yield' },
  { label: '__exit__(None, None, None)', sub: 'next(gen) → expect StopIteration' },
  { label: '__exit__(type, exc, tb)', sub: 'error re-raised AT the yield' },
];

function Scene() {
  const c = useLessonClock();
  const part = c.pick({ 0: 'tag', 6: 'nofinally', 7: 'ignoring', 8: 'rules', 9: 'decorator' });
  const active = c.pick<number>({ 0: -1, 1: 0, 3: 1, 4: -1, 5: 2 });
  const code = c.pick({ 0: TAG, 3: TAG_OK, 4: TAG });
  const out = c.pick<string[]>({ 0: [], 1: ['<b>'], 3: ['<b>', 'B', '</b>'], 4: ['<b>'], 5: ['<b>', '</b>', 'ValueError: boom ↑'] });
  const gen = c.pick<{ label: string; tone: Tone }>({
    0: { label: 'created — no line has run', tone: 'muted' },
    1: { label: 'running to the yield', tone: 'accent' },
    2: { label: 'suspended at yield', tone: 'info' },
    3: { label: 'finished (StopIteration)', tone: 'success' },
    4: { label: 'suspended at yield', tone: 'info' },
    5: { label: 'exception raised at yield', tone: 'danger' },
  });
  return (
    <>
      <SceneTitle sub="the code before yield is setup, after yield is cleanup">@contextmanager: a generator split at yield</SceneTitle>
      {part === 'tag' && (
        <>
          <CodeBlock
            x={30}
            y={140}
            w={520}
            size="xs"
            lineH={36}
            code={code}
            highlight={c.pick<number[]>({ 0: [1, 9], 1: [3, 5], 2: [5, 9], 3: [10, 7], 4: [10], 5: [5, 7] })}
            highlightTone={c.at(4) && c.step <= 5 ? 'danger' : 'accent'}
            focus
          />
          {MAP.map((m, i) => (
            <Box key={m.label} x={785} y={200 + i * 120} w={400} h={92} label={m.label} sub={m.sub} mono labelSize="xs" tone={i === active ? 'accent' : 'muted'} fill={i === active ? 'soft' : 'surface'} glow={c.step === 5 && i === 2} show={c.at(1)} delay={i * 0.1} />
          ))}
          <Box x={785} y={590} w={380} h={80} label={gen.label} labelSize="sm" tone={gen.tone} fill="soft" tag="generator state" />
          <Label x={40} y={580} anchor="start" size="sm" tone="muted" show={c.at(1)}>
            printed:
          </Label>
          {out.map((ln, i) => (
            <Label key={`${ln}-${i}`} x={160} y={580 + i * 38} anchor="start" size="sm" mono tone={ln.startsWith('ValueError') ? 'danger' : 'ink'}>
              {ln}
            </Label>
          ))}
        </>
      )}
      {part === 'nofinally' && (
        <>
          <CodeBlock x={30} y={150} w={600} size="xs" lineH={38} code={NO_FINALLY} highlight={[4, 5]} highlightTone="danger" focus />
          <Box x={820} y={250} w={300} h={110} label="printed: <b>" sub="then ValueError — no </b>" mono labelSize="sm" tone="danger" fill="soft" glow />
          <Label x={500} y={560} size="sm" tone="ink" wrap={860}>
            The exception is raised at the yield and leaves the generator — the line after yield never runs.
          </Label>
          <Label x={500} y={640} size="sm" tone="success" wrap={860}>
            Rule: if cleanup must run, put the yield inside try/finally.
          </Label>
        </>
      )}
      {part === 'ignoring' && (
        <>
          <CodeBlock x={30} y={150} w={560} size="xs" lineH={38} code={IGNORING} highlight={[5, 6]} highlightTone="success" focus />
          <Label x={800} y={220} size="sm" tone="ink" wrap={340}>
            Catch at the yield and don’t re-raise → the generator finishes → StopIteration → __exit__ returns True.
          </Label>
          <Label x={800} y={420} size="sm" tone="muted" wrap={340}>
            Raise a different exception instead → that one propagates (translation).
          </Label>
          <Label x={800} y={560} size="sm" tone="muted" wrap={340}>
            Bare re-raise (or no except) → __exit__ returns False → the original propagates.
          </Label>
        </>
      )}
      {part === 'rules' && (
        <>
          <Table
            x={40}
            y={180}
            colW={[340, 580]}
            rowH={74}
            columns={['generator does…', 'RuntimeError message']}
            rows={[
              ['never yields', '"generator didn\'t yield"'],
              ['yields twice (no error)', '"generator didn\'t stop"'],
              ['yields again after throw', '"generator didn\'t stop after throw()"'],
            ]}
            highlightCols={{ 1: 'danger' }}
          />
          <Label x={500} y={560} size="sm" tone="ink" wrap={860}>
            Exactly one yield per with: the generator is the code before it plus the code after it.
          </Label>
        </>
      )}
      {part === 'decorator' && (
        <>
          <CodeBlock x={60} y={160} w={520} size="sm" code={`@tag("deco")\ndef work():\n    print("working")\n\nwork(); work()`} highlight={[1]} />
          <Label x={790} y={230} size="sm" tone="ink" wrap={340}>
            Each call to work() builds a fresh generator, so the decorator form is reusable.
          </Label>
          <Label x={790} y={400} size="sm" tone="muted" wrap={340}>
            But one cm = tag("x") object is one-shot: a second with cm: fails.
          </Label>
          <Label x={500} y={620} size="sm" tone="faint" wrap={860}>
            {'printed: <deco> working </deco> <deco> working </deco>'}
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: '@contextmanager: a generator split at yield',
  steps: [
    {
      caption: 'Writing a class with two methods is ceremony. `@contextmanager` lets one generator do it: the code **before** `yield` is the setup, the code **after** is the teardown. Calling `tag("b")` runs none of it yet — it creates a generator and wraps it.',
    },
    { caption: '`__enter__` is simply `next(gen)`. The generator runs until it reaches the `yield`, printing `<b>` on the way.' },
    { caption: 'The yielded value — `"B"` — is what `__enter__` returns, so it becomes `t`. The generator now sits **suspended at the yield**, its frame and locals kept alive, while the `with` body runs.' },
    { caption: 'Normal exit: `__exit__(None, None, None)` calls `next(gen)` again. The generator resumes after `yield`, its `finally` prints `</b>`, and it falls off the end — `StopIteration`, which `__exit__` turns into `return False`.' },
    { caption: 'Now the real case: the body raises `ValueError("boom")`. `__exit__` receives it. How does it get the generator to clean up?' },
    {
      caption: '`__exit__` re-raises the exception **inside the generator, at the `yield` line**. The `finally` runs and prints `</b>`, the same exception comes back out, and `__exit__` returns `False` so `with` re-raises it.',
      duration: 11000,
      checkpoint: {
        prompt: 'The with body raises `ValueError`. What does `@contextmanager`’s `__exit__` do with it?',
        options: ['Ignores the generator and lets the error propagate', 'Raises it inside the generator, at the yield', 'Calls gen.close(), which skips the finally block'],
        answer: 1,
        explanation: 'To the generator, it looks as if the yield line itself raised — so try/except/finally around the yield all apply.',
      },
    },
    {
      caption: 'The classic bug: no `try/finally`. The exception is raised at `yield` and leaves the generator immediately, so the teardown line after `yield` **never runs** — a leaked lock, an unclosed file.',
      duration: 9000,
      checkpoint: {
        prompt: '`yield name.upper()` followed directly by `print(f"</{name}>")` — no try. The with body raises. Does the closing tag print?',
        options: ['Yes — __exit__ always resumes the generator to the end', 'No — the exception is raised at the yield and skips the rest'],
        answer: 1,
        explanation: 'The error is raised at the yield; with nothing catching it, the generator ends right there with the exception.',
      },
    },
    {
      caption: 'Suppression in generator form: **catch** the exception around `yield` and don’t re-raise. The generator finishes normally, `StopIteration` reaches `__exit__`, and it returns `True`. Raising a *different* exception translates it.',
    },
  ],
  Scene,
});
