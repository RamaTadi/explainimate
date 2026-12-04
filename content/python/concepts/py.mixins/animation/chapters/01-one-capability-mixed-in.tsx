'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CODE = `class LogMixin:
    def log(self, msg):
        print(type(self).__name__, msg)

class Animal:
    def __init__(self, name):
        self.name = name

class Dog(LogMixin, Animal):
    pass

class Order(LogMixin):
    pass`;

const MX = 815;
const MRO = [
  { id: 'Dog', y: 210 },
  { id: 'LogMixin', y: 300 },
  { id: 'Animal', y: 390 },
  { id: 'object', y: 480 },
];

function Scene() {
  const c = useLessonClock();
  const highlight = c.pick<number[]>({ 0: [], 1: [1, 2, 3], 2: [9, 12], 3: [2], 4: [6], 5: [12] });
  const line = c.during(3, 4);
  // the lookup: which class is being searched, and where the method is found
  const found = c.pick<string>({ 0: '', 3: 'LogMixin', 4: 'Animal' });
  const searched = c.pick<string[]>({ 0: [], 3: ['Dog'], 4: ['Dog', 'LogMixin'] });
  const tone = (id: string): Tone => (id === found ? 'success' : searched.includes(id) ? 'muted' : 'ink');
  return (
    <>
      <SceneTitle sub="one small class adds one ability to unrelated classes">Mixins</SceneTitle>
      <CodeBlock x={20} y={140} w={600} lineH={34} lineNumbers={false} code={CODE} highlight={highlight} focus={c.at(1)} />

      {/* the problem: two unrelated classes */}
      <Box x={MX - 85} y={260} w={150} h={70} mono label="Dog" show={c.during(0, 0)} />
      <Box x={MX + 85} y={260} w={150} h={70} mono label="Order" show={c.during(0, 0)} />
      <Label x={MX} y={350} size="sm" weight={620} tone="warning" wrap={340} show={c.during(0, 0)}>
        unrelated, but both need log()
      </Label>

      {/* the mixin itself */}
      <Box x={MX} y={260} w={350} h={90} mono label="LogMixin" sub="adds log() and nothing else" tone="accent" fill="soft" show={c.during(1, 1)} />
      <Label x={MX} y={360} size="sm" tone="muted" wrap={340} show={c.during(1, 1)}>
        never created on its own
      </Label>

      {/* mixed into both */}
      <Box x={MX} y={210} w={260} h={70} mono label="LogMixin" tone="accent" fill="soft" show={c.during(2, 2) || c.at(5)} />
      <Box x={MX - 85} y={380} w={150} h={70} mono label="Dog" show={c.during(2, 2) || c.at(5)} />
      <Box x={MX + 85} y={380} w={150} h={70} mono label="Order" tone={c.at(5) ? 'success' : 'ink'} fill="soft" show={c.during(2, 2) || c.at(5)} />
      <Arrow from={[MX - 85, 345]} to={[MX - 40, 245]} tone="accent" show={c.during(2, 2) || c.at(5)} />
      <Arrow from={[MX + 85, 345]} to={[MX + 40, 245]} tone="accent" show={c.during(2, 2) || c.at(5)} />
      <Label x={MX} y={470} size="sm" tone="muted" wrap={340} show={c.during(2, 2)}>
        Dog also keeps its real parent, Animal
      </Label>

      {/* the MRO line */}
      <Label x={MX} y={155} size="sm" tone="faint" show={line}>
        Dog.__mro__ (search order)
      </Label>
      {MRO.map((m, i) => (
        <Box key={m.id} x={MX} y={m.y} w={220} h={60} mono labelSize="sm" label={m.id} tone={tone(m.id)} fill="soft" glow={m.id === found} show={line} delay={c.during(3, 3) ? i * 0.1 : 0} />
      ))}
      {MRO.slice(0, -1).map((m) => (
        <Arrow key={`a-${m.id}`} from={[MX, m.y + 32]} to={[MX, m.y + 58]} tone="muted" show={line} />
      ))}

      <Label x={MX} y={575} size="sm" mono weight={620} tone="success" show={c.during(3, 3)}>
        {'Dog("Rex").log("woof")'}
      </Label>
      <Label x={MX} y={615} size="sm" mono tone="success" show={c.during(3, 3)}>
        → Dog woof
      </Label>
      <Label x={MX} y={575} size="sm" mono weight={620} tone="success" show={c.during(4, 4)}>
        {'Dog("Rex")  needs __init__'}
      </Label>
      <Label x={MX} y={635} size="sm" tone="muted" wrap={340} show={c.during(4, 4)}>
        not on Dog or LogMixin: found on Animal
      </Label>

      <Label x={MX} y={480} size="sm" mono weight={620} tone="success" show={c.at(5)}>
        {'Order().log("paid")'}
      </Label>
      <Label x={MX} y={520} size="sm" mono tone="success" show={c.at(5)}>
        → Order paid
      </Label>
      <Label x={MX} y={620} size="sm" weight={620} tone="accent" wrap={340} show={c.at(5)}>
        a mixin adds "can do", not "is a"
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One capability, mixed in',
  steps: [
    { caption: '`Dog` and `Order` have nothing in common, but both need a `log()` method. A shared parent would wrongly say they are the same kind of thing, and copying the method duplicates code.' },
    { caption: 'A **mixin** is a small class that adds **one capability**: here `LogMixin`, with just `log()`. It has no data of its own and is never created on its own.' },
    { caption: 'Add it as an extra parent: `class Dog(LogMixin, Animal)` and `class Order(LogMixin)`. Having more than one parent is **multiple inheritance**.' },
    { caption: 'Python searches `Dog`\'s **MRO**, its method resolution order: Dog, LogMixin, Animal, object. `log` is not on Dog, so it is found one step right, on LogMixin.', duration: 9000 },
    {
      caption: 'Creating `Dog("Rex")` needs `__init__`. Dog and LogMixin do not have one, so the search continues to Animal, which does.',
      duration: 8000,
      checkpoint: {
        prompt: 'Dog("Rex") needs __init__. Where along Dog → LogMixin → Animal → object is it found?',
        options: ['LogMixin', 'Animal', 'object'],
        answer: 1,
        explanation: 'Neither Dog nor LogMixin defines __init__, so the search moves on to Animal. That is why mixins usually have no __init__: they stay out of the way.',
      },
    },
    { caption: 'The same mixin gives the unrelated `Order` its `log()` too. A mixin adds something a class **can do**, not what it **is**, and it is listed first so its methods come early in the search.', duration: 9000 },
  ],
  Scene,
});
