'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const CODE = `class Tag:
    def __init__(self, name):
        self.name = name
    def __enter__(self):
        print(f"<{self.name}>")
        return self
    def __exit__(self, exc_type, exc, tb):
        print(f"</{self.name}>")
        return False

with Tag("b") as t:
    print("body", t.name)`;

const MISSING = `class Half:
    def __enter__(self):
        print("entered")
        return self

with Half():
    pass`;

const AS_ROWS = [
  ['Tag("b")', 'self', 'the manager itself'],
  ['open(path)', 'self', 'the file object'],
  ['threading.Lock()', 'True', 'not the lock!'],
  ['suppress(KeyError)', 'None', 'nothing useful'],
];

function Scene() {
  const c = useLessonClock();
  const part = c.pick({ 0: 'run', 6: 'as', 7: 'missing', 8: 'enter-raises' });
  const out = c.pick<string[]>({ 0: [], 2: ['<b>'], 4: ['<b>', 'body b'], 5: ['<b>', 'body b', '</b>'] });
  return (
    <>
      <SceneTitle sub="CPython 3.12 · special methods looked up on the type">The protocol: __enter__ and __exit__</SceneTitle>
      {part === 'run' && (
        <>
          <CodeBlock
            x={40}
            y={140}
            w={590}
            size="xs"
            lineH={34}
            code={CODE}
            highlight={c.pick<number[]>({ 0: [4, 7], 1: [11], 2: [4, 5, 6], 3: [6, 11], 4: [12], 5: [7, 8, 9] })}
            focus={c.during(0, 5)}
          />
          <Box x={820} y={200} w={280} h={84} label="Tag object" sub={'name = "b"'} mono labelSize="sm" tone={c.step === 1 ? 'accent' : 'ink'} glow={c.step === 1} show={c.at(1)} tag="the context manager" />
          <Box x={820} y={330} w={160} h={64} label="t" mono labelSize="sm" tone={c.step === 3 ? 'accent' : 'muted'} show={c.at(3)} tag="target" />
          <Arrow from={[820, 298]} to={[820, 242]} tone={c.step === 3 ? 'accent' : 'muted'} show={c.at(3)} trim={[2, 6]} />
          <Label x={820} y={395} size="xs" tone="faint" show={c.at(3)}>
            t = what __enter__ returned
          </Label>
          <Label x={680} y={460} anchor="start" size="sm" tone="muted" show={c.at(2)}>
            printed:
          </Label>
          {out.map((ln, i) => (
            <Label key={ln} x={700} y={505 + i * 40} anchor="start" size="sm" mono tone={i === out.length - 1 && c.step < 6 ? 'accent' : 'ink'}>
              {ln}
            </Label>
          ))}
          <Label x={335} y={640} size="sm" mono tone="accent" show={c.step === 5}>
            __exit__(None, None, None)
          </Label>
          <Label x={335} y={685} size="xs" tone="faint" show={c.step === 5}>
            no exception → three Nones
          </Label>
        </>
      )}
      {part === 'as' && (
        <>
          <Label x={500} y={170} size="sm" tone="muted">
            {'with EXPR as x:   — x gets __enter__’s return value'}
          </Label>
          <Table x={70} y={220} colW={[310, 230, 320]} rowH={66} columns={['EXPR', '__enter__ returns', 'so x is…']} rows={AS_ROWS} highlightRows={{ 2: 'accent' }} />
          <Label x={500} y={610} size="sm" tone="faint" wrap={820}>
            The manager and the target are two different things that often happen to be the same object.
          </Label>
        </>
      )}
      {part === 'missing' && (
        <>
          <CodeBlock x={60} y={150} w={460} size="sm" code={MISSING} highlight={[6]} highlightTone="danger" focus />
          <Box x={500} y={560} w={880} h={100} label="TypeError: 'Half' object does not support the" sub="context manager protocol (missed __exit__ method)" mono labelSize="sm" tone="danger" fill="soft" />
          <Label x={760} y={260} size="sm" tone="muted" wrap={380}>
            “entered” is never printed: both methods are looked up before either is called.
          </Label>
          <Label x={760} y={400} size="sm" tone="muted" wrap={380}>
            Lookup is on type(obj): setting obj.__enter__ on an instance does nothing.
          </Label>
        </>
      )}
      {part === 'enter-raises' && (
        <>
          <Box x={230} y={330} w={300} h={100} label="__enter__()" sub="raises OSError" mono labelSize="md" tone="danger" fill="soft" />
          <Arrow from={[380, 330]} to={[620, 330]} tone="faint" dashed trim={[4, 10]} label="never reached" labelSize="xs" />
          <Box x={770} y={330} w={300} h={100} label="body + __exit__" sub="not run" mono labelSize="md" tone="faint" dashed />
          <Label x={500} y={510} size="sm" tone="ink" wrap={820}>
            If __enter__ fails, the with statement never started — nothing will clean up after it.
          </Label>
          <Label x={500} y={590} size="sm" tone="muted" wrap={820}>
            So __enter__ must either succeed completely or undo its own partial work before raising.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'The protocol: __enter__ and __exit__',
  steps: [
    { caption: 'The whole protocol is two methods. Any class that defines `__enter__(self)` and `__exit__(self, exc_type, exc, tb)` can be used with `with`.' },
    { caption: 'First, the expression after `with` is evaluated: `Tag("b")` builds an ordinary object. That object is the **context manager**.' },
    { caption: 'Python calls its `__enter__()`. Ours prints `<b>` and returns `self`.' },
    { caption: 'The `as t` target is bound to **whatever `__enter__` returned** — here `self`, so `t` happens to be the manager.' },
    { caption: 'Now the body runs as normal code: it prints `body b`.' },
    {
      caption: 'The block ends without an error, so Python calls `__exit__(None, None, None)` — three `None`s mean “no exception”. Ours prints `</b>`.',
      notes: 'Verified on CPython 3.12.3: output is <b>, body b, </b>.',
    },
    {
      caption: '`as` never means “the manager”. A file’s `__enter__` returns the file itself, but `threading.Lock().__enter__()` returns **`True`** and `suppress()` returns `None`.',
      duration: 8500,
      checkpoint: {
        prompt: '`with threading.Lock() as v: print(v)` — what is printed?',
        options: ['<unlocked _thread.lock object …>', 'True', 'None'],
        answer: 1,
        explanation: '`v` is the return value of `Lock.__enter__`, which is `acquire()` — and `acquire()` returns `True`.',
      },
      notes: 'Verified on 3.12: Lock → True, open() → same file object (g is f), contextlib.suppress → None.',
    },
    {
      caption: 'Both methods are looked up on the **type**, and both are looked up **before** `__enter__` is called. A class with no `__exit__` fails with `TypeError` — and “entered” is never printed.',
      notes: 'Since Python 3.11 a missing __enter__/__exit__ raises TypeError (“does not support the context manager protocol”); before 3.11 it was AttributeError. Special-method lookup bypasses the instance dict, so instance attributes named __enter__ are ignored (verified).',
    },
    { caption: 'One more rule: if `__enter__` itself raises, the `with` never started, and **`__exit__` is not called**. An `__enter__` that acquires two things must release the first itself if the second fails.' },
  ],
  Scene,
});
