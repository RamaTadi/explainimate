'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `class Dog:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def speak(self):
        return self.name + " says woof"`;
const BUG = `class Dog:
    def __init__(self, name, age):
        name = name
        age = age

    def speak(self):
        return self.name + " says woof"`;

function Scene() {
  const c = useLessonClock();
  const bug = c.during(7, 7);
  const hl = c.pick<number[]>({ 0: [], 2: [2], 3: [3], 4: [4], 5: [], 6: [6, 7], 7: [3, 4], 8: [] });
  const hlTone = bug ? 'danger' : 'accent';
  const obj = c.during(1, 7);
  const hasName = c.at(3) && !bug;
  const hasAge = c.at(4) && !bug;
  const note = c.pick<string>({
    0: 'where does rex.name come from?',
    1: '1. Python creates a new, empty Dog object',
    2: '2. __init__(new_dog, "Rex", 3): the object arrives as self',
    3: '3. self.name = name stores it ON the object',
    4: 'self.age = age: a second attribute',
    5: '4. the call returns the filled-in object; rex refers to it',
    6: 'rex.speak()  is  Dog.speak(rex): self is rex',
    7: 'name = name only makes a local variable that vanishes',
    8: '',
  });
  return (
    <>
      <SceneTitle sub="calling a class: create an empty object, then __init__ fills it in">__init__ and self</SceneTitle>

      <CodeBlock x={20} y={160} w={610} code={bug ? BUG : CODE} highlight={hl} highlightTone={hlTone} lineNumbers={false} show={!c.at(8)} />

      {/* the object */}
      <Label x={920} y={175} size="sm" mono weight={620} tone="accent" show={c.during(5, 7)}>
        rex
      </Label>
      <Arrow from={[920, 190]} to={[920, 222]} tone="accent" show={c.during(5, 7)} />
      <Box x={820} y={330} w={300} h={210} dashed={!c.at(3) || bug} tone={bug ? 'danger' : 'info'} fill="soft" tag="a Dog object" glow={c.during(1, 1) || c.during(5, 5)} show={obj} />
      <Label x={820} y={330} size="sm" tone="faint" show={obj && !hasName}>
        {bug ? 'still empty' : 'empty'}
      </Label>
      <Box x={820} y={290} w={250} h={54} mono labelSize="sm" label="name = 'Rex'" tone={c.during(3, 3) ? 'accent' : 'ink'} glow={c.during(3, 3)} show={obj && hasName} />
      <Box x={820} y={370} w={250} h={54} mono labelSize="sm" label="age = 3" tone={c.during(4, 4) ? 'accent' : 'ink'} glow={c.during(4, 4)} show={obj && hasAge} />
      <Arrow from={[820, 482]} to={[820, 440]} tone="warning" show={c.during(2, 4) || c.during(6, 6)} />
      <Label x={820} y={500} size="sm" mono weight={620} tone="warning" show={c.during(2, 4) || c.during(6, 6)}>
        self
      </Label>
      <Label x={800} y={500} size="sm" mono tone="danger" show={bug}>
        rex.name: AttributeError
      </Label>

      {/* the call */}
      <Label x={325} y={580} size="md" mono tone="accent" show={c.during(0, 5)}>
        {'rex = Dog("Rex", 3)'}
      </Label>
      <Label x={325} y={580} size="md" mono tone="accent" show={c.during(6, 6)}>
        rex.speak()
      </Label>
      <Label x={325} y={630} size="sm" mono tone="success" show={c.during(6, 6)}>
        {"→ 'Rex says woof'"}
      </Label>
      <Label x={500} y={690} size="sm" weight={620} tone={bug ? 'danger' : 'muted'} wrap={900} show={note !== ''}>
        {note}
      </Label>

      {/* constructor or initializer */}
      <Box x={280} y={330} w={340} h={110} label="create" sub="Python makes the empty object" tone="muted" show={c.at(8)} />
      <Arrow from={[455, 330]} to={[545, 330]} tone="accent" show={c.at(8)} />
      <Box x={720} y={330} w={340} h={110} label="initialise" sub="__init__ fills in its data" tone="accent" fill="soft" glow show={c.at(8)} />
      <Label x={500} y={480} size="sm" weight={620} tone="ink" wrap={860} show={c.at(8)}>
        __init__ runs after the object exists: an initializer, often loosely called the constructor; it returns nothing
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Filling in the new object',
  steps: [
    { caption: '`rex = Dog("Rex", 3)` gives us a dog with `rex.name` and `rex.age`. Where do they come from? Follow the call.' },
    { caption: 'Step 1: Python creates a brand-new, **empty** Dog object. It has no data yet.' },
    { caption: 'Step 2: Python calls `__init__`, passing the new object as the first argument, **self**, followed by your arguments: in effect `__init__(new_dog, "Rex", 3)`.', duration: 9000 },
    { caption: '`self.name = name` stores the value **on the object** as an attribute. `self` is that new dog, so the dog now has a name.', duration: 8000 },
    { caption: '`self.age = age` adds a second attribute. Every value the object should keep is written as `self.something = ...`.' },
    { caption: '`__init__` returns nothing. The call `Dog(...)` hands back the filled-in object, and the name `rex` now refers to it.' },
    { caption: '`self` is not a keyword, just the object a method works on. `rex.speak()` is the same as `Dog.speak(rex)`: Python passes `rex` in as `self`, so `self.name` is rex\'s name.', duration: 9500 },
    {
      caption: 'The classic mistake: `name = name` without `self.` only creates a **local variable** that disappears when `__init__` ends. The object stays empty.',
      duration: 8500,
      checkpoint: {
        prompt: '__init__ says name = name (no self.). What does rex.name give?',
        options: ["'Rex'", 'None', 'AttributeError'],
        answer: 2,
        explanation: 'Without self. the value goes into a local variable, not onto the object, so the object never gets a name attribute.',
      },
    },
    { caption: 'Is `__init__` a constructor? Loosely, yes. Strictly it is an **initializer**: the object already exists when it runs, and its job is to fill in the starting data. That is why it returns nothing.', duration: 9500 },
  ],
  Scene,
});
