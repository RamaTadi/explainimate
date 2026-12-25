'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, codeLineY, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   text (code) muted · data (globals) warning · heap info · stack success
 *   free gap faint dashed · the region being explained glows in its own tone
 * Addresses are drawn low at the bottom, high at the top. C-like code makes memory visible.
 */

const CODE = `int counter = 0;

int main(void) {
    int x = 5;
    int *p = malloc(100);
    counter += x;
    free(p);
    return 0;
}`;

const COL = { x: 270, w: 280 };
const CODE_Y = 190;
const LINE = 40;
const lineY = (n: number) => codeLineY(CODE_Y, n, LINE);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  // heap and stack grow toward each other in step 5
  const heap = s === 5 ? { y: 470, h: 160 } : { y: 510, h: 80 };
  const stack = s === 5 ? { y: 270, h: 160 } : { y: 230, h: 80 };

  return (
    <>
      <SceneTitle sub="one address space, four regions">Memory layout of a process</SceneTitle>

      <Label x={COL.x} y={155} size="xs" tone="faint" show={diagram}>
        high addresses
      </Label>
      <Label x={COL.x} y={712} size="xs" tone="faint" show={diagram}>
        low addresses
      </Label>
      <Box x={COL.x} y={430} w={COL.w + 30} h={510} tone="faint" fill="none" dashed show={diagram} />
      <Label x={COL.x} y={c.at(5) ? 370 : 410} size="xs" tone="faint" show={diagram && s >= 3}>
        free gap
      </Label>

      <Box x={COL.x} y={655} w={COL.w} h={60} label="text (code)" labelSize="sm" tone="muted" fill="soft" show={diagram && s >= 1} glow={s === 1} glowTone="muted" />
      <Box x={COL.x} y={588} w={COL.w} h={60} label="data (globals)" labelSize="sm" tone="warning" fill="soft" show={diagram && s >= 2} glow={s === 2} glowTone="warning" />
      <Box x={COL.x} y={heap.y} w={COL.w} h={heap.h} label="heap" sub="grows up ↑" labelSize="sm" tone="info" fill="soft" show={diagram && s >= 3} glow={s === 3 || s === 5} glowTone="info" />
      <Box x={COL.x} y={stack.y} w={COL.w} h={stack.h} label="stack" sub="grows down ↓" labelSize="sm" tone="success" fill="soft" show={diagram && s >= 4} glow={s === 4 || s === 5} glowTone="success" />

      <CodeBlock x={500} y={CODE_Y} w={460} lineH={LINE} lang="js" code={CODE} highlight={c.pick<number[]>({ 0: [], 1: [3, 4, 5, 6, 7, 8, 9], 2: [1, 6], 3: [5, 7], 4: [4], 5: [] })} focus show={diagram} />

      <Arrow from={[500, lineY(3)]} to={[COL.x + COL.w / 2 + 8, 655]} tone="muted" bend={0.15} show={s === 1} delay={0.4} />
      <Arrow from={[500, lineY(1)]} to={[COL.x + COL.w / 2 + 8, 588]} tone="warning" bend={0.1} show={s === 2} delay={0.4} />
      <Arrow from={[500, lineY(5)]} to={[COL.x + COL.w / 2 + 8, heap.y]} tone="info" show={s === 3} delay={0.4} />
      <Arrow from={[500, lineY(4)]} to={[COL.x + COL.w / 2 + 8, stack.y]} tone="success" show={s === 4} delay={0.4} />

      <Label x={730} y={620} size="sm" tone="muted" wrap={440} show={s === 1} delay={0.8}>
        the instructions themselves, read-only
      </Label>
      <Label x={730} y={620} size="sm" tone="warning" wrap={440} show={s === 2} delay={0.8}>
        globals: alive for the whole run
      </Label>
      <Label x={730} y={620} size="sm" tone="info" wrap={440} show={s === 3} delay={0.8}>
        asked for at run time; lives until freed
      </Label>
      <Label x={730} y={620} size="sm" tone="success" wrap={440} show={s === 4} delay={0.8}>
        main's frame holds x and p; popped on return
      </Label>
      <Label x={730} y={620} size="sm" tone="accent" wrap={440} show={s === 5} delay={1.2}>
        both grow into the same gap; whoever needs it uses it
      </Label>

      <Table
        x={80}
        y={190}
        columns={['region', 'holds', 'lives until']}
        colW={[200, 380, 260]}
        rowH={64}
        rows={[
          ['text', 'instructions', 'program exits'],
          ['data', 'globals, statics', 'program exits'],
          ['heap', 'malloc / new objects', 'freed'],
          ['stack', 'frames: locals, return', 'function returns'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.8}>
        Python and Java: every object on the heap, freed for you; calls still use a stack
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Text (code), data (globals), heap (run-time allocations, growing up), stack (one frame per call, growing down), with a shared gap between.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Four regions',
  steps: [
    { caption: 'A running process sees one long range of memory addresses: its **address space**. Each process has its own. Low addresses are at the bottom, high at the top, and the OS lays out four regions in a fixed order.', duration: 12000 },
    { caption: 'At the bottom is **text**, also called code: the program\'s compiled instructions, like `main`. It has a fixed size and is usually read-only, so a bug cannot overwrite the code.', duration: 11000 },
    { caption: 'Above it is **data**: global and static variables such as `counter`. They exist from start to finish of the run, so any function can use them.', duration: 10000 },
    { caption: 'Next comes the **heap**: memory the program asks for while it runs. `malloc(100)` takes a block here. It lives until `free` gives it back, no matter which function asked. The heap **grows upward**.', duration: 12500 },
    { caption: 'At the very top is the **stack**. Each function call pushes a **stack frame** with its parameters, its local variables (here `x` and `p`) and where to return to. When the function returns, the frame is popped. The stack **grows downward**.', duration: 13500 },
    {
      caption: 'Why put them at opposite ends? Both change size while the program runs, and nobody knows in advance which will need more. Growing toward each other, they **share one free gap**. A stack that runs past its limit is a stack overflow.',
      duration: 13500,
      checkpoint: {
        prompt: 'The heap grows up and the stack grows down. Why start them at opposite ends of the address space?',
        options: ['So they never use the same memory hardware', 'So both can grow into one shared free gap, whichever needs it', 'Because the stack is faster at high addresses'],
        answer: 1,
        explanation: 'Neither size is known in advance. Placing them at opposite ends gives both the same pool of free addresses between them, instead of a fixed split that one might outgrow.',
      },
    },
    { caption: 'The summary to draw from memory. Note the last column: **lifetime** is what separates them. Python and Java hide `malloc`: every object lives on the heap and is freed for you, but function calls still use frames on a stack.', duration: 12500 },
    { caption: 'The interview answer: a process\'s address space holds text (code), data (globals), the heap (run-time allocations, growing up) and the stack (one frame per function call, growing down), with a shared free gap between.', duration: 11000 },
  ],
  Scene,
});
