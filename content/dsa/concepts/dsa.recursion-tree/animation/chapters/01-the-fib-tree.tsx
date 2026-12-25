'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Tree, defineChapter, useLessonClock, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   a call (node) ink · base cases fib(1)/fib(0) warning
 *   repeated fib(3) work accent · repeated fib(2) work info
 *   the fix (remember answers) success
 */

const CODE = `def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)`;

const N = 5;

/** Build the call tree of fib(n) down to `maxDepth`, ids by path so nodes keep their identity as the tree grows. */
function build(n: number, id: string, depth: number, maxDepth: number, toneOf: (n: number) => Tone | undefined): TreeNode {
  const kids = n >= 2 && depth < maxDepth ? [build(n - 1, `${id}L`, depth + 1, maxDepth, toneOf), build(n - 2, `${id}R`, depth + 1, maxDepth, toneOf)] : [];
  return { id, label: String(n), tone: toneOf(n), children: kids };
}

// how many times fib(k) is called inside fib(5), computed from the same recursion
const COUNT: Record<number, number> = {};
(function walk(n: number) {
  COUNT[n] = (COUNT[n] ?? 0) + 1;
  if (n >= 2) {
    walk(n - 1);
    walk(n - 2);
  }
})(N);
const TOTAL = Object.values(COUNT).reduce((a, b) => a + b, 0); // 15

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const depth = c.pick<number>({ 0: 0, 1: 1, 2: 2, 3: 4 });
  const toneOf = (n: number): Tone | undefined => {
    if (s >= 4 && n === 3) return 'accent';
    if (s >= 5 && n === 2) return 'info';
    if (s >= 3 && n < 2) return 'warning';
    return undefined;
  };
  const root = build(N, 'r', 0, depth, toneOf);
  const rows = [5, 4, 3, 2, 1, 0].map((k) => [`fib(${k})`, s >= 5 || (s === 4 && k >= 3) ? String(COUNT[k]) : '']);
  const rowTone: Record<number, Tone> = {};
  if (s >= 4) rowTone[2] = 'accent';
  if (s >= 5) rowTone[3] = 'info';

  return (
    <>
      <SceneTitle sub="one node per call; children are the calls it makes">Recursion tree for fib(5)</SceneTitle>

      <CodeBlock x={15} y={130} w={565} lineH={36} code={CODE} highlight={c.pick<number[]>({ 0: [], 1: [4], 3: [2, 3], 4: [] })} />

      <Tree root={root} x={400} y={350} levelGap={92} nodeGap={16} nodeR={28} />
      <Label x={790} y={350} size="sm" tone="muted" show={s <= 2} wrap={300}>a circle labelled n is one call fib(n)</Label>

      <Table x={730} y={320} colW={[130, 110]} rowH={44} columns={['call', 'times']} rows={rows} highlightRows={rowTone} show={s >= 4} />
      <Label x={850} y={680} size="sm" mono tone="accent" show={s >= 6}>{`${TOTAL} calls`}</Label>
      <Label x={850} y={716} size="xs" tone="muted" show={s >= 6}>for only 6 different inputs</Label>

      <Box x={787} y={215} w={386} h={110} label="each level about doubles" sub="fib(30): 2,692,537 calls" labelSize="sm" tone="danger" fill="soft" show={s === 6} delay={0.6} />
      <Box x={787} y={215} w={386} h={110} label="remember each answer once" sub="each input computed once: O(n)" labelSize="sm" tone="success" fill="soft" show={s >= 7} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'The fib(5) tree',
  steps: [
    { caption: 'A **recursion tree** draws every call a recursive function makes. Each call is a node; the calls it makes hang below it as its children. We start with one call, `fib(5)`.', duration: 9000 },
    { caption: '`fib(5)` returns `fib(4) + fib(3)`, so it makes two calls: two children.', duration: 6500 },
    { caption: 'Each of those makes two calls of its own: `fib(4)` calls `fib(3)` and `fib(2)`; `fib(3)` calls `fib(2)` and `fib(1)`.', duration: 8000 },
    { caption: 'Keep going until every branch reaches a **base case**, `fib(1)` or `fib(0)`, which returns without calling anything. These are the leaves.', duration: 8500 },
    {
      caption: 'Now look for repeats. `fib(3)` appears **twice**, and each copy redoes its whole subtree, because the function never remembers an answer.',
      duration: 9000,
      checkpoint: { prompt: 'How many times does fib(5) end up computing fib(3)?', options: ['Once', 'Twice', 'Three times'], answer: 1, explanation: 'Once under fib(4) and once directly under fib(5). Both copies do the same work.' },
    },
    { caption: '`fib(2)` is computed **three** times, `fib(1)` five times and `fib(0)` three times. Same questions, asked again and again.', duration: 8500 },
    { caption: `Counting every node gives **${TOTAL} calls** for only 6 different inputs. Each call branches into two, so each extra level roughly doubles the work: the count grows **exponentially**. fib(30) makes about 2.7 million calls.`, duration: 12000 },
    { caption: 'The tree points to the fix: remember each answer the first time and look it up afterwards, so each input is computed once. Interview answer: one node per call; naive fib repeats sub-problems, so its calls grow exponentially; remembering answers makes it linear.', duration: 13000 },
  ],
  Scene,
});
