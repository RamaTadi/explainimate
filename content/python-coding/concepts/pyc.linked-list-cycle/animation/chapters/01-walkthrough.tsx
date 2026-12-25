'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones: slow info · fast accent · meeting node success · false alarm danger
 */

const CODE = 'def has_cycle(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow = slow.next\n        fast = fast.next.next\n        if slow is fast:\n            return True\n    return False';
interface N { v: number; x: number; y: number }
const LOOP: N[] = [{ v: 4, x: 110, y: 575 }, { v: 7, x: 280, y: 575 }, { v: 2, x: 450, y: 575 }, { v: 7, x: 650, y: 490 }, { v: 5, x: 650, y: 660 }];
const LINE: N[] = [{ v: 4, x: 110, y: 575 }, { v: 7, x: 280, y: 575 }, { v: 7, x: 450, y: 575 }, { v: 5, x: 620, y: 575 }, { v: 0, x: 790, y: 575 }];
/** Nodes each pointer passes in this step: start, (middle), end. */
const SLOW: Record<number, number[]> = { 2: [0], 3: [0, 1], 4: [1, 2], 5: [2, 3], 6: [3], 7: [0, 1], 8: [1, 2] };
const FAST: Record<number, number[]> = { 2: [0], 3: [0, 1, 2], 4: [2, 3, 4], 5: [4, 2, 3], 6: [3], 7: [0, 1, 2], 8: [2, 3, 4] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const line = c.during(7, 8);
  const nodes = line ? LINE : LOOP;
  const active = c.during(2, 8);
  const slowPath = c.pick(SLOW);
  const fastPath = c.pick(FAST);
  const met = s === 5 || s === 6;
  /** Where a pointer tag sits next to its node. */
  const tag = (i: number, who: 'slow' | 'fast'): Point => {
    const n = nodes[i]!;
    if (!line && i >= 3) return [n.x + 95, n.y + (who === 'slow' ? -23 : 23)];
    return [n.x, n.y + (who === 'slow' ? -62 : 62)];
  };
  const pathOf = (p: number[], who: 'slow' | 'fast') => (p.length === 1 ? [tag(p[0]!, who), tag(p[0]!, who)] : p.map((i) => tag(i, who)));
  const toneOf = (i: number): Tone => (s === 6 && i === 3 ? 'success' : 'ink');
  const same = met ? 'True' : 'False';

  return (
    <>
      <SceneTitle sub="does following the arrows ever lead back?">Cycle in a linked list</SceneTitle>
      <CodeBlock x={40} y={125} w={500} lineH={33} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 2: [2], 3: [3, 4, 5, 6], 5: [6, 7], 6: [4, 5], 7: [6], 8: [3, 8], 9: [] })} highlightTone={s === 5 ? 'success' : 'accent'} />

      {nodes.map((n, i) =>
        line && i === 4 ? (
          <Label key="none" x={n.x} y={n.y} size="sm" mono tone="faint">None</Label>
        ) : (
          <Box key={`${line}${i}`} x={n.x} y={n.y} w={82} h={62} label={String(n.v)} mono tone={toneOf(i)} fill={toneOf(i) === 'ink' ? 'surface' : 'soft'} />
        ),
      )}
      {nodes.slice(1).map((n, i) => {
        const a = nodes[i]!;
        const vertical = a.x === n.x;
        return <Arrow key={`${line}a${i}`} from={vertical ? [a.x, a.y + 31] : [a.x + 41, a.y]} to={vertical ? [n.x, n.y - 31] : [n.x - 41, n.y]} trim={[3, 5]} tone="muted" />;
      })}
      <Arrow from={[609, 660]} to={[491, 588]} trim={[3, 5]} tone={s === 0 ? 'accent' : 'muted'} width={s === 0 ? 'bold' : 'base'} show={!line} delay={s === 0 ? 0.8 : 0} />

      {s === 5 && <Box x={LOOP[3]!.x} y={LOOP[3]!.y} w={82} h={62} label="7" mono tone="success" fill="soft" glow glowTone="success" delay={2.2} />}
      {s === 7 && [1, 2].map((i) => <Box key={i} x={LINE[i]!.x} y={LINE[i]!.y} w={82} h={62} label="7" mono tone="danger" fill="soft" delay={2.2} />)}
      {active && <Travel key={`s${s}`} path={pathOf(slowPath, 'slow')} label="slow" tone="info" delay={0.1} duration={1} />}
      {active && <Travel key={`f${s}`} path={pathOf(fastPath, 'fast')} label="fast" tone="accent" delay={0.1} duration={2} />}

      <Label x={580} y={150} anchor="start" size="sm" tone="muted" wrap={380} show={s === 0} delay={0.8}>5 points back to 2: a walk along this list never ends</Label>
      <Label x={580} y={155} anchor="start" size="sm" wrap={380} show={s === 1}>set of visited nodes: seeing one again means a cycle</Label>
      <Label x={580} y={245} anchor="start" size="sm" tone="danger" wrap={380} show={s === 1} delay={0.6}>it works, but may store all n nodes</Label>
      <Label x={580} y={150} anchor="start" size="sm" tone="info" show={active}>slow: 1 node per turn</Label>
      <Label x={580} y={190} anchor="start" size="sm" tone="accent" show={active}>fast: 2 nodes per turn</Label>
      <Label key={`is${s}`} x={580} y={255} anchor="start" size="sm" mono weight={650} tone={met ? 'success' : 'ink'} show={c.during(3, 8)} delay={s === 6 ? 0 : 2.3}>{`slow is fast → ${same}`}</Label>
      <Label key={`n${s}`} x={580} y={325} anchor="start" size="sm" weight={650} tone={s === 7 ? 'danger' : met ? 'success' : 'muted'} wrap={390} show={c.during(3, 8)} delay={s === 6 ? 0.3 : 2.6}>
        {c.pick({ 3: 'different nodes', 4: 'different nodes, both inside the loop now', 5: 'the same node: return True', 6: 'every turn, fast gets one node closer', 7: 'both values are 7, but these are two different nodes', 8: 'fast fell off the end: return False' })}
      </Label>
      <Label x={580} y={160} anchor="start" size="sm" tone="success" weight={650} wrap={380} show={s >= 9}>two pointers: O(n) time, O(1) extra memory</Label>
      <Label x={580} y={255} anchor="start" size="sm" tone="muted" wrap={380} show={s >= 9} delay={0.4}>visited set: O(n) time, O(n) extra memory</Label>
      {s === 2 && <Label x={210} y={690} size="sm" tone="faint">both start at the head</Label>}
    </>
  );
}

