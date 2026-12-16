'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   data files info · log entries accent · writes in flight warning
 *   reader ink · wrong results / crashes danger · correct results success
 */

const FOLDER = { x: 40, y: 150, w: 540, h: 360 };
const LOG = { x: 610, y: 150, w: 350, h: 360 };
const px = (i: number) => 110 + (i % 4) * 130;
const py = (i: number) => 280 + Math.floor(i / 4) * 80;
const READER: Point = [110, 620];
const JOB: Point = [880, 620];
const logY = (v: number) => 270 + v * 76;

type FileState = 'live' | 'pending' | 'orphan' | 'old';
/** Which files exist at each step, and how they look. Index = file number - 1. */
function files(s: number): FileState[] {
  if (s === 0) return ['live', 'live'];
  if (s === 1) return ['live', 'live', 'live', 'live'];
  if (s === 2) return ['live', 'live'];
  if (s === 3) return ['live', 'live', 'live', 'live', 'live'];
  if (s === 4) return ['live', 'live', 'live', 'live', 'live', 'orphan', 'orphan'];
  if (s === 5) return ['live', 'live', 'old', 'old', 'old'];
  return [];
}
const LOGS: Record<number, string[]> = { 2: ['v0: add part-1, 2'], 3: ['v0: add part-1, 2', 'v1: add part-3, 4, 5'], 4: ['v0: add part-1, 2', 'v1: add part-3, 4, 5'], 5: ['v0: add part-1, 2', 'v1: add part-3, 4, 5'] };
const SEES: Record<number, [string, 'success' | 'danger']> = { 0: ['200 rows', 'success'], 1: ['400 rows ?!', 'danger'], 2: ['v0: 200 rows', 'success'], 3: ['v1: 500 rows', 'success'], 4: ['v1: 500 rows', 'success'], 5: ['as of v0: 200', 'success'] };

