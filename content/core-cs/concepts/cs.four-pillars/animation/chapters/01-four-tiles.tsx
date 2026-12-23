'use client';
import { Box, Brace, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the pillar being explained accent · pillars already met ink · pillars still ahead faint
 *   a call in flight warning · output success
 */

interface Pillar {
  key: string;
  name: string;
  meaning: string;
  code: string;
  x: number;
  y: number;
  step: number;
}

const PILLARS: Pillar[] = [
  { key: 'enc', name: 'Encapsulation', meaning: 'data + the methods that guard it', code: 'acct.deposit(50)', x: 270, y: 290, step: 1 },
  { key: 'abs', name: 'Abstraction', meaning: 'show what it does, hide how', code: 'car.drive()', x: 730, y: 290, step: 2 },
  { key: 'inh', name: 'Inheritance', meaning: 'a child class reuses a parent', code: 'class Dog(Animal):', x: 270, y: 520, step: 3 },
  { key: 'pol', name: 'Polymorphism', meaning: 'one call, each object its own version', code: 'shape.area()', x: 730, y: 520, step: 4 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grid = s <= 5;

  const toneOf = (p: Pillar): Tone => (s === p.step ? 'accent' : s > p.step || s === 5 ? 'ink' : 'faint');

  return (
    <>
      <SceneTitle sub="four ideas that make classes worth using">The four pillars of OOP</SceneTitle>

      {PILLARS.map((p) => {
        const tone = toneOf(p);
        const on = s >= p.step;
        return (
          <Box key={p.key} x={p.x} y={p.y} w={420} h={190} tone={tone} fill={s === p.step ? 'soft' : 'surface'} show={grid} glow={s === p.step} delay={s === 0 ? p.step * 0.15 : 0}>
            <Label y={-52} size="md" weight={650} tone={tone === 'faint' ? 'muted' : tone}>
              {p.name}
            </Label>
            <Label y={2} size="sm" tone="muted" show={on} delay={s === p.step ? 0.4 : 0}>
              {p.meaning}
            </Label>
            <Label y={54} size="sm" mono tone={s === p.step ? 'ink' : 'muted'} show={on} delay={s === p.step ? 0.8 : 0}>
              {p.code}
            </Label>
          </Box>
        );
      })}

      {/* step 1: a negative deposit is refused by the method */}
      <Label x={270} y={410} size="xs" tone="danger" show={s === 1} delay={1.2}>
        deposit(-500) → refused by the method
      </Label>
      {/* step 2: the hidden parts */}
      <Label x={730} y={410} size="xs" tone="faint" show={s === 2} delay={1.2}>
        hidden: fuel, ignition, gears
      </Label>
      {/* step 3: inherited code */}
      <Label x={270} y={640} size="xs" tone="muted" show={s === 3} delay={1.2}>
        Dog gets eat() and sleep() for free
      </Label>

      {/* step 4: one call, two answers */}
      {s === 4 && <Travel key="sq" path={[[650, 580], [610, 670]]} label="Square(2)" size="xs" tone="warning" duration={0.8} delay={1.2} />}
      {s === 4 && <Travel key="ci" path={[[810, 580], [850, 670]]} label="Circle(1)" size="xs" tone="warning" duration={0.8} delay={1.6} />}
      <Label x={610} y={710} size="sm" mono tone="success" show={s === 4} delay={2.1}>
        → 4
      </Label>
      <Label x={850} y={710} size="sm" mono tone="success" show={s === 4} delay={2.4}>
        → 3.14
      </Label>

      {/* step 5: two families */}
      <Brace x1={60} x2={940} y={180} label="hiding: data and complexity" tone="info" show={s === 5} flip />
      <Brace x1={60} x2={940} y={630} label="reuse and flexible behaviour" tone="success" show={s === 5} delay={0.5} />

      <Table
        x={60}
        y={170}
        columns={['pillar', 'one line']}
        colW={[280, 620]}
        rowH={62}
        rows={[
          ['encapsulation', 'data + the methods that guard it'],
          ['abstraction', 'expose what it does, hide how'],
          ['inheritance', 'a child class reuses a parent class'],
          ['polymorphism', 'one call runs each object’s own version'],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 6}
      />

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Encapsulation, abstraction, inheritance and polymorphism: hide data, hide complexity, reuse code, and let one call take many forms.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Four pillars, four mini examples',
  steps: [
    { caption: 'Object-oriented programming (OOP) builds programs from objects: data plus the methods that work on it. Four ideas, the **four pillars**, are what make that worth doing. We light them one at a time.', duration: 10500 },
    { caption: '**Encapsulation**: an object keeps its data together with the methods that change it, and outside code must go through those methods. `deposit` can refuse a bad amount; nobody can set the balance directly.', duration: 12000 },
    { caption: '**Abstraction**: show *what* an object does and hide *how*. A driver calls `car.drive()`; fuel, ignition and gears stay out of sight, so the user depends only on a small, simple surface.', duration: 11500 },
    { caption: '**Inheritance**: a child class is built from a parent class and gets its fields and methods for free. `Dog` inherits everything `Animal` can do and only adds what is new, like `bark`.', duration: 11000 },
    {
      caption: '**Polymorphism** means "many forms": the same call runs the right version for each object. `shape.area()` gives 4 for a 2-by-2 square and 3.14 for a circle of radius 1, with no type checks in the loop.',
      duration: 13000,
      checkpoint: {
        prompt: 'A loop calls shape.area() on a Square(2) and then a Circle(1). Each class defines its own area(). What happens?',
        options: ['Both use the first area() written', 'Each object runs its own area()', 'Python raises an error: two area() methods'],
        answer: 1,
        explanation: 'That is polymorphism: the method that runs is chosen by the object the call is made on, so the square computes side × side and the circle computes 3.14 × r × r.',
      },
    },
    { caption: 'Two families. Encapsulation and abstraction are about **hiding**: data, and complexity. Inheritance and polymorphism are about **reuse and flexibility**: share code, then let each class behave its own way.', duration: 11500 },
    { caption: 'The map in one table. Each pillar has its own lesson; this one is the one-line answer for each.', duration: 8000 },
    { caption: 'The interview answer: encapsulation bundles data with the methods that guard it, abstraction exposes what and hides how, inheritance reuses a parent class, and polymorphism lets one call run each object\'s own version.', duration: 10000 },
  ],
  Scene,
});
