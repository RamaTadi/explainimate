'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = the payment being checked and its 10 minutes back, warning = repeated payment, muted = fine, danger = counted twice, success = result.
const QUERY = `SELECT p.id, p.shop, p.card, p.amount
FROM payments p
WHERE EXISTS (
  SELECT 1 FROM payments e
  WHERE e.shop = p.shop AND e.card = p.card
    AND e.amount = p.amount AND e.id < p.id
    AND p.paid_at - e.paid_at
        <= INTERVAL '10 minutes')
ORDER BY p.id;`;

const PAYMENTS = [
  { id: 1, shop: 'Cafe', card: 'c1', amount: 12, min: 0, lane: 0 },
  { id: 2, shop: 'Cafe', card: 'c1', amount: 12, min: 4, lane: 0 },
  { id: 3, shop: 'Cafe', card: 'c2', amount: 12, min: 5, lane: 1 },
  { id: 4, shop: 'Cafe', card: 'c1', amount: 12, min: 9, lane: 0 },
  { id: 5, shop: 'Books', card: 'c2', amount: 30, min: 20, lane: 2 },
  { id: 6, shop: 'Books', card: 'c2', amount: 30, min: 45, lane: 2 },
] as const;
const LANES = ['Cafe, card c1, amount 12', 'Cafe, card c2, amount 12', 'Books, card c2, amount 30'];
const LANE_Y = [444, 550, 656];
const time = (m: number) => `10:${String(m).padStart(2, '0')}`;
const px = (m: number) => 70 + m * 19;
const at = (id: number): Point => {
  const p = PAYMENTS[id - 1]!;
  return [px(p.min), LANE_Y[p.lane]!];
};
/** The payment under test in each step. */
const TESTED: Record<number, number> = { 2: 2, 3: 4, 4: 3, 5: 6 };
const LOOK: Record<number, Point[]> = { 2: [at(2), at(1)], 3: [at(4), at(2)], 5: [at(6), [px(35), LANE_Y[2]!]] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = c.during(1, 6);
  const trap = s === 6;
  const tested = TESTED[s];
  const t = tested ? PAYMENTS[tested - 1]! : undefined;
  const from = t ? Math.max(40, px(t.min - 10)) : 0;
  const repeatFrom: Record<number, number> = { 2: 2, 4: 3 };
  const tone = (id: number): Tone => {
    const r = repeatFrom[id];
    if (r !== undefined && s >= r) return trap && id === 4 ? 'danger' : 'warning';
    return 'info';
  };
  const note = c.pick<string>({
    0: 'Goal: same shop, card and amount, at most 10 minutes later',
    1: 'Only payments on the same line can be repeats of each other',
    2: 'Payment 1 is 4 minutes earlier: payment 2 is a repeat',
    3: 'Payment 2 is 5 minutes earlier: payment 4 is a repeat',
    4: 'Another card: nothing to compare with',
    5: '25 minutes apart: payment 5 is outside the 10 minutes',
    6: 'JOIN returns 3 rows: 2 with 1, 4 with 1, 4 with 2',
    7: 'Two repeated payments, each listed once',
  });

  return (
    <>
      <SceneTitle>Charged twice?</SceneTitle>
      <CodeBlock x={40} y={86} w={760} lineH={28} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [5, 6], 2: [6, 7, 8], 4: [5], 5: [7, 8], 6: [3], 7: [1, 9] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label="payments" columns={['id', 'shop', 'card', 'amount', 'paid_at']} rows={PAYMENTS.map((p) => [p.id, p.shop, p.card, p.amount, time(p.min)])} x={40} y={410} rowH={38} colW={[60, 120, 90, 110, 120]} show={s === 0} />
      <Table label="result" columns={['id', 'shop', 'card', 'amount']} rows={[[2, 'Cafe', 'c1', 12], [4, 'Cafe', 'c1', 12]]} x={40} y={430} rowH={46} colW={[60, 120, 90, 110]} show={s === 7} highlightRows={{ 0: 'success', 1: 'success' }} />

      {LANES.map((l, i) => (
        <g key={l}>
          <Label x={40} y={LANE_Y[i]! - 42} anchor="start" size="xs" tone="muted" weight={600} show={lanes}>
            {l}
          </Label>
          <Arrow from={[40, LANE_Y[i]!]} to={[960, LANE_Y[i]!]} tone="faint" head="none" width="hair" show={lanes} />
        </g>
      ))}
      {t && <Box key={`w${s}`} x={(from + px(t.min)) / 2} y={LANE_Y[t.lane]!} w={px(t.min) - from} h={50} radius={6} tone="accent" fill="soft" delay={0.2} />}
      {t && (
        <Label key={`wl${s}`} x={960} y={LANE_Y[t.lane]! - 42} anchor="end" size="xs" weight={600} tone="accent" delay={0.3}>
          {`shaded: 10 minutes back from payment ${t.id}`}
        </Label>
      )}
      {PAYMENTS.map((p) => {
        const [x, y] = at(p.id);
        const hot = tone(p.id);
        const arrives = repeatFrom[p.id] === s;
        return (
          <g key={p.id}>
            <Box x={x} y={y} w={40} h={40} radius={20} label={String(p.id)} labelSize="sm" mono tone="info" fill="surface" show={lanes} delay={s === 1 ? p.id * 0.15 : 0} />
            <Box key={hot} x={x} y={y} w={40} h={40} radius={20} label={String(p.id)} labelSize="sm" mono tone={hot} fill="solid" show={lanes && hot !== 'info'} delay={arrives ? 1.5 : 0} />
            <Label x={x} y={y + 38} size="xs" mono tone={tested === p.id ? 'accent' : 'muted'} show={lanes} delay={s === 1 ? p.id * 0.15 : 0}>
              {time(p.min)}
            </Label>
          </g>
        );
      })}
      {trap && <Travel key="t1" path={[at(2), at(1)]} label="+1" tone="danger" delay={0.3} duration={0.7} w={48} absorb />}
      {trap && <Travel key="t2" path={[at(4), at(1)]} label="+1" tone="danger" delay={1.2} duration={0.9} w={48} absorb />}
      {trap && <Travel key="t3" path={[at(4), at(2)]} label="+1" tone="danger" delay={2.3} duration={0.7} w={48} absorb />}
      {LOOK[s] && <Travel key={`l${s}`} path={LOOK[s]!} label="?" tone="accent" delay={0.6} duration={0.9} w={40} absorb />}

      <Label key={s} x={40} y={724} anchor="start" size="sm" weight={650} tone={trap ? 'danger' : s === 7 ? 'success' : 'accent'} wrap={940} delay={trap ? 3 : tested ? 1.5 : 0.4}>
        {note}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find repeated card payments within 10 minutes',
  steps: [
    { caption: 'Six card payments. A payment **repeats** an earlier one if shop, card and amount are the same and it comes at most 10 minutes later.' },
    { caption: 'Put the payments on a time line, one line for each shop, card and amount. The conditions in the inner query allow matches only on the same line.', duration: 8500 },
    { caption: 'Payment 2 looks back 10 minutes. It finds payment 1, only 4 minutes earlier, so `EXISTS` is true: payment 2 is a repeat.' },
    { caption: 'Payment 4 looks back too and finds an earlier payment. It is also a repeat. One match is enough.' },
    { caption: 'Payment 3 has the same shop and amount but another **card**. It is alone on its line, so it is not a repeat.' },
    {
      caption: 'Payment 6 looks like payment 5, but it comes 25 minutes later. Within its 10 minutes there is nothing, so it is not a repeat.',
      duration: 8500,
      checkpoint: {
        prompt: 'Payments 5 and 6 have the same shop, card and amount, at 10:20 and 10:45. Is payment 6 a repeat?',
        options: ['Yes', 'No'],
        answer: 1,
        explanation: 'They are 25 minutes apart, and our limit is 10 minutes.',
      },
    },
    { caption: 'The common mistake is a `JOIN` and then counting its rows. Payment 4 matches both 1 and 2, so it is counted **twice**.', duration: 9000 },
    { caption: 'The result: payments 2 and 4. Say it as: *for each payment, does an earlier identical one exist at most ten minutes before*.' },
  ],
  Scene,
});
