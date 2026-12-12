'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   houses (tree nodes) ink · the node computing now accent · pairs travelling up warning
 *   finished (take, skip) pairs success · the tempting wrong choice danger
 */

const R = 32;
const X0 = 776;
const W = 400;
const Y0 = 210;
const GAP = 125;
const pos = (slot: number): Point => {
  const d = Math.floor(Math.log2(slot));
  const span = W / 2 ** d;
  return [X0 - W / 2 + span * (slot - 2 ** d + 0.5), Y0 + d * GAP];
};

// heap-style slots: children of slot k are 2k and 2k+1
const NODES = [
  { id: 'r', val: 3, slot: 1 },
  { id: 'a', val: 4, slot: 2 },
  { id: 'b', val: 5, slot: 3 },
  { id: 'a1', val: 1, slot: 4 },
  { id: 'a2', val: 3, slot: 5 },
  { id: 'b2', val: 1, slot: 7 },
];
const SLOT = new Map(NODES.map((n) => [n.id, n.slot]));
const P = (id: string) => pos(SLOT.get(id) ?? 1);
const PARENT: Record<string, string> = { a: 'r', b: 'r', a1: 'a', a2: 'a', b2: 'b' };
const KIDS: Record<string, string[]> = { r: ['a', 'b'], a: ['a1', 'a2'], b: ['b2'] };

// (take, skip) per node, computed in rob.py, and the step it is finished on
const PAIR: Record<string, [number, number]> = { a1: [1, 0], a2: [3, 0], b2: [1, 0], a: [4, 4], b: [5, 1], r: [8, 9] };
const DONE_AT: Record<string, number> = { a1: 3, a2: 3, b2: 3, a: 4, b: 4, r: 5 };

