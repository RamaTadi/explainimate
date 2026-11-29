'use client';
import { Box, Callout, Cells, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const A = `i = 'outer'
sq = [i * i for i in range(4)]
print(i, sq)   # outer [0, 1, 4, 9]
for i in range(4):
    pass
print(i)       # 3`;

const B = `def f():
    i = 'outer'
    sq = [i * i for i in range(4)]
    return i   # 'outer'`;

const DIS311 = `LOAD_CONST    <code <listcomp>>
MAKE_FUNCTION 0
LOAD_GLOBAL   range … GET_ITER
CALL          0     # call it
STORE_FAST    1 (sq)`;

const DIS312 = `GET_ITER
LOAD_FAST_AND_CLEAR 0 (i)  # save
BUILD_LIST    0
FOR_ITER      … END_FOR
  STORE_FAST  0 (i)
  LIST_APPEND 2
STORE_FAST    1 (sq)
STORE_FAST    0 (i)  # restore`;

const C = `def f():
    vals = [last := i * 2 for i in range(3)]
    return vals, last   # ([0, 2, 4], 4)`;

const D = `fs = [lambda: j for j in range(3)]
print([f() for f in fs])   # [2, 2, 2]

fs = [lambda j=j: j for j in range(3)]
print([f() for f in fs])   # [0, 1, 2]`;

function Scene() {
  const c = useLessonClock();
  const v = c.pick({ 0: 'A', 2: 'B', 5: 'T', 6: 'C', 7: 'D', 8: 'S' });
  const code = { A, B, C, D, T: '', S: '' }[v] ?? '';
  const hl = c.pick<number[]>({ 0: [1, 2, 3], 1: [4, 5, 6], 2: [3], 3: [3, 4], 4: [3, 4], 5: [], 6: [2, 3], 7: [1, 2], 8: [] });
  const wide = v === 'C' || v === 'D';
  const dis = c.at(4) ? DIS312 : DIS311;
  return (
    <>
      <SceneTitle sub="a scope of their own; inlined in 3.12 (PEP 709)">Comprehensions and loops</SceneTitle>
      {(v === 'A' || v === 'B' || wide) && <CodeBlock x={40} y={150} w={wide ? 920 : 480} size="xs" lineH={36} code={code} highlight={hl} focus={hl.length > 0} />}

      {v === 'A' && (
        <>
          <Box x={760} y={260} w={360} h={90} label={c.at(1) ? 'i → 3' : "i → 'outer'"} sub={c.at(1) ? 'the for loop rebinds the global' : 'comprehension i stayed inside'} mono labelSize="sm" tag="module globals" tone={c.at(1) ? 'warning' : 'success'} />
          <Label x={760} y={390} size="sm" tone="muted" wrap={380}>
            {c.at(1) ? 'Loops do not create a scope.' : 'Comprehensions do (since Python 3).'}
          </Label>
        </>
      )}

      {v === 'B' && (
        <>
          <CodeBlock x={540} y={150} w={440} size="xs" lineH={32} lang="text" code={dis} title={c.at(4) ? 'dis 3.12 (simplified)' : 'dis 3.11 (simplified)'} highlight={c.at(4) ? [2, 8] : [1, 4]} highlightTone={c.at(4) ? 'success' : 'accent'} />
          <Label x={270} y={380} size="sm" tone="muted" wrap={440} show={c.during(2, 3)}>
            {'≤ 3.11: a hidden function <listcomp> is built and called with the iterator, so its i lives in its own frame.'}
          </Label>
          <Cells x={70} y={560} cell={140} gap={16} values={["'outer'", '0 … 3', "'outer'"]} highlight={{ 0: 'muted', 1: 'accent', 2: 'success' }} show={c.at(4)} mono />
          <Label x={140} y={620} size="xs" tone="faint" show={c.at(4)}>
            saved
          </Label>
          <Label x={296} y={620} size="xs" tone="faint" show={c.at(4)}>
            loop uses slot
          </Label>
          <Label x={452} y={620} size="xs" tone="faint" show={c.at(4)}>
            restored
          </Label>
          <Label x={270} y={680} size="sm" tone="success" show={c.at(4)}>
            same slot, same semantics, no call
          </Label>
        </>
      )}

      {v === 'T' && (
        <Table
          x={50}
          y={180}
          colW={[340, 270, 290]}
          rowH={64}
          columns={['', '3.11 and earlier', '3.12 (PEP 709)']}
          rows={[
            ['list/dict/set comprehension', 'hidden function call', 'inlined, no call'],
            ['loop variable leaks?', 'no', 'no'],
            ['locals() inside it', 'only its own names', 'also outer locals'],
            ['traceback frame', '<listcomp> frame', 'no extra frame'],
            ['generator expression', 'own frame', 'own frame (not inlined)'],
          ]}
          highlightRows={{ 1: 'success' }}
        />
      )}

      {v === 'C' && (
        <Label x={500} y={420} size="sm" tone="muted" wrap={860}>
          A walrus inside a comprehension binds in the containing function, so last survives the comprehension. The loop variable i does not.
        </Label>
      )}
      {v === 'D' && (
        <>
          <Box x={300} y={500} w={420} h={100} label="one variable j, read at call time" sub="every lambda sees its final value, 2" labelSize="sm" tone="danger" fill="soft" />
          <Box x={720} y={500} w={360} h={100} label="j=j: default argument" sub="evaluated when each lambda is made" labelSize="sm" tone="success" fill="soft" />
          <Label x={500} y={610} size="xs" tone="faint">
            Closures and late binding in depth: py.decorators-and-closures
          </Label>
        </>
      )}
      <Callout at={[500, 420]} text="Comprehensions and generator expressions get their own scope, so their loop variable stays inside. for, while, if and with do not. 3.12 inlining is an optimization, not a semantic change." show={v === 'S'} width={860} />
    </>
  );
}

export default defineChapter({
  title: 'Comprehensions and loops',
  steps: [
    { caption: 'A comprehension has **its own scope**. The `i` inside `[i * i for i in range(4)]` is not the module\'s `i`, which is still `\'outer\'` afterwards.' },
    { caption: 'A `for` statement is different: it is a block, not a scope. Its target rebinds the surrounding `i`, which is left at the last value, `3`.' },
    {
      caption: 'How did older Pythons keep the comprehension\'s `i` separate? Up to 3.11 the compiler turned it into a **hidden function** `<listcomp>`, built and called on the spot. Its `i` lived in that function\'s frame.',
      duration: 8000,
      notes: 'Verified with python3.11 dis: LOAD_CONST <code object <listcomp>>, MAKE_FUNCTION 0, … CALL 0. The iterator is passed as the implicit argument named .0.',
    },
    {
      caption: '3.12 **inlines** list, dict and set comprehensions into the enclosing function (PEP 709): no hidden function, no extra call. Same slot table as `f`.',
      checkpoint: {
        prompt: 'In 3.12 the comprehension\'s `i` shares `f`\'s frame. After the comprehension, what does `f` return?',
        options: ["'outer' — the comprehension's i is still isolated", '3 — the loop variable now leaks', 'UnboundLocalError'],
        answer: 0,
        explanation: 'PEP 709 keeps the semantics: the inlined code saves the outer value of i before the loop and restores it after.',
      },
    },
    {
      caption: '`\'outer\'`. The inlined code runs `LOAD_FAST_AND_CLEAR` to **save** the outer `i` and empty the slot, loops using that slot, then `STORE_FAST` **restores** it. Isolation without a function call.',
      duration: 9000,
      notes: 'From python3.12 dis(f): LOAD_FAST_AND_CLEAR 0 (i) … STORE_FAST 0 (i) after END_FOR; an exception handler also restores it. PEP 709 reports comprehensions up to ~2x faster in a microbenchmark; real-world gains are smaller.',
    },
    {
      caption: 'Visible differences are small: no extra frame in tracebacks, and `locals()` inside a comprehension now includes the outer function\'s locals. **Generator expressions** are not inlined; they still run lazily in their own frame.',
      duration: 8500,
      notes: 'Verified on 3.12: [locals() for _ in range(1)][0] inside a function with local a contains both "_" and "a"; in 3.11 only ".0" and "_". A module-level genexp still has its own <genexpr> code object.',
    },
    { caption: 'One deliberate leak: the walrus `:=` inside a comprehension binds in the **containing** scope. `last` is `4` after the comprehension; `i` is still private.' },
    { caption: 'Loops are where late binding bites. All three lambdas close over **one** variable `j` and read it when called, so they all return `2`. Binding a default, `lambda j=j: j`, captures each value: `[0, 1, 2]`.' },
    { caption: 'So: comprehensions and generator expressions are scopes; loops are not. And 3.12\'s inlining is a speed-up, not a change in what your names mean.' },
  ],
  Scene,
});
