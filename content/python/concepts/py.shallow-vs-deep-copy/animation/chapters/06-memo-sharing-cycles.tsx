'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const SHARED = `sh = [0]
pair = [sh, sh]
dp = copy.deepcopy(pair)
dp[0] is dp[1]     # True`;

const CYCLE = `c = [1]
c.append(c)        # c contains itself
dc = copy.deepcopy(c)
dc[1] is dc        # True`;

function Scene() {
  const c = useLessonClock();
  const cyc = c.at(4);
  return (
    <>
      <SceneTitle sub="why deepcopy keeps a memo dict">The memo: sharing and cycles</SceneTitle>
      {!cyc && (
        <>
          <CodeBlock x={60} y={140} w={480} size="xs" lineH={34} code={SHARED} highlight={c.pick({ 0: [1, 2], 1: [3], 3: [4] })} focus />
          <Box x={290} y={400} w={170} h={70} label="[ • , • ]" mono labelSize="sm" tag="pair (original)" />
          <Box x={290} y={600} w={120} h={70} label="[0]" mono labelSize="sm" tag="sh" />
          <Arrow from={[260, 435]} to={[270, 565]} bend={-0.15} trim={[0, 4]} tone="muted" />
          <Arrow from={[320, 435]} to={[310, 565]} bend={0.15} trim={[0, 4]} tone="muted" />
          <Box x={740} y={400} w={170} h={70} label="[ • , • ]" mono labelSize="sm" tag="dp (copy)" tone="success" fill="soft" show={c.at(1)} />
          <Box x={740} y={600} w={120} h={70} label="[0]" mono labelSize="sm" tone="success" fill="soft" show={c.at(1)} glow={c.during(2, 3)} />
          <Arrow from={[710, 435]} to={[720, 565]} bend={-0.15} trim={[0, 4]} tone="success" show={c.at(1)} />
          <Arrow from={[770, 435]} to={[760, 565]} bend={0.15} trim={[0, 4]} tone={c.during(2, 3) ? 'accent' : 'success'} show={c.at(2)} label={c.during(2, 2) ? 'memo hit' : undefined} labelSize="xs" />
        </>
      )}
      {cyc && (
        <>
          <CodeBlock x={60} y={140} w={480} size="xs" lineH={34} code={CYCLE} highlight={c.pick({ 4: [1, 2], 5: [3], 6: [3], 7: [4] })} focus />
          <Box x={290} y={480} w={170} h={70} label="[1, • ]" mono labelSize="sm" tag="c" />
          <Arrow from={[330, 515]} to={[205, 485]} bend={-0.6} trim={[0, 4]} tone="muted" />
          <Box x={740} y={480} w={170} h={70} label="[1, • ]" mono labelSize="sm" tag="dc" tone="success" fill="soft" show={c.at(5)} />
          <Arrow from={[780, 515]} to={[655, 485]} bend={-0.6} trim={[0, 4]} tone={c.during(6, 7) ? 'accent' : 'success'} show={c.at(6)} />
          <Label x={740} y={640} size="sm" tone="accent" show={c.during(6, 6)} wrap={360}>
            visit c again → memo hit → return dc
          </Label>
          <Label x={500} y={690} size="sm" tone="muted" show={c.at(8)} wrap={860}>
            Without the memo this would recurse forever. copy.copy needs no memo: it never recurses.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'The memo: sharing and cycles',
  steps: [
    { caption: 'Why does deepcopy keep a memo at all? First reason: **shared references**. `pair` holds the same list `sh` twice.' },
    { caption: 'The walk visits `pair` and copies it, then visits `pair[0]`, which is `sh`, and copies it to `sh′`, recording `memo[id(sh)] = sh′`.' },
    {
      caption: 'Then it visits `pair[1]`, which is `sh` again. What happens?',
      checkpoint: {
        prompt: 'When deepcopy reaches `pair[1]` (the same `sh` it already copied), what does it do?',
        options: ['Copies `sh` a second time', 'Finds `id(sh)` in the memo and reuses `sh′`', 'Raises an error'],
        answer: 1,
        explanation: 'The memo maps the original’s id to its copy, so a second visit returns the existing copy. The copy keeps the original’s shape.',
      },
    },
    { caption: 'The memo has `id(sh)`, so the walk reuses `sh′`. The copy **preserves the sharing**: `dp[0] is dp[1]` is `True`, just like the original. Copying `sh` twice would have produced a differently shaped structure.' },
    { caption: 'Second reason: **cycles**. `c.append(c)` makes a list that contains itself. Python prints it as `[1, [...]]`.' },
    { caption: 'deepcopy visits `c`, creates an empty `dc` and records `memo[id(c)] = dc` **before** visiting the items. Then it copies the item `1`.' },
    { caption: 'The next item is `c` itself. The memo already holds `id(c)`, so the walk returns `dc` instead of starting over. The cycle is reproduced in the copy.' },
    { caption: '`dc[1] is dc` is `True`: the copy is a new self-containing list, independent of `c`.' },
    {
      caption: 'This is why the memo entry is written **before** recursing. If it were written after, a cycle would recurse until `RecursionError`. A shallow copy never recurses, so it needs no memo.',
      duration: 9500,
      notes: 'CPython’s deepcopy also stores the originals in memo[id(memo)] to keep them alive during the copy, so ids cannot be reused mid-walk (verified: a 3-list graph leaves 4 memo entries).',
    },
  ],
  Scene,
});
