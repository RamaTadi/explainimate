'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const part = c.pick({ 0: 'ints', 3: 'immortal', 5: 'rule' });
  return (
    <>
      <SceneTitle sub="== asks “equal?”; is asks “same object?”">Identity traps: `is`, small ints, immortals</SceneTitle>
      {part === 'ints' && (
        <>
          <CodeBlock x={60} y={150} w={620} code={`a = 256; b = 256\na is b        # True\nx = int("257"); y = int("257")\nx is y        # False\nx == y        # True`} highlight={c.pick({ 0: [1, 2], 1: [3, 4], 2: [5] })} focus />
          <Box x={830} y={260} w={240} h={100} label="cache: −5 … 256" sub="preallocated ints" mono labelSize="sm" tone="info" fill="soft" />
          <Label x={830} y={420} size="sm" tone="muted" wrap={260} show={c.at(1)}>
            257 is built fresh each time it is computed at runtime
          </Label>
        </>
      )}
      {part === 'immortal' && (
        <>
          <Box x={500} y={300} w={560} h={120} label="None · True · False · small ints · …" sub="immortal objects (PEP 683, Python 3.12)" labelSize="sm" tone="accent" fill="soft" glow />
          <Label x={500} y={460} size="sm" tone="muted" wrap={800}>
            Their refcount is pinned to a special value: incref/decref don’t change it and they are never deallocated.
          </Label>
        </>
      )}
      {part === 'rule' && (
        <>
          <Box x={300} y={320} w={360} h={110} label="x is None" sub="identity — singletons only" mono tone="success" fill="soft" />
          <Box x={700} y={320} w={360} h={110} label="x == 257" sub="equality — everything else" mono tone="success" fill="soft" delay={0.1} />
          <Label x={500} y={480} size="sm" mono tone="danger" show={c.at(6)}>
            SyntaxWarning: "is" with a literal. Did you mean "=="?
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Identity traps: `is`, small ints, immortals',
  steps: [
    { caption: 'CPython **preallocates** the integers −5 through 256. Every `256` in your program is the very same object, so `a is b` is `True`.' },
    { caption: 'But `257` computed at runtime creates a new object each time: `x is y` is `False`, even though `x == y`.', notes: 'Constants inside the same compiled code object may be shared (e.g. `x = 257; y = 257` on one line in a script can give True). That is a compiler detail — never rely on it.' },
    { caption: '`is` compares **identity** (same object); `==` compares **value** (`__eq__`). Small-int caching makes `is` look like it works on numbers — until it doesn’t.' },
    { caption: 'Python 3.12 goes further: **immortal objects** (PEP 683). `None`, `True`, `False`, small ints and some interned strings get a fixed refcount and are never freed.' },
    {
      caption: 'Why? Every `Py_INCREF(None)` used to write to `None`’s header from every thread and process — cache-line and copy-on-write churn. Immortality removes those writes and paves the way for free-threading.',
      checkpoint: {
        prompt: 'In 3.12, what does `sys.getrefcount(None)` tell you?',
        options: ['The exact number of references to None', 'A huge sentinel value — None is immortal and its count no longer tracks references', 'Zero'],
        answer: 1,
        explanation: 'Immortal objects report a fixed, very large refcount; increfs and decrefs no longer change it.',
      },
    },
    { caption: 'The rule to state in interviews: use `is` only for **singletons** — `None`, `True`/`False`, sentinels you created. Use `==` for values.' },
    { caption: 'Python 3.8+ even warns: `x is 257` raises a `SyntaxWarning`. The model to keep: **names → references → objects; refcounting frees most garbage instantly; the generational gc cleans up cycles.**' },
  ],
  Scene,
});
