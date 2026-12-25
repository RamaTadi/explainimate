'use client';
import { Box, CodeBlock, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   existing files ink · new data info · folders (partitions) success
 *   wrong guesses and failures danger · current mode accent
 */

const MODES = ['append', 'overwrite', 'ignore', 'error (default)'];
const LANE_X = [30, 270, 510, 750];
const LW = 220;
const lx = (i: number) => LANE_X[i]! + LW / 2;
const MODE_STEP = [3, 4, 5, 6];

const DATES = ['2026-12-01', '2026-12-02', '2026-12-03'];
const FOLDER_Y = [250, 390, 530];
const ROWS = [
  ['17', '2026-12-01'],
  ['18', '2026-12-02'],
  ['19', '2026-12-01'],
  ['20', '2026-12-03'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const reading = s <= 2;
  const modes = s >= 3 && s <= 6;
  const writeCode = c.pick({ 3: 'df.write.mode("append").parquet("lake/orders/")', 4: 'df.write.mode("overwrite").parquet("lake/orders/")', 5: 'df.write.mode("ignore").parquet("lake/orders/")', 6: 'df.write.parquet("lake/orders/")   # no mode given' });

  return (
    <>
      <SceneTitle sub="where types come from, and what happens to data already there">Reading and writing in Spark</SceneTitle>

      {/* reading: where the schema comes from */}
      <CodeBlock x={60} y={150} w={520} lang="text" title="raw/orders/part-1.csv" code={'order_id,amount,zip\n17,25.50,01234'} show={reading} />
      <Table
        x={60}
        y={360}
        columns={['column', 'no options', 'inferSchema', 'your schema']}
        colW={[190, 220, 230, 240]}
        rowH={60}
        rows={[
          ['order_id', 'string', s >= 1 ? 'int' : '', s >= 2 ? 'int' : ''],
          ['amount', 'string', s >= 1 ? 'double' : '', s >= 2 ? 'double' : ''],
          ['zip', 'string', s >= 1 ? 'int: 1234' : '', s >= 2 ? 'string: 01234' : ''],
        ]}
        highlightCols={c.pick<Record<number, Tone>>({ 0: { 1: 'muted' }, 1: { 2: 'warning' }, 2: { 3: 'success' } })}
        highlightRows={s === 1 ? { 2: 'danger' } : {}}
        show={reading}
      />
      {s === 1 && <Travel key="scan" path={[[120, 330], [440, 330]]} label="extra pass to guess" tone="warning" delay={0.3} duration={1.8} />}
      <Label x={790} y={220} size="sm" tone="danger" wrap={300} show={s === 1} delay={1.6}>
        guessed wrong: the leading zero is lost
      </Label>
      <Label x={790} y={220} size="sm" tone="success" wrap={300} show={s === 2} delay={0.4}>
        no guessing, no extra pass; Parquet stores its own schema
      </Label>

      {/* writing: four save modes on a path that already has data */}
      <Box x={500} y={163} w={300} h={46} label="new data: day 2" labelSize="sm" tone="info" fill="soft" show={modes} />
      {MODES.map((m, i) => {
        const done = s >= MODE_STEP[i]!;
        const now = s === MODE_STEP[i];
        const oldGone = i === 1 && done;
        const newIn = done && (i === 0 || i === 1);
        return (
          <g key={m}>
            <Swimlane x={LANE_X[i]!} y={205} w={LW} h={390} title={m} tone={now ? 'accent' : 'ink'} active={now} dim={!done && !now} show={modes} />
            <Box x={lx(i)} y={300} w={170} h={46} label="old file 1" labelSize="sm" tone="ink" show={modes && !oldGone} />
            <Box x={lx(i)} y={360} w={170} h={46} label="old file 2" labelSize="sm" tone="ink" show={modes && !oldGone} />
            <Box x={lx(i)} y={oldGone ? 300 : 420} w={170} h={46} label="new file" labelSize="sm" tone="info" fill="soft" glow={now} glowTone="info" show={modes && newIn} delay={now ? 1.3 : 0} />
            {now && <Travel path={[[500, 190], [lx(i), 240], [lx(i), oldGone ? 290 : 400]]} label="day 2" tone="info" absorb delay={0.2} duration={1.1} />}
          </g>
        );
      })}
      <Label x={lx(0)} y={500} size="sm" tone="warning" wrap={190} show={modes && s >= 3} delay={s === 3 ? 1.5 : 0}>
        rerun = duplicates
      </Label>
      <Label x={lx(1)} y={500} size="sm" tone="muted" wrap={190} show={modes && s >= 4} delay={s === 4 ? 1.5 : 0}>
        old data deleted
      </Label>
      <Label x={lx(2)} y={500} size="sm" tone="muted" wrap={190} show={modes && s >= 5} delay={s === 5 ? 1.5 : 0}>
        nothing written, no error
      </Label>
      <Label x={lx(3)} y={500} size="sm" tone="danger" wrap={190} show={s === 6} delay={1.5}>
        job fails: path already exists
      </Label>
      <Label x={500} y={640} size="sm" mono tone="accent" show={modes}>
        {writeCode}
      </Label>

      {/* partitionBy: one folder per value */}
      <Table x={40} y={200} columns={['order_id', 'order_date']} colW={[150, 200]} rowH={56} rows={ROWS} show={s === 7} />
      {DATES.map((d, i) => (
        <Box key={d} x={720} y={FOLDER_Y[i]} w={420} h={80} label={`order_date=${d}/`} labelSize="sm" mono tone="success" fill="soft" show={s === 7} delay={0.2 + i * 0.15} />
      ))}
      {s === 7 &&
        ROWS.map((r, i) => (
          <Travel key={`r${i}`} path={[[400, 228 + i * 56], [510, FOLDER_Y[DATES.indexOf(r[1]!)]!]]} label={r[0]!} tone="info" absorb delay={0.8 + i * 0.35} duration={0.9} />
        ))}
      <Label x={500} y={640} size="sm" mono tone="accent" show={s === 7}>
        {'df.write.partitionBy("order_date").parquet("lake/orders/")'}
      </Label>

      {/* the trap: overwrite + partitionBy */}
      <Swimlane x={40} y={180} w={440} h={400} title="overwrite (default)" tone="danger" show={s === 8} />
      <Swimlane x={520} y={180} w={440} h={400} title="dynamic partition overwrite" tone="success" show={s === 8} />
      {DATES.map((d, i) => (
        <g key={`t${d}`}>
          <Box x={260} y={270 + i * 95} w={360} h={62} label={`order_date=${d}/`} labelSize="sm" mono tone={i === 2 ? 'info' : 'danger'} fill="soft" dashed={i < 2} show={s === 8} delay={0.2} />
          <Box x={740} y={270 + i * 95} w={360} h={62} label={`order_date=${d}/`} labelSize="sm" mono tone={i === 2 ? 'info' : 'success'} fill="soft" show={s === 8} delay={0.2} />
        </g>
      ))}
      <Label x={260} y={540} size="sm" tone="danger" show={s === 8} delay={0.6}>
        12-01 and 12-02 deleted
      </Label>
      <Label x={740} y={540} size="sm" tone="success" show={s === 8} delay={0.6}>
        only 12-03 replaced
      </Label>
      <Label x={500} y={640} size="sm" tone="ink" show={s === 8}>
        new data holds only 2026-12-03
      </Label>

      <Table
        x={100}
        y={190}
        columns={['mode', 'path already has data']}
        colW={[300, 500]}
        rowH={62}
        rows={[
          ['append', 'add new files'],
          ['overwrite', 'replace the data'],
          ['ignore', 'do nothing'],
          ['error (default)', 'fail the job'],
        ]}
        highlightRows={{ 3: 'accent' }}
        show={s >= 9}
      />
    </>
  );
}

export default defineChapter({
  title: 'Schemas, save modes and folders',
  steps: [
    { caption: 'Reading a CSV, Spark needs a **schema**: the column names and types. With no options, every column comes in as **text** (string).', duration: 8000 },
    { caption: '`inferSchema` makes Spark read the data an **extra time** to guess the types. It can guess wrong: the zip code `01234` looks like a number, so it becomes `1234`.', duration: 10000 },
    { caption: 'Best: **give the schema yourself**. No extra pass, no wrong guesses. Parquet files store their schema inside, so reading them needs no guessing at all.', duration: 9000 },
    { caption: 'Now writing. The path `lake/orders/` **already has two files**. The **save mode** decides what happens. `append` adds the new file next to the old ones, so rerunning the job writes the rows twice.', duration: 11500 },
    { caption: '`overwrite` deletes the old data and writes the new data in its place. Safe to rerun, but everything at that path is replaced.', duration: 8500 },
    { caption: '`ignore` sees that data exists and silently does nothing: the new data is **not written** and there is no error.', duration: 8000 },
    {
      caption: 'With **no mode** given, Spark uses the default, `error` (also called `errorifexists`): the job **fails** because the path already exists.',
      duration: 9000,
      checkpoint: {
        prompt: 'The path already has data and the write sets no save mode. What happens?',
        options: ['The new files are appended', 'The old data is overwritten', 'The job fails: the path already exists'],
        answer: 2,
        explanation: 'The default save mode is error (errorifexists), so Spark refuses to touch existing data unless you choose a mode.',
      },
    },
    { caption: '`partitionBy("order_date")` writes **one folder per value**, such as `order_date=2026-12-01/`. Each row goes to its date\'s folder, and queries filtering on the date read only matching folders.', duration: 11000 },
    { caption: 'The trap: `overwrite` with `partitionBy` replaces **the whole table** by default, even dates missing from the new data. **Dynamic partition overwrite** replaces only the dates present in the new data.', duration: 11500 },
    { caption: 'Interview answer: CSV columns are text unless you infer or, better, provide a schema. On write, append adds, overwrite replaces, ignore skips and error, the default, fails. partitionBy writes one folder per value.', duration: 11000 },
  ],
  Scene,
});
