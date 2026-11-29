'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const A = `count = 0
def bump():
    count += 1
bump()   # UnboundLocalError`;

const B = `count = 0
def bump():
    global count
    count += 1
bump(); bump()
print(count)   # 2`;

const C = `def setup():
    global brand_new
    brand_new = 'made'
setup()
print(brand_new)   # made`;

const D = `def make():
    total = 0
    def add(n):
        total += n
        return total
    return add
add = make()
add(5)   # UnboundLocalError`;

const E = `def make():
    total = 0
    def add(n):
        nonlocal total
        total += n
        return total
    return add
add = make()
add(5); print(add(10))   # 15`;

const F = `nonlocal q      # module level
def f():
    nonlocal q      # no binding
def g():
    print(x)
    global x        # after use`;

const G = `items = []
def add_item(v):
    items.append(v)  # mutation
add_item(1)
print(items)   # [1]`;

function Scene() {
  const c = useLessonClock();
  const v = c.pick({ 0: 'A', 1: 'B', 2: 'C', 3: 'D', 5: 'E', 6: 'F', 7: 'G', 8: 'T' });
  const code = { A, B, C, D, E, F, G, T: '' }[v] ?? '';
  const hl = c.pick<number[]>({ 0: [3], 1: [3, 4], 2: [2, 3], 3: [4], 4: [4], 5: [4, 5], 6: [], 7: [3] });
  return (
    <>
      <SceneTitle sub="declarations that change the compiler's decision">global and nonlocal</SceneTitle>
      {v !== 'T' && <CodeBlock x={40} y={150} w={530} lineH={40} code={code} highlight={hl} focus={hl.length > 0} />}

      {v === 'A' && (
        <>
          <Box x={780} y={230} w={360} h={90} tag="module globals" label="count → 0" mono />
          <Box x={780} y={390} w={360} h={90} tag="bump's locals" label="count → (empty)" mono labelSize="sm" tone="danger" fill="soft" />
          <Label x={780} y={500} size="sm" tone="danger" wrap={360}>
            += reads before it writes → UnboundLocalError
          </Label>
        </>
      )}
      {v === 'B' && (
        <>
          <Box x={780} y={230} w={360} h={90} tag="module globals" label="count → 2" mono tone="accent" fill="soft" glow />
          <Label x={780} y={340} size="sm" mono tone="muted">
            LOAD_GLOBAL · STORE_GLOBAL
          </Label>
          <Label x={780} y={400} size="sm" tone="muted" wrap={360}>
            bump has no local count at all now
          </Label>
        </>
      )}
      {v === 'C' && (
        <>
          <Box x={780} y={230} w={360} h={90} tag="module globals" label="brand_new → 'made'" mono labelSize="sm" tone="accent" fill="soft" />
          <Label x={780} y={340} size="sm" tone="muted" wrap={360}>
            global does not need the name to exist first: the store creates it.
          </Label>
        </>
      )}
      {(v === 'D' || v === 'E') && (
        <>
          <Box x={780} y={230} w={360} h={90} tag="make's frame" label="total → cell" mono labelSize="sm" tone="muted" show={v === 'E'} />
          <Box x={780} y={390} w={220} h={90} label="cell" sub={c.at(5) ? 'contents: 15' : 'contents: 0'} tone="accent" fill="soft" show={v === 'E'} glow={c.during(5, 5)} />
          <Arrow from={[780, 275]} to={[780, 345]} tone="accent" show={v === 'E'} />
          <Box x={780} y={560} w={360} h={90} tag="add's frame" label={v === 'E' ? 'total → same cell' : 'total → (empty local)'} mono labelSize="sm" tone={v === 'E' ? 'ink' : 'danger'} fill={v === 'E' ? 'surface' : 'soft'} />
          <Arrow from={[780, 515]} to={[780, 435]} tone="accent" show={v === 'E'} label="STORE_DEREF" labelSize="xs" />
          <Label x={780} y={680} size="sm" tone="danger" show={v === 'D'} wrap={380}>
            Same bug, one level in: += makes total local to add.
          </Label>
        </>
      )}
      {v === 'F' && (
        <>
          <Label x={600} y={210} size="xs" mono anchor="start" tone="danger" wrap={380}>
            SyntaxError: nonlocal declaration not allowed at module level
          </Label>
          <Label x={600} y={300} size="xs" mono anchor="start" tone="danger" wrap={380}>
            {"SyntaxError: no binding for nonlocal 'q' found"}
          </Label>
          <Label x={600} y={390} size="xs" mono anchor="start" tone="danger" wrap={380}>
            {"SyntaxError: name 'x' is used prior to global declaration"}
          </Label>
          <Label x={500} y={560} size="sm" tone="muted" wrap={880}>
            All three fail at compile time, before any line runs: the declarations are instructions to the compiler, not statements that execute.
          </Label>
        </>
      )}
      {v === 'G' && (
        <>
          <Box x={780} y={230} w={360} h={90} tag="module globals" label="items → [1]" mono tone="success" fill="soft" />
          <Label x={780} y={340} size="sm" mono tone="muted">
            LOAD_GLOBAL items · LOAD_ATTR append
          </Label>
          <Label x={780} y={410} size="sm" tone="muted" wrap={360}>
            The name is only read; the list object changes. No declaration needed.
          </Label>
        </>
      )}
      {v === 'T' && (
        <Table
          x={50}
          y={180}
          colW={[220, 380, 300]}
          rowH={70}
          columns={['inside a function', 'assignment rebinds…', 'must already exist?']}
          rows={[
            ['(nothing)', 'a new local', '—'],
            ['global x', 'the module-level x', 'no (store creates it)'],
            ['nonlocal x', "nearest enclosing function's x", 'yes, else SyntaxError'],
            ['x.append(…)', 'nothing: object mutated', 'x must be found by LEGB'],
          ]}
          highlightRows={{ 2: 'accent' }}
        />
      )}
      <Label x={500} y={590} size="sm" tone="muted" show={v === 'T'} wrap={880}>
        Reach for return values or a small class before global state; nonlocal is fine for tight closures like counters and memo caches.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'global and nonlocal',
  steps: [
    { caption: 'A module-level counter and a function that increments it. `count += 1` reads **and** binds `count`, so the compiler makes it local to `bump`, and the read fails: `UnboundLocalError`.' },
    {
      caption: '`global count` tells the compiler: in this function, `count` means the **module-level** name. Reads become `LOAD_GLOBAL`, writes `STORE_GLOBAL`. Two calls later, `count` is `2`.',
      notes: 'Verified on 3.12: dis(bump) shows LOAD_GLOBAL 0 (count) … STORE_GLOBAL 0 (count).',
    },
    { caption: '`global` does not require the name to exist. The `STORE_GLOBAL` simply creates `brand_new` in the module dict. Handy, and a good reason to be careful with it.' },
    { caption: 'Now nest it: a factory `make` with a running `total`, and an inner `add`. `total += n` binds `total` inside `add`, so it is local to `add`, and the first call fails again.' },
    {
      caption: '`total` lives in the **enclosing function**, not the module. Which declaration does `add` need?',
      checkpoint: {
        prompt: 'Which line, added at the top of `add`, makes `add(5); add(10)` return 15?',
        options: ['global total', 'nonlocal total', 'Nothing: += already updates the enclosing total'],
        answer: 1,
        explanation: 'nonlocal binds the name to the nearest enclosing function scope (its cell). global would point at a module-level total, which does not exist, giving NameError.',
      },
    },
    {
      caption: '`nonlocal total`. Now `add` reads and writes `total` through the **cell** it shares with `make`: `LOAD_DEREF`, `STORE_DEREF`. State survives between calls: `add(5)` then `add(10)` gives `15`.',
      duration: 8000,
      notes: 'Verified on 3.12. Each call to make() creates a new cell, so two adders are independent. Closures and cells in depth: py.decorators-and-closures.',
    },
    {
      caption: 'Both are **compile-time** declarations, so misuse is a `SyntaxError` before anything runs: `nonlocal` at module level, `nonlocal` with no enclosing binding, or `global` after the name was already used.',
      duration: 8500,
      notes: 'Exact 3.12 messages, from compile(): "nonlocal declaration not allowed at module level", "no binding for nonlocal \'q\' found", "name \'x\' is used prior to global declaration" (and "…is assigned to before global declaration"). nonlocal never reaches module globals.',
    },
    { caption: 'And when do you need neither? When you **mutate** instead of **rebind**. `items.append(v)` only reads the name `items`; the list object changes. No binding, so `items` stays global.' },
    { caption: 'Summary: no declaration → new local; `global` → module name; `nonlocal` → enclosing function\'s name, which must exist; mutation needs nothing. Prefer return values or a small class to global state.' },
  ],
  Scene,
});
