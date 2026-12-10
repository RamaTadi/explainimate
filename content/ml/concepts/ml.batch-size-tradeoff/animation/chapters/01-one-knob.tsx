'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Sweep, Swimlane, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   batch size (the knob) accent · gradient noise (one dot per batch) warning
 *   true gradient ink · steps per epoch info · memory per step danger
 * Colour says WHO; brightness (active / dim / glow) says WHERE TO LOOK.
 * One Sweep drives v = log2(batch size); every dial is drawn from v, so all three move together.
 */

const N = 50_000; // examples in the training set (illustrative)
const V_MAX = 12; // log2(4096)
const TRACK: [number, number] = [120, 880];
const TRACK_Y = 182;
const tx = (v: number) => TRACK[0] + (v / V_MAX) * (TRACK[1] - TRACK[0]);
const TICKS = [1, 8, 32, 256, 1024, 4096];

// Gradient estimates from 28 different batches: true gradient + noise / √B.
// Offsets are fixed standard-normal draws, so the cloud shrinks smoothly as B grows.
const OFF: Point[] = [[2.04, -2.3], [0.42, -0.57], [-0.45, -0.22], [-2.02, -0.23], [-0.87, 2.3], [0.23, -0.35], [-0.28, -0.67], [-1.06, -0.39], [0.48, -0.24], [0.96, -0.2], [0.02, 1.55], [0.55, -0.51], [-0.18, 0.54], [1.94, -0.27], [-0.24, 1.0], [-0.89, -0.29], [0.88, 0.58], [0.09, 0.67], [-2.3, 1.02], [-0.96, -1.67], [0.28, 0.7], [-0.44, -1.08], [0.03, -0.05], [1.41, 0.75], [0.19, 1.11], [-0.21, -0.93], [0.58, 0.58], [-0.21, -0.78]];
const ORIGIN: Point = [80, 655];
const TIP: Point = [300, 470];
const SPREAD = 110; // px of noise for a batch of one
const clamp = (a: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, a));

const fmtInt = (n: number) => n.toLocaleString('en-US');
const batchOf = (v: number) => Math.round(2 ** v);

