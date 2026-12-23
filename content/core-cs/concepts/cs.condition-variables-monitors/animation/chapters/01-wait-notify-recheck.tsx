'use client';
import { Box, CodeBlock, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   lock ink · consumers C1, C2 info · producer P success
 *   the item in flight warning · the bug danger
 */

const CODE = `cv = Condition()
items = []

def consumer():
    with cv:
        while not items:
            cv.wait()
        return items.pop()

def producer(x):
    with cv:
        items.append(x)
        cv.notify()`;

const CY = 140;
const LH = 38;
const LOCK: [number, number] = [760, 260];
const ITEMS: [number, number] = [760, 380];
const ROOM: [number, number] = [760, 540];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = s <= 6;
  const holder = c.pick<string>({ 0: 'free', 1: 'held by C1', 2: 'free', 3: 'held by P', 5: 'held by C2', 6: 'held by C1' });
  const items = c.pick<string>({ 0: '[ ]', 3: "['x']", 5: '[ ]' });
  const room = c.pick<string>({ 0: 'empty', 2: 'C1 (asleep)', 4: 'empty', 6: 'C1 (asleep again)' });
  const hl = c.pick<number[]>({ 0: [6], 1: [5, 6], 2: [7], 3: [11, 12], 4: [13], 5: [8], 6: [6, 7] });
  const lockTone = s === 3 || s === 4 ? 'success' : s >= 1 && s !== 2 ? 'info' : 'ink';

  return (
    <>
      <SceneTitle sub="sleep until the data is ready, then check again">Condition variables</SceneTitle>

      <CodeBlock x={20} y={CY} w={500} lineH={LH} code={CODE} highlight={hl} highlightTone={s === 6 ? 'danger' : 'accent'} focus show={code} />

      <Swimlane x={540} y={CY} w={440} h={560} title="cv: one lock + a wait room" tone="ink" show={code} />
      <Box x={LOCK[0]} y={LOCK[1]} w={380} h={72} tag="lock" label={holder} labelSize="sm" tone={lockTone} fill="soft" show={code} glow={s === 1 || s === 3 || s === 5} glowTone={lockTone} />
      <Box x={ITEMS[0]} y={ITEMS[1]} w={380} h={72} tag="items (shared data)" label={items} mono labelSize="sm" tone="ink" fill="surface" show={code} glow={s === 1 || s === 6} glowTone={s === 6 ? 'danger' : 'accent'} />
      <Box x={ROOM[0]} y={ROOM[1]} w={380} h={130} tag="wait room: asleep, using no CPU" label={room} labelSize="sm" tone="info" fill="soft" dashed show={code} />

      {/* step 0: the naive way */}
      <Label x={760} y={650} size="sm" tone="danger" wrap={400} show={s === 0} delay={0.6}>
        without cv: check, check, check… burning CPU
      </Label>

      {/* step 2: C1 releases the lock and goes to sleep in one move */}
      {s === 2 && <Travel key="c1-sleep" path={[[LOCK[0], LOCK[1] + 30], [ROOM[0], ROOM[1]]]} label="C1" tone="info" absorb duration={1.1} delay={0.4} />}
      {/* step 3: the producer adds an item */}
      {s === 3 && <Travel key="x-in" path={[[640, LOCK[1]], [ITEMS[0], ITEMS[1]]]} label="'x'" tone="warning" absorb duration={1} delay={0.5} />}
      {/* step 4: notify wakes C1, which now wants the lock */}
      {s === 4 && <Travel key="c1-wake" path={[[ROOM[0], ROOM[1]], [ROOM[0], 440], [900, 440], [900, LOCK[1] + 50]]} label="C1" tone="info" duration={1.4} delay={0.4} />}
      <Label x={760} y={650} size="sm" tone="info" wrap={400} show={s === 4} delay={1.7}>
        C1 is awake, but must re-take the lock first
      </Label>
      {/* step 5: C2 sneaks in and takes the item */}
      {s === 5 && <Travel key="x-out" path={[[ITEMS[0], ITEMS[1]], [620, ITEMS[1]], [620, 655]]} label="'x' → C2" tone="warning" duration={1.2} delay={0.5} />}
      {/* step 6: C1 checks again and goes back to sleep */}
      {s === 6 && <Travel key="c1-again" path={[[LOCK[0], LOCK[1] + 30], [ROOM[0], ROOM[1]]]} label="C1" tone="info" absorb duration={1.1} delay={1.4} />}
      <Label x={760} y={650} size="sm" tone="danger" wrap={400} show={s === 6} delay={0.5}>
        with an if: pop() on an empty list crashes
      </Label>

      {/* step 7: monitor */}
      <Box x={500} y={250} w={760} h={92} label="monitor" sub="an object that keeps shared data, one lock and its condition variables together" labelSize="md" tone="accent" fill="soft" show={s === 7} />
      <Box x={240} y={430} w={300} h={130} label="one lock" sub="every method runs holding it" labelSize="sm" tone="ink" fill="surface" show={s === 7} delay={0.4} />
      <Box x={500} y={430} w={200} h={130} label="the data" sub="items" labelSize="sm" tone="ink" fill="surface" show={s === 7} delay={0.6} />
      <Box x={760} y={430} w={300} h={130} label="condition vars" sub="wait room per condition" labelSize="sm" tone="info" fill="soft" show={s === 7} delay={0.8} />
      <Label x={500} y={580} size="sm" tone="muted" wrap={820} show={s === 7} delay={1.1}>
        Java gives every object a built-in monitor; in Python you build one with a class and a Condition.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        A condition variable lets a thread sleep until shared data changes. wait() releases the lock and sleeps; notify() wakes a waiter, which re-takes the lock and re-checks the condition in a while loop.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Wait, notify, check again',
  steps: [
    { caption: 'A consumer thread needs an item, but the shared list `items` is empty. Checking it again and again in a loop, called **busy-waiting**, burns a whole CPU core doing nothing useful.', duration: 11000 },
    { caption: 'A **condition variable** (`cv`) is a lock plus a wait room. Consumer C1 takes the lock and checks the condition: `items` is empty, so it cannot go on.', duration: 10000 },
    { caption: '`cv.wait()` does two things in one step: it **releases the lock** and puts C1 to sleep in the wait room. A sleeping thread uses no CPU. Because both happen together, no notify can slip in between and be missed.', duration: 13000 },
    { caption: 'Now the lock is free, so producer P can take it and append `\'x\'` to `items`.', duration: 8500 },
    { caption: '`cv.notify()` wakes one sleeping waiter. C1 leaves the wait room, but it cannot run yet: it has to **re-take the lock** first, and P still holds it.', duration: 11000 },
    { caption: 'P leaves the `with` block and the lock is released. But a second consumer, C2, gets the lock first and takes `\'x\'`. The list is empty again.', duration: 11000 },
    {
      caption: 'C1 finally gets the lock and goes back to line 6. The `while` loop **checks again**: still empty, so it waits again. With an `if`, it would skip the check and `pop()` from an empty list.',
      duration: 14000,
      checkpoint: {
        prompt: 'C1 wakes up and re-takes the lock, but C2 already took the item. What must C1 do?',
        options: ['Pop the item: it was notified, so one must be there', 'Check the condition again, and wait again if it is false', 'Raise an error'],
        answer: 1,
        explanation: 'Being woken only means "something changed, look again". Another thread can get there first, and some systems also wake threads with no notify at all (a spurious wakeup). So always wait inside a `while` loop.',
      },
    },
    { caption: 'A **monitor** packages this pattern: an object whose shared data is reached only through methods that all hold one lock, with condition variables for waiting inside. Callers never touch the lock themselves.', duration: 12000 },
    { caption: 'The interview answer: wait() releases the lock and sleeps in one step, notify() wakes a waiter, and the woken thread re-checks the condition in a `while` loop because the world may have changed.', duration: 10000 },
  ],
  Scene,
});
