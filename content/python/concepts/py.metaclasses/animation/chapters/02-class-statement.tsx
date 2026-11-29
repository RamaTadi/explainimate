'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const SRC = `# assume: type(Base) is Meta
@deco
class Order(Base, tag='x'):
    qty = Field()`;

const TRACE = `1 Meta.__prepare__('Order', (Base,), {'tag': 'x'})
2 body runs
3 Meta.__new__  ns keys: __module__, __qualname__, qty
    Field.__set_name__(Order, 'qty')
    Base.__init_subclass__(Order, tag='x')
    ...type.__new__ returned
4 Meta.__init__(Order)
5 deco(Order)
6 name Order bound  ·  type(Order) is Meta`;

const STAGES: { n: string; label: string; detail: string }[] = [
  { n: '①', label: 'evaluate bases + keywords', detail: "(Base,)   {'tag': 'x'}" },
  { n: '②', label: 'pick the metaclass', detail: 'Meta  (from type(Base))' },
  { n: '③', label: 'ns = Meta.__prepare__(…)', detail: 'a fresh mapping — {} by default' },
  { n: '④', label: 'run the body in ns', detail: 'the class does not exist yet' },
  { n: '⑤', label: "Meta('Order', bases, ns, tag='x')", detail: 'the class object is born here' },
  { n: '⑥', label: 'apply decorators, bind name', detail: 'deco(Order) → Order' },
];
// which stage is "current" at each step (-1 = none)
const ACTIVE: Record<number, number> = { 0: -1, 1: 0, 2: 1, 3: 2, 4: 3, 5: 3, 6: 4, 7: 5 };

function Scene() {
  const c = useLessonClock();
  const active = c.pick(ACTIVE);
  const trace = c.at(8);
  const srcHl = c.pick<number[]>({ 0: [], 1: [3], 3: [], 4: [4], 6: [3], 7: [2], 8: [] });
  const nsRows = c.at(4)
    ? ["'__module__': '__main__'", "'__qualname__': 'Order'", "'qty': <Field object>"]
    : [];
  return (
    <>
      <SceneTitle sub="builtins.__build_class__ · CPython 3.12">The class statement, step by step</SceneTitle>

      {!trace && (
        <>
          <CodeBlock x={40} y={150} w={400} size="xs" lineH={34} code={SRC} highlight={srcHl} focus={srcHl.length > 0} title="order.py" />

          <Box x={240} y={520} w={400} h={190} tag="ns  (the class namespace)" show={c.at(3)} tone={c.during(4, 4) ? 'accent' : 'ink'} glow={c.during(4, 4)}>
            {nsRows.length === 0 && (
              <Label x={0} y={0} size="sm" mono tone="faint">
                {'{ }   empty'}
              </Label>
            )}
            {nsRows.map((r, i) => (
              <Label key={r} x={-180} y={-50 + i * 44} size="xs" mono anchor="start" delay={i * 0.25} tone={i === 2 ? 'accent' : 'ink'}>
                {r}
              </Label>
            ))}
          </Box>
          <Label x={240} y={665} size="xs" mono tone="danger" show={c.during(5, 5)}>
            {"class Order:  me = Order   → NameError"}
          </Label>

          {STAGES.map((s, i) => {
            const y = 180 + i * 88;
            const isActive = active === i;
            const done = active > i;
            const tone: Tone = isActive ? 'accent' : done ? 'success' : 'faint';
            return (
              <Box key={s.n} x={715} y={y} w={470} h={70} tone={tone} fill={isActive ? 'soft' : 'surface'} glow={isActive && (i === 3 || i === 4)}>
                <Label x={-215} y={-13} size="sm" anchor="start" tone={isActive ? 'accent' : done ? 'ink' : 'muted'}>
                  {`${s.n}  ${s.label}`}
                </Label>
                <Label x={-180} y={18} size="xs" mono anchor="start" tone="muted" show={done || isActive}>
                  {s.detail}
                </Label>
              </Box>
            );
          })}
          <Label x={715} y={710} size="xs" tone="faint" show={c.at(1) && !trace}>
            green = done · accent = happening now
          </Label>
        </>
      )}

      {trace && (
        <>
          <CodeBlock x={40} y={150} w={920} size="xs" lineH={36} code={TRACE} highlight={[3, 4, 5, 6]} focus title="real output — every hook instrumented with print (CPython 3.12.3)" lineNumbers={false} />
          <Label x={500} y={610} size="sm" tone="muted" wrap={860}>
            The class object exists only from inside step 3 on. __set_name__ and __init_subclass__ fire inside type.__new__ — before Meta.__init__ and long before the decorator.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'The class statement, step by step',
  steps: [
    {
      caption: 'Here is an ordinary-looking class statement. Assume its base `Base` was created by a metaclass called `Meta`. Running these three lines triggers **six** distinct stages.',
      notes: 'The class statement compiles to a call of builtins.__build_class__(func, name, *bases, **kwds), where func is the compiled class body. The stages below follow the Python Reference, §3.3.3 "Customizing class creation".',
    },
    {
      caption: '① Python evaluates the base expressions left to right and collects the keywords. Every keyword except `metaclass=` will be forwarded to the hooks — here, `tag=\'x\'`.',
      notes: 'Before this, any base that is not a class but defines __mro_entries__ (PEP 560, e.g. typing.List[int]) is replaced by what that method returns; the original tuple is kept as __orig_bases__.',
    },
    { caption: '② It **picks the metaclass**. There is no `metaclass=` keyword, so the candidate comes from the bases: `type(Base)` is `Meta`. The full rule gets its own chapter.' },
    { caption: '③ It asks the metaclass for a namespace: `Meta.__prepare__(\'Order\', (Base,), tag=\'x\')`. By default this is a plain, empty `dict`.' },
    {
      caption: '④ The class **body runs**, with `ns` as its local namespace. Python first stores `__module__` and `__qualname__`; then `qty = Field()` is just a store into `ns`.',
      duration: 8500,
      checkpoint: {
        prompt: 'The body is about to run. Could a line inside the class body refer to the name `Order`?',
        options: ['Yes — the class object already exists by now', 'No — the class object is not created until after the body finishes', 'Only inside a method defined in the body'],
        answer: 1,
        explanation: 'The body runs first, filling ns; the class is created from ns afterwards. Methods can mention Order because they run later, when it exists.',
      },
      notes: 'CPython 3.13 also stores __firstlineno__ and __static_attributes__ in the namespace; 3.12 stores only __module__ and __qualname__ (plus __classcell__ when a method uses super() or __class__, and __annotations__ when there are annotations).',
    },
    { caption: 'So a reference to `Order` inside the body is a **NameError**: at this point there is only a dictionary of names, not a class. (Method bodies may mention `Order` — they run later.)' },
    {
      caption: '⑤ Now the metaclass is **called**: `Meta(\'Order\', (Base,), ns, tag=\'x\')`. This is where the class object is created from the namespace — and where several hooks fire, as the next chapters show.',
      duration: 9000,
    },
    { caption: '⑥ Decorators are applied to the finished class (bottom-up, like on functions); whatever they return is finally bound to the name `Order`.' },
    {
      caption: 'Instrument every hook with `print` and this is the real order. Note the three lines **inside** `Meta.__new__`: `__set_name__` and `__init_subclass__` run in the middle of `type.__new__`.',
      duration: 10000,
      notes: 'Verified on CPython 3.12.3 with print statements in __prepare__, the body, Meta.__new__ (before and after super().__new__), Field.__set_name__, Base.__init_subclass__, Meta.__init__ and the decorator. Output shown slightly condensed.',
    },
  ],
  Scene,
});
