'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, Table, cellX, codeLineY, defineChapter, useLessonClock } from '@/lesson';

const SCRIPT = `a = 257
b = 257
print(a is b)`;

const DIS = `LOAD_CONST   0 (257)
STORE_NAME   0 (a)
LOAD_CONST   0 (257)
STORE_NAME   1 (b)
… IS_OP, CALL print`;

const REPL = `>>> a = 257
>>> b = 257
>>> a is b
False
>>> a = 257; b = 257
>>> a is b
True`;

const FUNCS = `def f():
    return 257
def g():
    return 257
a = 257
print(f() is g(), f() is a)  # True True`;

const FOLD = `a = 257
c = 256 + 1          # folded to 257
print(c is a)        # True
x = 1000
y = x + 1            # computed at runtime
print(y is int('1001'))   # False`;

const CC = 560;
const CELL = 120;

function Scene() {
  const c = useLessonClock();
  const mode = c.pick({ 0: 'script', 2: 'repl', 5: 'funcs', 6: 'fold', 8: 'table' });
  return (
    <>
      <SceneTitle sub="CPython 3.12 — co_consts and the compiler’s constant cache">One compile, shared constants</SceneTitle>

      {/* script: one module code object */}
      <CodeBlock x={60} y={150} w={370} lineH={40} title="demo.py" code={SCRIPT} show={mode === 'script'} highlight={[1, 2]} />
      <CodeBlock x={460} y={150} w={500} lineH={40} lang="text" title="dis — module code object" code={DIS} show={mode === 'script'} highlight={[1, 3]} focus />
      <Cells x={CC} y={520} cell={CELL} values={['257', 'None']} highlight={{ 0: 'accent' }} label="co_consts" show={mode === 'script' && c.at(1)} />
      <Arrow from={[760, codeLineY(150, 1, 40, true)]} to={[cellX(CC, 0, CELL), 458]} bend={-0.2} tone="accent" trim={[6, 6]} show={mode === 'script' && c.at(1)} />
      <Arrow from={[760, codeLineY(150, 3, 40, true)]} to={[cellX(CC, 0, CELL), 458]} bend={0.15} tone="accent" trim={[6, 6]} show={mode === 'script' && c.at(1)} />
      <Label x={250} y={520} size="sm" tone="accent" wrap={360} show={mode === 'script' && c.at(1)}>
        one 257 object, loaded twice → a is b is True
      </Label>

      {/* REPL: one code object per input */}
      <CodeBlock
        x={60}
        y={150}
        w={420}
        lineH={40}
        title="python3.12 (REPL)"
        code={REPL}
        show={mode === 'repl'}
        reveal={c.pick({ 2: 4, 3: 6, 4: 7 })}
        highlight={c.pick({ 2: [1, 2, 4], 3: [5], 4: [5, 7] })}
        highlightTone={c.at(4) ? 'success' : 'accent'}
      />
      <Box x={745} y={215} w={420} h={90} label="code object for input 1: a = 257" sub="co_consts = (257, None)" mono labelSize="sm" show={mode === 'repl'} />
      <Box x={745} y={335} w={420} h={90} label="code object for input 2: b = 257" sub="co_consts = (257, None) — a different 257" mono labelSize="sm" show={mode === 'repl'} delay={0.12} />
      <Label x={745} y={420} size="sm" tone="danger" show={mode === 'repl' && c.during(2, 2)}>
        two compiles → two 257 objects
      </Label>
      <Box
        x={745}
        y={510}
        w={420}
        h={90}
        label="one input: a = 257; b = 257"
        sub="one code object, one co_consts, one 257"
        mono
        labelSize="sm"
        tone="success"
        fill="soft"
        glow={c.at(4)}
        show={mode === 'repl' && c.at(4)}
      />

      {/* functions in one compilation share constants too */}
      <CodeBlock x={60} y={150} w={700} lineH={42} title="one_file.py" code={FUNCS} show={mode === 'funcs'} highlight={[2, 4, 5]} />
      <Box x={880} y={300} w={180} h={86} label="257" sub="one int object" mono labelSize="lg" tone="accent" fill="soft" glow show={mode === 'funcs'} />
      {[2, 4, 5].map((ln, i) => (
        <Arrow key={ln} from={[400, codeLineY(150, ln, 42, true)]} to={[790, 300]} bend={i === 1 ? 0 : i === 0 ? -0.08 : 0.08} tone="accent" trim={[4, 8]} show={mode === 'funcs'} delay={i * 0.1} />
      ))}
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={mode === 'funcs'}>
        f, g and the module are three code objects — but one compilation, so equal constants are merged across all of them.
      </Label>

      {/* constant folding vs runtime arithmetic */}
      <CodeBlock
        x={60}
        y={150}
        w={720}
        lineH={42}
        code={FOLD}
        show={mode === 'fold'}
        highlight={c.pick({ 6: [2, 3], 7: [5, 6] })}
        highlightTone={c.at(7) ? 'danger' : 'accent'}
        focus
      />
      <Box x={500} y={530} w={760} h={80} label="compile time: AST optimizer rewrites 256 + 1 → 257" sub="then the constant is merged with a’s 257" labelSize="sm" tone="accent" fill="soft" show={mode === 'fold'} />
      <Box x={500} y={640} w={760} h={80} label="runtime: BINARY_OP allocates a new int for x + 1" sub="no constant involved, no sharing" labelSize="sm" tone="danger" fill="soft" show={mode === 'fold' && c.at(7)} />

      {/* summary */}
      <Table
        x={90}
        y={170}
        colW={[600, 220]}
        rowH={62}
        columns={['how the two 257s were made', 'a is b']}
        rows={[
          ['REPL, two separate inputs', 'False'],
          ['REPL, one input: a = 257; b = 257', 'True'],
          ['script or imported module', 'True'],
          ['folded constant: 256 + 1', 'True'],
          ['computed at runtime: x + 1', 'False'],
        ]}
        highlightRows={{ 0: 'danger', 4: 'danger' }}
        label="CPython 3.12, value outside the small-int cache"
        show={mode === 'table'}
      />
    </>
  );
}

