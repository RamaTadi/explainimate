'use client';
import { Box, CodeBlock, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   thread T1 info · thread T2 accent · the shared buffer warning
 *   a mixed-up result danger · a correct result success · the lock ink
 */

const UNSAFE = `buf = []   # shared

def full_name(first, last):
    buf.clear()
    buf.append(first)
    buf.append(last)
    return " ".join(buf)`;

const SAFE = `def full_name(first, last):
    parts = [first, last]
    return " ".join(parts)`;

const WORD_TONE: Record<string, Tone> = { Ada: 'info', Lovelace: 'info', Alan: 'accent', Turing: 'accent' };

/** A row of word boxes, keyed so words slide in and out. */
function Strip({ x, y, words, prefix, show = true }: { x: number; y: number; words: readonly string[]; prefix: string; show?: boolean }) {
  return (
    <>
      {words.map((w, i) => (
        <Box key={`${prefix}-${w}`} x={x + 70 + i * 146} y={y} w={136} h={54} label={w} labelSize="sm" mono tone={WORD_TONE[w]} fill="soft" show={show} />
      ))}
    </>
  );
}

const BUF: Record<number, string[]> = { 0: [], 1: ['Ada'], 2: ['Alan', 'Turing'], 3: ['Alan', 'Turing', 'Lovelace'], 4: [] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const unsafe = s <= 3;
  const safe = s >= 5;
  const buf = c.pick(BUF);

  return (
    <>
      <SceneTitle sub="correct with many callers, or safe to re-enter">Thread safety</SceneTitle>

      <CodeBlock x={40} y={140} w={520} lineH={36} code={safe ? SAFE : UNSAFE} highlight={c.pick<number[]>({ 0: [1], 1: [4, 5], 2: [4, 5, 6], 3: [6, 7], 4: [], 5: [2], 7: [] })} highlightTone={s === 3 ? 'danger' : 'accent'} show={s !== 4} />

      {/* the shared buffer */}
      <Box x={780} y={260} w={340} h={200} tone="warning" fill="none" dashed tag="shared buf" show={unsafe} />
      {buf.map((w, i) => (
        <Box key={`buf-${w}`} x={780} y={205 + i * 58} w={180} h={50} label={w} labelSize="sm" mono tone={WORD_TONE[w]} fill="soft" show={unsafe} />
      ))}

      {/* the threads */}
      <Swimlane x={40} y={430} w={450} h={280} title="thread T1" sub={'full_name("Ada", "Lovelace")'} tone="info" active={s === 1 || s === 3 || s === 5} show={s !== 4} />
      <Swimlane x={510} y={430} w={450} h={280} title="thread T2" sub={'full_name("Alan", "Turing")'} tone="accent" active={s === 2 || s === 5} show={s !== 4} />

      {s === 1 && <Travel key="t1a" path={[[265, 520], [265, 380], [608, 380], [608, 205], [688, 205]]} label="Ada" size="xs" tone="info" absorb duration={1.2} />}
      {s === 2 && <Travel key="t2a" path={[[735, 520], [735, 400], [870, 400], [870, 263], [872, 263]]} label="clear, Alan, Turing" size="xs" tone="accent" absorb duration={1.2} />}
      {s === 3 && <Travel key="t1b" path={[[265, 520], [265, 380], [608, 380], [608, 321], [688, 321]]} label="Lovelace" size="xs" tone="info" absorb duration={1.2} />}

      <Box x={265} y={630} w={390} h={64} label={s >= 3 && unsafe ? '"Alan Turing Lovelace"' : safe ? '"Ada Lovelace"' : '…'} labelSize="sm" mono tone={s === 3 ? 'danger' : safe ? 'success' : 'muted'} fill="soft" glow={s === 3 || s === 5} glowTone={s === 3 ? 'danger' : 'success'} show={s !== 4} delay={s === 3 ? 1.4 : 0} />
      <Box x={735} y={630} w={390} h={64} label={s >= 2 && unsafe ? '"Alan Turing"' : safe ? '"Alan Turing"' : '…'} labelSize="sm" mono tone={s >= 2 && s !== 4 ? 'success' : 'muted'} fill="soft" show={s !== 4} />

      {/* fix 1: a lock */}
      <Box x={500} y={250} w={600} h={90} label="with lock:  clear, append, append, join" labelSize="sm" mono tone="ink" fill="soft" show={s === 4} />
      <Box x={290} y={430} w={300} h={80} label="threads take turns" labelSize="sm" tone="success" fill="soft" show={s === 4} delay={0.6} />
      <Label x={290} y={500} size="sm" tone="success" show={s === 4} delay={0.8}>
        thread-safe
      </Label>
      <Box x={710} y={430} w={300} h={80} label="same thread re-enters" labelSize="sm" tone="danger" fill="soft" show={s === 4} delay={1.6} />
      <Label x={710} y={500} size="sm" tone="danger" wrap={320} show={s === 4} delay={1.8}>
        waits on its own lock: not reentrant
      </Label>

      {/* fix 2: local data only */}
      <Strip x={60} y={560} words={['Ada', 'Lovelace']} prefix="p1" show={safe} />
      <Strip x={530} y={560} words={['Alan', 'Turing']} prefix="p2" show={safe} />
      <Label x={500} y={400} size="sm" tone="success" wrap={880} show={s === 5} delay={1}>
        Each call has its own parts list: no sharing, no lock.
      </Label>
      <Label x={500} y={400} size="sm" wrap={880} show={s >= 6} delay={0.3}>
        Local data only: reentrant, and so thread-safe. Locked: thread-safe, not reentrant.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One shared buffer',
  steps: [
    { caption: 'Code is **thread-safe** if it stays correct when several threads call it at once. This `full_name` builds its answer in `buf`, one list shared by every caller. T1 and T2 call it at the same time.', duration: 10500 },
    { caption: 'T1 clears `buf` and appends "Ada". Then the operating system pauses T1 and switches to T2.', duration: 8000 },
    { caption: 'T2 runs the whole function: it clears `buf`, appends "Alan" and "Turing", and correctly returns "Alan Turing". T1\'s "Ada" was wiped out.', duration: 10000 },
    {
      caption: 'T1 resumes where it stopped: it appends "Lovelace" and joins. It returns **"Alan Turing Lovelace"**. Two callers shared one list, so their steps mixed: not thread-safe.',
      duration: 11500,
      checkpoint: {
        prompt: 'buf now holds ["Alan", "Turing"]. T1 resumes, appends "Lovelace" and returns the join. What does T1 return?',
        options: ['"Ada Lovelace"', '"Alan Turing Lovelace"', '"Lovelace"'],
        answer: 1,
        explanation: 'T1 appends to the same shared list that T2 filled, so it gets T2\'s words plus its own last name.',
      },
    },
    { caption: 'Fix 1: wrap the body in a **lock**. Threads take turns, so it is thread-safe. But if the *same* thread enters it again before the first call finishes, for example from an interrupt handler, that call waits for the lock its own first call holds: forever. Not **reentrant**.', duration: 13000 },
    { caption: 'Fix 2: keep no shared state. `parts` is a new local list on every call, so each call, in any thread, has its own. Both threads get the right answer, with no lock. A function like this is **reentrant**: safe to start again before an earlier call ends.', duration: 12500 },
    { caption: 'The interview answer: thread-safe means correct when called from many threads at once, often by locking shared data. Reentrant means safe to re-enter mid-call because it uses only local data. Reentrant implies thread-safe; locked code is thread-safe but not reentrant.', duration: 13000 },
  ],
  Scene,
});
