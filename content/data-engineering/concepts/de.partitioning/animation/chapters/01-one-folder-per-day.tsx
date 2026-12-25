'use client';
import { Arrow, Box, CodeBlock, Label, Meter, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   unpartitioned pile muted · partition folders info · rows in flight warning
 *   the folder a query or job touches accent · rewritten data success
 */

const DAYS = ['2026-12-01', '2026-12-02', '2026-12-03'];
const PILE = ['part-0 · 1, 3, 2 Dec', 'part-1 · 2, 1, 3 Dec', 'part-2 · 3, 2, 1 Dec', 'part-3 · 1, 2, 3 Dec'];
const LANE_X = 520;
const LANE_W = 440;
const laneY = (i: number) => 150 + i * 140;
const ROOT: [number, number] = [200, 345];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pile = s <= 1;
  const tree = s >= 1 && s <= 5;
  const query = s === 4;
  const rewrite = s === 5;

  return (
    <>
      <SceneTitle sub="one folder per value of a column">Partitioning a table</SceneTitle>

      {/* the unpartitioned pile */}
      <Swimlane x={40} y={150} w={400} h={400} title="sales/" sub="every file mixes every day" tone="muted" active={s === 0} show={pile} dim={s === 1} />
      {PILE.map((f, i) => (
        <Box key={f} x={240} y={265 + i * 72} w={340} h={54} label={f} mono labelSize="sm" tone={s === 0 ? 'accent' : 'muted'} fill="surface" show={pile} delay={s === 0 ? 0.3 + i * 0.15 : 0} />
      ))}
      <Label x={240} y={590} size="sm" tone="accent" wrap={400} show={s === 0} delay={1.2}>
        a query for 2 Dec must open all 4 files
      </Label>

      {/* the partition folders */}
      {DAYS.map((d, i) => {
        const on = (query && i === 1) || (rewrite && i === 1);
        return (
          <Swimlane key={d} x={LANE_X} y={laneY(i)} w={LANE_W} h={120} title={`dt=${d}/`} tone={on ? 'accent' : 'info'} active={on} dim={(query || rewrite) && i !== 1} show={tree} delay={s === 1 ? 0.2 + i * 0.2 : 0} focusDelay={query ? 0.8 : 0} />
        );
      })}
      {DAYS.map((d, i) => (
        <Box key={`f${d}`} x={LANE_X + 260} y={laneY(i) + 78} w={rewrite && i === 1 ? 330 : 240} h={44} label={rewrite && i === 1 ? 'part-0.parquet (new)' : 'part-0.parquet'} mono labelSize="xs" tone={rewrite && i === 1 ? 'success' : 'info'} fill="soft" opacity={(query || rewrite) && i !== 1 ? 0.3 : 1} show={tree} delay={s === 1 ? 2.2 + i * 0.2 : rewrite && i === 1 ? 1.4 : 0} />
      ))}

      {/* rows sorted into folders */}
      {s === 1 &&
        DAYS.map((d, i) => (
          <Travel key={`r${d}`} path={[[400, 330 + i * 40], [LANE_X + 60, laneY(i) + 78]]} label={`${d.slice(8)} Dec rows`} tone="warning" absorb delay={0.6 + i * 0.4} duration={1.2} />
        ))}

      {/* the tree root */}
      <Box x={ROOT[0]} y={ROOT[1]} w={160} h={64} label="sales/" mono labelSize="sm" tone="ink" show={s >= 2 && s <= 5} />
      {DAYS.map((d, i) => (
        <Arrow key={`a${d}`} from={[ROOT[0] + 80, ROOT[1]]} to={[LANE_X, laneY(i) + 60]} tone={(query || rewrite) && i === 1 ? 'accent' : 'faint'} show={s >= 2 && s <= 5} draw />
      ))}
      <Label x={ROOT[0]} y={ROOT[1] + 80} size="xs" tone="muted" wrap={300} show={s === 2} delay={0.6}>
        folder name = column=value
      </Label>

      {/* how it is written */}
      <CodeBlock x={40} y={600} w={920} code={'df.to_parquet("sales/", partition_cols=["dt"])'} highlight={[1]} lineNumbers={false} show={s === 3} />

      {/* a query that filters on dt */}
      <Label x={ROOT[0]} y={210} size="sm" mono tone="accent" show={query}>
        WHERE dt = &apos;2026-12-02&apos;
      </Label>
      <Meter x={60} y={620} w={420} value={1 / 3} tone="accent" label="folders read" valueLabel="1 of 3" delay={1} show={query} />
      <Label x={720} y={620} size="sm" tone="muted" wrap={480} show={query} delay={1.4}>
        a year of days: 1 of 365
      </Label>

      {/* rewriting one day */}
      {rewrite && <Travel key="fix" path={[[ROOT[0], 210], [LANE_X + 60, 210], [LANE_X + 100, laneY(1) + 78]]} label="fixed 2 Dec" tone="success" glow absorb duration={1.4} />}
      <Label x={ROOT[0]} y={210} size="sm" tone="success" show={rewrite}>
        rerun for 2 Dec
      </Label>
      <Label x={500} y={620} size="sm" tone="muted" wrap={880} show={rewrite} delay={1.8}>
        only dt=2026-12-02/ is replaced; 1 and 3 Dec are untouched
      </Label>

      {/* summary */}
      <Table
        x={60}
        y={190}
        columns={['', 'partitioned by dt']}
        colW={[220, 660]}
        rowH={66}
        rows={[
          ['layout', 'one folder per day: dt=2026-12-01/'],
          ['reads', 'filter on dt: open only those folders'],
          ['writes', 'add or replace one day alone'],
          ['pick', 'a column most queries filter on, few values'],
        ]}
        highlightRows={{ 1: 'accent', 2: 'success' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'One folder per day',
  steps: [
    { caption: 'A `sales` table is a folder of Parquet files. Rows from every day are mixed inside every file. A query for 2 December must open all of them, because any file might hold its rows.', duration: 10000 },
    { caption: '**Partitioning**: pick a column, here `dt`, the sale date, and write each day\'s rows into its own folder. The rows are sorted into one folder per day.', duration: 9500 },
    { caption: 'The result is a folder tree. Each folder name holds the column and its value, written `column=value`, such as `dt=2026-12-01`. This is called **Hive-style** naming.', duration: 9500 },
    { caption: 'You rarely build the folders by hand. Writing tools do it: pandas `to_parquet` with `partition_cols`, or the equivalent option in Spark and warehouses, creates one folder per value.', duration: 9500 },
    {
      caption: 'A query with `WHERE dt = \'2026-12-02\'` needs only one folder. The other days are never opened. With a year of data, that is 1 folder out of 365.',
      duration: 10500,
      checkpoint: {
        prompt: 'The table is partitioned by dt into 3 day folders. How many folders does WHERE dt = \'2026-12-02\' need to read?',
        options: ['All 3: it must check every row', 'Only 1: the folder for 2 December', '2: the day and its neighbours'],
        answer: 1,
        explanation: 'The value is in the folder name, so the engine knows only dt=2026-12-02/ can match. Skipping the rest is called partition pruning.',
      },
    },
    { caption: 'Writes win too. Data arrives a day at a time, so a daily job adds one folder. Fixing a bad day means replacing only that day\'s folder, while every other day stays untouched.', duration: 10500 },
    { caption: 'The interview answer: partitioning writes a table into one folder per value of a column, like `dt=2026-12-01/`. Filtered queries read only matching folders, and a day can be rewritten alone. Pick a commonly filtered column with few values, like the date.', duration: 12500 },
  ],
  Scene,
});
