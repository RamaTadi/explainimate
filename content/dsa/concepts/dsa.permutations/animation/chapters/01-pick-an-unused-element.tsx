'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Tree, defineChapter, useLessonClock, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   explored calls ink · current path and used flags accent
 *   finished orderings success · skipped (already used) faint
 */

const CODE = `def build(path):
    if len(path) == len(nums):
        res.append(path[:])
        return
    for i in range(len(nums)):
        if used[i]:
            continue
        used[i] = True  # choose
        path.append(nums[i])
        build(path)  # explore
        path.pop()  # un-choose
        used[i] = False`;

const NUMS = ['1', '2', '3'];

interface Frame {
  seen: string[]; // tree nodes visited so far, named by their path
  path: string;
  hl: number[];
}
const B1 = ['', '1', '12', '123', '13', '132'];
const B2 = ['2', '21', '213', '23', '231'];
const B3 = ['3', '31', '312', '32', '321'];
const FRAMES: Frame[] = [
  { seen: [''], path: '', hl: [] },
  { seen: ['', '1'], path: '1', hl: [8, 9] },
  { seen: ['', '1', '12'], path: '12', hl: [6, 7, 8, 9] },
  { seen: ['', '1', '12', '123'], path: '123', hl: [2, 3] },
  { seen: ['', '1', '12', '123', '13'], path: '13', hl: [11, 12, 8, 9] },
  { seen: B1, path: '132', hl: [2, 3] },
  { seen: [...B1, ...B2], path: '231', hl: [2, 3] },
  { seen: [...B1, ...B2, ...B3], path: '', hl: [] },
];

function tree(seen: Set<string>, path: string, p = ''): TreeNode {
  const kids = NUMS.filter((d) => !p.includes(d))
    .map((d) => p + d)
    .filter((q) => seen.has(q));
  let tone: Tone | undefined;
  if (p.length === 3) tone = 'success';
  else if (p && path.startsWith(p)) tone = 'accent';
  return { id: p || 'root', label: p ? p[p.length - 1] : '·', tone, children: kids.map((q) => tree(seen, path, q)) };
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const f = FRAMES[Math.min(s, FRAMES.length - 1)]!;
  const seen = new Set(f.seen);
  const results = f.seen.filter((p) => p.length === 3);
  const chips = f.path.split('').filter(Boolean);
  const used = NUMS.map((d) => f.path.includes(d));
  const usedHl: Record<number, Tone> = {};
  used.forEach((u, i) => {
    if (u) usedHl[i] = 'accent';
  });

  return (
    <>
      <SceneTitle sub="every ordering of [1, 2, 3], one position per level">Generating permutations</SceneTitle>

      <CodeBlock x={15} y={130} w={540} lineH={33} code={CODE} highlight={s >= 8 ? [6, 7, 8] : f.hl} focus={s >= 1} />

      <Tree root={tree(seen, f.path)} x={785} y={165} levelGap={100} nodeGap={14} nodeR={24} />
      <Label x={785} y={520} size="xs" tone="faint" show={s <= 1}>each edge picks one unused number</Label>

      {/* nums with used flags */}
      <Label x={40} y={605} anchor="start" size="sm" tone="muted">nums</Label>
      <Cells x={110} y={605} cell={64} values={NUMS} highlight={usedHl} indices={false} />
      <Label x={40} y={662} anchor="start" size="sm" tone="muted">used</Label>
      {used.map((u, i) => (
        <Label key={`u${i}`} x={110 + i * 70 + 32} y={662} size="xs" mono tone={u ? 'accent' : 'faint'}>
          {u ? 'True' : 'False'}
        </Label>
      ))}

      {/* current path */}
      <Label x={350} y={605} anchor="start" size="sm" tone="muted">path</Label>
      <Cells x={420} y={605} cell={54} values={chips} keys={chips.map((d, i) => `${i}${d}`)} highlight={Object.fromEntries(chips.map((_, i) => [i, 'accent' as Tone]))} indices={false} />
      <Label x={420} y={605} anchor="start" size="sm" tone="faint" show={chips.length === 0 && s >= 1}>[ ]</Label>

      {/* results */}
      <Label x={615} y={605} anchor="start" size="sm" tone="muted" show={s <= 7}>res</Label>
      {results.map((r, i) => (
        <Box key={r} x={720 + (i % 3) * 100} y={i < 3 ? 605 : 665} w={88} h={46} label={r} mono labelSize="sm" tone="success" fill="soft" show={s <= 7} from="up" delay={0.5} />
      ))}

      <Label x={785} y={520} size="sm" tone="success" weight={620} show={s === 7}>3 × 2 × 1 = 6 leaves = 3!</Label>
      <Box x={810} y={655} w={360} h={110} label="O(n · n!) time" sub="n! orderings, each copied in n steps" labelSize="md" tone="accent" fill="soft" show={s === 8} />
      <Box x={500} y={712} w={940} h={52} label="try every unused element, mark it, recurse, unmark it" labelSize="sm" tone="success" fill="soft" show={s >= 9} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Pick an unused element',
  steps: [
    { caption: 'A **permutation** is one ordering of all the items. To build every ordering of `[1, 2, 3]`, fill one position per level of a decision tree. The root is the empty `path`.', duration: 9500 },
    { caption: '**Choose** 1 for the first position: mark `used[0] = True` and append it to `path`, then call `build` again for the second position.', duration: 8500 },
    { caption: 'The second level loops over every number again. 1 is **used**, so it is skipped. 2 is free: mark it and go one level deeper.', duration: 9000 },
    { caption: 'Only 3 is left. `path` now holds 3 numbers, so `[1, 2, 3]` is a full ordering: copy it into `res` and return.', duration: 8000 },
    { caption: '**Un-choose** on the way back: pop 3 and clear its flag, then pop 2 and clear its flag. The loop at the second level moves on and picks 3, so `path` is `[1, 3]`.', duration: 11000 },
    {
      caption: '`used` is `[True, False, True]`, so the only free number is 2. That gives the ordering `[1, 3, 2]`.',
      duration: 8000,
      checkpoint: { prompt: 'path is [1, 3] and used is [True, False, True]. What can the third level pick?', options: ['1 or 2', 'only 2', 'nothing, it is a dead end'], answer: 1, explanation: '1 and 3 are marked used, so the loop skips them. Only 2 is free, giving [1, 3, 2].' },
    },
    { caption: 'Back at the root, 1 is un-chosen and the loop picks 2. The same moves give `[2, 1, 3]` and `[2, 3, 1]`.', duration: 8500 },
    { caption: 'Then 3 first: `[3, 1, 2]` and `[3, 2, 1]`. The first level had 3 options, the second 2, the third 1: **3 × 2 × 1 = 6** orderings, written **3!** (3 factorial).', duration: 11000 },
    { caption: 'Every level scans the **whole** list, because order matters: `[2, 1]` differs from `[1, 2]`. The used flags, not a start index, stop an item appearing twice. n! leaves, each copied in n steps: **O(n · n!)**.', duration: 12000 },
    { caption: 'Interview line: build one position per level; try every element not yet used, mark it, recurse, then unmark it. There are n! orderings, so it takes O(n · n!) time and O(n) extra space.', duration: 11000 },
  ],
  Scene,
});
