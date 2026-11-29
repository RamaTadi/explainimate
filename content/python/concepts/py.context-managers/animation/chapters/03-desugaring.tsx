'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const DESUGAR = `manager = (EXPRESSION)
enter = type(manager).__enter__
exit = type(manager).__exit__
value = enter(manager)
hit_except = False

try:
    TARGET = value
    SUITE
except:
    hit_except = True
    if not exit(manager, *sys.exc_info()):
        raise
finally:
    if not hit_except:
        exit(manager, None, None, None)`;

const MULTI = `with A() as a, B() as b:
    body`;

const NESTED = `with A() as a:
    with B() as b:
        body`;

interface Path {
  label: string;
  sub: string;
  tone: Tone;
}

function Scene() {
  const c = useLessonClock();
  const desugarView = c.step <= 8;
  const path = c.pick<Path | null>({
    0: null,
    4: { label: 'normal end', sub: 'exit(manager, None, None, None)', tone: 'success' },
    5: { label: 'exception', sub: 'exit(manager, type, value, tb)', tone: 'accent' },
    6: { label: '__exit__ → True', sub: 'swallowed; continue after with', tone: 'success' },
    7: { label: '__exit__ → falsy', sub: 'bare raise: original propagates', tone: 'danger' },
    8: { label: 'return / break', sub: 'not an exception → finally path', tone: 'info' },
  });
  return (
    <>
      <SceneTitle sub="Python 3.12 language reference §8.5 — “semantically equivalent to”">What with really expands to</SceneTitle>
      {desugarView && (
        <>
          <CodeBlock
            x={30}
            y={135}
            w={590}
            size="xs"
            lineH={32}
            code={DESUGAR}
            highlight={c.pick<number[]>({ 0: [], 1: [1, 2, 3], 2: [4], 3: [8], 4: [9, 14, 15, 16], 5: [10, 11, 12], 6: [12, 14, 15], 7: [12, 13], 8: [9, 14, 15, 16] })}
            highlightTone={c.step === 7 ? 'danger' : 'accent'}
            focus={c.at(1)}
          />
          <Label x={650} y={190} anchor="start" size="sm" mono tone="ink" show={c.step < 1}>
            with EXPRESSION as TARGET:
          </Label>
          <Label x={710} y={232} anchor="start" size="sm" mono tone="ink" show={c.step < 1}>
            SUITE
          </Label>
          <Label x={800} y={300} size="xs" tone="faint" wrap={330} show={c.step < 1}>
            ← is rewritten as the code on the left
          </Label>
          <Label x={800} y={210} size="sm" tone="ink" wrap={330} show={c.step === 1}>
            Evaluated once. Both methods fetched from the type — before anything runs.
          </Label>
          <Label x={800} y={250} size="sm" tone="ink" wrap={330} show={c.step === 2}>
            enter() is called OUTSIDE the try: if it raises, exit never runs.
          </Label>
          <Label x={800} y={370} size="sm" tone="ink" wrap={330} show={c.step === 3}>
            The as-assignment is INSIDE the try: if unpacking fails, exit still runs.
          </Label>
          {path && (
            <Box key={path.label} x={800} y={c.step === 5 || c.step === 7 ? 560 : 330} w={330} h={110} label={path.label} sub={path.sub} mono labelSize="sm" tone={path.tone} fill="soft" glow={c.step === 6} />
          )}
          <Label x={800} y={680} size="xs" tone="faint" wrap={330} show={c.step === 6}>
            hit_except is True, so finally does not call exit a second time
          </Label>
          <Label x={800} y={450} size="xs" tone="faint" wrap={330} show={c.step === 8}>
            exit’s return value is ignored on this path
          </Label>
        </>
      )}
      {c.at(9) && (
        <>
          <CodeBlock x={60} y={200} w={420} size="sm" code={MULTI} highlight={[1]} />
          <Arrow from={[500, 260]} to={[570, 260]} tone="accent" label="same as" labelSize="xs" />
          <CodeBlock x={590} y={200} w={360} size="sm" code={NESTED} highlight={[2]} />
          <Label x={500} y={450} size="sm" tone="ink" wrap={820}>
            B is entered last and exits first. If B’s __exit__ suppresses, A’s __exit__ sees three Nones.
          </Label>
          <Label x={500} y={540} size="sm" tone="muted" wrap={820}>
            {'Parenthesized form — with (A() as a, B() as b): — official since Python 3.10.'}
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'What with really expands to',
  steps: [
    {
      caption: 'The language reference doesn’t describe `with` loosely: it gives an exact rewrite. `with EXPRESSION as TARGET: SUITE` is **semantically equivalent** to this code.',
      notes: 'Quoted from The Python Language Reference 3.12, §8.5 “The with statement”. It is a specification of semantics, not the bytecode CPython emits (CPython compiles to BEFORE_WITH and an exception-table handler that calls __exit__).',
    },
    { caption: 'Lines 1–3: the expression is evaluated **once**, and both `__enter__` and `__exit__` are fetched from `type(manager)` — this is where chapter 2’s `TypeError` comes from.' },
    { caption: 'Line 4: `enter(manager)` is called **outside** the `try`. If it raises, nothing below runs — so `__exit__` is never called.' },
    {
      caption: 'Line 8: the `as` assignment happens **inside** the `try`. If it fails — say `as (a, b)` on a value that can’t be unpacked — `__exit__` still runs and receives that error.',
      notes: 'Verified on 3.12: __enter__ returning 5 with `as (a, b)` → __exit__ receives TypeError (“cannot unpack non-iterable int object”), which then propagates.',
    },
    { caption: '**Normal path.** The suite finishes, `except` is skipped, and `finally` sees `hit_except` is `False`, so it calls `exit(manager, None, None, None)`.' },
    { caption: '**Exception path.** The bare `except:` catches *anything*, even `KeyboardInterrupt`. It sets `hit_except` and calls `exit(manager, *sys.exc_info())` — the exception’s **type, value and traceback**.' },
    {
      caption: 'If `__exit__` returns `True`, `if not True` skips the `raise`. The exception is **swallowed**, and execution continues with the statement **after** the `with` block.',
      duration: 9000,
      checkpoint: {
        prompt: 'The suite raised and `__exit__` returned `True`. What happens next?',
        options: ['The exception is re-raised anyway', 'It is swallowed; execution continues after the with block', '`finally` calls __exit__ a second time'],
        answer: 1,
        explanation: '`if not exit(...)` is false, so `raise` is skipped. In `finally`, `hit_except` is True, so `exit` is not called again.',
      },
    },
    { caption: 'If it returns anything **falsy** — `False`, `None`, `0` — the bare `raise` re-raises the original exception, original traceback intact.' },
    {
      caption: '`return`, `break` and `continue` inside the block are not exceptions: they go through `finally`, so `__exit__` gets three `None`s and its return value is **ignored**. Then the `return` completes.',
      notes: 'Verified: a function returning 42 from inside `with Tag("r")` prints </r> first, then the caller gets 42. In every case __exit__ runs exactly once.',
    },
    { caption: 'Several managers in one statement are just nesting: `with A() as a, B() as b:` means `with A()` containing `with B()`. `B` is entered last and exits first.' },
  ],
  Scene,
});
