'use client';
import { Box, Cells, Counter, Label, NetNode, Pipeline, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source info · pipeline stages accent · sink success
 *   rows in flight warning · rows set aside (duplicate, broken) danger
 */

type Rec = { id: string; label: string; bad?: 'dup' | 'missing' };
const RECS: Rec[] = [
  { id: 'r1', label: '#1 25.00' },
  { id: 'r1b', label: '#1 25.00', bad: 'dup' },
  { id: 'r2', label: '#2 ----', bad: 'missing' },
  { id: 'r3', label: '#3 12.50' },
  { id: 'r4', label: '#4 8.00' },
  { id: 'r5', label: '#5 40.00' },
];
const GOOD = RECS.filter((r) => !r.bad);

const STAGES = [
  { id: 'extract', x: 290, title: 'extract', does: 'read a copy' },
  { id: 'transform', x: 500, title: 'transform', does: 'clean, reshape' },
  { id: 'load', x: 710, title: 'load', does: 'write to sink' },
];
const MID = 410;
const SLOT0 = 350;
const SLOT = 38;
const SRC: [number, number] = [85, MID];
const SINK: [number, number] = [915, MID];

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  // where each record sits: stage index (0..2), 'sink', 'aside' or hidden
  const place = (r: Rec): { x: number; y: number; tone: Tone } | null => {
    if (s < 1 || s >= 5) return null;
    if (s === 1) return { x: STAGES[0]!.x, y: SLOT0 + RECS.indexOf(r) * SLOT, tone: 'warning' };
    if (r.bad) return s === 2 ? { x: r.bad === 'dup' ? 400 : 600, y: 680, tone: 'danger' } : null;
    const gi = GOOD.indexOf(r);
    if (s === 2) return { x: STAGES[1]!.x, y: SLOT0 + gi * SLOT, tone: 'warning' };
    return { x: STAGES[2]!.x, y: SLOT0 + gi * SLOT, tone: 'warning' };
  };
  const counts = [s >= 1 ? 6 : 0, s >= 2 ? 4 : 0, s >= 3 ? 4 : 0];

  return (
    <>
      <SceneTitle sub="extract → transform → load, automated">What a data pipeline is</SceneTitle>

      <NetNode kind="db" x={SRC[0]} y={SRC[1]} size={70} label="orders DB" tone="info" glow={s === 1} show={s <= 4} />
      <NetNode kind="db" x={SINK[0]} y={SINK[1]} size={70} label="warehouse" tone="success" glow={s === 3} show={s <= 4} delay={s === 0 ? 0.2 : 0} />

      {STAGES.map((st, i) => (
        <Box key={st.id} x={st.x} y={MID} w={170} h={330} tone="accent" fill={s === i + 1 ? 'soft' : 'surface'} glow={s === i + 1} show={s <= 4} delay={s === 0 ? 0.3 + i * 0.2 : 0}>
          <Label y={-135} size="sm" weight={650} tone="accent">{st.title}</Label>
          <Label y={-105} size="xs" tone="muted">{st.does}</Label>
        </Box>
      ))}

      {/* row counters under each stage */}
      {STAGES.map((st, i) => (
        <Counter key={`n-${st.id}`} x={st.x} y={612} value={counts[i]!} size="lg" tone={s === i + 1 ? 'accent' : 'ink'} label="rows" show={s >= 1 && s <= 4} />
      ))}

      {/* the records themselves, keyed so they move between stages */}
      {RECS.map((r, i) => {
        const p = place(r);
        return <Box key={r.id} x={p?.x ?? 0} y={p?.y ?? 0} w={140} h={32} mono labelSize="xs" label={r.label} tone={p?.tone ?? 'warning'} fill="soft" show={!!p} delay={s === 1 ? 1 + i * 0.12 : r.bad ? 0.6 : 0.2 + i * 0.08} />;
      })}

      {/* step 1: rows leave the source */}
      {[0, 1, 2].map((k) => (
        <Travel key={`ext-${k}`} path={[[SRC[0] + 40, MID], [STAGES[0]!.x - 85, SLOT0 + k * 80]]} tone="warning" w={28} h={28} absorb show={s === 1} delay={0.2 + k * 0.2} duration={0.8} />
      ))}
      {/* step 2: why two rows are set aside */}
      <Label x={400} y={720} size="xs" tone="danger" show={s === 2} delay={1}>duplicate</Label>
      <Label x={600} y={720} size="xs" tone="danger" show={s === 2} delay={1}>no amount</Label>
      {/* step 3: clean rows land in the warehouse */}
      {[0, 1, 2, 3].map((k) => (
        <Travel key={`load-${k}`} path={[[STAGES[2]!.x + 85, SLOT0 + k * SLOT], [SINK[0] - 45, MID]]} tone="warning" w={28} h={28} absorb show={s === 3} delay={0.9 + k * 0.2} duration={0.8} />
      ))}

      {/* step 4: the counts must add up */}
      <Box x={500} y={708} w={760} h={50} tone="success" fill="soft" show={s === 4} delay={0.5}>
        <Label size="sm" mono weight={600}>6 extracted = 4 loaded + 1 duplicate + 1 rejected</Label>
      </Box>

      {/* step 5: it runs by itself, on a schedule */}
      <Label x={500} y={190} size="md" weight={650} show={s >= 5} delay={0.2}>runs every night at 2 a.m.</Label>
      <Cells x={235} y={290} cell={96} gap={10} values={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']} indices={false} highlight={s >= 5 ? { 0: 'success', 1: 'success', 2: 'success', 3: 'success', 4: 'accent' } : {}} stagger={0.25} show={s >= 5} delay={0.4} />
      <Label x={500} y={400} size="sm" tone="muted" wrap={760} show={s >= 5} delay={1.6}>no one copies data by hand; some pipelines run continuously instead</Label>
      <Pipeline
        x={40}
        y={520}
        w={172}
        h={70}
        colGap={182}
        stages={[
          { id: 'src', label: 'source', col: 0, status: 'done' },
          { id: 'e', label: 'extract', col: 1, status: 'done', sub: '6 rows' },
          { id: 't', label: 'transform', col: 2, status: 'done', sub: '4 rows' },
          { id: 'l', label: 'load', col: 3, status: 'done', sub: '4 rows' },
          { id: 'snk', label: 'sink', col: 4, status: 'done' },
        ]}
        edges={[['src', 'e'], ['e', 't'], ['t', 'l'], ['l', 'snk']]}
        show={s >= 5}
        delay={0.8}
      />
      <Label x={500} y={660} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.3}>row counts checked at every step, every run</Label>
    </>
  );
}