const SQL = `SELECT COUNT(*) FROM orders VERSION AS OF 0;  -- 200
SELECT COUNT(*) FROM orders;                   -- 500`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const fs = files(s);
  const logs = LOGS[s] ?? [];
  const withLog = s >= 2 && s <= 5;
  const sees = SEES[s];

  return (
    <>
      <SceneTitle sub="a folder of Parquet files, plus a log that says which files are the table">Open table formats</SceneTitle>

      {/* the data folder */}
      <Swimlane {...FOLDER} title="orders/" sub={withLog ? 'Parquet data files' : 'table = every file in here'} tone="info" active={s <= 1} show={s <= 5} />
      {fs.map((st, i) => (
        <Box
          key={`p-${i}`}
          x={px(i)}
          y={py(i)}
          w={116}
          h={56}
          label={`part-${i + 1}`}
          mono
          labelSize="xs"
          tone={st === 'orphan' ? 'danger' : st === 'old' ? 'faint' : s === 1 && i >= 2 ? 'danger' : s === 5 ? 'accent' : 'info'}
          fill="surface"
          dashed={st === 'orphan'}
          opacity={st === 'old' ? 0.35 : 1}
          delay={(s === 1 && i >= 2) || (s === 3 && i >= 2) || (s === 4 && i >= 5) ? 0.6 + (i - 2) * 0.4 : 0}
        />
      ))}
      <Label x={px(4) + 90} y={py(4)} size="xs" tone="danger" show={s === 1} delay={1.8}>
        part-5 never written
      </Label>
      <Label x={(px(5) + px(6)) / 2} y={py(5) + 50} size="xs" tone="danger" show={s === 4} delay={2.2}>
        orphans: no log entry lists them
      </Label>

      {/* the log */}
      <Swimlane {...LOG} title="_delta_log/" sub="the log: one entry per version" tone="accent" active={s === 3 || s === 5} show={withLog} />
      {logs.map((l, v) => (
        <Box key={`v${v}`} x={LOG.x + LOG.w / 2} y={logY(v)} w={310} h={56} label={l} mono labelSize="xs" tone="accent" fill={s === 5 && v === 0 ? 'soft' : 'surface'} glow={(s === 3 && v === 1) || (s === 5 && v === 0)} delay={s === 3 && v === 1 ? 2.2 : 0} opacity={s === 5 && v === 1 ? 0.4 : 1} />
      ))}
      <Box x={LOG.x + LOG.w / 2} y={logY(2)} w={310} h={56} label="v2: never written" mono labelSize="xs" tone="danger" fill="surface" dashed show={s === 4} delay={2} />

      {/* the writing job */}
      <NetNode kind="server" x={JOB[0]} y={JOB[1]} size={70} label="write job" tone={s === 1 || s === 4 ? 'danger' : 'ink'} show={s === 1 || s === 3 || s === 4} />
      {s === 1 && [2, 3].map((i) => <Travel key={`w1-${i}`} path={[[JOB[0] - 40, JOB[1] - 20], [px(i), JOB[1] - 20], [px(i), py(i) + 30]]} label="write" delay={0.2 + (i - 2) * 0.4} duration={1} absorb />)}
      {s === 3 && [2, 3, 4].map((i) => <Travel key={`w3-${i}`} path={[[JOB[0] - 40, JOB[1] - 20], [px(i), JOB[1] - 20], [px(i), py(i) + 30]]} label="write" delay={0.2 + (i - 2) * 0.4} duration={1} absorb />)}
      {s === 3 && <Travel key="commit" path={[[JOB[0], JOB[1] - 40], [JOB[0], logY(1) + 30]]} label="commit" tone="accent" delay={1.6} duration={0.7} absorb glow />}
      {s === 4 && [5, 6].map((i) => <Travel key={`w4-${i}`} path={[[JOB[0] - 40, JOB[1] - 20], [px(i), JOB[1] - 20], [px(i), py(i) + 30]]} label="write" delay={0.2 + (i - 5) * 0.4} duration={1} absorb />)}
      <Label x={JOB[0]} y={JOB[1] + 105} size="sm" tone="danger" show={s === 1 || s === 4} delay={s === 1 ? 1.6 : 1.8}>
        crash!
      </Label>

      {/* the reader */}
      <NetNode kind="client" x={READER[0]} y={READER[1]} size={70} label="reader" tone="ink" show={s <= 4} />
      {sees && <Box key={`sees-${s}`} x={READER[0] + 230} y={READER[1] - 10} w={260} h={60} label={sees[0]} mono labelSize="sm" tone={sees[1]} fill="soft" show={s <= 4} delay={s === 1 ? 1.9 : s === 3 ? 2.6 : s === 4 ? 2.4 : 0.4} glow={s === 1} glowTone="danger" />}
      <Label x={READER[0] + 230} y={READER[1] + 50} size="xs" tone="faint" show={s <= 4}>
        100 rows per file (illustrative)
      </Label>

      {/* time travel */}
      <CodeBlock x={40} y={560} w={920} lang="sql" code={SQL} highlight={[1]} show={s === 5} delay={0.4} />

      {/* the three formats */}
      <Table
        x={60}
        y={180}
        columns={['format', 'how it records versions']}
        colW={[260, 620]}
        rowH={62}
        rows={[
          ['Delta Lake', 'a log of numbered commit files'],
          ['Apache Iceberg', 'metadata files pointing to snapshots'],
          ['Apache Hudi', 'a timeline of commits'],
        ]}
        show={s === 6}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.4}>
        Same idea in all three: Parquet data files plus a log that says which files are the table.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A log of which files are the table',
  steps: [
    { caption: 'Without a table format, a Parquet "table" is just a folder, and the rule is "**every file in here** is the table". Two files of 100 rows: the reader counts 200.', duration: 8500 },
    { caption: 'A job adds three files and **crashes** after writing two. The reader now counts 400 rows: neither the old 200 nor the new 500. A plain folder shows half-finished changes.', duration: 9500 },
    { caption: 'A **table format** keeps the same Parquet files and adds a **log** next to them. Each entry records which files make up one version. Readers open the newest entry and read **only the files it lists**.', duration: 11000 },
    { caption: 'Writing now has two stages. First the job writes its new files, which nobody reads yet. Then it **commits**: one new log entry, "v1: add part-3, 4, 5". At that single moment the reader sees all 500 rows.', duration: 11500 },
    {
      caption: 'The next job writes part-6 and part-7, then crashes before writing entry v2. No log entry lists them, so they are **orphans**: readers still see v1, and a cleanup job deletes them later.',
      duration: 11000,
      checkpoint: {
        prompt: 'A job writes part-6 and part-7, then crashes before writing log entry v2. What does a reader see?',
        options: ['v1: 500 rows', '700 rows, including the new files'],
        answer: 0,
        explanation: 'Readers only read files listed by the newest log entry. Without v2 the new files are invisible: the change happened all at once or not at all.',
      },
    },
    { caption: 'Old log entries are kept, so you can read the table **as of an earlier version**: version 0 lists only part-1 and part-2, 200 rows. This is **time travel**, used for audits, debugging and undoing a bad load.', duration: 11000 },
    { caption: 'Delta Lake, Apache Iceberg and Apache Hudi store the log differently, but share the idea. Interview answer: a table format adds a log over Parquet files, so commits are atomic, crashed writes stay invisible, and old versions stay readable.', duration: 12000 },
  ],
  Scene,
});
