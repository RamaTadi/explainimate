'use client';
import { Arrow, Box, CodeBlock, Dim, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const RUNGS = [
  { y: 270, label: '① data descriptor found?', sub: 'yes → call found.__get__(obj, type(obj))' },
  { y: 375, label: '② name in obj.__dict__?', sub: 'yes → return obj.__dict__[name]' },
  { y: 480, label: '③ anything else found?', sub: 'descriptor → __get__ · plain value → as-is' },
  { y: 585, label: '④ nothing anywhere', sub: 'AttributeError → __getattr__ (if defined)' },
] as const;

const EXAMPLES: Record<number, string> = {
  2: `t.c
# MRO search finds a property
# property has __set__ → DATA
# → property.__get__(t, Temp)
# → 21   (t.__dict__ never read)`,
  3: `t.f
# MRO search finds a function
# no __set__ → not data, go on
# 'f' in t.__dict__ → yes
# → <lambda>  (instance wins)`,
  4: `k.shared
# MRO finds 'plain…' in Base
# not data; not in k.__dict__
# plain value → returned as-is
# (a function → bound method)`,
  5: `g.zzz
# MRO: nothing; g.__dict__: no
# object.__getattribute__
#   raises AttributeError
# → G.__getattr__(g, 'zzz')`,
  6: `class A:
    x = DataDesc()
class B(A):
    x = 'plain'
b = B()
b.__dict__['x'] = 'inst'
b.x   # ?`,
};
EXAMPLES[7] = EXAMPLES[6]!;

function Scene() {
  const c = useLessonClock();
  const active = c.pick<number>({ 0: -1, 1: -1, 2: 0, 3: 1, 4: 2, 5: 3, 6: -1, 7: 1, 8: -1, 9: 9 });
  const all = c.at(9);
  const ex = EXAMPLES[c.step];
  const mro = c.pick<[string, string, string]>({ 0: ['type(obj)', 'base', 'object'], 6: ['B', 'A', 'object'] });
  const subtle = c.during(6, 7);
  return (
    <>
      <SceneTitle sub="object.__getattribute__(obj, name) · CPython 3.12">The full lookup order</SceneTitle>

      {/* Step 0 of the algorithm: the MRO search */}
      <Box x={275} y={175} w={480} h={64} label="search type(obj).__mro__ → found" mono labelSize="xs" tone={c.during(1, 1) || subtle ? 'accent' : 'ink'} glow={c.during(1, 1)} show={c.at(1)} />

      {RUNGS.map((r, i) => (
        <Dim key={i} when={c.at(2) && !all && active !== i && active !== -1}>
          <Box
            x={275}
            y={r.y}
            w={480}
            h={84}
            label={r.label}
            sub={r.sub}
            labelSize="sm"
            tone={active === i || all ? 'accent' : 'ink'}
            fill={active === i ? 'soft' : 'surface'}
            glow={active === i && c.step === 7}
            show={c.at(0)}
            delay={i * 0.08}
          />
          {i < 3 && <Arrow from={[275, r.y + 42]} to={[275, r.y + 63]} trim={[0, 2]} show={c.at(0)} tone="faint" />}
        </Dim>
      ))}

      {/* MRO chain */}
      <Place3 show={c.at(1) && !c.at(8)} names={mro} subtle={subtle} />

      {ex && <CodeBlock x={545} y={250} w={415} size="xs" lineH={30} code={ex} lineNumbers={false} highlight={c.step === 7 ? [3, 4] : []} />}
      {c.step === 7 && (
        <Label x={752} y={520} size="md" mono tone="accent">
          {"→ 'inst'"}
        </Label>
      )}
      {c.step === 0 && (
        <Label x={752} y={420} size="sm" tone="muted" wrap={400}>
          Every obj.name runs this one function (for ordinary classes). It checks four places, in a fixed order.
        </Label>
      )}
      {c.step === 8 && (
        <>
          <Box x={752} y={300} w={400} h={110} label="__getattribute__" sub="the WHOLE algorithm — runs every time" mono labelSize="sm" tone="danger" />
          <Box x={752} y={470} w={400} h={110} label="__getattr__" sub="only after ① – ③ fail (AttributeError)" mono labelSize="sm" tone="success" />
        </>
      )}
      <Label x={500} y={680} size="sm" tone="accent" show={all} wrap={900}>
        {'data descriptor  >  instance __dict__  >  non-data descriptor / class attr  >  __getattr__'}
      </Label>
    </>
  );
}

/** The MRO chain: three keyed boxes connected left → right. */
function Place3({ names, show, subtle }: { names: readonly [string, string, string]; show: boolean; subtle: boolean }) {
  const xs = [610, 752, 894] as const;
  return (
    <>
      {names.map((n, i) => (
        <Box key={i} x={xs[i]!} y={175} w={124} h={56} label={n} mono labelSize="xs" show={show} tone={subtle && i === 0 ? 'accent' : 'ink'} fill={subtle && i === 1 ? 'none' : 'surface'} dashed={subtle && i === 1} />
      ))}
      {[0, 1].map((i) => (
        <Arrow key={i} from={[xs[i]! + 62, 175]} to={[xs[i + 1]! - 62, 175]} trim={[2, 2]} show={show} tone="faint" />
      ))}
      <Label x={752} y={225} size="xs" tone="faint" show={show}>
        {subtle ? 'stops at B — A is never consulted' : 'first class that has the name wins'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The full lookup order',
  steps: [
    {
      caption: 'For an ordinary class, `obj.name` calls `object.__getattribute__(obj, name)`. It checks four places in a fixed order — let’s build that ladder rung by rung.',
      notes: 'Source: CPython Objects/object.c, _PyObject_GenericGetAttrWithDict; and the Python Descriptor HowTo Guide (“Invocation from an instance”). Instance lookups go through object.__getattribute__; class lookups (Owner.attr) use type.__getattribute__, which also consults the metaclass.',
    },
    {
      caption: 'Before any rung, Python searches **type(obj).__mro__** — the class, then its bases, then `object` — for the name. The **first** class that has it wins. Nothing is called yet; it just remembers what it found.',
      duration: 9000,
    },
    { caption: 'Rung ①: if the found object is a **data descriptor**, call its `__get__` and stop. That is why `t.c` returned 21 — the instance dict was never even read.' },
    { caption: 'Rung ②: otherwise look in **obj.__dict__**. If the name is there, return it. That is why the lambda in `t.__dict__` shadowed the method `f`.' },
    {
      caption: 'Rung ③: otherwise use what the MRO search found. A **non-data descriptor** gets its `__get__` called — that is how functions become bound methods. A plain value like `\'plain class attr\'` is returned as-is.',
      duration: 9000,
    },
    {
      caption: 'Rung ④: found nothing anywhere? `object.__getattribute__` raises **AttributeError** — and only then, if the class defines `__getattr__`, Python calls it as a fallback.',
      notes: 'Precisely: the type slot wrapper (slot_tp_getattr_hook) calls __getattribute__ and, if it raises AttributeError, calls __getattr__. So __getattr__ also runs when a property’s getter itself raises AttributeError — a real gotcha.',
    },
    {
      caption: 'Now the subtle case. `A` holds a data descriptor `x`; subclass `B` redefines `x` as a plain string; and the instance dict also has `x`.',
      checkpoint: {
        prompt: '`A.x` is a data descriptor, `B(A)` sets `x = \'plain\'`, and `b.__dict__[\'x\'] = \'inst\'`. What is `b.x`?',
        options: ['\'from DataDesc\' — data descriptors always win', '\'inst\'', '\'plain\''],
        answer: 1,
        explanation: 'The MRO search stops at B and finds the string \'plain\' — not a descriptor. So rung ① does not fire, and rung ② returns the instance value \'inst\'. The descriptor in A is never seen.',
      },
    },
    {
      caption: '**\'inst\'.** The MRO search stops at the *first* match, `B.x`, a plain string. Rung ① needs a data descriptor and doesn’t fire, so rung ② wins. The descriptor in `A` is shadowed before it is ever examined.',
      duration: 10000,
      notes: 'Verified on CPython 3.12.3: prints inst. “Data descriptors beat the instance dict” is only true for the descriptor the MRO search actually finds.',
    },
    {
      caption: 'Two hooks, very different power. `__getattribute__` **is** the algorithm — override it and every access goes through your code. `__getattr__` only runs after everything above fails, so it is the safe one for proxies and defaults.',
      duration: 9000,
    },
    {
      caption: 'The ladder, in one line: **data descriptor > instance dict > non-data descriptor or class attribute > __getattr__**. Memorize this order; most attribute puzzles fall out of it.',
      duration: 8000,
    },
  ],
  Scene,
});
