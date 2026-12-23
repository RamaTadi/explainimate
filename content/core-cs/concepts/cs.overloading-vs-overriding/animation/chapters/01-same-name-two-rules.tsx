'use client';
import { Arrow, Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   overloading side info · overriding side accent · parent class muted
 *   a call in flight warning · chosen method / result success · checks danger
 */

const L = 260; // centre of the overloading lane
const R = 740; // centre of the overriding lane

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 4;
  const leftOn = s <= 1;
  const rightOn = s >= 2 && s <= 4;

  return (
    <>
      <SceneTitle sub="both reuse a name; they differ in where and when">Overloading vs overriding</SceneTitle>

      <Swimlane x={30} y={150} w={460} h={560} title="overloading" sub="one class, different parameters" tone="info" active={leftOn} dim={!leftOn} show={lanes} />
      <Swimlane x={510} y={150} w={460} h={560} title="overriding" sub="child class, same signature" tone="accent" active={rightOn} dim={!rightOn} show={lanes} />

      {/* ---- overloading ---- */}
      <Box x={L} y={385} w={380} h={190} tag="class Printer" tone="info" fill="none" show={lanes} />
      <Box x={L} y={350} w={320} h={60} label="print(int n)" mono labelSize="sm" tone={s === 0 ? 'success' : 'info'} fill="soft" show={lanes} glow={s === 0} glowTone="success" delay={0.1} />
      <Box x={L} y={430} w={320} h={60} label="print(String s)" mono labelSize="sm" tone={s === 0 ? 'success' : 'info'} fill="soft" show={lanes} glow={s === 0} glowTone="success" delay={0.2} />
      <Label x={L - 100} y={595} size="sm" mono tone="muted" show={lanes}>
        print(42)
      </Label>
      <Label x={L + 90} y={595} size="sm" mono tone="muted" show={lanes}>
        print(&quot;hi&quot;)
      </Label>
      {s === 0 && <Travel key="o1" path={[[L - 100, 572], [L - 100, 510], [L - 170, 350]]} label="int" size="xs" tone="warning" absorb duration={1} delay={0.5} />}
      {s === 0 && <Travel key="o2" path={[[L + 90, 572], [L + 90, 510], [L + 170, 430]]} label="String" size="xs" tone="warning" absorb duration={1} delay={1.2} />}
      <Label x={L} y={648} size="xs" tone="info" show={lanes} delay={s === 0 ? 2.2 : 0}>
        compiler picks by argument types
      </Label>
      <Label x={L} y={680} size="xs" tone="faint" show={lanes} delay={s === 0 ? 2.4 : 0}>
        decided before the program runs
      </Label>
      <Label x={L} y={520} size="xs" tone="danger" show={s === 1} delay={0.3}>
        only the return type differs? ✕ not allowed
      </Label>

      {/* ---- overriding ---- */}
      <Box x={R} y={335} w={340} h={80} tag="class Animal (parent)" label={'speak() → "..."'} mono labelSize="sm" tone="muted" fill="soft" show={lanes} opacity={s >= 3 && s <= 4 ? 0.45 : 1} />
      <Box x={R} y={485} w={340} h={80} tag="class Dog extends Animal" label={'speak() → "Woof"'} mono labelSize="sm" tone="accent" fill="soft" show={lanes} glow={s === 3} glowTone="success" />
      <Arrow from={[R + 130, 443]} to={[R + 130, 377]} tone="muted" show={lanes} />
      <Label x={R} y={545} size="xs" mono tone="danger" show={s === 4} delay={0.2}>
        @Override
      </Label>
      <Label x={R} y={595} size="sm" mono tone="muted" show={lanes}>
        Animal a = new Dog();
      </Label>
      <Label x={R} y={635} size="sm" mono tone={s === 3 ? 'success' : 'muted'} show={lanes}>
        {s >= 3 ? 'a.speak()  → "Woof"' : 'a.speak()'}
      </Label>
      {s === 3 && <Travel key="dyn" path={[[R + 185, 615], [R + 210, 560], [R + 175, 485]]} label="Dog" size="xs" tone="warning" absorb duration={0.9} delay={0.3} />}
      <Label x={R} y={680} size="xs" tone="accent" show={s >= 3 && lanes} delay={s === 3 ? 1.2 : 0}>
        object&apos;s actual class decides, at run time
      </Label>

      <Table
        x={40}
        y={180}
        columns={['', 'overloading', 'overriding']}
        colW={[200, 340, 360]}
        rowH={62}
        rows={[
          ['where', 'same class', 'parent and child'],
          ['signature', 'different params', 'same params'],
          ['chosen by', 'argument types', 'object’s class'],
          ['chosen when', 'compile time', 'run time'],
          ['purpose', 'one handy name', 'specialise behaviour'],
        ]}
        highlightCols={{ 1: 'info', 2: 'accent' }}
        show={s === 5}
      />

      <Label x={500} y={380} size="md" wrap={820} show={s === 6} delay={0.2}>
        Overloading: same class, different parameters, picked at compile time. Overriding: child class, same signature, picked at run time.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Same name, two different rules',
  steps: [
    { caption: '**Overloading**: one class has two methods named `print`, one taking an `int`, one a `String`. For each call the **compiler** (which checks code before it runs) looks at the argument type and routes it: `print(42)` to the `int` version, `print("hi")` to the `String` one.', duration: 14000 },
    { caption: 'The rule: same name, **different parameter list** (number or types). Changing only the return type is not allowed, because a call like `print(5)` would not say which one you mean.', duration: 11000 },
    { caption: '**Overriding**: the child class `Dog` redefines `speak()` from its parent `Animal`, with the **same name and parameters**. Dog\'s version replaces the parent\'s behaviour for dogs.', duration: 11000 },
    {
      caption: 'The variable `a` is declared as an `Animal`, but the object it holds is a `Dog`. At run time the language checks the **object\'s actual class**, so `a.speak()` returns `"Woof"`.',
      duration: 12000,
      checkpoint: {
        prompt: 'Animal a = new Dog(); Dog overrides speak(). What does a.speak() return?',
        options: ['"..." because a is declared as Animal', '"Woof" because the object is a Dog', 'A compile error'],
        answer: 1,
        explanation: 'Overrides are chosen while the program runs, from the object itself, not from the declared type of the variable. The object is a `Dog`, so Dog\'s `speak` runs.',
      },
    },
    { caption: 'The `@Override` label asks the compiler to confirm a parent method with this exact signature exists. A typo such as `speek()` then becomes an error instead of a silent new method.', duration: 10000 },
    { caption: 'Side by side: where it lives, what the signature looks like, what picks the method and when. Overloading is compile-time polymorphism; overriding is runtime polymorphism. Python has overriding but no overloading.', duration: 12000 },
    { caption: 'The interview answer: overloading is one name with different parameters in the same class, picked by the compiler from argument types. Overriding is a child class redefining a parent method with the same signature, picked at run time from the object\'s class.', duration: 11500 },
  ],
  Scene,
});
