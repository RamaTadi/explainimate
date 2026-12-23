'use client';
import { Arrow, Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   terminal / user ink · kernel muted · the process info
 *   a signal in flight warning · handler runs (clean exit) success · forced kill danger
 * PID 4242 is illustrative.
 */

const TERM = { x: 140, y: 270 };
const KERN = { x: 140, y: 540 };
const OUT = { x: 870, y: 400 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;
  const killed = s === 4;

  const outcome = c.pick<{ label: string; sub: string; tone: Tone }>({
    0: { label: 'running', sub: 'doing its work', tone: 'info' },
    2: { label: 'stopped', sub: 'KeyboardInterrupt', tone: 'muted' },
    3: { label: 'exited', sub: 'cleaned up first', tone: 'success' },
    4: { label: 'killed', sub: 'no cleanup at all', tone: 'danger' },
  });
  const row = c.pick<Record<number, Tone>>({ 0: {}, 1: { 0: 'warning' }, 2: { 0: 'muted' }, 3: { 1: 'success' }, 4: { 2: 'danger' } });

  return (
    <>
      <SceneTitle sub="a tap on the shoulder from the kernel">Signals</SceneTitle>

      <Box x={TERM.x} y={TERM.y} w={220} h={90} label="terminal" sub={s === 1 ? 'you press Ctrl+C' : s >= 3 ? `you type: kill${s === 4 ? ' -9' : ''} 4242` : 'you'} tone="ink" fill="soft" show={main} />
      <Box x={KERN.x} y={KERN.y} w={220} h={90} label="kernel" sub="delivers signals" tone="muted" fill="soft" show={main} glow={killed} glowTone="danger" />
      <Arrow from={[TERM.x, TERM.y + 46]} to={[KERN.x, KERN.y - 46]} tone="faint" show={main} />

      {/* the process and what it does for each signal */}
      <Swimlane x={300} y={180} w={460} h={440} title="process 4242" sub="what it does for each signal" tone={killed ? 'danger' : 'info'} active={s === 2 || s === 3} dim={killed} show={main} />
      <Table
        x={325}
        y={280}
        columns={['signal', 'action']}
        colW={[170, 240]}
        rowH={64}
        rows={[
          ['SIGINT', 'default: stop'],
          ['SIGTERM', 'handler: on_term'],
          ['SIGKILL', 'cannot change'],
        ]}
        highlightRows={row}
        show={main}
      />
      <Label x={530} y={560} size="xs" tone="success" show={s === 3} delay={1.6}>
        on_term: save work, then exit
      </Label>

      <Box x={OUT.x} y={OUT.y} w={210} h={100} label={outcome.label} sub={outcome.sub} tone={outcome.tone} fill="soft" show={main} delay={s >= 2 ? 1.6 : 0} glow={s >= 2} glowTone={outcome.tone} />

      {/* signals in flight */}
      {s === 1 && <Travel key="int" path={[[TERM.x, TERM.y + 46], [KERN.x, KERN.y - 46]]} label="Ctrl+C" size="xs" tone="warning" absorb delay={0.3} duration={1} />}
      {s === 1 && <Travel key="int2" path={[[KERN.x + 112, KERN.y], [300, KERN.y], [300, 312], [320, 312]]} label="SIGINT" size="xs" tone="warning" absorb delay={1.5} duration={1.2} />}
      {s === 3 && <Travel key="term" path={[[KERN.x + 112, KERN.y], [300, KERN.y], [300, 376], [320, 376]]} label="SIGTERM" size="xs" tone="warning" absorb delay={0.3} duration={1.2} />}
      {killed && <Travel key="kill" path={[[KERN.x + 112, KERN.y], [OUT.x, KERN.y], [OUT.x, OUT.y + 52]]} label="SIGKILL" size="xs" tone="danger" absorb delay={0.3} duration={1.3} />}
      <Label x={OUT.x} y={OUT.y + 80} size="xs" tone="danger" show={killed} delay={1.6}>
        ended by the kernel
      </Label>

      {/* step 5: stopping a process cleanly */}
      <Box x={190} y={380} w={260} h={120} label="1. kill 4242" sub="SIGTERM: please stop" tone="success" fill="soft" show={s === 5} />
      <Box x={500} y={380} w={260} h={120} label="2. wait a little" sub="let it clean up" tone="info" fill="soft" show={s === 5} delay={0.6} />
      <Box x={810} y={380} w={260} h={120} label="3. kill -9 4242" sub="only if still running" tone="danger" fill="soft" show={s === 5} delay={1.2} />
      <Arrow from={[320, 380]} to={[370, 380]} tone="faint" show={s === 5} delay={0.4} />
      <Arrow from={[630, 380]} to={[680, 380]} tone="faint" show={s === 5} delay={1} />

      {/* step 6: the signals to know */}
      <Table
        x={60}
        y={190}
        columns={['signal', 'sent by', 'catchable?', 'default']}
        colW={[190, 250, 200, 240]}
        rowH={64}
        rows={[
          ['SIGINT', 'Ctrl+C', 'yes', 'terminate'],
          ['SIGTERM', 'kill PID', 'yes', 'terminate'],
          ['SIGKILL', 'kill -9 PID', 'never', 'terminate'],
          ['SIGCHLD', 'a child ends', 'yes', 'ignore'],
        ]}
        highlightRows={{ 2: 'danger' }}
        show={s === 6}
      />

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        A signal is a small notice from the kernel. The process handles it, ignores it, or takes the default. SIGKILL cannot be caught.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Handler, or default action',
  steps: [
    { caption: 'A process is running. A **signal** is a small notification that the kernel delivers to it, like a tap on the shoulder. It carries no data, only its name, such as SIGINT or SIGTERM.', duration: 10500 },
    { caption: 'You press **Ctrl+C**. The terminal tells the kernel, and the kernel delivers **SIGINT** (interrupt) to the program running in the foreground. Whatever the process was doing is interrupted.', duration: 11000 },
    { caption: 'For each signal, a process has three options: run its own **handler** function, **ignore** it, or take the **default action**. This one keeps the default for SIGINT; Python turns it into a `KeyboardInterrupt` and the program stops.', duration: 13000 },
    { caption: 'Next run, you type `kill 4242`, which sends **SIGTERM**, a polite "please stop". This program installed a handler, `on_term`, so it saves its work and exits cleanly.', duration: 11500 },
    {
      caption: 'Now `kill -9 4242`: **SIGKILL**. It never reaches the process\'s handlers. The kernel ends the process directly, so `on_term` never runs and nothing is cleaned up.',
      duration: 12000,
      checkpoint: {
        prompt: 'The process has a handler that saves work before exiting. You run `kill -9`. Does the handler run?',
        options: ['Yes, every signal goes through the handler', 'No: SIGKILL cannot be caught, the kernel ends it directly', 'Only if the process is idle'],
        answer: 1,
        explanation: 'SIGKILL cannot be caught, blocked or ignored. That guarantee is its whole point: it always stops even a stuck process, at the cost of any cleanup.',
      },
    },
    { caption: 'So the clean way to stop a process: send **SIGTERM** first, give it a few seconds to finish and clean up, and only if it is still running send SIGKILL.', duration: 10000 },
    { caption: 'The signals to know. SIGINT from Ctrl+C, SIGTERM from `kill`, SIGKILL from `kill -9`, and SIGCHLD, which tells a parent that a child finished. Only SIGKILL can never be caught.', duration: 11000 },
    { caption: 'The interview answer: a signal is a small notification from the kernel. Ctrl+C sends SIGINT, kill sends SIGTERM; a process can handle, ignore or take the default. SIGKILL cannot be caught, so send SIGTERM first.', duration: 10500 },
  ],
  Scene,
});
