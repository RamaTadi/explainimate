'use client';
import { Box, Callout, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const DECO = `registry = []
def register(cls):
    registry.append(cls.__name__)
    return cls

@register
class P: pass
class Q(P): pass

registry   # ['P']  — Q is not registered`;

const PLUGIN_Q = `class Plugin:
    registry = {}
    def __init_subclass__(cls, key, **kw):
        super().__init_subclass__(**kw)
        Plugin.registry[key] = cls

class Csv(Plugin, key='csv'): pass
class Js(Plugin, key='json'): pass
Plugin.registry  # {'csv': Csv, 'json': Js}

class Bad(Plugin): pass   # ?`;

const PLUGIN_A = PLUGIN_Q.replace('class Bad(Plugin): pass   # ?', "class Bad(Plugin): pass\n# TypeError: ... missing 1 required\n#   positional argument: 'key'");

const RUNGS: { id: string; label: string; sub: string; tone: Tone }[] = [
  { id: 'deco', label: 'class decorator', sub: 'one class · not inherited', tone: 'success' },
  { id: 'setname', label: '__set_name__', sub: 'one attribute · at creation', tone: 'success' },
  { id: 'initsub', label: '__init_subclass__', sub: 'every subclass · inherited', tone: 'success' },
  { id: 'meta', label: 'metaclass', sub: 'namespace · the class itself', tone: 'warning' },
];
const FOCUS: Record<number, number> = { 0: -1, 1: 0, 2: 2, 4: 1, 5: 3, 6: -1 };

function Scene() {
  const c = useLessonClock();
  const focus = c.pick(FOCUS);
  const final = c.at(6);
  return (
    <>
      <SceneTitle sub="reach for the least powerful tool that works · Python 3.6+">Simpler tools, and the interview answer</SceneTitle>

      {!final && (
        <>
          {RUNGS.map((r, i) => {
            const on = focus === i;
            return (
              <Box key={r.id} x={220} y={200 + i * 120} w={380} h={90} label={r.label} sub={r.sub} labelSize="sm" tone={on ? r.tone : focus === -1 ? 'ink' : 'faint'} fill={on ? 'soft' : 'surface'} glow={on && i === 2} />
            );
          })}
          <Label x={220} y={690} size="xs" tone="faint" show={c.during(0, 0)}>
            ↓ go lower only when the rung above cannot do it
          </Label>

          {focus === 0 && <CodeBlock x={430} y={150} w={540} size="xs" lineH={34} code={DECO} highlight={[6, 7, 8, 10]} focus title="decorator.py" lineNumbers={false} />}
          {focus === 2 && (
            <CodeBlock x={430} y={150} w={540} size="xs" lineH={34} code={c.at(3) ? PLUGIN_A : PLUGIN_Q} highlight={c.at(3) ? [11, 12, 13] : [3, 4, 5, 7, 8]} highlightTone={c.at(3) ? 'danger' : 'accent'} focus title="plugins.py" lineNumbers={false} />
          )}
          {focus === 1 && (
            <>
              <CodeBlock x={430} y={150} w={540} size="xs" lineH={34} code={`class Positive:\n    def __set_name__(self, owner, name):\n        self.private = '_' + name\n    ...\n\nclass Order:\n    qty = Positive()    # learns 'qty'\n    price = Positive()  # learns 'price'`} highlight={[2, 3, 7, 8]} focus title="fields.py" lineNumbers={false} />
              <Label x={700} y={510} size="xs" tone="muted" wrap={520}>
                Per-attribute setup belongs on the attribute (see py.descriptors).
              </Label>
            </>
          )}
          {focus === 3 && (
            <Box x={700} y={390} w={520} h={420} tag="a metaclass is still the right tool for…" tone="warning">
              <Label x={-235} y={-150} size="sm" anchor="start" weight={600}>
                a custom namespace
              </Label>
              <Label x={-235} y={-115} size="xs" mono anchor="start" tone="muted">
                __prepare__ — Enum&apos;s _EnumDict
              </Label>
              <Label x={-235} y={-55} size="sm" anchor="start" weight={600}>
                behaviour of the class object
              </Label>
              <Label x={-235} y={-20} size="xs" mono anchor="start" tone="muted">
                __call__ · __iter__ · __getitem__
              </Label>
              <Label x={-235} y={12} size="xs" mono anchor="start" tone="muted">
                __instancecheck__ (ABCMeta)
              </Label>
              <Label x={-235} y={72} size="sm" anchor="start" weight={600}>
                edits before the class exists
              </Label>
              <Label x={-235} y={107} size="xs" mono anchor="start" tone="muted">
                inject __slots__, rewrite bases
              </Label>
              <Label x={0} y={170} size="xs" tone="faint">
                everything else: the rungs above
              </Label>
            </Box>
          )}
        </>
      )}

      {final && (
        <>
          <Label x={500} y={190} size="md" weight={650} tone="accent">
            The one-sentence answer
          </Label>
          <Callout
            at={[500, 410]}
            width={900}
            size="sm"
            text="“A metaclass is the class of a class — type by default. The class statement picks the most derived metaclass of the bases, gets a namespace from __prepare__, runs the body in it and calls metaclass(name, bases, ns); inside, type.__new__ builds the class and fires __set_name__ and __init_subclass__. Since 3.6 those hooks or a class decorator cover most uses, so I only write a metaclass when I need __prepare__ or to change how the class object itself behaves.”"
          />
          <Label x={500} y={650} size="xs" tone="faint">
            prerequisites revisited: py.descriptors (__set_name__) · py.mro-c3 (cooperative super)
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Simpler tools, and the interview answer',
  steps: [
    {
      caption: 'Most metaclasses in the wild do one of three jobs: register subclasses, validate or transform classes, or configure fields. Since Python 3.6 each has a simpler tool. Think of a **ladder**: use the highest rung that works.',
      duration: 9500,
      notes: 'PEP 487 (Python 3.6) added __init_subclass__ and __set_name__ precisely so that common metaclass uses no longer need one. Frameworks such as Django\'s ModelBase predate it.',
    },
    {
      caption: 'A **class decorator** receives the finished class and returns it (or a replacement). It runs once, for that one class — subclasses are not affected. `@dataclass` is a decorator, not a metaclass.',
      duration: 9000,
      notes: 'Verified on CPython 3.12.3: registry == ["P"]. Decorators run after Meta.__init__, so they see the complete class.',
    },
    {
      caption: '**`__init_subclass__`** is a hook on the base that runs for **every** subclass, inherited automatically, with the class keywords as arguments. A plugin registry is five lines — and no metaclass, so no conflicts.',
      duration: 10000,
      notes: 'Verified on CPython 3.12.3: Plugin.registry == {"csv": Csv, "json": Js}. It is an implicit classmethod; call super().__init_subclass__(**kw) so hooks cooperate.',
    },
    {
      caption: 'A subclass that forgets the `key` fails at definition time: `__init_subclass__` requires it, so the class statement itself raises. Validation at import, with no metaclass.',
      checkpoint: {
        prompt: 'What happens at `class Bad(Plugin): pass`?',
        options: ['Bad is registered under the key None', 'TypeError: __init_subclass__() missing 1 required positional argument: \'key\'', 'Nothing — the hook only runs for classes that pass keywords'],
        answer: 1,
        explanation: 'type.__new__ calls Plugin.__init_subclass__(Bad) with no keywords; the required key parameter is missing, so the class statement fails.',
      },
      notes: 'Verified on CPython 3.12.3: "TypeError: Plugin.__init_subclass__() missing 1 required positional argument: \'key\'".',
    },
    { caption: 'Per-attribute setup belongs on the attribute: **`__set_name__`** tells each descriptor its name and owner when the class is created — no metaclass scanning the namespace.' },
    {
      caption: 'A **metaclass** remains the right tool when you need a custom namespace (`__prepare__`), behaviour of the class object itself (`__call__`, `__iter__`, `__instancecheck__`), or edits before the class exists (`__slots__`, bases).',
      duration: 10500,
    },
    {
      caption: 'The interview answer: what a metaclass is, the class-statement pipeline with its hooks in order, and the judgement to prefer `__init_subclass__` or a decorator unless you truly need the metaclass\'s extra power.',
      duration: 16000,
    },
  ],
  Scene,
});
