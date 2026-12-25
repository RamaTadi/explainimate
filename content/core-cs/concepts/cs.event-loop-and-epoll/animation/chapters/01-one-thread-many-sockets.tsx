'use client';
import { Arrow, Box, Cells, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Timeline, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   our one thread info · the OS (kernel) ink · arriving data warning
 *   ready sockets accent · handled success · a slow handler danger
 */

const SX = 200;
const sy = (i: number) => 215 + i * 78;
const READY = [1, 4];
const OS_X = 360;
const OS_W = 330;
const TH: [number, number] = [840, 400];

const LOOP = `while True:
    for key, _ in sel.select():  # wait for ready
        handle(key.fileobj)      # data is there
    # then wait again`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 3;
  const ready = (i: number) => READY.includes(i) && s >= 2 && s <= 3;

  return (
    <>
      <SceneTitle sub="one thread, many connections">Event loop and epoll</SceneTitle>

      {/* steps 0-3: six sockets, the OS, one thread */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Box key={`s${i}`} x={SX} y={sy(i)} w={170} h={56} label={`socket ${i + 1}`} labelSize="sm" tone={ready(i) ? 'accent' : 'ink'} fill={ready(i) ? 'soft' : 'surface'} glow={ready(i) && s === 2} show={main} delay={i * 0.06} />
      ))}
      {s === 2 && READY.map((i, k) => <Travel key={`d${i}`} path={[[20, sy(i)], [112, sy(i)]]} label="data" size="xs" tone="warning" absorb delay={0.8 + k * 0.9} duration={0.9} />)}

      <Swimlane x={OS_X} y={170} w={OS_W} h={490} title="OS (kernel)" sub="watches for the thread" tone="ink" active={s >= 1 && s <= 3} show={main && s >= 1} />
      <Cells x={OS_X + 22} y={330} cell={42} gap={7} indices={false} label="watch list" values={[1, 2, 3, 4, 5, 6]} highlight={s >= 2 ? { 1: 'accent', 4: 'accent' } : {}} show={main && s >= 1} stagger={0.08} />
      <Cells x={OS_X + 22} y={470} cell={42} gap={7} indices={false} label="ready list" values={s >= 2 ? [2, 5] : []} keys={['r2', 'r5']} highlight={{ 0: 'accent', 1: 'accent' }} show={main && s >= 1} stagger={0.4} delay={s === 2 ? 1.6 : 0} />

      <NetNode kind="thread" x={TH[0]} y={TH[1]} size={110} label="one thread" sub={s === 2 ? 'asleep in select()' : s === 3 ? 'handling 2, then 5' : undefined} tone="info" glow={s === 3} show={main} />
      <Arrow from={[TH[0] - 60, TH[1] - 40]} to={[OS_X + OS_W + 10, 300]} tone="info" label="register" labelOffset={-24} show={s === 1} delay={0.4} />
      <Arrow from={[TH[0] - 60, TH[1]]} to={[OS_X + OS_W + 10, TH[1]]} tone="info" label="wait" show={s === 2} delay={0.2} />
      {s === 3 && <Travel key="rl" path={[[OS_X + OS_W - 20, 470], [TH[0] - 60, TH[1] + 20]]} label="2, 5" size="xs" tone="accent" absorb delay={0.3} duration={1.2} />}
      <Label x={TH[0]} y={TH[1] + 160} size="sm" tone="success" wrap={310} show={s === 3} delay={1.6}>
        read and reply at once
      </Label>
      <Label x={TH[0]} y={TH[1] + 225} size="xs" tone="faint" wrap={240} show={s === 3} delay={1.9}>
        sockets 1, 3, 4, 6 are not touched
      </Label>

      {/* step 4: the loop */}
      <CodeBlock x={60} y={170} w={880} code={LOOP} highlight={[2, 3]} title="the event loop" show={s === 4} />
      <Label x={500} y={470} size="sm" tone="muted" wrap={860} show={s === 4} delay={0.6}>
        Wait for events, handle each ready socket, repeat. Idle connections cost no thread at all.
      </Label>

      {/* step 5: select vs epoll */}
      <Swimlane x={50} y={160} w={900} h={230} title="select" sub="hand over all sockets every call; OS checks every one" tone="ink" show={s === 5} />
      <Cells x={110} y={310} cell={56} gap={10} indices={false} values={[1, 2, 3, 4, 5, 6, '…', 'N']} highlight={{ 0: 'muted', 1: 'accent', 2: 'muted', 3: 'muted', 4: 'accent', 5: 'muted', 7: 'muted' }} show={s === 5} stagger={0.15} />
      <Label x={810} y={310} size="sm" tone="muted" show={s === 5} delay={1.4}>
        work grows with N
      </Label>
      <Swimlane x={50} y={420} w={900} h={230} title="epoll" sub="register once; OS keeps a ready list as data arrives" tone="info" show={s === 5} delay={0.3} />
      <Cells x={110} y={570} cell={56} gap={10} indices={false} values={[2, 5]} highlight={{ 0: 'accent', 1: 'accent' }} show={s === 5} delay={1.6} stagger={0.2} />
      <Label x={540} y={570} size="sm" tone="info" wrap={500} show={s === 5} delay={2} anchor="start">
        work grows with the ready ones only
      </Label>

      {/* step 6: a slow handler stalls everyone */}
      <Timeline
        x={60}
        y={260}
        w={880}
        laneH={90}
        labelW={200}
        domain={[0, 10]}
        lanes={[
          { id: 't', label: 'the thread', segments: [{ start: 0, end: 7, tone: 'danger', label: 'socket 2: heavy work' }, { start: 7, end: 8.2, tone: 'success', label: 'sock 5' }] },
          { id: 'w', label: 'socket 5', segments: [{ start: 0.3, end: 7, ghost: true, label: 'ready, but waiting' }] },
        ]}
        show={s === 6}
      />
      <Label x={500} y={540} size="sm" tone="danger" wrap={860} show={s === 6} delay={0.8}>
        One slow handler freezes every connection. Push heavy work to a thread or process pool.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        One thread registers many non-blocking sockets, sleeps until some are ready, handles only those, and repeats. epoll returns just the ready ones. Never block inside the loop.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One thread, many sockets',
  steps: [
    { caption: 'A server has six open connections, each a socket, and only **one thread**. Most connections are idle most of the time. How can one thread serve them all without getting stuck on any one?', duration: 10500 },
    { caption: 'The thread makes every socket non-blocking and **registers** them with the OS: "watch these for me". The OS keeps them in a **watch list**.', duration: 9500 },
    { caption: 'Now the thread makes **one** call and sleeps until **any** socket is ready. Data arrives for sockets 2 and 5. The OS marks them ready, adding them to a **ready list**.', duration: 11000 },
    {
      caption: 'The wait returns only the ready sockets: 2 and 5. The thread reads and replies to each. The data is already there, so nothing waits. The other four are not touched.',
      duration: 11000,
      checkpoint: {
        prompt: 'Data has arrived for sockets 2 and 5. Which sockets does the thread read from now?',
        options: ['All six, one after another', 'Only 2 and 5', 'Only 2: it can handle one per wait'],
        answer: 1,
        explanation: 'The wait call returns the list of ready sockets, and the thread handles each of them. Idle sockets are skipped, so no read ever waits.',
      },
    },
    { caption: 'That cycle is the **event loop**: wait for events, handle each ready socket, repeat. Waiting on many sockets in one call is **I/O multiplexing**. Python\'s `selectors`, `asyncio`, Node.js and nginx all work this way.', duration: 11500 },
    { caption: '**select** gets the whole list on every call and the OS checks every socket, so cost grows with the total N. **epoll** keeps the list inside the OS and fills a ready list as data arrives: each wait costs only as much as the ready sockets.', duration: 13000 },
    { caption: 'The catch: there is one thread. If handling socket 2 means heavy computing or a blocking call, socket 5 sits ready but ignored. Keep handlers short; send slow work to a pool of threads or processes.', duration: 11500 },
    { caption: 'The interview answer: an event loop registers many non-blocking sockets, sleeps in one call until some are ready, handles only those, and repeats. epoll scales because it returns only ready sockets. Never block in the loop.', duration: 11500 },
  ],
  Scene,
});
