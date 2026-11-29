'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const WARN = `$ python3.12 -c "x = 1; print(x is 257)"
<string>:1: SyntaxWarning: "is" with 'int'
  literal. Did you mean "=="?
False`;

const bug = (last: string) => `def same_user(a_id, b_id):
    return a_id is b_id        # BUG

same_user(42, 42)                      # True
same_user(int('1001'), int('1001'))    # ${last}`;

const RIGHT_USES: { label: string; sub: string; x: number; y: number }[] = [
  { label: 'x is None', sub: 'the canonical use (PEP 8)', x: 190, y: 300 },
  { label: 'r is NotImplemented', sub: 'other singletons: Ellipsis', x: 500, y: 300 },
  { label: 'v is _MISSING', sub: '_MISSING = object()', x: 810, y: 300 },
  { label: 'type(x) is int', sub: 'exact type check', x: 190, y: 450 },
  { label: 'a is b', sub: 'deliberate aliasing check', x: 500, y: 450 },
  { label: 'x == 257', sub: 'everything else: values', x: 810, y: 450 },
];

function Scene() {
  const c = useLessonClock();
  const mode = c.pick({ 0: 'table', 1: 'warn', 2: 'bug', 4: 'right', 5: 'impl', 6: 'answer' });
  return (
    <>
      <SceneTitle sub="identity is not equality — the caches are CPython details">Never use “is” for values</SceneTitle>

      <Table
        x={70}
        y={160}
        colW={[660, 200]}
        rowH={56}
        columns={['equal values, CPython 3.12', 'is']}
        rows={[
          ["int('256') is int('256')", 'True'],
          ["int('257') is int('257')", 'False'],
          ['257 literals, separate REPL inputs', 'False'],
          ['257 literals, one script', 'True'],
          ["'hello_world' literals", 'True'],
          ["''.join(…) vs equal literal", 'False'],
        ]}
        highlightRows={{ 1: 'danger', 2: 'danger', 5: 'danger' }}
        show={mode === 'table'}
      />
      <Label x={500} y={630} size="sm" tone="muted" wrap={840} show={mode === 'table'}>
        Same kind of question, different answers: range, compilation unit, how the object was made.
      </Label>

      <CodeBlock x={60} y={160} w={880} lineH={44} lang="text" title="terminal" code={WARN} show={mode === 'warn'} highlight={[2, 3]} highlightTone="warning" />
      <Label x={500} y={480} size="sm" tone="muted" wrap={840} show={mode === 'warn'}>
        3.8–3.11 wording: "is" with a literal. With -W error it becomes a SyntaxError.
      </Label>

      <CodeBlock
        x={60}
        y={160}
        w={860}
        lineH={44}
        code={bug(c.at(3) ? 'False' : '?')}
        show={mode === 'bug'}
        highlight={c.pick({ 2: [2, 5], 3: [5] })}
        highlightTone={c.at(3) ? 'danger' : 'accent'}
        focus
      />
      <Label x={500} y={460} size="sm" tone="muted" wrap={840} show={mode === 'bug' && c.during(2, 2)}>
        No warning: there is no literal on the is line, so the compiler cannot help.
      </Label>
      <Box x={500} y={540} w={720} h={90} label="return a_id == b_id" sub="the fix: compare values" mono labelSize="md" tone="success" fill="soft" glow show={mode === 'bug' && c.at(3)} />

      {RIGHT_USES.map((u, i) => (
        <Box key={u.label} x={u.x} y={u.y} w={280} h={100} label={u.label} sub={u.sub} mono labelSize="sm" tone={i === 5 ? 'accent' : 'success'} fill="soft" show={mode === 'right'} delay={i * 0.08} />
      ))}
      <Label x={500} y={600} size="sm" tone="muted" wrap={840} show={mode === 'right'}>
        is is right when identity is the question: guaranteed singletons, sentinels you created, or “is this the very same object?”
      </Label>

      <Box x={300} y={330} w={380} h={120} label="CPython 3.12" sub="caches −5..256, merges constants, interns names" labelSize="sm" show={mode === 'impl'} />
      <Box x={700} y={330} w={380} h={120} label="other implementations" sub="different (or no) caching rules" labelSize="sm" tone="info" fill="soft" show={mode === 'impl'} delay={0.12} />
      <Label x={500} y={520} size="sm" tone="muted" wrap={840} show={mode === 'impl'}>
        The language only promises that is means “same object”. Which equal values share an object is unspecified.
      </Label>

      <Label x={500} y={330} size="lg" weight={650} wrap={860} show={mode === 'answer'}>
        is tests identity, not value.
      </Label>
      <Label x={500} y={450} size="sm" tone="muted" wrap={840} show={mode === 'answer'}>
        CPython shares small ints (−5..256), merged constants and interned strings — an implementation detail.
      </Label>
      <Label x={500} y={550} size="md" tone="accent" weight={600} wrap={840} show={mode === 'answer'}>
        Use == for values; reserve is for None and other singletons.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Never use `is` for values',
  steps: [
    {
      caption: 'Put the whole lesson in one table. Every row compares **equal** values, yet `is` flips between `True` and `False` depending on value range, compilation unit and how the object was made.',
      notes: 'Every row verified with python3.12 (3.12.3), REPL rows via `python3.12 -i` reading separate lines, script rows as a file.',
    },
    {
      caption: 'CPython itself warns you. Since **3.8**, using `is` or `is not` with a literal emits a `SyntaxWarning` at compile time. In 3.12 the message names the type: `"is" with \'int\' literal. Did you mean "=="?`',
      notes: 'Verified: python3.11 prints `"is" with a literal`; python3.12 prints `"is" with \'int\' literal`. `-W error` turns it into a SyntaxError. The terminal text is wrapped onto two lines for display. The check also covers str, bytes, tuple and other literals.',
    },
    {
      caption: 'The real bugs hide where no literal appears. `same_user` uses `is` on two ids. The test suite uses small ids and passes.',
      checkpoint: {
        prompt: 'Production ids come from the database, e.g. `int(\'1001\')`. What does `same_user(int(\'1001\'), int(\'1001\'))` return?',
        options: ['True', 'False', 'It raises a SyntaxWarning at runtime'],
        answer: 1,
        explanation: '1001 is outside the small-int cache and each value is built at runtime, so they are two objects. Tests passed only because 42 is cached.',
      },
    },
    {
      caption: '`False` — two equal ids, two objects. Tests passed only because 42 lives in the small-int cache. The fix is one character pair: `==`.',
      duration: 7500,
    },
    {
      caption: 'Where `is` **is** right: guaranteed singletons like `None` (PEP 8: `x is None`, never `x == None`, since `__eq__` can be overridden), `NotImplemented`, `Ellipsis`, sentinels you created with `object()`, exact type checks, and deliberate “same object?” questions.',
      notes: 'PEP 8 also advises against `if flag is True:` / `== True` — just write `if flag:`. `True`/`False` are singletons, so `is` is technically exact, but it is rarely what you mean.',
    },
    {
      caption: 'And remember the scope: everything in this lesson is **CPython 3.12**. Other implementations and other versions choose differently; the language only promises that `is` means “the same object”.',
      notes: 'For example, PyPy documents that `is` on equal ints/floats behaves by value (they have no stable identity there). The CPython small-int range, folding limits and interning rules are all unspecified by the language reference.',
    },
    {
      caption: 'The interview answer: **`is` tests identity, not value.** CPython happens to share small ints (−5..256), merged constants and interned strings, but that is an implementation detail — compare values with `==` and reserve `is` for `None` and other singletons.',
      duration: 9000,
    },
  ],
  Scene,
});
