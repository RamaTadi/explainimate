'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   table root ink · dt level info · region level success · data file warning
 *   the folders a query opens accent · wrong data danger
 */

const PATH = 'sales/dt=2026-12-01/region=EU/part-0.parquet';
const SEGS: { text: string; tag: string; tone: Tone; w: number }[] = [
  { text: 'sales/', tag: 'table', tone: 'ink', w: 140 },
  { text: 'dt=2026-12-01/', tag: 'column dt', tone: 'info', w: 270 },
  { text: 'region=EU/', tag: 'column region', tone: 'success', w: 200 },
  { text: 'part-0.parquet', tag: 'data file', tone: 'warning', w: 260 },
];
const segX = (i: number) => 50 + SEGS.slice(0, i).reduce((a, g) => a + g.w + 20, 0) + SEGS[i]!.w / 2;

const ROOT: Point = [120, 430];
const DT: { id: string; label: string; at: Point }[] = [
  { id: 'd1', label: 'dt=2026-12-01/', at: [400, 310] },
  { id: 'd2', label: 'dt=2026-12-02/', at: [400, 550] },
];
const LEAF: { id: string; dt: string; label: string; at: Point }[] = [
  { id: 'd1eu', dt: 'd1', label: 'region=EU/', at: [770, 250] },
  { id: 'd1us', dt: 'd1', label: 'region=US/', at: [770, 370] },
  { id: 'd2eu', dt: 'd2', label: 'region=EU/', at: [770, 490] },
  { id: 'd2us', dt: 'd2', label: 'region=US/', at: [770, 610] },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tree = s >= 3 && s <= 6;
  const lit: string[] = s === 4 ? ['d2', 'd2eu'] : s === 5 ? ['d1', 'd2', 'd1eu', 'd2eu'] : [];
  const leafOn = (id: string) => lit.includes(id);
  const dimLeaf = (id: string) => (s === 4 || s === 5) && !leafOn(id);
  const query = s === 4 ? "WHERE dt = '2026-12-02' AND region = 'EU'" : s === 5 ? "WHERE region = 'EU'" : '';

  return (
    <>
      <SceneTitle sub="every folder is named column=value">A Hive-style path</SceneTitle>

      {/* the path, and its segments */}
      <Label x={500} y={200} size="md" mono show={s <= 2}>
        {PATH}
      </Label>
      {SEGS.map((g, i) => (
        <Box key={g.text} x={segX(i)} y={320} w={g.w} h={60} label={g.text} mono labelSize="sm" tone={g.tone} fill="soft" tag={g.tag} show={s >= 1 && s <= 2} delay={s === 1 ? 0.4 + i * 0.4 : 0} />
      ))}

      {/* readers rebuild dt and region from the names */}
      <Table x={130} y={460} label="rows read from part-0.parquet" columns={['order_id', 'amount', 'dt', 'region']} colW={[150, 130, 230, 150]} rowH={50} rows={[[101, 40, '2026-12-01', 'EU'], [102, 25, '2026-12-01', 'EU']]} highlightCols={{ 2: 'info', 3: 'success' }} show={s === 2} delay={0.3} />
      <Label x={500} y={660} size="sm" tone="muted" wrap={860} show={s === 2} delay={1.2}>
        dt and region are added from the folder names; the file need not store them
      </Label>

      {/* the tree: two days × two regions */}
      <Label x={60} y={170} anchor="start" size="sm" mono tone="accent" show={tree && !!query}>
        {query}
      </Label>
      <Box x={ROOT[0]} y={ROOT[1]} w={140} h={60} label="sales/" mono labelSize="sm" show={tree} />
      {DT.map((d) => (
        <Box key={d.id} x={d.at[0]} y={d.at[1]} w={270} h={60} label={d.label} mono labelSize="sm" tone={leafOn(d.id) ? 'accent' : 'info'} fill="soft" glow={s === 5 && leafOn(d.id)} opacity={dimLeaf(d.id) ? 0.3 : 1} show={tree} delay={s === 3 ? 0.3 : 0} />
      ))}
      {DT.map((d) => (
        <Arrow key={`a${d.id}`} from={[ROOT[0] + 70, ROOT[1]]} to={[d.at[0] - 135, d.at[1]]} tone={leafOn(d.id) ? 'accent' : 'faint'} show={tree} delay={s === 3 ? 0.3 : 0} />
      ))}
      {LEAF.map((l) => {
        const bad = s === 6 && l.id === 'd1eu';
        return (
          <Box key={l.id} x={l.at[0]} y={l.at[1]} w={220} h={70} label={l.label} sub={bad ? '3 Dec rows!' : 'part-0.parquet'} mono labelSize="sm" tone={bad ? 'danger' : leafOn(l.id) ? 'accent' : 'success'} fill="soft" glow={s === 4 && leafOn(l.id)} opacity={dimLeaf(l.id) ? 0.3 : 1} show={tree} delay={s === 3 ? 0.8 : 0} />
        );
      })}
      {LEAF.map((l) => {
        const dt = DT.find((d) => d.id === l.dt)!;
        return <Arrow key={`a${l.id}`} from={[dt.at[0] + 135, dt.at[1]]} to={[l.at[0] - 110, l.at[1]]} tone={leafOn(l.id) ? 'accent' : 'faint'} show={tree} delay={s === 3 ? 0.8 : 0} />;
      })}
      <Label x={120} y={540} size="sm" tone="accent" wrap={200} show={s === 4} delay={1}>
        1 of 4 folders opened
      </Label>
      <Label x={120} y={540} size="sm" tone="accent" wrap={200} show={s === 5} delay={1}>
        2 of 4, but every dt folder listed
      </Label>

      {/* the folder name is the data */}
      <Label x={60} y={170} anchor="start" size="sm" tone="danger" show={s === 6}>
        a file of 3 Dec rows copied into dt=2026-12-01/
      </Label>
      <Label x={120} y={540} size="sm" tone="danger" wrap={200} show={s === 6} delay={1}>
        read as 1 Dec: no error
      </Label>

      {/* summary */}
      <Table
        x={60}
        y={190}
        columns={['rule', '']}
        colW={[260, 620]}
        rowH={66}
        rows={[
          ['naming', 'one level per column: column=value/'],
          ['reading', 'names become columns on every row'],
          ['skipping', 'folders that cannot match are not opened'],
          ['order', 'most-filtered column first'],
          ['care', 'the folder name is the data'],
        ]}
        highlightRows={{ 2: 'accent', 4: 'danger' }}
        show={s === 7}
      />
    </>
  );
}

