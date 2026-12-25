'use client';
import { CodeBlock, Label, SceneTitle, Table, Tree, defineChapter, useLessonClock } from '@/lesson';
import type { Tone, TreeNode } from '@/lesson';

/** Plain recursion: every call branches, nothing is remembered. */
function naive(n: number, id: string, mark: boolean): TreeNode {
  const repeated = mark && n >= 2 && n <= 3;
  return {
    id,
    label: String(n),
    tone: repeated ? 'warning' : undefined,
    children: n < 2 ? [] : [naive(n - 1, `${id}L`, mark), naive(n - 2, `${id}R`, mark)],
  };
}

/** Memoized recursion, cut off after `limit` calls (in the order Python makes them). */
function memoTree(limit: number): TreeNode | null {
  const seen = new Set<number>();
  let calls = 0;
  const visit = (n: number, id: string): TreeNode | null => {
    if (calls >= limit) return null;
    calls++;
    if (seen.has(n)) return { id, label: String(n), tone: 'success' as Tone, children: [] };
    const kids: TreeNode[] = [];
    if (n >= 2) {
      const a = visit(n - 1, `${id}L`);
      if (a) kids.push(a);
      const b = visit(n - 2, `${id}R`);
      if (b) kids.push(b);
    }
    seen.add(n);
    return { id, label: String(n), children: kids };
  };
  return visit(5, 'r');
}

const ROWS: Record<number, (string | number)[][]> = {
  0: [],
  2: [
    [1, 1],
    [0, 0],
    [2, 1],
  ],
  4: [
    [1, 1],
    [0, 0],
    [2, 1],
    [3, 2],
    [4, 3],
    [5, 5],
  ],
};

const CODE = `@lru_cache
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)`;

const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'fib(5): 15 calls for only 6 different values', tone: 'muted' },
  1: { text: 'fib(3) is worked out twice, fib(2) three times', tone: 'warning' },
  2: { text: 'compute each value once and store it in the cache', tone: 'muted' },
  3: { text: 'fib(3) now needs fib(1)…', tone: 'accent' },
  4: { text: 'green = cache hit: a lookup, no new calls below it', tone: 'success' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const memo = c.at(2);
  const root = memo ? memoTree(s >= 4 ? 99 : 6) : naive(5, 'r', s >= 1);
  const rows = c.pick(ROWS);
  return (
    <>
      <SceneTitle sub="remember each answer, so repeats become lookups">Memoization</SceneTitle>

      <Label x={380} y={170} size="sm" mono weight={650} tone={memo ? 'success' : 'ink'} show={s <= 4}>
        {memo ? 'fib(5) with a cache' : 'fib(5), plain recursion'}
      </Label>
      {root && <Tree root={root} x={380} y={235} levelGap={92} nodeGap={16} nodeR={28} show={s <= 4} />}

      <Table columns={['n', 'fib(n)']} colW={[90, 120]} rowH={42} rows={rows} x={750} y={200} label="cache" show={memo && s <= 4} />

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={380} y={690} size="sm" weight={620} tone={n.tone} wrap={700} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}

      {/* lru_cache does the bookkeeping */}
      <CodeBlock x={180} y={170} w={640} lineH={42} code={CODE} highlight={[1]} show={c.at(5)} />
      <Label x={500} y={470} size="md" weight={650} tone="success" show={c.at(5)} delay={0.3}>
        each fib(k) is computed once
      </Label>
      <Label x={500} y={530} size="sm" tone="muted" wrap={760} show={c.at(5)} delay={0.5}>
        fib(30): the body runs 31 times instead of millions
      </Label>
      <Label x={500} y={600} size="sm" tone="warning" wrap={760} show={c.at(5)} delay={0.7}>
        safe only when the result depends on the arguments alone
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Prune the call tree',
  steps: [
    { caption: 'Each circle is one call of plain recursive `fib`. `fib(5)` calls `fib(4)` and `fib(3)`, and each of those calls two more, down to `fib(1)` and `fib(0)`.' },
    { caption: 'Look for repeats: `fib(3)` is worked out **twice** and `fib(2)` **three times**. The same subtrees are rebuilt again and again, and the waste roughly doubles as `n` grows.', duration: 8000 },
    { caption: '**Memoization**: keep a **cache**, a dictionary from argument to result. Python goes down the left side, `5 → 4 → 3 → 2 → 1, 0`, and stores each answer as it finishes.', duration: 8500 },
    {
      caption: 'Back in `fib(3)`, it now needs `fib(1)`.',
      checkpoint: {
        prompt: 'fib(1) is already in the cache. What happens?',
        options: ['It is computed again from scratch', 'The stored answer is returned at once'],
        answer: 1,
        explanation: 'The function checks the cache first. 1 is there, so it returns the stored value without any further calls.',
      },
    },
    { caption: 'Every repeat is now a **cache hit**: a quick lookup with nothing below it. `fib(1)`, `fib(2)` and `fib(3)` are each looked up once. The tree shrinks from 15 calls to 9, and only 6 do real work.', duration: 9500 },
    { caption: '`@lru_cache` from `functools` does this bookkeeping for you. The recursive calls use the name `fib`, so they go through the cache too. Only memoize functions whose result depends on their arguments alone.', duration: 9000 },
  ],
  Scene,
});