const CODE = 'def best(node):\n    if node is None:\n        return (0, 0)  # take, skip\n    lt, ls = best(node.left)\n    rt, rs = best(node.right)\n    take = node.val + ls + rs\n    skip = max(lt, ls) + max(rt, rs)\n    return (take, skip)';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 7;
  const live = c.pick<string[]>({ 0: [], 3: ['a1', 'a2', 'b2'], 4: ['a', 'b'], 5: ['r'], 6: [] });
  const wrong = s === 1;
  const robbed = s === 1 ? ['r', 'a1', 'a2', 'b2'] : s >= 5 && s <= 6 ? ['a', 'b'] : [];

  const nodeTone = (id: string): Tone => {
    if (wrong && robbed.includes(id)) return 'danger';
    if (s === 1 && (id === 'a' || id === 'b')) return 'success';
    if (live.includes(id)) return 'accent';
    if (s >= 5 && robbed.includes(id)) return 'success';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="each node returns (take, skip) to its parent">DP on trees: house robber</SceneTitle>

      {!card && (
        <>
          {s >= 2 && <CodeBlock x={8} y={150} w={576} lineH={38} code={CODE} highlight={c.pick({ 2: [6, 7], 3: [2, 3], 4: [6, 7], 5: [6, 7], 6: [] })} focus={s >= 3 && s <= 5} />}
          {s < 2 && (
            <Label x={60} y={300} anchor="start" size="sm" tone="muted" wrap={380}>
              {s === 0 ? 'Each node is a house with money. You may not rob a house and its direct parent or child.' : 'rob alternate levels: 3 + 1 + 3 + 1 = 8, but 4 + 5 = 9'}
            </Label>
          )}

          {NODES.filter((n) => n.id !== 'r').map((n) => (
            <Arrow key={`e${n.id}`} from={P(PARENT[n.id] ?? 'r')} to={P(n.id)} head="none" tone="faint" trim={R} draw={false} />
          ))}
          {NODES.map((n) => {
            const t = nodeTone(n.id);
            return <Box key={n.id} x={P(n.id)[0]} y={P(n.id)[1]} w={R * 2} h={R * 2} radius={R} label={String(n.val)} mono labelSize="sm" tone={t} fill={t === 'ink' ? 'surface' : 'soft'} glow={s === 5 && n.id === 'r'} glowTone="success" />;
          })}

          {/* pairs travelling up from the children */}
          {live.flatMap((id) => (KIDS[id] ?? []).map((k, j) => <Travel key={`t${s}${k}`} path={[P(k), P(id)]} duration={1.1} delay={0.3 + j * 0.15} w={20} h={20} tone="warning" absorb />))}

          {/* finished pairs */}
          {s >= 2 &&
            NODES.map((n) =>
              (DONE_AT[n.id] ?? 99) <= s ? (
                <Label key={`p${n.id}`} x={P(n.id)[0] + (n.slot < 4 ? R + 8 : 0)} y={P(n.id)[1] + (n.slot < 4 ? 0 : R + 24)} anchor={n.slot < 4 ? 'start' : 'middle'} size="sm" mono weight={650} tone="success" delay={live.includes(n.id) ? 1.4 : 0}>
                  {`(${PAIR[n.id]![0]},${PAIR[n.id]![1]})`}
                </Label>
              ) : null,
            )}

          <Label x={500} y={640} size="sm" mono tone="ink" show={s === 2}>take = val + both children&apos;s skip</Label>
          <Label x={500} y={685} size="sm" mono tone="ink" show={s === 2}>skip = sum of each child&apos;s better value</Label>
          <Label x={500} y={660} size="sm" mono tone="ink" show={s === 3} delay={1.4}>leaf: take = val, skip = 0</Label>
          <Label x={500} y={640} size="sm" mono tone="ink" show={s === 4} delay={1.4}>4: take 4+0+0 = 4 · skip 1+3 = 4</Label>
          <Label x={500} y={685} size="sm" mono tone="ink" show={s === 4} delay={1.6}>5: take 5+0 = 5 · skip 1 = 1</Label>
          <Label x={500} y={640} size="sm" mono tone="ink" show={s === 5} delay={1.4}>take = 3 + 4 + 1 = 8</Label>
          <Label x={500} y={685} size="sm" mono tone="success" show={s === 5} delay={1.6}>skip = max(4,4) + max(5,1) = 9</Label>
          <Label x={500} y={660} size="sm" tone="success" show={s === 6}>each node visited once: O(n) time, O(h) stack</Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={260} size="md" weight={650}>post-order: children report, the parent combines</Label>
          <Label x={500} y={350} size="sm" mono tone="success">take = val + left.skip + right.skip</Label>
          <Label x={500} y={410} size="sm" mono tone="success">skip = max(left) + max(right)</Label>
          <Label x={500} y={500} size="sm" tone="muted">answer = max(root pair) · O(n) time</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Take or skip, from the leaves up',
  steps: [
    { caption: 'Houses are arranged as a binary tree, each holding some money. You cannot rob a house together with its direct parent or child. What is the most you can take?', duration: 10000 },
    { caption: 'A tempting rule: rob every other level, the root plus its grandchildren: 3 + 1 + 3 + 1 = **8**. But robbing just 4 and 5 gives **9**. Each node really has to compare "rob me" against "skip me".', duration: 12000 },
    { caption: 'So every node returns **two** numbers about its subtree: **take**, the best loot if this node is robbed, and **skip**, the best loot if it is not. The parent needs both, because its own choice depends on what the children did.', duration: 13000 },
    { caption: 'Work from the leaves up (post-order). A leaf returns (val, 0): rob it, or skip it and get nothing. Leaves 1, 3 and 1 report (1, 0), (3, 0) and (1, 0).', duration: 10000 },
    { caption: 'Node 4: take = 4 + skip of both children = 4 + 0 + 0 = 4. skip = best of each child = 1 + 3 = 4. So (4, 4). Node 5: take = 5 + 0 = 5, skip = max(1, 0) = 1. So (5, 1).', duration: 13000 },
    {
      caption: 'The root: take = 3 + 4 + 1 = 8. skip = max(4, 4) + max(5, 1) = **9**. The answer is the larger: 9, by robbing 4 and 5.',
      duration: 11000,
      checkpoint: { prompt: 'Node 4 reports (4, 4) and node 5 reports (5, 1). What is the root\'s skip = max(4, 4) + max(5, 1)?', options: ['8', '9', '10'], answer: 1, explanation: 'If the root is skipped, each child picks its better value: 4 from node 4 and 5 from node 5, total 9. That beats take = 8.' },
    },
    { caption: 'Each node is computed once from its children\'s pairs, so the whole tree costs O(n) time, plus O(h) stack for the recursion, where h is the height.', duration: 9000 },
    { caption: 'Interview answer: do a post-order traversal where each node returns (take, skip). take = val + both children\'s skip; skip = the sum of each child\'s better value. The answer is the max at the root. O(n) time, O(h) stack.', duration: 12000 },
  ],
  Scene,
});
