'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const RACE = `value = count       # read
count = value + 1   # write`;

const LOCKED = `with lock:
    value = count
    count = value + 1`;

const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'two threads each add 1: we expect 7', tone: 'muted' },
  1: { text: 'adding 1 is two steps: read, then write', tone: 'muted' },
  2: { text: 'A reads 5', tone: 'accent' },
  3: { text: 'Python switches threads: B also reads 5', tone: 'info' },
  4: { text: 'A writes 5 + 1 = 6', tone: 'accent' },
  5: { text: "B writes its 5 + 1 = 6: A's update is lost", tone: 'danger' },
  6: { text: 'with lock: A takes the lock first', tone: 'accent' },
  7: { text: 'B reaches with lock: and has to wait', tone: 'warning' },
  8: { text: 'A reads 5, writes 6, then releases the lock', tone: 'accent' },
  9: { text: 'B gets the lock, reads 6, writes 7: correct', tone: 'success' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const summary = c.at(10);
  const main = !summary;
  const locked = c.at(6);

  const count = c.pick<number>({ 0: 5, 4: 6, 6: 5, 8: 6, 9: 7 });
  const countTone: Tone = s === 5 ? 'danger' : s === 9 ? 'success' : s === 4 || s === 8 ? 'accent' : 'ink';
  const aVal = c.pick<string>({ 0: 'value = ?', 2: 'value = 5', 6: 'value = ?', 8: 'value = 5', 9: 'done' });
  const bVal = c.pick<string>({ 0: 'value = ?', 3: 'value = 5', 6: 'value = ?', 7: 'waiting…', 9: 'value = 6' });
  const lockHolder = c.pick<string>({ 6: 'held by A', 8: 'free', 9: 'held by B' });
  const hl = c.pick<number[]>({ 0: [], 1: [1, 2], 2: [1], 3: [1], 4: [2], 5: [2], 6: [1], 7: [1], 8: [2, 3], 9: [2, 3] });

  return (
    <>
      <SceneTitle sub="two threads change one shared variable">Race condition</SceneTitle>

      {/* shared data */}
      <Box x={500} y={215} w={260} h={80} mono label={`count = ${count}`} tone={countTone} fill={s === 5 || s === 9 ? 'soft' : 'surface'} glow={s === 5 || s === 9} show={main} />
      <Label x={500} y={160} size="xs" tone="faint" show={main}>
        shared by both threads
      </Label>

      {/* threads */}
      <Box x={200} y={400} w={240} h={100} label="thread A" sub={aVal} mono tone="accent" glow={s === 2 || s === 4 || s === 6 || s === 8} show={main} />
      <Box x={800} y={400} w={240} h={100} label="thread B" sub={bVal} mono tone={s === 7 || s === 8 ? 'warning' : 'info'} dashed={s === 7 || s === 8} glow={s === 3 || s === 5 || s === 9} show={main} />

      {/* reads and writes */}
      <Arrow from={[390, 255]} to={[165, 350]} tone="accent" label="read" labelSize="xs" show={main && (s === 2 || s === 8)} />
      <Arrow from={[610, 255]} to={[835, 350]} tone="info" label="read" labelSize="xs" show={main && (s === 3 || s === 9)} />
      <Arrow from={[285, 350]} to={[470, 255]} tone="accent" label="write 6" labelSize="xs" bend={-0.25} show={main && (s === 4 || s === 8)} delay={s === 8 ? 0.5 : 0} />
      <Arrow from={[715, 350]} to={[530, 255]} tone={s === 5 ? 'danger' : 'info'} label={s === 9 ? 'write 7' : 'write 6'} labelSize="xs" bend={0.25} show={main && (s === 5 || s === 9)} delay={s === 9 ? 0.5 : 0} />

      {/* the lock */}
      <Box x={500} y={400} w={190} h={90} label="lock" sub={lockHolder} tone={s === 8 ? 'success' : 'warning'} fill="soft" show={main && locked} />

      {/* code */}
      <CodeBlock key={locked ? 'locked' : 'race'} x={250} y={500} w={500} lineH={40} code={locked ? LOCKED : RACE} lineNumbers={false} highlight={hl} focus show={main && c.at(1)} />

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={500} y={700} size="sm" weight={620} tone={n.tone} wrap={900} show={main && s === Number(k)}>
          {n.text}
        </Label>
      ))}

      {/* summary */}
      <Label x={500} y={250} size="lg" weight={650} show={summary}>
        Read, then write = a race
      </Label>
      <Label x={500} y={350} size="md" tone="accent" wrap={820} show={summary} delay={0.2}>
        a thread switch between the read and the write loses an update
      </Label>
      <Label x={500} y={460} size="md" tone="success" wrap={820} show={summary} delay={0.4}>
        with lock: lets one thread at a time through the block
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={780} show={summary} delay={0.6}>
        keep the locked block small: waiting threads do no work
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The lost update',
  steps: [
    { caption: 'A shared variable `count` holds 5. Two **threads**, A and B, each add 1 to it. We expect 7.' },
    { caption: 'Adding 1 is not one action. A thread first **reads** `count` into its own `value`, then **writes** `value + 1` back. `count += 1` does the same read, add, write.', duration: 9000 },
    { caption: 'Thread A runs first and reads `count`. Its own `value` is now 5.' },
    { caption: 'Before A gets to write, Python **switches** to thread B. B reads `count` too, and it is still 5.', duration: 7500 },
    {
      caption: 'A gets the processor back and writes `5 + 1 = 6`.',
      checkpoint: {
        prompt: 'Both threads have read 5. After both of them write, what is count?',
        options: ['7', '6', 'It depends on which thread writes first'],
        answer: 1,
        explanation: 'Each thread writes its own value + 1, and both values are 5, so both write 6. One addition is lost.',
      },
    },
    { caption: 'Then B writes **its** `5 + 1 = 6`, over A\'s 6. Two additions happened, but `count` only went up by one. This is a **race condition**: the result depends on the timing.', duration: 10000 },
    { caption: 'The fix is a **lock**: `threading.Lock()`, an object only one thread can hold. We wrap the read and the write in `with lock:`. A arrives first and takes it.', duration: 9000 },
    { caption: 'B reaches `with lock:` while A holds it, so B **waits**. It cannot read `count` yet.', duration: 6500 },
    { caption: 'A reads 5, writes 6, and leaves the block. Leaving `with` **releases** the lock, even if an error happened.', duration: 7500 },
    { caption: 'Now B gets the lock. It reads 6, not 5, and writes 7. Both updates count.', duration: 7000 },
    { caption: 'Remember: a read-then-write on shared data is a race if a switch can land in between. Put it inside `with lock:`, and keep that block small.', duration: 8500 },
  ],
  Scene,
});
