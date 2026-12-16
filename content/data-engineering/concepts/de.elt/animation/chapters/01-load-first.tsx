'use client';
import { Arrow, Box, CodeBlock, Dim, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   ETL lane muted (the comparison) · ELT lane accent · warehouse info
 *   rows in flight warning · raw data warning · clean data success · re-extract cost danger
 */

const TOP = { y: 130, h: 220 };
const BOT = { y: 375, h: 220 };
const rowY = (lane: { y: number }) => lane.y + 130;
const SRC_X = 105;

function Stage({ x, y, label, tone, show, delay = 0, glow }: { x: number; y: number; label: string; tone: Tone; show: boolean; delay?: number; glow?: boolean }) {
  return <Box x={x} y={y} w={140} h={60} label={label} labelSize="sm" tone={tone} fill="soft" glow={glow} glowTone={tone} show={show} delay={delay} />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 3;
  const ty = rowY(TOP);
  const by = rowY(BOT);
  const rerun = s === 3;

  return (
    <>
      <SceneTitle sub="same data, the T moves into the warehouse">ELT: load first</SceneTitle>

      {/* ETL lane: the recap */}
      <Dim when={s === 1 || s === 2}>
      <Swimlane x={40} y={TOP.y} w={920} h={TOP.h} title="ETL" sub="transform, then load" tone="muted" active={s === 0} show={lanes} />
      <NetNode kind="db" x={SRC_X} y={ty} size={60} tone={rerun ? 'danger' : 'ink'} glow={rerun} show={lanes} />
      <Stage x={270} y={ty} label="extract" tone="muted" show={lanes} />
      <Stage x={430} y={ty} label="transform" tone="muted" show={lanes} />
      <Stage x={590} y={ty} label="load" tone="muted" show={lanes} />
      <Box x={820} y={ty} w={220} h={90} label="warehouse" sub="clean orders only" tone="info" fill="soft" show={lanes} />
      {[[SRC_X, 270], [270, 430], [430, 590], [590, 820]].map(([a, b], i) => (
        <Arrow key={`t${i}`} from={[a!, ty]} to={[b!, ty]} trim={[i === 0 ? 34 : 68, i === 3 ? 112 : 68]} tone="faint" show={lanes} />
      ))}
      {s === 0 && <Travel key="etl" path={[[SRC_X + 30, ty], [710, ty]]} label="rows" tone="warning" absorb />}
      {rerun && <Travel key="again" path={[[SRC_X + 30, ty], [710, ty]]} label="extract again" tone="danger" absorb delay={0.4} />}
      <Label x={330} y={TOP.y + 195} size="sm" tone="danger" show={rerun} delay={0.6}>
        raw rows were never kept: ask the source again
      </Label>
      </Dim>

      {/* ELT lane */}
      <Dim when={s === 0}>
      <Swimlane x={40} y={BOT.y} w={920} h={BOT.h} title="ELT" sub="load raw, transform inside" tone="accent" active={s >= 1 && s <= 3} show={lanes} delay={0.1} />
      <NetNode kind="db" x={SRC_X} y={by} size={60} show={lanes} />
      <Stage x={270} y={by} label="extract" tone="accent" show={lanes} glow={s === 1} />
      <Stage x={430} y={by} label="load" tone="accent" show={lanes} glow={s === 1} />
      {[[SRC_X, 270], [270, 430]].map(([a, b], i) => (
        <Arrow key={`b${i}`} from={[a!, by]} to={[b!, by]} trim={[i === 0 ? 34 : 68, 68]} tone="faint" show={lanes} />
      ))}
      <Arrow from={[430, by]} to={[570, by]} trim={[68, 4]} tone="faint" show={lanes} />
      {/* the warehouse holds raw and clean, and runs the transform itself */}
      <Box x={760} y={by + 15} w={380} h={150} tone="info" fill="none" show={lanes} />
      <Label x={760} y={by - 44} size="sm" weight={650} tone="info" show={lanes}>
        warehouse: runs the T as SQL
      </Label>
      <Box x={660} y={by + 15} w={160} h={70} label="raw.orders" labelSize="sm" mono sub="as extracted" tone="warning" fill="soft" show={lanes && s >= 1} delay={s === 1 ? 1.2 : 0} glow={rerun} glowTone="warning" />
      <Box x={880} y={by + 15} w={120} h={70} label="orders" labelSize="sm" mono sub="clean" tone="success" fill="soft" show={lanes && s >= 2} delay={s === 2 ? 1.4 : rerun ? 1.5 : 0} glow={s === 2 || rerun} glowTone="success" />
      <Arrow from={[660, by + 15]} to={[880, by + 15]} trim={[82, 62]} tone="accent" show={lanes && s >= 2} delay={s === 2 ? 0.6 : 0} />
      {s === 1 && <Travel key="elt" path={[[SRC_X + 30, by], [660, by + 15]]} label="raw rows" tone="warning" absorb />}
      {s === 2 && <Travel key="sql" path={[[660, by + 15], [880, by + 15]]} label="SQL" tone="accent" absorb delay={0.6} />}
      {rerun && <Travel key="rerun" path={[[660, by + 15], [880, by + 15]]} label="re-run" tone="accent" glow absorb delay={0.4} />}
      </Dim>

      {/* the transform, as SQL */}
      <CodeBlock
        x={40}
        y={620}
        w={920}
        lang="sql"
        code={"INSERT INTO orders SELECT id, CAST(amount AS DECIMAL(10,2)),\n  UPPER(country) FROM raw.orders WHERE amount <> 'N/A';"}
        highlight={rerun ? [2] : []}
        show={s === 2 || rerun}
      />

      {/* why it caught on */}
      {[
        { y: 230, title: 'the warehouse does the work', sub: 'elastic compute for big transforms' },
        { y: 360, title: 'storage is cheap', sub: 'so the raw copy is kept' },
        { y: 490, title: 'a rule change is a re-run', sub: 'SQL in one place, readable by analysts' },
      ].map((r, i) => (
        <Box key={r.title} x={500} y={r.y} w={720} h={100} label={r.title} sub={r.sub} labelSize="md" tone="accent" fill="soft" show={s === 4} delay={i * 0.3} />
      ))}

      {/* summary */}
      <Table
        x={20}
        y={190}
        columns={['', 'ETL', 'ELT']}
        colW={[200, 380, 380]}
        rowH={64}
        rows={[
          ['order', 'extract, transform, load', 'extract, load, transform'],
          ['T runs on', "pipeline's machine", 'the warehouse (SQL)'],
          ['holds', 'clean data only', 'raw + clean'],
          ['rule changes', 'extract again', 're-run the SQL'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 5}
      />
    </>
  );
}

export default defineChapter({
  title: 'Load first, transform inside',
  steps: [
    { caption: 'Recap of **ETL**: rows are extracted, cleaned on the pipeline\'s own machine, and only the clean result is loaded. The warehouse never sees raw data.', duration: 8500 },
    { caption: '**ELT** swaps the last two steps. Extract, then **load** the rows as they are into a raw table inside the warehouse: amounts still text, the `"N/A"` row included.', duration: 9500 },
    { caption: 'Then **transform** inside the warehouse: a SQL statement reads `raw.orders` and writes the clean `orders` table. The warehouse\'s own compute does the work, and it now holds both raw and clean.', duration: 11000 },
    {
      caption: 'A month later `"N/A"` turns out to mean a free order. ELT: edit the SQL and **re-run** it on `raw.orders`. ETL: the raw rows were never kept, so you must extract again, if the source still has them.',
      duration: 12000,
      checkpoint: {
        prompt: 'A cleaning rule changes after a month. In ELT, what must you do to fix the clean table?',
        options: ['Extract everything from the source again', 'Edit the SQL and re-run it on the raw table', 'Nothing: ELT never cleans data'],
        answer: 1,
        explanation: 'ELT keeps the raw copy inside the warehouse, so a fixed transform is just a re-run of the SQL.',
      },
    },
    { caption: 'Why ELT took over with cloud warehouses: they can add compute for a big transform, storage is cheap enough to keep raw data, and SQL transforms live in one place that analysts can read.', duration: 10000 },
    { caption: 'The interview answer: ETL transforms before loading, outside the warehouse. ELT loads raw data first and transforms it inside the warehouse with SQL, so raw data is kept and rules are easy to re-run.', duration: 10000 },
  ],
  Scene,
});
