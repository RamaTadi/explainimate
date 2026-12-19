'use client';
import { Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   a dimension not yet checked faint · the dimension being checked accent
 *   a defect found danger · the measurable check success
 *   the trusted outside source (payment system) info
 */

const ROWS: (string | number | null)[][] = [
  [101, 'asha', 'IN', 40],
  [102, null, 'IN', 25],
  [103, 'ravi', 'India', 60],
  [104, 'mei', 'IN', 400],
  [101, 'asha', 'IN', 40],
];

const DIMS = [
  { name: 'completeness', q: 'is anything missing?', found: 'order 102 has no customer', check: '% nulls, row count' },
  { name: 'uniqueness', q: 'each thing once?', found: 'order 101 appears twice', check: 'duplicate order_ids' },
  { name: 'consistency', q: 'same fact, same way?', found: '"IN" vs "India"', check: 'allowed values' },
  { name: 'accuracy', q: 'matches reality?', found: '400 here, 40 in payments', check: 'compare to a trusted source' },
  { name: 'timeliness', q: 'fresh enough?', found: 'loaded 3 days ago', check: 'hours since last load' },
];

const TX = 40;
const TY = 180;
const RH = 52;
const CX = 790;
const cy = (i: number) => 205 + i * 82;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 6;
  /** which dimension is being stamped (steps 1-5) */
  const cur = s >= 1 && s <= 5 ? s - 1 : -1;

  const hl: Record<number, Tone> = {};
  if (s === 1) hl[1] = 'danger';
  if (s === 2) {
    hl[0] = 'danger';
    hl[4] = 'danger';
  }
  if (s === 3) hl[2] = 'danger';
  if (s === 4) hl[3] = 'danger';
  const cols: Record<number, Tone> = s === 3 ? { 2: 'accent' } : {};

  return (
    <>
      <SceneTitle sub="five questions that turn 'is it good?' into numbers">Data quality dimensions</SceneTitle>

      <Table x={TX} y={TY} label={s === 5 ? 'orders · last loaded 3 days ago' : 'orders'} columns={['order_id', 'customer', 'country', 'amount']} colW={[140, 140, 130, 120]} rowH={RH} rows={ROWS} highlightRows={hl} highlightCols={cols} show={main} />

      {/* step 4: the trusted source */}
      <Box x={TX + 265} y={560} w={500} h={64} label="payment system: order 104 = 40" labelSize="sm" tone="info" fill="soft" show={s === 4} delay={0.8} />
      <Box x={TX + 265} y={560} w={500} h={64} label="dashboard needs it by 06:00 daily" labelSize="sm" tone="danger" fill="soft" show={s === 5} delay={0.6} />

      {/* the checklist */}
      {DIMS.map((d, i) => {
        const done = s >= 1 && i < s && s <= 5;
        const active = i === cur;
        const tone: Tone = s === 6 ? 'success' : active ? 'accent' : done ? 'danger' : 'faint';
        const sub = s === 6 ? d.check : active || done ? d.found : d.q;
        return (
          <Box key={d.name} x={CX} y={cy(i)} w={330} h={66} label={`${done && !active ? '✗ ' : s === 6 ? '✓ ' : ''}${d.name}`} sub={sub} labelSize="sm" tone={tone} fill={tone === 'faint' ? 'surface' : 'soft'} glow={active} show={main} delay={s === 0 ? 0.5 + i * 0.3 : active ? 0.6 : 0} />
        );
      })}
      <Label x={CX} y={160} size="xs" tone="muted" show={main}>{s === 6 ? 'each one becomes a check' : 'the quality checklist'}</Label>

      <Label x={TX + 265} y={560} size="sm" tone="muted" wrap={520} show={s === 1} delay={1}>
        missing can also mean whole rows: a day that never arrived
      </Label>
      <Label x={TX + 265} y={560} size="sm" tone="muted" wrap={520} show={s === 2} delay={1}>
        sum(amount) counts order 101 twice
      </Label>
      <Label x={TX + 265} y={560} size="sm" tone="muted" wrap={520} show={s === 3} delay={1}>
        GROUP BY country splits one country in two
      </Label>
      <Label x={TX + 265} y={640} size="xs" tone="muted" wrap={520} show={s === 4} delay={1.6}>
        nothing in the table looks wrong: you need an outside truth
      </Label>
      <Label x={TX + 265} y={640} size="xs" tone="muted" wrap={520} show={s === 5} delay={1.2}>
        every row can be perfect and still be useless today
      </Label>
      <Label x={TX + 265} y={580} size="sm" tone="success" wrap={520} show={s === 6} delay={1}>
        a number + a threshold agreed with the data's users
      </Label>

      <Box x={500} y={430} w={880} h={230} tone="accent" fill="soft" show={s === 7}>
        <Label y={-72} size="sm">data quality = fit for its use</Label>
        <Label y={-34} size="sm" tone="muted">completeness · uniqueness · consistency</Label>
        <Label y={0} size="sm" tone="muted">accuracy · timeliness</Label>
        <Label y={42} size="sm">each: a concrete defect and a check</Label>
        <Label y={84} size="sm" tone="accent">measure it, don't eyeball it</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Five stamps on one table',
  steps: [
    { caption: '"Is this data good?" is too vague. **Data quality** means fit for its use, and it splits into five **dimensions**: separate questions you can each measure. Here is a small orders table and the checklist.', duration: 10500 },
    { caption: '**Completeness**: is anything missing? Order 102 has no customer. Missing can also mean whole rows, like a day of orders that never arrived.', duration: 10000 },
    { caption: '**Uniqueness**: does each real thing appear once? Order 101 is in the table twice, so any revenue total counts it twice.', duration: 9000 },
    { caption: '**Consistency**: is the same fact written the same way everywhere? Country is `IN` in most rows but `India` in one. It also means two systems agree, like the warehouse and billing totals.', duration: 11000 },
    {
      caption: '**Accuracy**: do the values match reality? The table says 400, the payment system says 40. Nothing in the table looks wrong, which is why accuracy needs a trusted source to compare against.',
      duration: 12000,
      checkpoint: {
        prompt: 'Order 104 shows amount 400, but the payment system recorded 40. Which dimension is broken?',
        options: ['Completeness', 'Accuracy', 'Uniqueness'],
        answer: 1,
        explanation: 'The value is present and appears once, but it does not match what really happened. That is accuracy.',
      },
    },
    { caption: '**Timeliness**: is it fresh enough when needed? The dashboard expects yesterday\'s orders by 06:00, but this table was last loaded three days ago.', duration: 10000 },
    { caption: 'Each dimension becomes a measurable **check** with a threshold agreed with the data\'s users: null share, duplicate keys, allowed values, comparison with a trusted source, hours since the last load.', duration: 11500 },
    { caption: 'The interview answer: data quality is fitness for use, measured on five dimensions: completeness, uniqueness, consistency, accuracy and timeliness. For each, name a concrete defect and the check that catches it.', duration: 10500 },
  ],
  Scene,
});
