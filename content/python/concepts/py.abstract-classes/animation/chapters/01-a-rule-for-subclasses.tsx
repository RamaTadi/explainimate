'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        ...

class Square(Shape):
    def __init__(self, side):
        self.side = side
    def area(self):
        return self.side ** 2

class Blob(Shape):
    pass`;

const SX = 805;
const SQX = 705;
const BLX = 905;

function Scene() {
  const c = useLessonClock();
  const highlight = c.pick<number[]>({ 0: [3], 1: [4, 5, 6], 2: [3], 3: [11, 12], 4: [14, 15], 5: [] });
  const showSquare = c.at(3);
  const showBlob = c.at(4);
  return (
    <>
      <SceneTitle sub="required methods, checked when you create an object">Abstract base classes</SceneTitle>
      <CodeBlock x={30} y={140} w={570} lineH={32} code={c.at(3) ? CODE : CODE.split('\n').slice(0, 6).join('\n')} highlight={highlight} focus={!c.at(5)} />

      {/* class family */}
      <Box x={SX} y={220} w={240} h={90} mono label="Shape" sub="area: abstract" tone={c.during(1, 2) ? 'accent' : 'muted'} dashed fill="soft" />
      <Label x={SX} y={290} size="xs" tone="faint" show={c.during(0, 0)}>
        a base class meant to be inherited
      </Label>

      <Arrow from={[SQX, 380]} to={[SX - 50, 270]} tone="muted" show={showSquare} />
      <Box x={SQX} y={420} w={170} h={80} mono label="Square" sub="area: filled" tone={c.during(3, 3) || c.at(5) ? 'success' : 'ink'} fill="soft" show={showSquare} />
      <Arrow from={[BLX, 380]} to={[SX + 50, 270]} tone="muted" show={showBlob} />
      <Box x={BLX} y={420} w={170} h={80} mono label="Blob" sub="area: missing" tone={c.during(4, 4) || c.at(5) ? 'danger' : 'ink'} fill="soft" show={showBlob} />

      {/* results */}
      <Label x={SX} y={400} size="sm" mono weight={620} tone="danger" show={c.during(2, 2)}>
        {'Shape()  →  TypeError'}
      </Label>
      <Label x={SX} y={460} size="sm" tone="muted" wrap={370} show={c.during(2, 2)}>
        {"Can't instantiate abstract class Shape: area is still abstract"}
      </Label>
      <Label x={SX} y={540} size="sm" mono weight={620} tone="success" show={c.at(3)}>
        {'Square(3).area()  →  9'}
      </Label>
      <Label x={SX} y={600} size="sm" mono weight={620} tone="danger" show={c.at(4)}>
        {'Blob()  →  TypeError'}
      </Label>
      <Label x={SX} y={670} size="sm" weight={620} tone="accent" wrap={370} show={c.at(5)}>
        caught when the object is created, not later
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A rule for subclasses',
  steps: [
    { caption: 'We want every shape to have an `area()` method. `Shape` inherits from **`ABC`**, short for **abstract base class**: a parent class meant to be inherited from, not used on its own.' },
    { caption: '`@abstractmethod` marks `area` as **required**. Its body is just `...`: `Shape` does not say how to compute an area, only that every shape must have one.' },
    { caption: 'Try to create a `Shape` directly. Python sees an abstract method that is still unfilled, raises **TypeError**, and makes no object.', duration: 7500 },
    { caption: '`Square` inherits from `Shape` and fills in `area`. Nothing is missing any more, so `Square(3)` is created normally and `area()` returns 9.' },
    {
      caption: '`Blob` inherits from `Shape` but forgets `area`. Creating `Blob()` raises **TypeError** right away, naming the missing method.',
      checkpoint: {
        prompt: 'Blob inherits from Shape but defines no area. What does Blob() do?',
        options: ['Creates the object; the error comes later, when area() is called', 'Raises TypeError immediately, because area is still abstract', 'Uses Shape.area, which returns None'],
        answer: 1,
        explanation: 'Python refuses to create an object of any class with unfilled abstract methods, so the mistake shows up at the line that creates it.',
      },
    },
    { caption: 'That is the value of an abstract class: a **contract**. Any `Shape` you receive is guaranteed to have `area()`, and a subclass that breaks the rule fails at creation, not later in some distant call.', duration: 9000 },
  ],
  Scene,
});
