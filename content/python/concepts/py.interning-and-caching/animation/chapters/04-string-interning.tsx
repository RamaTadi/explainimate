'use client';
import { Arrow, Box, Callout, CodeBlock, Label, SceneTitle, Table, codeLineY, defineChapter, useLessonClock } from '@/lesson';

const REPL = `>>> s = 'hello_world'
>>> t = 'hello_world'
>>> s is t
True
>>> s = 'hello world'
>>> t = 'hello world'
>>> s is t
False`;

const RUNTIME = `s = 'hello'                  # constant: interned
r = ''.join(['hel', 'lo'])   # built at runtime
print(r == s, r is s)        # True False
k = 'hel' + 'lo'             # folded at compile time
print(k is s)                # True`;

const ATTRS = `class Point:
    def __init__(self):
        self.xcoord = 1

p = Point()
key = next(iter(vars(p)))
name = 'xcoord'
print(key is name)   # True`;

function Scene() {
  const c = useLessonClock();
  const mode = c.pick({ 0: 'table', 2: 'repl', 5: 'runtime', 7: 'attrs', 8: 'sum' });
  const tableShown = mode === 'table' || mode === 'repl';
  return (
    <>
      <SceneTitle sub="CPython 3.12 — one canonical copy per interned string">String interning</SceneTitle>

      <Table
        x={mode === 'table' ? 330 : 590}
        y={170}
        colW={360}
        rowH={50}
        columns={['interned strings']}
        rows={[['__init__'], ['self'], ['append'], ['print'], ['hello_world']]}
        rowKeys={['i', 's', 'a', 'p', 'h']}
        highlightRows={mode === 'repl' ? { 4: 'accent' } : {}}
        label="the interpreter’s interned table"
        show={tableShown}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={760} show={mode === 'table' && c.during(0, 0)}>
        Interning a string = swapping it for the one canonical copy in this table. Equal interned strings are always the same object.
      </Label>
      <Box x={290} y={570} w={400} h={96} label="identifiers" sub="variable, function, attribute, kwarg names" tone="accent" fill="soft" show={mode === 'table' && c.at(1)} />
      <Box x={710} y={570} w={400} h={96} label="identifier-like literals" sub="only A–Z a–z 0–9 _ (e.g. 'hello_world')" tone="accent" fill="soft" show={mode === 'table' && c.at(1)} delay={0.12} />

      <CodeBlock
        x={60}
        y={150}
        w={480}
        lineH={40}
        title="python3.12 (REPL)"
        code={REPL}
        show={mode === 'repl'}
        reveal={c.pick({ 2: 4, 3: 7, 4: 8 })}
        highlight={c.pick({ 2: [1, 2, 4], 3: [5, 6, 7], 4: [8] })}
        highlightTone={c.at(4) ? 'danger' : 'accent'}
      />
      <Arrow from={[500, codeLineY(150, 1, 40, true)]} to={[590, 445]} bend={-0.25} tone="accent" trim={[6, 8]} show={mode === 'repl' && c.during(2, 2)} />
      <Arrow from={[500, codeLineY(150, 2, 40, true)]} to={[590, 445]} bend={-0.15} tone="accent" trim={[6, 8]} show={mode === 'repl' && c.during(2, 2)} />
      <Box x={770} y={570} w={360} h={90} label="'hello world'" sub="space → not interned: two objects" mono labelSize="sm" tone="danger" fill="soft" show={mode === 'repl' && c.at(4)} />
      <Label x={770} y={660} size="sm" tone="muted" show={mode === 'repl' && c.at(4)}>
        (as a script: True — constant merging)
      </Label>

      <CodeBlock
        x={60}
        y={150}
        w={780}
        lineH={42}
        code={RUNTIME}
        show={mode === 'runtime'}
        highlight={c.pick({ 5: [2, 3], 6: [4, 5] })}
        highlightTone={c.at(6) ? 'success' : 'danger'}
        focus
      />
      <Box x={320} y={540} w={330} h={96} label="'hello'" sub="interned constant (s, k)" mono tone="accent" fill="soft" glow={c.at(6)} show={mode === 'runtime'} />
      <Box x={720} y={540} w={330} h={96} label="'hello'" sub="runtime copy (r) — not interned" mono tone="danger" fill="soft" dashed show={mode === 'runtime'} />
      <Label x={500} y={650} size="sm" tone="muted" wrap={820} show={mode === 'runtime'}>
        Input from files, sockets, JSON or string building is never interned automatically.
      </Label>

      <CodeBlock x={60} y={150} w={560} lineH={40} code={ATTRS} show={mode === 'attrs'} highlight={[3, 6, 8]} focus />
      <Callout
        show={mode === 'attrs'}
        at={[800, 300]}
        target={[460, codeLineY(150, 3, 40)]}
        width={320}
        text="The attribute name xcoord is an identifier: interned when the class body is compiled."
      />
      <Callout
        show={mode === 'attrs'}
        at={[800, 520]}
        target={[540, codeLineY(150, 8, 40)]}
        width={320}
        tone="success"
        text="The key stored in p.__dict__ is that same interned object, so attribute lookups compare pointers."
      />

      <Label x={500} y={260} size="md" weight={600} show={mode === 'sum'} wrap={840}>
        Automatic interning: names and identifier-like literals only.
      </Label>
      <Label x={500} y={360} size="sm" tone="muted" show={mode === 'sum'} wrap={840}>
        Equal strings with spaces or punctuation, or built at runtime, are usually separate objects.
      </Label>
      <Label x={500} y={450} size="sm" tone="muted" show={mode === 'sum'} wrap={840}>
        In 3.12, interned strings are immortal — never freed.
      </Label>
      <Label x={500} y={560} size="sm" tone="accent" show={mode === 'sum'} wrap={840}>
        Exact rules vary by CPython version. Never test strings with is.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'String interning',
  steps: [
    {
      caption: 'Strings get their own sharing mechanism: **interning**. CPython keeps a table of interned strings; interning a string means replacing it with the one canonical copy from that table.',
      notes: 'In 3.12 the table is a dict stored in the runtime/interpreter state; statically allocated strings (e.g. many dunder names) are pre-interned. Rows shown are illustrative examples of what is in it.',
    },
    {
      caption: 'Two kinds of strings are interned **automatically**: identifiers the compiler sees (names of variables, functions, attributes, keyword arguments) and string literals that **look like identifiers** — only ASCII letters, digits and underscores.',
      notes: 'CPython’s compiler interns constant strings consisting only of name characters (`all_name_chars` / `intern_string_constants` in Objects/codeobject.c, 3.12). Names in `co_names`/`co_varnames` are always interned.',
    },
    {
      caption: 'In the REPL, `\'hello_world\'` typed on two separate lines gives `s is t` → `True`. The constants come from **different compilations**, yet both were swapped for the same interned copy.',
    },
    {
      caption: 'Now a literal with a **space**: `\'hello world\'`, again on two separate REPL lines.',
      checkpoint: {
        prompt: 'In the REPL, `s = \'hello world\'` and `t = \'hello world\'` on separate lines. What does `s is t` print?',
        options: ['True — all string literals are interned', 'False', 'True, because the strings are short'],
        answer: 1,
        explanation: 'The space makes it non-identifier-like, so it is not interned. Two separate compilations produce two string objects.',
      },
    },
    {
      caption: '`False`: not identifier-like, so not interned, and two compilations mean no constant merging either. Run the same lines as a **script** and you get `True` — that is chapter 3’s constant merging, not interning.',
      duration: 8500,
      notes: 'Verified on CPython 3.12.3: REPL separate lines → False; script → True.',
    },
    {
      caption: 'Strings built at **runtime** are never interned automatically. `\'\'.join([\'hel\', \'lo\'])` equals `\'hello\'` but is a separate object: `r == s` is `True`, `r is s` is `False`.',
    },
    {
      caption: 'Compare `\'hel\' + \'lo\'`: all constants, so the AST optimizer **folds** it to `\'hello\'` at compile time; the result is then interned like any identifier-like literal, and `k is s` is `True`.',
      notes: 'Folding of str results is limited to 4096 characters in 3.12 (`\'a\' * 4096` folds; `\'a\' * 4097` is computed at runtime — verified: `is` gives True vs False in a script).',
    },
    {
      caption: 'Attribute names are identifiers too. `self.xcoord = 1` stores the **interned** `\'xcoord\'` as the key in the instance `__dict__`, so `key is name` is `True`. Every `obj.xcoord` lookup can match by pointer.',
      notes: 'Verified on CPython 3.12.3. This is why attribute and global-name lookups are fast: the lookup key and the stored key are usually the same interned object.',
    },
    {
      caption: 'So: names and identifier-like literals are interned; other strings may or may not share depending on compilation. In 3.12 every interned string is **immortal**. The exact rules have changed across versions — another reason never to test strings with `is`.',
      notes: 'Interned strings became immortal in 3.12 (PEP 683). In 3.13, `sys.intern` can produce mortal interned strings again (observed: refcount 2 on 3.13 vs 4294967295 on 3.12). Historically the set of auto-interned literals has also changed.',
    },
  ],
  Scene,
});
