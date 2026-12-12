'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Tree, defineChapter, useLessonClock, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   subset nodes ink · duplicate branches danger, then faint once skipped
 *   the allowed deeper repeat [2, 2] accent · unique results success
 */

const RAW = [2, 1, 2];
const RAW_KEYS = ['x2', 'y1', 'z2'];
const SORTED = [1, 2, 2];
const SORTED_KEYS = ['y1', 'x2', 'z2'];

const CODE = `for i in range(start, len(nums)):
    if i > start and nums[i] == nums[i - 1]:
        continue  # same value, same level
    path.append(nums[i])
    go(i + 1, path)
    path.pop()`;

// node = indices chosen (into SORTED); children add a later index
const valueOf = (ix: number[]) => ix.map((i) => SORTED[i]!).join('') || '∅';
const skipped = (ix: number[], start: number, i: number) => i > start && SORTED[i] === SORTED[i - 1];
// every node of the unpruned search, in the order it records subsets
const ORDER: number[][] = [];
(function walk(ix: number[], start: number) {
  ORDER.push(ix);
  for (let i = start; i < SORTED.length; i++) walk([...ix, i], i + 1);
})([], 0);
// a node is cut if any choice on its path was a skipped sibling
const isCut = (ix: number[]) => ix.some((i, d) => skipped(ix.slice(0, d), d === 0 ? 0 : ix[d - 1]! + 1, i));
const dupSeen = new Set<string>();
const IS_DUP = ORDER.map((ix) => {
  const v = valueOf(ix);
  const d = dupSeen.has(v);
  dupSeen.add(v);
  return d;
});

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sorted = s >= 1;
  const toneOf = (ix: number[]): Tone | undefined => {
    if (s >= 5 && ix.join() === '1,2') return 'accent';
    if (s >= 4 && isCut(ix)) return 'faint';
    if (s >= 3 && isCut(ix)) return 'danger';
    return undefined;
  };
  const build = (ix: number[], start: number): TreeNode => ({
    id: `n${ix.join('-')}`,
    label: valueOf(ix),
    tone: toneOf(ix),
    children: s >= 2 ? Array.from({ length: SORTED.length - start }, (_, k) => build([...ix, start + k], start + k + 1)) : [],
  });

  const shown = ORDER.map((ix, k) => ({ ix, dup: IS_DUP[k]!, cut: isCut(ix) })).filter((r) => s >= 2 && !(s >= 4 && r.cut));

  return (
    <>
      <SceneTitle sub="sort, then skip a value equal to the sibling before it">Duplicates in backtracking</SceneTitle>

      <Cells x={60} y={190} cell={60} values={sorted ? SORTED : RAW} keys={sorted ? SORTED_KEYS : RAW_KEYS} label={sorted ? 'nums, sorted' : 'nums'} />

      <Tree root={build([], 0)} x={770} y={170} levelGap={95} nodeGap={14} nodeR={28} />

      <Label x={60} y={300} anchor="start" size="sm" tone="muted" show={s >= 2}>subsets recorded</Label>
      {shown.map((r, k) => {
        const tone: Tone = s >= 3 && r.dup && s < 4 ? 'danger' : s >= 4 ? 'success' : 'ink';
        return <Box key={r.ix.join('-') || 'root'} x={100 + (k % 4) * 90} y={355 + Math.floor(k / 4) * 66} w={80} h={50} label={valueOf(r.ix)} mono labelSize="sm" tone={tone} fill="soft" from="up" delay={s === 2 ? k * 0.12 : 0} />;
      })}
      <Label x={60} y={482} anchor="start" size="sm" mono tone={s >= 4 ? 'success' : 'danger'} show={s >= 3}>{s >= 4 ? '6 unique' : '8, only 6 unique'}</Label>

      <CodeBlock x={20} y={500} w={700} lineH={34} code={CODE} highlight={c.pick<number[]>({ 0: [], 4: [2, 3], 5: [2], 6: [] })} focus={s >= 4 && s <= 5} show={s >= 4 && s <= 5} />
      <Label x={860} y={590} size="sm" tone="accent" wrap={250} show={s === 5}>i == start: first option of a deeper loop, so [2, 2] stays</Label>

      <Label x={500} y={610} size="sm" tone="muted" wrap={860} show={s === 0}>Each node is a subset; its children add one item that comes later in the list.</Label>
      <Box x={500} y={600} w={900} h={56} label="skip equal siblings, never equal values deeper down a branch" labelSize="sm" tone="success" fill="soft" show={s >= 6} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Sort, then skip equal siblings',
  steps: [
    { caption: 'Generate the subsets of `[2, 1, 2]` in **loop form**: each call records its path as a subset, then loops over the later items, adding each in turn.', duration: 9500 },
    { caption: 'First, **sort**: `[1, 2, 2]`. Equal values now sit next to each other, so "have I just tried this value?" is a check against `nums[i - 1]`.', duration: 9000 },
    { caption: 'Without any check the search builds **8 subsets**. The two 2s are different items with the same value.', duration: 7500 },
    { caption: 'So the same subsets repeat. At the root, starting with "the first 2" or "the second 2" gives `[2]` twice. Under `[1]`, `[1, 2]` appears twice. Each repeat is a whole **duplicate branch**.', duration: 11500 },
    { caption: 'The rule: inside one loop, **skip** `nums[i]` if it equals `nums[i - 1]` and `i > start`. The duplicate siblings are never built, leaving **6 unique** subsets.', duration: 10500 },
    {
      caption: 'Under `[2]` the loop starts at the second 2, so `i == start`: it is the **first** option of a deeper loop, not a repeated sibling. It is kept, and that builds `[2, 2]`.',
      duration: 11000,
      checkpoint: { prompt: 'At subset [2] the loop starts at i = start = 2, and nums[2] == nums[1]. Is it skipped?', options: ['Yes: it equals the previous value', 'No: i is not greater than start'], answer: 1, explanation: 'The skip only applies to siblings in the same loop (i > start). Using the second 2 after the first builds [2, 2], a genuinely new subset.' },
    },
    { caption: 'Interview line: sort so duplicates are adjacent, then skip `nums[i]` when `i > start` and it equals `nums[i - 1]`. Equal values may appear deeper in a branch but never twice as siblings, so every answer is built once, with no set needed.', duration: 13000 },
  ],
  Scene,
});
