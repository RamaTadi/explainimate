'use client';
import { Arrow, Box, Brace, CodeBlock, Counter, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   class / Car ink · engine parts info · driver parts accent
 *   copied, multiplying subclasses danger · composed result success
 */

const COLS = [190, 500, 810];
const ENGINES = ['Gas', 'Electric', 'Hybrid'];
const ROOT: [number, number] = [500, 200];
const ROW1 = 340;
const ROW2 = 480;

// composition layout
const CAR: [number, number] = [500, 320];
const SLOT_E: [number, number] = [410, 350];
const SLOT_D: [number, number] = [590, 350];
const PARTS: { k: string; x: number; label: string; sub: string; tone: Tone }[] = [
  { k: 'gas', x: 110, label: 'Gas', sub: 'engine', tone: 'info' },
  { k: 'ele', x: 300, label: 'Electric', sub: 'engine', tone: 'info' },
  { k: 'hyb', x: 490, label: 'Hybrid', sub: 'engine', tone: 'info' },
  { k: 'hum', x: 700, label: 'Human', sub: 'driver', tone: 'accent' },
  { k: 'auto', x: 890, label: 'AutoPilot', sub: 'driver', tone: 'accent' },
];
const PART_Y = 600;

const CODE = `class Car:
    def __init__(self, engine, driver):
        self.engine = engine   # has-a
        self.driver = driver   # has-a

    def drive(self):
        self.driver.steer()
        self.engine.run()

car = Car(ElectricEngine(), AutoPilot())
car.driver = HumanDriver()  # swap`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tree = s <= 2;
  const nEng = s >= 2 ? 3 : 2;
  const selfDriving = s >= 1;
  const comp = s === 3 || s === 5;
  const driverPart = s === 5 ? 'Human' : 'AutoPilot';

  return (
    <>
      <SceneTitle sub={tree ? 'inheritance: one subclass per combination' : s <= 5 ? 'composition: a Car has parts' : 'is-a or has-a?'}>Composition over inheritance</SceneTitle>

      {/* ---- inheritance tree ---- */}
      <Box x={ROOT[0]} y={ROOT[1]} w={200} h={64} label="Car" tone="ink" show={tree} />
      {ENGINES.map((e, i) => {
        const on = tree && i < nEng;
        const fresh = s === 2 && i === 2;
        return (
          <g key={e}>
            <Arrow from={[COLS[i]!, ROW1 - 35]} to={[ROOT[0], ROOT[1] + 32]} trim={4} tone="muted" show={on} delay={fresh ? 0.3 : 0} />
            <Box x={COLS[i]!} y={ROW1} w={270} h={70} label={`${e}Car`} labelSize="sm" tone={fresh ? 'danger' : 'info'} fill="soft" glow={fresh} glowTone="danger" show={on} delay={fresh ? 0.3 : 0} />
            <Arrow from={[COLS[i]!, ROW2 - 35]} to={[COLS[i]!, ROW1 + 35]} trim={4} tone="muted" show={on && selfDriving} delay={fresh ? 0.9 : 0.4} />
            <Box x={COLS[i]!} y={ROW2} w={270} h={70} label={`SelfDriving${e}`} labelSize="sm" tone="danger" fill="soft" glow={(s === 1 && i < 2) || fresh} glowTone="danger" show={on && selfDriving} delay={fresh ? 0.9 : 0.4} />
          </g>
        );
      })}
      <Brace x1={COLS[0]! - 135} x2={COLS[nEng - 1]! + 135} y={ROW2 + 50} tone="danger" label="self-driving code copied into each" show={tree && selfDriving} delay={1} />
      <Counter x={500} y={660} value={nEng * (selfDriving ? 2 : 1)} size="lg" tone="danger" label="classes under Car = engines × drivers" show={tree} delay={s === 2 ? 1.4 : 0.6} />

      {/* ---- composition ---- */}
      <Box x={CAR[0]} y={CAR[1]} w={400} h={220} label="" tone="ink" show={comp} />
      <Label x={CAR[0]} y={CAR[1] - 80} size="md" weight={650} show={comp}>Car</Label>
      <Box x={SLOT_E[0]} y={SLOT_E[1]} w={160} h={80} tag="engine" tone="info" dashed fill="none" show={comp} />
      <Box x={SLOT_D[0]} y={SLOT_D[1]} w={160} h={80} tag="driver" tone="accent" dashed fill="none" show={comp} />
      {PARTS.map((p) => (
        <Box key={p.k} x={p.x} y={PART_Y} w={170} h={74} label={p.label} sub={p.sub} labelSize="sm" tone={p.tone} fill="soft" show={comp} delay={0.2} />
      ))}
      {s === 3 && <Travel key="te" path={[[300, PART_Y - 40], [300, 470], SLOT_E]} label="Electric" tone="info" absorb duration={1.4} delay={1} />}
      {s === 3 && <Travel key="td" path={[[890, PART_Y - 40], [890, 470], SLOT_D]} label="AutoPilot" tone="accent" absorb duration={1.4} delay={1.8} />}
      {s === 5 && <Travel key="th" path={[[700, PART_Y - 40], [700, 470], SLOT_D]} label="Human" tone="accent" absorb duration={1.2} delay={0.6} />}
      <Box x={SLOT_E[0]} y={SLOT_E[1]} w={160} h={80} label="Electric" sub="engine" labelSize="sm" tone="info" fill="soft" show={comp} delay={s === 3 ? 2.4 : 0} />
      <Box key={driverPart} x={SLOT_D[0]} y={SLOT_D[1]} w={160} h={80} label={driverPart} sub="driver" labelSize="sm" tone="accent" fill="soft" glow={s === 5} show={comp} delay={s === 3 ? 3.2 : 1.8} />
      <Label x={500} y={700} size="sm" tone="success" wrap={880} show={s === 3} delay={3.6}>
        One class per part: 3 engines + 2 drivers, combined freely.
      </Label>
      <Label x={500} y={700} size="sm" tone="success" wrap={880} show={s === 5} delay={2.2}>
        Same car object, new driver part. No new class needed.
      </Label>

      {/* ---- code ---- */}
      <CodeBlock x={60} y={150} w={880} code={CODE} highlight={c.pick({ 4: [2, 3, 4] })} focus show={s === 4} />
      <Label x={500} y={680} size="sm" tone="muted" wrap={860} show={s === 4} delay={0.8}>
        Car only relies on the methods it calls: steer() and run().
      </Label>

      {/* ---- rule ---- */}
      <Table
        x={60}
        y={170}
        columns={['', 'inheritance', 'composition']}
        colW={[250, 315, 315]}
        rowH={64}
        rows={[
          ['relationship', 'is-a', 'has-a'],
          ['reuse by', 'extending a parent', 'calling a part'],
          ['new option', 'many subclasses', 'one part class'],
          ['change later', 'fixed at creation', 'swap the part'],
        ]}
        highlightCols={{ 2: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        Inheritance still fits a true is-a with shared behaviour: a Square shape is a Shape.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Inheritance is is-a; composition is has-a. To mix features, compose parts: one class per part, swappable at runtime.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Plug in parts',
  steps: [
    { caption: '**Inheritance** means *is-a*: a `GasCar` **is a** `Car`, so it extends `Car` and reuses its code. Two engine types give two subclasses. So far, so tidy.', duration: 10000 },
    { caption: 'Now some cars are **self-driving**. With inheritance each engine needs a self-driving subclass, and the self-driving code is **copied** into each one.', duration: 11000 },
    {
      caption: 'A **hybrid** engine arrives, and it needs a plain and a self-driving class too. That is 3 × 2 = **6** classes. Every new option multiplies the count again.',
      duration: 12000,
      checkpoint: {
        prompt: 'There are 2 engine types and 2 driver types, so 4 classes under `Car`. A third engine type is added. How many classes under `Car` now?',
        options: ['5', '6', '8', '9'],
        answer: 1,
        explanation: 'Every engine must be paired with every driver: 3 engines × 2 drivers = 6 combinations, each its own subclass.',
      },
    },
    { caption: '**Composition** means *has-a*: a `Car` **has an** engine and **has a** driver. Each part is its own small class. We plug an `Electric` engine and an `AutoPilot` driver into the car.', duration: 12500 },
    { caption: 'In code, `Car` receives its parts in the constructor, keeps them as attributes, and **calls** them. It needs no subclass for any combination.', duration: 11000 },
    { caption: 'Because the parts are just objects, they can be **swapped while the program runs**: `car.driver = HumanDriver()`. A frozen `SelfDrivingGasCar` could never do that.', duration: 11000 },
    { caption: 'The rule of thumb: inheritance is for a genuine *is-a* with shared behaviour. For features that vary independently, or need swapping, **prefer composition**. It is a default, not a ban.', duration: 11500 },
    { caption: 'The interview answer: inheritance is is-a and reuses by extending; composition is has-a and reuses by holding parts. Composing avoids one subclass per combination and lets parts change at runtime.', duration: 11000 },
  ],
  Scene,
});