const RX = 540; // right lane meters
const RW = 400;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s === 4;

  // the knob's journey, one list per step (each starts where the last one ended)
  const values = [[5], [5, 0, V_MAX], [V_MAX, 8, 8, 10], [10, V_MAX], [V_MAX], [V_MAX, 7]][s] ?? [7];
  const times = [undefined, [0, 0.25, 1], [0, 0.35, 0.55, 1], undefined, undefined, undefined][s];
  const duration = [0.1, 8, 5, 2.2, 0.1, 2.5][s] ?? 1;

  return (
    <>
      <SceneTitle sub="one knob moves three things">Batch size effects</SceneTitle>

      <Swimlane x={30} y={118} w={940} h={120} title="batch size B (examples per step)" tone="accent" active={s >= 1 && s <= 3} dim={card} />
      <Place opacity={card ? 0.3 : 1}>
        <Arrow from={[TRACK[0], TRACK_Y]} to={[TRACK[1], TRACK_Y]} tone="faint" head="none" width="bold" draw={false} />
        {TICKS.map((b) => (
          <Label key={b} x={tx(Math.log2(b))} y={TRACK_Y + 38} size="xs" tone="muted">
            {fmtInt(b)}
          </Label>
        ))}
      </Place>
      {/* the usual range, shown at the end */}
      <Place show={s >= 5} delay={2.8}>
        <Box x={(tx(5) + tx(9)) / 2} y={TRACK_Y} w={tx(9) - tx(5)} h={14} radius={7} tone="success" fill="soft" />
        <Label x={(tx(5) + tx(9)) / 2} y={TRACK_Y - 24} size="xs" tone="success" weight={650}>
          usual: 32 to 512
        </Label>
      </Place>

      <Swimlane x={30} y={256} w={460} h={444} title="gradient from one batch" sub="each dot: one batch’s guess" tone="warning" active={s >= 1 && s <= 3} dim={card} />
      <Swimlane x={510} y={256} w={460} h={444} title="what moves with it" sub={`${fmtInt(N)} training examples (illustrative)`} tone="info" active={s >= 1 && s <= 3} dim={card} />
      <Label x={ORIGIN[0] - 10} y={ORIGIN[1] + 30} anchor="start" size="xs" tone="muted" opacity={card ? 0.3 : 1}>
        ink arrow: true gradient over all the data
      </Label>

      <Sweep values={values} times={times} duration={duration} delay={0.6} ease="inOut">
        {(v) => {
          const B = batchOf(v);
          const sd = 1 / Math.sqrt(2 ** v);
          const steps = Math.ceil(N / 2 ** v);
          return (
            <Place opacity={card ? 0.3 : 1}>
              {/* knob */}
              <Box x={tx(v)} y={TRACK_Y} w={28} h={28} radius={14} tone="accent" fill="solid" />
              <Label x={950} y={150} anchor="end" size="sm" tone="accent" weight={650} mono>
                {`B = ${fmtInt(B)}`}
              </Label>

              {/* noise cloud around the true gradient */}
              {OFF.map(([dx, dy], i) => (
                <Box key={i} x={clamp(TIP[0] + dx * SPREAD * sd * 1.25, 52, 470)} y={clamp(TIP[1] + dy * SPREAD * sd, 330, 640)} w={12} h={12} radius={6} tone="warning" fill="solid" />
              ))}
              <Arrow from={ORIGIN} to={TIP} tone="ink" width="bold" draw={false} />

              {/* the three dials */}
              <Meter x={RX} y={372} w={RW} value={sd} tone="warning" label="gradient noise" valueLabel={`${(1 / Math.sqrt(B)).toFixed(B > 100 ? 3 : 2)}×`} duration={0} />
              <Meter x={RX} y={482} w={RW} value={Math.log10(steps) / Math.log10(N)} tone="info" label="steps per epoch" valueLabel={fmtInt(Math.ceil(N / B))} duration={0} />
              <Meter x={RX} y={592} w={RW} value={2 ** v / 4096} tone="danger" label="memory per step" valueLabel={`${fmtInt(B)} ex.`} duration={0} />
            </Place>
          );
        }}
      </Sweep>

      {/* what each dial means; the noise rule lights up at step 2 */}
      <Place opacity={card ? 0.3 : 1}>
        <Label x={RX} y={412} anchor="start" size="xs" tone="muted" opacity={s === 2 ? 0 : 1}>
          vs one example: shrinks like 1/√B
        </Label>
        <Label x={RX} y={522} anchor="start" size="xs" tone="muted">
          {`${fmtInt(N)} ÷ B (log scale)`}
        </Label>
        <Label x={RX} y={632} anchor="start" size="xs" tone="muted">
          grows with B; GPU memory sets the limit
        </Label>
      </Place>
      <Label x={RX} y={412} anchor="start" size="sm" tone="warning" weight={650} show={s === 2} delay={3.6}>
        4× the batch → half the noise
      </Label>

      {/* step 3: the large-batch end */}
      <Label x={500} y={728} size="sm" tone="ink" wrap={940} show={s === 1} delay={8.6}>
        bigger batch: less noise, fewer steps, more memory
      </Label>
      <Label x={500} y={728} size="sm" tone="ink" wrap={940} show={s === 3} delay={2.8}>
        13 smooth steps per epoch: raise the learning rate
      </Label>
      <Label x={500} y={728} size="sm" tone="ink" wrap={940} show={s >= 5} delay={3.2}>
        small B: noisy, cheap steps · large B: smooth, few, memory-hungry
      </Label>

      {/* step 4: why very large batches can generalise worse */}
      <Place show={card} delay={0.3}>
        <Box x={500} y={445} w={760} h={250} tone="danger" fill="surface" />
        <Label x={150} y={360} anchor="start" size="sm" tone="danger" weight={650}>
          Very large batches can generalise worse
        </Label>
        <Label x={150} y={410} anchor="start" size="sm" tone="ink">
          small-batch noise kicks training out of sharp valleys
        </Label>
        <Label x={150} y={455} anchor="start" size="sm" tone="ink">
          a wide valley still fits when new data shifts it
        </Label>
        <Label x={150} y={500} anchor="start" size="sm" tone="ink">
          almost no noise: it can settle in a sharp one
        </Label>
        <Label x={150} y={545} anchor="start" size="sm" tone="muted">
          a common tendency, not a law
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'One knob, three dials',
  steps: [
    { caption: 'The **batch size** B is how many examples each gradient step averages. Left: the gradients that 28 different random batches would give (dots) around the true gradient over all the data. Right: three things that depend on B.', duration: 11000 },
    { caption: 'Turn the knob from **1** to **4,096**. The dots close in on the true gradient: less **noise**. Steps per epoch fall from 50,000 to 13. Memory per step climbs. All three move together.', duration: 12500 },
    {
      caption: 'Noise shrinks like **1/√B**: 4× the batch only **halves** it. Big batches give diminishing returns: each extra example helps less.',
      checkpoint: {
        prompt: 'The batch grows from 256 to 1,024, four times bigger. What happens to the gradient noise?',
        options: ['It drops to a quarter', 'It halves', 'It stays the same'],
        answer: 1,
        explanation: 'Noise scales like 1/√B, and √4 = 2, so four times the batch gives half the noise.',
      },
      duration: 10000,
    },
    { caption: 'At the large end there are only **13** steps per epoch, but each is smooth and reliable. So people usually **raise the learning rate** with the batch size, often roughly in proportion, with a short warm-up.', duration: 11000 },
    { caption: 'The catch: small-batch noise acts like random kicks. They push training out of **sharp, narrow** valleys of the loss into **wide** ones, which hold up better on new data. With very large batches the kicks vanish, so test accuracy can drop.', duration: 13000 },
    { caption: 'Interview answer: a bigger batch gives a less noisy gradient (noise ∝ 1/√B), fewer steps per epoch and more memory per step; it usually needs a larger learning rate and can generalise worse. Typical sizes are 32 to 512.', duration: 11000 },
  ],
  Scene,
});
