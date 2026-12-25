'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CODE = `class Animal:
    def __init__(self, name):
        self.name = name
    def describe(self):
        return f"I am {self.name}"
    def speak(self):
        return "..."

class Dog(Animal):
    def speak(self):
        return "Woof"`;

const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'Dog(Animal): Dog is the child, Animal is the parent', tone: 'muted' },
  1: { text: "Dog has no __init__, so Animal's is used", tone: 'success' },
  2: { text: '1. look in Dog first: no describe here', tone: 'warning' },
  3: { text: '2. go up to the parent: found in Animal', tone: 'success' },
  4: { text: "found in Dog first, so the search stops: Dog's speak overrides Animal's", tone: 'success' },
  5: { text: "the parent is unchanged: an Animal still says '...'", tone: 'info' },
  6: { text: 'a Dog is an Animal: code written for Animal accepts a Dog', tone: 'accent' },
};

function Scene() {
  const c = useLessonClock();
  const main = c.during(0, 6);
  const s = c.step;
  const call = c.pick<string>({ 0: 'class Dog(Animal)', 1: 'd = Dog("Rex")', 2: 'd.describe()', 3: "d.describe() → 'I am Rex'", 4: "d.speak() → 'Woof'", 5: "Animal(\"Tom\").speak() → '...'", 6: 'isinstance(d, Animal) → True' });
  const hl = c.pick<number[]>({ 0: [9], 1: [2, 3], 2: [9], 3: [4, 5], 4: [10, 11], 5: [6, 7], 6: [9] });
  const meth = (on: boolean, off = false): Tone => (on ? 'success' : off ? 'faint' : 'ink');
  return (
    <>
      <SceneTitle sub="Python looks in the object's class first, then its parents">Inheritance</SceneTitle>

      <CodeBlock x={30} y={150} w={525} lineH={38} code={CODE} lineNumbers={false} highlight={hl} focus show={main} />

      <Label x={770} y={160} size="sm" mono weight={620} tone="accent" show={main}>
        {call}
      </Label>

      {/* parent */}
      <Box x={770} y={265} w={380} h={140} tone={s === 3 || s === 5 ? 'success' : 'ink'} glow={s === 3} show={main}>
        <Label y={-38} size="md" weight={650}>
          Animal
        </Label>
        <Label x={-120} y={22} size="sm" mono tone={meth(s === 1)}>
          __init__
        </Label>
        <Label x={20} y={22} size="sm" mono tone={meth(s === 3)}>
          describe
        </Label>
        <Label x={135} y={22} size="sm" mono tone={meth(s === 5, s === 4)}>
          speak
        </Label>
      </Box>

      {/* child */}
      <Box x={770} y={460} w={340} h={110} tone={s === 2 ? 'warning' : s === 4 ? 'success' : 'ink'} dashed={s === 2} glow={s === 4} show={main}>
        <Label y={-22} size="md" weight={650}>
          Dog
        </Label>
        <Label y={24} size="sm" mono tone={meth(s === 4)}>
          speak
        </Label>
      </Box>
      <Arrow from={[770, 405]} to={[770, 335]} tone="muted" label="parent" labelSize="xs" labelOffset={-44} show={main} />

      {/* object */}
      <Box x={770} y={635} w={260} h={70} mono label="d" sub="name = 'Rex'" tone="accent" fill="soft" glow={s === 1} show={c.during(1, 4) || c.at(6) && main} />
      <Arrow from={[770, 600]} to={[770, 515]} tone="faint" dashed label="its class" labelSize="xs" labelOffset={-56} show={c.during(1, 4) || c.at(6) && main} />

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={285} y={660} size="sm" weight={620} tone={n.tone} wrap={500} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}

      {/* shapes of inheritance */}
      <Box x={180} y={270} w={170} h={64} label="Animal" show={c.at(7)} />
      <Box x={180} y={430} w={170} h={64} label="Dog" show={c.at(7)} />
      <Arrow from={[180, 398]} to={[180, 302]} tone="muted" show={c.at(7)} />

      <Box x={500} y={230} w={170} h={64} label="Animal" show={c.at(7)} delay={0.2} />
      <Box x={500} y={370} w={170} h={64} label="Dog" show={c.at(7)} delay={0.2} />
      <Box x={500} y={510} w={170} h={64} label="Puppy" tone="accent" show={c.at(7)} delay={0.2} />
      <Arrow from={[500, 338]} to={[500, 262]} tone="muted" show={c.at(7)} delay={0.2} />
      <Arrow from={[500, 478]} to={[500, 402]} tone="muted" show={c.at(7)} delay={0.2} />

      <Box x={760} y={270} w={100} h={64} label="A" show={c.at(7)} delay={0.4} />
      <Box x={880} y={270} w={100} h={64} label="B" show={c.at(7)} delay={0.4} />
      <Box x={820} y={430} w={100} h={64} label="C" tone="accent" show={c.at(7)} delay={0.4} />
      <Arrow from={[805, 398]} to={[770, 302]} tone="muted" show={c.at(7)} delay={0.4} />
      <Arrow from={[835, 398]} to={[870, 302]} tone="muted" show={c.at(7)} delay={0.4} />

      <Label x={180} y={640} size="sm" weight={650} show={c.at(7)}>
        single
      </Label>
      <Label x={500} y={640} size="sm" weight={650} show={c.at(7)} delay={0.2}>
        multilevel
      </Label>
      <Label x={820} y={640} size="sm" weight={650} show={c.at(7)} delay={0.4}>
        multiple
      </Label>
      <Label x={820} y={680} size="xs" tone="faint" show={c.at(7)} delay={0.4}>
        class C(A, B)
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Which class answers?',
  steps: [
    { caption: '`class Dog(Animal):` makes `Dog` a **child class** of `Animal`, its **parent**. `Dog` itself defines only one method, `speak`.' },
    { caption: 'Yet `Dog("Rex")` works. `Dog` has no `__init__`, so Python uses the one it **inherits** from `Animal`, and the new object `d` gets `name = "Rex"`.' },
    { caption: 'Now `d.describe()`. Python starts the search in the object\'s own class, `Dog`. There is no `describe` there.' },
    { caption: 'So it goes **up to the parent**, `Animal`, finds `describe` and runs it with `self` = `d`. Result: `\'I am Rex\'`.', duration: 7000 },
    {
      caption: '`d.speak()` is found in `Dog` **first**, so the search stops right there and `Animal`\'s `speak` is never reached. That is **overriding**: same name in the child replaces the parent\'s.',
      duration: 9000,
      checkpoint: {
        prompt: 'Both Dog and Animal define speak. What does d.speak() return?',
        options: ["'...' (Animal's version)", "'Woof' (Dog's version)", 'Both, one after the other'],
        answer: 1,
        explanation: 'The search starts in Dog and stops at the first match, so Dog\'s speak runs and Animal\'s is never reached.',
      },
    },
    { caption: 'Overriding does not change the parent. A plain `Animal("Tom")` has no `Dog` in its search, so `speak()` still returns `\'...\'`.' },
    { caption: 'Inheritance means "a Dog **is an** Animal": `isinstance(d, Animal)` is `True`, so code written for an `Animal` also accepts a `Dog`.' },
    { caption: 'Shapes: one parent is **single** inheritance; a chain like `Puppy` → `Dog` → `Animal` is **multilevel**; listing several parents, `class C(A, B)`, is **multiple** inheritance.', duration: 8500 },
  ],
  Scene,
});
