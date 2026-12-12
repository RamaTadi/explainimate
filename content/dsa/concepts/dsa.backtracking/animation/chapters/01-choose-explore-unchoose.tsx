'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Tree, defineChapter, useLessonClock, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   explored nodes ink · current path (nodes and chips) accent
 *   dead ends (rule broken) danger · finished answers success
 */

const CODE = `def build(path):
    if len(path) == 3:
        results.append("".join(path))
        return
    for ch in "ab":
        if path and path[-1] == ch:
            continue  # dead end
        path.append(ch)  # choose
        build(path)  # explore
        path.pop()  # un-choose`;

const dead = (p: string) => /(.)\1/.test(p);

interface Frame {
  seen: string[]; // nodes of the decision tree tried so far, as paths
  path: string; // current contents of `path`
  hl: number[];
}
// depth-first order of the real search, one frame per step
const FRAMES: Frame[] = [
  { seen: [''], path: '', hl: [] },
  { seen: ['', 'a'], path: 'a', hl: [8, 9] },
  { seen: ['', 'a', 'aa', 'ab'], path: 'ab', hl: [6, 7] },
  { seen: ['', 'a', 'aa', 'ab', 'aba'], path: 'aba', hl: [2, 3] },
  { seen: ['', 'a', 'aa', 'ab', 'aba', 'abb'], path: 'ab', hl: [10, 6, 7] },
  { seen: ['', 'a', 'aa', 'ab', 'aba', 'abb', 'b'], path: 'b', hl: [10, 8] },
  { seen: ['', 'a', 'aa', 'ab', 'aba', 'abb', 'b', 'ba', 'bab'], path: 'bab', hl: [2, 3] },
  { seen: ['', 'a', 'aa', 'ab', 'aba', 'abb', 'b', 'ba', 'bab', 'baa', 'bb'], path: '', hl: [6, 7] },
];

function tree(seen: Set<string>, path: string, p = ''): TreeNode {
  const kids = ['a', 'b'].map((ch) => p + ch).filter((q) => seen.has(q));
  let tone: Tone | undefined;
  if (dead(p)) tone = 'danger';
  else if (p.length === 3) tone = 'success';
  else if (p && path.startsWith(p)) tone = 'accent';
  return { id: p || 'root', label: p || '·', tone, children: kids.map((q) => tree(seen, path, q)) };
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const f = FRAMES[Math.min(s, FRAMES.length - 1)]!;
  const seen = new Set(f.seen);
  const results = f.seen.filter((p) => p.length === 3 && !dead(p));
  const deadCount = f.seen.filter(dead).length;
  const chips = f.path.split('').filter(Boolean);

  return (
    <>
      <SceneTitle sub="3-letter strings of a and b, no two equal letters side by side">Backtracking</SceneTitle>

      <CodeBlock x={15} y={135} w={600} lineH={34} code={CODE} highlight={s >= 8 ? [8, 9, 10] : f.hl} focus={s >= 1} />

      <Tree root={tree(seen, f.path)} x={805} y={170} levelGap={105} nodeGap={8} nodeR={26} />

      <Label x={60} y={555} anchor="start" size="sm" tone="muted">path</Label>
      <Cells x={130} y={555} cell={56} values={chips} keys={chips.map((ch, i) => `${i}${ch}`)} highlight={Object.fromEntries(chips.map((_, i) => [i, 'accent' as Tone]))} indices={false} />
      <Label x={330} y={555} anchor="start" size="sm" tone="faint" show={chips.length === 0 && s >= 1}>(empty)</Label>

      <Label x={60} y={640} anchor="start" size="sm" tone="muted">results</Label>
      {results.map((r, i) => (
        <Box key={r} x={210 + i * 120} y={640} w={100} h={50} label={r} mono labelSize="sm" tone="success" fill="soft" from="up" delay={0.6} />
      ))}

      <Label x={790} y={585} size="sm" tone="danger" show={deadCount > 0}>{`${deadCount} dead end${deadCount === 1 ? '' : 's'} dropped at once`}</Label>
      <Label x={790} y={632} size="sm" tone="muted" wrap={400} show={s >= 7}>brute force: all 8 strings built, 6 thrown away</Label>
      <Box x={500} y={712} w={900} h={52} label="choose → explore → un-choose; abandon a broken path immediately" labelSize="sm" tone="success" fill="soft" show={s >= 8} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Choose, explore, un-choose',
  steps: [
    { caption: '**Backtracking** builds an answer one choice at a time. Every call is a node in a **decision tree**: the root is the empty path, and each edge adds one letter.', duration: 9500 },
    { caption: '**Choose** `a`: append it to `path`, then **explore** by calling `build` again one level deeper.', duration: 7500 },
    { caption: 'Trying `a` again gives `aa`, which already breaks the rule. The loop skips it at once: nothing below `aa` is ever built. Then it chooses `b`, so `path` is `ab`.', duration: 11000 },
    { caption: 'Choose `a` again: `aba` has 3 letters, so it is a full answer. Record a copy in `results` and return.', duration: 8000 },
    {
      caption: '**Un-choose**: `path.pop()` removes the last `a`, so `path` is back to `ab`, exactly as before that choice. The next option `abb` is a dead end.',
      duration: 10000,
      checkpoint: { prompt: 'After recording "aba", the call returns and path.pop() runs. What is path now?', options: ["['a', 'b', 'a']", "['a', 'b']", '[]'], answer: 1, explanation: 'pop() undoes the last choice, restoring path to what it was before the a was added.' },
    },
    { caption: 'Both options under `ab` are done, so those calls return and pop too: `path` is empty again. The root\'s next option: choose `b`.', duration: 9000 },
    { caption: 'The same moves on the right: `ba`, then `bab`, a second answer.', duration: 6500 },
    { caption: '`baa` and `bb` are dead ends and are dropped immediately. The search ends with 2 answers. Brute force would build all 8 strings and then throw 6 away.', duration: 10000 },
    { caption: 'Interview line: backtracking makes a choice, recurses to explore, then undoes the choice to try the next, abandoning any partial answer that already breaks a rule. Worst case is still exponential; the gain is skipping dead branches.', duration: 13000 },
  ],
  Scene,
});
