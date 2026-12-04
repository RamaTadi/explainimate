'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `class Point:
    def __new__(cls, x, y):
        print("1. __new__ creates")
        obj = super().__new__(cls)
        return obj
    def __init__(self, x, y):
        print("2. __init__ fills in")
        self.x, self.y = x, y

p = Point(1, 2)`;

const UPPER = `class Upper(str):
    def __new__(cls, text):
        return super().__new__(cls, text.upper())

Upper("hi")      # 'HI'`;

const ROW = 560;
const OBJ = 670;
const CALL_X = 125;
const NEW_X = 390;
const INIT_X = 675;
const P_X = 910;

function Scene() {
  const c = useLessonClock();
  const highlight = c.pick<number[]>({ 0: [10], 1: [2, 3, 4, 5], 2: [6, 7, 8], 3: [10], 4: [2, 6], 5: [2, 3] });
  const objX = c.pick({ 0: NEW_X, 2: INIT_X, 3: P_X - 35 });
  const filled = c.at(2);
  const timeline = c.during(0, 4);
  return (
    <>
      <SceneTitle sub="__new__ creates the object, __init__ fills it in">__new__ vs __init__</SceneTitle>
      <CodeBlock x={30} y={140} w={c.at(5) ? 900 : 590} lineH={32} lineNumbers={false} code={c.at(5) ? UPPER : CODE} highlight={highlight} focus={c.during(1, 4)} />

      {/* console output */}
      <Label x={810} y={160} size="sm" tone="faint" show={c.during(1, 4)}>
        printed
      </Label>
      <Label x={660} y={210} size="sm" mono tone="accent" anchor="start" show={c.during(1, 4)}>
        1. __new__ creates
      </Label>
      <Label x={660} y={255} size="sm" mono tone="accent" anchor="start" show={c.during(2, 4)}>
        2. __init__ fills in
      </Label>

      {/* the creation timeline */}
      <Box x={CALL_X} y={ROW} w={190} h={70} mono labelSize="sm" label="Point(1, 2)" tone={c.during(0, 0) ? 'accent' : 'ink'} show={timeline} />
      <Arrow from={[CALL_X + 97, ROW]} to={[NEW_X - 102, ROW]} tone="muted" show={timeline} />
      <Box x={NEW_X} y={ROW} w={200} h={70} mono labelSize="sm" label="__new__(cls)" sub="creates" tone={c.during(1, 1) || c.at(4) ? 'accent' : 'ink'} glow={c.at(4)} show={timeline} />
      <Arrow from={[NEW_X + 102, ROW]} to={[INIT_X - 117, ROW]} tone="muted" show={timeline} />
      <Box x={INIT_X} y={ROW} w={230} h={70} mono labelSize="sm" label="__init__(self)" sub="fills in" tone={c.during(2, 2) ? 'accent' : 'ink'} show={timeline} />
      <Arrow from={[INIT_X + 117, ROW]} to={[P_X - 52, ROW]} tone="muted" show={timeline} />
      <Box x={P_X} y={ROW} w={100} h={70} mono labelSize="sm" label="p" tone={c.during(3, 3) ? 'success' : 'ink'} show={timeline} />

      <Box
        key="obj"
        x={objX}
        y={OBJ}
        w={220}
        h={70}
        mono
        labelSize="sm"
        label="Point object"
        sub={filled ? 'x=1, y=2' : '(empty)'}
        tone={c.at(3) ? 'success' : 'info'}
        fill="soft"
        dashed={!filled}
        show={c.during(1, 4)}
      />

      <Label x={810} y={340} size="sm" tone="muted" wrap={340} show={c.during(1, 1)}>
        cls is the class: no object exists yet
      </Label>
      <Label x={810} y={340} size="sm" tone="muted" wrap={340} show={c.during(2, 2)}>
        self is the object __new__ just made
      </Label>
      <Label x={810} y={340} size="sm" weight={620} tone="success" wrap={340} show={c.during(3, 3)}>
        the finished object is the result of Point(1, 2)
      </Label>
      <Label x={810} y={330} size="sm" weight={620} tone="accent" wrap={340} show={c.during(4, 4)}>
        constructor: __new__
      </Label>
      <Label x={810} y={390} size="sm" weight={620} tone="ink" wrap={340} show={c.during(4, 4)}>
        initialiser: __init__
      </Label>

      {/* when to override __new__ */}
      <Label x={500} y={420} size="sm" tone="muted" wrap={880} show={c.at(5)}>
        a str cannot change once created: by the time __init__ runs, the value is fixed
      </Label>
      <Label x={500} y={500} size="sm" weight={620} tone="accent" wrap={880} show={c.at(5)}>
        override __new__ only for objects that cannot change, or to choose which object is returned
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Create, then fill in',
  steps: [
    { caption: '`Point(1, 2)` looks like one action. Python actually makes **two calls**, in order. The two `print`s will show it.' },
    { caption: 'First **`__new__(cls, 1, 2)`**. It receives the **class**, because no object exists yet. `super().__new__(cls)` asks the parent class for a blank Point object, and `__new__` returns it.', duration: 9500 },
    { caption: 'Then **`__init__(self, 1, 2)`** runs on that object. `self` is the object `__new__` just made; `__init__` sets `x` and `y` and returns nothing.', duration: 8500 },
    { caption: 'The finished object is the result of `Point(1, 2)`, and `p` refers to it. Normal classes skip `__new__`: they inherit one that makes the blank object for them.' },
    {
      caption: 'So **`__new__` is the constructor**: it creates the object. **`__init__` is the initialiser**: it sets up an object that already exists.',
      checkpoint: {
        prompt: 'Which method actually creates the new object?',
        options: ['__init__', '__new__', 'Both create one each'],
        answer: 1,
        explanation: '__new__ creates and returns the object; __init__ only receives it as self and fills in its attributes.',
      },
    },
    { caption: 'When do you override `__new__`? When the object **cannot change** after it is created, like a subclass of `str`: the value must be set in `__new__`. Or to control which object comes back. Otherwise, `__init__` is enough.', duration: 10000 },
  ],
  Scene,
});
