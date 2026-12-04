'use client';
import { Arrow, Box, CodeBlock, Dim, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const INHERIT = `class Car(Engine):     # a Car IS an Engine?
    pass

Car().start()          # 'vroom'`;

const COMPOSE = `class Car:
    def __init__(self, engine):
        self.engine = engine          # a Car HAS an Engine
    def start(self):
        return self.engine.start()    # delegate`;

const SWAP = `class ElectricEngine:
    def start(self):
        return "hum"

Car(ElectricEngine()).start()   # 'hum'`;

const LX = 250;
const RX = 730;

function Scene() {
  const c = useLessonClock();
  const code = c.pick({ 0: INHERIT, 2: COMPOSE, 4: SWAP });
  const highlight = c.pick<number[]>({ 0: [1], 1: [4], 2: [2, 3], 3: [4, 5], 4: [5] });
  const electric = c.at(4);
  return (
    <>
      <SceneTitle sub="is-a shares a class tree; has-a holds a part">Composition vs inheritance</SceneTitle>

      {/* is-a: inheritance tree */}
      <Dim when={c.during(2, 4)}>
        <Label x={LX} y={170} size="sm" weight={620} tone="muted">
          inheritance: is-a
        </Label>
        <Box x={LX} y={240} w={200} h={70} mono label="Engine" />
        <Box x={LX} y={390} w={200} h={70} mono label="Car" tone={c.during(0, 1) ? 'danger' : 'ink'} fill="soft" />
        <Arrow from={[LX, 355]} to={[LX, 275]} tone="muted" label="inherits" labelSize="xs" />
        <Label x={LX} y={445} size="sm" weight={620} tone="danger" show={c.during(1, 1)}>
          a car is not an engine
        </Label>
      </Dim>

      {/* has-a: composition */}
      <Label x={RX} y={170} size="sm" weight={620} tone="accent" show={c.at(2)}>
        composition: has-a
      </Label>
      <Box x={RX} y={320} w={380} h={230} mono tone="accent" fill="none" show={c.at(2)} />
      <Label x={RX} y={235} size="md" mono weight={620} show={c.at(2)}>
        Car
      </Label>
      <Box key="engine" x={RX} y={325} w={240} h={80} mono label="Engine" sub='start() → "vroom"' tone={c.during(3, 3) ? 'accent' : 'ink'} fill="soft" show={c.at(2) && !electric} />
      <Box key="electric" x={RX} y={325} w={240} h={80} mono label="ElectricEngine" labelSize="sm" sub='start() → "hum"' tone="success" fill="soft" from="right" glow={c.during(4, 4)} show={electric} />
      <Label x={RX} y={400} size="xs" mono tone="faint" show={c.at(2)}>
        self.engine
      </Label>

      <Label x={500} y={670} size="sm" weight={620} tone="success" wrap={900} show={c.at(5)}>
        is-a only for a true kind of (a Square is a Shape); otherwise compose
      </Label>

      <CodeBlock x={40} y={480} w={920} lineH={34} lineNumbers={false} code={code} highlight={highlight} show={!c.at(5)} />
      <Label x={LX} y={540} size="sm" tone="muted" wrap={400} show={c.at(5)}>
        inheritance: part of the class tree, fixed when the class is written
      </Label>
      <Label x={RX} y={540} size="sm" tone="muted" wrap={400} show={c.at(5)}>
        composition: a part held in an attribute, swappable and easy to fake in tests
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Is-a or has-a',
  steps: [
    { caption: '`class Car(Engine)` uses **inheritance**: Car becomes a subclass of Engine. Inheritance means **is-a**, so this code says "a car is an engine".' },
    { caption: 'It runs: `Car().start()` returns "vroom". But the model is wrong, Car now carries every Engine method, and its engine is fixed when the class is written.' },
    { caption: '**Composition** means **has-a**. The car keeps an engine object in an attribute, `self.engine`, passed in when the car is created.' },
    { caption: '`car.start()` hands the work to its part: `self.engine.start()`. Passing work to a part like this is called **delegation**.' },
    {
      caption: 'Now swap the part: build the car with an `ElectricEngine`. Same `Car` class, no subclass needed, and `start()` returns "hum".',
      checkpoint: {
        prompt: 'With the composed Car, what does Car(ElectricEngine()).start() return?',
        options: ['"vroom": Car always uses Engine', '"hum": it delegates to whatever engine it holds', 'An error: Car needs a new subclass first'],
        answer: 1,
        explanation: 'Car.start returns self.engine.start(), so the result comes from whichever engine object was passed in.',
      },
    },
    { caption: 'The rule of thumb: use inheritance only when the child truly **is a kind of** the parent. When it **has** or **uses** something, compose: parts can be swapped, and in tests you can pass a fake.', duration: 9000 },
  ],
  Scene,
});
