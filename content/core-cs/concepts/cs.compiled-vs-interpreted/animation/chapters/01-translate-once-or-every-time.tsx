'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   compiler lane accent · interpreter lane info · source code ink
 *   machine code success · work in flight warning · errors danger
 */

const SRC = `x = 2
y = x * 10
prnt(y)`;

const L = 270; // compiler lane centre
const R = 730; // interpreter lane centre

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 5;
  const typo = s === 4;
  const compileSide = s >= 1 && s <= 4;
  const interpSide = s >= 3 && s <= 4;

  return (
    <>
      <SceneTitle sub="translate once ahead, or every time as it runs">Compiler vs interpreter</SceneTitle>

      <Swimlane show={lanes} x={40} y={135} w={460} h={590} title="compiled" tone="accent" active={s === 1 || s === 2} dim={s === 3} />
      <Swimlane show={lanes} x={500} y={135} w={460} h={590} title="interpreted" tone="info" active={s === 3} dim={s === 1 || s === 2} />

      {/* the same source on both sides */}
      <CodeBlock show={lanes} x={L - 150} y={190} w={300} lineH={34} size="xs" code={SRC} highlight={typo ? [3] : []} highlightTone="danger" />
      <CodeBlock show={lanes} x={R - 150} y={190} w={300} lineH={34} size="xs" code={SRC} highlight={c.pick<number[]>({ 0: [], 3: [1, 2], 4: [3], 5: [] })} highlightTone={typo ? 'danger' : 'info'} />

      {/* compiled lane */}
      <Box show={compileSide} x={L} y={400} w={240} h={70} label="compiler" sub="whole program, once" tone="accent" fill="soft" glow={s === 1} />
      <Box show={compileSide && !typo} x={L} y={520} w={260} h={64} label="program file" sub={s === 2 ? 'machine code, ready' : 'machine code'} tone="success" fill="soft" delay={s === 1 ? 1.2 : 0} />
      <Label show={typo} x={L} y={520} size="sm" tone="danger" wrap={380} delay={1}>
        build fails: nothing runs at all
      </Label>
      <NetNode show={lanes} kind="cpu" x={L} y={630} size={90} label="CPU" />

      {/* interpreted lane */}
      <Box show={interpSide} x={R} y={420} w={260} h={90} label="interpreter" sub="reads a line, does it" tone="info" fill="soft" glow={s === 3} glowTone="info" />
      <Label show={typo} x={R} y={530} size="sm" tone="danger" wrap={380} delay={2}>
        lines 1 and 2 ran, then error on line 3
      </Label>
      <NetNode show={lanes} kind="cpu" x={R} y={630} size={90} label="CPU" />

      {s === 1 && <Travel key="c1" path={[[L, 300], [L, 362]]} label="source" size="xs" tone="warning" absorb duration={0.8} />}
      {s === 2 && <Travel key="r1" path={[[L, 555], [L, 582]]} label="run 1" size="xs" tone="success" absorb duration={0.6} />}
      {s === 2 && <Travel key="r2" path={[[L, 555], [L, 582]]} label="run 2" size="xs" tone="success" absorb duration={0.6} delay={1.2} />}
      {s === 3 && <Travel key="i1" path={[[R, 300], [R, 372]]} label="line 1" size="xs" tone="warning" absorb duration={0.7} />}
      {s === 3 && <Travel key="i2" path={[[R, 300], [R, 372]]} label="line 2" size="xs" tone="warning" absorb duration={0.7} delay={1.4} />}
      {s === 3 && <Travel key="i3" path={[[R, 466], [R, 582]]} label="do it" size="xs" tone="warning" absorb duration={0.7} delay={0.8} />}
      {s === 3 && <Travel key="i4" path={[[R, 466], [R, 582]]} label="do it" size="xs" tone="warning" absorb duration={0.7} delay={2.2} />}

      {/* trade-offs */}
      {['+ fast every run', '+ many errors caught early', '− rebuild after each change', '− one build per kind of machine'].map((t, i) => (
        <Label key={t} show={s === 5} x={L} y={380 + i * 48} size="sm" tone={t.startsWith('+') ? 'success' : 'danger'} delay={i * 0.3}>
          {t}
        </Label>
      ))}
      {['+ starts at once', '+ same file runs anywhere', '− slower: translates as it goes', '− errors show up late'].map((t, i) => (
        <Label key={t} show={s === 5} x={R} y={380 + i * 48} size="sm" tone={t.startsWith('+') ? 'success' : 'danger'} delay={1.2 + i * 0.3}>
          {t}
        </Label>
      ))}

      {/* hybrids */}
      <Box show={s >= 6} x={160} y={330} w={210} h={90} label="source" sub="Java, Python" tone="ink" fill="surface" />
      <Box show={s >= 6} x={450} y={330} w={210} h={90} label="bytecode" sub="for a virtual machine" tone="accent" fill="soft" delay={0.6} />
      <Box show={s >= 6} x={760} y={330} w={260} h={90} label="virtual machine" sub="runs the bytecode" tone="info" fill="soft" delay={1.2} />
      {s === 6 && <Travel key="h1" path={[[265, 330], [345, 330]]} label="compile" size="xs" tone="warning" duration={0.6} absorb />}
      {s === 6 && <Travel key="h2" path={[[555, 330], [630, 330]]} label="run" size="xs" tone="warning" duration={0.6} delay={0.9} absorb />}
      <Label show={s >= 6} x={500} y={480} size="sm" tone="muted" wrap={760} delay={1.6}>
        many languages do both: compile to bytecode, then a virtual machine interprets it (Java also compiles hot code to machine code)
      </Label>
      <Label show={s === 7} x={500} y={600} size="sm" tone="ink" wrap={760}>
        &quot;compiled&quot; or &quot;interpreted&quot; describes how a language is usually run, not the language itself
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Translate once, or every time',
  steps: [
    { caption: 'A **CPU** (the chip that runs programs) only understands **machine code**: very simple numbered instructions. The code we write must be translated. There are two basic ways to do it.', duration: 11000 },
    { caption: 'A **compiler** translates the whole program ahead of time, once, into a file of machine code. This step is called compiling, or building. C, C++, Go and Rust usually work this way.', duration: 11000 },
    { caption: 'To run the program, the CPU runs that file directly. Run it again tomorrow: no translation is needed, so it starts at full speed every time.', duration: 9500 },
    { caption: 'An **interpreter** is a program that reads your source code and carries out each line as it goes. There is no machine-code file: the translating happens again on every run.', duration: 11000 },
    {
      caption: 'Line 3 has a typo: `prnt`. The compiler checks the whole program first, so the build fails and **nothing runs**. The interpreter runs lines 1 and 2, and only fails when it **reaches** line 3.',
      duration: 13000,
      checkpoint: {
        prompt: 'Line 3 calls prnt, a name that does not exist. When does each approach report the error?',
        options: ['Both report it before running anything', 'Compiler: before anything runs. Interpreter: only when line 3 is reached', 'Both report it only when line 3 runs'],
        answer: 1,
        explanation: 'A compiler translates and checks the whole program before it can run. An interpreter only looks at a line when it gets to it, so lines 1 and 2 have already run.',
      },
    },
    { caption: 'The trade-off. Compiled code runs fast and many mistakes are caught before it runs, but you rebuild after each change and for each kind of machine. Interpreted code starts at once and the same file runs anywhere the interpreter exists, but runs slower.', duration: 14000 },
    { caption: 'Many languages mix both. Java and Python first compile source into **bytecode**, compact instructions for a **virtual machine** (a program that acts like a simple CPU), and then that virtual machine runs it. Java also compiles busy code to machine code while running.', duration: 14000 },
    { caption: 'Interview answer: a compiler translates the whole program to machine code before it runs; an interpreter executes the source as it goes, translating every run. Is Java compiled or interpreted? Both: compiled to bytecode, then run by a virtual machine.', duration: 13000 },
  ],
  Scene,
});
