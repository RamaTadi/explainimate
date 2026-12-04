'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `class Pizza:
    def __init__(self, size):
        self.size = size
    def describe(self):
        return f"{self.size} cm"
    @classmethod
    def small(cls):
        return cls(20)
    @staticmethod
    def slices(size):
        return size // 5`;

function Scene() {
  const c = useLessonClock();
  const main = c.during(0, 6);
  const inst = c.during(1, 2);
  const cls = c.during(3, 4);
  const stat = c.during(5, 6);
  const call = c.pick<string>({ 0: 'p = Pizza(30)', 1: 'p.describe()', 2: 'Pizza.describe(p)', 3: 'Pizza.small()', 5: 'Pizza.slices(30)' });
  const hl = c.pick<number[]>({ 0: [], 1: [4, 5], 3: [6, 7, 8], 5: [9, 10, 11] });
  return (
    <>
      <SceneTitle sub="what Python passes in first decides the kind">Three kinds of method</SceneTitle>

      <CodeBlock x={30} y={150} w={490} lineH={38} code={CODE} lineNumbers={false} highlight={hl} focus={hl.length > 0} show={main} />

      <Label x={770} y={175} size="md" mono weight={620} tone="accent" show={main}>
        {call}
      </Label>

      {/* the class and the object */}
      <Box x={640} y={340} w={170} h={90} label="Pizza" sub="the class" tone={cls ? 'accent' : 'ink'} fill={cls ? 'soft' : 'surface'} glow={c.during(3, 3)} show={main} />
      <Box x={880} y={340} w={170} h={90} mono label="p" sub="size = 30" tone={inst ? 'accent' : 'ink'} fill={inst ? 'soft' : 'surface'} glow={c.during(1, 1)} show={main} />
      <Arrow from={[880, 340]} to={[640, 340]} trim={[88, 88]} tone="faint" dashed show={main} />

      <Arrow from={[800, 200]} to={[880, 290]} tone="accent" trim={[6, 6]} label="self" labelSize="sm" labelOffset={-22} show={inst} draw />
      <Arrow from={[740, 200]} to={[640, 290]} tone="accent" trim={[6, 6]} label="cls" labelSize="sm" labelOffset={22} show={cls} draw />

      <Label x={880} y={430} size="sm" mono tone="success" show={inst}>
        {"→ '30 cm'"}
      </Label>
      <Box x={640} y={500} w={170} h={90} mono label="new Pizza" sub="size = 20" tone="success" fill="soft" show={c.during(4, 4)} glow={c.during(4, 4)} />
      <Arrow from={[640, 385]} to={[640, 455]} tone="success" label="cls(20)" labelSize="xs" labelOffset={-50} show={c.during(4, 4)} />

      <Label x={760} y={480} size="md" mono tone="success" show={stat}>
        → 6
      </Label>

      <Label x={760} y={620} size="sm" tone="muted" wrap={480} show={c.during(0, 0)}>
        one class, one object made from it
      </Label>
      <Label x={760} y={620} size="sm" weight={620} tone="accent" wrap={480} show={c.during(1, 1)}>
        the object goes in as self
      </Label>
      <Label x={760} y={620} size="sm" weight={620} tone="accent" wrap={480} show={c.during(2, 2)}>
        the same call, written out by hand
      </Label>
      <Label x={760} y={620} size="sm" weight={620} tone="accent" wrap={480} show={c.during(3, 3)}>
        the class itself goes in as cls
      </Label>
      <Label x={760} y={620} size="sm" weight={620} tone="success" wrap={480} show={c.during(4, 4)}>
        cls(20) builds a new object: an alternative constructor
      </Label>
      <Label x={760} y={620} size="sm" weight={620} tone="info" wrap={480} show={c.during(5, 6)}>
        nothing goes in: a plain function kept inside the class
      </Label>

      {/* summary */}
      {[
        { x: 180, title: 'instance method', gets: 'gets self', use: 'reads or changes one object' },
        { x: 500, title: '@classmethod', gets: 'gets cls', use: 'alternative constructors, class-wide data' },
        { x: 820, title: '@staticmethod', gets: 'gets nothing', use: 'a helper that belongs with the class' },
      ].map((k, i) => (
        <Box key={k.title} x={k.x} y={380} w={290} h={330} tone={i === 0 ? 'accent' : i === 1 ? 'success' : 'info'} fill="soft" show={c.at(7)} delay={i * 0.25}>
          <Label y={-120} size="sm" mono weight={650} tone={i === 0 ? 'accent' : i === 1 ? 'success' : 'info'}>
            {k.title}
          </Label>
          <Label y={-50} size="md" weight={650}>
            {k.gets}
          </Label>
          <Label y={50} size="sm" tone="muted" wrap={240}>
            {k.use}
          </Label>
        </Box>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'What the method receives',
  steps: [
    { caption: 'A class `Pizza` with three kinds of method, and one object `p = Pizza(30)` made from it. The kinds differ in **what Python passes in first**.' },
    { caption: 'An **instance method** has no decorator. When you call `p.describe()`, Python passes the object `p` in as `self`, so the method can read `self.size`.' },
    { caption: '`p.describe()` is exactly the same as `Pizza.describe(p)`. The dot call just fills in `self` for you.' },
    { caption: 'A `@classmethod` gets the **class itself** as `cls`. Calling `Pizza.small()` passes `Pizza` in, not any object.' },
    {
      caption: 'Because `cls` is the class, `cls(20)` builds a **new object**. That is why class methods are the usual way to write extra named constructors such as `Pizza.small()`.',
      duration: 8000,
      checkpoint: {
        prompt: 'What does Pizza.small() return?',
        options: ['A new Pizza with size 20', 'The class Pizza itself', 'The number 20'],
        answer: 0,
        explanation: '`cls` is the class Pizza, so `cls(20)` calls the class and builds a new Pizza object with size 20.',
      },
    },
    { caption: 'A `@staticmethod` gets **nothing extra**: no `self`, no `cls`. `Pizza.slices(30)` just runs the function with 30 and returns 6.' },
    { caption: 'So a static method cannot see the object or the class. It lives in the class only because it belongs there by topic.' },
    { caption: 'The rule: needs the object\'s data, use an instance method. Needs the class, often to create objects, use a class method. Needs neither, use a static method or a normal function.', duration: 9000 },
  ],
  Scene,
});
