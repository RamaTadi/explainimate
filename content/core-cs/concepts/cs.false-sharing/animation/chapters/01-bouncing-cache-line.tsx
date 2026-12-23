'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   core 1 / variable a info · core 2 / variable b accent · memory ink
 *   the cache line in flight warning · a stale (invalid) copy danger · the fix success
 */

const CELL = 34;
const GAP = 4;
const L1X = 90;
const L2X = 610;
const LY = 330;
const MX = 348;
const MY = 590;

const SHARED = ['a', 'b', null, null, null, null, null, null];
const PAD_A = ['a', '–', '–', '–', '–', '–', '–', '–'];
const PAD_B = ['b', '–', '–', '–', '–', '–', '–', '–'];
const ALL = [0, 1, 2, 3, 4, 5, 6, 7];

interface St {
  c1: 'valid' | 'invalid' | 'none';
  c2: 'valid' | 'invalid' | 'none';
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s >= 1 && s <= 5;
  const padded = s === 5;
  const st = c.pick<St>({ 0: { c1: 'none', c2: 'none' }, 1: { c1: 'valid', c2: 'valid' }, 2: { c1: 'valid', c2: 'invalid' }, 3: { c1: 'invalid', c2: 'valid' }, 4: { c1: 'invalid', c2: 'valid' }, 5: { c1: 'valid', c2: 'valid' } });
  const hiA: Record<number, Tone> = { 0: 'info' };
  const hiB: Record<number, Tone> = padded ? { 0: 'accent' } : { 1: 'accent' };
  const line = (x: number, st: 'valid' | 'invalid' | 'none', vals: (string | null)[], hi: Record<number, Tone>) => (
    <Cells x={x} y={LY} cell={CELL} gap={GAP} values={vals} highlight={st === 'invalid' ? {} : hi} dim={st === 'invalid' ? ALL : []} indices={false} show={main && st !== 'none'} />
  );

  return (
    <>
      <SceneTitle sub="different variables, same cache line">False sharing</SceneTitle>

      <CodeBlock x={150} y={170} w={700} lineH={44} lang="js" code={'struct Counters {\n    long a;   // only thread 1 adds to a\n    long b;   // only thread 2 adds to b\n};'} highlight={[2, 3]} show={s === 0} />
      <Label x={500} y={450} size="sm" tone="muted" wrap={760} show={s === 0} delay={0.6}>
        No variable is shared and no lock is needed, so two threads should run twice as fast. Measured, it can be slower than one thread.
      </Label>

      <Swimlane x={60} y={170} w={360} h={230} title="core 1 · thread 1 writes a" tone="info" active={s === 2 || s === 5} show={main} />
      <Swimlane x={580} y={170} w={360} h={230} title="core 2 · thread 2 writes b" tone="accent" active={s === 3 || s === 5} show={main} />
      {line(L1X, st.c1, padded ? PAD_A : SHARED, hiA)}
      {line(L2X, st.c2, padded ? PAD_B : SHARED, hiB)}
      <Label x={240} y={380} size="xs" tone={st.c1 === 'invalid' ? 'danger' : 'faint'} show={main}>
        {st.c1 === 'invalid' ? 'copy invalid: must fetch again' : padded ? 'line 1 (a + padding)' : 'its copy of the line'}
      </Label>
      <Label x={760} y={380} size="xs" tone={st.c2 === 'invalid' ? 'danger' : 'faint'} show={main}>
        {st.c2 === 'invalid' ? 'copy invalid: must fetch again' : padded ? 'line 2 (b + padding)' : 'its copy of the line'}
      </Label>

      <Swimlane x={300} y={470} w={400} h={190} title="memory: one cache line" tone="ink" show={main && !padded} />
      <Cells x={MX} y={MY} cell={CELL} gap={GAP} values={SHARED} highlight={{ 0: 'info', 1: 'accent' }} indices={false} show={main && !padded} />
      <Label x={500} y={640} size="xs" tone="faint" show={s === 1}>
        a and b are neighbours: they share one line
      </Label>

      {s === 2 && <Travel key="inv2" path={[[420, 300], [580, 300]]} label="invalidate" size="xs" tone="danger" absorb duration={0.9} delay={0.4} />}
      {s === 3 && <Travel key="mv12" path={[[400, 330], [600, 330]]} label="line" size="xs" tone="warning" absorb duration={1} delay={0.4} />}
      {s === 4 &&
        [0, 1, 2, 3, 4, 5].map((i) => (
          <Travel key={`pp${i}`} path={i % 2 ? [[600, 330], [400, 330]] : [[400, 330], [600, 330]]} label="line" size="xs" tone="warning" absorb duration={0.8} delay={0.3 + i * 0.9} />
        ))}
      <Label x={500} y={440} size="sm" tone="danger" show={s === 4} delay={0.5}>
        every write waits for the line to arrive
      </Label>
      <Label x={500} y={520} size="sm" tone="success" wrap={760} show={padded} delay={0.6}>
        Each core keeps its own line. Writes stay in the local cache and nothing travels.
      </Label>

      <Box x={280} y={300} w={400} h={140} label="true sharing" sub="threads use the same variable" labelSize="sm" tone="ink" fill="surface" show={s === 6} />
      <Box x={720} y={300} w={400} h={140} label="false sharing" sub="different variables, same line" labelSize="sm" tone="danger" fill="soft" show={s === 6} delay={0.4} />
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.9}>
        Typical victims: an array of per-thread counters, or flags packed together. Fixes: pad or align hot variables to a line each, or let each thread count locally and combine once at the end.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        False sharing: threads on different cores write different variables on the same cache line, so the line bounces between cores. Give each hot variable its own line.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The bouncing cache line',
  steps: [
    { caption: 'Two threads each update their **own** counter: thread 1 only touches `a`, thread 2 only touches `b`. Nothing is shared, so no lock is needed. Yet this can run slower than a single thread.', duration: 12000 },
    { caption: 'Caches move memory in fixed-size blocks called **cache lines**, commonly 64 bytes. `a` and `b` sit next to each other, so they land in the **same line**, and each core loads its own copy of it.', duration: 12500 },
    { caption: 'Thread 1 writes `a`. To write, a core must hold the **only valid copy** of the line, so the hardware marks core 2\'s copy invalid.', duration: 11000 },
    { caption: 'Thread 2 now writes `b`. Its copy is invalid, so the whole line must travel over from core 1, and core 1\'s copy becomes invalid in turn.', duration: 11000 },
    {
      caption: 'Every write repeats this: the line **ping-pongs** between the cores. Each trip is far slower than a cache hit, so the two threads keep stalling each other.',
      duration: 12000,
    },
    {
      caption: 'Fix: add **padding** so `a` and `b` land on different cache lines. Each core keeps its own line valid, writes stay in its own cache, and the threads stop interfering.',
      duration: 12500,
      checkpoint: {
        prompt: 'The line keeps bouncing because a and b share it. Which change removes the slowdown?',
        options: ['Protect a and b with one lock', 'Put a and b on separate cache lines', 'Make a and b volatile'],
        answer: 1,
        explanation: 'The cost comes from one line being written by two cores. Padding or aligning so each variable gets its own line removes the bouncing. A lock or volatile would only add more work.',
      },
    },
    { caption: 'It is called **false** sharing because the threads share no data, only a cache line. Look for it when per-thread data is packed side by side, such as an array of counters, and measure with a profiler.', duration: 12500 },
    { caption: 'The interview answer: false sharing is when threads on different cores write different variables in the same cache line, so the line bounces between cores. Fix it by padding hot variables onto separate lines.', duration: 10500 },
  ],
  Scene,
});
