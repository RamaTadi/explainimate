'use client';
import { Arrow, Box, Callout, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

// [plain line, answered line, step at which the answer appears]
const LINES: [string, string, number][] = [
  ['print(type(42))', "print(type(42))    # <class 'int'>", 0],
  ['print(type(int))', "print(type(int))   # <class 'type'>", 2],
  ['print(type(type))', "print(type(type))  # <class 'type'>", 3],
  ['print(type.__bases__)', 'print(type.__bases__)  # (object,)', 4],
  ['', '', 0],
  ["Point = type('Point', (), {'x': 1})", "Point = type('Point', (), {'x': 1})", 0],
  ['print(Point.x, type(Point))', 'print(Point.x, type(Point))', 0],
];

function Scene() {
  const c = useLessonClock();
  const hl = c.pick<number[]>({ 0: [1], 1: [2], 3: [3], 4: [4], 5: [6], 6: [7, 8], 7: [] });
  const lines = LINES.map(([plain, answered, at]) => (c.at(at) ? answered : plain));
  if (c.at(6)) lines.push("# 1 <class 'type'>");
  const code = lines.join('\n');
  const typeOn = c.at(2);
  return (
    <>
      <SceneTitle sub="CPython 3.12 · everything is an object — including classes">Classes are objects</SceneTitle>
      <CodeBlock x={40} y={150} w={500} size="xs" lineH={34} code={code} highlight={hl} focus={hl.length > 0} title="types.py" />

      {/* the instance-of chain, bottom to top */}
      <Box x={680} y={640} w={150} h={70} label="42" mono tag="an int object" />
      <Arrow from={[680, 605]} to={[680, 525]} trim={[2, 4]} label="instance of" labelSize="xs" />
      <Box x={680} y={490} w={150} h={70} label="int" mono tag="a class" tone={c.during(1, 1) ? 'accent' : 'ink'} />
      <Label x={680} y={420} size="md" mono tone="accent" show={c.during(1, 1)}>
        type(int) → ?
      </Label>

      <Arrow from={[680, 455]} to={[680, 375]} trim={[2, 4]} label="instance of" labelSize="xs" show={typeOn} tone={c.during(2, 2) ? 'accent' : 'ink'} />
      <Box x={680} y={340} w={160} h={70} label="type" mono tag="a metaclass" show={typeOn} tone={c.during(2, 3) ? 'accent' : 'ink'} glow={c.during(2, 2)} fill={c.during(2, 2) ? 'soft' : 'surface'} />

      {/* type(type) is type */}
      <Arrow from={[760, 322]} to={[760, 358]} bend={-1.6} head="end" show={c.at(3)} tone={c.during(3, 3) ? 'accent' : 'ink'} />
      <Label x={830} y={340} size="xs" mono anchor="start" tone={c.during(3, 3) ? 'accent' : 'muted'} show={c.at(3)}>
        type(type) is type
      </Label>

      {/* object <-> type */}
      <Box x={680} y={190} w={160} h={70} label="object" mono show={c.at(4)} tone={c.during(4, 4) ? 'accent' : 'ink'} />
      <Arrow from={[650, 305]} to={[650, 225]} bend={-0.3} dashed label="subclass of" labelSize="xs" labelOffset={30} show={c.at(4)} tone={c.during(4, 4) ? 'accent' : 'ink'} />
      <Arrow from={[710, 225]} to={[710, 305]} bend={-0.3} label="instance of" labelSize="xs" labelOffset={30} show={c.at(4)} />

      {/* a class made by calling type */}
      <Box x={880} y={560} w={150} h={70} label="Point" mono tag="made by type(…)" show={c.at(5)} tone={c.during(5, 6) ? 'accent' : 'ink'} glow={c.during(5, 5)} sub={c.at(6) ? 'Point.x == 1' : undefined} />
      <Arrow from={[860, 522]} to={[740, 378]} trim={[2, 6]} show={c.at(5)} label="instance of" labelSize="xs" />

      <Callout
        at={[290, 610]}
        width={480}
        show={c.during(6, 6)}
        text="class Point:  x = 1   builds the same class as   type('Point', (), {'x': 1})"
      />
      <Callout
        at={[290, 610]}
        width={480}
        show={c.at(7)}
        tone="info"
        text="Lesson map: how the class statement calls a metaclass, every hook it fires, and when a simpler tool is the better choice."
      />
    </>
  );
}

export default defineChapter({
  title: 'Classes are objects',
  steps: [
    { caption: 'Every value in Python is an object, and every object has a type. `type(42)` is `int`: the object 42 is an **instance of** the class `int`.' },
    { caption: 'But `int` is also an object — you can pass it to functions, store it in a list, give it attributes. So it must have a type too.' },
    {
      caption: '`type(int)` is **`type`**. A class whose instances are classes is called a **metaclass**, and `type` is the metaclass behind every ordinary class.',
      duration: 8500,
      checkpoint: {
        prompt: '`int` is an object. What does `type(int)` return?',
        options: ["<class 'int'>", "<class 'object'>", "<class 'type'>", 'It raises TypeError — classes have no type'],
        answer: 2,
        explanation: 'Classes are instances of their metaclass. The default metaclass for every class, built-in or user-defined, is type.',
      },
    },
    {
      caption: 'The chain stops at `type`: `type(type)` is `type` itself. That self-reference is wired up in C; you could not write it in pure Python.',
      notes: 'In CPython, PyType_Type has ob_type = &PyType_Type, set statically in Objects/typeobject.c.',
    },
    {
      caption: '`type` and `object` are tied together twice: `type` is a **subclass** of `object` (`type.__bases__ == (object,)`), and `object` is an **instance** of `type`. Every class, including `type`, ultimately inherits from `object`.',
      duration: 9500,
      notes: 'Verified on CPython 3.12.3: isinstance(type, object) and isinstance(object, type) are both True.',
    },
    {
      caption: 'Since `type` is a class, **calling** it makes an instance — and its instances are classes. `type(name, bases, namespace)` builds a brand-new class with no `class` statement at all.',
      duration: 8500,
    },
    {
      caption: '`Point.x` is 1 and `type(Point)` is `type` — exactly what `class Point: x = 1` would have produced. A `class` statement is, in the end, syntax for calling a metaclass.',
      notes: 'The one-argument form type(obj) returns the type; the three-argument form type(name, bases, dict) creates a class. Same callable, two signatures.',
    },
    {
      caption: 'This lesson opens up that call: which metaclass gets called, the namespace it receives, what `type.__new__` does inside, how conflicts arise — and why you usually want `__init_subclass__` or a decorator instead.',
      duration: 8000,
    },
  ],
  Scene,
});
