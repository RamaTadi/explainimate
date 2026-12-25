'use client';
import { Arrow, Box, Dim, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   agent accent · squares (states) ink · goal reward success
 *   Q-values info, the cell just updated accent · the update rule / target warning
 * Corridor of 4 squares then a goal (+1 on arrival, 0 otherwise). α = 0.5, γ = 0.9.
 * The agent walks right every episode in this demo; the Q-learning updates are computed below.
 */

const N = 4;
const ALPHA = 0.5;
const GAMMA = 0.9;
type QT = { left: number[]; right: number[] };
function episodes(k: number): { q: QT; last: number[] }[] {
  const q: QT = { left: Array(N).fill(0), right: Array(N).fill(0) };
  const out: { q: QT; last: number[] }[] = [{ q: { left: [...q.left], right: [...q.right] }, last: [] }];
  for (let e = 0; e < k; e++) {
    const changed: number[] = [];
    for (let s = 0; s < N; s++) {
      const next = s + 1;
      const r = next === N ? 1 : 0;
      const best = next === N ? 0 : Math.max(q.left[next]!, q.right[next]!);
      const before = q.right[s]!;
      q.right[s] = before + ALPHA * (r + GAMMA * best - before);
      if (q.right[s] !== before) changed.push(s);
    }
    out.push({ q: { left: [...q.left], right: [...q.right] }, last: changed });
  }
  return out;
}
const HIST = episodes(4);
const CONVERGED = Array.from({ length: N }, (_, s) => GAMMA ** (N - 1 - s));

const CW = 150;
const cellX = (i: number) => 140 + i * (CW + 10);
const ROW_Y = 230;
const fmt = (v: number) => (v === 0 ? '0' : v.toFixed(3));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const ep = c.pick<number>({ 0: 0, 2: 1, 3: 2, 4: 3, 5: 4 });
  const converged = s >= 5;
  const h = HIST[ep]!;
  const rows = Array.from({ length: N }, (_, i) => [`square ${i + 1}`, fmt(h.q.left[i]!), converged ? CONVERGED[i]!.toFixed(2) : fmt(h.q.right[i]!)]);
  // the furthest-back cell that changed is the one that just became non-zero
  const newest = h.last.length ? Math.min(...h.last) : -1;
  const walking = s >= 2 && s <= 4;

  return (
    <>
      <SceneTitle sub="Q(state, action) = expected future reward">Q-learning</SceneTitle>

      <Dim when={final || s === 6} to={final ? 0.08 : 0.1}>
        {/* corridor */}
        {Array.from({ length: N + 1 }, (_, i) => (
          <Box key={i} x={cellX(i)} y={ROW_Y} w={CW} h={90} fill={i === N ? 'soft' : 'surface'} tone={i === N ? 'success' : 'ink'} label={i === N ? 'goal +1' : `square ${i + 1}`} labelSize="sm" strokeWidth="hair" />
        ))}
        {walking && <Travel key={`walk${s}`} path={Array.from({ length: N + 1 }, (_, i) => [cellX(i), ROW_Y - 70] as [number, number])} label="agent" tone="accent" duration={2.4} delay={0.3} />}
        {s >= 5 &&
          Array.from({ length: N }, (_, i) => <Arrow key={`p${i}`} from={[cellX(i) - 30, ROW_Y + 30]} to={[cellX(i) + 30, ROW_Y + 30]} tone="accent" width="bold" show delay={0.4 + i * 0.15} />)}

        {/* Q-table */}
        <Table
          columns={['state', 'Q(·, left)', 'Q(·, right)']}
          rows={rows}
          x={70}
          y={340}
          colW={[170, 160, 170]}
          rowH={58}
          rowKeys={['s1', 's2', 's3', 's4']}
          highlightCols={{ 2: 'info' }}
          highlightRows={newest >= 0 && !converged ? { [newest]: 'accent' } : {}}
          label={converged ? 'after many episodes' : ep ? `after episode ${ep}` : 'Q-table: all zeros at the start'}
        />

        {/* the update rule */}
        <Label x={610} y={380} anchor="start" size="sm" weight={650} tone="warning" show={s >= 1}>
          after each step:
        </Label>
        <Label x={610} y={430} anchor="start" size="sm" show={s >= 1}>
          {'Q ← Q + α · (target − Q)'}
        </Label>
        <Label x={610} y={480} anchor="start" size="sm" tone="warning" show={s >= 1}>
          {'target = r + γ · best Q(next)'}
        </Label>
        <Label x={610} y={530} anchor="start" size="xs" tone="muted" show={s >= 1}>
          {`α = ${ALPHA} (step size) · γ = ${GAMMA} (discount)`}
        </Label>
        <Box x={790} y={630} w={380} h={96} fill="soft" tone="accent" show={c.during(2, 4)} delay={2.6} />
        <Label x={790} y={630} size="sm" wrap={350} show={s === 2} delay={2.6}>
          {`square 4, right: 0 + 0.5 · (1 + 0 − 0) = ${fmt(HIST[1]!.q.right[3]!)}`}
        </Label>
        <Label x={790} y={630} size="sm" wrap={350} show={s === 3} delay={2.6}>
          {`square 3, right: 0.5 · (0 + 0.9 · 0.5) = ${fmt(HIST[2]!.q.right[2]!)}`}
        </Label>
        <Label x={790} y={630} size="sm" wrap={350} show={s === 4} delay={2.6}>
          {`square 2, right: 0.5 · (0 + 0.9 · 0.225) = ${fmt(HIST[3]!.q.right[1]!)}`}
        </Label>
        <Label x={790} y={630} size="sm" wrap={340} tone="info" show={s === 5}>
          {'1 → 0.9 → 0.81 → 0.73: the reward, discounted once per extra step'}
        </Label>
      </Dim>

      {/* exploration */}
      <Box x={500} y={420} w={880} h={260} fill="soft" tone="warning" show={s === 6} />
      <Label x={500} y={420} size="sm" wrap={820} lineHeight={1.45} show={s === 6}>
        {'Always taking the highest Q never tests the other moves.\nEpsilon-greedy: with small probability ε, take a random action to explore.\nToo many states for a table? A neural network predicts Q instead.'}
      </Label>

      <Box x={500} y={420} w={840} h={220} fill="soft" tone="accent" show={final} />
      <Label x={500} y={370} size="md" wrap={780} show={final}>
        Nudge Q toward reward + γ · best next Q
      </Label>
      <Label x={500} y={460} size="sm" tone="muted" wrap={780} show={final} delay={0.2}>
        Values flow back from rewards; act on the highest Q, with some random exploring.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Values flow back from the reward',
  steps: [
    { caption: 'A corridor of four squares leads to a goal worth +1; every other move earns 0. **Q-learning** keeps a **Q-table**: for each state and action, Q estimates the total future reward of taking that action and then acting well. All start at 0.', duration: 12000 },
    { caption: 'After every step the agent nudges one Q-value toward a **target**: the reward it just got plus γ (the **discount**, 0.9) times the best Q of the next square. α, the step size, is 0.5.', duration: 11000 },
    { caption: 'Episode 1: the agent walks right. Only the last move earns a reward, so only **square 4, right** changes: 0.5.', duration: 9000 },
    { caption: 'Episode 2: from square 3, moving right now leads to a square worth 0.5. So **square 3, right** gets 0.5 × 0.9 × 0.5 = 0.225, and square 4 grows to 0.75.', duration: 10500 },
    {
      caption: 'Episode 3: **square 2, right** becomes 0.101. The value moves one square further back each episode: values **flow back** from the reward.',
      checkpoint: {
        prompt: 'After episode 2, only squares 3 and 4 have non-zero values. Which new cell becomes non-zero in episode 3?',
        options: ['Square 1, right', 'Square 2, right', 'Square 4, left'],
        answer: 1,
        explanation: 'Square 2’s target looks one step ahead, to square 3, which became non-zero in episode 2. Square 1 has to wait one more episode.',
      },
      duration: 10500,
    },
    { caption: 'After many episodes the values settle at 1, 0.9, 0.81, 0.73: the reward, discounted once per extra step. The **policy** reads the table: in each square, take the action with the highest Q.', duration: 11000 },
    { caption: 'If it always takes the highest Q, it never tries other moves. **Epsilon-greedy** explores: with a small probability ε it acts randomly. With too many states for a table, a neural network predicts Q instead.', duration: 11000 },
    { caption: 'Interview answer: the Q-table stores the expected discounted future reward of each action in each state. Q-learning moves Q toward reward plus γ times the best next Q, and acts greedily with epsilon-greedy exploration.', duration: 10500 },
  ],
  Scene,
});
