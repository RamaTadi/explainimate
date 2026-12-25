'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones: the value being moved accent · the returned smallest value success · broken order danger · other values ink
 */

const PUSH = 'def push(self, x):\n    a = self.a\n    a.append(x)\n    i = len(a) - 1\n    while i > 0 and a[i] < a[(i - 1) // 2]:\n        p = (i - 1) // 2\n        a[i], a[p] = a[p], a[i]\n        i = p';
const POP = 'def pop(self):\n    a = self.a\n    a[0], a[-1] = a[-1], a[0]\n    smallest = a.pop()\n    i, c = 0, self.smaller_child(0)\n    while c is not None and a[c] < a[i]:\n        a[i], a[c] = a[c], a[i]\n        i, c = c, self.smaller_child(c)\n    return smallest';
/** Tree position of each list index. */
const SPOT: Point[] = [[260, 470], [145, 560], [375, 560], [85, 655], [205, 655], [315, 655]];
/** The list after each step. */
const LIST: Record<number, number[]> = { 0: [3, 8, 5, 9, 12], 2: [3, 8, 5, 9, 12, 2], 3: [3, 8, 2, 9, 12, 5], 4: [2, 8, 3, 9, 12, 5], 5: [5, 8, 3, 9, 12], 6: [3, 8, 5, 9, 12], 7: [8, 5, 3, 9, 12], 8: [3, 8, 5, 9, 12] };
const VALUES = [3, 8, 5, 9, 12, 2];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const a = c.pick(LIST);
  const pushing = s <= 4;
  /** The value that moves in this step. */
  const mover = c.during(2, 4) ? 2 : c.during(5, 6) ? 5 : s === 7 ? 8 : null;
  const tone: Tone = s === 7 ? 'danger' : 'accent';
  const moveDelay = c.during(3, 7) ? 0.9 : 0.3;
  const hl: Record<number, Tone> = {};
  if (mover !== null) hl[a.indexOf(mover)] = tone;
  if (s === 7) hl[2] = 'danger';

  return (
    <>
      <SceneTitle sub="every parent is at most as big as its children">A min-heap in a plain list</SceneTitle>
      <CodeBlock x={40} y={125} w={700} lineH={31} code={PUSH} focus highlight={c.pick<number[]>({ 0: [], 1: [6], 2: [3, 4], 3: [5, 6, 7, 8] })} show={pushing} />
      <CodeBlock x={40} y={125} w={740} lineH={29} code={POP} focus highlight={c.pick<number[]>({ 0: [], 5: [3, 4], 6: [5, 6, 7, 8], 7: [5], 8: [] })} highlightTone={s === 7 ? 'danger' : 'accent'} show={!pushing} />

      {a.slice(1).map((_, k) => {
        const i = k + 1;
        const p = SPOT[(i - 1) >> 1]!;
        const q = SPOT[i]!;
        const bad = s === 7 && i === 2;
        return <Arrow key={`e${i}`} from={p} to={q} trim={[36, 36]} head="none" tone={bad ? 'danger' : 'faint'} width={bad ? 'bold' : 'base'} delay={bad ? 1.5 : 0} />;
      })}
      {VALUES.map((v) => {
        const i = a.indexOf(v);
        if (i < 0) return null;
        const [x, y] = SPOT[i]!;
        const on = hl[i];
        return <Box key={v} x={x} y={y} w={60} h={60} radius={30} label={String(v)} labelSize="sm" mono tone={on ?? 'ink'} fill={on ? 'soft' : 'surface'} delay={moveDelay} />;
      })}
      {a.map((_, i) => <Label key={`i${i}`} x={SPOT[i]![0]} y={SPOT[i]![1] + 46} size="xs" mono tone="faint">{String(i)}</Label>)}

      <Cells values={a} keys={a} x={540} y={550} cell={62} label="self.a" highlight={hl} stagger={0} delay={moveDelay} />
      <Label key={`n${s}`} x={540} y={655} anchor="start" size="sm" weight={650} tone={s === 7 ? 'danger' : s >= 8 ? 'success' : 'muted'} wrap={446} show={s >= 1} delay={c.during(3, 7) ? 1.7 : 0.6}>
        {c.pick({ 1: 'index 4: parent (4 - 1) // 2 = 1', 2: 'index 5: its parent is index 2', 3: '2 < 5: swap with the parent', 4: '2 < 3: swap again, 2 is at the top', 5: '5 is on top, and the smallest is out', 6: 'children 8 and 3: swap with 3, the smaller', 7: '8 is above 3: the order is broken', 8: 'one path up or down: O(log n)' })}
      </Label>
      <Label x={795} y={165} anchor="start" size="sm" tone="success" weight={650} show={s >= 5 && s !== 7} delay={s === 5 ? 1.5 : 0}>returns 2</Label>
      <Label x={540} y={705} anchor="start" size="sm" mono tone="muted" show={s === 1} delay={1.1}>children: 2*i + 1, 2*i + 2</Label>
    </>
  );
}

export default defineChapter({
  title: 'Write a min-heap from scratch',
  steps: [
    { caption: 'A **min-heap** is a tree in which every parent is at most as big as its children. So the smallest value, here 3, is always at the top.', duration: 8500 },
    { caption: 'No node objects are needed. The tree lives in a plain list, level by level, and the links are **arithmetic** on the index: the parent of `i` is `(i - 1) // 2`.', duration: 10000 },
    { caption: '`push(2)`: add 2 at the end of the list. That is index 5, under the value 5.', duration: 7000 },
    { caption: '2 is smaller than its parent 5, which breaks the rule. **Swap** them.', duration: 6500 },
    { caption: 'Its new parent is 3. 2 is smaller again, so swap again. Now 2 has reached the top and `push` is done.', duration: 7500 },
    { caption: '`pop()` must return the top value. Swap it with the **last** value and remove it from the end, which is cheap. Now 5 sits on top, where it may be too big.', duration: 10500 },
    {
      caption: 'Swap 5 with its **smaller child**, 3. 5 has no children now, so the heap is in order again.',
      duration: 8000,
      checkpoint: {
        prompt: '5 is on top. Its children are 8 and 3. What happens?',
        options: ['Swap 5 with 8', 'Swap 5 with 3', 'Nothing, it is fine'],
        answer: 1,
        explanation: '3 is smaller than 5, so the rule is broken. The smaller child must move up, because it becomes the parent of the other one.',
      },
    },
    { caption: 'The trap is moving up the wrong child. With 8 on top, its child 3 would be **smaller than its parent**, and the next `pop` would return 8.', duration: 9000 },
    { caption: 'In the interview: push swaps up, pop swaps down with the smaller child. Each follows one path through about log₂ n levels, so both are **O(log n)**.', duration: 9500 },
  ],
  Scene,
});
