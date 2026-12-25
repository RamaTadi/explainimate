'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   thread T1 info · T2 accent · T3 success · the lock ink (free) / warning (held)
 *   the critical section ink · a lock that is never released danger
 */

const CODE = `lock = threading.Lock()

def work():
    global count
    for _ in range(1_000_000):
        with lock:
            count += 1
        # lock released here`;

const BUG = `lock.acquire()
count += 1
risky()         # raises
lock.release()  # never runs`;

const ROOM: Point = [740, 330];
const LOCK: Point = [740, 190];
const HOME: Point[] = [
  [130, 650],
  [300, 650],
  [470, 650],
];
const WAIT: Point[] = [
  [650, 530],
  [830, 530],
];

type T = { id: string; tone: Tone; at: Record<number, Point>; sub: Record<number, string> };
const THREADS: T[] = [
  { id: 'T1', tone: 'info', at: { 0: HOME[0]!, 1: ROOM, 3: HOME[0]!, 4: WAIT[1]!, 5: HOME[0]! }, sub: { 0: 'ready', 1: 'inside', 3: 'done', 4: 'waiting forever', 5: 'done' } },
  { id: 'T2', tone: 'accent', at: { 0: HOME[1]!, 2: WAIT[0]!, 3: ROOM, 4: HOME[1]! }, sub: { 0: 'ready', 2: 'asleep', 3: 'inside', 4: 'raised an error' } },
  { id: 'T3', tone: 'success', at: { 0: HOME[2]!, 2: WAIT[1]!, 3: WAIT[1]!, 4: WAIT[0]!, 5: ROOM }, sub: { 0: 'ready', 2: 'asleep', 4: 'waiting forever', 5: 'inside' } },
];
const HOLDER: Record<number, string> = { 0: 'free', 1: 'held by T1', 3: 'held by T2', 4: 'never released', 5: 'held by T3' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const holder = c.pick(HOLDER);
  const stuck = s === 4;

  return (
    <>
      <SceneTitle sub="one thread inside, the rest wait">Mutex</SceneTitle>

      <CodeBlock x={40} y={140} w={490} lineH={38} code={stuck ? BUG : CODE} highlight={c.pick<number[]>({ 0: [6, 7], 1: [6], 3: [8], 4: [3, 4], 5: [6, 8], 6: [] })} highlightTone={stuck ? 'danger' : 'accent'} />

      <Box x={LOCK[0]} y={LOCK[1]} w={320} h={60} label={`lock: ${holder}`} labelSize="sm" mono tone={stuck ? 'danger' : holder === 'free' ? 'ink' : 'warning'} fill="soft" glow={s === 1 || s === 3 || s === 4} glowTone={stuck ? 'danger' : 'warning'} />
      <Box x={ROOM[0]} y={ROOM[1]} w={360} h={150} tone={stuck ? 'danger' : 'ink'} fill="none" dashed tag="critical section: count += 1" />
      <Label x={740} y={460} size="xs" tone="faint">
        waiting to acquire
      </Label>

      {THREADS.map((t) => {
        const at = c.pick(t.at);
        const sub = c.pick(t.sub);
        const bad = sub === 'waiting forever' || sub === 'raised an error';
        return <Box key={t.id} x={at[0]} y={at[1]} w={160} h={80} label={t.id} sub={sub} tone={bad ? 'danger' : t.tone} fill="soft" opacity={sub === 'done' ? 0.45 : 1} glow={at === ROOM} glowTone={t.tone} delay={t.id === 'T2' && s === 3 ? 1 : t.id === 'T3' && s === 5 ? 1.2 : 0} />;
      })}

      {/* acquire / release requests travelling to the lock */}
      {s === 1 && <Travel key="a1" path={[[HOME[0]![0], HOME[0]![1] - 40], [HOME[0]![0], LOCK[1]], [LOCK[0] - 162, LOCK[1]]]} label="acquire" size="xs" tone="info" absorb duration={1} />}
      {s === 2 && <Travel key="a2" path={[[HOME[1]![0], HOME[1]![1] - 40], [HOME[1]![0], 460], [WAIT[0]![0] - 82, 460]]} label="acquire: busy" size="xs" tone="accent" absorb duration={1} />}
      {s === 3 && <Travel key="r1" path={[[ROOM[0], ROOM[1] - 40], [ROOM[0], LOCK[1] + 32]]} label="release" size="xs" tone="info" absorb duration={0.7} />}
      {s === 5 && <Travel key="r2" path={[[HOME[1]![0] + 82, HOME[1]![1]], [600, HOME[1]![1]], [600, LOCK[1]], [LOCK[0] - 162, LOCK[1]]]} label="auto release" size="xs" tone="success" absorb duration={1.1} />}

      <Label x={740} y={720} size="sm" tone="danger" show={stuck} delay={1.2}>
        no error message: the program just hangs
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One at a time',
  steps: [
    { caption: 'A **mutex** (mutual exclusion) is a lock only one thread can hold. Each thread wraps the critical section `count += 1` in `with lock:`. Three threads want in; the lock is free.', duration: 10000 },
    { caption: 'T1 asks to **acquire** the lock. It is free, so T1 takes it and enters the critical section.', duration: 8000 },
    { caption: 'T2 and T3 ask too, but the lock is held. They are **blocked**: they wait, asleep, without using the CPU, until the lock is free.', duration: 9500 },
    { caption: 'T1 leaves the block, so the lock is **released**. One waiting thread, T2, now acquires it and enters. `count` is only ever changed by one thread at a time, so no update is lost.', duration: 11000 },
    {
      caption: 'Now a bug: code that acquires by hand, and `risky()` raises an error. T2 dies before `lock.release()`. The lock stays **held forever**, and T3 and T1 wait forever. The program hangs.',
      duration: 12500,
      checkpoint: {
        prompt: 'T2 acquires the lock by hand, then raises an error before lock.release(). What happens to T3, which is waiting?',
        options: ['It gets the lock when T2 dies', 'It waits forever', 'It gets an error too'],
        answer: 1,
        explanation: 'Nobody releases the lock, so it stays held. Every thread that needs it waits forever: the program hangs silently.',
      },
    },
    { caption: 'The fix: `with lock:` releases the lock when the block ends, **even if an error is raised**. T2 fails, the lock is released anyway, and T3 gets in.', duration: 10000 },
    { caption: 'The interview answer: a mutex is a lock one thread holds at a time. Acquire before the critical section, release after; others block until it is free. Release it automatically, with `with` or try/finally, so an error cannot leave it held.', duration: 12000 },
  ],
  Scene,
});
