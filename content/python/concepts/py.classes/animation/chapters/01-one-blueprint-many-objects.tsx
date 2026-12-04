'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `class Dog:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return self.name + " says woof"`;

function Scene() {
  const c = useLessonClock();
  const hl = c.pick<number[]>({ 0: [1], 1: [2, 3], 3: [], 4: [5, 6], 6: [] });
  const rexName = c.at(3) ? "'Max'" : "'Rex'";
  const call = c.pick<string>({ 0: '', 1: 'rex = Dog("Rex")', 2: 'fido = Dog("Fido")', 3: 'rex.name = "Max"', 4: 'rex.speak()', 5: 'fido.speak()', 6: '' });
  const out = c.pick<string>({ 0: '', 4: "'Max says woof'", 5: "'Fido says woof'", 6: '' });
  return (
    <>
      <SceneTitle sub="a class is a blueprint; each object built from it has its own data">Classes and objects</SceneTitle>

      <CodeBlock x={20} y={170} w={610} title="the class: a blueprint" code={CODE} highlight={hl} lineNumbers={false} />

      <Label x={320} y={560} size="md" mono tone="accent" show={call !== ''}>
        {call}
      </Label>
      <Label x={320} y={620} size="sm" mono tone="success" show={out !== ''}>
        {`→ ${out}`}
      </Label>

      {/* instances */}
      <Box x={830} y={280} w={270} h={100} mono labelSize="sm" label={`name = ${rexName}`} sub="a Dog object" tag="rex" tone={c.during(3, 3) ? 'accent' : 'info'} fill="soft" glow={c.during(1, 1) || c.during(3, 3)} show={c.at(1)} />
      <Box x={830} y={470} w={270} h={100} mono labelSize="sm" label="name = 'Fido'" sub="a Dog object" tag="fido" tone="info" fill="soft" glow={c.during(2, 2)} show={c.at(2)} />
      <Arrow from={[635, 250]} to={[690, 280]} tone="accent" show={c.during(1, 1)} />
      <Arrow from={[635, 250]} to={[690, 460]} tone="accent" show={c.during(2, 2)} />
      <Label x={830} y={370} size="xs" tone="success" show={c.during(3, 3)}>
        only rex changed
      </Label>

      {/* method call goes back to the class */}
      <Arrow from={[690, 290]} to={[640, 365]} tone="success" show={c.during(4, 4)} />
      <Arrow from={[690, 480]} to={[640, 380]} tone="success" show={c.during(5, 5)} />
      <Label x={820} y={640} size="sm" tone="muted" wrap={340} show={c.during(4, 5)}>
        one speak, written on the class, run on whichever dog called it
      </Label>

      <Label x={500} y={690} size="sm" weight={620} tone="ink" wrap={900} show={c.at(6)}>
        class = cookie cutter · objects = cookies · type(rex) → Dog
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One blueprint, many objects',
  steps: [
    { caption: '`class Dog:` defines a **blueprint**: what data every dog has and what every dog can do. No dog exists yet.' },
    { caption: 'Calling the class like a function, `Dog("Rex")`, creates a new **object**, an **instance** of `Dog`. `__init__` fills in its data: the **attribute** `name`, reached as `rex.name`.', duration: 9000 },
    { caption: '`Dog("Fido")` stamps out a second, separate object from the same blueprint, with its own `name`.' },
    {
      caption: '`rex.name = "Max"` changes rex\'s own data. Fido is a different object, so his name is untouched.',
      checkpoint: {
        prompt: 'After rex.name = "Max", what is fido.name?',
        options: ["'Max'", "'Fido'", 'An error'],
        answer: 1,
        explanation: 'Each instance holds its own attribute values; changing one object does not touch another.',
      },
    },
    { caption: 'Functions inside a class are **methods**. `speak` is written once, on the class. `rex.speak()` runs it with rex as the dog it works on, so it reads rex\'s name.', duration: 9000 },
    { caption: '`fido.speak()` runs the very same code, this time on fido: data per object, behaviour shared.' },
    { caption: 'The class is the cookie cutter, the objects are the cookies. **OOP** (object-oriented programming) organises code around such objects, each bundling its data with the functions that use it.', duration: 9000 },
  ],
  Scene,
});
