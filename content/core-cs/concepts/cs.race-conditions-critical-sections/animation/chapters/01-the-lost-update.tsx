'use client';
import { Box, CodeBlock, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   thread T1 info · thread T2 accent · the shared count ink
 *   values in flight warning · the lost update danger · the protected result success
 * The start value 5 is illustrative; 1337757 is one real run of the code shown.
 */

const CODE = `def add_one(n):
    return n + 1

def work():
    global count
    for _ in range(1_000_000):
        count = add_one(count)`;

const L1 = 205;
const L2 = 795;
const COUNT: Point = [500, 300];
const COPY_Y = 240;
const ACT_Y = [350, 430, 510];
const ACTS = ['read count', 'add 1', 'write back'];

// which actions each thread has done by this step (count of the 3)
const DONE1: Record<number, number> = { 0: 0, 2: 1, 4: 3, 6: 0, 7: 3 };
const DONE2: Record<number, number> = { 0: 0, 3: 1, 5: 3, 6: 0, 8: 3 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s >= 1 && s <= 8;
  const d1 = c.pick(DONE1);
  const d2 = c.pick(DONE2);
  const count = c.pick<number>({ 0: 5, 4: 6, 6: 5, 7: 6, 8: 7 });
  const copy1 = c.pick<string>({ 0: '—', 2: '5', 4: '6', 6: '—', 7: '6' });
  const copy2 = c.pick<string>({ 0: '—', 3: '5', 5: '6', 6: '—', 8: '7' });
  const countTone: Tone = s === 5 ? 'danger' : s === 8 ? 'success' : 'ink';
  const waiting = s === 7;

  const lane = (x: number, done: number, tone: Tone, now: number[], faded = false) =>
    ACTS.map((a, i) => (
      <Box key={`${x}-${a}`} x={x} y={ACT_Y[i]!} w={220} h={60} label={a} labelSize="sm" tone={i < done ? tone : 'muted'} fill={i < done ? 'soft' : 'surface'} glow={now.includes(i)} glowTone={tone} show={lanes} opacity={faded ? 0.35 : 1} />
    ));

  return (
    <>
      <SceneTitle sub="when the answer depends on timing">Race conditions</SceneTitle>

      {/* step 0: the code and the surprise */}
      <CodeBlock x={60} y={150} w={560} lineH={42} code={CODE} highlight={[7]} show={s === 0} />
      <Label x={800} y={200} size="sm" tone="muted" show={s === 0} delay={0.3}>
        2 threads run work()
      </Label>
      <Label x={800} y={300} size="sm" tone="faint" show={s === 0} delay={0.6}>
        expected
      </Label>
      <Label x={800} y={345} size="lg" mono show={s === 0} delay={0.6}>
        2000000
      </Label>
      <Label x={800} y={440} size="sm" tone="faint" show={s === 0} delay={1.4}>
        one real run
      </Label>
      <Label x={800} y={485} size="lg" mono tone="danger" show={s === 0} delay={1.4}>
        1337757
      </Label>

      {/* the two threads and the shared counter */}
      <Swimlane x={L1 - 145} y={150} w={290} h={420} title="thread T1" tone="info" active={s === 2 || s === 4 || s === 7} show={lanes} />
      <Swimlane x={L2 - 145} y={150} w={290} h={420} title="thread T2" tone="accent" active={s === 3 || s === 5 || s === 8} dim={waiting} show={lanes} />
      <Box x={L1} y={COPY_Y} w={220} h={56} label={`own copy: ${copy1}`} mono labelSize="sm" tone="info" fill="surface" show={lanes} />
      <Box x={L2} y={COPY_Y} w={220} h={56} label={`own copy: ${copy2}`} mono labelSize="sm" tone="accent" fill="surface" show={lanes} opacity={waiting ? 0.35 : 1} />
      {lane(L1, d1, 'info', s === 2 ? [0] : s === 4 ? [2] : [])}
      {lane(L2, d2, 'accent', s === 3 ? [0] : s === 5 ? [2] : [], waiting)}
      <Box x={COUNT[0]} y={COUNT[1]} w={170} h={100} tag="shared" label={`count = ${count}`} mono labelSize="sm" tone={countTone} fill={countTone === 'ink' ? 'surface' : 'soft'} glow={s === 5 || s === 8} glowTone={countTone} show={lanes} />

      {/* values travelling between the counter and the threads */}
      {(s === 2 || s === 7) && <Travel key={`r1-${s}`} path={[[COUNT[0] - 88, COUNT[1] - 20], [L1 + 112, COPY_Y]]} label="5" size="xs" tone="warning" absorb delay={0.3} duration={1} />}
      {(s === 3 || s === 8) && <Travel key={`r2-${s}`} path={[[COUNT[0] + 88, COUNT[1] - 20], [L2 - 112, COPY_Y]]} label={s === 8 ? '6' : '5'} size="xs" tone="warning" absorb delay={0.3} duration={1} />}
      {(s === 4 || s === 7) && <Travel key={`w1-${s}`} path={[[L1 + 112, ACT_Y[2]!], [COUNT[0], ACT_Y[2]!], [COUNT[0], COUNT[1] + 52]]} label="6" size="xs" tone="warning" absorb delay={s === 7 ? 1.6 : 0.6} duration={1.1} />}
      {(s === 5 || s === 8) && <Travel key={`w2-${s}`} path={[[L2 - 112, ACT_Y[2]!], [COUNT[0], ACT_Y[2]!], [COUNT[0], COUNT[1] + 52]]} label={s === 8 ? '7' : '6'} size="xs" tone="warning" absorb delay={0.6} duration={1.1} />}

      {/* what each step means */}
      <Label x={500} y={630} size="sm" tone="muted" wrap={880} show={s === 1} delay={0.4}>
        One line, three separate steps. The OS may switch threads between any two.
      </Label>
      <Label x={500} y={630} size="sm" tone="muted" wrap={880} show={s === 3} delay={1.2}>
        T1 was paused after reading. T2 reads the same old value.
      </Label>
      <Label x={500} y={630} size="md" tone="danger" wrap={880} show={s === 5} delay={1.8}>
        Two additions, but count went 5 → 6: one update lost
      </Label>

      {/* the critical section */}
      <Box x={L1} y={430} w={250} h={250} tone="danger" fill="none" dashed show={s === 6} delay={0.3} />
      <Box x={L2} y={430} w={250} h={250} tone="danger" fill="none" dashed show={s === 6} delay={0.5} />
      <Label x={500} y={630} size="sm" tone="danger" wrap={880} show={s === 6} delay={0.8}>
        critical section: touches shared data, one thread at a time
      </Label>
      <Label x={L2} y={590} size="sm" tone="accent" show={waiting} delay={0.4}>
        waits outside
      </Label>
      <Label x={500} y={630} size="md" tone="success" wrap={880} show={s === 8} delay={1.8}>
        One at a time: 5 → 6 → 7, nothing lost
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 9} delay={0.2}>
        A race condition: the result depends on timing. count += 1 is read, add, write; protect that critical section so only one thread runs it at a time.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The lost update',
  steps: [
    { caption: 'Two threads each add 1 to a shared `count` a million times. We expect 2000000. One real run printed **1337757**, and the number changes from run to run.', duration: 10000 },
    { caption: 'Zoom into one line. `count = add_one(count)` is really **three steps**: read `count`, add 1 to the thread\'s own copy, write the copy back. Say `count` is 5.', duration: 10500 },
    { caption: 'T1 reads `count` and gets 5. Then the operating system pauses T1, as it may at any moment, and lets T2 run.', duration: 8500 },
    { caption: 'T2 reads `count` too. T1 has not written anything yet, so T2 also gets **5**.', duration: 8000 },
    { caption: 'T1 resumes: it adds 1 to its copy and writes 6 back. `count` is now 6.', duration: 7500 },
    {
      caption: 'T2 resumes with its old copy: it adds 1 and writes **6**. Two additions ran, yet `count` only went from 5 to 6. One update is **lost**: a **race condition**, a result that depends on timing.',
      duration: 12000,
      checkpoint: {
        prompt: 'count is 6. T2 still holds the 5 it read earlier. It adds 1 and writes back. What is count now?',
        options: ['7', '6', '5'],
        answer: 1,
        explanation: 'T2 computes 5 + 1 = 6 from its stale copy and overwrites T1\'s 6 with another 6. T1\'s update is lost.',
      },
    },
    { caption: 'The read-add-write is a **critical section**: code that touches shared data and must be run by only one thread at a time. The bug is two threads inside it at once.', duration: 10000 },
    { caption: 'Rewind to 5 and enforce **mutual exclusion**: while T1 is inside, T2 waits outside. T1 reads 5 and writes 6 without interruption.', duration: 9500 },
    { caption: 'Only then does T2 go in. It reads **6** and writes 7. Nothing is lost. The usual tool that makes threads wait like this is a lock, also called a mutex.', duration: 10000 },
    { caption: 'The interview answer: a race condition is when the result depends on thread timing. `count += 1` is read, add, write, so two threads can read the same old value and lose an update. Guard that critical section so one thread runs it at a time.', duration: 12500 },
  ],
  Scene,
});