export default defineChapter({
  title: 'Detect whether a linked list has a cycle',
  steps: [
    { caption: 'In a **linked list** each node points to the next one. Here the last node, 5, points **back** to 2. That is a cycle. How can code notice it without walking forever?', duration: 9500 },
    { caption: 'The simple answer is a set of nodes already visited. It works, but it may have to store every node. Can we do it with almost no memory?', duration: 8500 },
    { caption: 'Yes, with two pointers. Both start at the first node, called the head. `slow` moves **one** node per turn, `fast` moves **two**.', duration: 8000 },
    { caption: 'First turn: `slow` goes to 7, `fast` goes to 2. They are on different nodes, so the loop goes on.', duration: 7500 },
    { caption: 'Second turn: `slow` enters the loop at 2, and `fast` jumps to 5.', duration: 7000 },
    {
      caption: 'Third turn: `fast` goes from 5 round to 2 and on to 7. `slow` steps onto **the same node**. They met, so there is a cycle.',
      duration: 9000,
      checkpoint: {
        prompt: 'slow is on 2 and fast is on 5, which points back to 2. After the next turn, where are they?',
        options: ['On the same node', 'fast is one node ahead', 'fast has left the list'],
        answer: 0,
        explanation: 'slow: 2 → 7. fast: 5 → 2 → 7. Both land on the node after 2.',
      },
    },
    { caption: 'This always works. Inside the loop, `fast` gains exactly **one** node on `slow` every turn, so it cannot jump over it. It must land on it.', duration: 8500 },
    { caption: 'A trap: a list may hold equal **values**. Here both pointers stand on a 7, yet nothing loops. So compare the nodes with `is`, not their values.', duration: 10000 },
    { caption: 'In this list `fast` runs off the end and becomes `None`. The `while` loop stops and the function returns **False**.', duration: 8500 },
    { caption: 'In the interview: offer the visited set first, then the two pointers. Both take **O(n)** time for n nodes, but the pointers need only **O(1)** extra memory.', duration: 9000 },
  ],
  Scene,
});
