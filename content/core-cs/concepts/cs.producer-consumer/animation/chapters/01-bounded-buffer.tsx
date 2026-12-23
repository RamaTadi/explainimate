'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Swimlane, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   producer P success · consumer C info · items in flight warning
 *   semaphore counters ink (accent when they change) · mutex muted · problems danger
 */

const CODE = `buf = []
empty = Semaphore(3)
full = Semaphore(0)
mutex = Lock()

def producer(x):
    empty.acquire()
    with mutex:
        buf.append(x)
    full.release()

def consumer():
    full.acquire()
    with mutex:
        x = buf.pop(0)
    empty.release()
    return x`;

const BX = 622;
const BY = 300;
const CELL = 88;
const GAP = 8;
const cx = (i: number) => cellX(BX, i, CELL, GAP);
const P: [number, number] = [650, 620];
const C: [number, number] = [870, 620];

interface St {
  buf: (string | null)[];
  keys: string[];
  empty: number;
  full: number;
  p: string;
  c: string;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const panel = s <= 6;
  const st = c.pick<St>({
    0: { buf: [null, null, null], keys: ['s0', 's1', 's2'], empty: 3, full: 0, p: 'ready', c: 'idle' },
    1: { buf: ['a', null, null], keys: ['a', 's1', 's2'], empty: 2, full: 1, p: 'made a', c: 'idle' },
    2: { buf: ['a', 'b', 'c'], keys: ['a', 'b', 'c'], empty: 0, full: 3, p: 'made b, c', c: 'idle' },
    3: { buf: ['a', 'b', 'c'], keys: ['a', 'b', 'c'], empty: 0, full: 3, p: 'asleep on empty', c: 'idle' },
    4: { buf: ['b', 'c', 'd'], keys: ['b', 'c', 'd'], empty: 0, full: 3, p: 'woke, added d', c: 'took a' },
    5: { buf: [null, null, null], keys: ['s0', 's1', 's2'], empty: 3, full: 0, p: 'idle', c: 'asleep on full' },
  });
  const hl = c.pick<number[]>({ 0: [2, 3], 1: [7, 9, 10], 2: [7], 3: [7], 4: [13, 15, 16], 5: [13], 6: [8, 9, 14, 15] });
  const pTone = s === 3 ? 'danger' : 'success';
  const cTone = s === 5 ? 'danger' : 'info';

