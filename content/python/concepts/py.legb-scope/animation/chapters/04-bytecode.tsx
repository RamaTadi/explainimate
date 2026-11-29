'use client';
import { Arrow, Box, Callout, Cells, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const SRC_F = `x = 10
def f():
    print(x)
    x = 20`;
const DIS_F = `LOAD_GLOBAL      1 (NULL + print)
LOAD_FAST_CHECK  0 (x)
CALL             1
POP_TOP
LOAD_CONST       1 (20)
STORE_FAST       0 (x)
RETURN_CONST     0 (None)`;

const SRC_G = `x = 10
def g():
    print(x)`;
const DIS_G = `LOAD_GLOBAL      1 (NULL + print)
LOAD_GLOBAL      2 (x)
CALL             1
POP_TOP
RETURN_CONST     0 (None)`;

const SRC_C = `def outer():
    n = 0
    def inner():
        return n
    return inner`;
const DIS_C = `# outer
MAKE_CELL        1 (n)
LOAD_CONST       1 (0)
STORE_DEREF      1 (n)
LOAD_CLOSURE     1 (n)
# inner
COPY_FREE_VARS   1
LOAD_DEREF       0 (n)
RETURN_VALUE`;

const SRC_M = `# module level
print(x)
x = 1`;
const DIS_M = `PUSH_NULL
LOAD_NAME        0 (print)
LOAD_NAME        1 (x)
CALL             1
POP_TOP
LOAD_CONST       0 (1)
STORE_NAME       1 (x)`;

function Scene() {
  const c = useLessonClock();
  const v = c.pick({ 0: 'f', 3: 'g', 4: 'c', 6: 'm', 7: 'table' });
  const src = v === 'f' ? SRC_F : v === 'g' ? SRC_G : v === 'c' ? SRC_C : SRC_M;
  const dis = v === 'f' ? DIS_F : v === 'g' ? DIS_G : v === 'c' ? DIS_C : DIS_M;
  const disHl = c.pick<number[]>({ 0: [], 1: [6], 2: [2], 3: [2], 4: [], 5: [4, 8], 6: [2, 3, 7] });
  const srcHl = c.pick<number[]>({ 0: [], 1: [4], 2: [3], 3: [3], 4: [4], 6: [2, 3] });
  return (
    <>
      <SceneTitle sub="python3.12 -m dis · simplified (offsets and RESUME omitted)">Seeing it in bytecode</SceneTitle>
      {v !== 'table' && (
        <>
          <CodeBlock x={60} y={150} w={400} code={src} highlight={srcHl} title="source" />
          <CodeBlock x={490} y={150} w={490} size="xs" lineH={34} lang="text" code={dis} highlight={disHl} focus={disHl.length > 0} title="dis (3.12)" reveal={c.during(4, 4) ? 0 : undefined} />
        </>
      )}

      {v === 'f' && (
        <>
          <Box x={500} y={590} w={600} h={170} tag="frame of f()" tone={c.at(2) ? 'danger' : 'ink'} fill={c.at(2) ? 'soft' : 'surface'} glow={c.during(2, 2)} />
          <Label x={260} y={560} size="sm" anchor="start" tone="muted">
            fast locals (an array)
          </Label>
          <Cells x={560} y={560} values={['']} indices label="" highlight={c.at(1) ? { 0: c.at(2) ? 'danger' : 'accent' } : {}} />
          <Label x={596} y={620} size="xs" mono tone="faint">
            x
          </Label>
          <Label x={500} y={650} size="sm" tone={c.at(2) ? 'danger' : 'muted'}>
            {c.at(2) ? 'slot 0 is empty → UnboundLocalError' : c.at(1) ? 'STORE_FAST 0 would fill slot 0 — later' : ''}
          </Label>
        </>
      )}

      {v === 'g' && (
        <>
          <Box x={280} y={600} w={380} h={120} tag="f.__globals__ (module dict)" label="{'x': 10, 'g': …}" mono labelSize="sm" tone="accent" />
          <Box x={760} y={600} w={340} h={120} tag="builtins dict" label="{'print': …, 'len': …}" mono labelSize="sm" />
          <Arrow from={[470, 600]} to={[590, 600]} label="miss → next" labelSize="xs" tone="muted" />
        </>
      )}

      {v === 'c' && c.at(5) && (
        <>
          <Box x={200} y={600} w={260} h={90} label="outer's frame" sub="n → cell" labelSize="sm" tone="muted" />
          <Box x={500} y={600} w={180} h={90} label="cell" sub="contents: 0" labelSize="sm" tone="accent" fill="soft" glow />
          <Box x={800} y={600} w={260} h={90} label="inner.__closure__" sub="(cell,)" labelSize="sm" mono />
          <Arrow from={[330, 600]} to={[410, 600]} tone="accent" />
          <Arrow from={[670, 600]} to={[590, 600]} tone="accent" />
        </>
      )}

      {v === 'm' && (
        <Box x={500} y={610} w={860} h={110} tone="info" fill="soft">
          <Label x={0} y={-18} size="sm">
            Module and class bodies store names in a real dict.
          </Label>
          <Label x={0} y={22} size="sm" mono tone="muted">
            LOAD_NAME: locals dict → globals → builtins
          </Label>
        </Box>
      )}

      {v === 'table' && (
        <Table
          x={40}
          y={170}
          colW={[250, 300, 370]}
          rowH={64}
          columns={['opcode', 'scope', 'finds the value by']}
          rows={[
            ['LOAD_FAST', 'local in a function', 'array index on the frame'],
            ['LOAD_FAST_CHECK', 'local, maybe unbound', 'index + empty check'],
            ['LOAD_DEREF', 'enclosing / free', 'following a cell'],
            ['LOAD_GLOBAL', 'global or builtin', 'globals dict, then builtins'],
            ['LOAD_NAME', 'module / class body', 'locals → globals → builtins'],
          ]}
          highlightRows={c.at(8) ? { 0: 'success', 3: 'accent' } : {}}
        />
      )}
      <Callout at={[500, 620]} text="Locals: an array index. Globals: dict lookups, though 3.11+ specializes LOAD_GLOBAL with inline caches, so caching len = len in a local saves far less than it used to." show={c.at(8)} width={900} />
    </>
  );
}

export default defineChapter({
  title: 'Seeing it in bytecode',
  steps: [
    {
      caption: 'The `dis` module shows the compiler\'s decision directly. Here is `f` from chapter 1 next to its 3.12 bytecode. Every name became a specific **load** or **store** instruction.',
      notes: 'Produced with CPython 3.12.3 dis.dis(f). Offsets, line numbers and RESUME are omitted. 3.13 prints "print + NULL" instead of "NULL + print" and drops offsets by default; 3.14 changes more. Treat opcode names as version-specific.',
    },
    { caption: '`x = 20` compiled to `STORE_FAST 0 (x)`: "store into local slot 0". Locals live in a plain array on the frame, and the compiler assigned `x` to slot 0.' },
    {
      caption: '`print(x)` compiled to `LOAD_FAST_CHECK 0`: read slot 0, and raise if it is empty. It is empty, so: **UnboundLocalError**. There is no instruction here that could ever look at globals.',
      duration: 8000,
      notes: '3.12 emits LOAD_FAST_CHECK when the compiler cannot prove the local is bound at that point, and plain LOAD_FAST when it can (e.g. after an assignment or for a parameter).',
    },
    { caption: 'Compare `g`, which only reads `x`. Now it is `LOAD_GLOBAL 2 (x)`: look in the function\'s globals dict, then the builtins dict. `print` is a `LOAD_GLOBAL` too, found one step further out.' },
    {
      caption: 'Third case: `inner` reads `n`, a local of the enclosing `outer`. Before you look at its bytecode…',
      checkpoint: {
        prompt: 'Which instruction does `return n` inside `inner` compile to?',
        options: ['LOAD_FAST — n is just a local', 'LOAD_GLOBAL — it is not in inner', 'LOAD_DEREF — read through a closure cell', 'LOAD_NAME — search at run time'],
        answer: 2,
        explanation: 'n is a free variable of inner and a cell variable of outer. Both sides access it through the same cell, with LOAD_DEREF / STORE_DEREF.',
      },
    },
    {
      caption: '`LOAD_DEREF 0 (n)`. `outer` makes `n` a **cell** (`MAKE_CELL`, `STORE_DEREF`), passes it into `inner`\'s `__closure__`, and `inner` reads it through the cell. That is how **E** in LEGB works.',
      duration: 8500,
      notes: 'outer.__code__.co_cellvars == ("n",), inner.__code__.co_freevars == ("n",). COPY_FREE_VARS copies the closure cells into inner\'s frame at the start of the call (3.11+).',
    },
    { caption: 'At **module level** there are no fast slots: names live in a real dict, so the compiler emits `LOAD_NAME`, which searches locals dict → globals → builtins at run time. Class bodies use it too.' },
    { caption: 'Four kinds of load, one per scope. The **scope** is fixed by the compiler; only the **value** is fetched at run time.' },
    {
      caption: 'That is also why local access is fast: an index instead of hashing a string. 3.11+ specializes `LOAD_GLOBAL` with inline caches, so the old trick of copying `len` into a local saves much less today.',
      notes: 'PEP 659 (specializing adaptive interpreter, 3.11): LOAD_GLOBAL_MODULE / LOAD_GLOBAL_BUILTIN cache dict version keys. Exact speedups vary; measure before micro-optimizing.',
    },
  ],
  Scene,
});
