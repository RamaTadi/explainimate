'use client';
import { Box, Cells, Label, Meter, SceneTitle, Swimlane, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   too few values (status) warning · too many values (user_id) danger
 *   the good key (dt) success · folders a 7-day query reads accent
 */

const LANE_W = 290;
const LANE_Y = 150;
const LANE_H = 460;
const laneX = (i: number) => 40 + i * (LANE_W + 25);
const midX = (i: number) => laneX(i) + LANE_W / 2;

type Cand = { key: string; title: string; sub: string; tone: Tone; read: number; readLabel: string; rows: string };
const CANDS: Cand[] = [
  { key: 'status', title: 'by status', sub: '3 values', tone: 'warning', read: 1, readLabel: '3 of 3', rows: '≈ 33,000,000 rows per folder' },
  { key: 'dt', title: 'by dt (date)', sub: '365 values', tone: 'success', read: 7 / 365, readLabel: '7 of 365 ≈ 2%', rows: '≈ 274,000 rows per folder' },
  { key: 'user', title: 'by user_id', sub: '2,000,000 values', tone: 'danger', read: 1, readLabel: 'all 2,000,000', rows: '≈ 50 rows per folder' },
];
/** order the lanes are explained in: status, user_id, then dt */
const SHOWN_AT: Record<string, number> = { status: 1, user: 2, dt: 3 };

const DAY_ROWS = Array.from({ length: 19 }, (_, r) => Math.min(20, 365 - r * 20));
const USER_ROWS = 10;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 3;

  return (
    <>
      <SceneTitle sub="100,000,000 sales a year; most queries ask for the last 7 days">Choosing a partition key</SceneTitle>

      <Label x={500} y={380} size="md" show={s === 0} delay={0.3}>
        cardinality = how many distinct values a column has
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" show={s === 0} delay={0.9}>
        three candidates: status, dt, user_id (illustrative numbers)
      </Label>

      {lanes &&
        CANDS.map((cand, i) => {
          const at = SHOWN_AT[cand.key]!;
          const on = s >= at;
          return (
            <Swimlane key={cand.key} x={laneX(i)} y={LANE_Y} w={LANE_W} h={LANE_H} title={cand.title} sub={cand.sub} tone={cand.tone} active={s === at} dim={s > 0 && s !== at} show={s >= 1} delay={0.1 * i} />
          );
        })}

      {/* status: three giant folders */}
      {['paid', 'refunded', 'cancelled'].map((v, j) => (
        <Box key={v} x={midX(0)} y={270 + j * 72} w={250} h={58} label={`status=${v}/`} mono labelSize="xs" tone={s === 1 ? 'accent' : 'warning'} fill="soft" show={lanes && s >= 1} delay={s === 1 ? 0.4 + j * 0.2 : 0} />
      ))}

      {/* dt: 365 small folders, the last 7 are read */}
      {DAY_ROWS.map((n, r) => {
        const first = r * 20;
        const hl: Record<number, Tone> = {};
        for (let k = 0; k < n; k++) if (first + k >= 358 && s === 3) hl[k] = 'accent';
        return <Cells key={`d${r}`} values={Array.from({ length: n }, () => '')} x={laneX(1) + 25} y={250 + r * 12} cell={9} gap={3} indices={false} stagger={0} highlight={hl} show={lanes && s >= 3} delay={s === 3 ? 0.3 + r * 0.04 : 0} />;
      })}

      {/* user_id: a dust of tiny folders */}
      {Array.from({ length: USER_ROWS }, (_, r) => (
        <Cells key={`u${r}`} values={Array.from({ length: 30 }, () => '')} x={laneX(2) + 25} y={250 + r * 18} cell={5} gap={3} indices={false} stagger={0} show={lanes && s >= 2} delay={s === 2 ? 0.3 + r * 0.06 : 0} />
      ))}
      <Label x={midX(2)} y={445} size="xs" tone={s === 2 ? 'danger' : 'faint'} wrap={250} show={lanes && s >= 2} delay={s === 2 ? 1.2 : 0}>
        … 2,000,000 folders, one tiny file each
      </Label>

      {/* what a 7-day query reads, and the size of each folder */}
      {CANDS.map((cand, i) => {
        const at = SHOWN_AT[cand.key]!;
        return (
          <Meter key={`m${cand.key}`} x={laneX(i) + 20} y={535} w={LANE_W - 40} value={cand.read} tone={cand.key === 'dt' ? 'success' : cand.tone} valueLabel={cand.readLabel} delay={s === at ? 1.4 : 0} show={lanes && s >= at} dim={s !== at} />
        );
      })}
      {CANDS.map((cand, i) => (
        <Label key={`h${cand.key}`} x={laneX(i) + 20} y={498} anchor="start" size="xs" tone="muted" show={lanes && s >= SHOWN_AT[cand.key]!} delay={s === SHOWN_AT[cand.key] ? 1.4 : 0}>
          a 7-day query reads
        </Label>
      ))}
      {CANDS.map((cand, i) => (
        <Label key={`r${cand.key}`} x={midX(i)} y={582} size="xs" tone="muted" show={lanes && s >= SHOWN_AT[cand.key]!} delay={s === SHOWN_AT[cand.key] ? 1.8 : 0}>
          {cand.rows}
        </Label>
      ))}
      <Label x={500} y={660} size="sm" tone="warning" wrap={900} show={s === 1} delay={2.2}>
        too few values: a date filter cannot skip any folder
      </Label>
      <Label x={500} y={660} size="sm" tone="danger" wrap={900} show={s === 2} delay={2.2}>
        too many values: listing and opening tiny files costs more than reading the data
      </Label>
      <Label x={500} y={660} size="sm" tone="success" wrap={900} show={s === 3} delay={2.2}>
        queries filter on it, and each folder still holds large files
      </Label>

      {/* the two rules */}
      <Table
        x={60}
        y={190}
        columns={['rule', 'ask']}
        colW={[240, 640]}
        rowH={70}
        rows={[
          ['filter', 'do most queries put this column in WHERE?'],
          ['cardinality', 'enough values to skip most data,'],
          ['', 'few enough that folders hold large files'],
        ]}
        highlightRows={{ 0: 'accent', 1: 'success', 2: 'success' }}
        show={s === 4}
      />

      {/* adjust the grain */}
      <Table
        x={60}
        y={190}
        columns={['situation', 'partition by']}
        colW={[440, 440]}
        rowH={70}
        rows={[
          ['1,000,000 rows a year', 'month, or not at all'],
          ['100,000,000 rows a year', 'day (dt)'],
          ['a single day is huge', 'dt, then region'],
          ['value changes over time', 'never (rows would move)'],
        ]}
        highlightRows={{ 1: 'success', 3: 'danger' }}
        show={s >= 5}
      />
      <Label x={500} y={600} size="sm" tone="muted" wrap={880} show={s === 5} delay={0.8}>
        1,000,000 / 365 ≈ 2,700 rows a day: too small for a folder each
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three candidate keys',
  steps: [
    { caption: 'A `sales` table gets 100,000,000 rows a year, and most queries ask for the last 7 days. Which column should it be partitioned by? The key idea is **cardinality**: how many distinct values a column has.', duration: 11000 },
    { caption: 'Candidate 1, `status`: only 3 values, so 3 giant folders of about 33 million rows. A 7-day query filters on the date, not the status, so it cannot skip any of them. Nothing is gained.', duration: 11500 },
    { caption: 'Candidate 2, `user_id`: 2 million values, so 2 million folders of about 50 rows, each one **tiny file**. Listing and opening a file has a fixed cost, so that now dominates. And a 7-day query still opens every folder.', duration: 13000 },
    {
      caption: 'Candidate 3, `dt`, the sale date: 365 folders of about 274,000 rows. A 7-day query reads 7 of 365, about 2%, and each folder still holds large files.',
      duration: 11000,
      checkpoint: {
        prompt: 'Most queries ask for the last 7 days. Which partition key lets them skip the most data while keeping folders large?',
        options: ['status (3 values)', 'dt, the sale date (365 values)', 'user_id (2,000,000 values)'],
        answer: 1,
        explanation: 'Queries filter on the date, so pruning works, and 365 values keep each folder large. status has too few values; user_id has far too many.',
      },
    },
    { caption: 'The two rules. **Filter**: partition by a column most queries put in `WHERE`. **Cardinality**: enough values that a filter skips most of the data, few enough that each folder still holds large files.', duration: 11500 },
    { caption: 'Adjust the grain to the size. At 1,000,000 rows a year a day holds about 2,700 rows: use the month, or no partitions. A huge day can add a second key such as `region`. Avoid columns whose values change, like `status`.', duration: 12500 },
    { caption: 'The interview answer: partition by a column most queries filter on, with moderate cardinality, usually the date. Low-cardinality keys prune nothing; high-cardinality keys like `user_id` create millions of tiny files and slow every query.', duration: 12000 },
  ],
  Scene,
});
