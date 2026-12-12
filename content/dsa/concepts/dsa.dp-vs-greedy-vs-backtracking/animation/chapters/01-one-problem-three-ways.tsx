'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Tree, defineChapter, useLessonClock, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   greedy warning · backtracking info · DP success
 *   repeated subproblems / wrong answers danger · neutral structure ink
 */

const GREEDY = [4, 1, 1];
const OPT = [3, 3];

// top of the backtracking tree: each node is the amount still to make
const n = (id: string, label: string, children: TreeNode[] = [], tone?: Tone): TreeNode => ({ id, label, children, tone });
const DP = [0, 1, 2, 1, 1, 2, 2];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rep: Tone | undefined = s === 3 ? 'danger' : undefined;
  const tree = n('r', '6', [
    n('a', '5', [n('a1', '4'), n('a2', '2', [], rep), n('a3', '1')]),
    n('b', '3', [n('b1', '2', [], rep), n('b2', '0')]),
    n('c', '2', [n('c1', '1')], rep),
  ]);

  const verdict = (x: number, tone: Tone, title: string, line: string, show: boolean, bad = false) => (
    <Box x={x} y={670} w={280} h={80} tone={bad ? 'danger' : tone} fill="soft" label={title} sub={line} labelSize="sm" show={show} from="up" glow={s === 5} glowTone={bad ? 'danger' : tone} />
  );

  return (
    <>
      <SceneTitle sub="fewest coins to make 6 from coins 1, 3, 4">One problem, three strategies</SceneTitle>

      {s <= 5 && (
        <>
          {/* greedy */}
          {(s === 1 || s === 0) && (
            <>
              <Label x={500} y={200} size="sm" tone="muted" show={s === 0}>coins: 1, 3, 4 · amount: 6 · use as few coins as possible</Label>
              {s === 0 &&
                [1, 3, 4].map((v, i) => (
                  <Box key={`c${v}`} x={330 + i * 130} y={360} w={90} h={90} radius={45} label={String(v)} mono tone="ink" fill="surface" delay={0.3 + i * 0.2} />
                ))}
              <Label x={500} y={480} size="md" mono tone="ink" show={s === 0} delay={1}>target: 6</Label>
              {s === 1 &&
                GREEDY.map((v, i) => (
                  <Box key={`g${i}`} x={300 + i * 130} y={300} w={90} h={90} radius={45} label={String(v)} mono tone="warning" fill="soft" delay={i * 0.6} from="down" />
                ))}
              {s === 1 && <Label x={300} y={400} anchor="start" size="sm" mono tone="warning" delay={1.8}>6 → 2 → 1 → 0: 3 coins</Label>}
              {s === 1 && <Label x={300} y={470} anchor="start" size="sm" mono tone="success" delay={2.6}>but 3 + 3 = 6 uses 2 coins</Label>}
              {s === 1 &&
                OPT.map((v, i) => (
                  <Box key={`o${i}`} x={750 + i * 110} y={470} w={80} h={80} radius={40} label={String(v)} mono tone="success" fill="soft" delay={2.6} />
                ))}
            </>
          )}

          {/* backtracking tree */}
          {(s === 2 || s === 3) && (
            <>
              <Label x={60} y={180} anchor="start" size="sm" tone="info">each node: amount still to make</Label>
              <Tree root={tree} x={500} y={250} levelGap={120} nodeGap={44} nodeR={32} tone="info" />
              <Label x={500} y={560} size="sm" tone={s === 3 ? 'danger' : 'info'} wrap={820} delay={0.6}>
                {s === 2 ? 'try a coin, recurse, undo, try the next: finds 3 + 3' : '"make 2" is solved again and again: 4 times in 24 calls'}
              </Label>
            </>
          )}

          {/* DP table */}
          {(s === 4 || s === 5) && (
            <>
              <Label x={130} y={230} anchor="start" size="sm" tone="success">dp[a] = fewest coins for amount a</Label>
              <Cells values={DP} x={130} y={330} cell={90} gap={10} stagger={0.25} highlight={{ 6: 'success', 2: 'success' }} />
              <Label x={130} y={450} anchor="start" size="sm" mono tone="ink" delay={1.8}>dp[6] = min(dp[5], dp[3], dp[2]) + 1 = 2</Label>
              <Label x={130} y={510} anchor="start" size="sm" tone="success" delay={2.2}>each amount solved once: O(amount × coins)</Label>
            </>
          )}

          {verdict(200, 'warning', 'greedy: 3 coins', 'fast, but wrong here', s >= 1, true)}
          {verdict(500, 'info', 'backtracking: 2', 'correct, exponential', s >= 2)}
          {verdict(800, 'success', 'DP: 2 coins', 'correct, polynomial', s >= 4)}
        </>
      )}

      {/* the deciding traits */}
      {s === 6 && (
        <>
          <Box x={420} y={210} w={540} h={70} tone="info" fill="soft" label="Need EVERY solution?" labelSize="sm" />
          <Label x={720} y={210} anchor="start" size="sm" tone="info" delay={0.3}>backtracking</Label>
          <Arrow from={[420, 248]} to={[420, 302]} tone="muted" delay={0.4} />
          <Box x={420} y={340} w={540} h={70} tone="warning" fill="soft" label="No. Is one local choice provably safe?" labelSize="sm" delay={0.5} />
          <Label x={720} y={340} anchor="start" size="sm" tone="warning" delay={0.8}>greedy</Label>
          <Arrow from={[420, 378]} to={[420, 432]} tone="muted" delay={0.9} />
          <Box x={420} y={470} w={540} h={70} tone="success" fill="soft" label="No. Do subproblems repeat?" labelSize="sm" delay={1} />
          <Label x={720} y={470} anchor="start" size="sm" tone="success" delay={1.3}>DP</Label>
          <Label x={500} y={580} size="sm" tone="muted" wrap={760} delay={1.6}>safe = swapping it into any best solution keeps that solution best (coins 1, 5, 10, 25: yes; 1, 3, 4: no)</Label>
        </>
      )}

      {s >= 7 && (
        <>
          <Label x={500} y={250} size="md" weight={650} tone="warning">greedy: a local choice that never needs undoing</Label>
          <Label x={500} y={340} size="md" weight={650} tone="success">DP: compare choices, store repeated subproblems</Label>
          <Label x={500} y={430} size="md" weight={650} tone="info">backtracking: list every solution, prune early</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'One problem, three ways',
  steps: [
    { caption: 'One problem: make 6 from coins 1, 3 and 4 using the **fewest coins**. Each step is a choice of coin. Three strategies make choices differently, and seeing all three on the same problem shows what picks each.', duration: 11000 },
    { caption: '**Greedy**: take the largest coin that fits, never undo it. 4, then 1, then 1: three coins. But 3 + 3 uses only two. Grabbing 4 looked best and was never reconsidered.', duration: 11000 },
    { caption: '**Backtracking**: try a coin, solve the rest, undo, try the next coin. Each node shows the amount still to make. It explores every combination, so it does find 3 + 3.', duration: 10500 },
    { caption: 'The cost: the same question comes up again and again. "Fewest coins for 2" is solved **4 times**, inside 24 calls for an amount of only 6. That repetition is what makes it exponential.', duration: 11000 },
    {
      caption: '**DP** stores the answer for each amount and reuses it: `dp[a]` = fewest coins for amount a, filled from 0 to 6. `dp[6] = 2`. Each amount is solved once.',
      duration: 11000,
      checkpoint: { prompt: 'Greedy was wrong and backtracking repeats "make 2" many times. Which strategy fixes both?', options: ['Greedy with smaller coins first', 'DP: solve each amount once and reuse it', 'Backtracking without undoing'], answer: 1, explanation: 'DP compares every coin choice like backtracking, so it is correct, but stores each amount\'s answer, so nothing is solved twice.' },
    },
    { caption: 'Same problem, three results: greedy is fast but wrong here, backtracking is correct but exponential, DP is correct and polynomial (amount × number of coins).', duration: 9500 },
    { caption: 'The traits that decide. Must you list **every** solution? Backtracking. Otherwise, is one local choice **provably safe**, never needing to be undone? Greedy. If not, but subproblems **repeat**, DP.', duration: 13000 },
    { caption: 'Interview answer: greedy when a local choice is provably safe; DP when choices must be compared and subproblems overlap; backtracking when I must list every solution. Coins 1, 3, 4 for 6: greedy gives 3 coins, DP finds 2.', duration: 11000 },
  ],
  Scene,
});
