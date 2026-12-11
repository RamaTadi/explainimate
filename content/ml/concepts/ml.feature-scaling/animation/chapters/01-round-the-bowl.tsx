'use client';
import { Arrow, Box, Label, LineChart, Place, SceneTitle, Sweep, along, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   size feature warning · rooms feature info · loss rings muted
 *   gradient descent before scaling danger · after scaling success · formulas accent
 */

// Illustrative loss bowls. Unscaled: loss = ½(16·w_size² + w_rooms²), a narrow valley.
// Scaled: loss = ½(w_size² + w_rooms²), round. Paths: 16 gradient-descent steps
// (learning rate 0.115 unscaled, 0.45 scaled), computed in Python. Points are [w_rooms, w_size].
const PATH_RAW: Point[] = [[-3.0, -1.5], [-2.655, 1.26], [-2.35, -1.058], [-2.079, 0.889], [-1.84, -0.747], [-1.629, 0.627], [-1.441, -0.527], [-1.276, 0.443], [-1.129, -0.372], [-0.999, 0.312], [-0.884, -0.262], [-0.783, 0.22], [-0.693, -0.185], [-0.613, 0.155], [-0.542, -0.131], [-0.48, 0.11], [-0.425, -0.092]];
const PATH_SCALED: Point[] = [[-2.5, -2.5], [-1.375, -1.375], [-0.756, -0.756], [-0.416, -0.416], [-0.229, -0.229], [-0.126, -0.126], [-0.069, -0.069], [-0.038, -0.038], [-0.021, -0.021], [-0.012, -0.012], [-0.006, -0.006], [-0.003, -0.003], [-0.002, -0.002], [-0.001, -0.001], [-0.001, -0.001], [0, 0], [0, 0]];

type Plot = { x: number; y: number; w: number; h: number; dx: [number, number]; dy: [number, number]; aRooms: number; aSize: number };
const RAW: Plot = { x: 70, y: 262, w: 400, h: 345, dx: [-3.6, 0.8], dy: [-1.9, 1.9], aRooms: 1, aSize: 16 };
const SCL: Plot = { x: 545, y: 235, w: 400, h: 400, dx: [-3.0, 0.8], dy: [-3.0, 0.8], aRooms: 1, aSize: 1 };
const px = (p: Plot, [u, v]: Point): Point => [p.x + ((u - p.dx[0]) / (p.dx[1] - p.dx[0])) * p.w, p.y + p.h - ((v - p.dy[0]) / (p.dy[1] - p.dy[0])) * p.h];

/** Loss rings ½(aRooms·u² + aSize·v²) = c, split into the runs inside the plot. */
function rings(p: Plot, cs: number[]) {
  return cs.flatMap((c, k) => {
    const runs: Point[][] = [];
    let cur: Point[] = [];
    for (let i = 0; i <= 120; i++) {
      const t = (i / 120) * 2 * Math.PI;
      const q: Point = [Math.sqrt((2 * c) / p.aRooms) * Math.cos(t), Math.sqrt((2 * c) / p.aSize) * Math.sin(t)];
      if (q[0] >= p.dx[0] && q[0] <= p.dx[1] && q[1] >= p.dy[0] && q[1] <= p.dy[1]) cur.push(q);
      else if (cur.length) { runs.push(cur); cur = []; }
    }
    if (cur.length) runs.push(cur);
    return runs.map((pts, j) => ({ id: `r${k}-${j}`, points: pts, tone: 'muted' as Tone }));
  });
}
const RINGS_RAW = rings(RAW, [0.12, 0.5, 1.4, 2.8, 5]);
const RINGS_SCL = rings(SCL, [0.12, 0.5, 1.4, 2.8, 4.2]);
const HOPS = Array.from({ length: 17 }, (_, i) => i);

function Bowl({ p, ringsData, path, tone, run, ran, title, dim }: { p: Plot; ringsData: ReturnType<typeof rings>; path: Point[]; tone: Tone; run: boolean; ran: boolean; title: string; dim?: boolean }) {
  const pts = path.map((q) => px(p, q));
  return (
    <Place opacity={dim ? 0.3 : 1}>
      <Label x={p.x + p.w / 2} y={p.y - 62} size="sm" weight={650} tone={tone}>{title}</Label>
      <LineChart series={ringsData} x={p.x} y={p.y} w={p.w} h={p.h} xDomain={p.dx} yDomain={p.dy} xLabel="rooms weight →" yLabel="size weight ↑" draw={false} />
      <Box x={px(p, [0, 0])[0]} y={px(p, [0, 0])[1]} w={14} h={14} radius={7} tone="ink" fill="solid" />
      <Sweep values={run ? HOPS : [ran ? 16 : 0]} duration={5.5} delay={0.6} ease="inOut">
        {(v) => {
          const n = Math.floor(v + 0.001);
          const head = along(pts, v);
          const drawn = [...pts.slice(0, n + 1), head];
          return (
            <>
              {drawn.slice(1).map((q, i) => (
                <Arrow key={i} from={pts[i]!} to={q} tone={tone} head="none" width="bold" draw={false} />
              ))}
              <Box x={head[0]} y={head[1]} w={20} h={20} radius={10} tone={tone} fill="solid" />
            </>
          );
        }}
      </Sweep>
    </Place>
  );
}

// range bars on a shared 0..250 axis
const AX = { x0: 150, x1: 870 };
const ax = (v: number) => AX.x0 + (v / 250) * (AX.x1 - AX.x0);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const plots = (s >= 1 && s <= 3) || s === 6;

  return (
    <>
      <SceneTitle sub="put features on similar ranges">Feature scaling</SceneTitle>

      {/* step 0: raw ranges */}
      <Place show={s === 0}>
        <Arrow from={[AX.x0, 470]} to={[AX.x1 + 30, 470]} tone="faint" />
        {[0, 50, 100, 150, 200, 250].map((t) => (
          <Label key={t} x={ax(t)} y={500} size="xs" mono tone="faint">{String(t)}</Label>
        ))}
        <Label x={AX.x0 - 20} y={300} anchor="end" size="sm" tone="warning">size m²</Label>
        <Box x={(ax(50) + ax(250)) / 2} y={300} w={ax(250) - ax(50)} h={44} tone="warning" fill="soft" delay={0.3} />
        <Label x={AX.x0 - 20} y={390} anchor="end" size="sm" tone="info">rooms</Label>
        <Box x={(ax(1) + ax(5)) / 2} y={390} w={Math.max(8, ax(5) - ax(1))} h={44} tone="info" fill="solid" delay={0.6} />
        <Label x={ax(5) + 20} y={390} anchor="start" size="sm" tone="info" delay={0.8}>1 to 5: a sliver</Label>
        <Label x={500} y={590} size="sm" tone="muted" wrap={820} delay={1.2}>
          Two houses 100 m² and 3 rooms apart are about 100 apart: the rooms barely count.
        </Label>
      </Place>

      {/* the loss maps */}
      <Place show={plots}>
        <Bowl p={RAW} ringsData={RINGS_RAW} path={PATH_RAW} tone="danger" run={s === 1} ran={s >= 1} title="unscaled: a narrow valley" dim={s === 2} />
      </Place>
      <Place show={s === 2}>
        <Box x={745} y={330} w={400} h={110} label="z = (x − mean) / std" sub="standardization" labelSize="md" mono tone="accent" fill="soft" glow />
        <Label x={745} y={450} size="sm" tone="warning">size 200 → (200 − 150) / 50 = 1.0</Label>
        <Label x={745} y={500} size="sm" tone="info">rooms 4 → (4 − 3) / 1 = 1.0</Label>
        <Label x={745} y={580} size="sm" tone="muted" wrap={400} delay={0.6}>
          Both now count in standard deviations from their mean.
        </Label>
      </Place>
      <Place show={s === 3 || s === 6}>
        <Bowl p={SCL} ringsData={RINGS_SCL} path={PATH_SCALED} tone="success" run={s === 3} ran={s >= 3} title="scaled: a round bowl" />
      </Place>
      <Label x={270} y={680} size="sm" tone="danger" show={s === 1} delay={6.2}>16 steps: still far from the bottom</Label>
      <Label x={745} y={690} size="sm" tone="success" show={s === 3} delay={3}>straight to the bottom</Label>

      {/* step 4: the two scalers */}
      <Place show={s === 4}>
        <Box x={265} y={330} w={410} h={150} label="standardization" sub="(x − mean) / std → mean 0, spread 1" labelSize="md" tone="accent" fill="soft" />
        <Box x={735} y={330} w={410} h={150} label="min-max" sub="(x − min) / (max − min) → 0 to 1" labelSize="md" tone="accent" fill="surface" delay={0.3} />
        <Label x={265} y={460} size="sm" tone="muted" wrap={400} delay={0.6}>the usual default</Label>
        <Label x={735} y={460} size="sm" tone="danger" wrap={400} delay={0.9}>one huge value squashes all the others</Label>
        <Box x={500} y={590} w={820} h={90} label="long tail of huge values (income)? take the log first" labelSize="sm" tone="ink" fill="surface" delay={1.3} />
      </Place>

      {/* step 5: who needs it */}
      <Place show={s === 5}>
        <Label x={90} y={220} anchor="start" size="md" weight={650} tone="success">needs scaling</Label>
        <Label x={90} y={280} anchor="start" size="sm">distance-based: kNN, k-means</Label>
        <Label x={90} y={330} anchor="start" size="sm">gradient descent: linear, logistic, neural nets</Label>
        <Label x={90} y={380} anchor="start" size="sm">any penalty on weight size</Label>
        <Label x={90} y={470} anchor="start" size="md" weight={650} tone="muted" delay={0.6}>does not: tree models</Label>
        <Label x={90} y={530} anchor="start" size="sm" tone="muted" wrap={820} delay={0.6}>
          &quot;size below 120?&quot; just becomes &quot;z below −0.6?&quot;: the same split
        </Label>
        <Box x={500} y={640} w={820} h={70} label="fit mean, std, min, max on training data only" labelSize="sm" tone="accent" fill="soft" delay={1.1} />
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Round the bowl',
  steps: [
    { caption: 'Two features of a house: **size**, 50 to 250 square metres, and **rooms**, 1 to 5. On the same axis, rooms is a sliver. Any model that adds up differences will hear only the size.', duration: 10000 },
    { caption: 'Now train with **gradient descent**. The size weight multiplies big numbers, so the loss is steep in that direction: a long, narrow valley. One step size is too big across it and too small along it, so descent **zigzags and crawls**.', duration: 12500 },
    { caption: '**Standardization** fixes the units: subtract the mean, divide by the standard deviation. Size 200 and 4 rooms both become 1.0, "one standard deviation above average".', duration: 10000 },
    {
      caption: 'With both features scaled, the valley becomes a **round bowl**. Every direction is equally steep, so descent heads almost straight to the bottom in a few steps.',
      checkpoint: {
        prompt: 'After standardizing both features, what happens to the gradient-descent path?',
        options: ['It zigzags even more', 'It heads almost straight to the bottom', 'Nothing changes'],
        answer: 1,
        explanation: 'Scaling makes the loss about equally steep in every direction, so the downhill direction points at the minimum.',
      },
      duration: 10000,
    },
    { caption: 'Two common scalers. **Standardization** gives mean 0 and spread 1. **Min-max** maps into 0 to 1, but one extreme value becomes the max and squashes the rest. For long-tailed features, a **log transform** comes first.', duration: 12000 },
    { caption: 'Distance-based models and gradient-trained models need scaling. **Trees do not**: a split threshold just gets relabelled. And always fit the scaler\'s numbers on the training data only.', duration: 10500 },
    { caption: 'Interview answer: standardization gives mean 0 and spread 1; min-max maps to 0 to 1 and is outlier-sensitive. Scale for distance-based and gradient-trained models so no feature dominates and descent converges; trees don\'t need it.', duration: 11500 },
  ],
  Scene,
});
