'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   class (blueprint) muted, dashed · object red accent · object blue info
 *   a value in flight warning · result success
 */

const CODE = `class Car:
    def __init__(self, color):
        self.color = color
        self.speed = 0

    def accelerate(self, by):
        self.speed += by

red = Car("red")
blue = Car("blue")
red.accelerate(30)
print(red.speed, blue.speed)`;

const CLS = { x: 760, y: 250 };
const RED = { x: 650, y: 500 };
const BLUE = { x: 870, y: 500 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const redSpeed = s >= 4 ? 30 : 0;
  const hl = c.pick<number[]>({ 0: [1, 2, 3, 4, 5, 6, 7], 1: [2, 3, 4], 2: [9], 3: [10], 4: [11], 5: [12] });

  return (
    <>
      <SceneTitle sub="a class describes; an object exists">Classes and objects</SceneTitle>

      <CodeBlock x={20} y={140} w={505} lineH={38} code={CODE} highlight={hl} focus show={diagram} />

      {/* the class: a blueprint, not a car */}
      <Box x={CLS.x} y={CLS.y} w={380} h={140} tag="class Car (blueprint)" label="fields: color, speed" sub="method: accelerate(by)" labelSize="sm" tone="muted" fill="none" dashed show={diagram} glow={s === 0 || s === 1} glowTone="muted" />
      <Label x={CLS.x} y={CLS.y + 100} size="xs" tone="faint" show={s === 0}>
        no car exists yet
      </Label>
      <Label x={CLS.x} y={CLS.y + 100} size="xs" tone="muted" show={s === 1}>
        __init__ runs once per new object
      </Label>

      {/* stamping out objects */}
      {s === 2 && <Travel key="r" path={[[CLS.x - 60, CLS.y + 72], [RED.x, RED.y - 80]]} label="new" size="xs" tone="warning" absorb duration={0.9} />}
      {s === 3 && <Travel key="b" path={[[CLS.x + 60, CLS.y + 72], [BLUE.x, BLUE.y - 80]]} label="new" size="xs" tone="warning" absorb duration={0.9} />}
      <Box x={RED.x} y={RED.y} w={200} h={150} tag="object: red" label="color: red" sub={`speed=${redSpeed}`} mono labelSize="sm" tone="accent" fill="soft" show={diagram && s >= 2} delay={s === 2 ? 0.8 : 0} glow={s === 4 || s === 5} />
      <Box x={BLUE.x} y={BLUE.y} w={200} h={150} tag="object: blue" label="color: blue" sub="speed=0" mono labelSize="sm" tone="info" fill="soft" show={diagram && s >= 3} delay={s === 3 ? 0.8 : 0} glow={s === 5} glowTone="info" />

      {/* step 4: the method runs with self = red */}
      <Arrow from={[CLS.x - 110, CLS.y + 74]} to={[RED.x, RED.y - 104]} tone="accent" dashed show={s === 4} draw />
      <Label x={RED.x + 40} y={RED.y - 140} anchor="start" size="xs" tone="accent" show={s === 4} delay={0.3}>
        self = red
      </Label>
      {s === 4 && <Travel key="by" path={[[RED.x - 160, RED.y + 120], [RED.x, RED.y + 30]]} label="by=30" size="xs" tone="warning" absorb duration={1} delay={0.6} />}
      <Label x={750} y={640} size="sm" mono tone="success" show={s === 5} delay={0.3}>
        prints: 30 0
      </Label>
      <Label x={750} y={680} size="xs" tone="muted" show={s === 5} delay={0.6}>
        each object keeps its own fields
      </Label>

      <Table
        x={60}
        y={190}
        columns={['class', 'object (instance)']}
        colW={[440, 440]}
        rowH={64}
        rows={[
          ['a blueprint, written once', 'a thing built from it, many'],
          ['defines fields and methods', 'holds its own field values'],
          ['Car', 'red, blue'],
        ]}
        highlightCols={{ 1: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={510} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.6}>
        Methods are shared code; field values belong to each object.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        A class is a blueprint of fields and methods. An object is an instance built from it, with its own field values; the constructor sets them at creation.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One blueprint, many objects',
  steps: [
    { caption: 'A **class** is a blueprint. `Car` lists the **fields** (data) each car will hold, `color` and `speed`, and the **methods** (functions) every car can run, here `accelerate`. Writing the class builds no car.', duration: 12000 },
    { caption: 'The **constructor**, named `__init__` in Python, runs automatically each time a new object is made. It sets the starting field values on `self`, the new object being built.', duration: 11000 },
    { caption: '`Car("red")` builds one **object**, also called an **instance** of `Car`. The constructor sets its `color` to `"red"` and its `speed` to 0, and the name `red` now refers to it.', duration: 11000 },
    { caption: '`Car("blue")` stamps out a second object from the same blueprint. It has its own `color` and its own `speed`, separate from `red`.', duration: 9500 },
    { caption: '`red.accelerate(30)` runs the method code written once in the class, with `self` set to `red`. Only `red.speed` changes, to 30.', duration: 11000 },
    {
      caption: 'So `print(red.speed, blue.speed)` shows `30 0`. The method code is shared, but **each object keeps its own field values**.',
      duration: 10000,
      checkpoint: {
        prompt: 'After red.accelerate(30), what does print(red.speed, blue.speed) show?',
        options: ['30 30', '30 0', '0 0'],
        answer: 1,
        explanation: 'Each object has its own `speed` field. The method changed only the object it was called on, `red`, so `blue.speed` is still 0.',
      },
    },
    { caption: 'Side by side: the class is written once and describes; objects are many and each holds its own data. Like a cookie cutter and the cookies it cuts.', duration: 10000 },
    { caption: 'The interview answer: a class is a blueprint of fields and methods; an object is an instance built from it with its own field values, and the constructor sets those values when the object is created.', duration: 9500 },
  ],
  Scene,
});
