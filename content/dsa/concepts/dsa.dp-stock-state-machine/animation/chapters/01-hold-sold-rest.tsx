'use client';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   hold info · sold warning · rest success (each state keeps its tone in graph and table)
 *   the day being computed accent · the same-day trap danger
 */

const PRICES = [1, 2, 3, 0, 2];
const NEG = -Infinity;
// (hold, sold, rest) at the end of each day, computed with the transitions below
const VALS: [number, number, number][] = [
  [-1, NEG, 0],
  [-1, 1, 0],
  [-1, 2, 1],
  [1, -1, 2],
  [1, 3, 2],
];
const fmt = (v: number) => (v === NEG ? '−∞' : String(v));

const P: Record<'hold' | 'sold' | 'rest', Point> = { hold: [170, 270], sold: [380, 430], rest: [170, 590] };
const TONE: Record<'hold' | 'sold' | 'rest', Tone> = { hold: 'info', sold: 'warning', rest: 'success' };
const R = 58;

// how many day rows are filled per step
const DAYS: Record<number, number> = { 0: 0, 4: 1, 5: 3, 6: 4, 7: 5 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 9;
  const days = c.pick(DAYS);
  const showGraph = s >= 1;
  const showEdges = s >= 2;
  const cur = s === 4 ? 0 : s === 5 ? 2 : s === 6 ? 3 : s === 7 ? 4 : -1;
  const vals = days > 0 ? VALS[days - 1]! : ([NEG, NEG, 0] as [number, number, number]);

  const rows = PRICES.slice(0, days).map((p, d) => [String(d), String(p), ...VALS[d]!.map(fmt)]);
  const hlRows: Record<number, Tone> = cur >= 0 ? { [cur]: 'accent' } : {};

  return (
    <>
      <SceneTitle sub="prices [1, 2, 3, 0, 2] · one share at most · one-day cooldown after a sale">State-machine DP: stock with cooldown</SceneTitle>

      {!card && (
        <>
          {/* the prices */}
          {s === 0 &&
            PRICES.map((p, d) => (
              <Box key={`p${d}`} x={260 + d * 120} y={400} w={90} h={90} label={String(p)} sub={`day ${d}`} mono tone="ink" fill="surface" delay={d * 0.15} />
            ))}
          <Label x={500} y={520} size="sm" tone="muted" show={s === 0} delay={0.8}>price per day</Label>

          {/* the states */}
          {(['hold', 'sold', 'rest'] as const).map((k, i) => (
            <Box key={k} x={P[k][0]} y={P[k][1]} w={R * 2} h={R * 2} radius={R} label={k} sub={s >= 3 ? fmt(vals[i]!) : undefined} labelSize="sm" mono tone={TONE[k]} fill="soft" show={showGraph} delay={i * 0.2} glow={(s === 6 && k === 'hold') || (s === 7 && k === 'sold')} glowTone={TONE[k]} />
          ))}

          {/* transitions */}
          <Arrow from={P.rest} to={P.hold} trim={R + 6} tone="info" bend={0.35} show={showEdges} />
          <Arrow from={P.hold} to={P.sold} trim={R + 6} tone="warning" bend={-0.2} show={showEdges} delay={0.3} />
          <Arrow from={P.sold} to={P.rest} trim={R + 6} tone="success" bend={-0.2} show={showEdges} delay={0.6} />
          <Label x={188} y={430} anchor="end" size="sm" tone="info" show={showEdges}>buy −p</Label>
          <Label x={340} y={300} anchor="start" size="sm" tone="warning" show={showEdges} delay={0.3}>sell +p</Label>
          <Label x={330} y={560} anchor="start" size="sm" tone="success" show={showEdges} delay={0.6}>cooldown</Label>
          <Label x={P.hold[0] - R - 8} y={P.hold[1]} anchor="end" size="xs" tone="info" show={showEdges} delay={0.9}>keep ↺</Label>
          <Label x={P.rest[0] - R - 8} y={P.rest[1]} anchor="end" size="xs" tone="success" show={showEdges} delay={0.9}>wait ↺</Label>
          <Label x={300} y={680} size="xs" tone="muted" show={s === 2} delay={1.1}>no arrow from sold to hold: that is the cooldown</Label>

          {/* profit moving along the buy edge on day 3 */}
          {s === 6 && <Travel key="buy3" path={[P.rest, [215, 430], P.hold]} label="1 − 0" tone="info" w={80} h={40} duration={1.6} delay={0.4} absorb />}

          {/* the day table */}
          <Table columns={['day', 'price', 'hold', 'sold', 'rest']} rows={rows} x={520} y={160} colW={[80, 90, 90, 90, 90]} rowH={48} highlightRows={hlRows} highlightCols={{ 2: 'info', 3: 'warning', 4: 'success' }} show={s >= 3} />

          {/* transitions as formulas */}
          <Label x={520} y={490} anchor="start" size="sm" mono tone="info" show={s >= 3}>hold = max(hold, rest − p)</Label>
          <Label x={520} y={540} anchor="start" size="sm" mono tone="warning" show={s >= 3} delay={0.2}>sold = hold + p</Label>
          <Label x={520} y={590} anchor="start" size="sm" mono tone="success" show={s >= 3} delay={0.4}>rest = max(rest, sold)</Label>

          <Label x={520} y={660} anchor="start" size="sm" tone="success" show={s === 7} delay={0.8}>answer: max(sold, rest) = 3</Label>
          <Label x={520} y={660} anchor="start" size="sm" tone="danger" wrap={440} show={s === 8}>use YESTERDAY&apos;s values for all three, or you could buy and sell on the same day</Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>name the states, draw the allowed moves</Label>
          <Label x={500} y={340} size="sm" mono tone="info">hold = max(hold, rest − p)</Label>
          <Label x={500} y={390} size="sm" mono tone="warning">sold = hold + p</Label>
          <Label x={500} y={440} size="sm" mono tone="success">rest = max(rest, sold)</Label>
          <Label x={500} y={530} size="sm" tone="muted">update together · O(n) time · O(1) space</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Hold, sold, rest',
  steps: [
    { caption: 'Prices for 5 days: 1, 2, 3, 0, 2. You may buy and sell many times, hold at most one share, and after a sale you must wait one day before buying again: a **cooldown**. What is the best total profit?', duration: 12000 },
    { caption: 'At the end of any day you are in exactly one **state**: **hold** (you own a share), **sold** (you sold today) or **rest** (you own nothing and may buy).', duration: 10000 },
    { caption: 'The rules become arrows. From rest you may buy (pay the price p). From hold you may sell (gain p). After sold comes a forced rest. Hold and rest can also just stay put. There is no arrow from sold to hold: that is the cooldown.', duration: 14000 },
    { caption: 'The DP keeps the **best profit for each state** and follows the arrows, one day at a time. Before day 0 you can only be resting with profit 0; hold and sold are impossible, written −∞.', duration: 12000 },
    { caption: 'Day 0, price 1: hold = max(−∞, 0 − 1) = −1 (buy). sold = −∞ + 1, still impossible. rest = 0.', duration: 9000 },
    { caption: 'Days 1 and 2: selling the share bought at 1 gives sold = 1, then 2. On day 2, rest picks up yesterday\'s sold: rest = 1. That profit is now free to spend.', duration: 11000 },
    {
      caption: 'Day 3, price 0: hold = max(−1, rest − 0) = max(−1, 1) = **1**. The profit from the earlier sale, waiting in rest, buys a share that costs 0.',
      duration: 11000,
      checkpoint: { prompt: 'Day 3, price 0. Yesterday hold = −1 and rest = 1. What is the new hold = max(hold, rest − p)?', options: ['−1', '0', '1'], answer: 2, explanation: 'rest − p = 1 − 0 = 1, which beats keeping the old share worth −1. Buying from rest also respects the cooldown.' },
    },
    { caption: 'Day 4, price 2: sold = hold + 2 = **3**. The answer is the best state without a share: max(sold, rest) = 3. Buy at 1, sell at 2, cool down, buy at 0, sell at 2.', duration: 12000 },
    { caption: 'One trap: compute all three from **yesterday\'s** values. If you updated hold first and then used it for sold, you could buy and sell on the same day. In Python, one tuple assignment updates them together.', duration: 12000 },
    { caption: 'Interview answer: name the states (hold, sold, rest), write each state\'s best profit from yesterday\'s states through the allowed moves, update them together, and return the best non-holding state. O(n) time, O(1) space.', duration: 12000 },
  ],
  Scene,
});
