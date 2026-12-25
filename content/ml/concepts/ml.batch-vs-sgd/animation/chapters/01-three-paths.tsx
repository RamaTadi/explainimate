'use client';
import { Arrow, Box, Label, LineChart, Meter, Place, SceneTitle, Sweep, Swimlane, Travel, along, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   batch (all 48 examples per step) info · mini-batch (8 per step) success · SGD (1 per step) accent
 *   training data and examples in flight warning · loss rings muted
 * Colour says WHO; brightness (active / dim / glow) says WHERE TO LOOK.
 */

// Paths computed by running each variant for 16 steps (learning rate 0.12) on 48 examples
// of score = w × x + b with noise; the loss minimum is at (0.80, 1.85).
const OPT: Point = [0.804, 1.855];
const PATHS: Record<'batch' | 'mini' | 'sgd', Point[]> = {
  batch: [[-1.4, -0.8], [-0.714, -0.191], [-0.244, 0.28], [0.078, 0.644], [0.3, 0.926], [0.452, 1.142], [0.558, 1.308], [0.631, 1.436], [0.682, 1.535], [0.718, 1.61], [0.743, 1.667], [0.76, 1.712], [0.773, 1.745], [0.781, 1.771], [0.788, 1.791], [0.792, 1.806], [0.795, 1.818]],
  mini: [[-1.4, -0.8], [-0.775, -0.461], [-0.374, -0.061], [0.168, 0.496], [0.318, 0.725], [0.441, 1.049], [0.597, 1.325], [0.87, 1.445], [0.73, 1.596], [0.749, 1.646], [0.686, 1.668], [0.724, 1.78], [0.767, 1.719], [0.65, 1.754], [0.844, 1.699], [0.803, 1.752], [0.712, 1.796]],
  sgd: [[-1.4, -0.8], [-1.236, -0.036], [-1.214, 0.334], [-1.035, 0.141], [-0.551, -0.125], [-0.555, 0.254], [-0.262, 0.106], [1.579, 1.209], [0.645, 1.68], [0.478, 1.832], [0.571, 2.014], [0.58, 1.941], [0.816, 1.75], [0.317, 1.498], [1.381, 0.925], [1.465, 1.091], [0.782, 1.69]],
};
// loss − minimum = dᵀ A d, with A from the data (nearly round rings)
const A = [
  [1.362, -0.054],
  [-0.054, 1.0],
];
const W_DOM: [number, number] = [-1.7, 2.0];
const B_DOM: [number, number] = [-1.1, 2.6];
const inside = ([w, b]: Point) => w >= W_DOM[0] && w <= W_DOM[1] && b >= B_DOM[0] && b <= B_DOM[1];

/** One loss ring, split into the runs that fall inside the plot. */
function ring(c: number): Point[][] {
  const runs: Point[][] = [];
  let cur: Point[] = [];
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * 2 * Math.PI;
    const u = [Math.cos(t), Math.sin(t)] as const;
    const q = A[0]![0]! * u[0] * u[0] + 2 * A[0]![1]! * u[0] * u[1] + A[1]![1]! * u[1] * u[1];
    const r = Math.sqrt(c / q);
    const p: Point = [OPT[0] + r * u[0], OPT[1] + r * u[1]];
    if (inside(p)) cur.push(p);
    else if (cur.length) {
      runs.push(cur);
      cur = [];
    }
  }
  if (cur.length) runs.push(cur);
  return runs;
}
const RINGS = [0.3, 1.5, 4, 8, 13].flatMap((c, k) => ring(c).map((pts, j) => ({ id: `r${k}-${j}`, points: pts, tone: 'muted' as Tone })));

