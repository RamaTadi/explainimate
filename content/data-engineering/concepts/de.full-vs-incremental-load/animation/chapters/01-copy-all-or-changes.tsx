'use client';
import { Label, Meter, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   full load info · incremental load success · rows in flight warning
 *   a missed delete danger · source and warehouse ink
 */

const FULL = { y: 140 };
const INC = { y: 400 };
const LANE_H = 240;
const nodeY = (laneY: number) => laneY + 120;

function Lane({ laneY, big, active, dim, title, sub, tone }: { laneY: number; big: boolean; active: boolean; dim: boolean; title: string; sub: string; tone: 'info' | 'success' }) {
  return (
    <>
      <Swimlane x={40} y={laneY} w={920} h={LANE_H} title={title} sub={sub} tone={tone} active={active} dim={dim} />
      <NetNode kind="db" x={170} y={nodeY(laneY) + 10} size={80} label="source" sub={big ? '10,000,000 rows' : '1,000,000 rows'} />
      <NetNode kind="db" x={830} y={nodeY(laneY) + 10} size={80} label="warehouse copy" />
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 4;
  const big = s === 3;
  const fullY = nodeY(FULL.y) + 10;
  const incY = nodeY(INC.y) + 10;

  return (
    <>
      <SceneTitle sub="same source, same night: two ways to refresh the copy">Full load vs incremental load</SceneTitle>

      {lanes && (
        <>
          <Lane laneY={FULL.y} big={big} active={s === 1 || s === 3} dim={s === 2} title="full load" sub="empty the copy, copy every row" tone="info" />
          <Lane laneY={INC.y} big={big} active={s === 2 || s === 3 || s === 4} dim={s === 1} title="incremental load" sub="copy only new or changed rows" tone="success" />
        </>
      )}

      <Label x={500} y={690} size="sm" tone="warning" show={s === 0} delay={0.6}>
        overnight: 90 new orders, 10 updated (illustrative)
      </Label>

      {/* full: many rows travel */}
      {(s === 1 || s === 3) &&
        [0, 1, 2, 3, 4, 5].map((i) => <Travel key={`f${s}-${i}`} path={[[230, fullY], [770, fullY]]} label="rows" tone="warning" absorb delay={0.3 + i * (s === 3 ? 0.9 : 0.45)} duration={1.4} />)}
      <Meter x={300} y={FULL.y + 200} w={400} value={1} tone="info" label="rows copied tonight" valueLabel={big ? '10,000,000' : '1,000,000'} duration={big ? 5 : 2.6} delay={0.3} show={s === 1 || s === 3} dim={s === 2} />
      <Label x={640} y={FULL.y + 40} size="xs" tone="info" show={s === 1} delay={0.1}>
        TRUNCATE: copy emptied first
      </Label>

      {/* incremental: one small batch */}
      {(s === 2 || s === 3) && <Travel key={`i${s}`} path={[[230, incY], [770, incY]]} label="100 rows" tone="warning" glow absorb delay={0.4} duration={1.4} />}
      <Meter x={300} y={INC.y + 200} w={400} value={0.0001} tone="success" label="rows copied tonight" valueLabel={big ? '100 (same)' : '100'} duration={0.4} delay={1.6} show={s === 2 || s === 3} />
      <Label x={500} y={incY} size="xs" tone="success" show={s === 2} delay={1.9}>
        WHERE updated_at &gt; last run, then merge: update 10, insert 90
      </Label>

      {/* deletes are invisible to incremental */}
      <Label x={500} y={incY - 10} size="sm" tone="danger" show={s === 4}>
        order 7 deleted in source: nothing to copy
      </Label>
      <Label x={500} y={incY + 30} size="sm" tone="danger" show={s === 4} delay={1}>
        the copy still has order 7
      </Label>
      <Label x={500} y={fullY} size="sm" tone="info" show={s === 4} delay={1.8}>
        a full rebuild drops order 7 automatically
      </Label>

      {/* comparison */}
      <Table
        x={40}
        y={180}
        columns={['', 'full load', 'incremental']}
        colW={[190, 340, 390]}
        rowH={64}
        rows={[
          ['work per run', 'whole table', 'only the changes'],
          ['needs', 'nothing extra', 'change marker, merge'],
          ['deletes', 'reflected', 'missed unless handled'],
          ['best for', 'small tables, rebuilds', 'big tables, few changes'],
        ]}
        highlightCols={{ 1: 'info', 2: 'success' }}
        show={s >= 5}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={880} show={s >= 5} delay={0.8}>
        common pattern: incremental every night, a full reload now and then to correct drift
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Copy everything, or only the changes',
  steps: [
    { caption: 'A source `orders` table has 1,000,000 rows. Each night a pipeline refreshes a copy in the warehouse. Overnight only about 100 rows changed: 90 new orders and 10 updated ones.', duration: 10000 },
    { caption: '**Full load**: empty the copy, then copy every source row. All 1,000,000 rows travel, every night, even though 999,900 of them did not change. Simple, and always correct.', duration: 10500 },
    { caption: '**Incremental load**: copy only rows changed since the last run, found with a column like `updated_at`. About 100 rows travel and are **merged**: existing ids are updated, new ids inserted.', duration: 11000 },
    {
      caption: 'A year later the table has grown to 10,000,000 rows, but still only about 100 change per night. The full load now copies 10,000,000 rows. The incremental load still copies about 100.',
      duration: 11500,
      checkpoint: {
        prompt: 'The table grows from 1 million to 10 million rows; about 100 rows still change each night. Whose nightly work grows?',
        options: ['Both grow 10×', 'Only the full load\'s', 'Only the incremental load\'s'],
        answer: 1,
        explanation: 'A full load\'s work follows the size of the table. An incremental load\'s work follows the number of changes, which stayed at about 100.',
      },
    },
    { caption: 'The price of incremental: it needs a change marker you can trust, and **deletes are invisible**. Order 7 is deleted in the source, so there is nothing to copy, and the warehouse keeps it. A full rebuild drops it automatically.', duration: 12500 },
    { caption: 'Choose a **full load** for small tables, sources with no reliable change marker, the first load, or a rebuild after a bug. Choose **incremental** for big tables where few rows change. Many teams run both.', duration: 11500 },
    { caption: 'The interview answer: a full load replaces the whole copy each run, simple but its cost grows with the table. An incremental load copies only new or changed rows and merges them: cheap, but it needs a reliable marker and separate handling of deletes.', duration: 12000 },
  ],
  Scene,
});
