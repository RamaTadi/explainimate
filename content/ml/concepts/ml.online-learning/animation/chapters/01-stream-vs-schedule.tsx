'use client';
import { Arrow, Box, Counter, Dim, Label, LineChart, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Series } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   incoming labelled examples warning · never-retrained model muted
 *   periodic retraining info · online learning success · risks danger
 * Illustrative accuracy paths: drift costs 3 points a week; weekly retrains restore 90; online stays near 89.
 */

const WEEKS = 6;
const stale: [number, number][] = [[0, 90], [WEEKS, 90 - 3 * WEEKS]];
const saw: [number, number][] = Array.from({ length: WEEKS }, (_, k) => [[k, 90], [k + 0.98, 87.06]] as [number, number][]).flat();
const online: [number, number][] = Array.from({ length: WEEKS * 4 + 1 }, (_, i) => [i / 4, 89 - (i % 2 ? 0.4 : 0)]);
// online weight after each example (illustrative SGD nudges)
const W = [0.52, 0.55, 0.53, 0.58, 0.61];

const SRC: [number, number] = [90, 292];
const ON_Y = 215;
const PER_Y = 380;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const risks = c.during(5, 6);
  const nOnline = s === 3 ? W.length : s >= 4 ? W.length : 0;

  const series: Series[] = [
    { id: 'stale', points: stale, tone: 'muted', dashed: true },
    ...(s >= 2 ? [{ id: 'saw', points: saw, tone: 'info' as const }] : []),
    ...(s >= 4 ? [{ id: 'online', points: online, tone: 'success' as const }] : []),
  ];

  return (
    <>
      <SceneTitle sub="the world drifts, so the model must keep up">Online learning vs retraining</SceneTitle>

      <Dim when={risks || final} to={final ? 0.08 : 0.15}>
        {/* incoming stream */}
        <Box x={SRC[0]} y={SRC[1]} w={130} h={110} fill="soft" tone="warning" label="new" labelSize="sm" sub="labelled data" />
        {s === 0 &&
          [0, 1, 2].map((k) => (
            <Travel key={`in${k}`} path={[[SRC[0] - 60, SRC[1] - 140], [SRC[0], SRC[1] - 55]]} label="ex" tone="warning" duration={0.6} delay={0.2 + k * 0.4} absorb />
          ))}

        {/* online lane */}
        <Swimlane x={190} y={135} w={780} h={150} title="online learning: a small step per example" tone="success" active={s === 3} dim={s === 2} show={s >= 3} />
        <Arrow from={[SRC[0] + 65, SRC[1] - 30]} to={[620, ON_Y + 15]} tone="success" show={s >= 3} />
        <Box x={700} y={ON_Y + 15} w={160} h={70} fill="soft" tone="success" label="live model" labelSize="sm" show={s >= 3} glow={s === 3} glowTone="success" />
        {s === 3 &&
          W.map((_, k) => <Travel key={`o${k}`} path={[[SRC[0] + 65, SRC[1] - 30], [620, ON_Y + 15]]} label="ex" tone="warning" duration={0.6} delay={0.2 + k * 0.6} absorb />)}
        <Counter x={880} y={ON_Y + 15} value={nOnline ? W[nOnline - 1]! : 0.5} format={(v) => `w ${v.toFixed(2)}`} size="sm" tone="success" show={s >= 3} />

        {/* periodic lane */}
        <Swimlane x={190} y={300} w={780} h={150} title="periodic: collect, retrain weekly, test, swap" tone="info" active={s === 2} dim={s === 3} show={s >= 2} />
        <Box x={400} y={PER_Y + 15} w={170} h={70} fill="soft" tone="info" label="this week" labelSize="sm" show={s >= 2} />
        <Box x={620} y={PER_Y + 15} w={150} h={70} fill="soft" tone="info" label="retrain" labelSize="sm" sub="+ test" show={s >= 2} />
        <Box x={840} y={PER_Y + 15} w={150} h={70} fill="soft" tone="info" label="new model" labelSize="sm" show={s >= 2} glow={s === 2} glowTone="info" delay={s === 2 ? 2.4 : 0} />
        <Arrow from={[SRC[0] + 65, SRC[1] + 30]} to={[315, PER_Y + 15]} tone="info" show={s >= 2} />
        <Arrow from={[485, PER_Y + 15]} to={[545, PER_Y + 15]} tone="info" show={s >= 2} />
        <Arrow from={[695, PER_Y + 15]} to={[765, PER_Y + 15]} tone="info" show={s >= 2} />
        {s === 2 &&
          [0, 1, 2].map((k) => <Travel key={`p${k}`} path={[[SRC[0] + 65, SRC[1] + 30], [315, PER_Y + 15]]} label="ex" tone="warning" duration={0.6} delay={0.2 + k * 0.4} absorb />)}

        {/* accuracy over time */}
        <Label x={120} y={490} anchor="start" size="sm" weight={650} show={s >= 1}>
          accuracy, % (illustrative)
        </Label>
        <LineChart series={series} x={120} y={520} w={620} h={170} xDomain={[0, WEEKS]} yDomain={[70, 92]} xLabel="weeks" show={s >= 1} draw={false} />
        <Label x={770} y={550} anchor="start" size="xs" tone="success" show={s >= 4} delay={0.4}>
          online: tracks drift
        </Label>
        <Label x={770} y={600} anchor="start" size="xs" tone="info" show={s >= 2}>
          periodic: sawtooth
        </Label>
        <Label x={770} y={660} anchor="start" size="xs" tone="muted" show={s >= 1}>
          never retrained
        </Label>
      </Dim>

      {/* risks */}
      <Box x={500} y={250} w={860} h={70} fill="soft" tone="danger" label="bad data flows straight into the live model" labelSize="sm" show={risks} />
      <Box x={500} y={340} w={860} h={70} fill="soft" tone="danger" label="no full test before each update" labelSize="sm" show={risks} delay={0.3} />
      <Box x={500} y={430} w={860} h={70} fill="soft" tone="danger" label="needs true labels within minutes" labelSize="sm" show={risks} delay={0.6} />
      <Box x={500} y={615} w={900} h={170} fill="soft" tone="info" show={s === 6} />
      <Label x={500} y={615} size="sm" wrap={850} lineHeight={1.5} show={s === 6}>
        {'slow change or late labels → periodic: scheduled or triggered by a drift alert\nfast change and instant labels (clicks) → online, with guards and rollback'}
      </Label>

      <Box x={500} y={420} w={840} h={220} fill="soft" tone="accent" show={final} />
      <Label x={500} y={370} size="md" wrap={780} show={final}>
        Refresh as fast as the world changes
      </Label>
      <Label x={500} y={460} size="sm" tone="muted" wrap={780} show={final} delay={0.2}>
        Periodic retraining is tested and easy to roll back; online learning tracks change fastest but needs guards.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Update per example, or retrain on a schedule',
  steps: [
    { caption: 'New labelled examples keep arriving, for example whether each shown ad was clicked. Meanwhile the world drifts, so yesterday’s patterns fade.', duration: 8000 },
    { caption: 'A model that is never retrained loses accuracy week after week (illustrative numbers: 3 points a week).', duration: 7500 },
    { caption: '**Periodic retraining**: collect a week of examples, fit a fresh model on recent data, test it, and swap it in. Accuracy becomes a **sawtooth**: it decays, then jumps back at each retrain.', duration: 10500 },
    { caption: '**Online learning**: each new example nudges the live model with one small gradient-descent step, the same move as stochastic gradient descent, but forever, on a stream. The weight `w` shifts a little with every example.', duration: 11500 },
    {
      caption: 'Because it learns within minutes of each example, the online model’s accuracy stays near the top: it tracks the drift instead of catching up once a week.',
      checkpoint: {
        prompt: 'The world drifts steadily. Which line stays closest to the top: weekly retraining or online learning?',
        options: ['Weekly retraining', 'Online learning', 'They are identical'],
        answer: 1,
        explanation: 'Online learning absorbs each change minutes after it shows up in the data; weekly retraining only catches up once a week, so it decays in between.',
      },
      duration: 10000,
    },
    { caption: 'The price: a logging bug or attackers feeding fake examples change the live model at once; you cannot fully test every update; and it needs the true answer fast, which loan repayments, for example, never give.', duration: 12000 },
    { caption: 'So choose by speed. Slow change or late labels: periodic retraining, scheduled or **triggered** by a drift alert. Fast change with instant labels, like clicks: online learning, with small steps, input checks and snapshots to roll back to.', duration: 12000 },
    { caption: 'Interview answer: periodic retraining refits on recent data and is tested before deployment; online learning updates per example and tracks fast change but needs quick labels and guards. Choose by how fast the world changes and labels arrive.', duration: 11000 },
  ],
  Scene,
});
