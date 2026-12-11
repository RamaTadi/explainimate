'use client';
import { Arrow, Box, Label, LineChart, Place, SceneTitle, Sweep, Swimlane, along, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   plain SGD accent · momentum info · Adam success · loss contours muted
 * Colour says WHO; brightness (active / dim / glow) says WHERE TO LOOK.
 *
 * Loss = ½(w1² + 16·w2²): gentle along w1, steep across w2. Start (−4, 1), 20 steps each.
 * Paths computed in Python: SGD lr 0.1; momentum lr 0.1, β 0.5; Adam lr 0.2 (β1 0.9, β2 0.999).
 * Loss after 20 steps: SGD 0.118, momentum 0.000, Adam 0.189 (start 16).
 */

const PATHS: Record<'sgd' | 'mom' | 'adam', Point[]> = {
  sgd: [[-4.0, 1.0], [-3.6, -0.6], [-3.24, 0.36], [-2.916, -0.216], [-2.624, 0.13], [-2.362, -0.078], [-2.126, 0.047], [-1.913, -0.028], [-1.722, 0.017], [-1.55, -0.01], [-1.395, 0.006], [-1.255, -0.004], [-1.13, 0.002], [-1.017, -0.001], [-0.915, 0.001], [-0.824, -0.0], [-0.741, 0.0], [-0.667, -0.0], [-0.6, 0.0], [-0.54, -0.0], [-0.486, 0.0]],
  mom: [[-4.0, 1.0], [-3.6, -0.6], [-3.04, -0.44], [-2.456, 0.344], [-1.918, 0.186], [-1.458, -0.191], [-1.082, -0.074], [-0.785, 0.103], [-0.559, 0.027], [-0.39, -0.054], [-0.266, -0.008], [-0.178, 0.028], [-0.116, 0.001], [-0.073, -0.014], [-0.045, 0.001], [-0.026, 0.007], [-0.014, -0.001], [-0.006, -0.003], [-0.002, 0.001], [0.0, 0.002], [0.001, -0.001]],
  adam: [[-4.0, 1.0], [-3.8, 0.8], [-3.6, 0.602], [-3.401, 0.41], [-3.203, 0.226], [-3.006, 0.056], [-2.81, -0.095], [-2.616, -0.22], [-2.425, -0.314], [-2.235, -0.376], [-2.049, -0.407], [-1.866, -0.409], [-1.687, -0.388], [-1.512, -0.348], [-1.342, -0.293], [-1.177, -0.228], [-1.017, -0.158], [-0.864, -0.085], [-0.717, -0.015], [-0.577, 0.05], [-0.445, 0.106]],
};
const W1: [number, number] = [-4.4, 1.2];
const W2: [number, number] = [-1.15, 1.15];
const inside = ([a, b]: Point) => a >= W1[0] && a <= W1[1] && b >= W2[0] && b <= W2[1];
function ring(c: number): Point[][] {
  const runs: Point[][] = [];
  let cur: Point[] = [];
  for (let i = 0; i <= 160; i++) {
    const t = (i / 160) * 2 * Math.PI;
    const p: Point = [Math.sqrt(2 * c) * Math.cos(t), Math.sqrt((2 * c) / 16) * Math.sin(t)];
    if (inside(p)) cur.push(p);
    else if (cur.length) {
      runs.push(cur);
      cur = [];
    }
  }
  if (cur.length) runs.push(cur);
  return runs;
}
const RINGS = [0.08, 0.5, 2, 4.5, 8].flatMap((c, k) => ring(c).map((pts, j) => ({ id: `r${k}-${j}`, points: pts, tone: 'muted' as Tone })));

type Row = { key: keyof typeof PATHS; y: number; title: string; tone: Tone; own: number; rule: string[]; final: string };
const ROWS: Row[] = [
  { key: 'sgd', y: 130, title: 'plain SGD', tone: 'accent', own: 1, rule: ['w ← w − lr × grad', 'one step size for all'], final: 'loss 0.118' },
  { key: 'mom', y: 322, title: 'momentum', tone: 'info', own: 2, rule: ['v ← β·v + grad', 'w ← w − lr × v'], final: 'loss 0.000' },
  { key: 'adam', y: 514, title: 'Adam', tone: 'success', own: 3, rule: ['grad ÷ typical size', '+ momentum'], final: 'loss 0.189' },
];
const RH = 180;
const PX = 200;
const PW = 470;
const PH = 118;
const geo = (y: number) => {
  const py = y + 50;
  const sx = (a: number) => PX + ((a - W1[0]) / (W1[1] - W1[0])) * PW;
  const sy = (b: number) => py + PH - ((b - W2[0]) / (W2[1] - W2[0])) * PH;
  return { py, sx, sy, pt: ([a, b]: Point): Point => [sx(a), sy(b)] };
};
const HOPS = Array.from({ length: 21 }, (_, i) => i);
const RUN = 7;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s === 5;
  return (
    <>
      <SceneTitle sub="a ravine: steep across ↕, gentle along ↔ · same start, 20 steps each">Optimizers: SGD, momentum, Adam</SceneTitle>
      {ROWS.map((r) => {
        const g = geo(r.y);
        const pts = PATHS[r.key].map(g.pt);
        const mine = s === r.own;
        const ran = s >= r.own;
        const dim = card || (s >= 1 && s <= 3 && !mine);
        return (
          <g key={r.key}>
            <Swimlane x={30} y={r.y} w={940} h={RH} title={r.title} tone={r.tone} active={mine || s === 4} dim={dim} />
            <Place opacity={dim ? 0.3 : 1}>
              <LineChart series={RINGS} x={PX} y={g.py} w={PW} h={PH} xDomain={W1} yDomain={W2} draw={false} />
              <Box x={g.sx(0)} y={g.sy(0)} w={12} h={12} radius={6} tone="muted" fill="solid" />
              {r.rule.map((t, i) => (
                <Label key={i} x={950} y={r.y + 75 + i * 36} anchor="end" size="sm" mono={i === 0 || r.key === 'mom'} tone={r.tone} show={ran || s === 0} delay={mine ? 0.3 : 0}>
                  {t}
                </Label>
              ))}
              <Label x={950} y={r.y + 150} anchor="end" size="sm" mono tone={r.tone} weight={650} show={s >= 4} delay={0.4}>
                {r.final}
              </Label>
            </Place>
            <Sweep values={mine ? HOPS : [ran ? 20 : 0]} duration={RUN} delay={0.6} ease="inOut">
              {(v) => {
                const n = Math.floor(v + 0.001);
                const head = along(pts, v);
                const drawn = [...pts.slice(0, n + 1), head];
                return (
                  <Place opacity={dim ? 0.3 : 1}>
                    {drawn.slice(1).map((p, i) => (
                      <Arrow key={i} from={drawn[i]!} to={p} tone={r.tone} head="none" width="bold" draw={false} />
                    ))}
                    <Box x={head[0]} y={head[1]} w={20} h={20} radius={10} tone={r.tone} fill="solid" glow={mine} glowTone={r.tone} />
                  </Place>
                );
              }}
            </Sweep>
          </g>
        );
      })}

      <Place show={card} delay={0.3}>
        <Box x={500} y={420} w={800} h={300} tone="ink" fill="surface" />
        <Label x={130} y={305} anchor="start" size="sm" tone="ink" weight={650}>
          What each idea fixes
        </Label>
        <Label x={130} y={355} anchor="start" size="sm" tone="info">
          momentum: zigzags cancel, steady pushes add up
        </Label>
        <Label x={130} y={400} anchor="start" size="sm" tone="success">
          RMSProp: each weight gets its own step size
        </Label>
        <Label x={130} y={445} anchor="start" size="sm" tone="success">
          Adam = momentum + RMSProp: a robust default
        </Label>
        <Label x={130} y={500} anchor="start" size="sm" tone="muted">
          tuned SGD + momentum can still generalize better
        </Label>
      </Place>
      <Label x={500} y={722} size="sm" tone="ink" wrap={940} show={s === 6}>
        momentum smooths the direction · Adam adapts the step per weight
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three balls, one ravine',
  steps: [
    { caption: 'A loss shaped like a **ravine**: steep across (w2), gentle along (w1). The bottom is the dot on the right. Each ball starts at the same place and takes 20 steps. An **optimizer** is the rule that turns gradients into those steps.', duration: 11000 },
    { caption: '**Plain SGD** uses one learning rate for every weight. It must be small enough not to blow up across the steep walls, so the ball **zigzags** across and then **crawls** along the gentle floor. After 20 steps it is still far from the bottom.', duration: 12500 },
    {
      caption: '**Momentum** steps along a running sum of recent gradients, the velocity. The across-pushes flip sign every step, so they **cancel**; the along-push points the same way every step, so it **builds up**. The ball reaches the bottom.',
      checkpoint: {
        prompt: 'Momentum adds up recent gradients. In the ravine, the across gradient flips sign every step and the along gradient keeps its sign. What happens?',
        options: ['Both directions speed up', 'The zigzag cancels out and the along-valley motion speeds up', 'Both slow down'],
        answer: 1,
        explanation: 'Alternating pushes (+, −, +, −) cancel in the running sum, while same-sign pushes accumulate. So oscillation is damped and progress along the valley accelerates.',
      },
      duration: 12500,
    },
    { caption: '**Adam** divides each weight’s gradient by its typical recent size (the **RMSProp** idea) and adds momentum. So every weight moves at a similar pace: its first steps are equal on both axes, though the steep gradient is 4 times larger. No zigzag.', duration: 12500 },
    { caption: 'After 20 steps: momentum is at the bottom, SGD and Adam are still on their way. **No optimizer always wins.** Adam’s strength is that it works well with little tuning; tuned SGD with momentum often matches or beats it.', duration: 11500 },
    { caption: 'In short: **momentum** smooths and accelerates the direction, **RMSProp** gives each weight its own step size, and **Adam** combines both, which makes it the common default.', duration: 9000 },
    { caption: 'Interview answer: an optimizer turns gradients into updates. Momentum averages past gradients so oscillations cancel and consistent directions speed up. Adam also scales each weight’s step by its recent gradient size, so it needs little tuning; tuned SGD can still generalize better.', duration: 11000 },
  ],
  Scene,
});
