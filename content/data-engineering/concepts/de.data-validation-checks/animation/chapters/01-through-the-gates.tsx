'use client';
import { Box, Counter, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   incoming batch ink · the check being applied accent
 *   rows that pass / published table success · quarantined rows warning
 *   a batch that fails as a whole (run stops) danger
 * Row counts in the batch-check step are illustrative.
 */

type Row = { key: string; id: number | null; amount: number; failsAt: number; reason: string };
const BATCH: Row[] = [
  { key: 'a', id: 101, amount: 40, failsAt: 0, reason: '' },
  { key: 'b', id: null, amount: 25, failsAt: 1, reason: 'id is null' },
  { key: 'c', id: 103, amount: -15, failsAt: 2, reason: 'out of range' },
  { key: 'd', id: 104, amount: 60, failsAt: 0, reason: '' },
  { key: 'e', id: 101, amount: 40, failsAt: 3, reason: 'duplicate id' },
  { key: 'f', id: 105, amount: 75, failsAt: 0, reason: '' },
];

const GATES = [
  { label: 'not null', sub: 'order_id has a value' },
  { label: 'in range', sub: '0 ≤ amount ≤ 10,000' },
  { label: 'unique', sub: 'order_id appears once' },
];

const BX = 40;
const BY = 200;
const RH = 50;
const GX = 430;
const gy = (i: number) => 265 + i * 105;
const QX = 575;
const QY = 480;
const CX = 640;
const CY = 200;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rowsPhase = s <= 4;

  const inBatch = BATCH.filter((r) => (s >= 4 ? false : r.failsAt === 0 || r.failsAt > s));
  const quarantined = BATCH.filter((r) => r.failsAt > 0 && r.failsAt <= s);
  const published = s >= 4 ? BATCH.filter((r) => r.failsAt === 0) : [];
  const failing = BATCH.find((r) => r.failsAt === s && s >= 1 && s <= 3);
  const failIdx = failing ? BATCH.filter((r) => r.failsAt === 0 || r.failsAt >= s).indexOf(failing) : -1;

  return (
    <>
      <SceneTitle sub="check every row and the batch, before publishing">Validation checks</SceneTitle>

      {/* incoming batch */}
      <Table x={BX} y={BY} label={`batch (${inBatch.length} rows)`} columns={['order_id', 'amount']} colW={[140, 110]} rowH={RH} rows={inBatch.map((r) => [r.id, r.amount])} rowKeys={inBatch.map((r) => r.key)} show={rowsPhase && s < 4} />

      {/* the three row checks */}
      {GATES.map((g, i) => (
        <Box key={g.label} x={GX} y={gy(i)} w={250} h={76} label={g.label} sub={g.sub} labelSize="sm" tone={s === i + 1 ? 'accent' : 'muted'} fill={s === i + 1 ? 'soft' : 'surface'} glow={s === i + 1} show={rowsPhase} delay={s === 0 ? 0.4 + i * 0.3 : 0} />
      ))}

      {/* a failing row travels through its gate into quarantine */}
      {failing && (
        <Travel key={`q${failing.key}`} path={[[BX + 250, BY + RH * (failIdx + 1) + RH / 2], [GX - 125, gy(s - 1)], [GX + 125, gy(s - 1)], [QX, QY + RH * s + RH / 2]]} label={String(failing.id ?? 'NULL')} size="xs" tone="warning" absorb delay={0.3} duration={1.6} />
      )}

      {/* quarantine */}
      <Table x={QX} y={QY} label="quarantine" columns={['order_id', 'amount', 'reason']} colW={[110, 90, 200]} rowH={RH} rows={quarantined.map((r) => [r.id, r.amount, r.reason])} rowKeys={quarantined.map((r) => r.key)} highlightRows={Object.fromEntries(quarantined.map((_, i) => [i, 'warning' as Tone]))} show={rowsPhase && s >= 1} />

      {/* published table */}
      <Table x={CX} y={CY} label="orders (published)" columns={['order_id', 'amount']} colW={[130, 110]} rowH={RH} rows={published.map((r) => [r.id, r.amount])} rowKeys={published.map((r) => r.key)} highlightRows={Object.fromEntries(published.map((_, i) => [i, 'success' as Tone]))} show={s === 4} stagger={0.3} />
      <Label x={BX} y={250} size="sm" tone="success" anchor="start" wrap={260} show={s === 4} delay={1.2}>
        6 in = 3 published + 3 quarantined
      </Label>
      <Label x={BX} y={360} size="xs" tone="muted" anchor="start" wrap={260} show={s === 4} delay={1.8}>
        nothing silently lost: quarantined rows can be fixed and replayed
      </Label>

      {/* step 5: a batch check */}
      <Table x={BX} y={BY} label="next day's batch" columns={['order_id', 'amount']} colW={[140, 110]} rowH={RH} rows={[[201, 30], [202, 55], [203, 12], [204, 80]]} show={s === 5} />
      <Label x={BX} y={470} size="xs" tone="success" anchor="start" show={s === 5} delay={0.4}>every row passes every row check</Label>
      <Box x={680} y={260} w={420} h={76} label="row count ≥ 500" sub="a normal day has ~1,000" labelSize="sm" tone="accent" fill="soft" show={s === 5} delay={0.6} />
      <Counter x={680} y={380} value={s === 5 ? 4 : 0} size="xl" tone="danger" label="rows in this batch" show={s === 5} delay={1.2} />
      <Box x={680} y={540} w={420} h={80} label="FAIL the run" sub="don't publish · alert · yesterday stays" labelSize="md" tone="danger" fill="soft" glow={s === 5} glowTone="danger" show={s === 5} delay={2.2} />

      {/* step 6: the decision */}
      <Box x={270} y={360} w={420} h={200} tone="warning" fill="soft" show={s === 6}>
        <Label y={-60} size="md" weight={650}>a few bad rows</Label>
        <Label y={-10} size="sm" tone="muted">quarantine them with a reason</Label>
        <Label y={26} size="sm" tone="muted">publish the rest</Label>
        <Label y={62} size="sm" tone="muted">alert someone to fix</Label>
      </Box>
      <Box x={730} y={360} w={420} h={200} tone="danger" fill="soft" show={s === 6} delay={0.8}>
        <Label y={-60} size="md" weight={650}>the batch looks wrong</Label>
        <Label y={-10} size="sm" tone="muted">tiny count, many failures,</Label>
        <Label y={26} size="sm" tone="muted">a missing column</Label>
        <Label y={62} size="sm" tone="muted">fail before publishing</Label>
      </Box>
      <Label x={500} y={540} size="sm" tone="accent" wrap={880} show={s === 6} delay={1.6}>
        either way, checks run before the table people read is replaced
      </Label>

      <Box x={500} y={430} w={880} h={230} tone="accent" fill="soft" show={s === 7}>
        <Label y={-72} size="sm">row checks: not null, in range, unique</Label>
        <Label y={-36} size="sm" tone="muted">failing rows → quarantine with a reason</Label>
        <Label y={6} size="sm">batch checks: row count, bad-row share, freshness</Label>
        <Label y={42} size="sm" tone="muted">failing batch → stop before publishing</Label>
        <Label y={84} size="sm" tone="accent">bad data never replaces good data</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Through the gates',
  steps: [
    { caption: 'A batch of six orders arrives. Before it reaches the table people read, it passes three **row checks**: rules that every single row must satisfy.', duration: 9000 },
    { caption: '**Not null**: a required column must have a value. The row with no order_id fails and moves to **quarantine**, a holding table for rejected rows, together with the reason.', duration: 11000 },
    { caption: '**Range**: amount must be between 0 and 10,000. The order with amount −15 fails and joins the quarantine with its own reason.', duration: 9500 },
    { caption: '**Unique**: an order_id may appear only once. The second copy of order 101 fails. The first copy stays, so the order is counted exactly once.', duration: 10000 },
    { caption: 'The three passing rows are **published**. The bad ones are not deleted: someone can fix and replay them, and the counts add up, 6 in = 3 published + 3 quarantined. (A real batch would be far larger, with a tiny bad share.)', duration: 12500 },
    {
      caption: 'Some problems are invisible row by row. A **batch check** looks at the load as a whole: 4 rows when a normal day has about 1,000 means an upstream problem. The run **fails** before publishing, so yesterday\'s good table stays in place. (Counts are illustrative.)',
      duration: 13500,
      checkpoint: {
        prompt: 'Next day the batch has only 4 rows, and every row passes every row check. A normal day has about 1,000. What should the pipeline do?',
        options: ['Publish them: all rows passed', 'Fail the run before publishing and alert', 'Quarantine the 4 rows'],
        answer: 1,
        explanation: 'The rows are fine but the batch is not: something upstream broke. Publishing would replace a full day with an almost empty one.',
      },
    },
    { caption: 'So the rule follows the scope. **A few bad rows**: quarantine them, publish the rest, alert. **The batch looks wrong**, like a tiny count, many failures or a missing column: fail the run. Both run before publishing.', duration: 12000 },
    { caption: 'The interview answer: row checks (not null, ranges, unique keys) and batch checks (row count, bad-row share, freshness), all before publishing. Bad rows go to quarantine with a reason; a bad batch fails the run.', duration: 11000 },
  ],
  Scene,
});