  return (
    <>
      <SceneTitle sub="a fixed-size buffer shared by two threads">Producer-consumer</SceneTitle>

      <CodeBlock x={20} y={140} w={500} lineH={32} code={CODE} highlight={hl} focus show={s <= 7} />

      <Swimlane x={540} y={140} w={440} h={570} title="bounded buffer (3 slots)" tone="ink" show={panel} />
      <Cells x={BX} y={BY} cell={CELL} gap={GAP} values={st.buf} keys={st.keys} show={panel} highlight={s === 3 ? { 0: 'danger', 1: 'danger', 2: 'danger' } : {}} />
      <Box x={650} y={455} w={190} h={96} tag="empty (free)" label={String(st.empty)} mono labelSize="lg" tone={s === 3 ? 'danger' : 'ink'} fill="surface" show={panel} glow={s === 1 || s === 2 || s === 5} />
      <Box x={870} y={455} w={190} h={96} tag="full (filled)" label={String(st.full)} mono labelSize="lg" tone={s === 5 ? 'danger' : 'ink'} fill="surface" show={panel} glow={s === 1 || s === 2 || s === 5} />
      <Box x={P[0]} y={P[1]} w={190} h={80} label="P" sub={st.p} labelSize="sm" tone={pTone} fill="soft" show={panel} glow={s === 3} glowTone="danger" />
      <Box x={C[0]} y={C[1]} w={190} h={80} label="C" sub={st.c} labelSize="sm" tone={cTone} fill="soft" show={panel} glow={s === 5} glowTone="danger" />

      {s === 1 && <Travel key="a" path={[[P[0], P[1] - 40], [P[0], 380], [cx(0), 380], [cx(0), BY]]} label="a" tone="warning" absorb duration={1.3} delay={0.4} />}
      {s === 2 && <Travel key="b" path={[[P[0], P[1] - 40], [P[0], 380], [cx(1), 380], [cx(1), BY]]} label="b" tone="warning" absorb duration={1.1} delay={0.3} />}
      {s === 2 && <Travel key="c" path={[[P[0], P[1] - 40], [P[0], 380], [cx(2), 380], [cx(2), BY]]} label="c" tone="warning" absorb duration={1.1} delay={1.5} />}
      {s === 4 && <Travel key="a-out" path={[[cx(0), BY], [cx(0), 380], [C[0], 380], [C[0], C[1] - 40]]} label="a" tone="warning" absorb duration={1.3} delay={0.3} />}
      {s === 4 && <Travel key="d" path={[[P[0], P[1] - 40], [P[0], 380], [cx(2), 380], [cx(2), BY]]} label="d" tone="warning" absorb duration={1.2} delay={1.9} />}
      <Label x={760} y={210} size="sm" tone="muted" show={s === 0} delay={0.5}>
        invariant: empty + full = 3
      </Label>
      <Label x={760} y={210} size="sm" tone="danger" show={s === 3} delay={0.4}>
        empty is 0 → acquire() sleeps
      </Label>
      <Label x={760} y={210} size="sm" tone="danger" show={s === 5}>
        full is 0 → acquire() sleeps
      </Label>
      <Label x={760} y={210} size="sm" tone="muted" show={s === 6}>
        mutex: one thread in buf at a time
      </Label>

      {/* step 7: the wrong order */}
      <CodeBlock x={560} y={160} w={420} lineH={40} title="wrong order" code={'def producer(x):\n    with mutex:\n        empty.acquire()\n        buf.append(x)'} highlight={[2, 3]} highlightTone="danger" show={s === 7} />
      <Label x={770} y={470} size="sm" tone="danger" wrap={400} show={s === 7} delay={0.6}>
        P sleeps on a full buffer while holding the mutex. C needs the mutex to make room. Both wait forever: a deadlock.
      </Label>
      <Label x={770} y={610} size="sm" tone="success" wrap={400} show={s === 7} delay={1.2}>
        Rule: wait on the counting semaphore first, take the mutex last.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        A bounded buffer uses two semaphores: empty counts free slots and blocks a producer when the buffer is full; full counts items and blocks a consumer when it is empty. A mutex guards the buffer itself.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A bounded buffer with two semaphores',
  steps: [
    { caption: 'A **producer** thread P makes items and a **consumer** thread C uses them. They share a **bounded buffer**: a queue with only 3 slots. Two semaphores count it: `empty` (free slots) starts at 3 and `full` (filled slots) at 0.', duration: 13500 },
    { caption: 'P makes `a`. `empty.acquire()` takes a free slot (3 → 2). Under the mutex it appends `a`, then `full.release()` announces one more item (0 → 1).', duration: 12000 },
    { caption: 'P keeps going and adds `b` and `c`. Now `empty` is 0 and `full` is 3: every slot is taken.', duration: 9000 },
    {
      caption: 'P wants to add `d` and calls `empty.acquire()`. The count is already 0, so the call **blocks**: P sleeps, using no CPU, until a slot frees up.',
      duration: 11000,
      checkpoint: {
        prompt: 'The buffer is full (empty = 0). What happens when P calls empty.acquire() to add d?',
        options: ['d overwrites the oldest item', 'P sleeps until a consumer frees a slot', 'P gets an error and drops d'],
        answer: 1,
        explanation: 'A semaphore at 0 makes acquire() wait. The producer is paused, not failed, and nothing is overwritten.',
      },
    },
    { caption: 'C calls `full.acquire()` (3 → 2), takes `a` from the front, then `empty.release()` frees a slot (0 → 1). That release **wakes P**, which takes the slot again (1 → 0) and adds `d`; its own `full.release()` puts `full` back to 3.', duration: 15000 },
    { caption: 'The mirror case: C drains `b`, `c` and `d`. Now `full` is 0, so the next `full.acquire()` puts the **consumer** to sleep until P produces again.', duration: 11000 },
    { caption: 'The semaphores only count slots. The **mutex** protects the list itself, so two threads never change `buf` at the same moment.', duration: 10000 },
    { caption: 'Order matters. If P takes the mutex first and then sleeps on a full buffer, it still holds the mutex. C can never get in to make room, so both wait forever: a **deadlock**. Wait on the semaphore first, lock second.', duration: 14000 },
    { caption: 'The interview answer: `empty` starts at N and blocks producers when full, `full` starts at 0 and blocks consumers when empty, and a mutex guards the buffer, always taken after the semaphore.', duration: 10500 },
  ],
  Scene,
});
