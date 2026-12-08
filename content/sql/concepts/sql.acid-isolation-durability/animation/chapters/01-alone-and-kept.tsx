'use client';
import { Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOTTOM = 722;
const LANE = { t1: 200, t2: 540, w: 300, h: 44, top: 340, gap: 58 };
const TBL = { x: 712, y: 340, rowH: 44 };
const LETTERS = [
  { k: 'A', word: 'Atomicity' },
  { k: 'C', word: 'Consistency' },
  { k: 'I', word: 'Isolation' },
  { k: 'D', word: 'Durability' },
];

function Stmt({ lane, row, text, tone = 'ink', show = true, glow = false }: { lane: 1 | 2; row: number; text: string; tone?: Tone; show?: boolean; glow?: boolean }) {
  return (
    <Box x={lane === 1 ? LANE.t1 : LANE.t2} y={LANE.top + row * LANE.gap} w={LANE.w} h={LANE.h} label={text} labelSize="sm" mono tone={tone} fill={tone === 'ink' ? 'surface' : 'soft'} show={show} glow={glow} />
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const durable = s >= 5;
  const crashed = s === 5;
  const asha = s === 0 ? 500 : s === 5 ? '' : s >= 3 ? 400 : 500;
  const letterTone = (i: number): Tone => {
    if (i < 2) return 'faint';
    if (s === 0) return 'accent';
    if (i === 2) return s >= 1 && s <= 4 ? 'accent' : 'ink';
    return durable ? 'accent' : 'ink';
  };
  const tblTint: Record<number, Tone> = s === 2 ? { 0: 'info' } : s === 3 ? { 0: 'success' } : s >= 6 ? { 0: 'success' } : {};

  return (
    <>
      <SceneTitle sub="the I and the D of ACID">Isolation and durability</SceneTitle>

      {LETTERS.map((l, i) => (
        <Box key={l.k} x={130 + i * 247} y={175} w={220} h={60} label={l.word} labelSize="sm" tone={letterTone(i)} fill={letterTone(i) === 'accent' ? 'soft' : 'surface'} opacity={i < 2 ? 0.45 : 1} />
      ))}

      {/* two sessions, time runs downward */}
      <Label x={LANE.t1} y={272} size="sm" weight={650} show={s >= 1 && !durable}>
        T1: changes Asha
      </Label>
      <Label x={LANE.t2} y={272} size="sm" weight={650} tone="info" show={s >= 1 && !durable}>
        T2: reads Asha
      </Label>
      <Label x={40} y={300} anchor="start" size="xs" tone="faint" show={s >= 1 && !durable}>
        time ↓
      </Label>
      <Stmt lane={1} row={0} text="BEGIN;" show={s >= 1 && !durable} />
      <Stmt lane={1} row={1} text="UPDATE Asha → 400" tone={s === 1 ? 'accent' : s === 2 ? 'warning' : 'ink'} glow={s === 1} show={s >= 1 && !durable} />
      <Label x={LANE.t1} y={LANE.top + LANE.gap + 46} size="xs" tone="warning" show={s >= 1 && s <= 2}>
        not committed yet
      </Label>
      <Stmt lane={2} row={2} text="SELECT Asha → 500" tone={s === 2 ? 'info' : 'ink'} show={s >= 2 && !durable} />
      <Stmt lane={1} row={3} text="COMMIT;" tone={s === 3 ? 'success' : 'ink'} show={s >= 3 && !durable} />
      <Stmt lane={2} row={4} text="SELECT Asha → 400" tone={s === 3 ? 'success' : 'ink'} show={s >= 3 && !durable} />

      <Label x={370} y={640} size="sm" tone="accent" wrap={640} show={s === 4}>
        each transaction behaves as if it ran alone; how strictly is the isolation level
      </Label>

      {/* durability: commit, crash, restart */}
      <Stmt lane={1} row={0} text="COMMIT; → returned" tone="success" show={durable} />
      <Box x={LANE.t1} y={LANE.top + 2 * LANE.gap + 10} w={LANE.w} h={76} label="power cut" sub="server stops mid-work" tone="danger" fill="soft" show={durable} delay={0.3} />
      <Box x={LANE.t1} y={LANE.top + 4 * LANE.gap} w={LANE.w} h={LANE.h} label="restart" labelSize="sm" tone={s >= 6 ? 'success' : 'faint'} fill="surface" show={s >= 6} />
      <Box x={LANE.t2} y={LANE.top + 1 * LANE.gap + 20} w={LANE.w} h={84} label="log on disk" sub="T1: Asha = 400, committed" tone={s === 7 ? 'accent' : 'ink'} glow={s === 7} fill="surface" show={durable} />
      <Label x={LANE.t2} y={LANE.top + 3 * LANE.gap + 10} size="sm" tone="muted" wrap={300} show={durable}>
        written before COMMIT returned
      </Label>

      <Table x={TBL.x} y={TBL.y} columns={['id', 'owner', 'balance']} colW={[50, 100, 110]} rowH={TBL.rowH} rows={[[1, 'Asha', asha], [2, 'Ben', crashed ? '' : 200]]} rowKeys={[1, 2]} label="accounts (stored)" highlightRows={tblTint} show={s !== 5} />
      <Label x={TBL.x} y={TBL.y + TBL.rowH * 3 + 34} anchor="start" size="sm" tone="info" wrap={260} show={s === 2}>
        T2 sees only committed data
      </Label>
      <Label x={TBL.x} y={TBL.y + TBL.rowH * 3 + 34} anchor="start" size="sm" tone="success" wrap={260} show={s >= 6}>
        after restart: still 400
      </Label>
      <Label x={TBL.x + 130} y={TBL.y + 70} size="sm" tone="danger" show={s === 5}>
        server down
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        two users at once, and a power cut
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 6}>
        durability: once COMMIT returns, the change is never lost
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 8}>
        tell the user &quot;done&quot; only after COMMIT has returned
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'As if alone, and kept after COMMIT',
  steps: [
    { caption: 'The last two ACID guarantees. **Isolation**: what one transaction sees of another running at the same time. **Durability**: what survives a crash. Same bank table: Asha 500, Ben 200.', duration: 8500 },
    { caption: 'Two **sessions** (separate connections, like two users) run at once; time runs downward. T1 begins and sets Asha to 400, but has **not committed**. The change is provisional.', duration: 8500 },
    {
      caption: 'T2 reads Asha now and gets **500**. T1\'s change is invisible to everyone else until it commits. If T1 rolled back, a T2 that had used 400 would be acting on a value that never existed.',
      checkpoint: {
        prompt: 'T1 has set Asha to 400 but not committed. What does T2 read for Asha?',
        options: ['400', '500', 'T2 gets an error'],
        answer: 1,
        explanation: 'Uncommitted changes are invisible to other transactions. T2 sees the last committed value, 500.',
      },
      duration: 9500,
    },
    { caption: 'T1 runs `COMMIT`. Now the change is official, and T2\'s next read returns **400**. Other transactions see your work only once it is committed.', duration: 7500 },
    { caption: '**Isolation**: each transaction behaves as if it ran **alone**. Perfect isolation is slow, so databases offer **isolation levels** that allow some interference; PostgreSQL\'s default, read committed, shows only committed data. The next lessons cover the rest.', duration: 10000 },
    { caption: 'Now **durability**. T1\'s `COMMIT` has returned. A moment later the power is cut and the server stops mid-work.', duration: 7000 },
    { caption: 'After the restart Asha has **400**. Once `COMMIT` returns, the change survives any crash. Compare atomicity: an **uncommitted** change is undone after a crash; a **committed** one is never lost.', duration: 9000 },
    { caption: 'How? Before reporting success, the database writes the change to a **log on disk**. After the restart it reads the log and restores every committed change. (The write-ahead log gets its own lesson.)', duration: 9000 },
    { caption: 'Interview line: isolation means concurrent transactions don\'t see each other\'s uncommitted work; durability means committed data survives a crash. Judgment: durability starts when `COMMIT` returns, so tell the user "done" only after that.', duration: 10000 },
  ],
  Scene,
});