type Lane = { key: keyof typeof PATHS; x: number; title: string; sub: string; tone: Tone; per: number; steps: number; own: number };
const LANES: Lane[] = [
  { key: 'batch', x: 30, title: 'batch', sub: 'all 48 per step', tone: 'info', per: 48, steps: 1, own: 1 },
  { key: 'mini', x: 353, title: 'mini-batch', sub: '8 random per step', tone: 'success', per: 8, steps: 6, own: 3 },
  { key: 'sgd', x: 676, title: 'stochastic (SGD)', sub: '1 random per step', tone: 'accent', per: 1, steps: 48, own: 2 },
];
const LW = 294;
const PY0 = 320;
const PS = 228;
const geo = (l: Lane) => {
  const px0 = l.x + 27;
  const sx = (w: number) => px0 + ((w - W_DOM[0]) / (W_DOM[1] - W_DOM[0])) * PS;
  const sy = (b: number) => PY0 + PS - ((b - B_DOM[0]) / (B_DOM[1] - B_DOM[0])) * PS;
  return { px0, sx, sy, pt: ([w, b]: Point): Point => [sx(w), sy(b)] };
};
const HOPS = Array.from({ length: 17 }, (_, i) => i);
const RUN_S = 6.4; // seconds for 16 steps
const RUN_DELAY = 0.6;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s === 5;
  return (
    <>
      <SceneTitle sub="how many examples each step looks at">Batch, stochastic, mini-batch</SceneTitle>
      <Swimlane x={30} y={125} w={940} h={70} title="training data: 48 examples" tone="warning" active={s >= 1 && s <= 3} dim={card} />
      <Label x={950} y={159} anchor="end" size="sm" tone="muted" opacity={card ? 0.3 : 1}>
        1 epoch = one pass over all 48
      </Label>

      {LANES.map((l) => {
        const g = geo(l);
        const pts = PATHS[l.key].map(g.pt);
        const mine = s === l.own;
        const ran = s >= l.own;
        const dim = card || (s >= 1 && s <= 3 && !mine);
        return (
          <g key={l.key}>
            <Swimlane x={l.x} y={210} w={LW} h={490} title={l.title} sub={l.sub} tone={l.tone} active={mine || s === 4} dim={dim} />
            <Place opacity={dim ? 0.3 : 1}>
              <LineChart series={RINGS} x={g.px0} y={PY0} w={PS} h={PS} xDomain={W_DOM} yDomain={B_DOM} draw={false} />
              <Box x={g.sx(OPT[0])} y={g.sy(OPT[1])} w={10} h={10} radius={5} tone="muted" fill="solid" />
            </Place>
            <Label x={g.px0 + PS} y={PY0 + PS + 22} anchor="end" size="xs" tone="faint" opacity={dim ? 0.3 : 1}>
              w →
            </Label>
            <Label x={g.px0 - 6} y={PY0 - 8} anchor="start" size="xs" tone="faint" opacity={dim ? 0.3 : 1}>
              b ↑
            </Label>

            {/* data feeds the lane, one batch per step: 48, 8 or 1 example(s) */}
            {mine &&
              HOPS.slice(1).map((i) => (
                <Travel key={`d${l.key}${i}`} path={[[l.x + LW - 36, 190], [l.x + LW - 36, PY0 + 14]]} delay={RUN_DELAY + (i - 1) * (RUN_S / 16)} duration={0.35} label={String(l.per)} size="xs" absorb />
              ))}

            {/* the path: one hop per step, drawn as it goes */}
            <Sweep values={mine ? HOPS : [ran ? 16 : 0]} duration={RUN_S} delay={RUN_DELAY} ease="inOut">
              {(v) => {
                const n = Math.floor(v + 0.001);
                const head = along(pts, v);
                const drawn = [...pts.slice(0, n + 1), head];
                return (
                  <Place opacity={dim ? 0.3 : 1}>
                    {drawn.slice(1).map((p, i) => (
                      <Arrow key={i} from={pts[i]!} to={p} tone={l.tone} head="none" width="bold" draw={false} />
                    ))}
                    <Box x={head[0]} y={head[1]} w={18} h={18} radius={9} tone={l.tone} fill="solid" />
                  </Place>
                );
              }}
            </Sweep>

            {/* cost per epoch */}
            <Place show={s >= 4} opacity={card ? 0.3 : 1}>
              <Meter x={l.x + 22} y={622} w={LW - 44} value={l.per / 48} tone="warning" label="examples per step" valueLabel={String(l.per)} delay={0.3} />
              <Meter x={l.x + 22} y={678} w={LW - 44} value={l.steps / 48} tone={l.tone} label="steps per epoch" valueLabel={String(l.steps)} delay={0.9} duration={0.6 + l.steps / 24} />
            </Place>
          </g>
        );
      })}

      {/* step 5: why mini-batch is the default */}
      <Place show={card} delay={0.3}>
        <Box x={500} y={440} w={700} h={230} tone="success" fill="surface" />
        <Label x={180} y={365} anchor="start" size="sm" tone="success" weight={650}>
          Mini-batch is the default (32 to 512 examples)
        </Label>
        <Label x={180} y={415} anchor="start" size="sm" tone="ink">
          averaging a batch cancels much of the noise
        </Label>
        <Label x={180} y={460} anchor="start" size="sm" tone="ink">
          a GPU runs a whole batch in parallel
        </Label>
        <Label x={180} y={505} anchor="start" size="sm" tone="muted">
          often just called “SGD” in practice
        </Label>
      </Place>

      <Label x={500} y={728} size="sm" tone="info" wrap={940} show={s === 1} delay={RUN_DELAY + RUN_S}>
        exact gradient every step: a smooth path
      </Label>
      <Label x={500} y={728} size="sm" tone="accent" wrap={940} show={s === 2} delay={RUN_DELAY + RUN_S}>
        one example is a noisy guess of downhill: a jittery path
      </Label>
      <Label x={500} y={728} size="sm" tone="success" wrap={940} show={s === 3} delay={RUN_DELAY + RUN_S}>
        8 examples average out most of the noise
      </Label>
      <Label x={500} y={728} size="sm" tone="ink" wrap={940} show={s === 4} delay={2}>
        in one pass over the data: 1 step, 6 steps, or 48 steps
      </Label>
      <Label x={500} y={728} size="sm" tone="ink" wrap={940} show={s >= 6}>
        all: smooth, slow · one: cheap, noisy · mini-batch: the balance
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three paths to the bottom',
  steps: [
    { caption: 'A model with two weights, w and b, trained on 48 examples. Each map shows the loss as rings, like a contour map; the dot in the middle is the bottom. All three runs start at the same corner and use the same rule. They differ in **how many examples each step looks at**.', duration: 11500 },
    { caption: '**Batch** gradient descent averages the gradient over **all 48** examples every step. Each step points exactly downhill, so the path is **smooth**. But every step costs a full pass over the data.', duration: 11000 },
    { caption: '**Stochastic** gradient descent (**SGD**; stochastic means random) uses **one** random example per step. One example only roughly agrees with the rest about which way is downhill, so the path **zig-zags**, and it keeps bouncing near the bottom.', duration: 11500 },
    {
      caption: '**Mini-batch** gradient descent averages over a small random group, here **8**. Averaging cancels most of the noise: the path is fairly smooth, with only a little wobble near the bottom.',
      checkpoint: {
        prompt: 'Each step now averages 8 random examples instead of 1 or all 48. What does the path look like?',
        options: ['As smooth as batch', 'As jittery as SGD', 'In between: mostly smooth, a little wobble'],
        answer: 2,
        explanation: 'Averaging 8 examples removes much of the noise of a single example, but not all of it, so the path sits between the two.',
      },
      duration: 11000,
    },
    { caption: 'Now the cost. An **epoch** is one pass over all 48 examples. Batch gets **1** step per epoch, mini-batch **6**, SGD **48**. Cheap noisy steps often reach a good region sooner than one exact, expensive step.', duration: 11000 },
    { caption: 'Mini-batch is the default for neural networks, usually 32 to 512 examples. Averaging cuts the noise, and a **GPU** (graphics processing unit, the chip models train on) processes a whole batch in parallel almost as fast as one example. People often just call it SGD.', duration: 12000 },
    { caption: 'Interview answer: batch uses all the data per step, exact and smooth but slow; SGD uses one example, cheap but noisy; mini-batch uses a small random batch, much less noise, many steps per epoch and efficient on GPUs, so it is the default.', duration: 10500 },
  ],
  Scene,
});
