'use client';
import { Box, Label, LineChart, Place, SceneTitle, Swimlane, defineChapter, useLessonClock, type Series, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   constant rate warning · step decay info · warmup + cosine success · no warmup (the spike) danger
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 *
 * The loss curves come from a simple ILLUSTRATIVE model, not a real run:
 *   loss = 0.15 + 2·exp(−0.06 · total learning rate so far) + 0.45 · (recent learning rate) + jitter ∝ learning rate.
 * Progress grows with the steps taken; the noise floor (bouncing) grows with the current step size.
 * The no-warmup spike is drawn by hand to show the typical early blow-up.
 */

const T = 100;
type Sched = (t: number) => number;
const SCHED: Record<string, Sched> = {
  constant: () => 1,
  step: (t) => (t < 50 ? 1 : t < 75 ? 0.1 : 0.01),
  cosine: (t) => (t < 5 ? (t + 1) / 6 : 0.5 * (1 + Math.cos((Math.PI * (t - 5)) / (T - 5)))),
  nowarm: (t) => 0.5 * (1 + Math.cos((Math.PI * t) / T)),
};
function lossCurve(f: Sched, spike = false): [number, number][] {
  let sum = 0;
  let recent = f(0);
  const out: [number, number][] = [];
  for (let t = 0; t <= T; t++) {
    const lr = f(Math.min(t, T - 1));
    recent = 0.6 * recent + 0.4 * lr;
    const jitter = 0.07 * lr * Math.sin(t * 2.3) * Math.cos(t * 0.7);
    const bump = spike ? 1.6 * Math.exp(-((t - 3) ** 2) / 3) : 0;
    out.push([t, 0.15 + 2 * Math.exp(-0.06 * sum) + 0.45 * recent + jitter + bump]);
    sum += lr;
  }
  return out;
}
const lrCurve = (f: Sched): [number, number][] => Array.from({ length: T + 1 }, (_, t) => [t, f(Math.min(t, T - 1))]);

type Item = { id: string; label: string; tone: Tone; dashed?: boolean };
const COS = lossCurve(SCHED.nowarm!);
const COS_SPIKE = lossCurve(SCHED.nowarm!, true);
const ITEMS: Record<string, Item> = {
  constant: { id: 'constant', label: 'constant', tone: 'warning' },
  step: { id: 'step', label: 'step decay', tone: 'info' },
  cos: { id: 'cos', label: 'cosine', tone: 'success' },
  nowarm: { id: 'cos', label: 'no warmup', tone: 'danger', dashed: true },
  warm: { id: 'warm', label: 'warmup + cosine', tone: 'success' },
};
const LOSS: Record<string, [number, number][]> = {
  constant: lossCurve(SCHED.constant!),
  step: lossCurve(SCHED.step!),
  warm: lossCurve(SCHED.cosine!),
};
const LR: Record<string, [number, number][]> = {
  constant: lrCurve(SCHED.constant!),
  step: lrCurve(SCHED.step!),
  cos: lrCurve(SCHED.nowarm!),
  warm: lrCurve(SCHED.cosine!),
};
// per step: the curves on screen (in legend order) and the ones in focus
const ON: Record<number, string[]> = { 0: ['constant'], 1: ['constant', 'step'], 2: ['constant', 'step', 'cos'], 3: ['constant', 'step', 'nowarm'], 4: ['constant', 'step', 'nowarm', 'warm'], 5: ['constant', 'step', 'warm'] };
const FOCUS: Record<number, string[]> = { 0: ['constant'], 1: ['step'], 2: ['cos'], 3: ['nowarm'], 4: ['warm'], 5: ['constant', 'step', 'warm'] };
const NOTE: Record<number, [string, Tone]> = {
  0: ['big steps keep overshooting: the loss stalls and bounces', 'warning'],
  1: ['each 10× cut: a sharp drop, then a lower floor', 'info'],
  2: ['a smooth slide to near zero: no cut points to pick', 'success'],
  3: ['full-size steps on random weights: an early spike', 'danger'],
  4: ['ramp up over the first steps: no spike', 'success'],
  5: ['big early for progress, small late to settle', 'ink'],
};
const PX = 110;
const PW = 600;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const on = ON[s] ?? ON[5]!;
  const focus = FOCUS[s] ?? FOCUS[5]!;
  const tone = (k: string) => (focus.includes(k) ? ITEMS[k]!.tone : 'faint');
  const lossSeries: Series[] = on.map((k) => ({ id: ITEMS[k]!.id, points: k === 'cos' ? COS : k === 'nowarm' ? COS_SPIKE : LOSS[k]!, tone: tone(k), dashed: ITEMS[k]!.dashed }));
  const lrSeries: Series[] = on.map((k) => ({ id: ITEMS[k]!.id, points: k === 'nowarm' ? LR.cos! : LR[k]!, tone: tone(k), dashed: ITEMS[k]!.dashed }));
  const note = NOTE[s] ?? NOTE[5]!;
  return (
    <>
      <SceneTitle sub="loss on top, the learning rate that produced it below">Learning-rate schedules</SceneTitle>
      <Swimlane x={30} y={125} w={720} h={290} title="training loss (illustrative)" tone="muted" />
      <Swimlane x={30} y={430} w={720} h={270} title="learning rate (× peak)" tone="muted" />
      <LineChart series={lossSeries} x={PX} y={200} w={PW} h={195} xDomain={[0, T]} yDomain={[0, 4.4]} draw />
      <LineChart series={lrSeries} x={PX} y={510} w={PW} h={140} xDomain={[0, T]} yDomain={[0, 1.05]} xLabel="epoch →" draw />
      <Label x={PX - 12} y={517} anchor="end" size="xs" tone="faint">
        1
      </Label>
      <Label x={PX - 12} y={650} anchor="end" size="xs" tone="faint">
        0
      </Label>

      {/* legend */}
      {on.map((k, i) => (
        <Place key={ITEMS[k]!.id} y={170 + i * 50}>
          <Box x={790} y={0} w={26} h={8} radius={4} tone={tone(k)} fill="solid" />
          <Label x={815} y={0} anchor="start" size="sm" tone={tone(k)}>
            {ITEMS[k]!.label}
          </Label>
        </Place>
      ))}

      <Label key={`n${s}`} x={865} y={460} size="sm" tone={note[1]} wrap={200} delay={1.2}>
        {note[0]}
      </Label>
      <Box x={PX + 75} y={600} w={100} h={36} label="warmup" labelSize="xs" tone="success" fill="soft" show={s >= 4} delay={0.8} glow={s === 4} glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Big steps, then small',
  steps: [
    { caption: 'Top: the training loss. Bottom: the learning rate that produced it. With a **constant** rate the loss falls fast, then **stalls and bounces**: near the minimum, big noisy steps keep overshooting it.', duration: 10500 },
    { caption: '**Step decay** keeps the same rate, then cuts it by 10× at epoch 50 and again at 75. Right after each cut the steps are small enough to settle, and the loss **drops sharply** to a lower floor.', duration: 10500 },
    { caption: '**Cosine decay** slides the rate smoothly from its peak to near zero along half a cosine curve. Big steps early, small steps late, and no cut points to choose.', duration: 9500 },
    { caption: 'The start is fragile. The weights are random and the first gradients are large and erratic; Adam’s running averages are built from only a few steps. A full-size first step can throw the weights somewhere bad: the loss **spikes** (dashed, illustrative).', duration: 12500 },
    {
      caption: '**Warmup** ramps the rate up from near zero over the first few epochs or steps, then hands over to the decay. Small first steps let the gradients and optimizer statistics become reliable: no spike.',
      checkpoint: {
        prompt: 'Training spikes in the first few steps with a full learning rate. Which change to the schedule fixes it?',
        options: ['Decay the rate faster at the end', 'Ramp the rate up from near zero at the start', 'Use a constant rate'],
        answer: 1,
        explanation: 'The trouble is at the start, when weights are random and gradients and optimizer statistics are unreliable. Warmup keeps the first steps small and raises the rate once training is stable.',
      },
      duration: 11000,
    },
    { caption: 'Interview answer: a schedule uses large steps early for fast progress and small steps late so noisy updates settle instead of bouncing. Step and cosine decay are common; warmup ramps the rate up at the start because early gradients are unreliable.', duration: 11000 },
  ],
  Scene,
});
