'use client';
import { Arrow, Box, CodeBlock, Dim, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const Y_TYPE = 215;
const Y_CLASS = 365;
const Y_OBJ = 515;
const W = 220;
const H = 78;

const OBJS = [
  { id: '5', x: 200, label: '5', sub: 'has methods' },
  { id: 'greet', x: 500, label: 'greet', sub: 'has attributes' },
  { id: 'rex', x: 800, label: 'rex = Dog()', sub: 'a Dog object' },
] as const;
const CLASSES = [
  { name: 'int', x: 200, up: 1, toX: 390 },
  { name: 'function', x: 500, up: 2, toX: 500 },
  { name: 'Dog', x: 800, up: 2, toX: 610 },
] as const;

const USE = `things = [5, greet, Dog]
things[1]()     # 'hi'
things[2]()     # a new Dog object`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const call = c.pick<string>({
    0: '',
    1: 'type(5)  →  int',
    2: 'type(greet) → function  ·  type(rex) → Dog',
    3: 'type(Dog)  →  ?',
    4: 'type(Dog) → type  ·  type(int) → type',
    5: 'type(type)  →  type',
    6: '',
  });
  const classTone = (i: number): Tone => (s === 3 ? 'warning' : s === 1 && i === 0 ? 'accent' : s === 2 && i > 0 ? 'accent' : 'ink');
  return (
    <>
      <SceneTitle sub="type(x) returns the class x was made from">Everything is an object</SceneTitle>

      <Dim when={s === 6} to={0.3}>
        {/* objects */}
        {OBJS.map((o, i) => (
          <Box key={o.id} x={o.x} y={Y_OBJ} w={W + 40} h={H} label={o.label} sub={o.sub} mono labelSize="sm" tone="ink" fill="surface" show delay={i * 0.15} />
        ))}

        {/* classes */}
        {CLASSES.map((cl, i) => (
          <Box key={cl.name} x={cl.x} y={Y_CLASS} w={W} h={H} label={cl.name} sub={s >= 4 ? 'also an object' : 'a class'} mono labelSize="sm" tone={classTone(i)} fill={s >= 4 ? 'soft' : 'surface'} glow={s === 3} show={c.at(cl.up)} />
        ))}
        {CLASSES.map((cl) => (
          <Arrow key={`o-${cl.name}`} from={[cl.x, Y_OBJ - H / 2]} to={[cl.x, Y_CLASS + H / 2]} trim={[4, 6]} tone={s === cl.up ? 'accent' : 'muted'} label="type()" labelSize="xs" labelOffset={-48} show={c.at(cl.up)} />
        ))}

        {/* type itself */}
        <Box x={500} y={Y_TYPE} w={300} h={H} label="type" sub="the class of classes" mono labelSize="sm" tone="accent" fill="soft" glow={s === 4 || s === 5} show={c.at(4)} />
        {CLASSES.map((cl, i) => (
          <Arrow key={`c-${cl.name}`} from={[cl.x, Y_CLASS - H / 2]} to={[cl.toX, Y_TYPE + H / 2]} trim={[4, 6]} tone={s === 4 ? 'accent' : 'muted'} show={c.at(4)} delay={i * 0.12} />
        ))}
        <Arrow from={[654, Y_TYPE + 22]} to={[654, Y_TYPE - 22]} bend={1.4} tone="accent" show={c.at(5)} />
        <Label x={800} y={Y_TYPE} size="sm" tone="accent" show={c.at(5)}>
          its own type
        </Label>
      </Dim>

      <Label x={500} y={640} size="sm" mono weight={650} tone="accent" show={call !== ''}>
        {call}
      </Label>

      <CodeBlock x={180} y={590} w={640} lineH={40} code={USE} lineNumbers={false} show={c.at(6)} />
    </>
  );
}

export default defineChapter({
  title: 'Ask "what is your type?" again and again',
  steps: [
    { caption: 'Three values: the number `5`, a function `greet`, and `rex`, an object made from a class `Dog`. Each one is an **object**: it has data and methods you reach with a dot, like `(5).bit_length()`.' },
    { caption: '`type(x)` gives back the **class** `x` was made from. `type(5)` is `int`. In Python, **type** and **class** mean the same thing: the blueprint for an object.' },
    { caption: 'The same question works for the others. `type(greet)` is `function`, and `type(rex)` is `Dog`. Every value points up to its class.' },
    {
      caption: 'Now ask the classes themselves. `Dog`, `int` and `function` are values you can name and pass around, so they must have a type too.',
      duration: 7000,
      checkpoint: {
        prompt: 'What does type(Dog) return?',
        options: ["<class 'Dog'>", "<class 'object'>", "<class 'type'>"],
        answer: 2,
        explanation: 'A class is itself an object, and classes are made from the class type. So type(Dog), type(int) and type(function) are all type.',
      },
    },
    { caption: 'Classes are **objects too**. A `class` statement runs and builds a class object, and the class that classes are made from is `type`. So `type(Dog)` and `type(int)` are both `type`.', duration: 9000 },
    { caption: 'Ask once more: `type(type)` is `type`. The chain ends here, because `type` is its own type.' },
    { caption: 'Because functions and classes are ordinary objects, you can store them in a list, pass them to functions and return them, like any number. Decorators and callbacks rely on exactly this.', duration: 8000 },
  ],
  Scene,
});
