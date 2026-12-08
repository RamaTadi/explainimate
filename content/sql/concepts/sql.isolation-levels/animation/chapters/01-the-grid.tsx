'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOTTOM = 722;
const GRID = { labelX: 60, top: 220, rowH: 58, colX: [480, 670, 860], cellW: 170, cellH: 44 };
const LEVELS = ['read uncommitted', 'read committed (default)', 'repeatable read', 'serializable'];
const ANOMS = ['dirty', 'non-repeatable', 'phantom'];
/** prevented[level][anomaly] by the SQL standard */
const PREVENTED = [
  [false, false, false],
  [true, false, false],
  [true, true, false],
  [true, true, true],
];
/** cells PostgreSQL makes stricter: [level, anomaly] */
const PG = [
  [0, 0],
  [2, 2],
];
const REPLAY_Y = 560;
const replayX = [190, 500, 810];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rowsShown = s === 0 ? 0 : Math.min(4, s);
  const pg = s >= 7;
  const replay = s === 5 || s === 6;
  const conflict = s === 8;
  const rowY = (i: number) => GRID.top + 50 + i * GRID.rowH;
  const focusRow = s >= 1 && s <= 4 ? s - 1 : s === 5 ? 1 : s === 6 ? 2 : s === 8 ? 2 : -1;

  const cell = (li: number, ai: number): { text: string; tone: Tone } => {
    const isPg = pg && PG.some(([l, a]) => l === li && a === ai);
    if (isPg) return { text: 'prevented*', tone: 'success' };
    return PREVENTED[li]![ai] ? { text: 'prevented', tone: 'success' } : { text: 'possible', tone: 'danger' };
  };

  return (
    <>
      <SceneTitle sub="how much interference a transaction accepts">The four isolation levels</SceneTitle>

      {ANOMS.map((a, i) => (
        <Label key={a} x={GRID.colX[i]!} y={GRID.top} size="sm" weight={650} tone="muted">
          {a}
        </Label>
      ))}
      {LEVELS.map((lv, li) => (
        <g key={lv}>
          <Label x={GRID.labelX} y={rowY(li)} anchor="start" size="sm" weight={650} tone={focusRow === li ? 'accent' : 'ink'} show={s >= 0}>
            {lv}
          </Label>
          {ANOMS.map((a, ai) => {
            const v = cell(li, ai);
            return <Box key={a} x={GRID.colX[ai]!} y={rowY(li)} w={GRID.cellW} h={GRID.cellH} label={v.text} labelSize="sm" tone={v.tone} fill="soft" show={li < rowsShown || s >= 4} opacity={focusRow === -1 || focusRow === li ? 1 : 0.4} />;
          })}
        </g>
      ))}
      <Label x={GRID.colX[2]! + GRID.cellW / 2} y={rowY(3) + 46} anchor="end" size="xs" tone="success" show={pg}>
        * PostgreSQL is stricter here
      </Label>

      {/* explanation of the focused level */}
      <Label x={500} y={REPLAY_Y + 40} size="sm" tone="muted" wrap={880} show={s === 0}>
        BEGIN ISOLATION LEVEL REPEATABLE READ;  chooses the level for one transaction
      </Label>
      <Label x={500} y={REPLAY_Y + 40} size="sm" tone="muted" wrap={880} show={s === 1}>
        no protection: even uncommitted changes can be seen
      </Label>
      <Label x={500} y={REPLAY_Y + 40} size="sm" tone="muted" wrap={880} show={s === 2}>
        each statement sees what was committed before that statement started
      </Label>
      <Label x={500} y={REPLAY_Y + 40} size="sm" tone="muted" wrap={880} show={s === 3}>
        the whole transaction reads one snapshot, taken at its first query
      </Label>
      <Label x={500} y={REPLAY_Y + 40} size="sm" tone="muted" wrap={880} show={s === 4}>
        same result as running the transactions one at a time
      </Label>

      {/* replay of a non-repeatable read */}
      <Label x={500} y={REPLAY_Y - 50} size="sm" weight={650} tone="accent" show={replay}>
        {s === 5 ? 'replay under read committed' : 'replay under repeatable read'}
      </Label>
      <Box x={replayX[0]!} y={REPLAY_Y} w={270} h={52} label="T2: read → 500" labelSize="sm" mono tone="info" fill="surface" show={replay} />
      <Box x={replayX[1]!} y={REPLAY_Y} w={270} h={52} label="T1: 400; COMMIT" labelSize="sm" mono show={replay} />
      <Box x={replayX[2]!} y={REPLAY_Y} w={270} h={52} label={s === 5 ? 'T2: read → 400' : 'T2: read → 500'} labelSize="sm" mono tone={s === 5 ? 'danger' : 'success'} fill="soft" show={replay} glow={s === 6} />
      <Arrow from={[replayX[0]! + 135, REPLAY_Y]} to={[replayX[1]! - 135, REPLAY_Y]} tone="faint" show={replay} trim={4} />
      <Arrow from={[replayX[1]! + 135, REPLAY_Y]} to={[replayX[2]! - 135, REPLAY_Y]} tone="faint" show={replay} trim={4} />
      <Label x={500} y={REPLAY_Y + 64} size="sm" tone={s === 5 ? 'danger' : 'success'} show={replay}>
        {s === 5 ? 'the second statement sees the new commit' : 'the snapshot is unchanged'}
      </Label>

      <Label x={500} y={REPLAY_Y + 20} size="sm" tone="success" wrap={880} show={s === 7}>
        PostgreSQL: read uncommitted acts as read committed; repeatable read also stops phantoms
      </Label>

      <Box x={replayX[0]! + 60} y={REPLAY_Y - 30} w={390} h={52} label="T1: set 400; COMMIT" labelSize="sm" mono show={conflict} />
      <Box x={replayX[2]! - 60} y={REPLAY_Y - 30} w={390} h={52} label="T2: set 450 → ✕" labelSize="sm" mono tone="danger" fill="soft" show={conflict} />
      <Label x={60} y={REPLAY_Y + 40} anchor="start" size="xs" mono weight={650} tone="danger" show={conflict}>
        ERROR:  could not serialize access due to concurrent update
      </Label>
      <Label x={60} y={REPLAY_Y + 80} anchor="start" size="sm" tone="muted" show={conflict}>
        the application catches this and retries the whole transaction
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 9}>
        stricter = fewer anomalies, but more waiting and retries
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Four levels, three anomalies',
  steps: [
    { caption: 'An **isolation level** decides how much interference from other transactions you accept. SQL defines four, weakest to strictest. You pick one per transaction, for example `BEGIN ISOLATION LEVEL REPEATABLE READ;`.', duration: 9000 },
    { caption: '**Read uncommitted**, the weakest: dirty, non-repeatable and phantom reads are all possible. You may even see changes that are later rolled back.', duration: 7500 },
    { caption: '**Read committed**: a statement sees only data committed **before it started**, so no dirty reads. But the next statement may see newer commits. This is PostgreSQL\'s default.', duration: 9000 },
    { caption: '**Repeatable read**: the whole transaction reads one **snapshot**, a frozen view of committed data taken at its first query. Rereading a row gives the same value. The standard still allows phantoms here.', duration: 9500 },
    { caption: '**Serializable**: the result is the same as if the transactions had run **one at a time**. All three anomalies are prevented; anything that would break that is stopped.', duration: 8500 },
    { caption: 'Replay the non-repeatable read under **read committed**: T2 reads 500, T1 commits 400, T2 reads again and gets **400**. Each statement looks at the latest commits.', duration: 8500 },
    {
      caption: 'The same timeline under **repeatable read**: T2\'s second read returns **500**. Its snapshot was taken at the first read, so T1\'s later commit is invisible until T2 finishes.',
      checkpoint: {
        prompt: 'Under REPEATABLE READ, T2 reads 500, then T1 commits 400. What does T2\'s second read return?',
        options: ['400', '500', 'An error'],
        answer: 1,
        explanation: 'Repeatable read uses one snapshot for the whole transaction, taken at its first query. Commits made after that are not visible to it.',
      },
      duration: 10000,
    },
    { caption: 'PostgreSQL is **stricter** than the standard table: its read uncommitted behaves like read committed (never a dirty read), and its repeatable read also prevents phantoms.', duration: 8500 },
    { caption: 'The cost. Under repeatable read, T1 commits a change to Asha after T2\'s snapshot; when T2 tries to update the same row, PostgreSQL refuses rather than overwrite. T2 fails and the application must **retry** it.', duration: 10500 },
    { caption: 'Interview line: the four levels prevent progressively more anomalies at the cost of waiting and retries; PostgreSQL defaults to read committed. Judgment: stricter is not automatically better. Choose by what must stay correct, and always pair strict levels with a **retry loop**.', duration: 11000 },
  ],
  Scene,
});
