'use client';
import { Box, CodeBlock, Label, Pipeline, SceneTitle, Timeline, defineChapter, useLessonClock } from '@/lesson';
import type { PipelineStage, StageStatus, Tone } from '@/lesson';

const CODE = `total = 0
for i in range(10_000_000):
    total += i * i
print(total)`;

const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'Python is a language: rules for what code means. An implementation is a program that runs it.', tone: 'muted' },
  1: { text: 'CPython: the standard one, from python.org, written in C', tone: 'ink' },
  2: { text: 'it steps through the loop\'s bytecode, every time round', tone: 'muted' },
  3: { text: 'PyPy: another implementation of the same language', tone: 'info' },
  4: { text: 'JIT: hot code becomes machine code, the processor\'s own instructions', tone: 'accent' },
  5: { text: 'same output; different route, different speed', tone: 'success' },
  6: { text: 'PyPy costs: slower start, more memory, weaker support for C-based libraries', tone: 'warning' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = (running: boolean, done: boolean): StageStatus => (running ? 'running' : done ? 'done' : 'idle');
  const stages: PipelineStage[] = [
    { id: 'cb', label: 'bytecode', col: 0, row: 0, status: st(false, c.at(1)) },
    { id: 'cv', label: 'interpret', sub: 'step by step', col: 1, row: 0, status: st(s === 2, c.at(3)) },
    { id: 'co', label: 'output', sub: '3333…5000000', col: 2, row: 0, status: st(false, c.at(5)) },
    ...(c.at(3)
      ? ([
          { id: 'pb', label: 'bytecode', col: 0, row: 1, status: 'done' },
          { id: 'pj', label: 'JIT', sub: '→ machine code', col: 1, row: 1, status: st(s === 4, c.at(5)) },
          { id: 'po', label: 'output', sub: '3333…5000000', col: 2, row: 1, status: st(false, c.at(5)) },
        ] as PipelineStage[])
      : []),
  ];
  const edges: (readonly [string, string])[] = [
    ['cb', 'cv'],
    ['cv', 'co'],
    ...(c.at(3) ? ([['pb', 'pj'], ['pj', 'po']] as const) : []),
  ];
  return (
    <>
      <SceneTitle sub="one language, several programs that run it">Python implementations</SceneTitle>

      <CodeBlock x={30} y={145} w={450} lineH={34} code={CODE} lineNumbers={false} title="squares.py" />

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={740} y={230} size="sm" weight={620} tone={n.tone} wrap={430} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}

      <Box x={110} y={420} w={170} h={78} label="CPython" sub="written in C" labelSize="sm" tone="ink" show={c.at(1)} />
      <Box x={110} y={545} w={170} h={78} label="PyPy" sub="has a JIT" labelSize="sm" tone="info" show={c.at(3)} />
      <Pipeline stages={stages} edges={edges} x={240} y={420} colGap={250} rowGap={125} w={210} h={78} show={c.at(1)} />

      <Timeline
        x={40}
        y={642}
        w={920}
        laneH={46}
        labelW={150}
        domain={[0, 10]}
        lanes={[
          { id: 'c', label: 'CPython', segments: [{ start: 0, end: 9.5, tone: 'muted', label: 'interpreting' }] },
          {
            id: 'p',
            label: 'PyPy',
            segments: [
              { start: 0, end: 1.6, ghost: true, label: 'warm-up' },
              { start: 1.6, end: 3, tone: 'info', label: 'fast' },
            ],
          },
        ]}
        show={c.at(5)}
      />
      <Label x={960} y={618} size="xs" tone="faint" anchor="end" show={c.at(5)}>
        time (illustrative)
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Same code, different routes',
  steps: [
    { caption: '"Python" is the name of a **language**: the rules for what this code means. To run it you need a program that follows those rules, an **implementation** of Python.' },
    { caption: '**CPython** is the standard implementation, the one from python.org, written in the C language. It compiles the file to bytecode, then a virtual machine loop interprets it.' },
    { caption: 'For this loop, CPython steps through the same few bytecode instructions **ten million times**, one at a time.' },
    {
      caption: '**PyPy** is another implementation of the same language. It also starts from bytecode, but it watches which code runs over and over.',
      checkpoint: {
        prompt: 'PyPy sees that the loop body runs millions of times. What does it do?',
        options: ['Skips most of the iterations', 'Translates that loop into machine code and runs it directly', 'Hands it to CPython'],
        answer: 1,
        explanation: 'A JIT compiler turns frequently run ("hot") code into the processor\'s own instructions while the program is running. Every iteration still happens, just much faster.',
      },
    },
    { caption: 'PyPy has a **JIT compiler** (just-in-time compiler). While the program runs, it turns the "hot" loop into **machine code**, the processor\'s own instructions, and runs that directly instead of stepping through bytecode.', duration: 9500 },
    { caption: 'Both print **the same number**. The route differs, and so does the speed: long-running pure-Python loops are often much faster on PyPy.', duration: 7500 },
    { caption: 'The trade-offs: PyPy needs time to warm up, often uses more memory, and libraries partly written in C, like NumPy, may be slower or unsupported. Consider it for long-running pure-Python work, and measure first.', duration: 9500 },
  ],
  Scene,
});
