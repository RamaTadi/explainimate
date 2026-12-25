'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the class and its static members info · object a accent · object b success
 *   a value in flight warning · shared-state risk danger
 */

const CODE = `class Dog:
    count = 0

    def __init__(self, name):
        self.name = name
        Dog.count += 1

    @staticmethod
    def kind():
        return "canine"

a = Dog("Rex")
b = Dog("Bo")
print(a.name, b.name)
print(Dog.count)
print(Dog.kind())`;

const CLS = { x: 760, y: 250 };
const A = { x: 650, y: 530 };
const B = { x: 870, y: 530 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const count = c.pick<number>({ 0: 0, 1: 1, 2: 2 });
  const hl = c.pick<number[]>({ 0: [1, 2], 1: [4, 5, 6, 12], 2: [13], 3: [14, 15], 4: [8, 9, 10, 16], 5: [2, 6] });

  return (
    <>
      <SceneTitle sub="per object, or one for the whole class">Static vs instance members</SceneTitle>

      <CodeBlock x={20} y={140} w={480} lineH={34} code={CODE} highlight={hl} focus show={diagram} />

      {/* the class holds the static members */}
      <Box x={CLS.x} y={CLS.y} w={380} h={130} tag="class Dog: one copy, shared" label={`count = ${count}`} sub="static method: kind()" mono labelSize="md" tone="info" fill="soft" show={diagram} glow={s === 1 || s === 2 || s === 5} glowTone={s === 5 ? 'danger' : 'info'} />

      {/* objects hold instance fields */}
      <Box x={A.x} y={A.y} w={200} h={110} tag="object a" label={`name="Rex"`} mono labelSize="sm" tone="accent" fill="soft" show={diagram && s >= 1} delay={s === 1 ? 0.2 : 0} glow={s === 3} opacity={s === 4 ? 0.3 : 1} />
      <Box x={B.x} y={B.y} w={200} h={110} tag="object b" label={`name="Bo"`} mono labelSize="sm" tone="success" fill="soft" show={diagram && s >= 2} delay={s === 2 ? 0.2 : 0} glow={s === 3} glowTone="success" opacity={s === 4 ? 0.3 : 1} />
      <Label x={760} y={625} size="xs" tone="faint" show={diagram && s >= 1 && s !== 4}>
        instance field: one name per object
      </Label>

      {/* each constructor call adds 1 to the single counter */}
      {s === 1 && <Travel key="a1" path={[[A.x, A.y - 72], [A.x, 380], [CLS.x - 60, CLS.y + 50]]} label="+1" size="xs" tone="warning" absorb duration={1} delay={0.8} />}
      {s === 2 && <Travel key="b1" path={[[B.x, B.y - 72], [B.x, 380], [CLS.x + 60, CLS.y + 50]]} label="+1" size="xs" tone="warning" absorb duration={1} delay={0.8} />}

      <Label x={760} y={680} size="sm" mono tone="success" show={s === 3} delay={0.3}>
        Rex Bo · then 2
      </Label>

      {/* step 4: static method, called on the class, no object */}
      {s === 4 && <Travel key="k" path={[[760, 690], [760, 440], [CLS.x, CLS.y + 50]]} label="Dog.kind()" size="xs" tone="warning" absorb duration={1.1} delay={0.4} />}
      <Label x={760} y={392} size="sm" tone="info" show={s === 4} delay={1.4}>
        no object, no self
      </Label>
      <Label x={760} y={680} size="sm" mono tone="success" show={s === 4} delay={1.6}>
        → "canine"
      </Label>

      {/* step 5: shared state */}
      <Arrow from={[A.x, A.y - 60]} to={[CLS.x - 80, CLS.y + 70]} tone="danger" show={s === 5} draw />
      <Arrow from={[B.x, B.y - 60]} to={[CLS.x + 80, CLS.y + 70]} tone="danger" show={s === 5} draw delay={0.2} />
      <Label x={760} y={680} size="sm" tone="danger" wrap={440} show={s === 5} delay={0.5}>
        everyone reads and writes the same copy
      </Label>

      <Table
        x={60}
        y={180}
        columns={['', 'instance member', 'static member']}
        colW={[200, 340, 340]}
        rowH={64}
        rows={[
          ['belongs to', 'each object', 'the class'],
          ['copies', 'one per object', 'exactly one'],
          ['example', 'name, balance', 'count, constants'],
          ['method has self?', 'yes', 'no'],
        ]}
        highlightCols={{ 2: 'info' }}
        show={s === 6}
      />

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Instance members belong to each object; static members belong to the class, one shared copy, usable without any object.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One shared counter, separate fields',
  steps: [
    { caption: '`count = 0` is written directly in the class body, so it lives on the **class itself**: one copy, shared by every dog. In Java or C++ you would mark it `static`. No dog exists yet.', duration: 11500 },
    { caption: '`Dog("Rex")` builds object `a`. The constructor stores `name` on the object: an **instance field**. Then `Dog.count += 1` bumps the single counter on the class to 1.', duration: 11500 },
    {
      caption: '`Dog("Bo")` builds object `b` with its own `name`. Its constructor adds 1 to the **same** counter, which now reads 2.',
      duration: 10000,
      checkpoint: {
        prompt: 'After a = Dog("Rex") and b = Dog("Bo"), what is Dog.count?',
        options: ['1: each dog has its own count', '2: both added to one shared count', '0: count is reset each time'],
        answer: 1,
        explanation: '`count` lives on the class, not on each object. Both constructor calls add 1 to that one copy, so it reads 2.',
      },
    },
    { caption: 'So `print(a.name, b.name)` shows `Rex Bo`: each object has its own name. `print(Dog.count)` shows `2`: one count for the whole class.', duration: 9500 },
    { caption: 'A **static method** belongs to the class too. `Dog.kind()` is called on the class with no object, so there is no `self` and it cannot read any dog\'s `name`. Good for helpers that need no per-object data.', duration: 12000 },
    { caption: 'The catch: static data is **shared state**. Every object, and every thread, reads and writes the same copy, so one change shows up everywhere. Keep it for things that truly belong to the whole class.', duration: 11000 },
    { caption: 'Side by side: instance members belong to each object, one copy per object. Static members belong to the class, exactly one copy, and static methods have no `self`.', duration: 9500 },
    { caption: 'The interview answer: an instance member belongs to each object; a static member belongs to the class, with one shared copy reachable without an object. Static methods cannot touch instance fields.', duration: 9500 },
  ],
  Scene,
});
