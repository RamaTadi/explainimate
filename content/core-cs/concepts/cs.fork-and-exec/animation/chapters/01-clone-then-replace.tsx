'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   parent process info · child process accent · the new program (after exec) success
 *   things in flight (the copy, the exit status) warning
 * PIDs 100 and 101 are illustrative.
 */

const CODE = `import os

x = 10
pid = os.fork()
if pid == 0:          # child
    x += 1
    os.execvp("echo", ["echo", "hi"])
    print("never printed")
else:                 # parent
    os.waitpid(pid, 0)
    print("parent: x =", x)`;

const PX = 812;
const PARENT_Y = 250;
const CHILD_Y = 500;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = s <= 5;
  const child = s >= 1 && s <= 5;
  const execd = s >= 4;

  const hl = c.pick<number[]>({ 0: [3], 1: [4], 2: [4], 3: [5, 6], 4: [7], 5: [10, 11] });
  const parentSub = c.pick<string>({ 0: 'at line 4', 1: 'at line 4', 2: 'pid = 101', 5: 'waits, then line 11' });
  const childLabel = execd ? 'program: echo' : s >= 3 ? 'x = 11' : 'x = 10';
  const childSub = execd ? 'old code gone' : s >= 2 ? 'pid = 0' : 'a copy, at line 4';

  return (
    <>
      <SceneTitle sub="copy the process, then swap its program">fork and exec</SceneTitle>

      <CodeBlock x={20} y={160} w={600} lineH={40} code={CODE} highlight={hl} focus show={code} />

      {/* the parent */}
      <Box x={PX} y={PARENT_Y} w={300} h={120} tag="parent · PID 100" label="x = 10" sub={parentSub} mono labelSize="sm" tone="info" fill="soft" show={code} glow={s === 2} glowTone="info" />

      {/* fork: the copy travels down */}
      {s === 1 && <Travel key="copy" path={[[PX, PARENT_Y + 62], [PX, CHILD_Y - 62]]} label="fork(): copy" size="xs" tone="warning" absorb delay={0.3} duration={1.1} />}
      <Box x={PX} y={CHILD_Y} w={300} h={120} tag={`child · PID 101${execd ? ' (same PID)' : ''}`} label={childLabel} sub={childSub} mono labelSize="sm" tone={execd ? 'success' : 'accent'} fill="soft" show={child} delay={s === 1 ? 1.3 : 0} glow={s === 2 || s === 4} glowTone={execd ? 'success' : 'accent'} />
      <Label x={PX} y={385} size="xs" tone="faint" wrap={330} show={s === 1} delay={1.6}>
        both continue from the line after fork()
      </Label>
      <Label x={PX} y={385} size="xs" tone="faint" wrap={330} show={s === 3} delay={0.6}>
        the parent keeps x = 10
      </Label>
      <Label x={PX} y={650} size="xs" tone="faint" wrap={330} show={s === 3} delay={1}>
        copy-on-write: a page is copied only when written
      </Label>
      <Label x={PX} y={640} size="xs" tone="success" show={s === 4} delay={0.8}>
        a successful exec never returns
      </Label>

      {/* step 5: the child exits, the parent continues */}
      {s === 5 && <Travel key="status" path={[[PX + 120, CHILD_Y - 62], [PX + 120, PARENT_Y + 62]]} label="exit status" size="xs" tone="warning" absorb delay={0.4} duration={1.2} />}

      {/* step 6: how a shell runs ls */}
      <Box x={170} y={350} w={240} h={110} label="shell" sub="you type: ls" tone="info" fill="soft" show={s === 6} />
      <Box x={500} y={350} w={240} h={110} label="copy of shell" sub="made by fork()" tone="accent" fill="soft" show={s === 6} delay={0.6} />
      <Box x={830} y={350} w={240} h={110} label="ls" sub="after exec(), same PID" tone="success" fill="soft" show={s === 6} delay={1.4} />
      <Arrow from={[290, 350]} to={[380, 350]} label="fork" tone="warning" show={s === 6} delay={0.4} />
      <Arrow from={[620, 350]} to={[710, 350]} label="exec" tone="warning" show={s === 6} delay={1.2} />
      {s === 6 && <Travel key="done" path={[[830, 410], [830, 480], [170, 480], [170, 410]]} label="ls exits" size="xs" tone="warning" absorb delay={2.2} duration={1.6} />}
      <Label x={500} y={570} size="sm" tone="muted" show={s === 6} delay={3.8}>
        the shell stops waiting and prints the next prompt
      </Label>

      {/* step 7: three forks in a row */}
      <Label x={60} y={220} size="sm" tone="muted" anchor="start" show={s === 7}>
        start
      </Label>
      <Cells x={300} y={220} cell={60} values={['P']} indices={false} highlight={{ 0: 'info' }} show={s === 7} />
      <Label x={60} y={320} size="sm" tone="muted" anchor="start" show={s === 7} delay={0.5}>
        after fork 1
      </Label>
      <Cells x={300} y={320} cell={60} values={['P', 'C']} indices={false} highlight={{ 0: 'info' }} show={s === 7} delay={0.5} />
      <Label x={60} y={420} size="sm" tone="muted" anchor="start" show={s === 7} delay={1}>
        after fork 2
      </Label>
      <Cells x={300} y={420} cell={60} values={['P', 'C', 'C', 'C']} indices={false} highlight={{ 0: 'info' }} show={s === 7} delay={1} />
      <Label x={60} y={520} size="sm" tone="muted" anchor="start" show={s === 7} delay={1.5}>
        after fork 3
      </Label>
      <Cells x={300} y={520} cell={60} values={['P', 'C', 'C', 'C', 'C', 'C', 'C', 'C']} indices={false} highlight={{ 0: 'info' }} show={s === 7} delay={1.5} />
      <Label x={500} y={640} size="md" tone="accent" show={s === 7} delay={2.2}>
        every process doubles: 2 × 2 × 2 = 8
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        fork() clones the process and returns the child&apos;s PID to the parent, 0 to the child. exec() replaces the program, keeping the PID.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Clone, then replace',
  steps: [
    { caption: 'One process is running this program. Its **PID** (process ID, the number the operating system names it by) is 100, and it has just set `x = 10`. The next line calls `fork()`.', duration: 10500 },
    { caption: '`fork()` is a system call that **copies** the calling process. A new **child** process appears: same code, same `x = 10`, same position. Both parent and child now continue from the line after `fork()`.', duration: 12000 },
    {
      caption: 'One thing differs: the **return value**. In the parent, `fork()` returns the child\'s PID, 101. In the child, it returns **0**. That is how each copy knows which branch to take.',
      duration: 12000,
      checkpoint: {
        prompt: 'Both processes run `pid = os.fork()`. What value does `pid` hold in the parent, and in the child?',
        options: ['Parent 0, child 101', 'Parent 101 (the child\'s PID), child 0', 'Both 101'],
        answer: 1,
        explanation: 'The parent gets the new child\'s PID so it can manage and wait for it; the child gets 0. Code tests `pid == 0` to pick the child branch.',
      },
    },
    { caption: 'The child runs `x += 1` and has `x = 11`; the parent still has 10. They are **separate copies**. To keep `fork()` fast, the OS uses **copy-on-write**: memory is shared until one side writes, then just that page is copied.', duration: 13000 },
    { caption: 'Now the child calls **exec**. It throws away the child\'s code, data and stack and loads a new program, `echo`, which starts from its beginning. Same process, **same PID**, different program. Line 8 never runs.', duration: 13000 },
    { caption: 'Meanwhile the parent sits in `waitpid`, waiting. When `echo` finishes, the child exits, its exit status travels to the parent, and the parent goes on to print `x = 10`.', duration: 11000 },
    { caption: 'This is exactly how a **shell** runs `ls`: it forks a copy of itself, the copy calls exec to become `ls`, and the shell waits until `ls` exits before printing the next prompt.', duration: 11000 },
    { caption: 'Counting forks: every process that runs a `fork()` line becomes two. Three `fork()` calls in a row: 1, then 2, then 4, then **8** processes, the original plus 7 children.', duration: 11000 },
    { caption: 'The interview answer: fork() clones the calling process; both continue from the same line, but it returns the child\'s PID in the parent and 0 in the child. exec() replaces the program, keeping the PID.', duration: 10500 },
  ],
  Scene,
});
