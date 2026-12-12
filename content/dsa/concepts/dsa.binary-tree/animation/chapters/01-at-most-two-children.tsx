'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, layoutTree, useLessonClock, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes ink · the node or link being explained accent · None (missing child) faint
 *   the shape that satisfies the rule success · the node that breaks it danger
 */

interface BN {
  id: string;
  v: string;
  l?: BN | null;
  r?: BN | null;
}
const N = (id: string, l: BN | null = null, r: BN | null = null): BN => ({ id, v: id.replace(/\D.*$/, '') || id, l, r });

// a missing sibling keeps a placeholder so a lone child still sits on its own side
function toLayout(n: BN): TreeNode {
  if (!n.l && !n.r) return { id: n.id };
  return { id: n.id, children: [n.l ? toLayout(n.l) : { id: `${n.id}-noneL` }, n.r ? toLayout(n.r) : { id: `${n.id}-noneR` }] };
}

interface BinTreeProps {
  root: BN;
  x: number;
  y: number;
  gap?: number;
  level?: number;
  r?: number;
  tones?: Record<string, Tone>;
  showNone?: boolean;
  show?: boolean;
  delay?: number;
}

function BinTree({ root, x, y, gap = 40, level = 110, r = 30, tones = {}, showNone = false, show = true, delay = 0 }: BinTreeProps) {
  if (!show) return null;
  const laid = layoutTree(toLayout(root), { x, y, levelGap: level, nodeGap: gap, keyW: 56, nodeR: r });
  const pos = new Map(laid.map((l) => [l.node.id, l]));
  const labels = new Map<string, string>();
  const walk = (n: BN | null | undefined) => {
    if (!n) return;
    labels.set(n.id, n.v);
    walk(n.l);
    walk(n.r);
  };
  walk(root);
  return (
    <g>
      {laid.map((l) => {
        const p = l.parent ? pos.get(l.parent) : undefined;
        if (!p) return null;
        const none = !labels.has(l.node.id);
        if (none && !showNone) return null;
        return <Arrow key={`e-${l.node.id}`} from={[p.x, p.y]} to={[l.x, l.y]} head="none" tone={none ? 'faint' : 'muted'} dashed={none} trim={[r, none ? 18 : r]} draw={false} delay={delay} />;
      })}
      {laid.map((l) => {
        const lab = labels.get(l.node.id);
        if (lab === undefined) {
          return showNone ? (
            <Label key={l.node.id} x={l.x} y={l.y} size="xs" mono tone="faint" delay={delay}>
              None
            </Label>
          ) : null;
        }
        const tone = tones[l.node.id];
        return <Box key={l.node.id} x={l.x} y={l.y} w={r * 2} h={r * 2} radius={r} label={lab} mono labelSize="sm" tone={tone ?? 'ink'} fill={tone ? 'soft' : 'surface'} delay={delay} />;
      })}
    </g>
  );
}

const MAIN = N('1', N('2', N('4'), N('5')), N('3'));
const LEFT_ONLY = N('1a', N('2a'), null);
const RIGHT_ONLY = N('1b', null, N('2b'));
const FULL = N('1f', N('2f'), N('3f', N('4f'), N('5f')));
const COMPLETE = N('1c', N('2c', N('4c'), N('5c')), N('3c', N('6c'), null));
const PERFECT = N('1p', N('2p', N('4p'), N('5p')), N('3p', N('6p'), N('7p')));

