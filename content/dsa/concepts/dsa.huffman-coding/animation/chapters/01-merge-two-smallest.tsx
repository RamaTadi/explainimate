'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, layoutTree, useLessonClock, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   letters (leaves) ink · the two smallest being merged accent
 *   merged subtrees info · finished codes success
 */

const FREQ: [string, number][] = [
  ['A', 10],
  ['B', 9],
  ['C', 6],
  ['D', 3],
  ['E', 2],
];

interface Item {
  id: string;
  count: number;
  order: number; // tie-breaker, like the counter in the code
  kids?: [string, string];
}

// run the real algorithm once: pop the two smallest, push their sum
const ITEMS = new Map<string, Item>();
const SNAP: Item[][] = []; // heap contents after 0, 1, 2, … merges (sorted smallest first)
const MERGES: Item[] = [];
{
  let heap: Item[] = FREQ.map(([ch, f], i) => ({ id: ch, count: f, order: i }));
  heap.forEach((it) => ITEMS.set(it.id, it));
  let order = heap.length;
  const sortHeap = (h: Item[]) => [...h].sort((a, b) => a.count - b.count || a.order - b.order);
  SNAP.push(sortHeap(heap));
  while (heap.length > 1) {
    const [a, b, ...rest] = sortHeap(heap);
    const m: Item = { id: `m${MERGES.length + 1}`, count: a!.count + b!.count, order: order++, kids: [a!.id, b!.id] };
    ITEMS.set(m.id, m);
    MERGES.push(m);
    heap = [...rest, m];
    SNAP.push(sortHeap(heap));
  }
}
const ROOT = MERGES[MERGES.length - 1]!;
const toTree = (id: string): TreeNode => {
  const it = ITEMS.get(id)!;
  return { id, label: String(it.count), children: it.kids?.map(toTree) };
};
const LAID = layoutTree(toTree(ROOT.id), { x: 700, y: 195, levelGap: 112, nodeGap: 34, keyW: 56, nodeR: 34 });
const POS = new Map(LAID.map((l) => [l.node.id, l]));

const CODES = new Map<string, string>();
(function walk(id: string, code: string) {
  const it = ITEMS.get(id)!;
  if (!it.kids) CODES.set(id, code);
  else {
    walk(it.kids[0], `${code}0`);
    walk(it.kids[1], `${code}1`);
  }
})(ROOT.id, '');
const BITS = FREQ.reduce((sum, [ch, f]) => sum + f * CODES.get(ch)!.length, 0); // 65

