'use client';
import { Box, CodeBlock, Label, NetNode, Pointer, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   commit log / snapshots info · data files ink · reader (what a query sees) accent
 *   writer and anything in flight warning · crash, orphans, expired danger
 */

const LOG_X = 170;
const VER_Y = [250, 360, 470];
const VERSIONS = [
  { v: 'v0', files: 'a · b' },
  { v: 'v1', files: 'a · b · c' },
  { v: 'v2', files: 'a · c · d' },
];

type FileDef = { id: string; x: number; y: number; from: number; orphan?: boolean };
const FILES: FileDef[] = [
  { id: 'a', x: 545, y: 250, from: 0 },
  { id: 'b', x: 705, y: 250, from: 0 },
  { id: 'c', x: 865, y: 250, from: 1 },
  { id: 'x', x: 545, y: 370, from: 3, orphan: true },
  { id: 'y', x: 705, y: 370, from: 3, orphan: true },
  { id: 'd', x: 865, y: 370, from: 4 },
];

const WRITER: Point = [860, 640];
/** Files each step's reader sees. */
const READS: Record<number, string[]> = { 0: ['a', 'b'], 2: ['a', 'b', 'c'], 6: [] };
/** The version the "latest" pointer names, by step. */
const LATEST: Record<number, number> = { 0: 0, 2: 1, 4: 2 };

const toFile = (f: FileDef): Point[] => [[WRITER[0] - 40, WRITER[1] - 50], [f.x, f.y + 40]];
const toLog = (i: number): Point[] => [[WRITER[0] - 50, WRITER[1]], [395, WRITER[1]], [395, VER_Y[i]!], [300, VER_Y[i]!]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const latest = c.pick(LATEST);
  const reads = c.pick(READS);
  const cleaned = s >= 6;

  return (
    <>
      <SceneTitle sub="immutable files + a log of snapshots">Snapshots and atomic commits</SceneTitle>

      {/* the commit log: one entry per version, each listing its files */}
      <Swimlane x={40} y={130} w={300} h={420} title="commit log" sub="one entry per version" tone="info" active={s === 2 || s === 4} focusDelay={1.4} show={diagram} />
      {VERSIONS.map((v, i) => {
        const committed = i === 0 || (i === 1 && s >= 2) || (i === 2 && s >= 4);
        const expired = cleaned && i < 2;
        const tone: Tone = expired ? 'danger' : s === 5 && i === 1 ? 'accent' : 'info';
        return (
          <Box
            key={v.v}
            x={LOG_X}
            y={VER_Y[i]}
            w={240}
            h={84}
            label={v.v}
            sub={expired ? 'expired' : v.files}
            mono
            tone={tone}
            fill="soft"
            dashed={expired}
            glow={(s === 2 && i === 1) || (s === 4 && i === 2)}
            glowTone="info"
            show={diagram && committed}
            delay={(s === 2 && i === 1) || (s === 4 && i === 2) ? 1.4 : 0}
          />
        );
      })}
      <Pointer x={296} y={VER_Y[latest]} dir="left" length={30} label="latest" tone="info" show={diagram && s !== 5} delay={s === 2 || s === 4 ? 1.5 : 0} />
      <Pointer x={296} y={VER_Y[1]} dir="left" length={30} label="as of" tone="accent" show={s === 5 || s === 6} />

      {/* data files: written once, never edited in place */}
      <Swimlane x={450} y={130} w={510} h={420} title="data files" sub="written once, never edited" tone="muted" show={diagram} />
      {FILES.map((f) => {
        const written = s >= f.from && !(cleaned && (f.orphan || f.id === 'b'));
        const pending = (f.id === 'c' && s === 1) || f.orphan;
        const read = reads.includes(f.id);
        const tone: Tone = f.orphan ? 'danger' : read ? 'accent' : 'ink';
        const justWritten = s === f.from && s > 0;
        return (
          <Box
            key={f.id}
            x={f.x}
            y={f.y}
            w={146}
            h={60}
            label={`${f.id}.parquet`}
            labelSize="sm"
            mono
            tone={tone}
            fill={read ? 'soft' : 'surface'}
            dashed={pending}
            tag={f.orphan ? 'orphan' : f.id === 'c' && s === 1 ? 'not listed yet' : undefined}
            glow={s === 5 && f.id === 'b'}
            show={diagram && written}
            delay={justWritten ? 1.1 : 0}
          />
        );
      })}
      <Label x={705} y={490} size="sm" tone="accent" wrap={460} show={s === 5} delay={0.6}>
        b is still on disk: v2 no longer lists it
      </Label>
      <Label x={705} y={490} size="sm" tone="danger" wrap={460} show={s === 6} delay={0.3}>
        cleanup deleted b, x and y
      </Label>

      {/* the writer and what it sends */}
      <NetNode kind="function" x={WRITER[0]} y={WRITER[1]} size={74} label={s === 3 ? 'writer crashed' : 'writer'} tone={s === 3 ? 'danger' : 'warning'} glow={s === 3} show={s >= 1 && s <= 4} />
      {s === 1 && <Travel key="c" path={toFile(FILES[2]!)} label="c" absorb tone="warning" />}
      {s === 2 && <Travel key="v1" path={toLog(1)} label="v1" absorb tone="info" />}
      {s === 3 && <Travel key="x" path={toFile(FILES[3]!)} label="x" absorb tone="warning" />}
      {s === 3 && <Travel key="y" path={toFile(FILES[4]!)} label="y" absorb tone="warning" delay={0.3} />}
      {s === 4 && <Travel key="d" path={toFile(FILES[5]!)} label="d" absorb tone="warning" />}
      {s === 4 && <Travel key="v2" path={toLog(2)} label="v2" absorb tone="info" delay={1.2} />}

      {/* the reader */}
      <Box x={560} y={640} w={320} h={84} labelSize="sm" label={s === 4 ? 'query pinned to v1' : 'reader'} sub={`reads ${reads.join(' · ')}`} mono tone="accent" fill="soft" show={s <= 4 && reads.length > 0} />

      {/* time travel */}
      <CodeBlock x={420} y={590} w={540} lang="sql" code={'SELECT COUNT(*) FROM orders\nVERSION AS OF 1;'} highlight={[2]} show={s === 5 || s === 6} />
      <Label x={690} y={725} size="sm" tone="danger" show={s === 6} delay={0.6}>
        error: version 1 no longer available
      </Label>

      {/* summary */}
      <Table
        x={60}
        y={180}
        columns={['guarantee', 'how the table format gets it']}
        colW={[230, 650]}
        rowH={66}
        rows={[
          ['atomic', 'commit = one new log entry, all or nothing'],
          ['isolated', 'a query reads one snapshot to the end'],
          ['time travel', 'old files kept until cleanup'],
        ]}
        highlightRows={{ 0: 'info', 1: 'accent', 2: 'warning' }}
        show={s === 7}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s === 7} delay={0.4}>
        Data files never change; only the log moves forward.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Snapshots and atomic commits',
  steps: [
    { caption: 'A table-format table is two things: **data files** that are written once and never edited, and a **commit log**. Entry v0 says "the table is files a and b". A reader asks the log for the latest version and reads exactly those files.', duration: 11000 },
    { caption: 'A writer appends rows. It first writes a new file, `c.parquet`. No snapshot lists it yet, so every reader still sees only a and b.', duration: 8500 },
    { caption: 'Then the writer **commits**: it adds one log entry, v1 = a, b, c. Adding that one entry is all or nothing. The moment it lands, `latest` points to v1 and readers see the new rows.', duration: 10000 },
    {
      caption: 'A second writer writes files x and y, then crashes before committing. No log entry lists x or y, so readers keep seeing v1. The stray files are **orphans** that a cleanup job deletes later.',
      duration: 11000,
      checkpoint: {
        prompt: 'A second writer writes two new files, then crashes before adding its log entry. What do readers see?',
        options: ['Half of its rows', 'Its new files, flagged as errors', 'Exactly v1, as if the write never started'],
        answer: 2,
        explanation: 'Readers only read files a committed snapshot lists. Without the commit, the new files are invisible: the write is all or nothing.',
      },
    },
    { caption: 'A long query starts on v1. Meanwhile a bad load commits v2, replacing b with d. The query keeps reading a, b, c to the end: it never sees a mix of versions. This is **snapshot isolation**.', duration: 11000 },
    { caption: '**Time travel**: `VERSION AS OF 1` reads the files v1 lists. File b is still on disk even though v2 dropped it, because commits never delete files. Use it to debug, audit or roll back a bad load.', duration: 11000 },
    { caption: 'Old files cost storage, so a cleanup job (vacuum or snapshot expiry) deletes files no recent snapshot needs. After it runs, v0 and v1 are gone for good: time travel lasts only as long as the retention period.', duration: 11000 },
    { caption: 'The interview answer: immutable data files plus a log of snapshots. A commit is one atomic log entry, a query reads one snapshot, and kept old files give time travel until cleanup.', duration: 9000 },
  ],
  Scene,
});
