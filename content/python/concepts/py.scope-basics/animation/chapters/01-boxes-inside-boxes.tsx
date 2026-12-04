'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

interface Frame {
  code: string;
  fn: string;
  local: string | null;
  localTone?: Tone;
  read?: boolean;
  write?: boolean;
  globalVal: string;
  out?: string;
  outTone?: Tone;
}

const F: Record<number, Frame> = {
  0: { code: 'count = 0', fn: '', local: null, globalVal: '0' },
  1: { code: 'def show(): print(count)', fn: 'show()', local: null, read: true, globalVal: '0', out: 'prints 0', outTone: 'success' },
  2: { code: 'def f(): x = 5  ·  then print(x) outside', fn: 'f()', local: 'x = 5', localTone: 'accent', globalVal: '0', out: "outside: NameError: name 'x' is not defined", outTone: 'danger' },
  3: { code: 'def g(): count = 99', fn: 'g()', local: 'count = 99', localTone: 'warning', globalVal: '0', out: 'a NEW local count; the global is still 0', outTone: 'warning' },
  4: { code: 'def bump(): count = count + 1', fn: 'bump()', local: 'count = ?', localTone: 'danger', globalVal: '0', out: 'UnboundLocalError: local count has no value yet', outTone: 'danger' },
  5: { code: 'def bump(): global count;  count += 1', fn: 'bump()', local: null, write: true, globalVal: '1', out: 'global count → 1', outTone: 'success' },
  6: { code: 'def bump(n): return n + 1  ·  count = bump(count)', fn: 'bump(n)', local: 'n = 1  →  returns 2', localTone: 'success', globalVal: '2', out: 'value in, value out: no global needed', outTone: 'success' },
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(F);
  return (
    <>
      <SceneTitle sub="where a name can be seen">Local and global scope</SceneTitle>
      <Label x={500} y={170} size="sm" mono weight={620} tone="accent">
        {f.code}
      </Label>
      <Box x={500} y={445} w={900} h={390} tone="info" fill="none" tag="global scope: top level of the file" />
      <Box x={200} y={330} w={240} h={80} mono label={`count = ${f.globalVal}`} tone={c.during(5, 6) ? 'success' : c.during(1, 1) ? 'accent' : 'ink'} fill="soft" glow={c.during(5, 5)} />
      <Box x={640} y={460} w={480} h={220} tone={f.fn ? 'accent' : 'faint'} dashed={!f.fn} fill="surface" tag={f.fn ? `local scope of ${f.fn} (this call only)` : 'a function call gets its own local scope'} />
      <Box x={640} y={470} w={300} h={80} mono labelSize="sm" label={f.local ?? ''} tone={f.localTone ?? 'ink'} fill="soft" glow={c.during(4, 4)} show={!!f.local} />
      <Arrow from={[405, 410]} to={[325, 340]} tone="accent" label="read" show={!!f.read} />
      <Arrow from={[405, 480]} to={[325, 350]} tone="success" label="global count" show={!!f.write} />
      <Label x={500} y={680} size="sm" weight={620} tone={f.outTone ?? 'muted'} wrap={900} show={!!f.out}>
        {f.out ?? ''}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Boxes inside boxes',
  steps: [
    { caption: 'A **scope** is the region where a name can be seen. `count = 0` at the top level of the file is a **global** name: visible everywhere in the file.' },
    { caption: 'Calling `show()` creates a **local scope** just for that call. `print(count)` finds no local `count`, so Python looks outward to the global one and prints 0. Reading a global is fine.', duration: 8500 },
    { caption: 'In `f`, `x = 5` creates a **local** name. It lives only during the call and is thrown away when `f` returns, so `print(x)` outside raises `NameError`.' },
    { caption: 'In `g`, `count = 99` does **not** change the global. Assigning inside a function makes a new local `count`; the global is still 0.' },
    {
      caption: 'Because `bump` assigns to `count`, the name is local for the whole function. The right side reads that local `count` before it has a value: `UnboundLocalError`.',
      duration: 8500,
      checkpoint: {
        prompt: 'bump() runs count = count + 1 with a global count = 0. What happens?',
        options: ['The global becomes 1', 'A local count becomes 1; the global stays 0', 'UnboundLocalError'],
        answer: 2,
        explanation: 'The assignment makes count local for the whole function, so reading it on the right side happens before the local has a value.',
      },
    },
    { caption: '`global count` tells Python "in this function, `count` means the global one". Now `count += 1` changes the global to 1.' },
    { caption: 'Better design: avoid `global`. Pass the value in and return the result: `count = bump(count)`. The function touches nothing outside, so it is easy to test and reason about.', duration: 8000 },
  ],
  Scene,
});
