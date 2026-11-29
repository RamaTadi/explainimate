'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const CODE = `class Shape:
    def __init__(self, *, name, **kwargs):
        self.name = name
        super().__init__(**kwargs)
class Titled(Shape):
    def __init__(self, *, title, **kwargs):
        self.title = title
        super().__init__(**kwargs)
class Bordered(Shape):
    def __init__(self, *, border, **kwargs):
        self.border = border
        super().__init__(**kwargs)
class Badge(Titled, Bordered): pass

Badge(name="vip", title="VIP", border=2)`;

const MRO = ['Badge', 'Titled', 'Bordered', 'Shape', 'object'];
const MY = 180;
const GAP = 92;

const RULES = [
  { label: 'take what you own, forward the rest', sub: 'own keyword-only args; forward **kwargs to super()' },
  { label: 'every class in the chain calls super()', sub: 'one __init__ without super() cuts off the rest' },
  { label: 'a root stops the chain', sub: 'object.__init__ rejects any leftover kwargs' },
];

function Scene() {
  const c = useLessonClock();
  const at = c.pick<number>({ 0: -1, 2: 1, 3: 1, 4: 2, 5: 3, 6: 4, 7: -1 });
  const kw = c.pick<string>({ 0: '', 2: '{name, title, border}', 3: '{name, border}', 4: '{name}', 5: '{ }', 6: '{size}' });
  const bad = c.step === 6;
  const rulesView = c.during(7, 8);
  const mroShow = c.at(2) && !c.at(9);
  const boxTone = (i: number): Tone => (bad && i === 4 ? 'danger' : i === at ? 'accent' : i < at && at >= 0 ? 'success' : 'ink');
  return (
    <>
      <SceneTitle sub="CPython 3.12 · Hettinger’s “super() considered super!” pattern">Cooperative __init__ with **kwargs</SceneTitle>
      {!c.at(7) && (
        <CodeBlock
          x={30}
          y={135}
          w={650}
          size="xs"
          lineH={33}
          code={c.step === 6 ? CODE.replace('border=2)', 'border=2, size=3)') : CODE}
          highlight={c.pick({ 0: [13], 1: [2, 4, 6, 8, 10, 12], 2: [15], 3: [6, 7, 8], 4: [10, 11, 12], 5: [2, 3, 4], 6: [15] })}
          highlightTone={bad ? 'danger' : 'accent'}
          focus={c.during(1, 6)}
        />
      )}
      {rulesView &&
        RULES.map((r, i) => (
          <Box key={r.label} x={330} y={210 + i * 130} w={600} h={100} label={r.label} sub={r.sub} labelSize="sm" tone={c.step === 8 && i === 1 ? 'danger' : 'ink'} fill={c.step === 8 && i === 1 ? 'soft' : 'surface'} delay={i * 0.15} />
        ))}

      <Label x={840} y={135} size="sm" tone="faint" show={c.at(2) && !rulesView && !c.at(9)}>
        Badge.__mro__
      </Label>
      {MRO.map((m, i) => (
        <Box key={m} x={840} y={MY + i * GAP} w={200} h={62} label={m} mono labelSize="sm" tone={rulesView ? 'muted' : boxTone(i)} fill={!rulesView && (i === at || (bad && i === 4)) ? 'soft' : 'surface'} glow={c.step === 4 && i === 2} show={mroShow} />
      ))}
      {MRO.slice(0, -1).map((m, i) => (
        <Arrow key={`a-${m}`} from={[840, MY + i * GAP + 31]} to={[840, MY + (i + 1) * GAP - 31]} trim={[2, 4]} tone={!rulesView && i < at && i >= 1 ? 'accent' : 'faint'} show={mroShow} />
      ))}
      <Label x={840} y={MY + 4 * GAP + 80} size="sm" mono tone={bad ? 'danger' : 'accent'} show={c.during(2, 6)}>
        {`kwargs =\n${kw}`}
      </Label>
      <Label x={500} y={700} size="sm" tone="muted" show={c.during(2, 2)}>
        Badge has no __init__ → the MRO finds Titled.__init__
      </Label>
      <Label x={500} y={700} size="sm" tone="accent" show={c.during(4, 4)}>
        Titled’s super() went sideways to its sibling
      </Label>
      <Label x={500} y={700} size="xs" mono tone="danger" wrap={900} show={bad}>
        TypeError: object.__init__() takes exactly one argument (the instance to initialize)
      </Label>
      <Label x={330} y={640} size="sm" tone="muted" wrap={600} show={c.during(8, 8)}>
        Can’t edit it? Wrap it in an adapter class that cooperates and calls it explicitly.
      </Label>
      <Box x={500} y={430} w={900} h={400} tone="accent" fill="surface" show={c.at(9)} glow>
        <Label y={-160} size="sm" tone="faint">
          interview answer
        </Label>
        <Label y={10} size="md" wrap={820}>
          “C3 merges the bases’ MROs so children come before parents and base order is kept — or class creation fails with TypeError. super() means ‘next class in type(self).__mro__’, so cooperative methods take their own kwargs and forward the rest.”
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Cooperative __init__ with **kwargs',
  steps: [
    { caption: 'The hard case is `__init__`. In a diamond, a class cannot know whose `__init__` its `super()` will reach next — so it cannot know which **positional** arguments that method expects.' },
    { caption: 'The cooperative pattern: each `__init__` takes the **keyword-only** arguments it owns, accepts `**kwargs` for everything else, and forwards the rest with `super().__init__(**kwargs)`.' },
    {
      caption: 'Call `Badge(name="vip", title="VIP", border=2)`. `Badge` defines no `__init__`, so lookup walks `Badge.__mro__` and finds `Titled.__init__` first.',
      notes: 'MRO verified: Badge, Titled, Bordered, Shape, object.',
    },
    { caption: '`Titled` peels off `title` and forwards `{name, border}`.' },
    { caption: '`Titled`’s `super()` goes to **Bordered** — its sibling, not its parent `Shape`. `Bordered` peels off `border` and forwards `{name}`.' },
    { caption: '`Shape` takes `name` and forwards an **empty** dict to `object.__init__()`, which accepts no extra arguments. Every class initialized exactly once.' },
    {
      caption: 'Pass a stray `size=3` and it rides along untouched until `object.__init__` rejects it: `TypeError`. That is a feature — a typo’d keyword fails loudly instead of being silently ignored.',
      duration: 9000,
      checkpoint: {
        prompt: 'We call `Badge(name="vip", title="VIP", border=2, size=3)`. No class takes `size`. What happens?',
        options: ['size is silently ignored', 'TypeError from object.__init__()', 'Shape stores it as self.size'],
        answer: 1,
        explanation: 'Each __init__ forwards what it does not own; size reaches object.__init__, which raises “takes exactly one argument (the instance to initialize)”.',
      },
      notes: 'Exact message verified on CPython 3.13 (same in 3.12). object.__init__ raises on extra arguments when the class overrides __init__ (Badge does, via Titled) or does not override __new__ — see object_init in Objects/typeobject.c.',
    },
    {
      caption: 'Three rules make it work: **take what you own and forward the rest**; **every** class in the chain calls `super()`; and a **root** ends the chain — here `object` itself, which rejects leftovers.',
      notes: 'From Raymond Hettinger, “Python’s super() considered super!” (2011). A dedicated root class is needed for methods object does not define (e.g. a draw() chain); for __init__, object is the root.',
    },
    {
      caption: 'The usual breakage: a third-party class whose `__init__` takes positional arguments or never calls `super()`. Everything after it in the MRO silently never runs. Wrap it in an **adapter** class that cooperates.',
      notes: 'Verified: with class L(Root) not calling super().__init__, class LR(L, R) runs L only — R and Root are skipped.',
    },
    {
      caption: 'The interview answer: C3 gives one consistent order — children first, base order kept, or a `TypeError`. `super()` means **next in `type(self).__mro__`**, so cooperative methods take their own keywords and forward the rest.',
      duration: 11000,
    },
  ],
  Scene,
});
