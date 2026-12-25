'use client';
import { Box, Cells, Graph, Label, SceneTitle, defineChapter, useLessonClock, type GraphEdge, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   cities and roads ink/muted · the route being followed accent
 *   bits of the visited mask info · the kept (cheaper) route success · the discarded route danger
 */

const CITY: Record<string, [number, number]> = { '0': [140, 250], '1': [420, 250], '2': [140, 540], '3': [420, 540] };
const DIST: [string, string, number][] = [
  ['0', '1', 10],
  ['0', '2', 15],
  ['0', '3', 20],
  ['1', '2', 35],
  ['1', '3', 25],
  ['2', '3', 30],
];

// the route highlighted per step (consecutive cities)
const ROUTE: Record<number, string[]> = { 0: [], 2: ['0', '2', '3'], 3: ['0', '2', '3', '1'], 4: ['0', '3', '2', '1'], 5: ['0', '2', '3', '1'], 6: ['0', '2'], 7: ['0', '1', '3', '2', '0'], 8: [] };
const ROUTE_TONE: Record<number, Tone> = { 2: 'accent', 3: 'success', 4: 'danger', 5: 'success', 7: 'success' };

const BX = 560; // bit cells left edge
const BY = 240;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 9;
  const route = c.pick(ROUTE);
  const rTone = ROUTE_TONE[s] ?? 'accent';
  const onRoute = (a: string, b: string) => route.some((x, i) => i > 0 && ((route[i - 1] === a && x === b) || (route[i - 1] === b && x === a)));

  const diag = (a: string, b: string) => (a === '0' && b === '3') || (a === '1' && b === '2');
  const edges: GraphEdge[] = DIST.map(([a, b, d]) => ({ from: a, to: b, label: diag(a, b) ? undefined : String(d), tone: onRoute(a, b) ? rTone : 'muted' }));
  const nodes = Object.entries(CITY).map(([id, [x, y]]) => ({ id, x, y, label: id, tone: (route.includes(id) ? rTone : undefined) as Tone | undefined }));

  // visited mask shown as bits for city 3, 2, 1, 0 (left to right)
  const visited = new Set(route);
  const bits = ['3', '2', '1', '0'].map((k) => (visited.has(k) ? 1 : 0));
  const maskVal = bits.reduce<number>((acc, b) => acc * 2 + b, 0);
  const bitHl: Record<number, Tone> = {};
  bits.forEach((b, i) => {
    if (b) bitHl[i] = 'info';
  });

  return (
    <>
      <SceneTitle sub="start at 0, visit every city once, come back: shortest total">Bitmask DP: travelling salesman</SceneTitle>

      {!card && (
        <>
          <Graph nodes={nodes} edges={edges} r={36} />
          <Label x={222} y={292} size="sm" tone={onRoute('0', '3') ? rTone : 'muted'}>20</Label>
          <Label x={338} y={292} size="sm" tone={onRoute('1', '2') ? rTone : 'muted'}>35</Label>

          {s === 0 && (
            <>
              <Label x={560} y={260} anchor="start" size="sm" tone="ink" wrap={400}>Brute force tries every order of the other cities: (n − 1)!</Label>
              <Label x={560} y={360} anchor="start" size="sm" mono tone="muted">4 cities: 3! = 6 orders</Label>
              <Label x={560} y={420} anchor="start" size="sm" mono tone="danger">20 cities: 19! ≈ 1.2 × 10¹⁷</Label>
            </>
          )}
          {s === 1 && (
            <Label x={560} y={330} anchor="start" size="sm" tone="ink" wrap={400}>To finish well you only need: WHICH cities are visited, and WHERE you are now. The order you took does not matter.</Label>
          )}

          {/* the bitmask */}
          {s >= 2 && s <= 7 && (
            <>
              <Label x={BX} y={BY - 75} anchor="start" size="sm" tone="info">visited mask (city 3 2 1 0)</Label>
              <Cells values={bits} x={BX} y={BY} cell={70} gap={8} highlight={bitHl} indices={false} />
              <Label x={BX + 330} y={BY} anchor="start" size="sm" mono tone="info">{`= ${maskVal}`}</Label>
            </>
          )}

          <Label x={BX} y={360} anchor="start" size="sm" tone="ink" wrap={420} show={s === 2}>{'visited {0, 2, 3} → bits 1101 → the integer 13'}</Label>
          <Label x={BX} y={420} anchor="start" size="sm" mono tone="muted" show={s === 2}>{'test bit: mask & (1 << i)'}</Label>
          <Label x={BX} y={470} anchor="start" size="sm" mono tone="muted" show={s === 2}>{'set bit:  mask | (1 << i)'}</Label>

          {(s === 3 || s === 4 || s === 5) && (
            <>
              <Label x={BX} y={360} anchor="start" size="sm" mono tone="success">0→2→3→1: 15+30+25 = 70</Label>
              <Label x={BX} y={410} anchor="start" size="sm" mono tone="danger" show={s >= 4}>0→3→2→1: 20+30+35 = 85</Label>
              <Label x={BX} y={480} anchor="start" size="sm" tone="ink" wrap={420} show={s >= 4} delay={0.4}>same state: mask 1111, standing at city 1</Label>
              <Box x={BX + 200} y={590} w={400} h={70} label="dp[1111][1] = 70" mono labelSize="sm" tone="success" fill="soft" show={s === 5} glow glowTone="success" />
            </>
          )}

          {s === 6 && (
            <>
              <Label x={BX} y={360} anchor="start" size="sm" tone="ink" wrap={420}>dp[mask][last] = cheapest way to visit exactly mask, ending at last</Label>
              <Label x={BX} y={460} anchor="start" size="sm" mono tone="accent">{'new = mask | (1 << nxt)'}</Label>
              <Label x={BX} y={510} anchor="start" size="sm" mono tone="accent">dp[new][nxt] = min(…,</Label>
              <Label x={BX + 40} y={550} anchor="start" size="sm" mono tone="accent">dp[mask][last] + dist)</Label>
              <Label x={BX} y={620} anchor="start" size="sm" mono tone="muted">dp[0101][2] = 15</Label>
              <Label x={BX} y={665} anchor="start" size="sm" mono tone="muted">→ dp[1101][3] = 15 + 30 = 45</Label>
            </>
          )}

          {s === 7 && (
            <>
              <Label x={BX} y={350} anchor="start" size="sm" mono tone="ink">dp[1111][1] + 10 = 80</Label>
              <Label x={BX} y={400} anchor="start" size="sm" mono tone="success">dp[1111][2] + 15 = 80</Label>
              <Label x={BX} y={450} anchor="start" size="sm" mono tone="ink">dp[1111][3] + 20 = 95</Label>
              <Label x={BX} y={530} anchor="start" size="sm" tone="success">shortest tour: 80</Label>
            </>
          )}

          {s === 8 && (
            <>
              <Label x={560} y={260} anchor="start" size="sm" tone="ink" wrap={400}>states: 2ⁿ masks × n cities, each tries n next cities</Label>
              <Label x={560} y={360} anchor="start" size="md" mono tone="success">O(n² · 2ⁿ)</Label>
              <Label x={560} y={430} anchor="start" size="sm" mono tone="muted">n = 20: about 4 × 10⁸ steps</Label>
              <Label x={560} y={480} anchor="start" size="sm" mono tone="danger">vs 19! ≈ 1.2 × 10¹⁷ orders</Label>
            </>
          )}
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>a set of used items becomes an integer</Label>
          <Label x={500} y={340} size="sm" mono tone="info">state: (visited mask, current city)</Label>
          <Label x={500} y={400} size="sm" tone="success">orders reaching the same state merge: keep the cheapest</Label>
          <Label x={500} y={490} size="sm" tone="muted">O(n!) → O(n² · 2ⁿ) · only for small n (about 20)</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'The visited set as bits',
  steps: [
    { caption: 'The **travelling salesman problem**: start at city 0, visit every city exactly once, return to 0, with the smallest total distance. Trying every order of the other cities costs (n − 1)!, which is hopeless beyond about a dozen cities.', duration: 12000 },
    { caption: 'The key observation: to finish the route well, you only need to know **which cities are visited** and **where you are now**. How you got there does not change what is left to do.', duration: 10000 },
    { caption: 'Store the visited set as a **bitmask**: one integer whose bit i is 1 when city i is visited. Route 0 → 2 → 3 has visited {0, 2, 3}, bits 1101, the integer 13. `&` tests a bit and `|` sets one.', duration: 13000 },
    { caption: 'Continue to city 1: 0 → 2 → 3 → 1 costs 15 + 30 + 25 = 70. All four bits are now 1, and we stand in city 1.', duration: 9000 },
    { caption: 'A different order, 0 → 3 → 2 → 1, costs 20 + 30 + 35 = 85. It ends in the **same state**: mask 1111, standing in city 1. From here, both have exactly the same future.', duration: 11000 },
    {
      caption: 'So keep only the cheaper one: `dp[1111][1] = 70`. Every order that lands in the same state is merged into one number. That merging is where the speed comes from.',
      duration: 11000,
      checkpoint: { prompt: 'Two partial routes cost 70 and 85, both with mask 1111 and both standing in city 1. Which must the DP keep?', options: ['Both, because the orders differ', 'Only 70', 'Only 85'], answer: 1, explanation: 'The future depends only on the visited set and the current city, which are identical. Any finish added to 85 is worse than the same finish added to 70.' },
    },
    { caption: 'The state is `dp[mask][last]`: the cheapest way to visit exactly the cities in mask, ending at last. From each state, try every unvisited city nxt: set its bit, add the road, keep the minimum. Example: dp[0101][2] = 15 leads to dp[1101][3] = 15 + 30 = 45.', duration: 14000 },
    { caption: 'With every bit set, add the road home: 70 + 10 = 80 from city 1, 65 + 15 = 80 from city 2, 75 + 20 = 95 from city 3. The shortest tour is **80**.', duration: 11000 },
    { caption: 'Cost: 2ⁿ masks times n cities, each trying n next cities, so O(n² · 2ⁿ). Still exponential, but for 20 cities that is about 4 × 10⁸ steps instead of about 1.2 × 10¹⁷ orders.', duration: 11000 },
    { caption: 'Interview answer: when the state must remember which items were used, encode that set as a bitmask. For TSP the state is (visited mask, current city); orders reaching the same state merge, keeping the cheapest, so O(n!) becomes O(n² · 2ⁿ). Use it for small n, about 20.', duration: 13000 },
  ],
  Scene,
});
