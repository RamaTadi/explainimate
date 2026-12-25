'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOTTOM = 722;
const CODE = { x: 40, y: 140, w: 560, lineH: 34 };
const ROW = { x: 800, y: 210, w: 300, h: 80 };
const ZONE_Y = 520;
const HOLD_X = 200;
const WAIT_X = 520;
const READ = { x: 840, y: ZONE_Y };

const EXCL = 'BEGIN;\nSELECT balance FROM accounts\nWHERE id = 1 FOR UPDATE;\nUPDATE accounts\nSET balance = 400 WHERE id = 1;\nCOMMIT;';
const SHARE = '-- T1 and T2:\nSELECT balance FROM accounts\nWHERE id = 1 FOR SHARE;\n-- T3:\nUPDATE accounts\nSET balance = 450 WHERE id = 1;';

type Spot = 'idle' | 'hold' | 'hold2' | 'wait' | 'done' | 'read';

function spotXY(spot: Spot, idleIdx: number): [number, number] {
  if (spot === 'hold') return [HOLD_X, ZONE_Y];
  if (spot === 'hold2') return [HOLD_X, ZONE_Y + 76];
  if (spot === 'wait') return [WAIT_X, ZONE_Y];
  if (spot === 'read') return [READ.x, READ.y];
  if (spot === 'done') return [HOLD_X, ZONE_Y + 90];
  return [140 + idleIdx * 180, 430];
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const shared = s === 5;
  const grid = s >= 6;
  const balance = s >= 3 && s < 5 ? 400 : s === 5 ? 400 : 500;

  // where each transaction stands, per step
  const t1 = c.pick<Spot>({ 0: 'idle', 1: 'hold', 3: 'done', 4: 'idle', 5: 'hold' });
  const t2 = c.pick<Spot>({ 0: 'idle', 2: 'wait', 4: 'hold', 5: 'hold2' });
  const t3 = c.pick<Spot>({ 0: 'idle', 2: 'read', 3: 'idle', 5: 'wait' });
  const lockText = c.pick<string>({ 0: 'unlocked', 1: 'exclusive lock: T1', 3: 'unlocked', 4: 'exclusive lock: T2', 5: 'shared lock: T1, T2' });
  const lockTone: Tone = lockText === 'unlocked' ? 'faint' : 'accent';

  const tx = (id: string, spot: Spot, idx: number, tone: Tone, label: string) => {
    const [x, y] = spotXY(spot, idx);
    return <Box key={id} x={x} y={y} w={260} h={56} label={label} labelSize="sm" mono tone={tone} fill={tone === 'ink' ? 'surface' : 'soft'} show={!grid && (spot !== 'idle' || s === 0)} />;
  };

  return (
    <>
      <SceneTitle sub="one holder; conflicting requests wait in line">Row locks</SceneTitle>

      <CodeBlock x={CODE.x} y={CODE.y} w={CODE.w} lineH={CODE.lineH} lang="sql" code={shared ? SHARE : EXCL} highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 3: [4, 5, 6], 4: [2, 3], 5: [2, 3], 6: [] })} show={!grid} />

      <Box x={ROW.x} y={ROW.y} w={ROW.w} h={ROW.h} label={`Asha · ${balance}`} labelSize="md" mono sub="accounts row, id 1" tone={lockTone === 'accent' ? 'accent' : 'ink'} fill={lockTone === 'accent' ? 'soft' : 'surface'} glow={s === 1 || s === 4} show={!grid} />
      <Label x={ROW.x} y={ROW.y + 70} size="sm" mono weight={650} tone={lockTone} show={!grid}>
        {lockText}
      </Label>

      <Label x={HOLD_X} y={ZONE_Y - 52} size="sm" weight={650} tone="muted" show={!grid && s >= 1}>
        holds the lock
      </Label>
      <Label x={WAIT_X} y={ZONE_Y - 52} size="sm" weight={650} tone="muted" show={!grid && s >= 1}>
        waits in line
      </Label>
      <Label x={READ.x} y={ZONE_Y - 52} size="sm" weight={650} tone="muted" show={s === 2}>
        plain SELECT
      </Label>

      {tx('t1', t1, 0, t1 === 'done' ? 'success' : t1 === 'hold' ? 'accent' : 'ink', t1 === 'done' ? 'T1: committed' : 'T1')}
      {tx('t2', t2, 1, t2 === 'wait' ? 'warning' : t2 === 'idle' ? 'ink' : 'accent', t2 === 'hold' && s === 4 ? 'T2: reads 400' : 'T2')}
      {tx('t3', t3, 2, t3 === 'read' ? 'info' : t3 === 'wait' ? 'warning' : 'ink', t3 === 'read' ? 'T3: reads 500' : t3 === 'wait' ? 'T3: UPDATE' : 'T3')}

      <Label x={READ.x} y={ZONE_Y + 56} size="xs" tone="info" show={s === 2}>
        no wait: takes no row lock
      </Label>
      <Label x={WAIT_X} y={ZONE_Y + 56} size="xs" tone="warning" show={s === 5}>
        a writer waits for every shared holder
      </Label>

      {/* compatibility grid */}
      <Label x={440} y={240} size="sm" weight={650} tone="muted" show={grid}>
        already held: shared
      </Label>
      <Label x={760} y={240} size="sm" weight={650} tone="muted" show={grid}>
        already held: exclusive
      </Label>
      <Label x={60} y={320} anchor="start" size="sm" weight={650} show={grid}>
        want shared
      </Label>
      <Label x={60} y={420} anchor="start" size="sm" weight={650} show={grid}>
        want exclusive
      </Label>
      <Box x={440} y={320} w={260} h={64} label="both hold it" labelSize="sm" tone="success" fill="soft" show={grid} glow={s === 6} />
      <Box x={760} y={320} w={260} h={64} label="waits" labelSize="sm" tone="warning" fill="soft" show={grid} />
      <Box x={440} y={420} w={260} h={64} label="waits" labelSize="sm" tone="warning" fill="soft" show={grid} />
      <Box x={760} y={420} w={260} h={64} label="waits" labelSize="sm" tone="warning" fill="soft" show={grid} />
      <Label x={500} y={530} size="sm" tone="muted" show={grid}>
        exclusive: UPDATE, DELETE, SELECT ... FOR UPDATE
      </Label>
      <Label x={500} y={566} size="sm" tone="muted" show={grid}>
        shared: SELECT ... FOR SHARE
      </Label>
      <Label x={500} y={630} size="sm" tone="accent" wrap={860} show={s === 7}>
        every row lock is held until COMMIT or ROLLBACK
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        read, check, write: another transaction can slip in between
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={900} show={s === 4}>
        T2 checks the current balance, so no update is lost
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 7}>
        lock only what you will change, as late as possible; keep it short
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One holder, the rest wait in line',
  steps: [
    { caption: 'A withdrawal reads Asha\'s balance, checks it is enough, then writes the new value. If another withdrawal reads between our read and our write, one of them gets lost. A **lock** closes that gap.', duration: 9000 },
    { caption: 'T1 reads with `SELECT ... FOR UPDATE`. That reads 500 **and** places an **exclusive lock** on the row: a reservation that says "mine until I finish".', duration: 8500 },
    { caption: 'T2 runs the same `FOR UPDATE`. The row is taken, so T2 **waits in line**. Meanwhile T3 runs a plain `SELECT`: it takes no row lock in PostgreSQL, so it reads the committed 500 **without waiting**.', duration: 10000 },
    { caption: 'T1 sets the balance to 400 and commits. Committing (or rolling back) **releases** every lock the transaction held.', duration: 7000 },
    {
      caption: 'T2, first in line, now gets the lock and its `SELECT` returns **400**: the current value. Its check and write are based on up-to-date data, so no withdrawal is lost.',
      checkpoint: {
        prompt: 'T2 was waiting on SELECT ... FOR UPDATE. T1 set Asha to 400 and committed. What does T2\'s SELECT return?',
        options: ['500, the value when T2 started waiting', '400, the current value', 'An error: the row changed'],
        answer: 1,
        explanation: 'Once the lock is released, T2 reads the row as it is now: 400. That is exactly why FOR UPDATE prevents lost updates.',
      },
      duration: 10000,
    },
    { caption: 'A second kind: `SELECT ... FOR SHARE` takes a **shared lock**, "nobody change this while I rely on it". T1 and T2 can both hold it. T3\'s `UPDATE` needs an exclusive lock, so it waits for both.', duration: 10000 },
    { caption: 'The rule in one grid: shared locks coexist with each other; anything involving an **exclusive** lock waits. `UPDATE` and `DELETE` take exclusive locks automatically on the rows they change.', duration: 9000 },
    { caption: 'Interview line: a row lock reserves a row until the transaction ends; conflicting requests wait in line. Judgment: locks are held until `COMMIT`, so lock only the rows you will change, as late as possible, and never wait on slow work while holding them.', duration: 10500 },
  ],
  Scene,
});
