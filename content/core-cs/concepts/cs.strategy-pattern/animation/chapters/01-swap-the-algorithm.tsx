'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   context (Checkout) accent · strategies info · the strategy in use success
 *   input amount in flight warning · the growing if/elif danger
 */

const BEFORE = `def pay(total, kind):
    if kind == "regular":
        return total
    elif kind == "sale":
        return total * 0.8
    elif kind == "member":
        return total - 10
    # every new rule: edit here`;

const AFTER = `def regular(total): return total
def sale(total): return total * 0.8
def member(total): return total - 10

class Checkout:
    def __init__(self, pricing):
        self.pricing = pricing
    def pay(self, total):
        return self.pricing(total)

c = Checkout(regular)
print(c.pay(100))   # 100
c.pricing = sale
print(c.pay(100))   # 80.0`;

const SHELF: { id: string; x: number; sub: string }[] = [
  { id: 'regular', x: 630, sub: 'no change' },
  { id: 'sale', x: 775, sub: '× 0.8' },
  { id: 'member', x: 920, sub: '− 10' },
];
const CTX: Point = [775, 450];
const SLOT: Point = [775, 470];

const IN_USE: Record<number, string> = { 0: '', 2: 'regular', 3: 'sale', 4: 'member', 5: 'member' };
const RESULT: Record<number, string> = { 0: '', 2: '100', 3: '80.0', 4: '90', 5: '' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const using = c.pick(IN_USE);
  const result = c.pick(RESULT);
  const shelfOn = s >= 1 && s <= 4;
  const swap = s === 3 || s === 4;

  return (
    <>
      <SceneTitle sub="same job, swappable algorithm">Strategy</SceneTitle>

      <CodeBlock
        x={30}
        y={140}
        w={500}
        lineH={s === 0 ? 44 : 34}
        size="xs"
        code={s === 0 ? BEFORE : AFTER}
        highlight={c.pick<number[]>({ 0: [2, 4, 6, 8], 1: [1, 2, 3], 2: [9, 11, 12], 3: [13, 14], 4: [9], 5: [], 6: [5, 9] })}
        highlightTone={s === 0 ? 'danger' : 'accent'}
      />
      <Label show={s === 0} x={775} y={420} size="sm" tone="danger" wrap={380}>
        one function knows every pricing rule, and grows with each new one
      </Label>

      {SHELF.map((st) => {
        const active = st.id === using;
        return <Box key={st.id} show={shelfOn} x={st.x} y={220} w={130} h={84} label={st.id} sub={st.sub} labelSize="sm" mono tone={active ? 'success' : 'info'} fill="soft" opacity={s >= 2 && !active ? 0.5 : 1} glow={active && swap} glowTone="success" delay={s === 1 ? SHELF.indexOf(st) * 0.3 : 0} />;
      })}
      <Label show={shelfOn} x={775} y={290} size="xs" tone="faint">
        strategies: same shape, total in, price out
      </Label>

      <Box show={s >= 2 && s <= 4} x={CTX[0]} y={CTX[1]} w={340} h={150} tone="accent" fill="none" tag="Checkout (the context)" />
      <Label show={s >= 2 && s <= 4} x={CTX[0]} y={CTX[1] - 45} size="xs" tone="muted">
        self.pricing
      </Label>
      <Box show={s >= 2 && s <= 4} x={SLOT[0]} y={SLOT[1]} w={170} h={64} label={using} labelSize="sm" mono tone="success" fill="soft" delay={swap ? 1 : 0} />

      {swap && (
        <Travel key={`sw-${s}`} path={[[SHELF.find((x) => x.id === using)!.x, 262], [SHELF.find((x) => x.id === using)!.x, 340], [SLOT[0], 340], [SLOT[0], SLOT[1] - 32]]} label={using} size="xs" tone="success" absorb duration={1} />
      )}
      {s >= 2 && s <= 4 && <Travel key={`in-${s}`} path={[[585, 610], [CTX[0] - 60, 610], [CTX[0] - 60, CTX[1] + 76]]} label="pay(100)" size="xs" tone="warning" absorb duration={0.9} delay={swap ? 1.4 : 0.4} />}
      <Box show={s >= 2 && s <= 4} x={CTX[0] + 110} y={620} w={140} h={60} label={result} labelSize="md" mono tone="success" fill="soft" delay={swap ? 2.4 : 1.4} glow={s === 3} glowTone="success" />
      <Label show={s === 4} x={775} y={700} size="xs" tone="muted">
        Checkout&apos;s code never changed
      </Label>

      {/* strategy vs state */}
      <Box show={s === 5} x={775} y={270} w={400} h={170} tone="success" fill="soft" tag="Strategy" />
      <Label show={s === 5} x={775} y={270} size="sm" wrap={360}>
        the caller picks the algorithm from outside
      </Label>
      <Box show={s === 5} x={775} y={500} w={400} h={170} tone="info" fill="soft" tag="State" delay={0.8} />
      <Label show={s === 5} x={775} y={500} size="sm" wrap={360} delay={0.8}>
        the object swaps its own behaviour as it moves, e.g. paid → shipped
      </Label>
      <Label show={s === 6} x={775} y={430} size="sm" tone="muted" wrap={400}>
        add a pricing rule: write one new function, touch nothing else
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Swap the algorithm',
  steps: [
    { caption: 'A shop prices orders in several ways. Put every rule in one `pay` function and it fills with `if`/`elif` branches. Each new rule means editing, and re-testing, that same function.', duration: 11000 },
    { caption: 'The **strategy pattern** makes each rule its own piece with the same shape: a total goes in, a price comes out. Each piece is a **strategy**: one interchangeable algorithm for the same job.', duration: 11000 },
    { caption: '`Checkout`, called the **context**, holds one strategy in `self.pricing` and hands the work to it. With `regular` plugged in, `pay(100)` returns 100.', duration: 11000 },
    {
      caption: 'At run time we swap in `sale` with one assignment. Same `Checkout`, same call, and `pay(100)` now returns **80.0**. The algorithm changed; the context did not.',
      duration: 12000,
      checkpoint: {
        prompt: 'c.pricing is set to sale (total × 0.8) while the program runs. What does c.pay(100) return now?',
        options: ['100, the Checkout was built with regular', '80.0', 'An error: you cannot swap after creation'],
        answer: 1,
        explanation: 'pay always calls whatever self.pricing holds right now. After the swap that is sale, so 100 × 0.8 = 80.0.',
      },
    },
    { caption: 'Swap in `member` and the same call gives 90. A new rule, like a holiday discount, is just one more function. `Checkout` never changes.', duration: 10000 },
    { caption: 'Often asked: **strategy vs state**. Both swap a behaviour object. In strategy, the caller chooses the algorithm from outside. In the state pattern, the object switches its own behaviour as its internal state changes, like an order going from paid to shipped.', duration: 14000 },
    { caption: 'Interview answer: the strategy pattern puts each interchangeable algorithm behind the same interface, and the context holds one and delegates to it. You can swap it at run time and add new ones without touching the context, which replaces a growing `if`/`elif`.', duration: 13000 },
  ],
  Scene,
});
