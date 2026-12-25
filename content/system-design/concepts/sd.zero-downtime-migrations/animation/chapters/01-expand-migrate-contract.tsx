'use client';
import { Box, Label, Meter, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the table ink · old column name muted · new column full_name accent
 *   running code versions info · the backfill job warning · errors danger · current phase success
 * Names, row counts and the batch size are illustrative.
 */

type Row = (string | null)[];
const NAMES = ['Ana Li', 'Bo Chen', 'Cy Diaz'];
const base = (fill: boolean): Row[] => NAMES.map((n, i) => [String(i + 1), n, fill ? n : null]);
const TABLES: Record<number, { cols: string[]; rows: Row[] }> = {
  0: { cols: ['id', 'full_name'], rows: NAMES.map((n, i) => [String(i + 1), n]) },
  1: { cols: ['id', 'name', 'full_name'], rows: base(false) },
  2: { cols: ['id', 'name', 'full_name'], rows: [...base(false), ['4', 'Di Ng', 'Di Ng']] },
  3: { cols: ['id', 'name', 'full_name'], rows: [...base(true), ['4', 'Di Ng', 'Di Ng']] },
  5: { cols: ['id', 'name', 'full_name'], rows: [...base(true), ['4', 'Di Ng', 'Di Ng'], ['5', null, 'Ed Fox']] },
  6: { cols: ['id', 'full_name'], rows: [...NAMES.map((n, i) => [String(i + 1), n]), ['4', 'Di Ng'], ['5', 'Ed Fox']] },
};
type Ver = { v: string; sub: string; tone: Tone };
const VERSIONS: Record<number, Ver[]> = {
  0: [
    { v: 'v1 (still running)', sub: 'SELECT name … → error', tone: 'danger' },
    { v: 'v2', sub: 'reads full_name', tone: 'info' },
  ],
  1: [{ v: 'v1', sub: 'reads name · writes name', tone: 'info' }],
  2: [
    { v: 'v1', sub: 'reads name · writes name', tone: 'info' },
    { v: 'v2', sub: 'reads name · writes both', tone: 'info' },
  ],
  3: [{ v: 'v2', sub: 'reads name · writes both', tone: 'info' }],
  4: [
    { v: 'v2 (rollback target)', sub: 'reads name · writes both', tone: 'info' },
    { v: 'v3', sub: 'reads full_name · writes both', tone: 'info' },
  ],
  5: [{ v: 'v4', sub: 'reads and writes full_name only', tone: 'info' }],
};
const PHASES = ['expand', 'dual write', 'backfill', 'switch reads', 'stop old', 'contract'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const t = c.pick(TABLES);
  const vers = c.pick(VERSIONS);
  const phase = s >= 1 && s <= 6 ? s - 1 : -1;
  const nameCol = t.cols.indexOf('name');
  const newCol = t.cols.indexOf('full_name');
  const colTones: Record<number, Tone> = {};
  if (s === 0) colTones[newCol] = 'danger';
  if (s >= 1 && s <= 5) colTones[newCol] = 'accent';
  if (s === 5 && nameCol >= 0) colTones[nameCol] = 'faint';

  return (
    <>
      <SceneTitle sub="old and new code share one database">Zero-downtime migration</SceneTitle>

      <Table x={50} y={190} columns={t.cols} colW={t.cols.length === 3 ? [70, 170, 170] : [70, 200]} rowH={50} rows={t.rows} rowKeys={t.rows.map((r) => r[0]!)} highlightCols={colTones} highlightRows={s === 2 ? { 3: 'info' } : s === 5 ? { 4: 'info' } : {}} label="users" show={diagram} />

      {vers.map((v, i) => (
        <Box key={`${s}-${v.v}`} x={730} y={240 + i * 120} w={430} h={84} label={v.v} sub={v.sub} labelSize="sm" mono tone={v.tone} fill="soft" glow={v.tone === 'danger'} glowTone="danger" show={diagram} delay={0.2 + i * 0.3} />
      ))}
      <Label x={730} y={170} size="xs" tone="muted" show={diagram && vers.length > 1} delay={0.6}>
        both versions run during the deploy
      </Label>

      {/* step 0: a one-step rename */}
      <Label x={265} y={430} size="xs" mono tone="danger" wrap={420} show={s === 0} delay={0.3}>
        RENAME COLUMN name TO full_name
      </Label>

      {/* step 3: the backfill job */}
      <Box x={730} y={360} w={430} h={70} label="backfill job" sub="1,000 rows per batch, short pauses" labelSize="sm" tone="warning" fill="soft" show={s === 3} delay={0.4} />
      <Meter x={515} y={460} w={430} value={0.12} tone="success" label="replication lag" valueLabel="small" show={s === 3} delay={0.8} />

      {/* step 4: keep the old column */}
      <Label x={265} y={545} size="xs" tone="muted" wrap={420} show={s === 4} delay={1}>
        name is still written: rolling back to v2 stays safe
      </Label>
      <Label x={265} y={545} size="xs" tone="muted" wrap={420} show={s === 5} delay={0.8}>
        new rows leave name empty; nothing reads it
      </Label>
      <Label x={265} y={545} size="xs" mono tone="success" wrap={420} show={s === 6} delay={0.6}>
        DROP COLUMN name
      </Label>

      {/* the phase strip */}
      {PHASES.map((p, i) => (
        <Box key={p} x={100 + i * 160} y={640} w={146} h={56} label={p} labelSize="xs" tone={i === phase ? 'success' : i < phase ? 'muted' : 'faint'} fill={i === phase ? 'soft' : 'surface'} glow={i === phase} glowTone="success" show={diagram && s >= 1} delay={s === 1 ? i * 0.12 : 0} />
      ))}

      <Table
        x={60}
        y={190}
        columns={['phase', 'code running', 'safe because']}
        colW={[220, 300, 360]}
        rowH={56}
        rows={[
          ['expand', 'v1', 'v1 ignores new column'],
          ['dual write', 'v1 + v2', 'both read name'],
          ['backfill', 'v2', 'small batches'],
          ['switch reads', 'v2 + v3', 'both still written'],
          ['stop old', 'v4', 'nothing reads name'],
          ['contract', 'v4', 'drop is the last step'],
        ]}
        highlightCols={{ 2: 'success' }}
        show={s === 7}
      />

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Expand, migrate, contract: every step works with the code before and after it, so each one can be rolled back.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Expand, migrate, contract',
  steps: [
    { caption: 'During a deploy, old and new code run **at the same time** against one database. Rename `name` to `full_name` in one step, and every old server still reading `name` starts failing. Rollback is impossible too.', duration: 12500 },
    { caption: '**Expand**: add the new column `full_name`, empty. The running code, v1, never looks at it, so nothing breaks.', duration: 9500 },
    { caption: '**Dual write**: deploy v2, which writes **both** columns but still reads `name`. While v1 and v2 run side by side, both are happy. New row 4 gets both values.', duration: 11500 },
    { caption: '**Backfill**: a job copies `name` into `full_name` for old rows **in small batches** with pauses. One giant update would hold locks and make followers lag behind the main database.', duration: 12000 },
    {
      caption: '**Switch reads**: v3 reads `full_name` but keeps writing both. The old column stays, so if v3 misbehaves, rolling back to v2 still works.',
      duration: 11500,
      checkpoint: {
        prompt: 'Reads are moving to full_name. Can `name` be dropped at the same time?',
        options: ['Yes, the data is already copied', 'Not yet: older code may still run or be rolled back to'],
        answer: 1,
        explanation: 'v2 still reads name, and it is the rollback target. Drop the old column only after nothing reads or writes it.',
      },
    },
    { caption: '**Stop writing the old column**: v4 reads and writes only `full_name`. Row 5 leaves `name` empty, and no running code cares.', duration: 10000 },
    { caption: '**Contract**: finally drop `name`. One rename became six safe steps and several deploys.', duration: 9000 },
    { caption: 'At every phase the code before and after works with the table as it is, so each step can be rolled back on its own. The price is time.', duration: 10000 },
    { caption: 'The interview answer: old and new code run together during deploys, so expand and contract: add the column, dual-write, backfill in batches, switch reads, stop the old writes, then drop it.', duration: 11000 },
  ],
  Scene,
});
