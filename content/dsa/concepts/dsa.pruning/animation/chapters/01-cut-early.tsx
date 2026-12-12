'use client';
import { Box, Cells, CodeBlock, Counter, Label, SceneTitle, Tree, defineChapter, useLessonClock, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   search-tree nodes ink (label = running sum) · answers (sum 7) success
 *   hopeless nodes (sum over 7) danger · nodes cut by the check faint
 *   the pruning check accent
 */

const NUMS = [2, 3, 4, 5];
const TARGET = 7;

const CHECK = `for i in range(start, len(nums)):
    if total + nums[i] > target:
        break  # sorted: rest too big`;

// the full search tree: each node is a combination, children add a later number
interface N {
  id: string;
  sum: number;
  kids: N[];
}
function grow(start: number, sum: number, id: string): N {
  return { id, sum, kids: NUMS.slice(start).map((v, k) => grow(start + k + 1, sum + v, `${id}-${v}`)) };
}
const FULL = grow(0, 0, 'r');
const count = (n: N, keep: (n: N) => boolean): number => (keep(n) ? 1 + n.kids.reduce((a, k) => a + count(k, keep), 0) : 0);
const ALL = count(FULL, () => true); // 16
const KEPT = count(FULL, (n) => n.sum <= TARGET); // 9

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const toneOf = (n: N): Tone | undefined => {
    if (s >= 1 && n.sum === TARGET) return 'success';
    if (n.sum > TARGET) {
      if (s >= 4) return 'faint';
      if (s >= 2) return 'danger';
    }
    return undefined;
  };
  const conv = (n: N): TreeNode => ({ id: n.id, label: String(n.sum), tone: toneOf(n), children: s >= 1 || n.id === 'r' ? n.kids.map(conv) : [] });
  const calls = c.pick<number>({ 0: 1, 1: ALL, 4: KEPT });

  return (
    <>
      <SceneTitle sub="numbers from [2, 3, 4, 5], each at most once, adding up to 7">Pruning the search tree</SceneTitle>

      <Cells x={740} y={175} cell={52} values={NUMS} indices={false} label="nums, sorted" />
      <Label x={740} y={240} anchor="start" size="sm" mono tone="muted">target = 7</Label>

      <Tree root={conv(FULL)} x={420} y={170} levelGap={82} nodeGap={10} nodeR={25} />
      <Label x={420} y={130} size="xs" tone="faint" show={s >= 1}>each circle shows the running sum</Label>

      <CodeBlock x={30} y={580} w={600} lineH={36} code={CHECK} highlight={[2, 3]} show={s >= 3 && s < 6} />

      <Counter x={840} y={580} value={calls} size="xl" tone={s >= 4 ? 'success' : 'ink'} label="calls" show={s < 6} />
      <Label x={840} y={690} size="sm" tone="muted" show={s >= 4 && s < 6}>{`was ${ALL}, same 2 answers`}</Label>
      <Label x={840} y={360} size="sm" tone="danger" wrap={260} show={s === 2}>7 calls whose sum is already over 7</Label>

      <Box x={500} y={640} w={880} h={84} label="prune: return as soon as a branch provably cannot work" sub="cheap, always-correct check · sort first so one failure cuts every later option" labelSize="sm" tone="success" fill="soft" show={s >= 6} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Cut hopeless branches early',
  steps: [
    { caption: 'Find numbers from `[2, 3, 4, 5]`, each used at most once, that add up to **7**. Backtracking tries combinations one choice at a time; each call adds a number that comes after the last one chosen.', duration: 11000 },
    { caption: `Without any check, the search visits **every** combination: ${ALL} calls. Each circle shows the running sum. Two of them hit 7: 2 + 5 and 3 + 4.`, duration: 10000 },
    { caption: 'Look at the red ones. 2 + 3 + 4 is already 9. All the numbers are positive, so adding more can only make it **bigger**. Everything below a sum over 7 is hopeless.', duration: 10500 },
    { caption: 'So add a check before each choice: if `total + nums[i]` is over the target, do not go there.', duration: 7500 },
    {
      caption: 'And because the list is **sorted**, every later number is even bigger, so one failed check means `break`: skip all the remaining options at once. The faded calls are never made. **9 calls** instead of 16.',
      duration: 12500,
      checkpoint: { prompt: 'At running sum 5 (2 + 3), adding 4 gives 9, over the target. Should the loop still try adding 5?', options: ['Yes, 5 might fit', 'No: the list is sorted, so 5 is too big as well'], answer: 1, explanation: 'Sorted input means every later option is at least as big, so the loop can break, not just continue.' },
    },
    { caption: 'Same two answers, fewer calls. On bigger inputs the saving is far larger: a cut near the root removes a whole subtree that grows exponentially.', duration: 9000 },
    { caption: 'Interview line: prune by returning early from any branch that provably cannot lead to an answer (over budget, rule broken, not enough items left). Sort first so one failed check can break the loop.', duration: 12000 },
  ],
  Scene,
});
