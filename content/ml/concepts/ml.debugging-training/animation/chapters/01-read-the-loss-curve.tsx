'use client';
import { Box, Label, LineChart, Place, SceneTitle, Swimlane, defineChapter, useLessonClock, type Series, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   healthy curve success · flat curve info · bouncing curve warning · NaN curve danger
 *   the checklist ink, current item accent · done items muted
 * Colour says WHO; brightness says WHERE TO LOOK.
 * All curves are ILLUSTRATIVE shapes (not a real run). 2.3 ≈ ln 10, the loss of evenly guessing among 10 classes.
 */

const N = 60;
const range = (f: (t: number) => number, end = N) => Array.from({ length: end + 1 }, (_, t) => [t, f(t)] as [number, number]);
const CURVES: Record<string, { pts: [number, number][]; tone: Tone; label: string }> = {
  stuck: { pts: range((t) => 2.3 + 0.03 * Math.sin(t * 1.7)), tone: 'info', label: 'stuck' },
  overfit: { pts: range((t) => 0.03 + 2.27 * Math.exp(-t / 9)), tone: 'success', label: 'one batch' },
  flat: { pts: range((t) => 2.3 - 0.004 * t + 0.03 * Math.sin(t * 1.7)), tone: 'info', label: 'flat' },
  bounce: { pts: range((t) => 2.3 - 0.9 * (1 - Math.exp(-t / 6)) + 0.55 * Math.sin(t * 1.9) * Math.min(1, t / 8) + 0.012 * t), tone: 'warning', label: 'bouncing' },
  nan: { pts: range((t) => Math.min(3.95, 2.3 - 0.5 * (1 - Math.exp(-t / 5)) + 0.0009 * Math.exp(t / 4.6)), 38), tone: 'danger', label: 'NaN' },
};
const SHOW: Record<number, string[]> = { 0: ['stuck'], 1: ['overfit'], 2: ['overfit'], 3: ['flat'], 4: ['bounce'], 5: ['nan'], 6: ['overfit', 'flat', 'bounce', 'nan'] };

const CHECKS = ['1 · overfit one small batch', '2 · look at the data', '3 · read the curve'];
const ACTIVE: Record<number, number> = { 0: -1, 1: 0, 2: 1, 3: 2, 6: -1 };
const FIX: Record<number, [string, string, Tone]> = {
  0: ['the loss won’t go down', 'don’t change random settings: check in order', 'ink'],
  1: ['10 examples, a few hundred steps', 'should reach ~0; if not, it is a code bug', 'success'],
  2: ['print inputs next to labels', 'aligned? scaled? missing values? start near 2.3?', 'ink'],
  3: ['flat: learning rate too small', 'or zero gradients: raise the rate, check gradients', 'info'],
  4: ['bouncing: learning rate too high', 'each step overshoots: lower it, often 10×', 'warning'],
  5: ['NaN: values exploded', 'lower the rate, clip gradients, check for log 0, ÷ 0', 'danger'],
  6: ['in order: overfit a batch → data → curve', 'then tune for validation performance', 'ink'],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const keys = SHOW[s] ?? SHOW[6]!;
  const series: Series[] = keys.map((k) => ({ id: k, points: CURVES[k]!.pts, tone: CURVES[k]!.tone, label: s === 6 ? CURVES[k]!.label : undefined }));
  const active = c.pick(ACTIVE);
  const [head, body, tone] = FIX[s] ?? FIX[6]!;
  return (
    <>
      <SceneTitle sub="a fixed order of checks, then read the curve">Debugging training</SceneTitle>
      <Swimlane x={30} y={130} w={560} h={430} title={s === 1 ? 'training on one batch of 10' : 'training loss (illustrative)'} tone="muted" />
      <LineChart key={keys.join('-')} series={series} x={100} y={220} w={360} h={290} xDomain={[0, N]} yDomain={[0, 4]} xLabel="step →" />
      <Label x={88} y={220 + 290 - (2.3 / 4) * 290} anchor="end" size="xs" tone="faint" mono>
        2.3
      </Label>
      <Label x={88} y={510} anchor="end" size="xs" tone="faint" mono>
        0
      </Label>
      <Label x={100 + (38 / N) * 360 + 14} y={232} anchor="start" size="sm" tone="danger" weight={700} show={s === 5} delay={1.6}>
        NaN
      </Label>

      {/* checklist */}
      {CHECKS.map((t, i) => (
        <Box key={t} x={790} y={200 + i * 100} w={330} h={70} label={t} labelSize="sm" tone={active === i ? 'accent' : active > i || s === 6 ? 'muted' : 'faint'} fill={active === i ? 'soft' : 'surface'} glow={active === i} />
      ))}
      <Place show={s >= 3 && s <= 5}>
        {(['flat', 'bounce', 'nan'] as const).map((k, i) => (
          <Label key={k} x={680 + i * 110} y={480} size="xs" tone={keys.includes(k) ? CURVES[k]!.tone : 'faint'} weight={650}>
            {CURVES[k]!.label}
          </Label>
        ))}
      </Place>

      {/* what it means */}
      <Swimlane x={30} y={585} w={940} h={120} tone={tone} active />
      <Label key={`h${s}`} x={500} y={620} size="sm" tone={tone} weight={650}>
        {head}
      </Label>
      <Label key={`b${s}`} x={500} y={665} size="sm" tone="ink" delay={0.3}>
        {body}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Read the loss curve',
  steps: [
    { caption: 'The training loss sits at 2.3 and won’t go down. Changing random settings wastes hours. Instead, check things **in a fixed order**, cheapest and most informative first.', duration: 9000 },
    { caption: 'Check 1: **overfit one small batch**. Train on just 10 examples. A working network can memorize them, so the loss should fall close to **zero**. If it can’t, the bug is in the code: wrong loss, misaligned labels, weights that never update.', duration: 12500 },
    { caption: 'Check 2: **look at the data**. Print a few inputs next to their labels. Are labels right and aligned? Inputs scaled, with no missing values? A 10-class model guessing evenly starts at a loss of about 2.3, the natural log of 10.', duration: 12000 },
    { caption: 'Check 3: **read the curve**. **Flat**: the learning rate is too small, or the gradients are zero, for example units that output 0 for every input. Raise the rate and check the gradients.', duration: 10500 },
    { caption: '**Bouncing or rising**: the learning rate is too high. Each step overshoots the minimum and lands on the other side. Lower it, often by 10×.', duration: 9000 },
    {
      caption: '**NaN** (not a number): values grew until they overflowed or hit an invalid operation. Lower the learning rate, add **gradient clipping**, and look for log of 0, division by 0 or bad input values.',
      checkpoint: {
        prompt: 'The loss rises sharply, then becomes NaN after 40 steps. What do you try first?',
        options: ['Raise the learning rate', 'Lower the learning rate and clip gradients', 'Add more layers'],
        answer: 1,
        explanation: 'A rising loss that ends in NaN means values are exploding. Smaller steps and a cap on gradient size stop the blow-up; then check the data for invalid values.',
      },
      duration: 11500,
    },
    { caption: 'Interview answer: first overfit one small batch; if the loss can’t reach near zero there is a bug. Then check data and labels. Then read the curve: flat means rate too low or zero gradients, bouncing means too high, NaN means exploding values, so lower the rate and clip.', duration: 13000 },
  ],
  Scene,
});
