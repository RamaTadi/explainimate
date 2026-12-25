'use client';
import { CodeBlock, Highlight, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   staging batch warning · dimension ink · changed key info · new key success
 *   unchanged key muted · closed version muted · statement being run accent
 */

const DX = 120;
const DY = 460;
const RH = 46;
const DW = 760;
const rowMid = (i: number) => DY + RH * (i + 1) + RH / 2;

const OLD1 = [1, 101, 'Pune', '2025-01-10', '9999-12-31', 'true'];
const CLOSED1 = [1, 101, 'Pune', '2025-01-10', '2026-03-01', 'false'];
const ROW2 = [2, 102, 'London', '2025-02-01', '9999-12-31', 'true'];
const NEW3 = [3, 101, 'Mumbai', '2026-03-01', '9999-12-31', 'true'];
const NEW4 = [4, 103, 'Goa', '2026-03-01', '9999-12-31', 'true'];

const MERGE = `MERGE INTO dim_customer d
USING stg_customer s
  ON d.customer_id = s.customer_id AND d.is_current
WHEN MATCHED AND d.city IS DISTINCT FROM s.city THEN
  UPDATE SET valid_to = s.load_date, is_current = FALSE;`;

const INSERT = `INSERT INTO dim_customer
  (customer_id, city, valid_from, valid_to, is_current)
SELECT s.customer_id, s.city, s.load_date, DATE '9999-12-31', TRUE
FROM stg_customer s
WHERE NOT EXISTS (SELECT 1 FROM dim_customer d
  WHERE d.customer_id = s.customer_id AND d.is_current);`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dim = s <= 1 ? [OLD1, ROW2] : s === 2 ? [CLOSED1, ROW2] : [CLOSED1, ROW2, NEW3, NEW4];
  const verdict = s === 4 ? ['same', 'same', 'same'] : ['changed', 'same', 'new'];
  const stgTones: Record<number, 'info' | 'success' | 'muted'> = s === 1 ? { 0: 'info', 2: 'success' } : {};
  const dimTones: Record<number, 'info' | 'success' | 'muted' | 'accent'> =
    s === 1 ? { 0: 'info' } : s === 2 ? { 0: 'muted' } : s === 3 ? { 0: 'muted', 2: 'success', 3: 'success' } : {};
  const showStg = s <= 1 || s >= 4;

  return (
    <>
      <SceneTitle sub="close what changed, then open a version for every key with no current row">Incremental SCD Type 2 load</SceneTitle>

      {/* staging batch */}
      <Table x={60} y={200} columns={['id', 'city', s >= 1 ? 'vs current' : '']} colW={[80, 130, 170]} rowH={RH} rows={[[101, 'Mumbai', s >= 1 ? verdict[0]! : ''], [102, 'London', s >= 1 ? verdict[1]! : ''], [103, 'Goa', s >= 1 ? verdict[2]! : '']]} rowKeys={[101, 102, 103]} highlightRows={stgTones} dimRows={s === 1 ? [1] : []} label="stg_customer · load_date 2026-03-01" show={showStg && s <= 4} />
      <Label x={720} y={250} size="sm" tone="muted" wrap={430} show={s === 0} delay={0.5}>
        Today&apos;s changes from CDC, one row per customer (latest change only)
      </Label>
      <Label x={720} y={250} size="sm" tone="muted" wrap={430} show={s === 1} delay={0.5}>
        Compare each staged row with the current row of the same id
      </Label>
      <Label x={720} y={250} size="sm" tone="accent" wrap={430} show={s === 4} delay={1.5}>
        Rerun: 0 rows closed, 0 rows inserted
      </Label>
      <Label x={720} y={330} size="sm" tone="muted" wrap={430} show={s === 4} delay={2}>
        The load is idempotent: a retry does no harm.
      </Label>

      {/* the two statements */}
      <CodeBlock x={40} y={150} w={920} size="xs" lineH={32} lang="sql" code={MERGE} title="statement 1: close changed versions" highlight={[4, 5]} show={s === 2} />
      <CodeBlock x={40} y={150} w={920} size="xs" lineH={32} lang="sql" code={INSERT} title="statement 2: open new versions" highlight={[5, 6]} show={s === 3} />

      {/* the dimension */}
      <Table x={DX} y={DY} columns={['key', 'id', 'city', 'valid_from', 'valid_to', 'cur']} colW={[80, 80, 130, 170, 170, 90]} rowH={RH} rows={dim} rowKeys={dim.map((r) => r[0] as number)} highlightRows={dimTones} label="dim_customer" show={s <= 5} delay={s === 3 ? 1.2 : 0} />
      {s === 2 && <Travel path={[[500, 410], [500, 430], [DX + 595, 430], [DX + 595, rowMid(0) - 20]]} label="close" tone="accent" duration={1} delay={0.3} absorb />}
      <Highlight x={DX + 595} y={rowMid(0)} w={270} h={RH} tone="muted" show={s === 2} delay={1.3} />
      {s === 3 &&
        [2, 3].map((i, j) => <Travel key={i} path={[[500, 430], [DX - 40, 430], [DX - 40, rowMid(i)], [DX, rowMid(i)]]} label="new" tone="success" duration={1} delay={0.2 + j * 0.3} absorb />)}

      {/* practicalities */}
      <Label x={500} y={200} size="sm" tone="ink" wrap={880} show={s === 5} delay={0.2}>
        Run both statements in one transaction: readers never see zero or two current rows.
      </Label>
      <Label x={500} y={280} size="sm" tone="ink" wrap={880} show={s === 5} delay={0.6}>
        Order matters: close first, so changed keys have no current row when the insert runs.
      </Label>
      <Label x={500} y={360} size="sm" tone="ink" wrap={880} show={s === 5} delay={1}>
        A deleted customer: close the current row, insert nothing.
      </Label>

      <Label x={500} y={300} size="md" tone="ink" wrap={880} show={s === 6} delay={0.3}>
        1. MERGE: close current rows whose tracked columns differ.
      </Label>
      <Label x={500} y={380} size="md" tone="ink" wrap={880} show={s === 6} delay={0.6}>
        2. INSERT: a new current row for every staged key with no current row.
      </Label>
      <Label x={500} y={460} size="md" tone="accent" wrap={880} show={s === 6} delay={0.9}>
        One transaction · a rerun changes nothing
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Close, then insert',
  steps: [
    { caption: 'The dimension has a current row for customers 101 and 102. Today\'s **staging table** holds the day\'s changes, one row per customer (only the latest change), stamped with a `load_date`.', duration: 10000 },
    { caption: 'Compare each staged row with the **current** row of the same id. 101 moved to Mumbai: **changed**. 102 is still in London: unchanged. 103 has no row at all: **new**.', duration: 10000 },
    { caption: 'Statement 1, a `MERGE`: match staged rows to current rows; when the city **is distinct from** the staged one (a not-equal that treats two NULLs as equal), close the row: `valid_to` = load date, `is_current` = false.', duration: 11500 },
    {
      caption: 'Statement 2, an `INSERT`: add a new current version for every staged id that has **no current row**. After statement 1 that is exactly 101 (just closed) and 103 (never had one). 102 is skipped.',
      duration: 11500,
      checkpoint: {
        prompt: 'Statement 2 inserts a new version for every staged id with no current row. Which ids get one?',
        options: ['Only 103', '101 and 103', '101, 102 and 103'],
        answer: 1,
        explanation: 'Statement 1 closed 101\'s current row and 103 never had one; 102 still has its current London row.',
      },
    },
    { caption: 'The job fails after commit and the scheduler reruns the same batch. Nothing differs from the current rows now, and every id has a current row, so 0 rows close and 0 rows insert. The load is **idempotent**.', duration: 11000 },
    { caption: 'Run both statements in **one transaction**, close before insert, and keep one staged row per id. A deleted customer only gets statement 1: close the row, insert nothing.', duration: 10000 },
    { caption: 'Interview answer: land the day\'s changes in staging, one row per key. A MERGE closes current rows whose tracked columns changed; an INSERT opens a new current row for every staged key without one. Both run in one transaction, and a rerun changes nothing.', duration: 12000 },
  ],
  Scene,
});
