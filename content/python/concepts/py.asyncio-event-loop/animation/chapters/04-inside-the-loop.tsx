'use client';
import { Arrow, Box, Label, Queue, SceneTitle, Table, defineChapter, useLessonClock, type QueueItem } from '@/lesson';

const STAGES = [
  { label: '1 · pick a timeout', sub: '0 if ready, else next timer' },
  { label: '2 · select(timeout)', sub: 'sleep until I/O or timeout' },
  { label: '3 · due timers → ready', sub: 'pop expired timers' },
  { label: '4 · run ready callbacks', sub: 'run what was queued' },
];
const STAGE_Y = [200, 310, 420, 530];

const q = (id: string, label: string, tone?: QueueItem['tone']): QueueItem => ({ id, label, tone });

function Scene() {
  const c = useLessonClock();
  const active = c.pick<number>({ 0: -1, 1: -1, 2: 3, 3: 3, 4: 0, 5: 1, 6: 2, 7: 3, 8: 3, 9: 1 });
  const ready = c.pick<QueueItem[]>({
    0: [],
    1: [q('main', 'main')],
    2: [q('t1', 't1', 'info'), q('t2', 't2', 'info')],
    3: [],
    6: [q('sa', 'set_a', 'warning'), q('sb', 'set_b', 'warning')],
    7: [q('w1', 't1', 'info'), q('w2', 't2', 'info')],
    8: [q('m2', 'main')],
    9: [q('rd', 'on_read', 'success')],
  });
  const timers = c.pick<(string | number)[][]>({
    0: [],
    3: [
      ['1.000', 'set_result(fut_a)'],
      ['1.000', 'set_result(fut_b)'],
    ],
    6: [],
  });
  const timeout = c.pick<string>({ 0: '—', 3: '0 (ready not empty)', 4: '?', 5: '1.000 s', 6: '—', 9: 'until the next event' });
  const now = c.pick<string>({ 0: '0.000', 5: '0.000 → 1.000', 6: '1.000' });
  return (
    <>
      <SceneTitle sub="BaseEventLoop._run_once(), CPython 3.12">Inside the loop: ready queue, timers, selector</SceneTitle>
      <Label x={940} y={100} anchor="end" size="xs" mono tone="faint" show={c.at(1)}>
        {`loop.time() = ${now}`}
      </Label>
      <Label x={65} y={150} anchor="start" size="xs" mono tone="faint">
        while not stopping:
      </Label>
      {STAGES.map((s, i) => (
        <Box
          key={s.label}
          x={230}
          y={STAGE_Y[i]!}
          w={330}
          h={80}
          label={s.label}
          sub={s.sub}
          labelSize="sm"
          tone={active === i ? 'accent' : 'ink'}
          fill={active === i ? 'soft' : 'surface'}
          glow={active === i && c.during(5, 5)}
          delay={i * 0.1}
        />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} from={[230, STAGE_Y[i]! + 40]} to={[230, STAGE_Y[i + 1]! - 40]} trim={[2, 4]} width="hair" />
      ))}
      <Arrow from={[65, STAGE_Y[3]!]} to={[65, STAGE_Y[0]!]} bend={-0.22} trim={[0, 2]} width="hair" tone="faint" />

      <Table x={440} y={170} columns={['when', 'callback']} colW={[120, 380]} rowH={44} rows={timers.length ? timers : [['—', '(no timers)']]} label="loop._scheduled  (heap by when)" show={c.at(1)} highlightRows={c.during(3, 3) ? { 0: 'accent', 1: 'accent' } : {}} />
      <Box
        x={690}
        y={410}
        w={500}
        h={90}
        label="selector (epoll on Linux)"
        sub={`timeout = ${timeout}`}
        mono
        labelSize="sm"
        show={c.at(1)}
        tone={c.during(5, 5) || c.at(9) ? 'accent' : 'ink'}
        fill={c.during(5, 5) ? 'soft' : 'surface'}
        glow={c.during(5, 5)}
      />
      <Label x={690} y={480} size="xs" tone="success" show={c.during(5, 5)}>
        thread blocked in epoll_wait: 0% CPU
      </Label>
      <Queue x={440} y={610} capacity={5} items={ready} label="loop._ready" show={c.at(1)} />
      <Arrow from={[690, 455]} to={[690, 556]} tone="success" label="fd readable → callback" labelSize="xs" labelOffset={140} show={c.at(9)} trim={[4, 8]} />
    </>
  );
}

