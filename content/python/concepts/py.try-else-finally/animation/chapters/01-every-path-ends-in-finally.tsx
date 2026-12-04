'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CODE = `def load(text):
    try:
        n = int(text)
    except ValueError:
        print("bad input")
        return None
    else:
        print("ok")
        return n
    finally:
        print("cleanup")`;

type Part = 'try' | 'except' | 'else' | 'finally';

interface Frame {
  call: string;
  lines: number[];
  tone: Tone;
  active: Part[];
  done: Part[];
  out: string[];
}

const F: Record<number, Frame> = {
  0: { call: '', lines: [2, 4, 7, 10], tone: 'accent', active: [], done: [], out: [] },
  1: { call: 'load("5")', lines: [3], tone: 'accent', active: ['try'], done: [], out: [] },
  2: { call: 'load("5")', lines: [7, 8], tone: 'success', active: ['else'], done: ['try'], out: ['ok'] },
  3: { call: 'load("5")', lines: [9, 10, 11], tone: 'success', active: ['finally'], done: ['try', 'else'], out: ['ok', 'cleanup', '→ returns 5'] },
  4: { call: 'load("x")', lines: [3, 4, 5], tone: 'danger', active: ['except'], done: ['try'], out: ['bad input'] },
  5: { call: 'load("x")', lines: [6, 10, 11], tone: 'warning', active: ['finally'], done: ['try', 'except'], out: ['bad input', 'cleanup', '→ returns None'] },
  6: { call: 'load(None)', lines: [3, 10, 11], tone: 'danger', active: ['finally'], done: ['try'], out: ['cleanup', 'TypeError: program stops'] },
  7: { call: '', lines: [7, 10], tone: 'accent', active: ['else', 'finally'], done: [], out: [] },
};

const NODES: Record<Part, { x: number; y: number }> = {
  try: { x: 795, y: 230 },
  except: { x: 700, y: 360 },
  else: { x: 890, y: 360 },
  finally: { x: 795, y: 490 },
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(F);
  const toneOf = (p: Part): Tone => (f.active.includes(p) ? f.tone : f.done.includes(p) ? 'muted' : 'faint');
  const used = (a: Part, b: Part) => (f.done.includes(a) || f.active.includes(a)) && (f.done.includes(b) || f.active.includes(b));
  return (
    <>
      <SceneTitle sub="else runs only on success; finally runs on every path">else and finally</SceneTitle>
      <CodeBlock x={30} y={135} w={530} lineH={40} code={CODE} highlight={f.lines} highlightTone={f.tone} focus={!c.during(0, 0)} />

      <Label x={795} y={160} size="sm" mono weight={620} tone="accent" show={f.call !== ''}>
        {f.call}
      </Label>
      {(Object.keys(NODES) as Part[]).map((p) => (
        <Box key={p} x={NODES[p].x} y={NODES[p].y} w={p === 'try' || p === 'finally' ? 220 : 170} h={64} label={p} mono tone={toneOf(p)} fill={f.active.includes(p) ? 'soft' : 'surface'} glow={f.active.includes(p) && p === 'finally' && c.during(3, 3)} />
      ))}
      <Arrow from={[NODES.try.x, NODES.try.y]} to={[NODES.except.x, NODES.except.y]} trim={[34, 34]} tone={used('try', 'except') ? 'danger' : 'faint'} />
      <Label x={690} y={290} anchor="end" size="xs" tone="faint">
        error
      </Label>
      <Arrow from={[NODES.try.x, NODES.try.y]} to={[NODES.else.x, NODES.else.y]} trim={[34, 34]} tone={used('try', 'else') ? 'success' : 'faint'} />
      <Label x={900} y={290} anchor="start" size="xs" tone="faint">
        no error
      </Label>
      <Arrow from={[NODES.except.x, NODES.except.y]} to={[NODES.finally.x, NODES.finally.y]} trim={[34, 34]} tone={used('except', 'finally') ? 'warning' : 'faint'} />
      <Arrow from={[NODES.else.x, NODES.else.y]} to={[NODES.finally.x, NODES.finally.y]} trim={[34, 34]} tone={used('else', 'finally') ? 'success' : 'faint'} />
      <Arrow from={[NODES.try.x - 110, NODES.try.y]} to={[NODES.finally.x - 110, NODES.finally.y]} bend={0.45} tone="danger" dashed show={c.during(6, 6)} />

      <Box x={795} y={640} w={380} h={140} tag="output" tone="faint" fill="surface" show={f.out.length > 0} />
      {f.out.map((line, i) => (
        <Label key={line} x={625} y={600 + i * 40} anchor="start" size="sm" mono tone={line.startsWith('TypeError') ? 'danger' : line.startsWith('→') ? 'muted' : 'ink'}>
          {line}
        </Label>
      ))}

      <Label x={290} y={660} size="sm" weight={620} tone="accent" wrap={500} show={c.during(0, 0)}>
        two more parts: else and finally
      </Label>
      <Label x={290} y={660} size="sm" weight={620} tone="success" wrap={500} show={c.during(3, 3)}>
        return n waits: finally runs first
      </Label>
      <Label x={290} y={660} size="sm" weight={620} tone="danger" wrap={500} show={c.during(6, 6)}>
        finally runs, then the error keeps going up
      </Label>
      <Label x={290} y={660} size="sm" weight={620} tone="accent" wrap={500} show={c.at(7)}>
        else: only on success. finally: always, for cleanup
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Every path ends in finally',
  steps: [
    { caption: 'A `try` statement can have two more parts: **`else`**, which runs only if the `try` block raised nothing, and **`finally`**, which runs **no matter what**.' },
    { caption: 'Call `load("5")`. The `try` block runs `int("5")`, which works: `n` is 5 and no exception is raised.' },
    { caption: 'No exception, so `except` is skipped and **`else` runs**: it prints "ok". Only the risky line sits in `try`; the success code lives in `else`.' },
    {
      caption: '`return n` is reached, but before the function hands back 5, **`finally` runs** and prints "cleanup". Only then does the function return.',
      duration: 8500,
      checkpoint: {
        prompt: 'The else branch reaches `return n`. Is "cleanup" printed?',
        options: ['No: return leaves the function immediately', 'Yes: finally runs before the function returns'],
        answer: 1,
        explanation: 'When a function leaves from inside a try statement, finally runs first; the return value is handed back after it.',
      },
    },
    { caption: 'Now `load("x")`. `int("x")` raises `ValueError`, so the matching `except` runs and prints "bad input". `else` is skipped.' },
    { caption: '`return None` is reached, and again `finally` runs first: "cleanup". Success or handled error, every path ends in `finally`.' },
    { caption: 'Last, `load(None)`. `int(None)` raises a `TypeError`, which no `except` matches. `finally` **still runs**, then the error keeps going up and stops the program.', duration: 8500 },
    { caption: 'Rule: `else` holds code that should run only on success; `finally` holds **cleanup** that must always happen, such as closing a file or releasing a connection.' },
  ],
  Scene,
});
