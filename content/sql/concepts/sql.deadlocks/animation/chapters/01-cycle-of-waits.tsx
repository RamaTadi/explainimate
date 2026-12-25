'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOTTOM = 722;
const R1 = { x: 300, y: 250 };
const R2 = { x: 700, y: 250 };
const T1 = { x: 300, y: 470 };
const T2 = { x: 700, y: 470 };
const ROW_W = 240;
const T_W = 220;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const ordered = s === 6;
  const cycle = s === 3;

  const asha = c.pick<number>({ 0: 500, 1: 400, 4: 550, 5: 450 });
  const ben = c.pick<number>({ 0: 200, 1: 150, 4: 150, 5: 250 });

  // lock edges
  const t1HoldsAsha = (s >= 1 && s <= 3) || s === 6;
  const t2HoldsBen = s >= 1 && s <= 4;
  const t1WaitsBen = s >= 2 && s <= 3;
  const t2WaitsAsha = (s >= 3 && s <= 3) || ordered;
  const t2HoldsAsha = s === 4;
  const t1Aborted = s === 4;

  const waitTone: Tone = cycle ? 'danger' : 'warning';
  const t1Tone: Tone = t1Aborted ? 'danger' : cycle ? 'danger' : s === 5 ? 'success' : 'ink';
  const t2Tone: Tone = cycle ? 'danger' : s === 4 ? 'success' : 'info';

  const t1Lines = c.pick<string[]>({ 0: ['', ''], 1: ['UPDATE id 1: locked', ''], 2: ['UPDATE id 1: locked', 'UPDATE id 2: waits'], 4: ['aborted, rolled back', ''], 5: ['retry: id 1, id 2', 'COMMIT'], 6: ['UPDATE id 1: locked', ''] });
  const t2Lines = c.pick<string[]>({ 0: ['', ''], 1: ['UPDATE id 2: locked', ''], 3: ['UPDATE id 2: locked', 'UPDATE id 1: waits'], 4: ['id 1 locked now', 'COMMIT'], 5: ['', ''], 6: ['UPDATE id 1: waits', 'holds nothing'] });

  return (
    <>
      <SceneTitle sub="each holds what the other needs">Deadlocks</SceneTitle>

      <Box x={R1.x} y={R1.y} w={ROW_W} h={70} label={`Asha · ${asha}`} labelSize="sm" mono sub="row id 1" tone={cycle ? 'danger' : 'ink'} />
      <Box x={R2.x} y={R2.y} w={ROW_W} h={70} label={`Ben · ${ben}`} labelSize="sm" mono sub="row id 2" tone={cycle ? 'danger' : 'ink'} />

      <Box x={T1.x} y={T1.y} w={T_W} h={60} label={s === 0 ? 'T1: Asha → Ben 100' : 'T1'} labelSize="sm" tone={t1Tone} fill={t1Tone === 'ink' ? 'surface' : 'soft'} glow={s === 4 || cycle} />
      <Box x={T2.x} y={T2.y} w={T_W} h={60} label={s === 0 ? 'T2: Ben → Asha 50' : 'T2'} labelSize="sm" tone={t2Tone} fill="soft" />

      {/* holds: transaction → row it has locked */}
      <Arrow from={[T1.x, T1.y]} to={[R1.x, R1.y]} trim={[34, 40]} tone="accent" label="holds" labelOffset={-40} show={t1HoldsAsha} />
      <Arrow from={[T2.x, T2.y]} to={[R2.x, R2.y]} trim={[34, 40]} tone="accent" label="holds" labelOffset={40} show={t2HoldsBen} />
      <Arrow from={[T2.x, T2.y]} to={[R1.x, R1.y]} trim={[60, 70]} tone="accent" label="holds" show={t2HoldsAsha} />
      {/* waits for */}
      <Arrow from={[T1.x + 40, T1.y - 30]} to={[R2.x - 40, R2.y + 35]} trim={[10, 10]} tone={waitTone} dashed label={s === 2 ? 'waits for' : undefined} labelOffset={-26} show={t1WaitsBen} />
      <Arrow from={[T2.x - 40, T2.y - 30]} to={[R1.x + 40, R1.y + 35]} trim={[10, 10]} tone={ordered ? 'warning' : waitTone} dashed label={ordered ? 'waits for' : undefined} labelOffset={26} show={t2WaitsAsha} />
      <Label x={500} y={180} size="sm" tone="danger" show={cycle}>
        each waits for the other
      </Label>

      {[0, 1].map((i) => (
        <g key={i}>
          <Label x={T1.x} y={T1.y + 62 + i * 30} size="xs" mono tone={t1Aborted ? 'danger' : 'muted'} show={!!t1Lines[i]}>
            {t1Lines[i] ?? ''}
          </Label>
          <Label x={T2.x} y={T2.y + 62 + i * 30} size="xs" mono tone="muted" show={!!t2Lines[i]}>
            {t2Lines[i] ?? ''}
          </Label>
        </g>
      ))}

      <Label x={500} y={620} size="md" weight={650} tone="danger" show={cycle}>
        a cycle: nobody can ever move
      </Label>
      <Label x={60} y={640} anchor="start" size="sm" mono weight={650} tone="danger" show={s === 4}>
        T1: ERROR:  deadlock detected
      </Label>
      <Label x={500} y={640} size="sm" tone="success" wrap={860} show={s === 5}>
        the application retries T1, and it succeeds
      </Label>
      <Label x={500} y={640} size="sm" tone="success" wrap={860} show={ordered}>
        lower id first: T2 waits holding nothing, no cycle
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        two transfers in opposite directions, at the same moment
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 7}>
        same order, short transactions, retry on the error
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A cycle of waits',
  steps: [
    { caption: 'At the same moment, T1 moves 100 from Asha to Ben and T2 moves 50 from Ben to Asha. Each starts with its own sender. Remember: an `UPDATE` **locks** the row it changes until the transaction ends.', duration: 9000 },
    { caption: 'T1 updates Asha and now **holds** her row. T2 updates Ben and holds his row. So far, no problem: different rows.', duration: 7500 },
    { caption: 'T1 moves on to credit Ben. Ben\'s row is held by T2, so T1 **waits for** T2. Ordinary waiting: it ends when T2 commits.', duration: 7500 },
    { caption: 'But T2 now tries to credit Asha, whose row T1 holds. T2 waits for T1, and T1 waits for T2. The waits form a **cycle**: this is a **deadlock**. Waiting longer can never fix it.', duration: 9500 },
    {
      caption: 'The database checks for cycles when a transaction has waited a short while, and breaks this one by **aborting** a transaction, here T1: `ERROR: deadlock detected`. T1 rolls back and releases Asha, so T2 continues and commits.',
      checkpoint: {
        prompt: 'T1 waits for T2 and T2 waits for T1. What happens next?',
        options: ['Both wait forever', 'The database aborts one of them; the other continues', 'Both are aborted'],
        answer: 1,
        explanation: 'PostgreSQL detects the cycle and aborts one transaction with "deadlock detected". Its locks are released, so the other finishes normally.',
      },
      duration: 11000,
    },
    { caption: 'Nothing is corrupted: the aborted transfer simply never happened. The application must **retry** it, and the retry goes through. A deadlock costs time, not data.', duration: 8000 },
    { caption: 'Prevention: lock in a **consistent order**. If every transfer updates the **lower id first**, T2 also starts with Asha. It waits at its first step while holding nothing, so a cycle cannot form.', duration: 9500 },
    { caption: 'Interview line: a deadlock is a cycle of transactions each waiting for a lock another holds; the database aborts one, which must retry. Judgment: use one lock order everywhere, keep transactions short, and when logs show deadlocks, look for two code paths touching the same rows in opposite orders.', duration: 11500 },
  ],
  Scene,
});
