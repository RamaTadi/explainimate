'use client';
import { Arrow, Box, CodeBlock, Label, Meter, Pointer, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stack frames success · heap blocks in use muted · the new list info
 *   the allocator's search warning · the top-of-stack marker accent · limits danger
 * Heap block positions are illustrative.
 */

const CODE = `def make_list(n):
    count = n
    items = [0] * n
    return items

def main():
    a = make_list(3)`;

const STACK = { x: 40, y: 410, w: 440, h: 310 };
const FRAME_X = 200;
const MAIN_Y = 540;
const CALL_Y = 625;
const SLOTS: [number, number][] = [
  [630, 300], [850, 300], [630, 440], [850, 440], [630, 580], [850, 580],
];
const LIST = SLOTS[2]!;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const live = s <= 3;
  const called = s === 1 || s === 2;
  const made = s >= 2;

  return (
    <>
      <SceneTitle sub="frames come and go; blocks stay until freed">Stack vs heap</SceneTitle>

      <CodeBlock x={40} y={140} w={440} lineH={34} code={CODE} highlight={c.pick<number[]>({ 0: [7], 1: [1, 2], 2: [3], 3: [4, 7] })} focus show={live} />

      {/* the stack */}
      <Swimlane x={STACK.x} y={STACK.y} w={STACK.w} h={STACK.h} title="stack" sub="one frame per active call" tone="success" active={s === 1 || s === 3} show={live} />
      <Box x={FRAME_X} y={MAIN_Y} w={280} h={64} label={s >= 3 ? 'main: a' : 'main'} labelSize="sm" mono tone="success" fill="soft" show={live} />
      <Box x={FRAME_X} y={CALL_Y} w={280} h={64} label="make_list" sub="n · count · items" labelSize="sm" mono tone="success" fill="soft" show={live && called} from="down" />
      <Pointer x={FRAME_X + 150} y={called ? CALL_Y + 32 : MAIN_Y + 32} dir="left" label="top" length={36} show={live} />

      {/* the heap */}
      <Swimlane x={520} y={150} w={440} h={510} title="heap" sub="blocks live until freed" tone="info" active={s === 2} show={live} />
      {SLOTS.map(([x, y], i) =>
        i === 2 ? null : (
          <Box key={i} x={x} y={y} w={i === 1 ? 110 : 180} h={90} label={i === 1 ? 'free' : i === 5 ? 'free' : 'in use'} labelSize="sm" tone={i === 1 || i === 5 ? 'faint' : 'muted'} fill={i === 1 || i === 5 ? 'none' : 'soft'} dashed={i === 1 || i === 5} show={live} />
        ),
      )}
      <Box x={LIST[0]} y={LIST[1]} w={180} h={90} label="free" labelSize="sm" tone="faint" fill="none" dashed show={live && !made} />
      {s === 2 && <Travel key="search" path={[[630, 240], [850, 240], [850, 370], [630, 370], [630, LIST[1] - 50]]} label="find a free fit" size="xs" tone="warning" duration={2} delay={0.3} absorb />}
      <Box x={LIST[0]} y={LIST[1]} w={180} h={90} label="[0, 0, 0]" labelSize="sm" mono tone="info" fill="soft" show={live && made} delay={s === 2 ? 2.3 : 0} glow={s === 2 || s === 3} glowTone="info" />
      <Arrow from={[FRAME_X + 140, CALL_Y]} to={[LIST[0] - 92, LIST[1] + 10]} tone="success" bend={-0.1} show={live && s === 2} delay={2.5} />
      <Arrow from={[FRAME_X + 140, MAIN_Y]} to={[LIST[0] - 92, LIST[1]]} tone="success" bend={-0.1} show={live && s === 3} delay={0.8} />

      <Label x={260} y={700} size="xs" tone="accent" show={s === 1} delay={0.6}>
        push = move the top marker down one frame
      </Label>
      <Label x={260} y={700} size="xs" tone="accent" show={s === 3} delay={0.3}>
        pop = move it back: the frame is gone
      </Label>
      <Label x={740} y={695} size="xs" tone="warning" show={s === 2} delay={1}>
        search, record, free later
      </Label>
      <Label x={740} y={695} size="xs" tone="info" show={s === 3} delay={1}>
        the list survives: a refers to it
      </Label>

      {/* speed and limits */}
      <Box x={270} y={330} w={400} h={190} label="stack" sub="allocate: move one marker" tone="success" fill="soft" show={s === 4} />
      <Box x={730} y={330} w={400} h={190} label="heap" sub="allocate: search, record, free later" tone="info" fill="soft" show={s === 4} delay={0.3} />
      <Meter x={90} y={470} w={360} h={20} value={s === 4 ? 1 : 0} tone="success" label="one allocation" valueLabel="done" duration={0.4} delay={0.8} show={s === 4} />
      <Meter x={550} y={470} w={360} h={20} value={s === 4 ? 1 : 0} tone="info" label="one allocation" valueLabel="done" duration={2.4} delay={0.8} show={s === 4} />
      <Label x={500} y={580} size="md" tone="accent" wrap={820} show={s === 4} delay={1.6}>
        the stack is faster (speeds illustrative)
      </Label>

      <Box x={270} y={330} w={400} h={190} label="stack: small, fixed" sub="runaway recursion → stack overflow" tone="danger" fill="soft" show={s === 5} />
      <Box x={730} y={330} w={400} h={190} label="heap: large, grows" sub="never freed → memory leak" tone="danger" fill="soft" show={s === 5} delay={0.3} />
      <Label x={500} y={500} size="sm" tone="muted" wrap={820} show={s === 5} delay={0.8}>
        Python stops deep recursion early with a RecursionError and frees heap objects with a garbage collector.
      </Label>

      <Table
        x={70}
        y={190}
        columns={['', 'stack', 'heap']}
        colW={[160, 340, 360]}
        rowH={66}
        rows={[
          ['holds', 'call frames, locals', 'objects, run-time data'],
          ['freed', 'on return, auto', 'free() or GC'],
          ['size', 'small, fixed', 'large, grows'],
          ['speed', 'very fast', 'slower'],
          ['threads', 'one per thread', 'shared'],
        ]}
        show={s === 6}
      />

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Stack: one frame per call, freed on return, fast but small. Heap: outlives calls, sized at run time, flexible but slower and must be freed.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Frames and blocks',
  steps: [
    { caption: 'Two regions of a process\'s memory with different rules. The **stack** holds one **frame** per active function call. The **heap** holds blocks of data, some in use, some free. `main` is about to call `make_list(3)`.', duration: 12500 },
    { caption: 'The call **pushes** a frame for `make_list` holding `n`, `count` and `items`. Making room is one move of the **top-of-stack marker**, the stack pointer, by the frame\'s size. Nothing has to be searched.', duration: 12500 },
    { caption: '`[0] * n` builds a list whose size is only known now, at run time. It goes on the **heap**: the allocator searches for a free block big enough (the first gap is too small), records it, and `items` refers to it.', duration: 13500 },
    {
      caption: '`make_list` returns: its frame is **popped** by moving the marker back, and `n`, `count` and `items` are gone. But the list block **survives** on the heap, because `a` in the frame of `main` now refers to it.',
      duration: 13500,
      checkpoint: {
        prompt: 'make_list returns and its frame is popped. What happens to the list [0, 0, 0]?',
        options: ['It is destroyed with the frame', 'It survives on the heap, because a refers to it', 'It is copied into the caller\'s frame'],
        answer: 1,
        explanation: 'Only the names in the frame vanish on return. The list object lives on the heap, which is not tied to any call, and `a` still refers to it.',
      },
    },
    { caption: 'Why the stack is faster: allocating and freeing a frame is just moving one marker. The heap must search for a fitting free block, keep records, and free the block later.', duration: 11000 },
    { caption: 'The limits. Each stack is small and fixed, so runaway recursion keeps pushing frames until it overflows: a **stack overflow**. The heap is large, but a block nobody frees stays forever: a **memory leak**. Python guards both for you.', duration: 13500 },
    { caption: 'The comparison to give in an interview. Use the stack for small, short-lived locals; use the heap for large, variable-size or long-lived data. Each thread has its own stack; all threads share one heap.', duration: 12000 },
    { caption: 'The interview answer: the stack holds one frame per call, freed automatically on return; fast but small. The heap holds data that outlives calls or is sized at run time; flexible but slower, and it must be freed.', duration: 11000 },
  ],
  Scene,
});
