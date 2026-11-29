'use client';
import { Box, Callout, CodeBlock, Label, SceneTitle, Split, defineChapter, useLessonClock } from '@/lesson';

const HIDDEN = `class H:
    @property
    def p(self):
        return self.missing_attr   # bug!
    def __getattr__(self, name):
        return 'fallback ' + name

print(H().p)   # ?`;

const SLOTS = `class Pt:
    __slots__ = ('x', 'y')

type(Pt.__dict__['x'])   # member_descriptor
hasattr(Pt.x, '__set__')  # True → data
vars(Pt())                # TypeError: no __dict__`;

function Scene() {
  const c = useLessonClock();
  const phase = c.pick<'hidden' | 'slots' | 'recap' | 'answer'>({ 0: 'hidden', 3: 'slots', 4: 'recap', 6: 'answer' });
  return (
    <>
      <SceneTitle sub="CPython 3.12">Gotchas, and the interview answer</SceneTitle>

      {phase === 'hidden' && (
        <>
          <CodeBlock x={40} y={140} w={620} size="xs" lineH={32} code={HIDDEN} highlight={c.pick<number[]>({ 0: [2, 3, 4], 1: [8], 2: [4, 5, 6] })} highlightTone={c.at(2) ? 'danger' : 'accent'} focus title="hidden.py" />
          <Label x={500} y={500} size="md" mono tone="danger" show={c.at(2)}>
            {"'fallback missing_attr'"}
          </Label>
          <Callout
            at={[500, 625]}
            text="The getter raised AttributeError (for missing_attr). To Python that means “p was not found”, so __getattr__ ran — with name = 'missing_attr', from inside the getter. The real bug vanished."
            show={c.at(2)}
            tone="danger"
            width={900}
          />
        </>
      )}

      {phase === 'slots' && (
        <>
          <CodeBlock x={40} y={140} w={760} size="xs" lineH={32} code={SLOTS} highlight={[4, 5, 6]} focus title="slots.py" />
          <Label x={500} y={470} size="sm" tone="muted" wrap={880}>
            __slots__ replaces the per-instance dict with fixed storage, and puts one data descriptor per slot on the class to read and write it.
          </Label>
        </>
      )}

      {phase === 'recap' && (
        <Split
          y={140}
          h={540}
          leftTitle="READ  obj.name"
          rightTitle="WRITE  obj.name = v"
          leftTone="accent"
          rightTone="info"
          left={
            <>
              {['① data descriptor (on type)', '② obj.__dict__', '③ non-data desc / class attr', '④ __getattr__ fallback'].map((t, i) => (
                <Box key={t} x={224} y={110 + i * 105} w={390} h={76} label={t} labelSize="sm" tone={i === 0 ? 'accent' : 'ink'} fill={i === 0 ? 'soft' : 'surface'} delay={i * 0.1} />
              ))}
            </>
          }
          right={
            <>
              {['① data descriptor → __set__', '② obj.__dict__[name] = v'].map((t, i) => (
                <Box key={t} x={224} y={110 + i * 105} w={390} h={76} label={t} labelSize="sm" tone={i === 0 ? 'info' : 'ink'} fill={i === 0 ? 'soft' : 'surface'} show={c.at(5)} delay={i * 0.1} />
              ))}
              <Label x={224} y={380} size="sm" tone="muted" wrap={380} show={c.at(5)}>
                No non-data rung, no fallback hook. __setattr__ replaces the whole thing.
              </Label>
            </>
          }
        />
      )}

      {phase === 'answer' && (
        <>
          <Box x={500} y={330} w={880} h={300} tone="accent" fill="soft" glow />
          <Label x={500} y={330} size="sm" wrap={800} lineHeight={1.4}>
            “A descriptor is a class attribute whose type defines __get__, __set__ or __delete__. Lookup checks data descriptors on type(obj) first, then the instance __dict__, then non-data descriptors and plain class attributes, and finally __getattr__. Methods, property, classmethod and staticmethod are all descriptors.”
          </Label>
          <Label x={500} y={560} size="sm" tone="muted" wrap={860}>
            Follow-up ready: functions bind self via __get__; __set_name__ (3.6+) tells a field its name at class creation.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Gotchas, and the interview answer',
  steps: [
    { caption: 'Gotcha one. A property whose getter has a bug — it reads an attribute that doesn’t exist — on a class that also defines `__getattr__`.' },
    {
      caption: 'What does `H().p` print?',
      checkpoint: {
        prompt: 'The getter of `p` reads `self.missing_attr`, which does not exist, and the class defines `__getattr__`. What does `print(H().p)` show?',
        options: ['AttributeError: … has no attribute \'missing_attr\'', 'fallback missing_attr', 'fallback p'],
        answer: 1,
        explanation: 'Inside the getter, self.missing_attr fails the normal lookup and falls back to __getattr__(\'missing_attr\'), which returns \'fallback missing_attr\'. The error never surfaces.',
      },
    },
    {
      caption: 'It prints **fallback missing_attr**. The failing lookup *inside* the getter went to `__getattr__`. And if `__getattr__` itself raised, Python would retry with `name=\'p\'`: any AttributeError escaping a property counts as “p not found”. Debugging nightmare.',
      duration: 11000,
      notes: 'Verified on CPython 3.12.3: prints “fallback missing_attr”. With a getter that raises AttributeError directly, __getattr__ is called with name="p" (verified: prints “fallback p”). Rule: never let a property leak AttributeError when the class has __getattr__.',
    },
    {
      caption: 'Gotcha two: `__slots__` is descriptors too. Each slot becomes a **member_descriptor** — a data descriptor on the class — and instances get no `__dict__` at all.',
      notes: 'Verified: type(Pt.__dict__["x"]) is member_descriptor and it has __set__. vars() on a slotted instance raises TypeError (no __dict__ attribute). Unless a base class lacks __slots__, in which case instances still get a __dict__.',
    },
    {
      caption: 'Recap — reads: **data descriptor**, then **instance dict**, then **non-data descriptor or class attribute**, then **`__getattr__`**. All decided by the first match in `type(obj).__mro__`.',
      notes: 'Class attribute access (Owner.attr) uses type.__getattribute__: the same ladder, but metaclass data descriptors come first and descriptors found in the class’s own MRO are called with obj=None.',
    },
    { caption: 'Writes: a data descriptor’s `__set__`, otherwise the instance dict. That asymmetry is exactly why a property can’t be shadowed but a method can.' },
    {
      caption: 'Your interview answer. Say the definition, the four-rung order, and name the everyday descriptors — then offer the follow-ups: how `self` is bound, and what `__set_name__` is for.',
      duration: 14000,
    },
  ],
  Scene,
});
