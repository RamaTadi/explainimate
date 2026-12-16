'use client';
import { Box, CodeBlock, Label, Meter, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   leader accent · workers info · data rows ink · plan and partial results in flight warning
 *   final answer success · skew (the overloaded worker) danger
 */

const ROWS = [
  ['N', 10], ['S', 5], ['N', 20],
  ['S', 15], ['N', 5], ['S', 10],
  ['N', 30], ['S', 20], ['N', 5],
] as const;
const PARTIAL = ['N30 S5', 'N5 S25', 'N35 S20'];

const WX = [180, 500, 820];
const WY = 490;
const LEADER: Point = [790, 205];
const SKEW_HOME = [0, 2, 2, 1, 2, 2, 2, 2, 2];

function rowPos(s: number, i: number): [number, number] {
  if (s === 0) return [500 + (i - 4) * 92, 470];
  if (s < 5) return [WX[Math.floor(i / 3)]! + ((i % 3) - 1) * 84, WY - 40];
  const w = SKEW_HOME[i]!;
  const k = SKEW_HOME.slice(0, i).filter((h) => h === w).length;
  if (w < 2) return [WX[w]!, WY - 40];
  return k < 4 ? [WX[2]! + (k - 1.5) * 68, WY - 50] : [WX[2]! + (k - 5) * 68, WY];
}

const down = (x: number): Point[] => [[LEADER[0], LEADER[1] + 40], [LEADER[0], 320], [x, 320], [x, WY - 115]];
const up = (x: number): Point[] => [[x, WY - 115], [x, 320], [LEADER[0], 320], [LEADER[0], LEADER[1] + 40]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cluster = s >= 1 && s <= 5;
  const skew = s === 5;

  return (
    <>
      <SceneTitle sub="massively parallel processing: split, scan, merge">MPP warehouse</SceneTitle>

      {/* step 0: one machine reads everything */}
      <Box x={500} y={470} w={900} h={190} tone="ink" fill="none" dashed show={s === 0}>
        <Label y={-70} size="sm" weight={650} tone="muted">one machine: reads all 9 rows, one after another</Label>
      </Box>
      <Meter x={160} y={600} w={680} value={1} tone="danger" label="scan time (illustrative)" valueLabel="9 units" duration={4.5} show={s === 0} delay={0.3} />

      {/* leader */}
      <Box x={LEADER[0]} y={LEADER[1]} w={280} h={80} label="leader" sub="plans · merges" tone="accent" fill="soft" glow={s === 4} show={cluster} />

      {/* the query */}
      <CodeBlock x={40} y={135} w={520} lang="sql" code={'SELECT region, SUM(amount)\nFROM sales\nGROUP BY region;'} highlight={s === 3 ? [1] : []} show={s >= 2 && s <= 3} />

      {/* workers */}
      {WX.map((x, w) => {
        const hot = skew && w === 2;
        const tone: Tone = hot ? 'danger' : 'info';
        const scanning = s === 3 || skew;
        const dur = skew ? (w === 2 ? 4.9 : 0.7) : 2.1;
        return (
          <g key={w}>
            <Box x={x} y={WY} w={300} h={230} tone={tone} fill="soft" show={cluster} delay={s === 1 ? w * 0.15 : 0}>
              <Label y={-92} size="sm" weight={650} tone={tone}>{`worker ${w + 1}`}</Label>
            </Box>
            <Label x={x} y={WY + 15} size="sm" mono tone="warning" show={s === 3} delay={2.3}>
              {PARTIAL[w]!}
            </Label>
            <Meter x={x - 120} y={WY + 80} w={240} value={1} tone={tone} label="scan" valueLabel={skew ? (w === 2 ? '7 rows' : '1 row') : '3 rows'} duration={dur} show={scanning} delay={0.3} />
          </g>
        );
      })}

      {/* the nine rows: keyed, so they move from one machine into slices */}
      {ROWS.map(([r, a], i) => {
        const [x, y] = rowPos(s, i);
        return <Box key={i} x={x} y={y} w={skew ? 62 : 68} h={40} label={`${r}${a}`} labelSize="sm" mono tone={skew && SKEW_HOME[i] === 2 ? 'danger' : 'ink'} fill="surface" show={s <= 5} delay={s === 0 ? i * 0.06 : s === 1 ? 0.4 : 0} />;
      })}

      {/* plan goes down, partials come up */}
      {s === 2 && WX.map((x, w) => <Travel key={`plan${w}`} path={down(x)} label="plan" tone="warning" absorb delay={0.4 + w * 0.15} />)}
      {s === 4 && WX.map((x, w) => <Travel key={`part${w}`} path={up(x)} label={PARTIAL[w]} tone="warning" absorb delay={w * 0.2} />)}

      {/* merged answer */}
      <Table x={60} y={180} label="leader adds the partials" columns={['region', 'SUM(amount)']} colW={[150, 230]} rowH={50} rows={[['N', '30+5+35 = 70'], ['S', '5+25+20 = 50']]} highlightRows={{ 0: 'success', 1: 'success' }} show={s === 4} delay={1.6} />

      {/* skew */}
      <Label x={330} y={200} size="sm" tone="danger" wrap={520} show={skew} delay={1.2}>
        workers 1 and 2 finish, then wait: the answer comes when the slowest worker is done
      </Label>

      {/* summary */}
      <Table
        x={80}
        y={180}
        columns={['step', 'who', 'what']}
        colW={[100, 220, 520]}
        rowH={64}
        rows={[
          ['1', 'leader', 'plans the query, sends it out'],
          ['2', 'every worker', 'scans its own slice, in parallel'],
          ['3', 'every worker', 'sends back a small partial result'],
          ['4', 'leader', 'merges partials into the answer'],
        ]}
        highlightRows={{ 1: 'info' }}
        show={s === 6}
      />
      <Label x={500} y={560} size="sm" tone="danger" wrap={840} show={s === 6} delay={0.4}>
        as fast as the slowest worker: spread rows evenly
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Split, scan, merge',
  steps: [
    { caption: 'One machine holding the whole `sales` table must read every row itself, one after another. Double the table and the query takes twice as long.', duration: 8500 },
    { caption: 'An **MPP** (massively parallel processing) warehouse splits the table into **slices** on many **worker** machines, each with its own processors and disk. A **leader** machine coordinates them.', duration: 10000 },
    { caption: 'A query arrives at the leader. It turns the SQL into a **plan** and sends the same plan to every worker.', duration: 8000 },
    { caption: 'All three workers scan their own three rows **at the same time** and each computes a **partial result**: the sum per region for its slice only. Worker 1 finds N 30 and S 5.', duration: 10500 },
    {
      caption: 'Workers send only those few numbers, not their rows, to the leader. It adds them up: N = 30 + 5 + 35 = **70**, S = 5 + 25 + 20 = **50**. Three workers, about a third of the scan time.',
      duration: 11000,
      checkpoint: {
        prompt: 'Each worker has its partial sums per region. What does the leader do to get the final answer?',
        options: ['Re-reads all 9 rows itself', 'Adds the partial sums for each region', 'Takes the largest partial sum'],
        answer: 1,
        explanation: 'A sum of sums is the total. The leader only merges a few small numbers; the heavy reading already happened in parallel.',
      },
    },
    { caption: 'Now the rows are spread unevenly, called **skew**: worker 3 holds 7 of the 9 rows. Workers 1 and 2 finish fast and wait. The query is only as fast as the **slowest worker**, so tables are spread evenly by a distribution key.', duration: 12000 },
    { caption: 'The interview answer: an MPP warehouse spreads each table over many workers. The leader plans, every worker processes its own slice in parallel and returns a partial result, and the leader merges them. Even distribution keeps every worker busy.', duration: 11000 },
  ],
  Scene,
});
