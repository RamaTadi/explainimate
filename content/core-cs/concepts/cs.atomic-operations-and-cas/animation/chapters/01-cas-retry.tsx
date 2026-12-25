'use client';
import { Box, CodeBlock, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   shared memory ink · thread T1 info · thread T2 accent
 *   a CAS request in flight warning · success success · failed CAS danger
 */

const CODE = `def increment():
    while True:
        old = count
        new = old + 1
        if CAS(count, old, new):
            return
        # lost the race: retry`;

const MEM: [number, number] = [787, 280];
const T1: [number, number] = [690, 540];
const T2: [number, number] = [885, 540];

interface Th {
  old: string;
  nw: string;
  note: string;
  tone: Tone;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s >= 2 && s <= 5;
  const mem = c.pick<string>({ 0: '5', 3: '6', 5: '7' });
  const t1 = c.pick<Th>({ 0: { old: '—', nw: '—', note: '', tone: 'info' }, 2: { old: '5', nw: '6', note: 'read 5', tone: 'info' }, 3: { old: '5', nw: '6', note: 'CAS ok: done', tone: 'success' } });
  const t2 = c.pick<Th>({
    0: { old: '—', nw: '—', note: '', tone: 'accent' },
    2: { old: '5', nw: '6', note: 'read 5', tone: 'accent' },
    4: { old: '5', nw: '6', note: 'CAS failed', tone: 'danger' },
    5: { old: '6', nw: '7', note: 'retry: CAS ok', tone: 'success' },
  });
  const hl = c.pick<number[]>({ 0: [], 2: [3, 4], 3: [5, 6], 4: [5, 7], 5: [3, 4, 5, 6] });
  const memTone: Tone = s === 4 ? 'danger' : s === 3 || s === 5 ? 'success' : 'ink';

  return (
    <>
      <SceneTitle sub="change memory only if nobody changed it first">Compare-and-swap</SceneTitle>

      {/* step 0: what atomic means */}
      <Box x={280} y={300} w={400} h={130} label="count += 1" sub="read · add · write" labelSize="md" tone="danger" fill="soft" show={s === 0} />
      <Label x={280} y={420} size="sm" tone="danger" wrap={380} show={s === 0} delay={0.3}>
        three steps: a thread can be paused between them
      </Label>
      <Box x={730} y={300} w={400} h={130} label="atomic operation" sub="one indivisible step" labelSize="md" tone="success" fill="soft" show={s === 0} delay={0.6} />
      <Label x={730} y={420} size="sm" tone="success" wrap={380} show={s === 0} delay={0.9}>
        no other thread can see it half done
      </Label>

      {/* step 1: the CAS instruction */}
      <CodeBlock x={150} y={170} w={700} lineH={44} title="CAS(addr, expected, new): one hardware step" code={'if memory[addr] == expected:\n    memory[addr] = new\n    return True\nreturn False      # memory left unchanged'} highlight={[1]} show={s === 1} />
      <Label x={500} y={480} size="sm" tone="muted" wrap={760} show={s === 1} delay={0.6}>
        The CPU does the compare and the write together, so no other thread can slip in between them.
      </Label>

      {/* steps 2-5: two threads increment with CAS */}
      <CodeBlock x={20} y={150} w={560} lineH={44} code={CODE} highlight={hl} focus show={main || s === 6} />
      <Swimlane x={595} y={150} w={385} h={560} title="memory and two threads" tone="ink" show={main} />
      <Box x={MEM[0]} y={MEM[1]} w={220} h={96} tag="count" label={mem} mono labelSize="lg" tone={memTone} fill="surface" show={main} glow={s >= 3 && s <= 5} glowTone={memTone} />
      <Box x={T1[0]} y={T1[1]} w={180} h={130} tag="T1: old → new" label={`${t1.old} → ${t1.nw}`} sub={t1.note} mono labelSize="sm" tone={t1.tone} fill="soft" show={main} />
      <Box x={T2[0]} y={T2[1]} w={180} h={130} tag="T2: old → new" label={`${t2.old} → ${t2.nw}`} sub={t2.note} mono labelSize="sm" tone={t2.tone} fill="soft" show={main} />

      {s === 2 && <Travel key="r1" path={[[MEM[0] - 40, MEM[1] + 48], [T1[0], T1[1] - 65]]} label="5" tone="info" absorb duration={1} delay={0.3} />}
      {s === 2 && <Travel key="r2" path={[[MEM[0] + 40, MEM[1] + 48], [T2[0], T2[1] - 65]]} label="5" tone="accent" absorb duration={1} delay={0.6} />}
      {s === 3 && <Travel key="c1" path={[[T1[0], T1[1] - 65], [MEM[0] - 40, MEM[1] + 48]]} label="CAS 5→6" size="xs" tone="warning" absorb duration={1.1} delay={0.3} />}
      {s === 4 && <Travel key="c2" path={[[T2[0], T2[1] - 65], [MEM[0] + 40, MEM[1] + 48]]} label="CAS 5→6" size="xs" tone="warning" absorb duration={1.1} delay={0.3} />}
      <Label x={787} y={400} size="sm" tone="danger" wrap={360} show={s === 4} delay={1.4}>
        memory holds 6, not 5: refused
      </Label>
      {s === 5 && <Travel key="c3" path={[[T2[0], T2[1] - 65], [MEM[0] + 40, MEM[1] + 48]]} label="CAS 6→7" size="xs" tone="warning" absorb duration={1.1} delay={0.8} />}
      <Label x={787} y={400} size="sm" tone="success" wrap={360} show={s === 5} delay={2}>
        two increments, 5 → 7: nothing lost
      </Label>

      {/* step 6: lock vs CAS */}
      <Box x={785} y={260} w={380} h={130} label="with a lock" sub="the loser sleeps" labelSize="sm" tone="ink" fill="surface" show={s === 6} />
      <Box x={785} y={430} w={380} h={130} label="with CAS" sub="no lock: the loser retries" labelSize="sm" tone="success" fill="soft" show={s === 6} delay={0.4} />
      <Label x={785} y={590} size="sm" tone="muted" wrap={380} show={s === 6} delay={0.9}>
        Under heavy contention, threads may retry many times.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        An atomic operation cannot be seen half done. CAS writes a new value only if memory still holds the expected one; a thread whose CAS fails re-reads and retries.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Compare, swap, retry',
  steps: [
    { caption: '`count += 1` is really read, add, write, and a thread can be paused between those steps. An **atomic operation** happens as one indivisible step: no other thread can ever see it half done.', duration: 12000 },
    { caption: 'CPUs offer a few atomic instructions. The most useful is **compare-and-swap** (CAS): "if memory still holds the value I expect, write my new value and say yes; otherwise change nothing and say no".', duration: 13000 },
    { caption: 'Two threads increment `count` without a lock. Each reads the current value (5) and works out the new one (6) in its own variables.', duration: 10000 },
    { caption: 'T1\'s CAS arrives first. Memory holds 5, exactly what T1 expected, so 6 is written and CAS returns `True`. T1 is done.', duration: 10000 },
    {
      caption: 'T2\'s CAS arrives saying "expected 5, write 6". But memory now holds 6, so the compare fails: CAS writes **nothing** and returns `False`. The lost update cannot happen.',
      duration: 12500,
      checkpoint: {
        prompt: 'T2 runs CAS(count, expected 5, new 6), but T1 already changed count to 6. What happens?',
        options: ['count becomes 6 again: one update is lost', 'CAS changes nothing and returns False', 'T2 sleeps until T1 releases a lock'],
        answer: 1,
        explanation: 'CAS only writes when memory still equals the expected value. 6 is not 5, so memory is left alone and T2 learns that someone got there first.',
      },
    },
    { caption: 'So T2 **retries**: the loop re-reads 6, computes 7, and this CAS succeeds. Two increments, 5 → 7, and no lock was ever taken.', duration: 11000 },
    { caption: 'Compare with a lock. With a lock, the losing thread is put to sleep until the lock is free. With CAS, nobody holds anything: the loser simply retries. That suits short updates; with many threads fighting over one value, retries can pile up.', duration: 14000 },
    { caption: 'The interview answer: an atomic operation is indivisible. CAS compares memory with an expected value and swaps in the new value only if they match; the read, compute, CAS, retry loop updates shared data without a lock.', duration: 11000 },
  ],
  Scene,
});
