'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock, type MemObject, type MemVar } from '@/lesson';

const CODE = `x = 300
y = x
x = 'hi'
y = None`;

function Scene() {
  const c = useLessonClock();
  const objs: MemObject[] = [];
  // step 0: object built, no name yet; step 1: x bound
  objs.push({
    id: 'i300',
    x: 760,
    y: 300,
    type: 'int',
    value: '300',
    w: 220,
    refcount: c.at(1) ? c.pick({ 1: 1, 3: 2, 4: 1, 8: 0 }) : undefined,
    tone: c.during(0, 0) || c.during(3, 3) ? 'accent' : undefined,
    freed: c.at(8),
  });
  if (c.at(4)) objs.push({ id: 'shi', x: 760, y: 500, type: 'str', value: "'hi'", w: 220, refcount: 1, tone: c.during(4, 4) ? 'accent' : undefined });
  if (c.at(8)) objs.push({ id: 'none', x: 760, y: 660, type: 'NoneType', value: 'None', w: 220 });
  const vars: MemVar[] = [];
  if (c.at(1)) vars.push({ name: 'x', ref: c.at(4) ? 'shi' : 'i300', tone: c.during(1, 1) || c.during(4, 4) ? 'accent' : undefined });
  if (c.at(3)) vars.push({ name: 'y', ref: c.at(8) ? 'none' : 'i300', tone: c.during(3, 3) || c.at(8) ? 'accent' : undefined });
  const ns = c.pick({
    0: '{ }',
    1: "{'x': <int 300>}",
    3: "{'x': <int 300>, 'y': <int 300>}",
    4: "{'x': <str 'hi'>, 'y': <int 300>}",
    8: "{'x': <str 'hi'>, 'y': None}",
  });
  return (
    <>
      <SceneTitle sub="evaluate the right side, then bind the name">What `=` actually does</SceneTitle>
      <CodeBlock x={60} y={140} w={420} code={CODE} highlight={c.pick({ 0: [1], 3: [2], 4: [3], 8: [4] })} focus />
      <Memory top={420} frameW={260} frames={[{ id: 'g', name: 'module globals', vars }]} objects={objs} />
      <Label x={60} y={330} anchor="start" size="xs" mono tone="muted" show={c.during(1, 1) || c.during(7, 8)}>
        {`globals() → ${ns}`}
      </Label>
      <Label x={760} y={185} size="xs" mono tone="faint" show={c.during(2, 2)}>
        id · type · value
      </Label>
      <Label x={760} y={400} size="sm" tone="muted" show={c.during(2, 2)} wrap={380}>
        Every object has an identity, a type and a value.
      </Label>
      <Label x={380} y={700} anchor="start" size="sm" tone="muted" show={c.during(6, 6)} wrap={560}>
        type(x) asks the object. The name itself has no type.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'What `=` actually does',
  steps: [
    {
      caption: '`x = 300` runs in two phases. First Python **evaluates the right-hand side**. Here that creates an `int` object with value 300 on the heap. No name refers to it yet.',
      notes: 'The badge in the top-right of each object is its reference count (ob_refcnt), simplified. Real counts are higher because the compiled code object also holds the constant 300.',
    },
    { caption: 'Second, Python **binds** the name `x` to that object. The module namespace is literally a dict, so binding means storing the key `x` with a reference to the object as its value.' },
    {
      caption: 'Each object carries three things: an **identity** (`id(obj)`, fixed for its lifetime), a **type** and a **value**. In CPython, `id()` happens to be the memory address.',
      notes: 'id() being the address is a CPython implementation detail; the language only guarantees a unique integer for the object’s lifetime. Ids can be reused after an object is freed.',
    },
    { caption: '`y = x` evaluates `x`, which gives the object `x` refers to, then binds `y` to it. No new int is created. The object now has two references.' },
    { caption: '`x = \'hi\'` builds a `str` object and **rebinds** `x` to it. The arrow moves. The int 300 is untouched, and `y` still refers to it.' },
    {
      caption: 'So what is `y` now?',
      checkpoint: {
        prompt: 'After `x = 300; y = x; x = \'hi\'`, what is `y`?',
        options: ['`\'hi\'`, because `y` follows `x`', '`300`', '`None`'],
        answer: 1,
        explanation: '`y = x` bound `y` to the int object, not to the name `x`. Rebinding `x` later moves only `x`’s arrow.',
      },
    },
    { caption: '`y` is still `300`. Notice also that `x` went from an int to a str without complaint. **Names have no type; objects do.** That is what “dynamically typed” means.' },
    { caption: 'You can see the namespace dict yourself with `globals()` at module level, or `locals()` inside a function. It maps each name to the object it currently refers to.' },
    {
      caption: '`y = None` rebinds the last name. The int now has **zero** references, so CPython frees it immediately. Objects are never destroyed by assignment directly; they are freed when nothing refers to them any more.',
      duration: 9000,
      notes: 'Freeing at refcount zero is CPython behaviour; see py.python-memory-model-refcount-gc for refcounting and the cycle collector.',
    },
  ],
  Scene,
});
