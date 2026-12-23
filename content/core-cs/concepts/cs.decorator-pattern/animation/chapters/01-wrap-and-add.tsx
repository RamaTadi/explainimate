'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the core object (Coffee) ink · decorator Milk info · decorator Sugar accent
 *   the cost() call travelling in warning · values coming back success · subclass explosion danger
 */

const CODE = `class Coffee:
    def cost(self):
        return 2.00

class Milk:
    def __init__(self, inner):
        self.inner = inner
    def cost(self):
        return self.inner.cost() + 0.50

# Sugar: same shape, adds 0.25

order = Sugar(Milk(Coffee()))
print(order.cost())    # 2.75`;

const CX = 785;
const SUBCLASSES = ['CoffeeWithMilk', 'CoffeeWithSugar', 'CoffeeWithMilkAndSugar', 'CoffeeWithDoubleMilk', 'CoffeeWithMilkAndSugarAndCream', '…'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const back = s === 5;

  return (
    <>
      <SceneTitle sub="wrap an object to add behaviour">Decorator</SceneTitle>

      <CodeBlock x={30} y={140} w={530} lineH={34} size="xs" code={CODE} highlight={c.pick<number[]>({ 0: [], 1: [1, 2, 3], 2: [5, 6, 7], 3: [11, 13], 4: [8, 9, 14], 5: [9, 14], 6: [6, 7], 7: [] })} />

      {SUBCLASSES.map((n, i) => (
        <Label key={n} show={s === 0} x={CX} y={200 + i * 52} size="xs" mono tone="danger" delay={i * 0.25}>
          {n}
        </Label>
      ))}
      <Label show={s === 0} x={CX} y={540} size="sm" tone="muted" wrap={400} delay={1.6}>
        a subclass for every combination, written in advance
      </Label>

      {/* nested wrappers, drawn outside-in */}
      <Box show={s >= 3 && s !== 6} x={CX} y={420} w={400} h={360} tone="accent" fill="none" strokeWidth="bold" tag="Sugar" glow={s === 3} />
      <Box show={s >= 2 && s !== 6} x={CX} y={440} w={310} h={250} tone="info" fill="none" strokeWidth="bold" tag="Milk" glow={s === 2} glowTone="info" />
      <Box show={s >= 1 && s !== 6} x={CX} y={480} w={200} h={110} label="Coffee" sub="cost: 2.00" tone="ink" fill="surface" />

      {s === 4 && <Travel key="call" path={[[CX, 180], [CX, 236]]} label="cost()" size="xs" tone="warning" duration={0.6} absorb />}
      {s === 4 && <Travel key="call2" path={[[CX, 250], [CX, 312]]} label="cost()" size="xs" tone="warning" duration={0.6} delay={0.7} absorb />}
      {s === 4 && <Travel key="call3" path={[[CX, 322], [CX, 396]]} label="cost()" size="xs" tone="warning" duration={0.6} delay={1.4} absorb />}

      {/* values returning outward */}
      <Label show={back} x={CX} y={355} size="sm" mono tone="info" delay={1.1}>
        2.00 + 0.50 = 2.50
      </Label>
      <Label show={back} x={CX} y={262} size="sm" mono tone="accent" delay={1.9}>
        2.50 + 0.25 = 2.75
      </Label>
      <Box show={back} x={CX} y={665} w={300} h={60} label="order.cost() → 2.75" labelSize="sm" mono tone="success" fill="soft" glow glowTone="success" delay={2.7} />

      {/* comparison and the Python @ link */}
      <Box show={s === 6} x={CX} y={250} w={400} h={110} label="Milk(Milk(Coffee()))" sub="double milk: 3.00" mono labelSize="sm" tone="info" fill="soft" />
      <Box show={s === 6} x={CX} y={400} w={400} h={110} label="Sugar(Coffee())" sub="just sugar: 2.25" mono labelSize="sm" tone="accent" fill="soft" delay={0.6} />
      <Label show={s === 6} x={CX} y={540} size="sm" tone="muted" wrap={400} delay={1.2}>
        combinations are built at run time, from a few small classes
      </Label>
      <Label show={s === 7} x={CX} y={680} size="sm" tone="muted" wrap={420}>
        same interface outside, extra behaviour added on the way in or out
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Wrap and add',
  steps: [
    { caption: 'A coffee shop adds milk, sugar, cream in any mix. With inheritance you write a **subclass** for every combination ahead of time, and the list explodes as options grow.', duration: 11000 },
    { caption: 'Start with a plain `Coffee` object. Its `cost()` returns 2.00.', duration: 7000 },
    { caption: 'A **decorator** is an object that wraps another object with the **same interface** and adds something. `Milk` stores the coffee it wraps as `inner` and has its own `cost()`. From outside it still looks like a coffee.', duration: 12500 },
    { caption: 'Because Milk looks like a coffee, it can be wrapped too. `Sugar(Milk(Coffee()))` builds three layers, chosen while the program runs.', duration: 9500 },
    { caption: 'Call `order.cost()` on the outside. Sugar asks its inner object, Milk asks its inner object, and the call reaches the Coffee in the middle.', duration: 10000 },
    {
      caption: 'The answers come back outward. Coffee says 2.00, Milk adds 0.50 to make 2.50, Sugar adds 0.25: **2.75**. Each layer did one small job.',
      duration: 12000,
      checkpoint: {
        prompt: 'Coffee costs 2.00, Milk adds 0.50 and Sugar adds 0.25. What does Sugar(Milk(Coffee())).cost() return?',
        options: ['2.00', '2.50', '2.75'],
        answer: 2,
        explanation: 'Each layer calls its inner object and adds its own amount: 2.00 + 0.50 + 0.25 = 2.75.',
      },
    },
    { caption: 'Versus inheritance: wrappers combine freely at run time. Double milk is `Milk(Milk(Coffee()))`, no new class needed. Python\'s `@decorator` syntax is the same idea for functions: a function that wraps another function.', duration: 13000 },
    { caption: 'Interview answer: a decorator wraps an object with the same interface and adds behaviour before or after passing the call inward. Unlike subclassing, layers are stacked at run time in any combination, so a few small classes replace one class per combination.', duration: 13000 },
  ],
  Scene,
});