export default defineChapter({
  title: 'Reading a partition path',
  steps: [
    { caption: 'A path from a partitioned table. It looks like one long string, but every part between slashes has a job. Read it left to right.', duration: 8000 },
    { caption: '`sales/` is the table\'s root folder. `dt=2026-12-01/` holds only rows whose `dt`, the sale date, is 2026-12-01. `region=EU/` inside it holds that day\'s EU rows. Then a data file. Each folder is named **column=value**: this is **Hive-style** naming.', duration: 13000 },
    { caption: 'When a tool reads this file, it parses the folder names and adds `dt` and `region` to every row. The file itself usually does not store them: the path does.', duration: 10000 },
    { caption: 'Each partition column adds one folder level, nested in a fixed order: here `dt` first, then `region`. Two days and two regions give four leaf folders, one per combination.', duration: 10500 },
    {
      caption: 'A query for `dt = \'2026-12-02\' AND region = \'EU\'` follows the names: only one leaf folder can match. The other three are never opened.',
      duration: 10000,
      checkpoint: {
        prompt: 'Folders: 2 days × 2 regions. How many leaf folders does WHERE dt = \'2026-12-02\' AND region = \'EU\' open?',
        options: ['All 4', '2: both EU folders', '1: dt=2026-12-02/region=EU/'],
        answer: 2,
        explanation: 'Both values are in the folder names, so only one path can match. Skipping the rest by name is partition pruning.',
      },
    },
    { caption: 'A filter on only `region` still works, but the reader must list every `dt` folder to find the EU folders inside. With a year of days, that is 365 listings. Put the column most queries filter on first.', duration: 12000 },
    { caption: '**The folder name is the data.** A file of 3 December rows copied by hand into `dt=2026-12-01/` is read as 1 December, with no error. Likewise `dt=2026-12-1` and `dt=2026-12-01` would be two different partitions.', duration: 12500 },
    { caption: 'The interview answer: a Hive-style layout nests one folder per partition column, named `column=value`. Readers turn the names back into columns and skip folders that cannot match, so the names must be right and consistent.', duration: 11500 },
  ],
  Scene,
});
