'use client';
import { Box, Callout, Cells, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const PUZZLE = `x = 'g'
def outer():
    x = 'e'
    class C:
        x = 'c'
        def m(self):
            return x
    return C().m()
print(outer())`;

const RULES = [
  { t: 'Search order', d: 'Local → Enclosing functions → Global → Builtins; first hit wins.' },
  { t: 'Decided at compile time', d: 'Bound anywhere in a function → local throughout → UnboundLocalError.' },
  { t: 'Declarations', d: 'global → module name; nonlocal → enclosing cell (must exist).' },
  { t: 'Special scopes', d: 'Methods skip the class body; comprehensions are their own scope.' },
];

function Scene() {
  const c = useLessonClock();
  const rulesOn = c.pick({ 0: 1, 1: 2, 2: 3, 3: 4, 4: 0, 6: 4 });
  const puzzle = c.during(4, 5);
  return (
    <>
      <SceneTitle sub="CPython 3.12">The interview answer</SceneTitle>
      {!puzzle && (
        <>
          <Cells x={200} y={190} cell={130} gap={20} values={['L', 'E', 'G', 'B']} highlight={c.at(6) ? {} : { 0: 'accent' }} mono />
          {RULES.map((r, i) => (
            <Box key={r.t} x={500} y={290 + i * 92} w={880} h={80} show={i < rulesOn} tone={c.during(i, i) ? 'accent' : 'ink'} fill={c.during(i, i) ? 'soft' : 'surface'} delay={0.05}>
              <Label x={-420} y={-16} size="sm" anchor="start" weight={650}>
                {r.t}
              </Label>
              <Label x={-420} y={16} size="xs" anchor="start" tone="muted">
                {r.d}
              </Label>
            </Box>
          ))}
        </>
      )}
      {puzzle && (
        <>
          <CodeBlock x={60} y={150} w={460} code={PUZZLE} lineH={40} highlight={c.at(5) ? [3, 7] : [7]} highlightTone={c.at(5) ? 'success' : 'accent'} focus />
          <Box x={760} y={260} w={340} h={70} label="m() — local: no x" labelSize="sm" tone="muted" show={c.at(5)} />
          <Box x={760} y={350} w={340} h={70} label="class C body: skipped" labelSize="sm" tone="faint" dashed show={c.at(5)} />
          <Box x={760} y={440} w={340} h={70} label="outer(): x → 'e'" labelSize="sm" mono tone="success" fill="soft" glow show={c.at(5)} />
          <Label x={760} y={560} size="lg" mono tone="success" show={c.at(5)}>
            {"prints: e"}
          </Label>
        </>
      )}
      <Callout
        at={[500, 690]}
        text="“Python resolves names Local → Enclosing → Global → Builtins, but the compiler decides each name’s scope statically: assign it anywhere in a function and it is local throughout, unless declared global or nonlocal.”"
        show={c.at(6)}
        width={900}
        align="middle"
      />
    </>
  );
}

export default defineChapter({
  title: 'The interview answer',
  steps: [
    { caption: 'Rule one: **LEGB**. Local, then enclosing functions, then the module\'s globals, then builtins. The first hit wins, which is why a global `len` shadows the builtin.' },
    { caption: 'Rule two: the scope is chosen **at compile time**. Any binding anywhere in a function makes the name local for the whole function; reading it too early is `UnboundLocalError`, a subclass of `NameError`.' },
    { caption: 'Rule three: `global` and `nonlocal` override that choice. `nonlocal` needs an existing binding in an enclosing **function**. Mutating an object is not binding and needs neither.' },
    { caption: 'Rule four: two special scopes. Methods **skip** the class body, so use `self.attr`. Comprehensions keep their loop variable private, and 3.12\'s inlining does not change that.' },
    {
      caption: 'Final puzzle, using all four rules. There are three `x`s: global, in `outer`, and in the class body. Which one does `m` return?',
      checkpoint: {
        prompt: 'What does `print(outer())` print?',
        options: ["g — the global", "e — outer's local", "c — the class attribute", 'NameError'],
        answer: 1,
        explanation: 'm has no local x. The class body is skipped, so the next scope is the enclosing function outer, where x is \'e\'.',
      },
    },
    {
      caption: '`e`. `m` has no local `x`; the class body is skipped; the nearest enclosing **function** is `outer`, whose `x` is `\'e\'`, reached through a cell. The global is never consulted.',
      duration: 8000,
      notes: 'Verified on CPython 3.12.3. To get the class attribute, m would write self.x or C.x.',
    },
    {
      caption: 'The one-liner for the interview: names resolve **Local → Enclosing → Global → Builtins**, but the compiler decides each name\'s scope **statically**, so an assignment anywhere makes it local unless declared `global` or `nonlocal`.',
      duration: 10000,
    },
    { caption: 'Likely follow-ups: show it with `dis` (`LOAD_FAST` vs `LOAD_DEREF` vs `LOAD_GLOBAL`); explain why methods need `self.`; and fix the loop-lambda trap with a default argument.' },
  ],
  Scene,
});
