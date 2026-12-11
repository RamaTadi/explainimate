'use client';
import { Box, Cells, CodeBlock, Label, Pointer, SceneTitle, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   plates (stack items) ink · the top item accent · a popped item in flight warning
 *   the list view of the same stack: cells muted, the top slot accent
 *   errors danger · cost verdicts success
 */

const CODE = 'stack = []\nstack.append(5)    # push\nstack.append(8)    # push\nstack.append(2)    # push\nstack[-1]          # peek\nstack.pop()        # pop\nstack.pop()        # pop';

const PILE_X = 250;
const BASE = 640;
const PLATE_H = 64;
const plateY = (k: number) => BASE - PLATE_H / 2 - 8 - k * (PLATE_H + 8);
const OUT: [number, number] = [PILE_X, 200];

const CONTENTS: Record<number, number[]> = { 0: [], 1: [5], 2: [5, 8], 3: [5, 8, 2], 5: [5, 8], 6: [5], 9: [] };
const HL: Record<number, number[]> = { 0: [1], 1: [2], 2: [3], 3: [4], 4: [5], 5: [6], 6: [7], 7: [], 8: [] };
const RESULT: Record<number, string> = { 0: '', 4: 'peek → 2 (still there)', 5: 'pop → 2', 6: 'pop → 8', 7: '' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const items = c.pick(CONTENTS);
  const result = c.pick(RESULT);
  const topK = items.length - 1;
  const card = s >= 9;

  return (
    <>
      <SceneTitle sub="last in, first out: add and remove only at the top">Stack</SceneTitle>

      {!card && (
        <>
          {/* the pile */}
          <Box x={PILE_X} y={BASE + 6} w={240} h={12} radius={6} fill="solid" tone="muted" />
          {items.map((v, k) => (
            <Box key={`plate-${v}`} x={PILE_X} y={plateY(k)} w={190} h={PLATE_H} label={String(v)} mono tone={k === topK && s >= 1 ? 'accent' : 'ink'} glow={k === topK && s === 4} from="down" />
          ))}
          {topK >= 0 && <Pointer key="top" x={PILE_X + 100} y={plateY(topK)} dir="left" label="top" tone="accent" length={40} />}
          {s === 0 && <Label x={PILE_X} y={plateY(0)} size="sm" tone="faint">empty</Label>}

          {/* popped items fly out of the top */}
          {s === 5 && <Travel key="pop2" path={[[PILE_X, plateY(2)], OUT]} label="2" tone="warning" duration={1} delay={0.3} />}
          {s === 6 && <Travel key="pop8" path={[[PILE_X, plateY(1)], OUT]} label="8" tone="warning" duration={1} delay={0.3} />}
          <Label x={PILE_X} y={OUT[1] - 50} size="sm" mono tone={s === 4 ? 'accent' : 'warning'} weight={650} show={!!result} delay={s === 4 ? 0.2 : 1.2}>
            {result}
          </Label>

          <CodeBlock x={470} y={140} w={480} lineH={40} code={CODE} highlight={c.pick(HL)} focus show={s < 7} />

          {/* the same stack as a Python list: top = the end */}
          <Cells values={items.length ? items : [null]} keys={items.length ? items.map((v) => `c${v}`) : ['empty']} x={500} y={560} cell={68} label="as a Python list" highlight={topK >= 0 ? { [topK]: 'accent' } : {}} show={s >= 1 && s < 8} />
          {topK >= 0 && s < 8 && <Pointer key="ctop" x={cellX(500, topK, 68)} y={622} dir="up" label="top = end" tone="accent" length={30} />}
          <Label x={710} y={300} size="sm" tone="success" wrap={460} show={s === 7}>
            push and pop touch only the last slot: nothing shifts, O(1)
          </Label>

          {/* empty pop */}
          <CodeBlock x={470} y={180} w={480} lineH={40} code={'stack = []\nstack.pop()   # IndexError\n\nif stack:\n    stack.pop()'} highlight={[2]} highlightTone="danger" show={s === 8} />
          <Label x={710} y={470} size="sm" tone="danger" wrap={460} show={s === 8} delay={0.3}>
            nothing on top: check the stack is not empty first
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={270} size="md" weight={650}>stack = LIFO</Label>
          <Label x={500} y={340} size="sm" mono tone="accent">push: append(x) · pop: pop() · peek: [-1]</Label>
          <Label x={500} y={400} size="sm" tone="success">all O(1) at the end of a Python list</Label>
          <Label x={500} y={480} size="sm" tone="muted" wrap={820}>uses: undo, back button, matching brackets, function calls</Label>
          <Label x={500} y={540} size="sm" tone="info" wrap={820}>a queue is the opposite: FIFO, first in, first out</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Last in, first out',
  steps: [
    { caption: 'A **stack** is a pile where you only add and remove at the **top**, like a pile of plates. The last item in is the first out: **LIFO**. It starts empty.', duration: 8500 },
    { caption: '**push** 5: `stack.append(5)` puts it on top. A Python list works as a stack when its **end** is the top.', duration: 7500 },
    { caption: 'push 8: it lands on top of 5.', duration: 4500 },
    { caption: 'push 2: now 2 is on top. The list view shows `[5, 8, 2]`, top at the end.', duration: 6000 },
    { caption: '**peek** reads the top without removing it: `stack[-1]` is 2, and the stack is unchanged.', duration: 6500 },
    {
      caption: '**pop** removes the top and returns it: 2 comes off first, because it went on last.',
      checkpoint: {
        prompt: 'We pushed 5, then 8, then 2. What does stack.pop() return?',
        options: ['5, the first one pushed', '2, the last one pushed', '8, the middle one'],
        answer: 1,
        explanation: 'A stack is last in, first out. 2 was pushed last, so it is on top and comes off first.',
      },
      duration: 7000,
    },
    { caption: 'pop again: 8 comes off. Items always leave in the reverse of the order they arrived.', duration: 6000 },
    { caption: 'Why it is fast: push and pop only touch the **last slot** of the array, so nothing shifts. All three operations are **O(1)**. Using the front with `pop(0)` would shift every item: O(n).', duration: 10000 },
    { caption: 'Careful: popping or peeking an **empty** stack raises `IndexError`. Check `if stack:` first when it might be empty.', duration: 7500 },
    { caption: 'Interview answer: a stack is LIFO. Push and pop happen at the top; with a Python list the top is the end, so `append`, `pop()` and `[-1]` are O(1). Uses: undo, the back button, bracket matching, function calls.', duration: 10000 },
  ],
  Scene,
});