const chipLabel = (it: Item) => (it.kids ? `subtree  ${it.count}` : `${it.id}   ${it.count}`);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const done = Math.min(s, MERGES.length); // merges finished at this step
  const built = new Set(MERGES.slice(0, done).map((m) => m.id));
  const last = done > 0 && s <= 4 ? MERGES[done - 1]! : null;
  const justPopped = new Set(last?.kids ?? []);
  const visible = (id: string) => !ITEMS.get(id)!.kids || built.has(id);
  const showCodes = s >= 5;

  return (
    <>
      <SceneTitle sub="pop the two smallest counts, merge, push back">Huffman coding</SceneTitle>

      {/* edges */}
      {LAID.filter((l) => l.parent && built.has(l.parent)).map((l) => {
        const p = POS.get(l.parent!)!;
        const bit = ITEMS.get(l.parent!)!.kids![0] === l.node.id ? '0' : '1';
        const on = justPopped.has(l.node.id);
        return <Arrow key={`e${l.node.id}`} from={[p.x, p.y]} to={[l.x, l.y]} head="none" trim={36} tone={on ? 'accent' : showCodes ? 'success' : 'faint'} width={on ? 'bold' : 'base'} label={showCodes ? bit : undefined} labelSize="sm" labelOffset={16} />;
      })}

      {/* nodes */}
      {LAID.map((l) => {
        const it = ITEMS.get(l.node.id)!;
        if (!visible(it.id)) return null;
        const leaf = !it.kids;
        let tone: Tone = leaf ? 'ink' : 'info';
        if (justPopped.has(it.id)) tone = 'accent';
        if (showCodes && leaf) tone = 'success';
        const isNew = last?.id === it.id;
        return <Box key={it.id} x={l.x} y={l.y} w={68} h={68} radius={34} label={leaf ? it.id : String(it.count)} sub={leaf ? String(it.count) : undefined} mono labelSize={leaf ? 'md' : 'sm'} tone={tone} fill={leaf ? 'surface' : 'soft'} glow={isNew} glowTone="info" from="scale" delay={isNew ? 0.5 : 0} />;
      })}
      {LAID.filter((l) => !ITEMS.get(l.node.id)!.kids && showCodes).map((l) => (
        <Label key={`c${l.node.id}`} x={l.x} y={l.y + 56} size="sm" mono tone="success" weight={650}>{CODES.get(l.node.id)!}</Label>
      ))}

      {/* heap */}
      <Label x={40} y={165} anchor="start" size="sm" tone="muted" show={!showCodes}>min-heap, smallest first</Label>
      {!showCodes &&
        SNAP[done]!.map((it, i) => (
          <Box key={`h${it.id}`} x={160} y={215 + i * 60} w={220} h={48} label={chipLabel(it)} mono labelSize="sm" tone={last?.id === it.id ? 'info' : i < 2 && s === 0 ? 'accent' : 'ink'} fill="soft" from="right" />
        ))}
      <Label x={290} y={240} anchor="start" size="xs" tone="faint" show={s <= 3} wrap={150}>the top two are merged next</Label>

      {/* codes table */}
      <Table x={30} y={190} colW={[100, 90, 110]} rowH={46} columns={['letter', 'count', 'code']} rows={FREQ.map(([ch, f]) => [ch, f, CODES.get(ch)!])} highlightCols={{ 2: 'success' }} show={showCodes} />

      <Label x={500} y={650} size="sm" tone="muted" show={s === 0}>fixed code: 3 bits × 30 letters = 90 bits</Label>
      <Label x={500} y={640} size="sm" tone="success" weight={620} show={s >= 6 && s <= 7}>{`10·2 + 9·2 + 6·2 + 3·3 + 2·3 = ${BITS} bits, vs 90 fixed`}</Label>
      <Label x={500} y={680} size="sm" tone="muted" show={s === 6}>letters only at leaves → no code starts another → decoding is unambiguous</Label>
      <Label x={500} y={680} size="sm" tone="muted" show={s === 7}>rarest letters merged first → deepest → longest codes · O(k log k)</Label>
      <Box x={500} y={712} w={940} h={52} label="min-heap of counts; merge the two smallest until one tree; left 0, right 1" labelSize="sm" tone="success" fill="soft" show={s >= 8} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Merge the two smallest',
  steps: [
    { caption: 'A 30-letter message uses A 10 times, B 9, C 6, D 3 and E 2 (illustrative counts). A fixed 3-bit code costs 90 bits. **Huffman coding** gives common letters shorter codes. Every letter starts in a **min-heap** keyed by its count.', duration: 12500 },
    { caption: 'Pop the **two smallest**: E (2) and D (3). They become the two children of a new node with count 2 + 3 = **5**, which goes back into the heap as one subtree.', duration: 10000 },
    { caption: 'The two smallest now are the subtree 5 and C (6). Merge them into **11** and push it back.', duration: 8000 },
    {
      caption: 'The heap holds B 9, A 10 and subtree 11. The two smallest are **B and A**: they merge into 19.',
      duration: 8500,
      checkpoint: { prompt: 'The heap holds B 9, A 10 and a subtree 11. Which two are merged next?', options: ['11 and 9', '9 and 10', '10 and 11'], answer: 1, explanation: 'The heap always pops the two smallest counts, 9 and 10, so B and A become siblings with sum 19.' },
    },
    { caption: 'Last merge: 11 + 19 = **30**, the root. One tree remains, holding every letter at a leaf.', duration: 7500 },
    { caption: 'Read the codes: each left edge adds `0`, each right edge `1`. A and B, the most common, get 2 bits. D and E, the rarest, get 3 bits.', duration: 10000 },
    { caption: `Total: **${BITS} bits** instead of 90. Letters sit only at leaves, so no code is the beginning of another (**prefix-free**): a decoder walks from the root and knows exactly where each letter ends.`, duration: 12000 },
    { caption: 'Why the greedy rule is right: the two rarest letters should have the longest codes, and merging them first puts them deepest. The same reasoning repeats on what is left. With k letters there are k - 1 merges, each O(log k): **O(k log k)**.', duration: 13000 },
    { caption: 'Interview line: put the letter counts in a min-heap, repeatedly pop the two smallest and push their merged sum until one tree remains. Left is 0, right is 1; rare letters end deep with long codes. Prefix-free and optimal.', duration: 12000 },
  ],
  Scene,
});
