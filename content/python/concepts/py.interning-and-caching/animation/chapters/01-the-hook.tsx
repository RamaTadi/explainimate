'use client';
import { Box, Callout, CodeBlock, Dim, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const REPL = `>>> a = 256
>>> b = 256
>>> a is b
True
>>> a = 257
>>> b = 257
>>> a is b
False
>>> a == b
True`;

const SCRIPT = `a = 257
b = 257
print(a is b)   # True`;

function Scene() {
  const c = useLessonClock();
  const reveal = c.pick({ 0: 2, 1: 4, 2: 6, 3: 8, 4: 10 });
  const big = c.at(2);
  const showMem = c.during(1, 5);
  return (
    <>
      <SceneTitle sub="CPython 3.12 — interactive REPL">256 is 256, but 257 is not</SceneTitle>
      <Dim when={c.at(6)} to={0.35}>
        <CodeBlock
          x={60}
          y={150}
          w={420}
          lineH={40}
          title="python3.12 (REPL)"
          code={REPL}
          reveal={reveal}
          highlight={c.pick({ 0: [1, 2], 1: [3, 4], 2: [5, 6], 3: [7, 8], 4: [9, 10], 5: [] })}
          highlightTone={c.during(3, 3) ? 'danger' : 'accent'}
        />
      </Dim>
      <Memory
        show={showMem}
        top={190}
        frameX={530}
        frameW={210}
        frames={[{ id: 'g', name: '__main__ globals', vars: [{ name: 'a', ref: big ? 'x1' : 's' }, { name: 'b', ref: big ? (c.at(3) ? 'x2' : 'x1') : 's', tone: c.at(3) ? 'accent' : undefined }] }]}
        objects={
          big
            ? [
                { id: 'x1', x: 875, y: 250, type: 'int', value: '257', w: 170 },
                ...(c.at(3) ? [{ id: 'x2', x: 875, y: 370, type: 'int', value: '257', w: 170, tone: 'accent' as const }] : []),
              ]
            : [{ id: 's', x: 875, y: 270, type: 'int', value: '256', w: 170, tone: c.at(1) ? ('accent' as const) : undefined }]
        }
      />
      <Label x={745} y={470} size="sm" tone="muted" show={c.during(1, 1)}>
        two names → one object
      </Label>
      <Label x={745} y={470} size="sm" tone="danger" show={c.during(3, 3)}>
        two names → two objects
      </Label>
      <Label x={745} y={470} size="sm" tone="muted" show={c.during(4, 5)} wrap={400}>
        same value (==), different identity (is)
      </Label>
      <Callout show={c.during(5, 5)} at={[740, 590]} target={[745, 490]} width={420} text="a is b  ⇔  id(a) == id(b): in CPython, the same memory address." />
      <CodeBlock x={540} y={170} w={420} lineH={40} title="demo.py (run as a script)" code={SCRIPT} show={c.at(6)} highlight={c.during(6, 6) ? [3] : []} />
      <Label x={750} y={410} size="sm" tone="accent" show={c.during(6, 6)} wrap={400}>
        Same lines in a file print True.
      </Label>
      <Box x={190} y={640} w={270} h={76} label="small-int cache" sub="chapter 2" tone="accent" fill="soft" show={c.at(7)} />
      <Box x={500} y={640} w={270} h={76} label="constant merging" sub="chapter 3" tone="info" fill="soft" show={c.at(7)} delay={0.12} />
      <Box x={810} y={640} w={270} h={76} label="string interning" sub="chapters 4–5" tone="success" fill="soft" show={c.at(7)} delay={0.24} />
    </>
  );
}

export default defineChapter({
  title: '256 is 256, but 257 is not',
  steps: [
    { caption: 'Open a CPython 3.12 REPL and bind two names, `a` and `b`, to `256` in two separate statements.' },
    { caption: '`a is b` asks: do both names refer to the **same object**? For 256 the answer is `True` — one int object, two references to it.' },
    {
      caption: 'Now do exactly the same with `257`: two statements, two bindings, same value.',
      checkpoint: {
        prompt: 'In the REPL, after `a = 257` and `b = 257` on separate lines, what does `a is b` print?',
        options: ['True — same value, so same object', 'False', 'It raises a SyntaxError'],
        answer: 1,
        explanation: 'False. 257 is outside CPython’s small-int cache, and each REPL input is compiled separately, so each line created its own 257 object.',
      },
    },
    {
      caption: '`False`. There are now **two** int objects that both hold 257. Nothing about the value changed — only whether CPython chose to reuse an object.',
      duration: 8000,
    },
    { caption: '`a == b` is still `True`. `==` compares **values** (it calls `__eq__`); `is` compares **identity**. Equal values do not have to be the same object.' },
    {
      caption: 'Identity means the same object. In CPython, `id()` is the object’s memory address, so `a is b` is the same test as `id(a) == id(b)` — a pointer comparison that cannot be overridden.',
      notes: 'Language reference, “Comparisons”: `x is y` is true if and only if x and y are the same object. `id()` returning the address is documented as a CPython implementation detail.',
    },
    {
      caption: 'Now the twist: save the same lines in a file and run it as a script. It prints `True` — even for 257.',
      checkpoint: {
        prompt: 'Same Python version, same lines. Why could a script give a different answer from the REPL?',
        explanation: 'The REPL compiles each input separately; a script is compiled as one unit, and the compiler shares equal constants within one compilation. Chapter 3 shows exactly how.',
      },
      notes: 'Verified on CPython 3.12.3: separate REPL lines → False; the same lines as a script → True.',
    },
    {
      caption: 'Three CPython mechanisms explain every surprise in this lesson: the **small-int cache**, **constant merging** by the compiler, and **string interning**. None of them is a language guarantee — they are CPython 3.12 implementation details.',
      notes: 'Other implementations differ. PyPy, for example, makes `is` on equal ints behave by value. Never write code that depends on any of these caches.',
    },
  ],
  Scene,
});
