'use client';
import { CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `registry = {}

class Registered(type):              # a metaclass: subclass of type
    def __new__(mcls, name, bases, ns):
        cls = super().__new__(mcls, name, bases, ns)   # build it as usual
        registry[name] = cls                           # then record it
        return cls

class Plugin(metaclass=Registered): pass
class CsvPlugin(Plugin): pass        # inherits the metaclass

print(registry)   # {'Plugin': ..., 'CsvPlugin': ...}`;

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="a class that builds classes">Your own metaclass</SceneTitle>
      <CodeBlock x={40} y={130} w={920} size="xs" lineH={34} code={CODE} highlight={c.pick({ 0: [3], 1: [4, 5, 6, 7], 2: [9], 3: [10], 5: [12] })} focus />
      <Label x={500} y={600} size="sm" tone="muted" show={c.at(5)} wrap={860}>
        Every class built by Registered, including subclasses, is recorded automatically.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Your own metaclass',
  steps: [
    { caption: 'A metaclass is a class that **inherits from `type`**. Its objects are classes, the same way a normal class’s objects are instances.' },
    { caption: 'Its `__new__` receives the name, bases and dict from the `class` statement. Ours lets `type` build the class as usual, then records it in a registry.' },
    { caption: '`metaclass=Registered` tells Python to call `Registered` instead of `type` when building `Plugin`.' },
    {
      caption: '`CsvPlugin` doesn’t mention the metaclass at all.',
      checkpoint: {
        prompt: 'Is `CsvPlugin` recorded in the registry too?',
        options: ['No: it didn’t say metaclass=Registered', 'Yes: subclasses inherit their parent’s metaclass'],
        answer: 1,
        explanation: 'A class is built by the same metaclass as its base, so every subclass of Plugin goes through Registered.',
      },
    },
    { caption: 'Yes. A subclass is built by its parent’s metaclass, so every plugin anyone writes gets registered automatically. That is the classic use: a framework that knows all its subclasses.' },
    { caption: 'The registry now holds both classes. Metaclasses are powerful, but as the next chapter shows, there is usually a simpler tool for this job.' },
  ],
  Scene,
});
