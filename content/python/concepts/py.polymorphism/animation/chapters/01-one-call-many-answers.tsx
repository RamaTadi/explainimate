'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

type Obj = { id: string; label: string; sub: string; answer: string; ok: boolean };
const ANIMALS: Obj[] = [
  { id: 'dog', label: 'Dog()', sub: 'an Animal', answer: "'Woof'", ok: true },
  { id: 'cat', label: 'Cat()', sub: 'an Animal', answer: "'Meow'", ok: true },
  { id: 'robot', label: 'Robot()', sub: 'not an Animal', answer: "'Beep'", ok: true },
  { id: 'rock', label: 'Rock()', sub: 'no speak method', answer: 'AttributeError', ok: false },
];
const BUILTINS: Obj[] = [
  { id: 'str', label: '"abc"', sub: 'a string', answer: '3', ok: true },
  { id: 'list', label: '[1, 2]', sub: 'a list', answer: '2', ok: true },
  { id: 'dict', label: '{"a": 1}', sub: 'a dict', answer: '1', ok: true },
];
const X4 = [140, 380, 620, 860];
const X3 = [200, 500, 800];

const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'one line of code, written once, runs on each object in turn', tone: 'muted' },
  1: { text: "Python looks up speak on this object's own class: Dog.speak", tone: 'accent' },
  2: { text: 'same line, different object, different answer', tone: 'accent' },
  3: { text: 'duck typing: Python never checks the class, only that speak exists', tone: 'success' },
  4: { text: 'no speak method: it fails, but only when the call runs', tone: 'danger' },
  5: { text: 'built-ins do it too: each type answers len() its own way', tone: 'accent' },
  6: { text: 'code depends on what objects can do, not on what they are', tone: 'success' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const builtin = c.during(5, 5);
  const active = c.pick<number>({ 0: -1, 1: 0, 2: 1, 3: 2, 4: 3, 5: -1, 6: -1 });
  const objs = builtin ? BUILTINS : ANIMALS;
  const xs = builtin ? X3 : X4;
  const answered = (i: number) => (builtin ? true : s === 6 ? i < 3 : i <= active);
  return (
    <>
      <SceneTitle sub="the same call, and each object answers its own way">Polymorphism</SceneTitle>

      <Box x={500} y={225} w={380} h={74} mono label={builtin ? 'len(x)' : 'x.speak()'} labelSize="md" tone="accent" fill="soft" />
      <Label x={500} y={160} size="xs" mono tone="faint">
        {builtin ? 'for x in ["abc", [1, 2], {"a": 1}]:' : 'for x in things:'}
      </Label>

      {objs.map((o, i) => {
        const on = i === active;
        const tone: Tone = on ? (o.ok ? 'accent' : 'danger') : 'ink';
        const hidden = s < 4 && o.id === 'rock';
        return (
          <Box key={o.id} x={xs[i] ?? 0} y={410} w={200} h={96} mono label={o.label} sub={o.sub} labelSize="sm" tone={tone} fill={on ? 'soft' : 'surface'} glow={on} show={!hidden && !(s === 6 && o.id === 'rock')} />
        );
      })}
      {objs.map((o, i) => (
        <Arrow key={`a-${o.id}`} from={[500, 262]} to={[xs[i] ?? 0, 358]} tone={o.ok ? 'accent' : 'danger'} trim={[24, 6]} show={builtin || i === active} draw />
      ))}
      {objs.map((o, i) => (
        <Label key={`r-${o.id}`} x={xs[i] ?? 0} y={500} size="sm" mono weight={650} tone={o.ok ? 'success' : 'danger'} show={answered(i) && !(s < 4 && o.id === 'rock') && !(s === 6 && o.id === 'rock')}>
          {o.answer}
        </Label>
      ))}

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={500} y={620} size="sm" weight={620} tone={n.tone} wrap={900} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'One call, many answers',
  steps: [
    { caption: 'A loop runs one line, `x.speak()`, over a list of different objects. `Dog` and `Cat` both inherit from `Animal`; `Robot` does not.' },
    { caption: 'First `x` is a `Dog`. Python looks up `speak` on **that object\'s own class**, finds `Dog.speak`, and gets `\'Woof\'`.' },
    { caption: 'Same line of code, but now `x` is a `Cat`: `Cat.speak` answers `\'Meow\'`. One call, many forms: that is **polymorphism**.' },
    {
      caption: '`Robot` is not an `Animal` at all, yet `x.speak()` works and returns `\'Beep\'`. Python never checked the class; it only needed a `speak` method. That is **duck typing**.',
      duration: 9000,
      checkpoint: {
        prompt: 'Robot does not inherit from Animal but has its own speak method. What does x.speak() do for a Robot?',
        options: ["Returns 'Beep'", 'TypeError: Robot is not an Animal', "Returns '...' from Animal"],
        answer: 0,
        explanation: 'Python does not check the class. It looks for a speak method on the object when the call runs, and Robot has one.',
      },
    },
    { caption: 'A `Rock` with no `speak` method raises `AttributeError`. Nothing is checked in advance, so the mistake shows up **only when that call runs**.' },
    { caption: 'You already use this: `len()` works on a string, a list and a dict. Each type supplies its own answer to the same call.' },
    { caption: 'The pay-off: code is written against **what an object can do**, not what it is. Add a new class with a `speak` method and the loop works unchanged.', duration: 8000 },
  ],
  Scene,
});
