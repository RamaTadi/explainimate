'use client';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   sorted-order inserts (the chain) danger · mixed-order inserts (the bushy tree) success
 *   the search marker warning · comparison counts ink
 */

const R = 26;
// left: 1..7 inserted in sorted order, each goes right: a chain
const CHAIN: Point[] = [1, 2, 3, 4, 5, 6, 7].map((_, i) => [90 + i * 52, 200 + i * 62]);
// right: 4, 2, 6, 1, 3, 5, 7 inserted: a balanced tree
const X0 = 560;
const W = 400;
const Y0 = 230;
const GAP = 115;
const pos = (slot: number): Point => {
  const d = Math.floor(Math.log2(slot));
  const span = W / 2 ** d;
  return [X0 + span * (slot - 2 ** d + 0.5), Y0 + d * GAP];
};
const BAL: { v: number; slot: number }[] = [
  { v: 4, slot: 1 },
  { v: 2, slot: 2 },
  { v: 6, slot: 3 },
  { v: 1, slot: 4 },
  { v: 3, slot: 5 },
  { v: 5, slot: 6 },
  { v: 7, slot: 7 },
];
const BP = (v: number) => pos(BAL.find((n) => n.v === v)?.slot ?? 1);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 7;
  const trees = s <= 4;

  return (
    <>
      <SceneTitle sub="the same values, two insertion orders, two very different heights">Why balance matters</SceneTitle>

      {!card && trees && (
        <>
          {/* left: the chain */}
          {s <= 2 && (
            <>
          <Label x={250} y={160} size="sm" tone="danger" weight={650}>insert 1, 2, 3, 4, 5, 6, 7</Label>
          {CHAIN.slice(1).map((p, i) => (
            <Arrow key={`ce${i}`} from={CHAIN[i]!} to={p} head="none" tone="faint" trim={R} draw={false} delay={(i + 1) * 0.5} />
          ))}
          {CHAIN.map((p, i) => (
            <Box key={`c${i}`} x={p[0]} y={p[1]} w={R * 2} h={R * 2} radius={R} label={String(i + 1)} mono labelSize="sm" tone="danger" fill="soft" delay={s === 0 ? i * 0.5 : 0} />
          ))}
          <Label x={250} y={680} size="sm" tone="danger" delay={s === 0 ? 3.8 : 0}>height 7: a linked list in disguise</Label>

          {/* right: the bushy tree */}
          {s >= 1 && (
            <>
              <Label x={760} y={160} size="sm" tone="success" weight={650}>insert 4, 2, 6, 1, 3, 5, 7</Label>
              {BAL.filter((n) => n.slot > 1).map((n, i) => (
                <Arrow key={`be${n.v}`} from={pos(Math.floor(n.slot / 2))} to={pos(n.slot)} head="none" tone="faint" trim={R} draw={false} delay={s === 1 ? (i + 1) * 0.5 : 0} />
              ))}
              {BAL.map((n, i) => (
                <Box key={`b${n.v}`} x={pos(n.slot)[0]} y={pos(n.slot)[1]} w={R * 2} h={R * 2} radius={R} label={String(n.v)} mono labelSize="sm" tone="success" fill="soft" delay={s === 1 ? i * 0.5 : 0} />
              ))}
              <Label x={760} y={680} size="sm" tone="success" delay={s === 1 ? 3.8 : 0}>height 3: bushy</Label>
            </>
          )}
            </>
          )}

          {/* step 2: search for 7 on both */}
          {s === 2 && (
            <>
              <Travel key="sl" path={CHAIN} duration={4.2} delay={0.3} w={20} h={20} tone="warning" absorb />
              <Travel key="sr" path={[BP(4), BP(6), BP(7)]} duration={1.8} delay={0.3} w={20} h={20} tone="warning" absorb />
              <Label x={540} y={634} anchor="end" size="sm" tone="ink" weight={650} delay={4.6}>7 comparisons</Label>
              <Label x={760} y={634} size="sm" tone="ink" weight={650} delay={2.2}>3 comparisons</Label>
            </>
          )}
          {s >= 3 && (
            <>
              <Label x={500} y={210} size="sm" tone="ink" weight={650}>search among 1,000,000 values</Label>
              <Label x={90} y={300} anchor="start" size="sm" tone="danger">chain (sorted inserts)</Label>
              <Box x={500} y={350} w={820} h={50} radius={8} tone="danger" fill="soft" label="up to 1,000,000 steps" labelSize="sm" from="left" />
              <Label x={90} y={440} anchor="start" size="sm" tone="success" delay={0.8}>balanced tree</Label>
              <Box x={98} y={490} w={16} h={50} radius={4} tone="success" fill="soft" from="left" delay={0.8} />
              <Label x={130} y={490} anchor="start" size="sm" tone="success" weight={650} delay={1.2}>about 20 steps</Label>
              <Label x={910} y={540} anchor="end" size="xs" tone="faint" delay={1.2}>bars not to scale: 20 would be far thinner</Label>
            </>
          )}
          <Label x={500} y={600} size="sm" tone="muted" wrap={880} show={s === 4} delay={0.4}>
            search, insert and delete all cost O(h): the height decides everything
          </Label>
        </>
      )}

      {s === 5 && (
        <>
          <Label x={500} y={190} size="sm" tone="ink" wrap={880}>a self-balancing tree checks a rule after every insert and delete, and repairs it with small local moves called rotations</Label>
          <Box x={270} y={420} w={400} h={250} tone="info" fill="soft" delay={0.8} />
          <Label x={270} y={330} size="sm" weight={650} tone="info" delay={0.8}>AVL tree</Label>
          <Label x={270} y={430} size="sm" tone="ink" wrap={340} delay={0.8}>at every node, the left and right subtree heights differ by at most 1: very strict, very shallow</Label>
          <Box x={730} y={420} w={400} h={250} tone="accent" fill="soft" delay={1.4} />
          <Label x={730} y={330} size="sm" weight={650} tone="accent" delay={1.4}>red-black tree</Label>
          <Label x={730} y={430} size="sm" tone="ink" wrap={340} delay={1.4}>a looser colouring rule: no path is more than twice as long as another; fewer repairs</Label>
          <Label x={500} y={620} size="sm" tone="success" wrap={880} delay={2.2}>either way the height stays O(log n)</Label>
        </>
      )}

      {s === 6 && (
        <>
          <Label x={500} y={260} size="sm" tone="ink" wrap={880}>ordered maps and sets in standard libraries, such as Java's TreeMap, are self-balancing trees (usually red-black)</Label>
          <Label x={500} y={380} size="sm" tone="success" wrap={880} delay={0.8}>so lookups, inserts and deletes stay O(log n) whatever order the data arrives in</Label>
          <Label x={500} y={500} size="sm" tone="muted" wrap={880} delay={1.6}>a plain BST gives no such promise: sorted input is its worst case</Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>a BST is only as fast as it is short</Label>
          <Label x={500} y={330} size="sm" tone="danger" wrap={860}>sorted inserts build a chain: O(n) search</Label>
          <Label x={500} y={390} size="sm" tone="success" wrap={860}>balanced: height about log n, O(log n) search</Label>
          <Label x={500} y={450} size="sm" tone="info" wrap={860}>AVL and red-black trees rebalance with rotations after each change</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={860}>guaranteed O(log n) insert, delete and search</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Chain or bush',
  steps: [
    { caption: 'Insert 1, 2, 3, 4, 5, 6, 7 into an empty binary search tree (BST), in sorted order. Each new value is larger than everything so far, so it always goes right. The tree becomes a **chain** of height 7.', duration: 11500 },
    { caption: 'Insert the same values in a different order: 4, 2, 6, 1, 3, 5, 7. Now the tree is **bushy**: each level is full, and the height is only 3.', duration: 10000 },
    { caption: 'Search for 7 in both. The chain needs **7** comparisons, one per node, like a linked list. The bushy tree needs only **3**, because each step skips half of what is left.', duration: 11000 },
    {
      caption: 'Scale it up. With a million values inserted in sorted order, a search may walk a million nodes. A balanced tree over a million values has a height of about **20**, because 2 to the power 20 is about a million.',
      duration: 12500,
      checkpoint: {
        prompt: 'A million values are inserted into a plain BST in sorted order. How many comparisons can a search need in the worst case?',
        options: ['About 20', 'About 1,000', 'About 1,000,000'],
        answer: 2,
        explanation: 'Sorted input builds a chain, so the worst case walks every node: about a million. A balanced tree would need about 20.',
      },
    },
    { caption: 'Search, insert and delete all walk one path down, so they cost **O(h)** for height h. Balanced: h is about log n. A chain: h = n, so the tree is no faster than a list.', duration: 10000 },
    { caption: 'A **self-balancing tree** keeps h about log n automatically. After every insert or delete it checks a balance rule and repairs it with small local moves called **rotations**. **AVL** trees use a strict rule; **red-black** trees a looser one that needs fewer repairs.', duration: 13500 },
    { caption: 'You rarely write one yourself. Ordered maps and sets in standard libraries, such as Java\'s TreeMap, are self-balancing trees, so they guarantee **O(log n)** whatever order the data arrives in.', duration: 10500 },
    { caption: 'Interview answer: a BST costs O(h). Sorted inserts make it a chain with h = n, so search becomes O(n). Self-balancing trees such as AVL and red-black trees rotate after inserts and deletes to keep h about log n, guaranteeing O(log n).', duration: 12000 },
  ],
  Scene,
});
