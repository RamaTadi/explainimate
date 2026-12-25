'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const INIT = `class Animal:
    def __init__(self, name):
        self.name = name

class Dog(Animal):
    def __init__(self, name, breed):
        super().__init__(name)
        self.breed = breed

d = Dog("Rex", "collie")`;

const EXTEND = `class Animal:
    def describe(self):
        return "an animal"

class Dog(Animal):
    def describe(self):
        base = super().describe()
        return base + " that barks"

Dog().describe()`;

const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: "Dog writes its own __init__, so it overrides Animal's", tone: 'muted' },
  1: { text: 'a new, empty object; Dog.__init__ starts', tone: 'muted' },
  2: { text: 'super() means: the parent\'s version, on the same object', tone: 'accent' },
  3: { text: "the parent's setup fills in the shared attribute", tone: 'success' },
  4: { text: 'then the child adds its own: parent first, child second', tone: 'success' },
  5: { text: "without super(), Animal's __init__ never runs", tone: 'danger' },
  6: { text: 'super() lets any method extend the parent instead of copying it', tone: 'accent' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const extend = c.at(6);
  const hl = c.pick<number[]>({ 0: [6], 1: [10, 6], 2: [7], 3: [2, 3], 4: [8], 5: [7], 6: [7, 8] });
  const up = s === 2 || s === 3 || extend;
  const name = s >= 3 && s <= 4;
  return (
    <>
      <SceneTitle sub="call the parent's version from the child">super()</SceneTitle>

      <CodeBlock x={30} y={150} w={565} lineH={40} code={extend ? EXTEND : INIT} lineNumbers={false} highlight={hl} highlightTone={s === 5 ? 'danger' : 'accent'} focus />

      <Box x={805} y={230} w={320} h={86} label="Animal" sub={extend ? "describe → 'an animal'" : '__init__ sets name'} tone={s === 3 || extend ? 'success' : up ? 'accent' : 'ink'} glow={s === 3} />
      <Box x={805} y={410} w={320} h={86} label="Dog" sub={extend ? "adds ' that barks'" : '__init__ sets breed'} tone={s === 4 ? 'success' : 'ink'} glow={s === 4} />
      <Arrow from={[805, 367]} to={[805, 273]} tone={up ? 'accent' : 'muted'} label={up ? 'super()' : 'parent'} labelSize={up ? 'sm' : 'xs'} labelOffset={-50} width={up ? 'bold' : 'base'} />

      <Box x={805} y={590} w={320} h={110} tag="the object d" tone="accent" fill="soft" show={c.during(1, 5)}>
        <Label y={-20} size="sm" mono tone={name ? 'success' : s === 5 ? 'danger' : 'faint'}>
          {name ? "name = 'Rex'" : s === 5 ? 'name: missing' : 'name = ?'}
        </Label>
        <Label y={22} size="sm" mono tone={s >= 4 && s <= 5 ? 'success' : 'faint'}>
          {s >= 4 && s <= 5 ? "breed = 'collie'" : 'breed = ?'}
        </Label>
      </Box>
      <Arrow from={[805, 535]} to={[805, 453]} tone="faint" dashed show={c.during(1, 5)} />

      <Label x={805} y={590} size="sm" mono weight={620} tone="success" show={extend}>
        {"'an animal that barks'"}
      </Label>
      <Label x={295} y={640} size="sm" mono weight={620} tone="danger" show={s === 5}>
        {'d.name  →  AttributeError'}
      </Label>

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={500} y={705} size="sm" weight={620} tone={n.tone} wrap={900} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'The parent sets up first',
  steps: [
    { caption: '`Dog` inherits from `Animal`, but writes its **own** `__init__`. A child method with the same name overrides the parent\'s, so `Animal.__init__` will not run by itself.' },
    { caption: '`Dog("Rex", "collie")` creates a new, empty object and runs `Dog.__init__` with it as `self`. No attributes yet.' },
    { caption: 'The first line is `super().__init__(name)`. `super()` means "the **parent\'s version**", so this jumps up to `Animal.__init__`, with the **same object** as `self`.', duration: 8500 },
    { caption: 'The parent\'s setup runs: `self.name = name`. The shared attribute `name` is now filled in on `d`.' },
    { caption: 'Control returns to `Dog.__init__`, which adds its own attribute, `breed`. **Parent first, child second**: the child can rely on what the parent set up.', duration: 8000 },
    {
      caption: 'Now delete the `super()` line. `Animal.__init__` never runs, `self.name` is never set, and `d.name` raises `AttributeError`.',
      duration: 8000,
      checkpoint: {
        prompt: 'If Dog.__init__ left out the super().__init__(name) line, what would d.name give?',
        options: ["'Rex', inherited from Animal anyway", 'AttributeError: name was never set', 'None'],
        answer: 1,
        explanation: 'Dog\'s __init__ overrides Animal\'s, so without the super() call nothing ever runs `self.name = name`.',
      },
    },
    { caption: '`super()` works in any method. Here `Dog.describe` calls `super().describe()` to get `\'an animal\'` and **extends** it: `\'an animal that barks\'`. No copying of the parent\'s code.', duration: 9000 },
  ],
  Scene,
});