export default defineChapter({
  title: 'Inside the loop: ready queue, timers, selector',
  steps: [
    {
      caption: 'The event loop is a `while` loop around one method, `_run_once`. Each pass does four things, always in this order.',
      notes: 'Paraphrased from Lib/asyncio/base_events.py, BaseEventLoop._run_once (CPython 3.12). The default loop on Unix is a selector event loop (selectors.DefaultSelector → epoll on Linux, kqueue on macOS/BSD). On Windows the default since 3.8 is ProactorEventLoop (IOCP, completion-based), which has no selector but the same ready queue and timer heap.',
    },
    { caption: 'It owns three data structures: a **ready queue** of callbacks to run now, a **heap of timers** sorted by due time, and a **selector** that watches sockets. Our two-greeting program starts with main’s first step queued.' },
    { caption: 'Stage 4 runs main’s step: it creates tasks t1 and t2 (each queued with `call_soon`) and then awaits t1, which ends main’s step.' },
    {
      caption: 'Next pass. The queue is not empty, so the timeout is 0 and `select` just polls. Stage 4 runs t1 and t2: each prints `start`, and each `asyncio.sleep(1)` becomes a timer: `call_later(1, set_result, fut)`.',
      notes: 'asyncio.sleep(delay) creates a future and calls loop.call_later(delay, futures._set_result_unless_cancelled, future, result), then awaits the future.',
    },
    { caption: 'Now the ready queue is empty and two timers are due at `t = 1.000`. Stage 1 has to choose how long `select` may sleep.' },
    {
      caption: 'The timeout is the time until the earliest timer: **1 second**. The thread sleeps inside `epoll_wait` — no busy loop, no CPU — until a socket becomes ready or the timeout expires.',
      duration: 9000,
      checkpoint: {
        prompt: 'The ready queue is empty, and the earliest timer is due 1.0 s from now. What timeout does the loop pass to select()?',
        options: ['0 — keep polling', '≈ 1.0 s — the time to the earliest timer', 'None — wait forever'],
        answer: 1,
        explanation: 'timeout = 0 if callbacks are ready; otherwise min(time to the earliest timer, a large cap); None only if there are no timers at all.',
      },
      notes: '_run_once: timeout = 0 if self._ready or stopping; elif self._scheduled: min(max(0, when - self.time()), MAXIMUM_SELECT_TIMEOUT); else None (block until I/O).',
    },
    { caption: 'At `t = 1.000` select returns with no I/O events. Stage 3 pops every timer whose time has come and moves its callback onto the ready queue.' },
    {
      caption: 'Stage 4 runs `set_result` on both futures. Each future schedules its waiting task’s wake-up with `call_soon` — but those run on the **next** pass. Each pass runs only the callbacks that were queued when it started.',
      notes: 'The code takes ntodo = len(self._ready) and runs exactly that many. Callbacks scheduled by callbacks wait for the next pass, after another select — so a callback that keeps rescheduling itself cannot starve I/O polling.',
    },
    { caption: 'Next pass: t1 resumes and prints `end a`; t2 prints `end b`. Both tasks finish, which schedules main’s wake-up. Main resumes, finishes, and the loop stops. Every line of our program ran inside stage 4.' },
    {
      caption: 'Sockets work the same way. When a task awaits a read, the transport has registered the socket with the selector. When `select` reports it readable, its callback goes on the ready queue and resolves the future the task is waiting on.',
      duration: 9500,
    },
  ],
  Scene,
});
