'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tree nodes ink · the node working right now accent · depths travelling up warning
 *   the value a node returns success · the global best and its path info
 */

const R = 30;
const X0 = 540;
const W = 440;
const Y0 = 210;
const GAP = 120;
const pos = (slot: number): Point => {
  const d = Math.floor(Math.log2(slot));
  const span = W / 2 ** d;
  return [X0 + span * (slot - 2 ** d + 0.5), Y0 + d * GAP];
};

// heap-style slots: children of slot k are 2k (left) and 2k+1 (right)
const NODES: { id: string; slot: number }[] = [
  { id: '1', slot: 1 },
  { id: '2', slot: 2 },
  { id: '4', slot: 4 },
  { id: '5', slot: 5 },
  { id: '7', slot: 8 },
  { id: '8', slot: 11 },
];
const SLOT = new Map(NODES.map((n) => [n.id, n.slot]));
const P = (id: string) => pos(SLOT.get(id) ?? 1);
const PARENT: Record<string, string> = { '2': '1', '4': '2', '5': '2', '7': '4', '8': '5' };

// what each node returns upward (its depth) and the step it finishes on
const RET: Record<string, number> = { '7': 1, '8': 1, '4': 2, '5': 2, '2': 3, '1': 4 };
const DONE_AT: Record<string, number> = { '7': 2, '8': 2, '4': 3, '5': 3, '2': 5, '1': 6 };
const KIDS: Record<string, string[]> = { '4': ['7'], '5': ['8'], '2': ['4', '5'], '1': ['2'] };
const DIAM_EDGES = ['4', '7', '5', '8'];

