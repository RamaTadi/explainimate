'use client';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   init (PID 1) success · parent info · child accent
 *   exit status in flight warning · zombie entries danger · finished processes faint
 * PIDs 100-106 are illustrative.
 */

const INIT = { x: 250, y: 210 };
const PARENT = { x: 250, y: 380 };
const CHILD = { x: 250, y: 560 };

type Row = [string, string];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tree = s <= 5;
  const childDone = s >= 1 && s <= 3;
  const orphanCase = s >= 4 && s <= 5;
  const parentGone = orphanCase;

  const rows = c.pick<Row[]>({
    0: [['1', 'init: running'], ['100', 'parent: running'], ['101', 'child: running']],
    1: [['1', 'init: running'], ['100', 'parent: running'], ['101', 'child: ZOMBIE']],
    2: [['1', 'init: running'], ['100', 'parent: running'], ['101', 'ZOMBIE'], ['102', 'ZOMBIE'], ['103', 'ZOMBIE'], ['104', 'ZOMBIE'], ['105', 'ZOMBIE']],
    3: [['1', 'init: running'], ['100', 'parent: running']],
    4: [['1', 'init: running'], ['101', 'child: running']],
    5: [['1', 'init: running']],
  });
  const zombieRows: Record<number, Tone> = {};
  rows.forEach((r, i) => {
    if (r[1].includes('ZOMBIE')) zombieRows[i] = 'danger';
  });

  const childLabel = c.pick<string>({ 0: 'child', 1: 'finished', 4: 'child', 5: 'finished' });
  const childSub = c.pick<string>({ 0: 'PID 101 · running', 1: 'only its entry is left', 3: 'reaped', 4: 'still running', 5: 'reaped by init' });

  return (
    <>
      <SceneTitle sub="who collects a finished child's exit status?">Zombies and orphans</SceneTitle>

      {/* the process tree */}
      <Box x={INIT.x} y={INIT.y} w={260} h={80} label="init" sub="PID 1, adopts orphans" tone="success" fill="soft" show={tree} glow={s === 5} glowTone="success" />
      <Box x={PARENT.x} y={PARENT.y} w={260} h={80} label={parentGone ? 'parent exited' : 'parent'} sub={parentGone ? 'gone' : s === 2 ? 'forks, never waits' : 'PID 100'} tone={parentGone ? 'faint' : 'info'} fill="soft" dashed={parentGone} show={tree} glow={s === 3} glowTone="info" />
      <Box x={CHILD.x} y={CHILD.y} w={260} h={80} label={childLabel} sub={childSub} tone={childDone || s === 5 ? 'faint' : 'accent'} fill="soft" dashed={childDone || s === 5} show={tree} />
      <Arrow from={[INIT.x, INIT.y + 42]} to={[PARENT.x, PARENT.y - 42]} tone="faint" head="none" show={tree && !parentGone} />
      <Arrow from={[PARENT.x, PARENT.y + 42]} to={[CHILD.x, CHILD.y - 42]} tone="faint" head="none" show={tree && !parentGone} />
      <Arrow from={[INIT.x - 130, INIT.y]} to={[CHILD.x - 130, CHILD.y]} bend={0.3} tone="success" show={orphanCase} delay={s === 4 ? 0.8 : 0} />

      <Label x={250} y={470} size="sm" tone="success" show={orphanCase} delay={s === 4 ? 1.2 : 0}>
        adopted by init
      </Label>

      {/* the kernel's process table */}
      <Label x={790} y={175} size="xs" tone="faint" show={tree}>
        the kernel&apos;s process table
      </Label>
      <Table x={620} y={200} columns={['PID', 'state']} colW={[100, 260]} rowH={50} rows={rows} rowKeys={rows.map((r) => r[0])} highlightRows={zombieRows} show={tree} />

      {/* step 1: exit status left behind */}
      <Label x={250} y={650} size="xs" tone="danger" wrap={380} show={s === 1} delay={0.6}>
        memory freed; PID and exit status kept until the parent asks
      </Label>
      <Label x={790} y={660} size="sm" tone="danger" wrap={380} show={s === 2} delay={0.8}>
        table fills: soon no new process can start
      </Label>

      {/* step 3: the parent reaps with wait() */}
      {s === 3 && <Travel key="reap" path={[[620, 300], [480, 300], [PARENT.x + 132, PARENT.y]]} label="exit status" size="xs" tone="warning" absorb delay={0.3} duration={1.3} />}
      <Label x={250} y={650} size="sm" tone="info" show={s === 3} delay={1.4}>
        os.waitpid(pid, 0): reaped
      </Label>

      {/* step 5: init reaps the orphan */}
      {s === 5 && <Travel key="init-reap" path={[[CHILD.x + 132, CHILD.y], [460, CHILD.y], [460, INIT.y], [INIT.x + 132, INIT.y]]} label="exit status" size="xs" tone="warning" absorb delay={0.3} duration={1.6} />}

      {/* step 6: side by side */}
      <Table
        x={80}
        y={200}
        columns={['', 'zombie', 'orphan']}
        colW={[260, 310, 270]}
        rowH={70}
        rows={[
          ['child running?', 'no, finished', 'yes'],
          ['parent', 'alive, no wait()', 'already exited'],
          ['fix', 'parent calls wait()', 'init adopts it'],
        ]}
        highlightCols={{ 1: 'danger', 2: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={550} size="sm" tone="muted" wrap={840} show={s === 6} delay={0.6}>
        You cannot kill a zombie; it is already dead. End its parent and init reaps it.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        A zombie is a finished child whose parent has not called wait(). An orphan is a running child whose parent exited; init adopts it.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Who collects the exit status',
  steps: [
    { caption: 'A parent (PID 100) has forked a child (PID 101). Above them is **init**, the first process the operating system starts, with PID 1. The kernel lists every process in its **process table**.', duration: 11000 },
    { caption: 'The child finishes. The kernel frees its memory at once but keeps its table entry: the PID and its **exit status**, a number saying how it ended. A finished child waiting to be collected is a **zombie**.', duration: 12000 },
    { caption: 'This parent keeps forking and never asks for the statuses. Zombies pile up. Each one uses no CPU, but each holds a table slot and a PID, and the table is not endless.', duration: 11000 },
    {
      caption: 'The fix: the parent calls `wait()` (here `os.waitpid`). It receives the exit status, and the kernel removes the entry. This is called **reaping** the child.',
      duration: 11000,
      checkpoint: {
        prompt: 'Five zombies belong to a parent that is still running. What actually removes them?',
        options: ['kill -9 on each zombie', 'The parent calling wait() for each child', 'Nothing: they stay until reboot'],
        answer: 1,
        explanation: 'A zombie is already dead, so killing it does nothing. Its entry exists only so the parent can read the exit status; once the parent waits, it is gone.',
      },
    },
    { caption: 'The other case: the **parent exits first** while its child is still running. The child is not killed. It becomes an **orphan**, and init adopts it as its new parent.', duration: 10500 },
    { caption: 'When the orphan finishes, init collects its exit status straight away, because init\'s job includes calling `wait()` for every child it adopts. So an orphan never lingers as a zombie.', duration: 11000 },
    { caption: 'Side by side. A zombie is **finished** with a parent that has not waited. An orphan is **running** with no parent. That also explains the trick for a buggy parent: end the parent, and init reaps its zombies.', duration: 12000 },
    { caption: 'The interview answer: a zombie is a finished child whose parent has not called wait(), so its table entry lingers; the fix is to wait. An orphan is a running child whose parent exited; init adopts and reaps it.', duration: 10500 },
  ],
  Scene,
});
