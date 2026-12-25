'use client';
import { Box, Cells, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   thread T1 info · thread T2 accent · other threads muted · the lock ink
 *   no progress / the starving thread danger · the fix success
 */

type Pos = [number, number];
const UP = 330;
const DOWN = 430;

interface Corr {
  t1: Pos;
  t2: Pos;
  moves: number;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const corridor = s <= 3;
  const starve = s === 4 || s === 5;
  const k = c.pick<Corr>({
    0: { t1: [400, DOWN], t2: [600, DOWN], moves: 0 },
    1: { t1: [400, UP], t2: [600, UP], moves: 2 },
    2: { t1: [400, DOWN], t2: [600, DOWN], moves: 4 },
    3: { t1: [820, DOWN], t2: [180, UP], moves: 5 },
  });
  const stuck = s === 1 || s === 2;
  const t1Tone: Tone = stuck ? 'danger' : s === 3 ? 'success' : 'info';
  const t2Tone: Tone = stuck ? 'danger' : s === 3 ? 'success' : 'accent';

  return (
    <>
      <SceneTitle sub="two ways to get nowhere without a deadlock">Livelock and starvation</SceneTitle>

      {/* livelock: the corridor */}
      <Swimlane x={60} y={200} w={880} h={290} title="a narrow corridor: two lanes" tone="ink" show={corridor} />
      <Box key="t1" x={k.t1[0]} y={k.t1[1]} w={110} h={66} label="T1 →" labelSize="sm" tone={t1Tone} fill="soft" show={corridor} glow={stuck} glowTone="danger" />
      <Box key="t2" x={k.t2[0]} y={k.t2[1]} w={110} h={66} label="← T2" labelSize="sm" tone={t2Tone} fill="soft" show={corridor} glow={stuck} glowTone="danger" />
      <Label x={500} y={540} size="sm" tone={stuck ? 'danger' : s === 3 ? 'success' : 'muted'} show={corridor}>
        {`sidesteps: ${k.moves} · progress: ${s === 3 ? 'both passed' : 'none'}`}
      </Label>
      <Label x={500} y={620} size="sm" tone="muted" wrap={820} show={s === 2} delay={0.8}>
        In code: each thread grabs one lock, fails to get the other, politely releases, and retries in step with the other.
      </Label>
      <Label x={500} y={620} size="sm" tone="success" wrap={820} show={s === 3} delay={0.6}>
        Random back-off: T1 waits a random moment, the two fall out of step, T2 slips past.
      </Label>

      {/* starvation: one thread never gets the lock */}
      <Box x={560} y={320} w={180} h={110} tag="lock" label={s === 5 ? 'T3' : 'busy'} labelSize="sm" tone={s === 5 ? 'success' : 'ink'} fill="surface" show={starve} glow={s === 5} glowTone="success" />
      <Box x={180} y={320} w={180} h={110} label="T3" sub="waiting…" labelSize="sm" tone="danger" fill="soft" show={s === 4} glow glowTone="danger" />
      {s === 5 && <Travel key="t3-in" path={[[180, 320], [560, 320]]} label="T3" tone="success" absorb duration={1.1} delay={0.3} />}
      {s === 4 &&
        ['T4', 'T5', 'T6', 'T7'].map((t, i) => (
          <Travel key={t} path={[[920, 250], [620, 250], [560, 320], [620, 400], [920, 400]]} label={t} size="xs" tone="muted" duration={1.6} delay={0.3 + i * 1.4} absorb />
        ))}
      <Label x={560} y={480} size="sm" tone="danger" wrap={760} show={s === 4} delay={0.8}>
        High-priority threads keep winning the lock. Work gets done, just never T3's.
      </Label>
      <Cells x={330} y={560} cell={80} gap={8} values={['T4', 'T5', 'T6']} indices={false} label="fair queue: next in arrival order" show={s === 5} />

      {/* step 6: the comparison */}
      {[
        { k: 'dl', label: 'deadlock', sub: 'blocked in a cycle, nothing moves', tone: 'danger' as Tone },
        { k: 'll', label: 'livelock', sub: 'busy reacting, but nobody progresses · fix: random back-off', tone: 'warning' as Tone },
        { k: 'st', label: 'starvation', sub: 'others progress, one never gets a turn · fix: fairness, aging', tone: 'info' as Tone },
      ].map((r, i) => (
        <Box key={r.k} x={500} y={240 + i * 120} w={880} h={96} label={r.label} sub={r.sub} labelSize="sm" tone={r.tone} fill="soft" show={s === 6} delay={0.3 * i} />
      ))}

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Deadlock: blocked, nothing moves. Livelock: busy, but no progress. Starvation: the system progresses, one thread never gets a turn.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Busy but stuck, or never served',
  steps: [
    { caption: 'In a deadlock, threads sit blocked and nothing moves. Its two cousins look different. First, **livelock**: T1 and T2 meet head-on in a narrow corridor.', duration: 10000 },
    { caption: 'Both politely step aside, to the same lane. Still face to face.', duration: 7000 },
    { caption: 'Both step back, again in step. They keep **moving and reacting** but never pass: a **livelock**. Threads do this when each backs off and retries on exactly the same rhythm.', duration: 13000 },
    {
      caption: 'Fix: make them fall out of step. With **random back-off**, each thread waits a random short time before retrying, so soon one goes while the other waits.',
      duration: 11500,
      checkpoint: {
        prompt: 'Both threads back off and retry at exactly the same moments, forever. What breaks the pattern?',
        options: ['Retry faster', 'Wait a random amount of time before retrying', 'Add another lock'],
        answer: 1,
        explanation: 'The livelock exists because both threads act in lock-step. A random delay makes their timing differ, so one of them gets through.',
      },
    },
    { caption: 'Now **starvation**: T3 waits for a lock, but higher-priority threads keep arriving and winning it. The program keeps doing work; only T3 **never gets a turn**.', duration: 12000 },
    { caption: 'Fix it with **fairness**: hand out the lock in arrival order (first come, first served), or use **aging**, raising a thread\'s priority the longer it waits. T3\'s turn finally comes.', duration: 12000 },
    { caption: 'Side by side: deadlock is **blocked, nothing moves**; livelock is **busy, no progress**; starvation is **progress for others, never for one**.', duration: 11000 },
    { caption: 'The interview answer: deadlock threads are blocked in a cycle; livelocked threads keep changing state without progress, fixed by random back-off; a starved thread never gets a turn while others run, fixed by fair scheduling or aging.', duration: 12000 },
  ],
  Scene,
});
