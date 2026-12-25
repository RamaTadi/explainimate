'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

interface Frame {
  code: string;
  items: number[];
  marks: Record<number, Tone>;
  dim: number[];
  out: string[];
  note: string;
  noteTone: Tone;
}

const PLAIN = 'for n in [1, 2, 3, 4, 5]:\n    print(n)';
const CONT = 'for n in [1, 2, 3, 4, 5]:\n    if n == 2:\n        continue\n    print(n)';
const BRK = 'for n in [1, 2, 3, 4, 5]:\n    if n == 4:\n        break\n    print(n)';
const PASS = 'for n in [1, 2, 3, 4, 5]:\n    if n == 2:\n        pass\n    print(n)';
const search = (nums: string) => `for n in ${nums}:\n    if n % 2 == 0:\n        print("found even")\n        break\nelse:\n    print("no even number")`;

const FRAMES: Record<number, Frame> = {
  0: { code: PLAIN, items: [1, 2, 3, 4, 5], marks: {}, dim: [], out: ['1', '2', '3', '4', '5'], note: 'a plain loop: five laps, five prints', noteTone: 'muted' },
  1: { code: CONT, items: [1, 2, 3, 4, 5], marks: { 1: 'warning' }, dim: [], out: ['1', '3', '4', '5'], note: 'continue: skip the rest of THIS lap, go on with the next', noteTone: 'warning' },
  2: { code: BRK, items: [1, 2, 3, 4, 5], marks: { 3: 'danger' }, dim: [4], out: ['1', '2', '3'], note: 'break: leave the WHOLE loop; 5 is never looked at', noteTone: 'danger' },
  3: { code: PASS, items: [1, 2, 3, 4, 5], marks: { 1: 'info' }, dim: [], out: ['1', '2', '3', '4', '5'], note: 'pass: does nothing; the lap carries on as normal', noteTone: 'info' },
  4: { code: search('[3, 5, 7]'), items: [3, 5, 7], marks: {}, dim: [], out: [], note: 'else on a loop = "no break happened"', noteTone: 'accent' },
  5: { code: search('[3, 5, 7]'), items: [3, 5, 7], marks: {}, dim: [], out: ['no even number'], note: 'finished without break → else runs', noteTone: 'success' },
  6: { code: search('[3, 4, 7]'), items: [3, 4, 7], marks: { 1: 'danger' }, dim: [2], out: ['found even'], note: 'break happened → else is skipped', noteTone: 'danger' },
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(FRAMES);
  const table = c.at(7);
  const line = c.pick<number[]>({ 0: [2], 1: [3], 2: [3], 3: [3], 4: [5, 6], 5: [5, 6], 6: [3, 4] });
  return (
    <>
      <SceneTitle sub="change how a loop runs, or learn how it ended">break, continue, pass, else</SceneTitle>
      <CodeBlock x={40} y={140} w={470} code={f.code} highlight={line} lineNumbers={false} show={!table} />

      <Cells values={f.items} keys={f.items.map((v, i) => `${c.step >= 4 ? 's' : 'a'}${i}${v}`)} x={560} y={210} cell={70} gap={8} indices={false} highlight={f.marks} dim={f.dim} label="laps" show={!table} />
      <Box x={760} y={460} w={380} h={220} tone="muted" fill="surface" show={!table && f.out.length > 0} />
      <Label x={760} y={330} size="xs" tone="faint" show={!table && f.out.length > 0}>
        output
      </Label>
      {f.out.map((line, i) => (
        <Label key={`${c.step}-${line}-${i}`} x={600} y={385 + i * 30} size="sm" mono anchor="start" tone={line.includes('even') ? f.noteTone : 'ink'} show={!table}>
          {line}
        </Label>
      ))}
      <Label x={500} y={640} size="sm" weight={620} tone={f.noteTone} wrap={900} show={!table}>
        {f.note}
      </Label>

      <Table
        columns={['keyword', 'what it does']}
        rows={[
          ['continue', 'skip to the next lap'],
          ['break', 'exit the whole loop'],
          ['pass', 'do nothing (placeholder)'],
          ['loop else', 'runs only if no break happened'],
        ]}
        x={130}
        y={210}
        colW={[230, 520]}
        rowH={70}
        show={table}
      />
    </>
  );
}

export default defineChapter({
  title: 'Skip, stop, or do nothing',
  steps: [
    { caption: 'A plain loop over `[1, 2, 3, 4, 5]` runs five laps and prints every number. Three keywords can change that.' },
    { caption: '**`continue`** skips the rest of the **current lap** and jumps to the next one. On the lap where `n == 2`, `print` never runs, so 2 is missing: `1 3 4 5`.' },
    { caption: '**`break`** leaves the **whole loop** at once. On the lap where `n == 4` the loop ends: 4 is not printed and 5 is never even looked at.' },
    { caption: '**`pass`** does **nothing**. It is a placeholder for a spot where Python needs a statement. The lap carries on as normal, so all five numbers print. `pass` is not `continue`.', duration: 7500 },
    { caption: 'A loop can also have an **`else`** block. It runs only if the loop finished **without hitting `break`**. Read it as "no break". It is built for searches: here we look for an even number.' },
    {
      caption: 'With `[3, 5, 7]` the loop checks every number and finds no even one, so `break` never runs.',
      checkpoint: {
        prompt: 'The loop over [3, 5, 7] ends without break. Does the else block run?',
        options: ['Yes: it prints "no even number"', 'No: else only runs if the loop never started', 'It raises an error'],
        answer: 0,
        explanation: 'A loop’s else runs whenever the loop finishes without break. No even number was found, so else runs and prints "no even number".',
      },
    },
    { caption: 'With `[3, 4, 7]` the loop finds 4, prints "found even" and **breaks**, so the `else` is skipped. Without loop-`else` you would need a `found = False` flag and a check after the loop.', duration: 8000 },
    { caption: 'In one line each: `continue` skips a lap, `break` exits the loop, `pass` does nothing, and a loop\'s `else` runs only when no `break` happened.' },
  ],
  Scene,
});