export default defineChapter({
  title: 'One pipeline run, step by step',
  steps: [
    { caption: 'A **data pipeline** is a chain of automated steps from a **source** to a **sink**. The classic three: **extract**, **transform**, **load**. Each step\'s output is the next step\'s input.', duration: 9000 },
    { caption: '**Extract** reads a copy of today\'s orders out of the shop database. Six rows arrive. The source itself is not changed. Look closely: two rows have a problem.', duration: 8500 },
    {
      caption: '**Transform** cleans the rows. The second copy of order 1 is a **duplicate** and is dropped. Order 2 has no amount, so it is set aside as **rejected**. Four clean rows go on.',
      duration: 10000,
      checkpoint: {
        prompt: 'Six rows were extracted. One repeats order 1; order 2 has no amount. How many rows should reach the warehouse?',
        options: ['6', '5', '4'],
        answer: 2,
        explanation: 'The duplicate is dropped and the row with no amount is set aside, so 6 - 1 - 1 = 4 clean rows go on to load.',
      },
    },
    { caption: '**Load** writes the four clean rows into the warehouse table, the sink. Analysts can now query them.', duration: 7000 },
    { caption: 'A counter at every step is how you prove nothing was lost. 6 extracted = 4 loaded + 1 duplicate + 1 rejected. If the warehouse showed 3, a row vanished without a reason: treat the run as failed.', duration: 10500 },
    { caption: 'The pipeline is **automated**. It runs on a schedule, such as every night at 2 a.m., or continuously as new data arrives. Nobody copies data by hand.', duration: 8000 },
    { caption: 'The interview answer: a data pipeline is a chain of automated steps that extracts data from a source, transforms it and loads it into a sink. Check row counts at each step so nothing is lost silently.', duration: 10000 },
  ],
  Scene,
});
