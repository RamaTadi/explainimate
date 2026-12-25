'use client';
import { CodeBlock, Highlight, Label, SceneTitle, Table, Timeline, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   dimension table ink · keys accent (surrogate) / info (natural) · validity window warning
 *   change in flight warning · closed version muted · current version success · as-of cursor accent
 */

const TX = 100;
const TY = 170;
const RH = 50;
const W = 720;
const rowMid = (i: number) => TY + RH * (i + 1) + RH / 2;

const V1_OPEN = [1, 101, 'Pune', '2025-01-10', '9999-12-31', 'true'];
const V1_CLOSED = [1, 101, 'Pune', '2025-01-10', '2026-03-01', 'false'];
const V2 = [7, 101, 'Mumbai', '2026-03-01', '9999-12-31', 'true'];

const SQL = `UPDATE dim_customer
SET valid_to = '2026-03-01', is_current = FALSE
WHERE customer_id = 101 AND is_current;

INSERT INTO dim_customer
  (customer_id, city, valid_from, valid_to, is_current)
VALUES (101, 'Mumbai', '2026-03-01', '9999-12-31', TRUE);`;

/* months since 2025-01-01: Jan 10 2025 ≈ 0.3, Mar 1 2026 = 14, Feb 15 2026 ≈ 13.5 */
const TICK: Record<number, string> = { 0: '2025-01', 6: '2025-07', 12: '2026-01', 18: '2026-07' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = s <= 2 ? [V1_OPEN] : s === 3 ? [V1_CLOSED] : [V1_CLOSED, V2];
  const cols: Record<number, 'accent' | 'info' | 'warning'> = s === 1 ? { 0: 'accent', 1: 'info' } : s === 2 ? { 3: 'warning', 4: 'warning', 5: 'warning' } : {};
  const hlRows: Record<number, 'muted' | 'success' | 'accent'> = s === 5 ? { 0: 'accent' } : s === 6 ? { 1: 'success' } : s >= 4 ? { 0: 'muted', 1: 'success' } : {};

  return (
    <>
      <SceneTitle sub="one row per version, each with a window of time when it was true">SCD Type 2, built</SceneTitle>

      <Table x={TX} y={TY} columns={['key', 'id', 'city', 'valid_from', 'valid_to', 'cur']} colW={[80, 80, 130, 170, 170, 90]} rowH={RH} rows={rows} rowKeys={rows.map((r) => r[0] as number)} highlightCols={cols} highlightRows={hlRows} label="dim_customer" delay={s === 4 ? 0.6 : 0} />

      {/* column roles */}
      <Label x={TX + 40} y={340} size="sm" tone="accent" anchor="start" show={s === 1} delay={0.3}>
        key: surrogate, one per version
      </Label>
      <Label x={TX + 40} y={380} size="sm" tone="info" anchor="start" show={s === 1} delay={0.6}>
        id: natural key from the source, repeats per version
      </Label>
      <Label x={500} y={360} size="sm" tone="warning" wrap={820} show={s === 2} delay={0.3}>
        true from valid_from up to (not including) valid_to · 9999-12-31 means still open · cur marks the latest
      </Label>

      {/* the change */}
      {s === 3 && <Travel path={[[960, 140], [960, rowMid(0)], [TX + W + 10, rowMid(0)]]} label="Mumbai, 2026-03-01" tone="warning" duration={1.1} delay={0.2} absorb />}
      <Highlight x={TX + 595} y={rowMid(0)} w={270} h={RH} tone="muted" show={s === 3} delay={1.3} label="closed" labelPos="bottom" />
      <Highlight x={TX + W / 2} y={rowMid(1)} w={W + 12} h={RH} tone="success" show={s === 4} delay={1.2} />
      <CodeBlock x={40} y={400} w={920} size="xs" lineH={34} lang="sql" code={SQL} highlight={c.pick({ 3: [1, 2, 3], 4: [5, 6, 7] })} focus show={s === 3 || s === 4} title="two writes per change" />

      {/* as-of */}
      <Timeline
        x={60}
        y={430}
        w={880}
        laneH={70}
        labelW={150}
        domain={[0, 22]}
        lanes={[{ id: 'asha', label: 'id 101', segments: s <= 2 ? [{ start: 0.3, end: 22, tone: 'success', label: 'key 1 · Pune (open)' }] : [{ start: 0.3, end: 14, tone: 'muted', label: 'key 1 · Pune' }, { start: 14, end: 22, tone: 'success', label: 'key 7 · Mumbai' }] }]}
        ticks={[0, 6, 12, 18]}
        tickFormat={(v) => TICK[v] ?? ''}
        cursor={s === 5 ? 13.5 : undefined}
        show={s <= 2 || s === 5}
      />
      <Label x={500} y={600} size="sm" mono tone="accent" show={s === 5} delay={0.6}>
        {"valid_from <= '2026-02-15' AND '2026-02-15' < valid_to"}
      </Label>
      <Label x={500} y={650} size="sm" tone="muted" wrap={860} show={s === 5} delay={1}>
        Windows meet without gaps or overlaps, so every date matches exactly one row.
      </Label>

      {/* facts */}
      <Table x={250} y={430} columns={['sale', 'sale_date', 'customer_key']} colW={[110, 190, 200]} rowH={RH} rows={[['s1', '2026-02-10', 1], ['s2', '2026-03-05', 7]]} highlightRows={{ 1: 'success' }} label="fact_sales" show={s === 6} delay={0.3} />
      <Label x={500} y={630} size="sm" tone="success" wrap={860} show={s === 6} delay={0.8}>
        A new sale looks up WHERE is_current and stores key 7; the February sale keeps key 1.
      </Label>

      <Label x={500} y={440} size="md" tone="ink" wrap={860} show={s === 7} delay={0.3}>
        Change = close the current row + insert a new open row.
      </Label>
      <Label x={500} y={510} size="md" tone="ink" wrap={860} show={s === 7} delay={0.6}>
        As of a date = the row whose window contains it.
      </Label>
      <Label x={500} y={580} size="md" tone="ink" wrap={860} show={s === 7} delay={0.9}>
        New facts = the is_current row's key.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Close the old row, open a new one',
  steps: [
    { caption: 'A **Type 2 slowly changing dimension** keeps one row per **version** of a customer. Asha (source id 101) has one version so far: she lives in Pune.', duration: 8500 },
    { caption: '`key` is the **surrogate key**: the warehouse generates a new one for every version, so a fact can point at one exact version. `id` is the **natural key** from the source; it repeats once per version.', duration: 11000 },
    { caption: '`valid_from` and `valid_to` give the window when this version was true; here `valid_to` is **exclusive**, so the version ends just before it. `9999-12-31` means "still open", and `cur` (is_current) marks the latest row.', duration: 11500 },
    { caption: 'On 2026-03-01 Asha moves to Mumbai. Write one: **close** the current row. Its `valid_to` becomes the change date and `cur` becomes false. The Pune row itself is never overwritten.', duration: 10500 },
    { caption: 'Write two: **insert** a new open row with a new surrogate key, 7, the new city, `valid_from` = the change date, and `cur` = true. Now id 101 has two versions.', duration: 10000 },
    {
      caption: 'As of 2026-02-15, Asha lived in **Pune**. The as-of query picks the row whose window contains the date: `valid_from <= d AND d < valid_to`. Only key 1 matches.',
      duration: 11000,
      checkpoint: {
        prompt: 'Which row does the as-of query return for 2026-02-15?',
        options: ['Key 1, Pune', 'Key 7, Mumbai', 'Both rows'],
        answer: 0,
        explanation: 'Key 1 covers 2025-01-10 up to (not including) 2026-03-01, which contains 2026-02-15; key 7 only starts on 2026-03-01.',
      },
    },
    { caption: 'Loading facts: a new sale looks up the row with `is_current = TRUE` and stores its key, 7. The February sale keeps key 1, so reports still count it under Pune.', duration: 10000 },
    { caption: 'Interview answer: SCD Type 2 adds a surrogate key, `valid_from`, `valid_to` and `is_current`. A change closes the current row and inserts a new open one. As-of queries pick the row whose window contains the date; new facts use the current key.', duration: 11500 },
  ],
  Scene,
});
