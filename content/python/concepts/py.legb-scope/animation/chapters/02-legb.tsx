'use client';
import { Box, Callout, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const V_LOCAL = `x = 'global'
def outer():
    x = 'enclosing'
    def inner():
        x = 'local'
        return x
    return inner()
print(outer())`;

const V_ENCL = `x = 'global'
def outer():
    x = 'enclosing'
    def inner():
        return x
    return inner()
print(outer())`;

const V_GLOB = `x = 'global'
def outer():
    def inner():
        return x
    return inner()
print(outer())`;

const V_BUILTIN = `def outer():
    def inner():
        return len('abc')
    return inner()
print(outer())`;

const V_SHADOW = `len = lambda s: 42
def outer():
    def inner():
        return len('abc')
    return inner()
print(outer())`;

const V_MISSING = `def outer():
    def inner():
        return nope
    return inner()
print(outer())`;

const V_BLOCKS = `for i in range(3):
    last = i * 10
if True:
    msg = 'hi'
print(i, last, msg)`;

type Layer = 'L' | 'E' | 'G' | 'B';

const LAYERS: { id: Layer; name: string; w: number; h: number; lx: number; ly: number; vy: number }[] = [
  { id: 'B', name: 'B · builtins module', w: 580, h: 520, lx: 60, ly: 215, vy: 684 },
  { id: 'G', name: 'G · module globals', w: 500, h: 410, lx: 100, ly: 270, vy: 628 },
  { id: 'E', name: 'E · outer() — enclosing', w: 420, h: 300, lx: 140, ly: 325, vy: 573 },
  { id: 'L', name: 'L · inner() — local', w: 340, h: 190, lx: 180, ly: 380, vy: 470 },
];

function Scene() {
  const c = useLessonClock();
  const code = c.pick({ 0: V_LOCAL, 2: V_ENCL, 3: V_GLOB, 4: V_BUILTIN, 6: V_SHADOW, 7: V_MISSING, 8: V_BLOCKS });
  const found = c.pick<Layer | null>({ 0: null, 1: 'L', 2: 'E', 3: 'G', 4: null, 5: 'B', 6: 'G', 7: null, 8: 'G' });
  const order: Layer[] = ['L', 'E', 'G', 'B'];
  const searched = (id: Layer) => (found ? order.indexOf(id) < order.indexOf(found) : c.at(7) && c.during(7, 7));
  const binding: Record<Layer, string> = {
    L: c.pick({ 0: "x → 'local'", 2: '(no x)', 4: '(no len)', 7: '(no nope)', 8: '' }),
    E: c.pick({ 0: "x → 'enclosing'", 3: '(no x)', 4: '(no len)', 7: '(no nope)', 8: '' }),
    G: c.pick({ 0: "x → 'global'", 4: '(no len)', 6: 'len → <lambda>', 7: '(no nope)', 8: 'i → 2 · last → 20 · msg' }),
    B: c.pick({ 0: 'len · print · range · …', 7: 'len · print · … (no nope)', 8: 'len · print · range · …' }),
  };
  const out = c.pick<string | null>({ 0: null, 1: "'local'", 2: "'enclosing'", 3: "'global'", 4: '?', 5: '3', 6: '42', 7: "NameError: name 'nope' is not defined", 8: '2 20 hi' });
  const tone = (id: Layer): Tone => (found === id ? 'accent' : c.during(7, 7) ? 'danger' : searched(id) ? 'faint' : id === 'B' ? 'muted' : 'ink');
  const hidden = (id: Layer) => c.at(8) && (id === 'L' || id === 'E');
  return (
    <>
      <SceneTitle sub="Local → Enclosing → Global → Builtins">LEGB: four places to look</SceneTitle>
      {LAYERS.map((l) => (
        <Box key={l.id} x={330} y={450} w={l.w} h={l.h} tone={tone(l.id)} fill={found === l.id ? 'soft' : 'surface'} glow={found === l.id && c.during(5, 5)} dashed={searched(l.id) && !c.during(7, 7)} show={!hidden(l.id)} />
      ))}
      {LAYERS.map((l) => (
        <g key={`t-${l.id}`}>
          <Label x={l.lx} y={l.ly} size="sm" anchor="start" weight={650} tone={tone(l.id)} show={!hidden(l.id)}>
            {l.name}
          </Label>
          <Label x={330} y={l.vy} size="sm" mono tone={found === l.id ? 'accent' : 'muted'} show={!hidden(l.id) && binding[l.id] !== ''}>
            {binding[l.id]}
          </Label>
        </g>
      ))}
      <CodeBlock x={650} y={150} w={330} size="xs" lineH={32} lineNumbers={false} code={code} />
      <Label x={815} y={460} size="xs" tone="faint" show={out !== null}>
        output
      </Label>
      <Label x={815} y={500} size={out && out.length > 12 ? 'xs' : 'md'} mono wrap={320} tone={c.during(7, 7) ? 'danger' : 'ink'} show={out !== null}>
        {out ?? ''}
      </Label>
      <Callout at={[815, 610]} text="The first hit wins. Nothing found in all four → NameError." show={c.during(7, 7)} tone="danger" width={330} />
      <Callout at={[815, 610]} text="for, if, while, with and try do not create scopes. Only modules, functions, classes and comprehensions do." show={c.at(8)} width={330} />
    </>
  );
}

export default defineChapter({
  title: 'LEGB: four places to look',
  steps: [
    { caption: 'A name is looked up in up to four namespaces, innermost first: **L**ocal, **E**nclosing, **G**lobal, **B**uiltins. Picture them nested, like rooms inside rooms.' },
    { caption: '**Local** is the current function call: its parameters and every name it binds. `inner` binds `x = \'local\'`, so the search stops at the first room. Output: `\'local\'`.' },
    {
      caption: 'Delete that line. `inner` has no `x` of its own, so the search moves out to the **enclosing** function, `outer`. `inner` reaches its `x` through a closure cell. Output: `\'enclosing\'`.',
      notes: 'Enclosing means every enclosing function scope, innermost first, not just the immediate parent. Cells are covered in py.decorators-and-closures.',
    },
    { caption: 'Delete `outer`\'s `x` too. Next stop is the **module globals**: the module\'s `__dict__`, which is what `globals()` returns. Output: `\'global\'`.' },
    {
      caption: 'Now `inner` calls `len(\'abc\')`, and nobody in this file defined `len`. Local: no. Enclosing: no. Global: no.',
      checkpoint: {
        prompt: '`inner` calls `len(\'abc\')` and no `len` is defined anywhere in the module. What happens?',
        options: ['NameError: len is not defined', 'It returns 3, found in builtins', 'It returns 3, because len is a keyword'],
        answer: 1,
        explanation: 'The last room is Builtins: the `builtins` module, which holds len, print, range, Exception and friends. len is an ordinary name there, not a keyword.',
      },
    },
    {
      caption: 'The outermost room is **Builtins**: the `builtins` module, holding `len`, `print`, `range`, `Exception` and the rest. `len` is an ordinary name found there. Output: `3`.',
      duration: 7000,
      notes: 'A function finds builtins via its globals: CPython uses globals()["__builtins__"] (a module in __main__, a dict in imported modules — an implementation detail) captured when the function is created.',
    },
    { caption: 'Because the first hit wins, a module-level `len = lambda s: 42` **shadows** the builtin for this module: `inner` now finds `len` in Globals and prints `42`. `del len` would uncover the builtin again.' },
    { caption: 'Search all four and find nothing: `NameError: name \'nope\' is not defined`. Note this is a different error from `UnboundLocalError`, which means "found the scope, but it has no value yet".' },
    {
      caption: 'One thing LEGB has **no** room for: blocks. `for`, `if`, `while`, `with` and `try` do not create a scope, so `i`, `last` and `msg` are plain module globals and still visible afterwards. Output: `2 20 hi`.',
      duration: 8000,
      notes: 'Scopes are created by modules, function bodies (including lambda), class bodies, and comprehensions / generator expressions. 3.12 also adds annotation scopes for PEP 695 type parameters, not covered here.',
    },
  ],
  Scene,
});
