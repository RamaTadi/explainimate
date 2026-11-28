'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock, type MemFrame, type MemObject } from '@/lesson';

const CODE = `def make_counter():
    count = 0
    def inc():
        nonlocal count
        count += 1
        return count
    return inc

c1 = make_counter()
c1()   # 1
c1()   # 2`;

function Scene() {
  const c = useLessonClock();
  const outerAlive = c.during(0, 2);
  const val = c.pick({ 0: '0', 5: '1', 6: '2' });
  const frames: MemFrame[] = [{ id: 'g', name: 'globals', vars: c.at(3) ? [{ name: 'c1', ref: 'inc' }] : [] }];
  if (outerAlive) frames.push({ id: 'mc', name: 'frame: make_counter()', tone: 'muted', vars: [{ name: 'count', ref: 'cell', tone: 'accent' }] });
  if (c.during(5, 5)) frames.push({ id: 'inc', name: 'frame: inc()', tone: 'accent', vars: [{ name: 'count', ref: 'cell', tone: 'accent' }] });
  const objs: MemObject[] = [
    { id: 'cell', x: 540, y: 560, type: 'cell', value: `→ ${val}`, w: 180, tone: c.at(1) ? 'accent' : undefined },
  ];
  if (c.at(2)) objs.push({ id: 'inc', x: 520, y: 330, type: 'function inc', value: '__closure__', w: 240, refs: [{ to: 'cell' }] });
  return (
    <>
      <SceneTitle sub="free variables live in cell objects">Closures: variables that outlive their frame</SceneTitle>
      <CodeBlock x={670} y={140} w={310} size="xs" lineH={30} code={CODE} lineNumbers={false} highlight={c.pick({ 0: [2], 1: [3, 4, 5, 6], 2: [7], 3: [9], 5: [10], 6: [11] })} />
      <Memory top={210} frameW={280} frames={frames} objects={objs} />
      <Label x={500} y={720} size="sm" mono tone="muted" show={c.at(4)}>
        c1.__closure__[0].cell_contents → {val}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Closures: variables that outlive their frame',
  steps: [
    { caption: '`make_counter()` runs and creates a local `count = 0`. Normally a local dies with its frame when the function returns.' },
    { caption: 'But the inner function `inc` uses `count`. The compiler sees this and stores `count` not as a plain local but in a **cell** — a tiny box both functions can reach.', notes: 'The outer code object lists count in co_cellvars; inc’s code object lists it in co_freevars. Both use LOAD_DEREF/STORE_DEREF to go through the cell.' },
    { caption: 'Defining `inc` creates a function object whose `__closure__` is a tuple holding **that cell**. Then `make_counter` returns `inc`.' },
    {
      caption: 'The outer frame is gone. But the cell survives — the returned function still references it. That bundle of **function + captured cells** is a closure.',
      checkpoint: {
        prompt: '`make_counter()` has returned. Where does `count` live now?',
        options: ['Nowhere — it was destroyed with the frame', 'In a cell object referenced by `c1.__closure__`', 'In the global namespace'],
        answer: 1,
        explanation: 'Captured variables live in cells. The function object keeps the cell alive after the defining frame is gone.',
      },
    },
    { caption: 'You can inspect it: `c1.__closure__[0].cell_contents` is the current value of `count`.' },
    { caption: 'Call `c1()`. Its frame reads and writes `count` **through the cell**. `nonlocal` tells the compiler that `count += 1` should update the cell rather than create a new local. Now 1.' },
    { caption: 'Call again: 2. State persists between calls — without a class or a global. Call `make_counter()` again and you get an **independent** counter with its own cell.' },
  ],
  Scene,
});
