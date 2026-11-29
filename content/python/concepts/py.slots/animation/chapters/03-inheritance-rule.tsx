'use client';
import { CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `class Base:                 # no __slots__
    pass

class Child(Base):
    __slots__ = ('x',)

c = Child()
c.anything = 1   # works! a dict is still there`;
const GOOD = `class Base:
    __slots__ = ()      # empty, but declared

class Child(Base):
    __slots__ = ('x',)  # only the NEW names

Child().anything = 1    # AttributeError`;

function Scene() {
  const c = useLessonClock();
  const good = c.at(3);
  return (
    <>
      <SceneTitle sub="every class in the chain must declare slots">The one inheritance rule</SceneTitle>
      <CodeBlock x={60} y={140} w={760} size="xs" lineH={36} code={good ? GOOD : CODE} highlight={good ? c.pick({ 3: [2], 4: [5], 5: [7] }) : c.pick({ 0: [1], 1: [8] })} highlightTone={good ? 'success' : 'warning'} focus />
      <Label x={500} y={480} size="sm" tone="warning" show={c.during(2, 2)} wrap={860}>
        Base never declared slots, so every object still gets a dict from Base.
      </Label>
      <Label x={500} y={480} size="sm" tone="success" show={c.at(5)} wrap={860}>
        Every class declares __slots__, so there is no dict anywhere.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The one inheritance rule',
  steps: [
    { caption: '`Base` has no `__slots__`; `Child` declares one slot, `x`. Does `Child` get the benefit?' },
    {
      caption: 'Try adding an undeclared attribute.',
      checkpoint: {
        prompt: '`Child().anything = 1` — what happens?',
        options: ['AttributeError, because Child has slots', 'It works: Base still gives objects a dict'],
        answer: 1,
        explanation: 'A class without `__slots__` gives its objects a dict, and subclasses inherit that. A child can add slots but can’t take the dict away.',
      },
    },
    { caption: 'It works. `Base` gave every object a dict, and a child class can’t take that away. You also lose the memory saving.' },
    { caption: 'The fix: **every class** in the chain declares `__slots__`. A class with no fields of its own declares an empty one, `__slots__ = ()`.' },
    { caption: 'A child lists only its **new** names. It inherits the parent’s slots automatically.' },
    { caption: 'Now there is no dict anywhere in the chain, and undeclared names fail as intended.' },
  ],
  Scene,
});
