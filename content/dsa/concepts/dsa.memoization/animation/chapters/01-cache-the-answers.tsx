'use client';
import { Box, Cells, CodeBlock, Counter, Label, SceneTitle, Tree, defineChapter, useLessonClock, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   a call still running accent · a call whose answer is saved info
 *   a cache hit (lookup, no recomputation) success · naive cost danger
 */

const CODE = `def fib(n):
    if n in memo:
        return memo[n]  # hit
    if n < 2:
        result = n
    else:
        result = fib(n - 1) + fib(n - 2)
    memo[n] = result  # save
    return result`;

// the memoized call tree of fib(5): ids are paths, "h" marks a cache hit
interface Call {
  id: string;
  n: number;
  hit?: boolean;
  kids: string[];
}
const CALLS: Call[] = [
  { id: 'a', n: 5, kids: ['b', 'h3'] },
  { id: 'b', n: 4, kids: ['c', 'h2'] },
  { id: 'c', n: 3, kids: ['d', 'h1'] },
  { id: 'd', n: 2, kids: ['e', 'f'] },
  { id: 'e', n: 1, kids: [] },
  { id: 'f', n: 0, kids: [] },
  { id: 'h1', n: 1, hit: true, kids: [] },
  { id: 'h2', n: 2, hit: true, kids: [] },
  { id: 'h3', n: 3, hit: true, kids: [] },
];
const BY_ID = new Map(CALLS.map((x) => [x.id, x]));
const FIB = [0, 1, 1, 2, 3, 5];

interface Frame {
  seen: string[]; // calls made so far
  done: string[]; // calls that have returned with a saved answer
  saved: number[]; // memo keys present, in the order they were saved
  hits: number[]; // memo keys looked up during this step
  hl: number[];
}
const FRAMES: Frame[] = [
  { seen: ['a'], done: [], saved: [], hits: [], hl: [1] },
  { seen: ['a', 'b', 'c', 'd', 'e', 'f'], done: ['e', 'f'], saved: [1, 0], hits: [], hl: [4, 5, 8] },
  { seen: ['a', 'b', 'c', 'd', 'e', 'f', 'h1'], done: ['e', 'f', 'd', 'h1', 'c'], saved: [1, 0, 2, 3], hits: [1], hl: [2, 3] },
  { seen: ['a', 'b', 'c', 'd', 'e', 'f', 'h1', 'h2'], done: ['e', 'f', 'd', 'h1', 'c', 'h2', 'b'], saved: [1, 0, 2, 3, 4], hits: [2], hl: [2, 3] },
  { seen: CALLS.map((x) => x.id), done: CALLS.map((x) => x.id), saved: [1, 0, 2, 3, 4, 5], hits: [3], hl: [8, 9] },
];

function build(id: string, f: Frame, seen: Set<string>, done: Set<string>): TreeNode {
  const call = BY_ID.get(id)!;
  let tone: Tone = 'accent';
  if (call.hit) tone = 'success';
  else if (done.has(id)) tone = 'info';
  return { id, label: String(call.n), tone, children: call.kids.filter((k) => seen.has(k)).map((k) => build(k, f, seen, done)) };
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const f = FRAMES[Math.min(s, FRAMES.length - 1)]!;
  const seen = new Set(f.seen);
  const done = new Set(f.done);
  const memo = [0, 1, 2, 3, 4, 5].map((n) => (f.saved.includes(n) ? FIB[n]! : null));
  const memoHl: Record<number, Tone> = {};
  f.saved.forEach((n) => (memoHl[n] = 'info'));
  if (s <= 4) f.hits.forEach((n) => (memoHl[n] = 'success'));
  const hitCount = f.seen.filter((id) => BY_ID.get(id)!.hit).length;

  return (
    <>
      <SceneTitle sub="recursion + a dict of answers: compute once, look up after">Memoization</SceneTitle>

      <CodeBlock x={10} y={130} w={605} lineH={33} lineNumbers={false} code={CODE} highlight={s >= 5 ? [2, 3, 8] : f.hl} focus={s >= 1} />

      <Tree show={s <= 4 || s >= 7} root={build('a', f, seen, done)} x={815} y={165} levelGap={82} nodeGap={16} nodeR={26} />
      <Label x={815} y={545} size="xs" tone="faint" show={s <= 1}>each circle is one call fib(n)</Label>
      <Label x={815} y={545} size="xs" tone="success" show={(s >= 2 && s <= 4) || s >= 7}>green = answer looked up in memo</Label>

      <Label x={40} y={615} anchor="start" size="sm" tone="muted">memo</Label>
      <Cells x={130} y={615} cell={62} values={memo} highlight={memoHl} />

      <Label x={660} y={590} anchor="start" size="sm" tone="muted">calls</Label>
      <Counter x={760} y={590} value={f.seen.length} size="lg" anchor="start" tone="accent" />
      <Label x={660} y={632} anchor="start" size="sm" tone="danger" show={s >= 4}>without memo: 15</Label>
      <Label x={660} y={664} anchor="start" size="xs" tone="success" show={s >= 4}>{`6 computed + ${hitCount} lookups`}</Label>

      <Box x={810} y={250} w={340} h={90} label="fib(30): 59 calls" labelSize="md" tone="success" fill="soft" show={s === 5} />
      <Label x={810} y={340} size="sm" tone="danger" show={s === 5}>without memo: 2,692,537</Label>
      <Label x={810} y={420} size="sm" tone="ink" wrap={330} show={s === 5}>each subproblem once: O(n) time, O(n) space</Label>
      <Box x={810} y={195} w={340} h={70} label="memo: top-down" labelSize="md" tone="info" fill="soft" show={s === 6} />
      <Label x={810} y={290} size="sm" tone="muted" wrap={330} show={s === 6}>recurse from the big problem; solve only what is reached</Label>
      <Box x={810} y={395} w={340} h={70} label="table: bottom-up" labelSize="md" tone="info" fill="soft" show={s === 6} />
      <Label x={810} y={475} size="sm" tone="muted" wrap={330} show={s === 6}>loop up from the base cases; no recursion</Label>
      <Box x={500} y={712} w={940} h={52} label="check the cache first; compute once; save before returning" labelSize="sm" tone="success" fill="soft" show={s >= 7} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Save each answer, look it up next time',
  steps: [
    { caption: '**Memoization**: keep the recursive function, but save every answer in a **cache**, here a dict called `memo` (a hash map from n to fib(n)). Every call first checks the cache. We start with `fib(5)`.', duration: 11000 },
    { caption: 'The memo is empty, so the calls go straight down the left side: 5, 4, 3, 2, then the base cases 1 and 0. As each returns, its answer is **saved**: `memo[1] = 1`, `memo[0] = 0`.', duration: 11500 },
    { caption: '`fib(2) = 1` is saved. Back in `fib(3)`, the second call asks for `fib(1)`. It is already in `memo`: a **cache hit**, returned at once. `fib(3) = 2` is saved.', duration: 11000 },
    {
      caption: '`fib(4)` now needs `fib(2)`. Without a cache this would rebuild a whole subtree; here it is one dict **lookup**. `fib(4) = 3` is saved.',
      duration: 10000,
      checkpoint: { prompt: 'fib(4) has its first answer, fib(3) = 2, and now needs fib(2). What happens?', options: ['fib(2) is computed again from fib(1) and fib(0)', 'fib(2) is found in memo and returned immediately'], answer: 1, explanation: 'memo[2] was saved earlier, so the check at the top of fib returns it without any further calls.' },
    },
    { caption: 'Finally `fib(5)` needs `fib(3)`: another hit. Answer 5 after **9 calls** (6 computed, 3 lookups) instead of 15.', duration: 9000 },
    { caption: 'The gap explodes as n grows: `fib(30)` needs **59 calls** instead of about 2.7 million. Each subproblem is computed once: **O(n)** time. The memo holds n + 1 answers and the recursion goes n deep: **O(n)** space.', duration: 12500 },
    { caption: 'Memoization is **top-down**: start from the big problem and recurse, solving only the subproblems you actually reach. **Tabulation**, next, is **bottom-up**: a loop fills a table from the base cases upward, with no recursion.', duration: 12000 },
    { caption: 'Interview line: memoization caches each subproblem\'s result, usually in a dict keyed by the arguments, and checks it before recursing. Each subproblem is solved once, so fib drops from exponential to O(n). It is top-down DP.', duration: 12000 },
  ],
  Scene,
});
