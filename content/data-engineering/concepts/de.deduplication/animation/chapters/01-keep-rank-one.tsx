'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   key groups info / warning / accent (one tone per order) · survivor (rn = 1) success
 *   dropped rows danger · tie note muted
 */

type Row = { k: string; id: string; status: string; at: string; rn: number };
const RAW: Row[] = [
  { k: 'r1', id: '101', status: 'placed', at: '09:00', rn: 3 },
  { k: 'r2', id: '102', status: 'placed', at: '09:01', rn: 2 },
  { k: 'r3', id: '101', status: 'paid', at: '09:05', rn: 1 },
  { k: 'r4', id: '103', status: 'placed', at: '09:07', rn: 1 },
  { k: 'r5', id: '102', status: 'shipped', at: '09:10', rn: 1 },
  { k: 'r6', id: '101', status: 'paid', at: '09:05', rn: 2 },
];
/** Grouped by order_id, newest first inside each group (the window's view). */
const GROUPED = ['r3', 'r6', 'r1', 'r5', 'r2', 'r4'].map((k) => RAW.find((r) => r.k === k)!);
const GROUP_TONE: Record<string, Tone> = { '101': 'info', '102': 'warning', '103': 'accent' };

const CODE = `SELECT * FROM (
  SELECT *,
    ROW_NUMBER() OVER (PARTITION BY order_id
                       ORDER BY updated_at DESC) AS rn
  FROM raw_orders
) t
WHERE rn = 1;`;
const CODE_LINES: Record<number, number[]> = { 0: [5], 1: [3, 4], 2: [2, 3, 4], 3: [7], 4: [] };

const TX = 60;
const TY = 170;
const RH = 42;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = s === 0 ? RAW : s <= 2 ? GROUPED : GROUPED.filter((r) => r.rn === 1);
  const withRn = s >= 2;

  const hl: Record<number, Tone> = {};
  rows.forEach((r, i) => {
    if (s === 0 && r.id === '101') hl[i] = 'info';
    if (s === 1 || s === 2) hl[i] = GROUP_TONE[r.id]!;
    if (s === 3) hl[i] = 'success';
  });

  return (
    <>
      <SceneTitle sub="one row per key: the latest">Deduplication</SceneTitle>

      <Table
        x={TX}
        y={TY}
        label={s >= 3 ? 'deduplicated' : 'raw_orders'}
        columns={withRn ? ['order_id', 'status', 'updated_at', 'rn'] : ['order_id', 'status', 'updated_at']}
        colW={withRn ? [160, 150, 180, 80] : [160, 150, 180]}
        rowH={RH}
        rows={rows.map((r) => (withRn ? [r.id, r.status, r.at, String(r.rn)] : [r.id, r.status, r.at]))}
        rowKeys={rows.map((r) => r.k)}
        highlightRows={hl}
        show={s <= 3}
        delay={s === 3 ? 0.9 : 0}
        stagger={s === 2 ? 0.15 : 0.05}
      />

      {/* side notes */}
      <Label x={800} y={260} size="sm" tone="info" wrap={300} show={s === 0} delay={0.6}>
        order 101 appears three times
      </Label>
      <Label x={800} y={360} size="sm" tone="muted" wrap={300} show={s === 0} delay={1.2}>
        retries, resent files, status changes
      </Label>
      {(s === 1 || s === 2) &&
        [
          { id: '101', y: TY + RH * 2.5 },
          { id: '102', y: TY + RH * 4.5 + RH / 2 },
          { id: '103', y: TY + RH * 6.5 },
        ].map((g) => (
          <Label key={g.id} x={s === 2 ? 820 : 780} y={g.y} size="sm" tone={GROUP_TONE[g.id]!} show delay={0.8}>
            {`order ${g.id}`}
          </Label>
        ))}
      <Label x={820} y={TY + 30} size="sm" tone="muted" wrap={260} show={s === 2} delay={1.4}>
        the paid rows tie
      </Label>
      <Box x={790} y={300} w={300} h={110} label="3 rows dropped" sub="every rn > 1" labelSize="sm" tone="danger" fill="soft" show={s === 3} delay={0.3} />

      <CodeBlock x={40} y={480} w={920} lineH={34} lang="sql" code={CODE} highlight={c.pick(CODE_LINES)} focus show={s <= 3} />

      {/* exact copies vs versions, and Spark */}
      <Box x={270} y={260} w={420} h={130} label="exact copies" sub="SELECT DISTINCT * is enough" labelSize="md" tone="info" fill="soft" show={s === 4} delay={0.2} />
      <Box x={730} y={260} w={420} h={130} label="versions of one key" sub="need a rule: ROW_NUMBER, keep 1" labelSize="md" tone="success" fill="soft" show={s === 4} delay={0.6} />
      <Box x={500} y={470} w={880} h={110} label="ties that differ? add a tie-breaker column" sub="so every run picks the same winner" labelSize="sm" tone="warning" fill="soft" show={s === 4} delay={1.2} />
      <Label x={500} y={600} size="sm" tone="muted" wrap={880} show={s === 4} delay={1.8}>
        Spark dropDuplicates on the key keeps any one row, not the latest
      </Label>

      {/* summary */}
      <Table
        x={90}
        y={210}
        columns={['part', 'does']}
        colW={[420, 400]}
        rowH={70}
        rows={[
          ['PARTITION BY order_id', 'one group per key'],
          ['ORDER BY updated_at DESC', 'newest first'],
          ['ROW_NUMBER()', 'number 1, 2, 3 per group'],
          ['WHERE rn = 1', 'keep the newest only'],
        ]}
        highlightRows={{ 3: 'success' }}
        show={s === 5}
      />
    </>
  );
}

export default defineChapter({
  title: 'Keep rank 1 per key',
  steps: [
    { caption: 'Raw orders arrive with repeats: order 101 shows up three times, once when placed, once when paid, and once more because a file was resent. We want **one row per key, the latest**.', duration: 10500 },
    { caption: '`PARTITION BY order_id` gathers the rows into one group per order, and `ORDER BY updated_at DESC` sorts each group newest first.', duration: 9000 },
    { caption: '`ROW_NUMBER()` numbers the rows inside each group: 1, 2, 3. The two identical "101 paid" rows tie; one gets 1 and the other 2.', duration: 9500 },
    {
      caption: '`WHERE rn = 1` keeps the first row of every group. Order 101 keeps "paid", 102 keeps "shipped", 103 keeps "placed". Everything numbered 2 or more is dropped.',
      duration: 11000,
      checkpoint: {
        prompt: 'After WHERE rn = 1, which row survives for order 101?',
        options: ['placed at 09:00', 'one paid row at 09:05', 'both paid rows at 09:05'],
        answer: 1,
        explanation: 'Rows are sorted newest first, so a 09:05 paid row is number 1. Its identical twin is number 2 and is dropped.',
      },
    },
    { caption: '`DISTINCT` removes only exact copies; versions of one key differ, so they need this rule. If tied rows can differ, add a tie-breaker column so every run picks the same winner. In Spark, `dropDuplicates` keeps any one row, not the latest.', duration: 13000 },
    { caption: 'The interview answer: number rows with ROW_NUMBER() OVER (PARTITION BY key ORDER BY updated_at DESC) and keep rn = 1. DISTINCT only removes exact copies; add a tie-breaker to stay deterministic.', duration: 10000 },
  ],
  Scene,
});
