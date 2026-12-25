'use client';
import { Box, CodeBlock, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   thread A / core A info · thread B / core B accent · shared memory ink
 *   a value in flight warning · stale or wrong values danger · the fix success
 */

const code = (vol: boolean) => `// shared by both threads
int data = 0;
${vol ? 'volatile boolean done' : 'boolean done'} = false;

// thread A
data = 42;
done = true;

// thread B
while (!done) { }
print(data);`;

const A: [number, number] = [650, 310];
const B: [number, number] = [870, 310];
const MEM: [number, number] = [760, 530];

interface St {
  a: string;
  b: string;
  mem: string;
  bTone: Tone;
  note: string;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;
  const st = c.pick<St>({
    0: { a: 'data=0 done=F', b: 'data=0 done=F', mem: 'data = 0   done = false', bTone: 'accent', note: '' },
    1: { a: 'data=42 done=T', b: 'data=0 done=F', mem: 'data = 0   done = false', bTone: 'accent', note: '' },
    2: { a: 'data=42 done=T', b: 'data=0 done=F', mem: 'data = 0   done = false', bTone: 'danger', note: 'B reads false, false, false…' },
    3: { a: 'data=42 done=T', b: 'data=0 done=T', mem: 'data = 0   done = true', bTone: 'danger', note: 'B leaves the loop and prints 0' },
    4: { a: 'data=42 done=T', b: 'data=42 done=T', mem: 'data = 42   done = true', bTone: 'success', note: 'B sees done, then data: prints 42' },
  });
  const hl = c.pick<number[]>({ 0: [6, 7, 10, 11], 1: [6, 7], 2: [10], 3: [11], 4: [3] });

  return (
    <>
      <SceneTitle sub="a write is not instantly seen by other threads">Visibility and volatile</SceneTitle>

      <CodeBlock x={15} y={140} w={520} lineH={40} lang="js" code={code(s >= 4)} highlight={hl} highlightTone={s === 2 || s === 3 ? 'danger' : s === 4 ? 'success' : 'accent'} focus show={main} />

      <Swimlane x={545} y={140} w={435} h={560} title="two cores, one memory" tone="ink" show={main} />
      <Box x={A[0]} y={A[1]} w={200} h={110} tag="core A: own copy" label={st.a.split(' ')[1]} sub={st.a.split(' ')[0]} mono labelSize="sm" tone="info" fill="soft" show={main} glow={s === 1} glowTone="info" />
      <Box x={B[0]} y={B[1]} w={200} h={110} tag="core B: own copy" label={st.b.split(' ')[1]} sub={st.b.split(' ')[0]} mono labelSize="sm" tone={st.bTone} fill="soft" show={main} glow={s >= 2} glowTone={st.bTone} />
      <Box x={MEM[0]} y={MEM[1]} w={400} h={90} tag="shared memory" label={st.mem} mono labelSize="sm" tone="ink" fill="surface" show={main} />
      <Label x={760} y={650} size="sm" tone={st.bTone} wrap={410} show={main && st.note !== ''} delay={s === 2 ? 0.4 : 1.6}>
        {st.note}
      </Label>
      <Label x={760} y={420} size="xs" tone="info" show={s === 1} delay={0.5}>
        A's writes sit in A's private copy for now
      </Label>

      {/* step 3: the writes leave out of order */}
      {s === 3 && <Travel key="d1" path={[[A[0], A[1] + 60], [A[0], MEM[1] - 45]]} label="done" size="xs" tone="warning" absorb duration={0.9} delay={0.2} />}
      {s === 3 && <Travel key="d2" path={[[MEM[0] + 120, MEM[1] - 45], [B[0], B[1] + 60]]} label="done" size="xs" tone="warning" absorb duration={0.9} delay={1.0} />}
      {/* step 4: volatile publishes data, then done, and B re-reads */}
      {s === 4 && <Travel key="v1" path={[[A[0], A[1] + 60], [A[0], MEM[1] - 45]]} label="data" size="xs" tone="warning" absorb duration={0.9} delay={0.3} />}
      {s === 4 && <Travel key="v2" path={[[A[0], A[1] + 60], [A[0], MEM[1] - 45]]} label="done" size="xs" tone="warning" absorb duration={0.9} delay={0.9} />}
      {s === 4 && <Travel key="v3" path={[[MEM[0] + 120, MEM[1] - 45], [B[0], B[1] + 60]]} label="done, data" size="xs" tone="warning" absorb duration={1} delay={1.8} />}

      {/* step 5: volatile is not atomic */}
      <CodeBlock x={150} y={170} w={700} lineH={44} lang="js" title="volatile does not make this safe" code={'volatile int count = 0;\n// two threads, each runs:\ncount++;   // read, add, write'} highlight={[3]} highlightTone="danger" show={s === 5} />
      <Label x={500} y={420} size="sm" tone="danger" wrap={760} show={s === 5} delay={0.6}>
        Both threads still read the same old value and one update is lost.
      </Label>
      <Label x={500} y={490} size="sm" tone="success" wrap={760} show={s === 5} delay={1.1}>
        For read-modify-write, use a lock or an atomic counter.
      </Label>

      {/* step 6: across languages */}
      {[
        { k: 'java', label: 'Java, C#: volatile', sub: 'writes visible to later reads, in order', tone: 'success' as Tone },
        { k: 'cpp', label: 'C, C++: volatile is not for threads', sub: 'use atomics instead', tone: 'danger' as Tone },
        { k: 'lock', label: 'any language: locks and atomics', sub: 'a lock release publishes every earlier write', tone: 'info' as Tone },
      ].map((r, i) => (
        <Box key={r.k} x={500} y={240 + i * 120} w={760} h={96} label={r.label} sub={r.sub} labelSize="sm" tone={r.tone} fill="soft" show={s === 6} delay={0.3 * i} />
      ))}

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Without a rule, another thread may see a write late, never, or out of order. Volatile makes writes visible and ordered, but not atomic; locks and atomics also give visibility.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The flag that never arrives',
  steps: [
    { caption: 'Thread A prepares `data` and then raises a flag, `done`. Thread B waits in a loop for the flag and then prints `data`. It looks like B must print 42.', duration: 10500 },
    { caption: 'For speed, each core keeps **its own copy** of values it is using: in registers and in a private buffer of writes not yet sent out. A sets `data = 42` and `done = true` in its copy. Shared memory still says false.', duration: 14000, notes: 'Accuracy: hardware keeps the CPU caches themselves coherent. The stale copies come from registers, per-core buffers of pending writes, and compiler optimisations; the lesson groups these as the core\'s own copy.' },
    { caption: 'B keeps checking its own copy: false, false, false. Worse, the compiler sees that the loop never changes `done`, so it may read it **once** and spin forever. The program can hang.', duration: 13000 },
    {
      caption: 'Even when writes do leave, nothing promises their **order**. Here `done` reaches B before `data` does, so B leaves the loop and prints 0.',
      duration: 11500,
    },
    {
      caption: 'Fix: mark the flag `volatile`. Now writing `done` sends it, and everything A wrote before it, out to shared memory in order, and every read of `done` fetches a fresh value. B sees the flag and prints 42.',
      duration: 15000,
      checkpoint: {
        prompt: 'We declare done as volatile. What does that guarantee to thread B?',
        options: ['Nothing: volatile only makes code slower', 'B re-reads done each time, and once it sees true it also sees data = 42', 'Every operation on done becomes atomic, like a lock'],
        answer: 1,
        explanation: 'A volatile write is visible to later volatile reads, and the writes made before it are visible too, in order. It does not make compound operations like count++ atomic.',
      },
    },
    { caption: '`volatile` is about **visibility**, not atomicity. `count++` is still read, add, write: two threads can read the same old value and one update is lost. For that, use a lock or an atomic counter.', duration: 12000 },
    { caption: 'In Java and C#, `volatile` means exactly this. In C and C++ it does not help with threads: use atomics. And in every language, locks give visibility too: everything written before releasing a lock is seen by the next thread that takes it.', duration: 14000 },
    { caption: 'The interview answer: without a rule, other threads may see a write late, never, or out of order. Volatile makes writes visible and ordered but not atomic; locks and atomics give the same visibility.', duration: 10500 },
  ],
  Scene,
});
