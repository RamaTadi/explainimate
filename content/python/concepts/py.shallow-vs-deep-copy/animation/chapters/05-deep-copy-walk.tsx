'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const ALGO = `def deepcopy(x, memo):
    if id(x) in memo: return memo[id(x)]
    if atomic(x): return x    # int, str
    y = new empty container
    memo[id(x)] = y           # first!
    for item in x:
        y.add(deepcopy(item, memo))
    return y`;

const O = { A: [250, 230], X: [160, 370], Y: [350, 370] } as const;
const N = { A: [730, 230], X: [640, 370], Y: [830, 370] } as const;

function Scene() {
  const c = useLessonClock();
  const showA = c.at(1);
  const showX = c.at(2);
  const showY = c.at(4);
  const memoRows: string[][] = [];
  if (showA) memoRows.push(['id(a)', 'a′']);
  if (showX) memoRows.push(['id(a[0])', 'a′[0]']);
  if (showY) memoRows.push(['id(a[1])', 'a′[1]']);
  const xv = c.at(6) ? '[1, 2, 9]' : '[1, 2]';
  return (
    <>
      <SceneTitle sub="copy.deepcopy walks the whole object graph">Deep copy: a recursive walk</SceneTitle>
      <Label x={250} y={160} size="xs" tone="faint">
        ORIGINAL (a)
      </Label>
      <Box x={O.A[0]} y={O.A[1]} w={170} h={70} label="[ • , • ]" mono labelSize="sm" tone={c.during(1, 1) ? 'accent' : 'ink'} />
      <Box x={O.X[0]} y={O.X[1]} w={150} h={70} label={xv} mono labelSize="sm" tone={c.during(2, 3) ? 'accent' : c.at(6) ? 'warning' : 'ink'} />
      <Box x={O.Y[0]} y={O.Y[1]} w={110} h={70} label="[3]" mono labelSize="sm" tone={c.during(4, 4) ? 'accent' : 'ink'} />
      <Arrow from={[O.A[0] - 30, 265]} to={[O.X[0], 335]} tone="muted" trim={[0, 4]} />
      <Arrow from={[O.A[0] + 30, 265]} to={[O.Y[0], 335]} tone="muted" trim={[0, 4]} />

      <Label x={730} y={160} size="xs" tone="faint" show={showA}>
        COPY (d)
      </Label>
      <Box x={N.A[0]} y={N.A[1]} w={170} h={70} label={showX ? (showY ? '[ • , • ]' : '[ • ]') : '[ ]'} mono labelSize="sm" tone="success" fill="soft" show={showA} glow={c.during(5, 5)} />
      <Box x={N.X[0]} y={N.X[1]} w={150} h={70} label="[1, 2]" mono labelSize="sm" tone="success" fill="soft" show={showX} />
      <Box x={N.Y[0]} y={N.Y[1]} w={110} h={70} label="[3]" mono labelSize="sm" tone="success" fill="soft" show={showY} />
      <Arrow from={[N.A[0] - 30, 265]} to={[N.X[0], 335]} tone="success" trim={[0, 4]} show={showX} />
      <Arrow from={[N.A[0] + 30, 265]} to={[N.Y[0], 335]} tone="success" trim={[0, 4]} show={showY} />
      <Label x={490} y={300} size="xs" tone="muted" show={c.during(3, 3)} wrap={160}>
        1 and 2 are ints: reused, not copied
      </Label>

      <Table x={60} y={470} colW={[190, 150]} rowH={48} columns={['memo key', 'copy']} rows={memoRows} label="memo" show={showA} rowKeys={memoRows.map((r) => r[0] ?? '')} />
      <CodeBlock
        x={430}
        y={440}
        w={550}
        size="xs"
        lineH={28}
        code={ALGO}
        highlight={c.pick({ 0: [], 1: [4, 5], 2: [6, 7], 3: [3], 4: [6, 7], 5: [8], 6: [] })}
        title="simplified algorithm"
      />
    </>
  );
}

export default defineChapter({
  title: 'Deep copy: a recursive walk',
  steps: [
    {
      caption: '`copy.deepcopy(a)` does not just copy the outer list. It **walks the whole object graph** reachable from `a` and builds a matching graph of new objects. A simplified version of the algorithm is at the bottom right.',
      notes: 'Simplified from CPython’s Lib/copy.py: the real code dispatches per type (_deepcopy_list, _deepcopy_dict, _deepcopy_tuple…), honours __deepcopy__, and falls back to the pickle protocol (__reduce_ex__) for other objects.',
    },
    {
      caption: 'Visit `a`. It is not in the **memo**, a dict of everything copied so far, keyed by `id()`. So deepcopy makes an empty list `a′` and records `memo[id(a)] = a′` **before** visiting the children. That ordering matters for cycles.',
      duration: 11000,
    },
    { caption: 'Recurse into `a[0]`. It is a new object, so deepcopy makes `a′[0]`, records it in the memo and walks its items.' },
    { caption: 'The items 1 and 2 are ints: **atomic and immutable**. `deepcopy` returns them as-is. Sharing an int is harmless, so copying it would only waste memory.' },
    { caption: 'Back up, then recurse into `a[1]`, which gives `a′[1]` with its own memo entry.' },
    { caption: 'Done. The copy has three new list objects and shares nothing mutable with the original.' },
    {
      caption: 'Now mutate the original: `a[0].append(9)`.',
      checkpoint: {
        prompt: 'After `d = copy.deepcopy(a)` and `a[0].append(9)`, what is `d[0]`?',
        options: ['`[1, 2, 9]`', '`[1, 2]`'],
        answer: 1,
        explanation: '`d[0]` is a separate list built during the walk. Nothing mutable is shared, so changes to `a`’s inner lists never reach `d`.',
      },
    },
    { caption: '`d[0]` stays `[1, 2]`. A deep copy is **fully independent** in everything mutable. The price is work proportional to the whole graph, not just the top level.' },
  ],
  Scene,
});