export default defineChapter({
  title: 'One compile, shared constants',
  steps: [
    {
      caption: 'The compiler turns source into a **code object**. Every literal goes into its `co_consts` tuple, and `LOAD_CONST i` pushes the object in slot `i`. In `demo.py`, both assignments compile to `LOAD_CONST 0`.',
      notes: 'Output of `dis.dis(compile(src, "demo.py", "exec"))` on CPython 3.12.3; `co_consts == (257, None)`. RESUME and the print call are elided.',
    },
    {
      caption: 'The compiler **deduplicates equal constants** within one compilation, so slot 0 holds a single 257. Both names end up pointing at that one object — `a is b` is `True` without any cache.',
      duration: 8000,
      notes: 'CPython’s compiler keeps a per-compilation constant cache keyed by `_PyCode_ConstantKey` (Python/compile.c, `merge_consts_recursive`), so equal constants of the same type share one object.',
    },
    {
      caption: 'The REPL is different: **every input is compiled separately** into its own code object. Input 1 gets its own `co_consts` with its own 257; input 2 gets another. Two compiles, two objects, `False`.',
      notes: 'Simulated precisely with `compile("a = 257", "<stdin>", "single")` twice: the two co_consts[0] objects are not identical.',
    },
    {
      caption: 'So what if both assignments are typed as **one** input, separated by a semicolon?',
      checkpoint: {
        prompt: 'In the REPL: `>>> a = 257; b = 257` then `>>> a is b`. What prints?',
        options: ['False — it is still the REPL', 'True', 'It depends on the OS'],
        answer: 1,
        explanation: 'One input is one compilation, so the two 257 constants are merged into one object — just like a script.',
      },
    },
    {
      caption: '`True`. What matters is not “REPL vs file” but **how many compilations** produced the constants. One input → one code object → one shared 257.',
      duration: 7500,
      notes: 'Verified on CPython 3.12.3 via `python3.12 -i`: separate lines → False; `a = 257; b = 257` on one line → True.',
    },
    {
      caption: 'The merging even spans **functions**. `f`, `g` and the module body are three code objects, but they come from one compilation of `one_file.py`, so `f() is g()` and `f() is a` are both `True`.',
      notes: 'Verified on CPython 3.12.3 (script). This is an artifact of the compiler’s constant cache; code compiled separately (e.g. `exec` of separate strings, a different module) does not share.',
    },
    {
      caption: '**Constant folding** runs first: the AST optimizer rewrites `256 + 1` to the constant `257` at compile time, which then merges with `a`’s 257. `c is a` is `True`.',
      notes: 'Folding happens in Python/ast_opt.c in 3.12 (the old bytecode peephole optimizer’s folding moved to the AST in 3.7+). Folding has size limits, e.g. string/bytes results longer than 4096 are not folded.',
    },
    {
      caption: 'But `x + 1` involves a **variable**, so it is computed at runtime by `BINARY_OP`, which allocates a fresh int. `y is int(\'1001\')` is `False`.',
      checkpoint: {
        prompt: 'Why can the compiler fold `256 + 1` but not `x + 1`, even though `x = 1000` is on the line above?',
        explanation: 'Folding only applies to expressions made entirely of constants. `x` is a name whose value is only known at runtime (it could be rebound), so the addition must run when the code executes.',
      },
    },
    {
      caption: 'Summary for ints outside the cache: identity of equal values depends on **how the code was compiled** — separate inputs, one line, one file, folded or computed. That makes `is` on numbers meaningless as a value test.',
      notes: 'Notebook cells and IDE consoles may compile code differently again (for example, IPython compiles top-level statements of a cell separately in some modes). Not verified here — which is the point: do not depend on it.',
    },
  ],
  Scene,
});
