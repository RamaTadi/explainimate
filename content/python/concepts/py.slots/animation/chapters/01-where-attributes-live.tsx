'use client';
import { Arrow, Box, Callout, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const PLAIN = `class P:
    def __init__(self, x, y):
        self.x = x
        self.y = y

p = P(1, 2)
p.z = 3
print(vars(p))`;

const SLOTTED = `class S:
    __slots__ = ('x', 'y')
    def __init__(self, x, y):
        self.x = x
        self.y = y

s = S(1, 2)
s.z = 3`;

function Scene() {
  const c = useLessonClock();
  const slotted = c.at(4);
  const failed = c.at(6);
  return (
    <>
      <SceneTitle sub="a regular class vs. one with __slots__">Where do attributes live?</SceneTitle>
      <CodeBlock
        x={40}
        y={140}
        w={490}
        lineH={40}
        code={slotted ? SLOTTED : PLAIN}
        highlight={c.pick<number[]>({ 0: [1, 2, 3, 4], 1: [6], 2: [7], 3: [8], 4: [2], 5: [7], 6: [8], 7: [] })}
        highlightTone={failed && !c.at(7) ? 'danger' : 'accent'}
        focus={!c.at(7)}
      />

      {!slotted && (
        <>
          <Box x={760} y={200} w={320} h={84} tag="p" label="P object" sub="header + pointer to its __dict__" labelSize="sm" show={c.at(1)} />
          <Arrow from={[760, 242]} to={[760, 318]} show={c.at(1)} trim={[0, 4]} label="__dict__" labelOffset={70} />
          <Table
            x={620}
            y={330}
            colW={[140, 140]}
            rowH={50}
            columns={['key', 'value']}
            rows={c.at(2) ? [["'x'", '1'], ["'y'", '2'], ["'z'", '3']] : [["'x'", '1'], ["'y'", '2']]}
            rowKeys={c.at(2) ? ['x', 'y', 'z'] : ['x', 'y']}
            highlightRows={c.during(2, 2) ? { 2: 'accent' } : {}}
            show={c.at(1)}
          />
          <Label x={760} y={560} size="sm" mono tone="accent" show={c.at(3)}>
            {"{'x': 1, 'y': 2, 'z': 3}"}
          </Label>
          <Label x={760} y={610} size="sm" tone="muted" show={c.at(3)} wrap={340}>
            Any name, any time: a hash table per instance.
          </Label>
        </>
      )}

      {slotted && (
        <>
          <Box x={760} y={250} w={340} h={170} tag="s (S object)" tone={failed ? 'danger' : 'ink'} glow={c.during(6, 6)}>
            <Label x={0} y={-50} size="sm" tone="muted" mono>
              ob_refcnt · ob_type
            </Label>
            <Box x={-80} y={25} w={130} h={60} label="x → 1" mono labelSize="sm" tone="accent" fill="soft" />
            <Box x={80} y={25} w={130} h={60} label="y → 2" mono labelSize="sm" tone="accent" fill="soft" />
          </Box>
          <Label x={760} y={375} size="sm" tone="faint">
            no __dict__ to grow
          </Label>
          <Callout at={[760, 500]} text="AttributeError: 'S' object has no attribute 'z'" tone="danger" width={400} show={failed} />
        </>
      )}

      <Label x={500} y={690} size="sm" tone="muted" wrap={900} show={c.at(7)}>
        Fixed fields, no per-instance dict → less memory per object, and typos fail loudly.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Where do attributes live?',
  steps: [
    { caption: 'Start with an ordinary class `P` whose `__init__` sets two attributes, `x` and `y`. Nothing special — this is how most Python classes look.' },
    { caption: 'Create `p = P(1, 2)`. Conceptually the instance holds a pointer to its own **attribute dictionary**, `p.__dict__`, mapping names to values.' },
    { caption: 'Assign `p.z = 3` — a name the class never mentioned. It just works: the dictionary gets a new key. Python objects are open by default.' },
    { caption: '`vars(p)` returns that dictionary: `{\'x\': 1, \'y\': 2, \'z\': 3}`. Flexible — but every instance carries its own hash table of names.' },
    { caption: 'Now class `S` declares `__slots__ = (\'x\', \'y\')`. That one line tells CPython: instances of `S` have exactly these two fields, stored **inside the object** — and no `__dict__`.' },
    {
      caption: 'Same constructor, same values. Now try to add an attribute the class did not declare…',
      checkpoint: {
        prompt: 'With `__slots__ = (\'x\', \'y\')`, what does `s.z = 3` do?',
        options: ['Adds z to s.__dict__ like before', 'Raises AttributeError', 'Silently ignores the assignment', 'Adds z as a class attribute'],
        answer: 1,
        explanation: 'There is no instance `__dict__` and no slot named `z`, so there is nowhere to store it: CPython raises AttributeError.',
      },
    },
    {
      caption: '**AttributeError: \'S\' object has no attribute \'z\'.** With slots there is nowhere to put an undeclared name — no dict to grow.',
      duration: 7000,
      notes: 'Exact message on CPython 3.12.3. 3.13 appends "and no __dict__ for setting new attributes". Verified with python3.12 / python3.13.',
    },
    { caption: 'That is the whole trade: you give up "add any attribute any time" and get a **fixed layout**. The rest of this lesson shows what that layout looks like, what it saves, and where it bites.' },
  ],
  Scene,
});