const CODE = 'best = 0\ndef depth(node):\n    global best\n    if node is None:\n        return 0\n    left = depth(node.left)\n    right = depth(node.right)\n    through = left + right\n    best = max(best, through)\n    return 1 + max(left, right)';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  const live = c.pick<string[]>({ 0: [], 2: ['7', '8'], 3: ['4', '5'], 4: ['2'], 5: [], 6: ['1'], 7: [] });
  const best = c.pick({ 0: 0, 3: 1, 4: 4 });
  const showPath = s === 1 || (s >= 4 && s <= 6);
  const nodeTone = (id: string): Tone => (live.includes(id) ? 'accent' : (DONE_AT[id] ?? 99) <= s ? 'success' : 'ink');

  return (
    <>
      <SceneTitle sub="return one arm up, record the bend in a global best">Diameter: two values per node</SceneTitle>

      {!card && s <= 6 && (
        <>
          <CodeBlock x={16} y={140} w={500} lineH={36} code={CODE} highlight={c.pick({ 0: [], 1: [8], 2: [10], 3: [8, 9], 5: [10], 6: [8, 9] })} focus={s >= 1} />

          {NODES.filter((n) => n.slot > 1).map((n) => {
            const on = showPath && DIAM_EDGES.includes(n.id);
            return <Arrow key={`e${n.id}`} from={P(PARENT[n.id] ?? '1')} to={P(n.id)} head="none" tone={on ? 'info' : 'faint'} width={on ? 'bold' : 'base'} trim={R} draw={false} />;
          })}
          {NODES.map((n) => {
            const t = nodeTone(n.id);
            return <Box key={n.id} x={P(n.id)[0]} y={P(n.id)[1]} w={R * 2} h={R * 2} radius={R} label={n.id} mono labelSize="sm" tone={t} fill={t === 'ink' ? 'surface' : 'soft'} glow={s === 4 && n.id === '2'} glowTone="info" />;
          })}

          {/* depths travelling up from the children */}
          {live.flatMap((id) => (KIDS[id] ?? []).map((k, j) => <Travel key={`t${s}${k}`} path={[P(k), P(id)]} duration={1.1} delay={0.3 + j * 0.15} w={20} h={20} tone="warning" absorb />))}

          {/* the value each node returns upward */}
          {NODES.map((n) =>
            (DONE_AT[n.id] ?? 99) <= s && n.id !== '1' ? (
              <Label key={`r${n.id}`} x={P(n.id)[0] + R + 10} y={P(n.id)[1] - R} anchor="start" size="sm" mono weight={650} tone="success" delay={live.includes(n.id) || s === DONE_AT[n.id] ? 1.5 : 0}>
                {`↑${RET[n.id]}`}
              </Label>
            ) : null,
          )}

          {/* the global best */}
          <Box x={890} y={420} w={170} h={90} label={`best = ${best}`} mono labelSize="sm" tone="info" fill="soft" glow={s === 4} glowTone="info" show={s >= 2} />
          <Label x={890} y={490} size="xs" tone="muted" show={s >= 2}>longest path so far</Label>

          <Label x={700} y={660} size="sm" tone="muted" wrap={600} show={s === 0} delay={0.4}>
            diameter = edges on the longest path between any two nodes
          </Label>
          <Label x={700} y={660} size="sm" tone="info" wrap={600} show={s === 1} delay={0.4}>
            every path bends at its highest node: left arm + right arm
          </Label>
          <Label x={700} y={660} size="sm" tone="ink" wrap={600} show={s === 3} delay={1.5}>
            node 4: through = 1 + 0 = 1, returns 2
          </Label>
          <Label x={700} y={660} size="sm" tone="info" wrap={600} show={s === 4} delay={1.5}>
            node 2: through = 2 + 2 = 4 → best = 4
          </Label>
          <Label x={700} y={660} size="sm" tone="success" wrap={600} show={s === 5} delay={0.4}>
            node 2 returns one arm: 1 + max(2, 2) = 3
          </Label>
          <Label x={700} y={660} size="sm" tone="ink" wrap={600} show={s === 6} delay={1.5}>
            root: through = 3 + 0 = 3, best stays 4
          </Label>
        </>
      )}

      {/* step 7: pass up vs pass down */}
      {s === 7 && (
        <>
          <Box x={270} y={380} w={400} h={260} tone="success" fill="soft" />
          <Label x={270} y={290} size="sm" weight={650} tone="success">pass values UP</Label>
          <Label x={270} y={390} size="sm" tone="ink" wrap={340}>diameter, maximum path sum: a child returns its best downward arm; the parent tries bending through itself</Label>
          <Box x={730} y={380} w={400} h={260} tone="warning" fill="soft" delay={0.6} />
          <Label x={730} y={290} size="sm" weight={650} tone="warning" delay={0.6}>pass values DOWN</Label>
          <Label x={730} y={390} size="sm" tone="ink" wrap={340} delay={0.6}>root-to-leaf path sum: each call gets the remaining target, target − node.val, and checks it at a leaf</Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>each node: record the bend, return one arm</Label>
          <Label x={500} y={330} size="sm" mono tone="info">best = max(best, left + right)</Label>
          <Label x={500} y={390} size="sm" mono tone="success">return 1 + max(left, right)</Label>
          <Label x={500} y={470} size="sm" tone="muted" wrap={820}>the longest path may skip the root, so keep a global best</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={820}>O(n) time · O(h) stack space</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Bend here or go up',
  steps: [
    { caption: 'The **diameter** of a tree is the number of edges on the longest path between any two nodes. That path does not have to pass through the root. How do we find it in one walk?', duration: 10000 },
    { caption: 'Any path has a highest node where it **bends**. There, the path is the longest arm going down-left plus the longest arm going down-right. So each node needs the **depth** of both children.', duration: 11000 },
    { caption: 'Leaves 7 and 8 hear 0 from their empty children. The path bending at a leaf has 0 edges. Each leaf returns a depth of **1** to its parent.', duration: 9500 },
    { caption: 'Node 4 hears 1 from 7 and 0 from its empty right side: a path through 4 has 1 edge, so best becomes 1. It returns depth 2. Node 5 does the same with 8.', duration: 11000 },
    {
      caption: 'Node 2 hears 2 from each side. The path bending at 2 is 7, 4, 2, 5, 8: **4 edges**. The global best becomes 4.',
      duration: 11000,
      checkpoint: {
        prompt: 'Node 2 hears depth 2 from its left child and depth 2 from its right child. How many edges does the longest path bending at node 2 have?',
        options: ['3', '4', '5'],
        answer: 1,
        explanation: 'Left arm 2 edges plus right arm 2 edges: 7, 4, 2, 5, 8 has 4 edges.',
      },
    },
    { caption: 'But node 2 returns only **one arm** to its parent: `1 + max(2, 2) = 3`. A path that continues upward through the root cannot use both of 2\'s arms, because a path cannot fork.', duration: 11500 },
    { caption: 'The root hears 3 from the left and 0 from the right: a path through the root has only 3 edges. Best stays **4**. The answer skipped the root, which is why we keep a global best.', duration: 11000 },
    { caption: 'Some path problems pass values **up** like this; maximum path sum works the same way with node values instead of edges. Root-to-leaf **path sum** passes a value **down** instead: the target minus each node\'s value.', duration: 12000 },
    { caption: 'Interview answer: for diameter, each node gets its children\'s depths, records `left + right` in a global best, and returns `1 + max(left, right)`. One O(n) walk with O(h) stack space.', duration: 10500 },
  ],
  Scene,
});
