'use client';
import { Box, CodeBlock, Counter, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   table partitions ink · rows info · the rerun's rows in flight warning
 *   duplicates and deleted data danger · rerun-safe result success · the corrected row o5 accent
 */

const LANES = [
  { k: 'append', x: 30, title: 'append', sub: 'INSERT INTO', at: 1 },
  { k: 'overwrite', x: 355, title: 'overwrite partition', sub: 'INSERT OVERWRITE', at: 2 },
  { k: 'merge', x: 680, title: 'merge on order_id', sub: 'MERGE INTO', at: 3 },
];
const CHIP_DX = [-80, 0, 80];
const DAY1 = ['o1', 'o2', 'o3'];
const DAY2 = ['o4', 'o5', 'o6'];
const P1_Y = 345;
const P2_Y = 480;

function Chips({ cx, y, ids, tone, show, delay = 0, hot }: { cx: number; y: number; ids: string[]; tone: Tone; show: boolean; delay?: number; hot?: string }) {
  return (
    <>
      {ids.map((id, i) => (
        <Box key={`${id}-${i}`} x={cx + CHIP_DX[i]!} y={y} w={66} h={40} radius={6} label={id} mono labelSize="sm" tone={id === hot ? 'accent' : tone} fill="soft" show={show} delay={delay + i * 0.08} />
      ))}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 3;

  return (
    <>
      <SceneTitle sub="the load for 2025-01-02 runs a second time">Overwrite vs append vs merge</SceneTitle>

      {LANES.map((l) => {
        const cx = l.x + 145;
        const done = s >= l.at;
        const active = s === l.at;
        const isAppend = l.k === 'append';
        const rows = done && isAppend ? 9 : 6;
        const land = active ? 1.4 : 0;
        return (
          <g key={l.k} opacity={lanes && s > 0 && !done ? 0.35 : 1}>
            <Swimlane x={l.x} y={180} w={290} h={470} title={l.title} sub={l.sub} tone={done ? (isAppend ? 'danger' : 'success') : 'muted'} active={active} show={lanes} />
            <Box x={cx} y={P1_Y} w={260} h={70} tone="ink" fill="none" tag="dt=2025-01-01" show={lanes} />
            <Chips cx={cx} y={P1_Y} ids={DAY1} tone="info" show={lanes} />
            <Box x={cx} y={P2_Y} w={260} h={done && isAppend ? 120 : 70} tone={done ? (isAppend ? 'danger' : 'success') : 'ink'} fill="none" tag="dt=2025-01-02" glow={active} glowTone={isAppend ? 'danger' : 'success'} show={lanes} delay={land} />
            <Chips key={`${l.k}-d2-${done}`} cx={cx} y={done && isAppend ? P2_Y - 25 : P2_Y} ids={DAY2} tone="info" hot={done && !isAppend ? 'o5' : undefined} show={lanes} delay={done && l.k === 'overwrite' && active ? land : 0} />
            <Chips cx={cx} y={P2_Y + 25} ids={DAY2} tone="danger" hot="o5" show={lanes && done && isAppend} delay={land} />
            {active && <Travel key={`run-${l.k}`} path={[[cx, 140], [cx, P2_Y - 50]]} label="rerun" tone="warning" absorb delay={0.2} duration={1.1} />}
            <Counter x={cx} y={598} value={rows} label="rows in table" size="lg" tone={done ? (isAppend ? 'danger' : 'success') : 'ink'} show={lanes} delay={land} />
          </g>
        );
      })}
      <Label x={500} y={700} size="sm" tone="muted" wrap={900} show={s === 0} delay={0.5}>
        the rerun carries the same 3 orders, with o5&apos;s amount corrected
      </Label>
      <Label x={500} y={700} size="sm" tone={s === 1 ? 'danger' : 'success'} wrap={900} show={s >= 1 && s <= 3} delay={1.8}>
        {s === 1 ? 'append: the day is now in the table twice' : s === 2 ? 'overwrite: the day is rebuilt; 2025-01-01 untouched' : 'merge: keys match, o5 is updated, nothing is added'}
      </Label>

      {/* the trap: overwrite the whole table */}
      <CodeBlock x={60} y={160} w={880} code={'day_02.write.insertInto("sales", overwrite=True)'} highlight={[1]} highlightTone="danger" show={s === 4} />
      <Box x={290} y={400} w={360} h={150} tone="danger" fill="none" dashed tag="dt=2025-01-01" label="deleted" labelSize="sm" glow glowTone="danger" show={s === 4} delay={1.2} />
      <Box x={710} y={400} w={360} h={150} tone="success" fill="none" tag="dt=2025-01-02" show={s === 4} delay={0.4} />
      <Chips cx={710} y={400} ids={DAY2} tone="info" hot="o5" show={s === 4} delay={0.6} />
      <Label x={500} y={560} size="sm" tone="success" wrap={880} show={s === 4} delay={2.2}>
        fix: name the partition, or set Spark&apos;s partition overwrite mode to dynamic
      </Label>

      {/* choosing */}
      <Table
        x={60}
        y={170}
        columns={['mode', 'rerun', 'use when']}
        colW={[300, 170, 410]}
        rowH={66}
        rows={[
          ['append', 'duplicates', 'new rows, no reruns'],
          ['overwrite partition', 'safe', 'rebuild a whole day'],
          ['merge (upsert)', 'safe', 'keyed rows that change'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'success', 2: 'success' }}
        show={s >= 5}
      />
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.2}>
        Append adds, overwrite replaces (scope it!), merge upserts by key.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rerun a load three ways',
  steps: [
    { caption: 'A `sales` table, partitioned by day, with 3 orders per day. The load for 2025-01-02 already ran once. Now it **runs again**, carrying the same 3 orders, with o5\'s amount corrected. Three write modes, three outcomes.', duration: 11000 },
    { caption: '**Append** adds the rerun\'s rows to what is there. The day now holds o4, o5, o6 twice: 9 rows instead of 6, and both versions of o5. Append is not rerun-safe.', duration: 10000 },
    { caption: '**Overwrite one partition** replaces only the day this run owns. 2025-01-02 is rebuilt from scratch with the corrected o5, and 2025-01-01 is untouched. 6 rows, rerun-safe.', duration: 10000 },
    { caption: '**Merge** matches each incoming row to the table by `order_id`. All three keys already exist, so they are updated in place: o5 gets its new amount and nothing is added. 6 rows, rerun-safe.', duration: 10500 },
    {
      caption: 'The trap: a Spark overwrite with only the new day\'s data and no partition named replaces the **whole table** by default. 2025-01-01 is deleted. Name the partition, or set Spark\'s partition overwrite mode to `dynamic` so only partitions present in the new data are replaced.',
      duration: 13500,
      checkpoint: {
        prompt: 'A job overwrites the whole partitioned `sales` table with a DataFrame holding only 2025-01-02. What happens to 2025-01-01?',
        options: ['It is kept: overwrite only touches matching rows', 'It is deleted', 'The write fails because days are missing'],
        answer: 1,
        explanation: 'Whole-table overwrite means "the table is now exactly this data". Any day not in the new data disappears.',
      },
    },
    { caption: 'Choosing: append for rows that are new every run when reruns cannot happen; overwrite a partition when the job rebuilds a whole day; merge when rows have a key and can change after they are first written. Merge costs the most, since every key is looked up.', duration: 12500 },
    { caption: 'The interview answer: append adds rows, so a rerun duplicates. Overwrite replaces data: rerun-safe when scoped to the partitions the run owns, destructive on the whole table. Merge upserts by key: rerun-safe and handles changed rows, at a higher cost.', duration: 11500 },
  ],
  Scene,
});
