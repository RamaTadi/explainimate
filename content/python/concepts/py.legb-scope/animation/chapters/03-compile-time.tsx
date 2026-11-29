'use client';
import { Box, Callout, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const CODE = `def g(items):
    total += 1
    for item in items:
        import os
    if False:
        flag = True
    return len(items)`;

const FORMS = ['x = …', 'x += …', 'for x in …', 'import x', 'def x(): …', 'class x: …', 'del x', 'with … as x', 'except … as x', 'x := …'];

function Scene() {
  const c = useLessonClock();
  const hl = c.pick<number[]>({ 0: [], 1: [1, 2, 3, 4, 6], 2: [], 3: [1, 2, 3, 4], 4: [5, 6], 6: [7], 7: [], 8: [] });
  const rows: (string | null)[][] = [];
  if (c.at(3)) {
    rows.push(['items', 'local (parameter)'], ['total', 'local (+=)'], ['item', 'local (for target)'], ['os', 'local (import)']);
  }
  if (c.at(4)) rows.push(['flag', c.at(5) ? 'local (=, never runs!)' : '?']);
  if (c.at(6)) rows.push(['len', 'global (implicit)']);
  const hlRows: Record<number, Tone> = {};
  if (c.during(4, 5)) hlRows[4] = c.at(5) ? 'accent' : 'warning';
  if (c.at(6) && c.during(6, 6)) hlRows[5] = 'info';
  return (
    <>
      <SceneTitle sub="the symbol table is built before any call">Decided before the code runs</SceneTitle>
      <CodeBlock x={60} y={150} w={470} code={CODE} highlight={hl} focus={c.at(3) && hl.length > 0} />
      <Label x={60} y={500} size="sm" anchor="start" tone="muted" show={c.during(0, 1)} wrap={460}>
        Compiling the def produces a code object. Calling it comes later.
      </Label>

      {FORMS.map((f, i) => (
        <Box key={f} x={140 + (i % 5) * 180} y={580 + Math.floor(i / 5) * 70} w={166} h={52} label={f} mono labelSize="xs" tone="accent" show={c.during(2, 2)} delay={i * 0.05} />
      ))}
      <Label x={500} y={720} size="xs" tone="faint" show={c.during(2, 2)}>
        plus function parameters — every one of these binds a name
      </Label>

      <Table x={560} y={180} colW={[140, 280]} rowH={50} columns={['name', 'scope in g']} rows={rows} highlightRows={hlRows} show={c.at(3)} label="symbol table for g" />

      <Box x={310} y={600} w={500} h={90} tone="danger" fill="soft" show={c.during(5, 5)} glow>
        <Label x={0} y={-14} size="xs" mono tone="danger">
          def cond(): if False: x = 1; return x
        </Label>
        <Label x={0} y={20} size="xs" mono tone="danger">
          cond() → UnboundLocalError
        </Label>
      </Box>

      <Label x={500} y={600} size="xs" mono show={c.during(7, 7)}>
        {"g.__code__.co_varnames → ('items', 'total', 'item', 'os', 'flag')"}
      </Label>
      <Label x={500} y={650} size="xs" tone="muted" show={c.during(7, 7)}>
        len is not there: it lives in co_names and is looked up in globals, then builtins
      </Label>

      <Callout at={[500, 640]} text="Locals become fixed slots in an array on the frame, so each read is an index, not a dictionary search. And a name means one thing throughout the function." show={c.at(8)} width={860} />
    </>
  );
}

export default defineChapter({
  title: 'Decided before the code runs',
  steps: [
    { caption: 'Python compiles a whole `def` into a **code object** before it is ever called. Along the way the compiler builds a **symbol table**: for every name in the body, which scope it belongs to.' },
    { caption: 'The rule is simple and static: the compiler scans the **entire body** of `g` for operations that **bind** a name. Position does not matter, and neither does whether the line would ever run.' },
    {
      caption: 'Binding is more than `=`. Augmented assignment, `for` targets, `import`, `def`, `class`, `del`, `with … as`, `except … as`, the walrus `:=` and parameters all bind a name.',
      duration: 8000,
      notes: 'Language reference, "Naming and binding" (4.2.1). A walrus inside a comprehension binds in the enclosing function, not the comprehension. `del x` counts as binding for scope purposes.',
    },
    { caption: 'So in `g`: `items` is a parameter, `total` is bound by `+=`, `item` by the `for`, `os` by the `import`. All four are **local** for the whole function, including the lines above their binding.' },
    {
      caption: 'Line 6 assigns `flag`, but it sits under `if False:` and can never execute.',
      checkpoint: {
        prompt: '`flag = True` sits under `if False:` and never runs. Is `flag` local to `g`?',
        options: ['No — it is never assigned, so it stays global', 'Yes — the compiler only sees that a binding exists', 'Only after the line has executed once'],
        answer: 1,
        explanation: 'Scope is decided by the compiler from the source text. Any binding anywhere in the body makes the name local, reachable or not.',
      },
    },
    {
      caption: '**Local.** The compiler does not evaluate `if False`; it only sees a binding. A function with `if False: x = 1` then `return x` raises **UnboundLocalError** every time.',
      duration: 8000,
      notes: 'Verified with CPython 3.12: symtable reports flag as local, and co_varnames includes it. The peephole optimizer may drop the dead branch from bytecode, but the symbol table is built first.',
    },
    { caption: '`len` is only **read**, never bound in `g`. Names like that are **global (implicit)**: at run time CPython looks in module globals, then builtins. If an enclosing function bound it instead, it would be a **free** variable, reached through a cell.' },
    {
      caption: 'You can inspect the decision: `g.__code__.co_varnames` lists the local slots; read-only globals go in `co_names`. The `symtable` module exposes the full table.',
      notes: 'co_varnames verified on 3.12 for this exact function. symtable.symtable(src, "<s>", "exec").get_children()[0].lookup("flag").is_local() → True.',
    },
    { caption: 'Why decide early? Locals become fixed slots on the frame, so reading one is an array index instead of a dictionary search. And a name means **one thing** throughout a function, no matter which branch ran.' },
  ],
  Scene,
});
