'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Tree, defineChapter, layoutTree, useLessonClock, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   decision-tree nodes ink (label = subset so far) · current path (nodes and chips) accent
 *   finished subsets (leaves, results) success · size-2 combinations info
 */

const NUMS = [1, 2, 3];
const CODE = `def go(i):
    if i == len(nums):
        out.append(path[:])
        return
    path.append(nums[i])
    go(i + 1)  # with nums[i]
    path.pop()
    go(i + 1)  # without it`;

// decisions string: '1' = include, '0' = exclude; the subset it builds
const subsetOf = (d: string) => NUMS.filter((_, i) => d[i] === '1');
const label = (d: string) => subsetOf(d).join('') || '∅';
// leaves in the order the search records them (include before exclude)
const TREE = { x: 765, y: 165, levelGap: 95, nodeGap: 5, nodeR: 25 };
const LEAVES = ['111', '110', '101', '100', '011', '010', '001', '000'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const full = s >= 4;
  const visible = c.pick<string[]>({
    0: [''],
    1: ['', '1', '0'],
    2: ['', '1', '0', '11', '111'],
    3: ['', '1', '0', '11', '111', '110'],
  });
  const current = c.pick<string>({ 0: '', 2: '111', 3: '110', 4: '' });
  const seen = (d: string) => full || visible.includes(d);
  const toneOf = (d: string): Tone | undefined => {
    if (s >= 6 && d.length === 3 && subsetOf(d).length === 2) return 'info';
    if (current && current.startsWith(d) && d.length > 0 && s < 4) return d.length === 3 ? 'success' : 'accent';
    if (d.length === 3) return s >= 6 ? 'faint' : 'success';
    return undefined;
  };
  const build = (d: string): TreeNode => ({ id: `n${d}`, label: label(d), tone: toneOf(d), children: d.length < 3 ? [`${d}1`, `${d}0`].filter(seen).map(build) : [] });

  const root = build('');
  const laid = layoutTree(root, { ...TREE, keyW: 56 });
  const at = (d: string): [number, number] => {
    const l = laid.find((n) => n.node.id === `n${d}`);
    return l ? [l.x, l.y] : [0, 0];
  };
  const rootPos = at('');

  const recorded = full ? LEAVES : LEAVES.filter((d) => visible.includes(d));
  const chips = subsetOf(current);

  return (
    <>
      <SceneTitle sub="every item is either in or out">All subsets of [1, 2, 3]</SceneTitle>

      <CodeBlock x={15} y={135} w={490} lineH={34} code={CODE} highlight={c.pick<number[]>({ 0: [], 1: [5, 6, 7, 8], 2: [2, 3], 3: [7, 8], 4: [], 5: [3], 6: [] })} focus={s >= 1 && s <= 5} />

      <Tree root={root} {...TREE} />
      {s >= 1 &&
        (['1', '0'] as const).map((d) => {
          const p = at(d);
          const mx = (rootPos[0] + p[0]) / 2 + (d === '1' ? -50 : 50);
          return (
            <Label key={`edge${d}`} x={mx} y={(rootPos[1] + p[1]) / 2} size="xs" tone="muted">
              {d === '1' ? 'take 1' : 'skip 1'}
            </Label>
          );
        })}

      <Label x={40} y={480} anchor="start" size="sm" tone="muted">path</Label>
      <Cells x={110} y={480} cell={52} values={chips} keys={chips.map(String)} highlight={Object.fromEntries(chips.map((_, i) => [i, 'accent' as Tone]))} indices={false} />

      <Label x={40} y={590} anchor="start" size="sm" tone="muted">out</Label>
      {recorded.map((d, i) => {
        const pair = subsetOf(d).length === 2;
        const tone: Tone = s >= 6 ? (pair ? 'info' : 'faint') : 'success';
        return <Box key={d} x={150 + i * 86} y={590} w={76} h={50} label={label(d)} mono labelSize="sm" tone={tone} fill="soft" from="up" delay={full && s === 4 ? 0.2 + i * 0.12 : 0.5} />;
      })}

      <Label x={500} y={680} size="md" mono tone="success" show={s === 5}>2 × 2 × 2 = 8 = 2³ subsets · O(n · 2ⁿ)</Label>
      <Label x={500} y={680} size="sm" tone="info" show={s === 6}>combinations of size 2: C(3, 2) = 3, record when the path holds 2</Label>
      <Box x={500} y={690} w={900} h={56} label="one in/out decision per item → binary tree with 2ⁿ leaves, one per subset" labelSize="sm" tone="success" fill="soft" show={s >= 7} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'In or out, for every item',
  steps: [
    { caption: 'To list every **subset** of `[1, 2, 3]`, look at the items one at a time and make one decision for each: **include it or exclude it**. The root has decided nothing yet.', duration: 10000 },
    { caption: 'Item 1: the left branch includes it (`path.append`), the right branch skips it. Each level of the tree decides one item.', duration: 8500 },
    { caption: 'Follow the left branches: include 1, include 2, include 3. Every item is decided (`i == len(nums)`), so save a **copy** of the path: `[1, 2, 3]`.', duration: 10000 },
    { caption: 'Back up one level: `path.pop()` removes 3, and the second call explores **without** it. Another leaf: `[1, 2]`.', duration: 8500 },
    {
      caption: 'The search keeps alternating include and exclude until every branch reaches the bottom. **Each leaf is one subset**: 8 of them, from `[1, 2, 3]` down to the empty set.',
      duration: 11000,
      checkpoint: { prompt: 'When the tree is finished, how many leaves (subsets) will it have?', options: ['6', '8', '9'], answer: 1, explanation: 'Each of the 3 items doubles the branches: 2 × 2 × 2 = 8, including the empty set and the full set.' },
    },
    { caption: 'Every item doubles the branches, so n items give **2ⁿ subsets**. Copying each one costs up to n steps: **O(n · 2ⁿ)** time.', duration: 9000 },
    { caption: 'A **combination** of size k is a subset with exactly k items. Size 2: `[1, 2]`, `[1, 3]`, `[2, 3]`, the leaves holding two items. The search can record as soon as the path holds k and stop early.', duration: 11500 },
    { caption: 'Interview line: each element is in or out, so the decisions form a binary tree with 2ⁿ leaves, one per subset; backtracking builds them with one shared path in O(n · 2ⁿ).', duration: 11000 },
  ],
  Scene,
});