const CODE = 'class TreeNode:\n    def __init__(self, val):\n        self.val = val\n        self.left = None\n        self.right = None';
const COLS = [170, 500, 830] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  const shapes = s >= 4 && s <= 7;
  const mainTones = c.pick<Record<string, Tone>>({ 0: {}, 1: { '2': 'accent' }, 2: { '3': 'accent' } });

  return (
    <>
      <SceneTitle sub="every node has a left and a right link, either may be None">Binary tree</SceneTitle>

      <BinTree root={MAIN} x={s >= 1 ? 720 : 500} y={230} gap={50} level={120} r={34} tones={mainTones} showNone={s === 2} show={s <= 2} />
      <Label x={500} y={640} size="sm" tone="muted" wrap={760} show={s === 0} delay={0.4}>
        at most two children per node: a left one and a right one
      </Label>
      <CodeBlock x={50} y={200} w={430} lineH={40} code={CODE} highlight={c.pick({ 1: [3, 4, 5], 2: [4, 5] })} show={s === 1 || s === 2} />
      <Label x={265} y={480} size="sm" tone="accent" wrap={400} show={s === 1} delay={0.4}>
        node 2: val = 2, left → 4, right → 5
      </Label>
      <Label x={265} y={480} size="sm" tone="faint" wrap={400} show={s === 2} delay={0.4}>
        node 3 is a leaf: both links are None
      </Label>

      {/* the side is part of the structure */}
      <BinTree root={LEFT_ONLY} x={330} y={280} gap={80} r={34} tones={{ '2a': 'accent' }} showNone show={s === 3} />
      <BinTree root={RIGHT_ONLY} x={670} y={280} gap={80} r={34} tones={{ '2b': 'accent' }} showNone show={s === 3} />
      <Label x={330} y={490} size="sm" mono tone="muted" show={s === 3}>only a left child</Label>
      <Label x={670} y={490} size="sm" mono tone="muted" show={s === 3}>only a right child</Label>
      <Label x={500} y={600} size="sm" tone="accent" wrap={760} show={s === 3} delay={0.5}>
        same values, different trees: left vs right matters
      </Label>

      {/* full, complete, perfect side by side */}
      {shapes && (
        <>
          <BinTree root={FULL} x={COLS[0]} y={260} gap={14} level={95} r={26} tones={s === 4 ? { '1f': 'success', '3f': 'success' } : {}} />
          <BinTree root={COMPLETE} x={COLS[1]} y={260} gap={14} level={95} r={26} tones={s === 5 ? { '6c': 'success' } : s === 4 ? { '3c': 'danger' } : {}} show={s >= 5 || s === 4} />
          <BinTree root={PERFECT} x={COLS[2]} y={260} gap={14} level={95} r={26} tones={s === 6 ? { '4p': 'success', '5p': 'success', '6p': 'success', '7p': 'success' } : {}} show={s >= 6} />
          <Label x={COLS[0]} y={560} size="sm" weight={650} tone={s === 4 ? 'success' : 'ink'}>full</Label>
          <Label x={COLS[1]} y={560} size="sm" weight={650} tone={s === 5 ? 'success' : 'ink'} show={s >= 5}>complete</Label>
          <Label x={COLS[2]} y={560} size="sm" weight={650} tone={s === 6 ? 'success' : 'ink'} show={s >= 6}>perfect</Label>
          <Label x={COLS[0]} y={600} size="xs" tone="muted" wrap={290} show={s >= 4}>0 or 2 children each</Label>
          <Label x={COLS[1]} y={600} size="xs" tone="muted" wrap={290} show={s >= 5}>last level fills from the left</Label>
          <Label x={COLS[2]} y={600} size="xs" tone="muted" wrap={290} show={s >= 6}>every level full</Label>
          <Label x={COLS[1]} y={660} size="sm" tone="danger" wrap={460} show={s === 4} delay={0.4}>
            node 3 here has one child: not full
          </Label>
          <Label x={500} y={680} size="sm" tone="muted" wrap={900} show={s === 7}>
            level d holds at most 2^d nodes: 1 + 2 + 4 = 7 = 2^3 - 1
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={260} size="md" weight={650}>binary tree: at most two children</Label>
          <Label x={500} y={330} size="sm" mono tone="accent">node = val, left, right (None if missing)</Label>
          <Label x={500} y={400} size="sm" tone="success">full: 0 or 2 children · complete: fills from the left</Label>
          <Label x={500} y={460} size="sm" tone="success">perfect: every level full (so also full and complete)</Label>
          <Label x={500} y={540} size="sm" tone="muted" wrap={820}>complete tree with n nodes: height about log₂ n</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'At most two children',
  steps: [
    { caption: 'A **binary tree** is a tree where every node has **at most two** children, called the **left** child and the **right** child.', duration: 7500 },
    { caption: 'Each node is an object with three fields: its value, a `left` link and a `right` link. Node 2 has value 2, left points to 4, right points to 5.', duration: 9000 },
    { caption: 'A missing child is `None`. Node 3 has both links `None`, so it is a leaf. The whole tree is reached through one variable, `root`, like `head` in a linked list.', duration: 9500 },
    { caption: '**Left and right matter.** A root with only a left child and a root with only a right child are different trees, even with the same values.', duration: 8500 },
    { caption: 'Three named shapes. **Full**: every node has 0 or 2 children, never one. The left tree is full. The middle tree is not: its node 3 has a single child.', duration: 10000 },
    { caption: '**Complete**: every level is filled except possibly the last, and the last level fills **from the left** with no gaps. The middle tree is complete, even though it is not full.', duration: 10000 },
    {
      caption: '**Perfect**: every level is completely filled, so all leaves sit at the same depth. A perfect tree is therefore **both** full and complete.',
      duration: 9500,
      checkpoint: {
        prompt: 'A perfect binary tree has every level completely filled. Which other shapes is it automatically?',
        options: ['Only full', 'Only complete', 'Both full and complete'],
        answer: 2,
        explanation: 'Every internal node has two children, so it is full; no level has gaps, so it is complete.',
      },
    },
    { caption: 'Why shapes matter: level d holds at most 2^d nodes, so a perfect tree of height 2 has 1 + 2 + 4 = 7 nodes. A complete tree with n nodes has height about log₂ n: short paths, fast operations.', duration: 11000 },
    { caption: 'Interview answer: a binary tree gives each node at most two children, left and right, with None for a missing one. Full: 0 or 2 children per node. Complete: all levels filled but the last, which fills from the left. Perfect: all levels filled.', duration: 11500 },
  ],
  Scene,
});
