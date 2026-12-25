'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   abstract class (and what it shares) info · interfaces accent, dashed
 *   concrete classes ink · refused / must-implement danger · works success
 */

const ANIMAL = { x: 255, y: 260 };
const DOG = { x: 150, y: 500 };
const CAT = { x: 360, y: 500 };
const SWIM = { x: 680, y: 260 };
const FLY = { x: 890, y: 260 };
const SUB = { x: 680, y: 500 };
const DUCK = { x: 890, y: 500 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 4;
  const iface = s >= 2;

  return (
    <>
      <SceneTitle sub="shared code for a family, or a promise anyone can make">Abstract class vs interface</SceneTitle>

      {/* the abstract class */}
      <Box x={ANIMAL.x} y={ANIMAL.y} w={400} h={150} tag="abstract class Animal" tone="info" fill="soft" show={diagram} glow={s === 0} glowTone="info" opacity={s === 2 || s === 3 ? 0.4 : 1}>
        <Label y={-38} size="sm" mono>
          name
        </Label>
        <Label y={0} size="sm" mono>
          {'breathe() { … }'}
        </Label>
        <Label y={38} size="sm" mono tone="danger">
          abstract sound();
        </Label>
      </Box>
      <Label x={ANIMAL.x} y={ANIMAL.y + 100} size="xs" tone="muted" show={s === 0} delay={0.6}>
        field + shared code + one missing method
      </Label>

      {/* step 1: cannot create it; children fill the gap */}
      <Label x={ANIMAL.x} y={ANIMAL.y + 100} size="xs" mono tone="danger" show={s === 1} delay={0.2}>
        new Animal()  ✕ incomplete
      </Label>
      <Box x={DOG.x} y={DOG.y} w={196} h={90} label="Dog" sub={'sound(): "Woof"'} mono labelSize="sm" tone="ink" show={diagram && s >= 1} delay={s === 1 ? 0.6 : 0} opacity={s === 2 || s === 3 ? 0.4 : 1} />
      <Box x={CAT.x} y={CAT.y} w={196} h={90} label="Cat" sub={'sound(): "Meow"'} mono labelSize="sm" tone="ink" show={diagram && s >= 1} delay={s === 1 ? 0.8 : 0} opacity={s === 2 || s === 3 ? 0.4 : 1} />
      <Arrow from={[DOG.x, DOG.y - 48]} to={[DOG.x + 40, ANIMAL.y + 78]} tone="info" show={diagram && s >= 1} delay={s === 1 ? 1 : 0} />
      <Arrow from={[CAT.x, CAT.y - 48]} to={[CAT.x - 40, ANIMAL.y + 78]} tone="info" show={diagram && s >= 1} delay={s === 1 ? 1.1 : 0} />
      <Label x={ANIMAL.x} y={DOG.y + 80} size="xs" tone="info" show={s === 1} delay={1.4}>
        both get name + breathe() for free
      </Label>

      {/* the interface */}
      <Box x={SWIM.x} y={SWIM.y} w={180} h={110} tag="interface" label="Swimmer" sub="swim();" mono labelSize="sm" tone="accent" fill="none" dashed show={diagram && iface} glow={s === 2} />
      <Label x={SWIM.x} y={SWIM.y + 85} size="xs" tone="muted" show={s === 2} delay={0.5}>
        no code, no fields
      </Label>
      <Box x={SUB.x} y={SUB.y} w={196} h={90} label="Submarine" sub="swim(): dive" mono labelSize="sm" tone="ink" show={diagram && s >= 3} delay={s === 3 ? 0.2 : 0} />
      <Box x={DUCK.x} y={DUCK.y} w={196} h={90} label="Duck" sub="swim(): paddle" mono labelSize="sm" tone={s === 4 ? 'success' : 'ink'} fill={s === 4 ? 'soft' : 'surface'} show={diagram && s >= 3} delay={s === 3 ? 0.4 : 0} glow={s === 4} glowTone="success" />
      <Arrow from={[SUB.x, SUB.y - 48]} to={[SWIM.x - 20, SWIM.y + 58]} tone="accent" dashed show={diagram && s >= 3} delay={s === 3 ? 0.6 : 0} />
      <Arrow from={[DUCK.x - 30, DUCK.y - 48]} to={[SWIM.x + 40, SWIM.y + 58]} tone="accent" dashed show={diagram && s >= 3} delay={s === 3 ? 0.7 : 0} />
      <Label x={790} y={DUCK.y + 80} size="xs" tone="accent" show={s === 3} delay={1.2}>
        unrelated classes, one promise
      </Label>

      {/* step 4: one parent class, several interfaces */}
      <Box x={FLY.x} y={FLY.y} w={180} h={110} tag="interface" label="Flyer" sub="fly();" mono labelSize="sm" tone="accent" fill="none" dashed show={s === 4} />
      <Arrow from={[DUCK.x + 30, DUCK.y - 48]} to={[FLY.x, FLY.y + 58]} tone="accent" dashed show={s === 4} delay={0.4} draw />
      <Arrow from={[DUCK.x - 70, DUCK.y - 48]} to={[ANIMAL.x + 202, ANIMAL.y + 40]} tone="info" show={s === 4} delay={0.8} draw />
      <Label x={560} y={640} size="sm" mono tone="success" wrap={900} show={s === 4} delay={1.3}>
        class Duck extends Animal implements Swimmer, Flyer
      </Label>
      <Label x={560} y={690} size="xs" tone="muted" show={s === 4} delay={1.6}>
        one parent class, any number of interfaces
      </Label>

      <Table
        x={50}
        y={170}
        columns={['', 'abstract class', 'interface']}
        colW={[260, 300, 340]}
        rowH={60}
        rows={[
          ['own fields', 'yes', 'no (constants only)'],
          ['finished code', 'yes, shared', 'none or defaults'],
          ['a class can use', 'only one', 'many'],
          ['relationship', 'is-a (family)', 'can-do (ability)'],
          ['use it for', 'related classes', 'unrelated classes'],
        ]}
        highlightCols={{ 1: 'info', 2: 'accent' }}
        show={s === 5}
      />
      <Label x={500} y={560} size="xs" tone="muted" wrap={860} show={s === 5} delay={0.6}>
        Python: a class based on abc.ABC with @abstractmethod plays both roles
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 6} delay={0.2}>
        An abstract class is an incomplete parent that shares state and code; extend only one. An interface is a pure contract; implement many.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Shared code vs a pure contract',
  steps: [
    { caption: 'An **abstract class** is a partly built parent. `Animal` has a field, `name`, finished shared code, `breathe()`, and one **abstract method**, `sound()`: a name with no body.', duration: 11000 },
    { caption: '`new Animal()` is refused: an object must be complete. Children such as `Dog` and `Cat` extend it, get `name` and `breathe()` for free, and each must write the missing `sound()`.', duration: 12000 },
    { caption: 'An **interface** is different: a pure contract. `Swimmer` only says "you will have `swim()`". It holds no code and no per-object fields.', duration: 9500 },
    { caption: 'Classes that have nothing else in common can make the same promise. A `Submarine` and a `Duck` both implement `Swimmer`, so code that accepts any `Swimmer` works with both.', duration: 11000 },
    {
      caption: '`Duck` needs Animal\'s shared code **and** two abilities. A class can extend only **one** class, but implement **many** interfaces: `Duck extends Animal implements Swimmer, Flyer`.',
      duration: 13000,
      checkpoint: {
        prompt: 'Duck should reuse Animal\'s shared code and also be a Swimmer and a Flyer. In Java, how?',
        options: ['Make Animal, Swimmer and Flyer all abstract classes and extend all three', 'Extend Animal and implement the Swimmer and Flyer interfaces', 'It is impossible'],
        answer: 1,
        explanation: 'Java allows one parent class but any number of interfaces. Shared code and fields go in the one abstract class; extra abilities come as interfaces.',
      },
    },
    { caption: 'Side by side. Abstract class: fields and shared code, only one per class, an **is-a** family. Interface: a contract only, many per class, a **can-do** ability across unrelated classes.', duration: 12000 },
    { caption: 'The interview answer: an abstract class is an incomplete parent that can share state and code, and a class extends only one. An interface is a pure contract that unrelated classes implement, and a class can implement many.', duration: 10500 },
  ],
  Scene,
});
