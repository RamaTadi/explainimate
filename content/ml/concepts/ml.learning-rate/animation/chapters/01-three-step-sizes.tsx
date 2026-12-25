'use client';
import { Box, Label, LineChart, Meter, Place, SceneTitle, Sweep, Swimlane, along, alongValue, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   too-small rate info · about-right rate success · too-big rate danger · the loss curve muted
 *   schedule part: constant rate accent · decaying rate success (the good choice again)
 * Colour says WHO; brightness (active / dim / glow) says WHERE TO LOOK.
 */

const loss = (w: number) => 0.48 + 11 * (w - 0.8) ** 2;
const run = (lr: number, n: number) => {
  const ws = [0];
  for (let i = 0; i < n; i++) ws.push(ws[i]! - lr * 22 * (ws[i]! - 0.8));
  return ws;
};

// schedule part: illustrative runs with noisy slopes (same noise for both; seed fixed when generated)
const CONST_WS = [0, 0.563, 0.892, 0.937, 1.515, 0.461, 0.402, 0.799, 0.583, 0.671, 0.925, 0.555, 0.831, 0.899, 1.045];
const DECAY_WS = [0, 0.563, 0.833, 0.894, 1.231, 0.853, 0.719, 0.766, 0.718, 0.715, 0.752, 0.719, 0.736, 0.749, 0.769];
const DECAY_LR = CONST_WS.map((_, t) => 0.035 * 0.82 ** t);

type Geo = { x: number; w: number; top: number; h: number };
const W_LO = -0.6;
const W_HI = 2.2;
const L_HI = 12;
const mapper = (g: Geo) => {
  // weights that fly off the plot are pinned to its edge (the readout still shows the true loss)
  const sx = (w: number) => g.x + 22 + ((Math.max(W_LO, Math.min(W_HI, w)) - W_LO) / (W_HI - W_LO)) * (g.w - 44);
  const sy = (l: number) => g.top + g.h - (Math.min(l, L_HI) / L_HI) * g.h;
  return { sx, sy, pt: (w: number): Point => [sx(w), sy(loss(w))] };
};
// only the part of the bowl below the top of the plot
const curve = Array.from({ length: 41 }, (_, i) => {
  const w = -0.22 + i * 0.051;
  return [w, loss(w)] as const;
});

function Bowl({ g, dim }: { g: Geo; dim?: boolean }) {
  return (
    <Place opacity={dim ? 0.3 : 1}>
      <LineChart series={[{ id: 'bowl', points: curve, tone: 'muted' }]} x={g.x + 22} y={g.top} w={g.w - 44} h={g.h} xDomain={[W_LO, W_HI]} yDomain={[0, L_HI]} draw={false} />
    </Place>
  );
}

/** A ball hopping through `ws` on the bowl, leaving a trail, with a loss meter that follows it. */
function Hops({ g, ws, tone, values, duration, dim, meterY, lrs }: { g: Geo; ws: number[]; tone: Tone; values: number[]; duration: number; dim?: boolean; meterY: number; lrs?: number[] }) {
  const m = mapper(g);
  const pts = ws.map(m.pt);
  return (
    <Sweep values={values} duration={duration} delay={0.5} ease="inOut">
      {(v) => {
        const w = alongValue(ws, v);
        const l = loss(w);
        const [bx, by] = along(pts, v);
        const n = Math.floor(v + 0.001);
        const off = l > L_HI;
        return (
          <Place opacity={dim ? 0.3 : 1}>
            {pts.slice(1, n + 1).map((p, i) => (
              <Box key={i} x={p[0]} y={p[1]} w={10} h={10} radius={5} tone={tone} fill="soft" />
            ))}
            <Box x={bx} y={by} w={24} h={24} radius={12} tone={tone} fill="solid" />
            {off && (
              <Label x={g.x + g.w / 2} y={g.top + 40} size="xs" tone="danger" weight={650}>
                ↑ off the chart
              </Label>
            )}
            <Meter x={g.x + 22} y={meterY} w={g.w - 44} value={Math.min(1, l / 8)} tone={tone} label={`${n} step${n === 1 ? '' : 's'}`} valueLabel={`loss ${l >= 100 ? Math.round(l) : l.toFixed(2)}`} />
            {lrs && <Meter x={g.x + 22} y={meterY + 62} w={g.w - 44} value={alongValue(lrs, v) / 0.035} tone={tone} label="learning rate" valueLabel={alongValue(lrs, v).toFixed(3)} />}
          </Place>
        );
      }}
    </Sweep>
  );
}

const LANES = [
  { lr: 0.005, x: 30, tone: 'info' as Tone, title: 'lr 0.005', sub: 'too small', own: 1 },
  { lr: 0.02, x: 353, tone: 'success' as Tone, title: 'lr 0.02', sub: 'about right', own: 2 },
  { lr: 0.1, x: 676, tone: 'danger' as Tone, title: 'lr 0.1', sub: 'too big', own: 3 },
];
const LANE_W = 294;
const HOP8 = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const HOP14 = Array.from({ length: 15 }, (_, i) => i);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const three = s <= 4 || s >= 6;
  const card = s === 6;
  return (
    <>
      <SceneTitle sub="same loss, same start, same 8 steps: only the step size differs">The learning rate</SceneTitle>

      {/* steps 0–4 (and after): three runs side by side */}
      {LANES.map((l) => {
        const g: Geo = { x: l.x, w: LANE_W, top: 240, h: 290 };
        const mine = s === l.own || s === 4;
        const ran = s >= l.own;
        const values = s === l.own || s === 4 ? HOP8 : ran ? [8] : [0];
        const dim = card || (s >= 1 && s <= 3 && s !== l.own);
        return (
          <g key={l.lr}>
            <Swimlane x={l.x} y={130} w={LANE_W} h={570} title={l.title} sub={l.sub} tone={l.tone} active={mine} dim={dim} show={three} />
            {three && <Bowl g={g} dim={dim} />}
            {three && <Hops g={g} ws={run(l.lr, 8)} tone={l.tone} values={values} duration={l.lr === 0.1 ? 5 : 5.5} dim={dim} meterY={600} />}
          </g>
        );
      })}

      {/* step 5: schedules, two runs with noisy slopes */}
      {s === 5 &&
        [
          { x: 30, ws: CONST_WS, tone: 'accent' as Tone, title: 'constant rate 0.035', sub: 'keeps jittering', lrs: CONST_WS.map(() => 0.035) },
          { x: 510, ws: DECAY_WS, tone: 'success' as Tone, title: 'decaying rate', sub: 'big steps first, then small', lrs: DECAY_LR },
        ].map((r) => {
          const g: Geo = { x: r.x, w: 460, top: 240, h: 260 };
          return (
            <g key={r.title}>
              <Swimlane x={r.x} y={130} w={460} h={570} title={r.title} sub={r.sub} tone={r.tone} active />
              <Bowl g={g} />
              <Hops g={g} ws={r.ws} tone={r.tone} values={HOP14} duration={8} meterY={565} lrs={r.lrs} />
            </g>
          );
        })}
      <Label x={500} y={722} size="xs" tone="faint" show={s === 5}>
        noisy slopes, as when each step sees only part of the data (illustrative)
      </Label>

      {/* step 6: how to pick it */}
      <Place show={card} delay={0.3}>
        <Box x={500} y={420} w={680} h={240} tone="ink" fill="surface" />
        <Label x={190} y={340} anchor="start" size="sm" tone="ink" weight={650}>
          Reading the training loss
        </Label>
        <Label x={190} y={390} anchor="start" size="sm" tone="info">
          almost flat, slowly falling → too small
        </Label>
        <Label x={190} y={435} anchor="start" size="sm" tone="danger">
          zig-zag, rising or NaN → too big
        </Label>
        <Label x={190} y={490} anchor="start" size="sm" tone="success">
          try 0.001, 0.01, 0.1; keep the largest that falls smoothly
        </Label>
      </Place>

      <Label x={500} y={722} size="sm" tone="info" wrap={940} show={s === 1} delay={6}>
        tiny steps: after 8 steps the loss is still 1.57
      </Label>
      <Label x={500} y={722} size="sm" tone="success" wrap={940} show={s === 2} delay={6}>
        reaches the bottom, loss 0.48
      </Label>
      <Label x={500} y={722} size="sm" tone="danger" wrap={940} show={s === 3} delay={5.5}>
        overshoots every time: the loss grows past 130
      </Label>
      <Label x={500} y={722} size="sm" tone="ink" wrap={940} show={s === 7}>
        too low crawls, too high explodes; decay it to settle
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Too small, about right, too big',
  steps: [
    { caption: 'Three copies of the same loss curve, all starting at w = 0 with loss 7.52, all using **w ← w − learning rate × slope**. Only the **learning rate** differs.', duration: 8000 },
    { caption: '**Too small**, 0.005: every step is safe but tiny. After 8 steps the loss is still **1.57**. Training crawls, and may run out of time before it gets anywhere.', duration: 9000 },
    { caption: '**About right**, 0.02: big steps where the curve is steep, shrinking near the bottom. After 8 steps the loss is **0.48**, the minimum.', duration: 8500 },
    {
      caption: '**Too big**, 0.1: the first step jumps right past the bottom and lands higher on the other side. Every step overshoots by more, so the loss **grows**: 7.52, 10.6, 15.1, … **over 130**. In a real network it ends as NaN.',
      checkpoint: {
        prompt: 'With a learning rate 5 times the good one, what happens to the loss?',
        options: ['It falls 5 times faster', 'It bounces from side to side and grows', 'It stays exactly the same'],
        answer: 1,
        explanation: 'Each step is so long it jumps past the minimum to a higher point on the other side. Here the overshoot grows every step, so the loss rises: 7.52, 10.6, 15.1 …',
      },
      duration: 10500,
    },
    { caption: 'Side by side: the same rule and the same 8 steps. Too small crawls, about right settles, too big explodes. The learning rate is usually the first setting to check when training misbehaves.', duration: 9500 },
    { caption: 'In real training each step uses only part of the data, so the slope is **noisy** (shown here with illustrative noise). A constant rate keeps jittering around the bottom. A **schedule** shrinks the rate over time: big steps early, small steps late, so the weight settles.', duration: 13000 },
    { caption: 'Picking a value: try rates spaced by factors of 10, such as 0.001, 0.01 and 0.1, and watch the training loss. Nearly flat means too small; zig-zagging, rising or NaN means too big.', duration: 9500 },
    { caption: 'Interview answer: the learning rate scales each gradient step. Too low and training crawls; too high and it overshoots the minimum, so the loss oscillates or explodes. Decaying it gives fast progress early and a stable finish.', duration: 9500 },
  ],
  Scene,
});
