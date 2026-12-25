'use client';
import { Arrow, Box, Label, Meter, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source ink · bytecode accent · interpreter info · JIT compiler warning
 *   machine code success · the cold method muted
 */

type M = { id: string; y: number; calls: Record<number, number>; count: Record<number, string> };
const METHODS: M[] = [
  { id: 'setup()', y: 420, calls: { 0: 0, 1: 0.04, 2: 0.04 }, count: { 0: '', 1: '1 call', 2: '1 call' } },
  { id: 'add()', y: 530, calls: { 0: 0, 1: 0.35, 2: 1 }, count: { 0: '', 1: 'many calls', 2: 'hot!' } },
];
const THRESHOLD_X = 250 + 0.6 * 300;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const jvm = s >= 1 && s <= 5;
  const addCompiled = s >= 3;

  return (
    <>
      <SceneTitle sub="interpret first, compile the hot parts while running">JIT compilation</SceneTitle>

      {/* ahead of time: source to bytecode */}
      <Box x={120} y={195} w={170} h={70} label="Main.java" sub="source" labelSize="sm" mono tone="ink" fill="surface" />
      <Box x={350} y={195} w={150} h={70} label="javac" sub="compiler" labelSize="sm" mono tone="ink" fill="none" />
      <Box x={600} y={195} w={210} h={70} label="bytecode" sub="Main.class" labelSize="sm" tone="accent" fill="soft" glow={s === 0} />
      <Arrow from={[205, 195]} to={[275, 195]} tone="faint" />
      <Arrow from={[425, 195]} to={[495, 195]} tone="faint" />
      <Label show={s === 0} x={840} y={195} size="xs" tone="muted" wrap={220}>
        runs on any machine that has a JVM
      </Label>
      {s === 0 && <Travel key="b" path={[[205, 235], [600, 235]]} label="compile once" size="xs" tone="accent" duration={1.2} absorb />}

      {/* the JVM at run time */}
      <Box show={jvm} x={500} y={500} w={920} h={400} tone="info" fill="none" dashed tag="JVM (Java virtual machine), while the program runs" />
      <Arrow show={jvm} from={[680, 232]} to={[680, 296]} tone="accent" />

      {METHODS.map((m) => {
        const hot = m.id === 'add()';
        const compiled = hot && addCompiled;
        return (
          <g key={m.id}>
            <Label show={jvm} x={90} y={m.y} size="sm" mono anchor="start" tone={hot ? 'ink' : 'muted'}>
              {m.id}
            </Label>
            <Meter show={jvm} x={250} y={m.y - 8} w={300} value={c.pick(m.calls)} tone={hot ? (s >= 2 ? 'warning' : 'info') : 'muted'} valueLabel={c.pick(m.count)} duration={s === 1 ? 2 : 1} />
            <Box show={jvm} x={740} y={m.y} w={240} h={66} label={compiled ? 'machine code' : 'interpreted'} sub={compiled ? 'runs directly on CPU' : 'one instruction at a time'} labelSize="sm" tone={compiled ? 'success' : hot ? 'info' : 'muted'} fill="soft" glow={compiled && s === 3} glowTone="success" delay={hot && s === 3 ? 1.6 : 0} />
          </g>
        );
      })}
      <Arrow show={s >= 2 && s <= 5} from={[THRESHOLD_X, 360]} to={[THRESHOLD_X, 580]} head="none" dashed tone="warning" />
      <Label show={s >= 2 && s <= 5} x={THRESHOLD_X} y={345} size="xs" tone="warning">
        hot threshold (illustrative)
      </Label>

      <Box show={s >= 3 && s <= 5} x={400} y={640} w={220} h={64} label="JIT compiler" labelSize="sm" tone="warning" fill="soft" glow={s === 3} glowTone="warning" />
      {s === 3 && <Travel key="toJit" path={[[560, 530], [590, 530], [590, 640], [512, 640]]} label="add bytecode" size="xs" tone="accent" duration={0.8} absorb />}
      {s === 3 && <Travel key="fromJit" path={[[512, 655], [740, 655], [740, 565]]} label="machine code" size="xs" tone="success" duration={0.9} delay={0.9} absorb />}
      {s === 4 && <Travel key="fast1" path={[[880, 530], [940, 530]]} label="call" size="xs" tone="success" duration={0.25} />}
      {s === 4 && <Travel key="fast2" path={[[880, 530], [940, 530]]} label="call" size="xs" tone="success" duration={0.25} delay={0.5} />}
      {s === 4 && <Travel key="slow" path={[[880, 420], [940, 420]]} label="call" size="xs" tone="muted" duration={1.2} />}

      <Meter show={s === 5} x={640} y={640} w={280} value={1} tone="success" label="speed over time" valueLabel="warm" duration={3} />
      <Label show={s === 5} x={780} y={680} size="xs" tone="muted">
        slow at start, fast once warmed up
      </Label>

      {/* the summary */}
      <Box show={s === 6} x={500} y={360} w={760} h={80} label="Java: compiled to bytecode ahead of time" labelSize="sm" tone="accent" fill="soft" />
      <Box show={s === 6} x={500} y={470} w={760} h={80} label="then interpreted, and hot code JIT-compiled to machine code" labelSize="sm" tone="success" fill="soft" delay={0.6} />
      <Label show={s === 6} x={500} y={580} size="sm" tone="muted" wrap={760} delay={1.2}>
        JavaScript engines in browsers work the same way
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Hot code gets compiled',
  steps: [
    { caption: 'Java is compiled ahead of time, but not to machine code. The `javac` compiler turns source into **bytecode**: compact instructions for the **JVM** (Java virtual machine), a program that acts like a CPU. The same bytecode runs on any machine that has a JVM.', duration: 13000 },
    { caption: 'When the program starts, the JVM **interprets** the bytecode: it reads each instruction and carries it out. That starts at once, but is slower than running machine code. Meanwhile the JVM counts how often each method is called.', duration: 12000 },
    { caption: '`setup()` ran once. `add()` runs inside a loop and its count shoots past a limit: it is **hot**. A small part of a program usually does most of the work, so that is where speed matters.', duration: 11000 },
    {
      caption: 'The **JIT** (just-in-time) compiler compiles the hot method into real machine code while the program keeps running, and keeps the result in memory.',
      duration: 12000,
      checkpoint: {
        prompt: 'setup() ran once; add() has run thousands of times. Which one will the JIT compiler turn into machine code?',
        options: ['setup()', 'add()', 'Both, right at start-up'],
        answer: 1,
        explanation: 'Compiling costs time, so the JVM spends it only on hot code, where it pays back on every later call.',
      },
    },
    { caption: 'From now on every call to `add()` runs the machine code directly on the CPU: fast. `setup()` stays interpreted, because compiling code that runs once would cost more than it saves.', duration: 11000 },
    { caption: 'So a JIT program **warms up**: slower at first, then faster as hot code is compiled. A JIT also sees how the program really behaves, such as which branches are taken, and can tune the machine code for that.', duration: 12500 },
    { caption: 'Interview answer: is Java compiled or interpreted? Both. It is compiled to bytecode ahead of time; the JVM interprets that bytecode and its JIT compiler turns frequently run code into machine code at run time.', duration: 12000 },
  ],
  Scene,
});
