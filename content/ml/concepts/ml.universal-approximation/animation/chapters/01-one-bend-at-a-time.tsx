'use client';
import { Arrow, Box, Counter, Label, LineChart, Meter, Place, SceneTitle, Sweep, Swimlane, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the target curve muted (dashed) · the network's output accent · bends (ReLU kinks) info
 *   worst error warning · a good fit success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 *
 * Target: sin(x) on [0, π]. With n pieces the network's curve joins n + 1 evenly spaced points
 * on the target (a ReLU network with n − 1 bends). Worst errors checked in Python:
 * best straight line (y = 2/π) 0.64 · 2 pieces 0.21 · 4 pieces 0.07 · 8 pieces 0.02.
 */

const N = 121;
const XS = Array.from({ length: N }, (_, i) => (Math.PI * i) / (N - 1));
const target = (x: number) => Math.sin(x);
/** The network's output with `n` pieces (n = 0: the best straight line). */
function approx(n: number, x: number) {
  if (n === 0) return 2 / Math.PI;
  const h = Math.PI / n;
  const k = Math.min(n - 1, Math.floor(x / h));
  const t = (x - k * h) / h;
  return target(k * h) * (1 - t) + target((k + 1) * h) * t;
}
const PIECES: Record<number, number> = { 0: -1, 1: 0, 2: 2, 3: 4, 4: 8 };
const PREV: Record<number, number> = { 1: 0, 2: 0, 3: 2, 4: 4 };
const ERR: Record<number, number> = { 0: 0.64, 2: 0.21, 4: 0.07, 8: 0.02 };

const PX = 90;
const PY = 200;
const PW = 560;
const PH = 380;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const n = c.pick(PIECES);
  const prev = PREV[s] ?? n;
  const card = s === 5;
  const units = n <= 0 ? 0 : n - 1;
  return (
    <>
      <SceneTitle sub="every ReLU unit adds one bend to the network's output">Why nonlinearity and depth help</SceneTitle>
      <Swimlane x={30} y={125} w={660} h={560} title="target: one hump of a sine curve" tone="muted" dim={card} />
      <Place opacity={card ? 0.25 : 1}>
        <LineChart series={[{ id: 'target', points: XS.map((x) => [x, target(x)] as const), tone: 'muted', dashed: true }]} x={PX} y={PY} w={PW} h={PH} xDomain={[0, Math.PI]} yDomain={[-0.1, 1.1]} xLabel="input x" draw={false} />
        {n >= 0 && (
          <Sweep values={prev === n ? [1] : [0, 1]} duration={2.2} delay={0.5} ease="inOut">
            {(v) => {
              const a = prev === n ? n : prev;
              const pts = XS.map((x) => [x, approx(a, x) * (1 - v) + approx(n, x) * v] as const);
              return <LineChart series={[{ id: 'net', points: pts, tone: s >= 4 ? 'success' : 'accent' }]} x={PX} y={PY} w={PW} h={PH} xDomain={[0, Math.PI]} yDomain={[-0.1, 1.1]} draw={false} />;
            }}
          </Sweep>
        )}
        {/* the bends */}
        {n > 1 &&
          Array.from({ length: n - 1 }, (_, i) => {
            const x = (Math.PI * (i + 1)) / n;
            return <Box key={`${n}-${i}`} x={PX + (x / Math.PI) * PW} y={PY + PH - ((target(x) + 0.1) / 1.2) * PH} w={16} h={16} radius={8} tone="info" fill="solid" delay={2.6 + i * 0.08} />;
          })}
      </Place>

      {/* right panel */}
      <Place show={s >= 1 && !card} delay={0.3}>
        <Counter x={840} y={200} value={units} size="xl" tone="info" label="RELU UNITS" />
        <Meter x={720} y={330} w={240} value={n >= 0 ? (ERR[Math.max(0, n)] ?? 0) / 0.64 : 0} tone="warning" label="worst error" valueLabel={(ERR[Math.max(0, n)] ?? 0).toFixed(2)} delay={2.4} duration={1.2} />
      </Place>
      <Place show={s === 1} delay={0.4}>
        <Box x={837} y={480} w={290} h={170} tone="ink" fill="surface" />
        <Label x={840} y={430} size="sm" tone="ink" weight={650}>
          no activation:
        </Label>
        <Label x={840} y={475} size="xs" mono tone="muted">
          w2(w1·x + b1) + b2
        </Label>
        <Label x={840} y={515} size="xs" mono tone="accent">
          = (w2w1)·x + (w2b1+b2)
        </Label>
        <Label x={840} y={550} size="xs" tone="muted">
          still one straight line
        </Label>
      </Place>
      <Place show={s >= 2 && s <= 4} delay={0.4}>
        <Box x={840} y={500} w={260} h={190} tone="info" fill="surface" />
        <Label x={840} y={432} size="sm" tone="info" weight={650}>
          ReLU(x − b)
        </Label>
        <Arrow from={[740, 535]} to={[820, 535]} tone="info" head="none" width="bold" draw={false} />
        <Arrow from={[820, 535]} to={[930, 465]} tone="info" head="none" width="bold" draw={false} />
        <Box x={820} y={535} w={14} h={14} radius={7} tone="info" fill="solid" />
        <Label x={820} y={572} size="xs" tone="muted">
          one bend at x = b
        </Label>
      </Place>

      {/* step 5: depth */}
      <Place show={card} delay={0.3}>
        <Box x={500} y={420} w={780} h={290} tone="ink" fill="surface" />
        <Label x={140} y={315} anchor="start" size="sm" tone="ink" weight={650}>
          Enough units can fit any smooth shape. So why go deep?
        </Label>
        <Label x={140} y={370} anchor="start" size="sm" tone="muted">
          the theorem does not say how many units, or if training finds them
        </Label>
        <Label x={140} y={420} anchor="start" size="sm" tone="info">
          each layer bends what the previous layer built
        </Label>
        <Label x={140} y={465} anchor="start" size="sm" tone="info">
          so pieces can multiply layer by layer, not just add up
        </Label>
        <Label x={140} y={515} anchor="start" size="sm" tone="success">
          deep nets: more shape from fewer units, in practice
        </Label>
      </Place>
      <Label x={500} y={722} size="sm" tone="ink" wrap={940} show={s === 6}>
        no activation → one line · each nonlinear unit → one more bend
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One bend at a time',
  steps: [
    { caption: 'The target is a curve: one hump of a sine wave. A network must turn each input x into the right height. Can stacked layers bend their output to follow it?', duration: 8500 },
    { caption: 'Not without activations. A layer computes w·x + b, and a linear function of a linear function is still linear. However many layers you stack, the network collapses to **one straight line**. The best one here misses by up to 0.64.', duration: 12000 },
    { caption: 'Add one **ReLU** unit, max(0, x − b): flat at zero, then a straight ramp. It is a hinge, so it adds **one bend**. Now the output has 2 straight pieces, and the worst error falls to 0.21.', duration: 11000 },
    {
      caption: 'Three ReLU units, three bends, 4 pieces: worst error 0.07. Each unit puts a bend where the curve needs one.',
      checkpoint: {
        prompt: 'One ReLU unit gave 2 straight pieces and an error of 0.21. What happens with three units?',
        options: ['Still 2 pieces, no change', 'More pieces and a closer fit', 'The output becomes a straight line again'],
        answer: 1,
        explanation: 'Each ReLU unit is a hinge that adds one bend. Three units give 4 straight pieces, and the worst error drops to 0.07.',
      },
      duration: 9500,
    },
    { caption: 'Seven units, 8 pieces: worst error 0.02, almost on top of the target. The **universal approximation theorem** says this works for any continuous function on a bounded range: one hidden layer with enough units can get as close as you like.', duration: 12000 },
    { caption: 'But the theorem does not say **how many** units, or whether training will find them. In a deep network each layer bends what the previous one built, so pieces can multiply layer by layer. That is why depth gives more shape for fewer units.', duration: 12000 },
    { caption: 'Interview answer: stacked linear layers compose to one linear function, so without activations depth adds nothing. Each nonlinear unit adds a bend, so enough units can approximate any continuous function; depth composes bends, giving far more pieces per unit.', duration: 11000 },
  ],
  Scene,
});
