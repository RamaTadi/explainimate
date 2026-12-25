'use client';
import { Arrow, Box, Dim, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   amounts ink · greedy's choices accent · the better choice info
 *   a mismatch (greedy is wrong) danger · a rule that is safe success
 */

const COINS = [1, 3, 4];

// fewest coins for each amount, by trying every first coin (same as the slow `fewest` in the text)
const FEWEST: number[] = [0];
for (let a = 1; a <= 10; a++) FEWEST[a] = 1 + Math.min(...COINS.filter((c) => c <= a).map((c) => FEWEST[a - c]!));
const greedyCount = (a: number) => {
  let n = 0;
  for (const c of [...COINS].sort((x, y) => y - x)) {
    while (a >= c) {
      a -= c;
      n += 1;
    }
  }
  return n;
};
const ROWS = Array.from({ length: 10 }, (_, i) => i + 1).map((a) => [a, greedyCount(a), FEWEST[a]!] as const);

interface N {
  id: string;
  v: number;
  x: number;
  y: number;
}
const NODES: N[] = [
  { id: 'r', v: 6, x: 90, y: 300 },
  { id: 'g1', v: 2, x: 250, y: 200 },
  { id: 'g2', v: 1, x: 390, y: 200 },
  { id: 'g3', v: 0, x: 530, y: 200 },
  { id: 'b1', v: 3, x: 250, y: 380 },
  { id: 'b2', v: 0, x: 390, y: 380 },
  { id: 'o1', v: 5, x: 250, y: 520 },
];
const at = (id: string) => NODES.find((n) => n.id === id)!;
const EDGES: { a: string; b: string; coin: number; group: 'g' | 'b' | 'o' }[] = [
  { a: 'r', b: 'g1', coin: 4, group: 'g' },
  { a: 'g1', b: 'g2', coin: 1, group: 'g' },
  { a: 'g2', b: 'g3', coin: 1, group: 'g' },
  { a: 'r', b: 'b1', coin: 3, group: 'b' },
  { a: 'b1', b: 'b2', coin: 3, group: 'b' },
  { a: 'r', b: 'o1', coin: 1, group: 'o' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const visible = (g: 'g' | 'b' | 'o') => (g === 'g' ? s >= 1 : s >= 2);
  const toneOf = (g: 'g' | 'b' | 'o'): Tone => (g === 'g' ? 'accent' : g === 'b' ? 'info' : 'muted');
  const nodeGroup = (id: string): 'g' | 'b' | 'o' | 'r' => (id === 'r' ? 'r' : (id[0] as 'g' | 'b' | 'o'));
  const tableHl: Record<number, Tone> = {};
  ROWS.forEach(([, g, f], i) => {
    if (g !== f) tableHl[i] = 'danger';
  });

  return (
    <>
      <SceneTitle sub="make 6 with the fewest coins, coins 1, 3 and 4">When greedy fails</SceneTitle>

      <Dim when={s >= 4} to={0.35}>
        {EDGES.map((e, i) => {
          const A = at(e.a);
          const B = at(e.b);
          return <Arrow key={`e${i}`} from={[A.x, A.y]} to={[B.x, B.y]} tone={toneOf(e.group)} trim={36} label={`−${e.coin}`} labelSize="sm" show={visible(e.group)} delay={e.group === 'g' ? 0.5 * i : 0.3 + 0.4 * (i - 3)} />;
        })}
        {NODES.map((n) => {
          const g = nodeGroup(n.id);
          const show = g === 'r' || visible(g as 'g' | 'b' | 'o');
          const tone: Tone = g === 'r' ? 'ink' : toneOf(g as 'g' | 'b' | 'o');
          return <Box key={n.id} x={n.x} y={n.y} w={64} h={64} radius={32} label={String(n.v)} mono labelSize="md" tone={tone} fill={g === 'r' ? 'surface' : 'soft'} show={show} delay={g === 'g' ? 0.4 : 0.3} />;
        })}
        <Label x={62} y={248} size="xs" tone="faint">amount left</Label>
        <Label x={700} y={295} anchor="start" size="sm" tone="muted" show={s <= 3}>coins</Label>
        {COINS.map((v, i) => (
          <Box key={`c${v}`} x={800 + i * 66} y={295} w={54} h={54} radius={27} label={String(v)} mono labelSize="sm" tone="ink" fill="surface" show={s <= 3} />
        ))}
        <Label x={680} y={200} anchor="start" size="md" tone="accent" weight={650} show={s >= 1 && s <= 3}>greedy: 3 coins</Label>
        <Label x={530} y={380} anchor="start" size="md" tone="info" weight={650} show={s >= 2 && s <= 3}>3 + 3: 2 coins</Label>
        <Label x={340} y={520} anchor="start" size="sm" tone="muted" show={s >= 2 && s <= 3}>5 left: needs 2 more → 3 coins</Label>
        <Label x={250} y={262} size="xs" tone="danger" show={s === 3}>2 more coins</Label>
        <Label x={250} y={440} size="xs" tone="info" show={s === 3}>1 more coin</Label>
      </Dim>

      <Box x={500} y={640} w={900} h={64} label="cost of a first coin = 1 + fewest coins for what is left" labelSize="sm" tone="info" fill="soft" show={s === 3} />

      <Label x={640} y={165} anchor="start" size="sm" tone="muted" show={s >= 4}>greedy vs try-every-coin</Label>
      <Table x={640} y={195} colW={[110, 100, 100]} rowH={38} columns={['amount', 'greedy', 'fewest']} rows={ROWS.map((r) => [...r])} highlightRows={s >= 4 ? tableHl : {}} show={s >= 4} stagger={0.08} />
      <Label x={500} y={640} size="sm" tone="danger" weight={620} show={s === 4}>greedy is wrong at 6 and 10: one counterexample is enough</Label>

      <Box x={300} y={640} w={500} h={64} label="coins 1, 5, 10, 25: greedy always optimal" labelSize="sm" tone="success" fill="soft" show={s === 5} />
      <Box x={500} y={712} w={940} h={52} label="greedy ignores what a choice leaves behind; test it against a try-everything answer" labelSize="sm" tone="success" fill="soft" show={s >= 6} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'One counterexample is enough',
  steps: [
    { caption: 'Make **6** with the fewest coins, using unlimited coins of 1, 3 and 4. Each node is the amount still to pay; each arrow pays one coin.', duration: 8500 },
    { caption: 'The greedy rule takes the **largest coin that fits**: 4, leaving 2. Then 1, leaving 1. Then 1, leaving 0. **Three coins**: 4 + 1 + 1.', duration: 10000 },
    {
      caption: 'Now look at every first coin. Paying 3 leaves 3, which is **one** more coin: **3 + 3, two coins**. Paying 1 leaves 5, which needs 2 more. The best first coin is 3, not 4.',
      duration: 12000,
      checkpoint: { prompt: 'For amount 6 with coins 1, 3, 4: which first coin leads to the fewest coins in total?', options: ['4, the largest', '3', '1'], answer: 1, explanation: 'Paying 3 leaves 3, which is one coin, so 3 + 3 uses two coins. Paying 4 leaves 2, which needs two 1-coins.' },
    },
    { caption: 'Why greedy lost: it judged each coin by its **size alone**. The true cost of a first coin is 1 plus the fewest coins for **what is left**, and greedy never looks there.', duration: 11000 },
    { caption: 'How to catch this: compare greedy with a slow but surely correct version that tries every first coin, on small amounts. They disagree at **6 and 10**. One **counterexample** (an input where the rule is wrong) is enough to reject the rule.', duration: 13000 },
    { caption: 'It depends on the coins. With everyday coins 1, 5, 10 and 25, largest-first always gives the fewest coins. So ask "is greedy safe for these inputs?", and test it before you trust it.', duration: 10500 },
    { caption: 'Interview line: no, greedy does not always work for coin change. With coins 1, 3, 4, it makes 6 as 4 + 1 + 1 while 3 + 3 is better. Greedy ignores what a choice leaves behind; use dynamic programming instead.', duration: 12000 },
  ],
  Scene,
});
