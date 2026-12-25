'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   mutex lane warning (the lock and its owner) · semaphore lane success (the counter and permits)
 *   thread T1 info · thread T2 accent · a refused unlock danger
 * Same two threads in both lanes, so the only difference on screen is the primitive.
 */

const MX = 260;
const SX = 740;
const STATE_Y = 250;
const T_Y = 420;
const ROOM: Point = [MX, 590];

const T1M: Record<number, Point> = { 0: [MX - 110, T_Y], 1: ROOM, 3: [MX - 110, T_Y] };
const T2M: Record<number, Point> = { 0: [MX + 110, T_Y], 3: ROOM };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 5;
  const owner = c.pick<string>({ 0: 'free', 1: 'owner T1', 3: 'owner T2' });
  const count = c.pick<number>({ 0: 0, 5: 1, 6: 0 });
  const t2sem = c.pick<string>({ 0: 'consumer', 4: 'asleep', 5: 'awake' });

  return (
    <>
      <SceneTitle sub="the same two threads, two different tools">Mutex vs semaphore</SceneTitle>

      {/* ── mutex lane ── */}
      <Swimlane x={30} y={140} w={460} h={580} title="mutex" sub="lock with an owner" tone="warning" active={s >= 1 && s <= 3} dim={s >= 4 && s <= 5} show={lanes} />
      <Box x={MX} y={STATE_Y} w={240} h={60} label={`mutex: ${owner}`} labelSize="sm" mono tone="warning" fill="soft" glow={s === 1 || s === 3} glowTone="warning" show={lanes} />
      <Box x={ROOM[0]} y={ROOM[1]} w={300} h={130} tone="warning" fill="none" dashed show={lanes} />
      <Label x={MX} y={ROOM[1] + 50} size="xs" tone="faint" show={lanes}>
        critical section
      </Label>
      <Box x={c.pick(T1M)[0]} y={c.pick(T1M)[1]} w={130} h={70} label="T1" sub={s === 3 ? 'unlocked' : undefined} tone="info" fill="soft" show={lanes} />
      <Box x={c.pick(T2M)[0]} y={c.pick(T2M)[1]} w={130} h={70} label="T2" sub={s === 2 ? 'refused' : undefined} tone={s === 2 ? 'danger' : 'accent'} fill="soft" show={lanes} delay={s === 3 ? 1 : 0} glow={s === 2} glowTone="danger" />
      {s === 2 && <Travel key="bad-unlock" path={[[MX + 110, T_Y - 36], [MX + 110, STATE_Y + 30]]} label="unlock?" size="xs" tone="danger" duration={0.9} delay={0.3} />}
      <Label x={MX} y={340} size="sm" tone="danger" show={s === 2} delay={1.3}>
        error: T2 is not the owner
      </Label>

      {/* ── semaphore lane ── */}
      <Swimlane x={510} y={140} w={460} h={580} title="semaphore, starts at 0" sub="counter, no owner" tone="success" active={s >= 4 && s <= 5} dim={s >= 1 && s <= 3} show={lanes} />
      <Box x={SX} y={STATE_Y} w={240} h={60} label={`count: ${count}`} labelSize="sm" mono tone="success" fill="soft" glow={s === 5} glowTone="success" show={lanes} delay={s === 5 ? 1.1 : 0} />
      <Box x={SX - 110} y={T_Y} w={150} h={70} label="T1" sub={s === 5 ? 'signals' : 'producer'} tone="info" fill="soft" show={lanes} />
      <Box x={SX + 110} y={T_Y} w={150} h={70} label="T2" sub={t2sem} tone={s === 4 ? 'muted' : 'accent'} fill="soft" show={lanes} delay={s === 5 ? 2.2 : 0} />
      {s === 4 && <Travel key="wait" path={[[SX + 110, T_Y - 36], [SX + 110, STATE_Y + 30]]} label="wait" size="xs" tone="accent" absorb duration={0.8} delay={0.3} />}
      {s === 5 && <Travel key="sig" path={[[SX - 110, T_Y - 36], [SX - 110, STATE_Y + 30]]} label="signal" size="xs" tone="success" absorb duration={0.8} delay={0.3} />}
      {s === 5 && <Travel key="wake" path={[[SX + 30, STATE_Y + 30], [SX + 110, T_Y - 36]]} label="wake" size="xs" tone="success" absorb duration={0.7} delay={1.4} />}
      <Label x={SX} y={560} size="sm" tone="success" wrap={400} show={s === 5} delay={2.4}>
        A different thread signalled. That is the point.
      </Label>

      {/* ── summary ── */}
      <Table x={45} y={200} colW={[190, 330, 390]} rowH={62} show={s >= 6} columns={['', 'mutex', 'semaphore']} rows={[['owner?', 'yes: locker unlocks', 'no: anyone signals'], ['value', 'locked / free', 'count 0..N'], ['used for', 'protect shared data', 'count N things, signal'], ['binary sem.', '', 'can lock, no owner check']]} highlightCols={{ 1: 'warning', 2: 'success' }} highlightRows={s === 6 ? { 3: 'danger' } : {}} />
      <Label x={500} y={520} size="md" wrap={860} show={s === 7} delay={0.4}>
        Protecting shared data: mutex. Counting resources or signalling: semaphore.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Who may unlock?',
  steps: [
    { caption: 'Both tools can make a thread wait, so they look alike. The difference is **ownership**. Watch the same two threads, T1 and T2, use a **mutex** on the left and a **semaphore** on the right.', duration: 10500 },
    { caption: 'Mutex: T1 locks it and enters the critical section. T1 is now the mutex\'s **owner**.', duration: 7500 },
    {
      caption: 'T2 tries to unlock T1\'s mutex. It is **refused**: only the owner may unlock a mutex, and many lock types check this and raise an error.',
      duration: 10000,
      checkpoint: {
        prompt: 'T1 holds the mutex. T2 calls unlock on it. What should happen?',
        options: ['The mutex unlocks', 'It is refused: T2 is not the owner', 'T2 becomes the owner'],
        answer: 1,
        explanation: 'A mutex belongs to the thread that locked it. An owner-checking lock refuses an unlock from anyone else.',
      },
    },
    { caption: 'T1 unlocks its own mutex, and only then T2 can lock it and enter. A mutex is for **mutual exclusion**: one thread at a time inside.', duration: 9500 },
    { caption: 'Semaphore, starting at 0: T2 is a consumer that needs data. It calls **wait**; the count is 0, so T2 sleeps.', duration: 9000 },
    { caption: 'T1, the producer, prepares the data and calls **signal**. The count goes to 1 and T2 wakes. A *different* thread signalled: a semaphore has **no owner**, and that is exactly what makes signalling work.', duration: 12000 },
    { caption: 'Side by side. A **binary semaphore** (0 or 1) can keep threads out of a critical section, but it loses the owner check: a buggy thread can signal it by mistake and let two threads in, and nothing complains.', duration: 12000 },
    { caption: 'The interview answer: a mutex is a lock for mutual exclusion with an owner, so whoever locks it unlocks it. A semaphore is a permit counter with no owner, so any thread can signal it: use it to count resources or signal events.', duration: 12500 },
  ],
  Scene,
});
