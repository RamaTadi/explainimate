'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const LINES: [string, string, number][] = [
  ['class MA(type): pass', 'class MA(type): pass', 0],
  ['class MA2(MA): pass', 'class MA2(MA): pass', 0],
  ['class A(metaclass=MA): pass', 'class A(metaclass=MA): pass', 0],
  ['class D(metaclass=MA2): pass', 'class D(metaclass=MA2): pass', 0],
  ['', '', 0],
  ['class G(A): pass                 # ?', 'class G(A): pass                 # MA', 1],
  ['class E(A, D): pass              # ?', 'class E(A, D): pass              # MA2', 3],
  ['class F(D, metaclass=type): pass # ?', 'class F(D, metaclass=type): pass # MA2', 4],
];

const FUNC = `def fmeta(name, bases, ns):
    ns['tagged'] = True
    return type(name, bases, ns)

class H(metaclass=fmeta): pass
class I(H): pass

type(H), H.tagged   # (type, True)
type(I)             # type — fmeta not called`;

type Cand = { name: string; tone: Tone };

function Scene() {
  const c = useLessonClock();
  const phase = c.pick<'rules' | 'func'>({ 0: 'rules', 7: 'func' });
  const hl = c.pick<number[]>({ 0: [1, 2, 3, 4], 1: [6], 2: [], 3: [7], 4: [8], 6: [] });
  const code = LINES.map(([p, a, at]) => (c.at(at) ? a : p)).join('\n');

  const cands = c.pick<{ list: Cand[]; result: string; tone: Tone } | null>({
    0: null,
    1: { list: [{ name: 'MA  (type(A))', tone: 'accent' }], result: 'winner: MA', tone: 'accent' },
    2: { list: [{ name: 'explicit metaclass=  (if any)', tone: 'ink' }, { name: 'type(b) for every base b', tone: 'ink' }], result: 'winner: the one that subclasses all others', tone: 'ink' },
    3: { list: [{ name: 'MA  (type(A))', tone: 'muted' }, { name: 'MA2  (type(D))', tone: 'accent' }], result: 'winner: MA2', tone: 'accent' },
    4: { list: [{ name: 'type  (explicit)', tone: 'muted' }, { name: 'MA2  (type(D))', tone: 'accent' }], result: 'winner: MA2', tone: 'accent' },
    6: { list: [{ name: 'MX  (explicit)', tone: 'danger' }, { name: 'MA  (type(A))', tone: 'danger' }], result: 'no winner → TypeError', tone: 'danger' },
  });
  const hiMA = c.during(1, 1) || c.at(6);
  const hiMA2 = c.during(3, 5);

  return (
    <>
      <SceneTitle sub="the most derived metaclass wins · CPython 3.12">Which metaclass?</SceneTitle>

      {phase === 'rules' && (
        <>
          <CodeBlock x={40} y={150} w={540} size="xs" lineH={34} code={code} highlight={hl} focus={hl.length > 0} title="resolve.py" />

          {/* the metaclass hierarchy */}
          <Box x={720} y={200} w={150} h={60} label="type" mono labelSize="sm" tone={c.during(4, 4) ? 'muted' : 'ink'} />
          <Box x={720} y={320} w={150} h={60} label="MA" mono labelSize="sm" tone={hiMA ? (c.at(6) ? 'danger' : 'accent') : 'ink'} glow={c.during(1, 1)} />
          <Box x={720} y={440} w={150} h={60} label="MA2" mono labelSize="sm" tone={hiMA2 ? 'accent' : 'ink'} glow={c.during(4, 4)} fill={c.during(4, 4) ? 'soft' : 'surface'} />
          <Arrow from={[720, 290]} to={[720, 230]} trim={[0, 2]} label="subclass of" labelSize="xs" labelOffset={-62} />
          <Arrow from={[720, 410]} to={[720, 350]} trim={[0, 2]} label="subclass of" labelSize="xs" labelOffset={-62} />
          <Box x={890} y={320} w={130} h={60} label="MX" mono labelSize="sm" tone="danger" dashed show={c.at(6)} sub="unrelated" />
          <Arrow from={[880, 290]} to={[790, 220]} trim={[0, 4]} show={c.at(6)} tone="faint" />

          {cands && (
            <Box x={770} y={605} w={380} h={150} tag="candidates" tone={cands.tone === 'danger' ? 'danger' : 'ink'}>
              {cands.list.map((k, i) => (
                <Label key={k.name} x={-170} y={-42 + i * 36} size="xs" mono anchor="start" tone={k.tone}>
                  {`• ${k.name}`}
                </Label>
              ))}
              <Label x={-170} y={44} size="sm" anchor="start" tone={cands.tone} weight={600}>
                {cands.result}
              </Label>
            </Box>
          )}
          <Label x={310} y={540} size="xs" mono tone="danger" show={c.at(6)} wrap={520}>
            {'class B(A, metaclass=MX): pass  → TypeError: metaclass conflict'}
          </Label>
        </>
      )}

      {phase === 'func' && (
        <>
          <CodeBlock x={40} y={150} w={620} size="xs" lineH={34} code={FUNC} highlight={[5, 6, 9]} focus title="function_metaclass.py" />
          <Box x={830} y={260} w={240} h={90} label="explicit, not a class" sub="called as-is, no winner check" labelSize="sm" tone="warning" fill="soft" />
          <Box x={830} y={430} w={240} h={90} label="not inherited" sub="type(H) is type, so I uses type" labelSize="sm" tone="danger" fill="soft" />
          <Arrow from={[830, 305]} to={[830, 385]} trim={[0, 2]} />
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Which metaclass?',
  steps: [
    { caption: 'Two metaclasses, `MA` and its subclass `MA2`, and two classes built with them. Now three new classes, each with a different mix of bases and `metaclass=`. Which metaclass builds each one?' },
    {
      caption: '`class G(A)` gives no `metaclass=`, but `type(A)` is `MA`, so **`MA`** builds `G`. Metaclasses are inherited through the bases — this is how most code meets one: subclass `Enum`, `ABC` or a Django `Model` and you inherit theirs.',
      duration: 10000,
    },
    {
      caption: 'The general rule: the candidates are the explicit `metaclass=` (if given) plus `type(b)` for **every** base. The winner is the candidate that is a subclass of all the others. With no bases and no keyword, it is plain `type`.',
      duration: 10000,
      notes: 'Python Reference §3.3.3.2 "Determining the appropriate metaclass". Implemented by _PyType_CalculateMetaclass in Objects/typeobject.c, called from builtins.__build_class__ and again from type.__new__ (which then defers to the winner if it is not the metaclass being called).',
    },
    { caption: '`class E(A, D)`: candidates `MA` and `MA2`. `MA2` is a subclass of `MA`, so **`MA2`** wins — regardless of the order the bases are written in.' },
    {
      caption: '`class F(D, metaclass=type)` names `type` explicitly — yet **`MA2`** still builds it. An explicit metaclass is only one more candidate; it can never downgrade below a base\'s metaclass.',
      duration: 9500,
      checkpoint: {
        prompt: '`D` was made by `MA2`. What is `type(F)` for `class F(D, metaclass=type): pass`?',
        options: ['type — an explicit keyword always wins', 'MA2 — the most derived candidate wins', 'TypeError — the explicit metaclass contradicts the base'],
        answer: 1,
        explanation: 'type and MA2 are both candidates; MA2 is a subclass of type, so it is the most derived and is used. No error, because one candidate does subclass all the others.',
      },
      notes: 'Verified on CPython 3.12.3: type(F).__name__ == "MA2".',
    },
    {
      caption: 'Why this rule? A class must be a valid instance of the metaclass of each of its bases — `isinstance(F, MA2)` has to stay true, because `D`\'s machinery may rely on it. Only the most derived metaclass satisfies everyone.',
      duration: 9500,
    },
    {
      caption: 'If **no** candidate subclasses all the others — say `MX` is unrelated to `MA` — there is no valid choice and the class statement raises `TypeError: metaclass conflict`. Chapter 7 is about exactly this.',
      notes: 'Verified on CPython 3.12.3: class B(A, metaclass=MX) raises "TypeError: metaclass conflict: the metaclass of a derived class must be a (non-strict) subclass of the metaclasses of all its bases".',
    },
    {
      caption: 'One escape hatch: if `metaclass=` is not a class at all (any callable, e.g. a function), it is simply **called** with `(name, bases, ns)` — no winner check. But the result\'s type is `type`, so subclasses like `I` silently do **not** get it.',
      duration: 11000,
      notes: 'Verified on CPython 3.12.3: type(H) and type(I) are both type; I.tagged is True only because it inherits the attribute from H — fmeta is not called for I. This Python 2-era trick is rarely a good idea today.',
    },
  ],
  Scene,
});
