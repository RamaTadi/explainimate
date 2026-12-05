'use client';
import { Arrow, Box, CodeBlock, Label, Pipeline, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { PipelineStage, StageStatus, Tone } from '@/lesson';

const BYTECODE = `LOAD_FAST     a
LOAD_FAST     b
BINARY_OP     +
RETURN_VALUE`;

const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'your source: plain text the processor cannot run', tone: 'muted' },
  1: { text: 'compile: text → bytecode; a SyntaxError is caught here, before anything runs', tone: 'accent' },
  2: { text: 'import helpers saves the bytecode as a .pyc file', tone: 'success' },
  3: { text: 'next run: helpers.py has not changed…', tone: 'accent' },
  4: { text: 'load the .pyc and skip compiling: a faster start', tone: 'success' },
  5: { text: 'the virtual machine runs add(2, 3): one instruction at a time', tone: 'accent' },
  8: { text: 'a .pyc speeds up loading, not running: the same instructions run either way', tone: 'warning' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = (on: boolean, done: boolean): StageStatus => (on ? 'running' : done ? 'done' : 'idle');
  const stages: PipelineStage[] = [
    { id: 'src', label: 'helpers.py', sub: 'source text', col: 0, status: st(s === 0, s >= 1) },
    { id: 'cmp', label: 'compile', sub: 'translate', col: 1, status: s === 4 ? 'skipped' : st(s === 1, s >= 2) },
    { id: 'bc', label: 'bytecode', sub: 'simple steps', col: 2, status: st(s === 1 || s === 2, s >= 2) },
    { id: 'vm', label: 'run (VM)', sub: 'virtual machine', col: 3, status: st(s >= 5, false) },
  ];
  const pc = c.pick<number[]>({ 0: [], 5: [1], 6: [2], 7: [3], 8: [4] });
  const stack = c.pick<string[]>({ 0: [], 5: ['2'], 6: ['2', '3'], 7: ['5'], 8: [] });
  return (
    <>
      <SceneTitle sub="compile once to simple instructions, then a loop runs them">Source → bytecode → execution</SceneTitle>

      <Pipeline stages={stages} edges={[['src', 'cmp'], ['cmp', 'bc'], ['bc', 'vm']]} x={35} y={220} colGap={235} w={200} h={78} />

      {/* the cache */}
      <Arrow from={[605, 262]} to={[605, 318]} tone="success" show={c.at(2)} label="saved on import" labelSize="xs" labelOffset={-90} />
      <Box x={605} y={350} w={300} h={60} label="__pycache__/…pyc" mono labelSize="sm" tone="success" fill={s === 4 ? 'soft' : 'surface'} glow={s === 4} show={c.at(2)} />

      {/* the bytecode of add */}
      <CodeBlock x={60} y={420} w={470} lineH={44} title="bytecode of add (simplified)" code={BYTECODE} highlight={pc} cursor={pc[0]} show={c.at(1)} />

      {/* the virtual machine's stack */}
      <Label x={780} y={440} size="xs" tone="faint" show={c.at(5)}>
        stack: last in, first out
      </Label>
      {[0, 1].map((i) => (
        <Box key={i} x={780} y={620 - i * 64} w={150} h={54} label={stack[i] ?? ''} mono labelSize="md" tone={i === stack.length - 1 ? 'accent' : 'ink'} fill="soft" show={stack[i] !== undefined} />
      ))}
      <Arrow from={[685, 652]} to={[875, 652]} head="none" tone="muted" draw={false} show={c.at(5)} />
      <Label x={780} y={590} size="md" mono weight={650} tone="success" show={s === 8}>
        returns 5
      </Label>

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={500} y={712} size="sm" weight={620} tone={n.tone} wrap={940} show={s === Number(k) || (Number(k) === 5 && s >= 5 && s <= 7)}>
          {n.text}
        </Label>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'Compile, cache, execute',
  steps: [
    { caption: 'You write `helpers.py`: plain text. Your computer\'s processor cannot run Python text, so Python prepares it first.' },
    { caption: '**Compile**: Python checks the grammar and translates each function into **bytecode**, a list of small, simple instructions. A missing `:` is caught here, before any line runs.', duration: 8500 },
    { caption: 'When the file is imported, Python saves that bytecode as a **`.pyc` file** in a `__pycache__` folder next to the source.' },
    {
      caption: 'Next time you run the program, `helpers.py` has not changed.',
      checkpoint: {
        prompt: 'helpers.py is unchanged and imported again. What does Python do?',
        options: ['Compiles it again from the source', 'Loads the saved .pyc and skips compiling'],
        answer: 1,
        explanation: 'If the source has not changed since the .pyc was written, Python loads the cached bytecode and skips the compile step.',
      },
    },
    { caption: 'Python loads the `.pyc` and **skips compiling**, so the program starts faster. (The script you run directly is compiled fresh each time; only imported modules are cached.)', duration: 8500 },
    { caption: 'Now the **virtual machine** runs `add(2, 3)`: a loop that fetches one instruction, does it, and moves on. It keeps values on a **stack**. `LOAD_FAST a` pushes 2.', duration: 8500 },
    { caption: '`LOAD_FAST b` pushes 3 on top.' },
    { caption: '`BINARY_OP +` pops the top two values, adds them, and pushes 5.' },
    { caption: '`RETURN_VALUE` hands back 5. The `.pyc` only skipped the compile step: the same instructions run either way, so it speeds up **loading**, not running.', duration: 9000 },
  ],
  Scene,
});
