'use client';
import { Box, Label, Place, SceneTitle, Sweep, Swimlane, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stride 1 lane info · stride 2 lane warning · padding lane success
 *   the sliding 3 × 3 window accent · padded zero border faint, dashed
 * All three lanes: 5 × 5 input, 3 × 3 filter. Output size = floor((n + 2p − k) / s) + 1.
 */

type Cfg = { id: string; title: string; s: number; p: number; tone: Tone; step: number };
const N = 5;
const K = 3;
const LANES: Cfg[] = [
  { id: 'a', title: 'stride 1, no padding', s: 1, p: 0, tone: 'info', step: 1 },
  { id: 'b', title: 'stride 2, no padding', s: 2, p: 0, tone: 'warning', step: 2 },
  { id: 'c', title: 'stride 1, padding 1', s: 1, p: 1, tone: 'success', step: 3 },
];
const outSize = (c: Cfg) => Math.floor((N + 2 * c.p - K) / c.s) + 1;
const LW = 300;
const lx = (i: number) => 30 + i * 320;
const CELL = 34;
const TOP = 215;
const OTOP = 485;
const OC = 28;

function Lane({ cfg, i, active, dim, v, filled, formula }: { cfg: Cfg; i: number; active: boolean; dim: boolean; v: number; filled: boolean; formula: boolean }) {
  const W = N + 2 * cfg.p;
  const o = outSize(cfg);
  const cx = lx(i) + LW / 2;
  const gx = cx - (W * CELL) / 2;
  const ox = cx - (o * OC) / 2;
  const total = o * o;
  // window position for fractional position index v (row-major over output cells)
  const k = Math.min(total - 1, Math.floor(v));
  const f = v - k;
  const a = [Math.floor(k / o), k % o];
  const b = k < total - 1 ? [Math.floor((k + 1) / o), (k + 1) % o] : a;
  const wr = (a[0]! + (b[0]! - a[0]!) * f) * cfg.s;
  const wc = (a[1]! + (b[1]! - a[1]!) * f) * cfg.s;
  const visited = filled ? total : Math.floor(v + 0.001) + 1;
  return (
    <Place opacity={dim ? 0.3 : 1}>
      {Array.from({ length: W * W }, (_, idx) => {
        const r = Math.floor(idx / W);
        const col = idx % W;
        const pad = r < cfg.p || col < cfg.p || r >= W - cfg.p || col >= W - cfg.p;
        return <Box key={idx} x={gx + col * CELL + CELL / 2} y={TOP + r * CELL + CELL / 2} w={CELL - 4} h={CELL - 4} radius={4} tone={pad ? 'faint' : 'ink'} fill={pad ? 'none' : 'soft'} dashed={pad} strokeWidth="hair" label={pad ? '0' : ''} mono labelSize="xs" />;
      })}
      {(active || filled) && v >= 0 && (
        <Box x={gx + (wc + K / 2) * CELL} y={TOP + (wr + K / 2) * CELL} w={K * CELL + 4} h={K * CELL + 4} radius={8} tone="accent" fill="none" strokeWidth="bold" glow={active} show={active} />
      )}
      <Label x={cx} y={OTOP - 30} size="xs" tone="muted">
        output
      </Label>
      {Array.from({ length: total }, (_, idx) => {
        const on = v >= 0 && idx < visited;
        return <Box key={`o${idx}`} x={ox + (idx % o) * OC + OC / 2} y={OTOP + Math.floor(idx / o) * OC + OC / 2} w={OC - 4} h={OC - 4} radius={4} tone={on ? cfg.tone : 'faint'} fill={on ? 'soft' : 'none'} dashed={!on} strokeWidth="hair" opacity={on ? 1 : 0} />;
      })}
      <Label x={cx} y={OTOP + o * OC + 30} size={formula ? 'xs' : 'md'} mono tone={cfg.tone} show={filled || (active && v >= total - 1)} weight={650}>
        {formula ? `(5${cfg.p ? ' + 2' : ''} − 3)/${cfg.s} + 1 = ${o}` : `${o} × ${o}`}
      </Label>
    </Place>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 5;
  return (
    <>
      <SceneTitle sub="5 × 5 input, 3 × 3 filter: what comes out?">Stride and padding</SceneTitle>
      {LANES.map((cfg, i) => {
        const active = s === cfg.step;
        const done = s > cfg.step;
        const total = outSize(cfg) ** 2;
        const values = active ? [0, total - 1] : done ? [total - 1] : [-1];
        return (
          <g key={cfg.id}>
            <Swimlane x={lx(i)} y={135} w={LW} h={545} title={cfg.title} tone={cfg.tone} active={active} dim={card || (s >= 1 && s <= 3 && !active)} show={!card} />
            <Sweep values={values} duration={active ? (total - 1) * 0.45 : 0} delay={0.6} ease="inOut">
              {(v) => (
                <Place show={!card}>
                  <Lane cfg={cfg} i={i} active={active} dim={s >= 1 && s <= 3 && !active} v={v} filled={done} formula={s === 4} />
                </Place>
              )}
            </Sweep>
          </g>
        );
      })}

      <Label x={500} y={722} size="md" mono tone="ink" show={s === 4}>
        output = ⌊(n + 2p − k) / s⌋ + 1
      </Label>

      <Place show={card} delay={0.2}>
        <Box x={500} y={410} w={840} h={380} tone="ink" fill="surface" />
        <Label x={500} y={270} size="md" mono tone="ink">
          output = ⌊(n + 2p − k) / s⌋ + 1
        </Label>
        <Label x={130} y={350} anchor="start" size="sm" tone="muted">
          n = 224, filter k = 7, stride s = 2, padding p = 3
        </Label>
        <Label x={130} y={405} anchor="start" size="sm" mono tone="ink">
          (224 + 6 − 7) / 2 = 111.5 → round down 111
        </Label>
        <Label x={130} y={460} anchor="start" size="md" mono tone="warning" weight={650}>
          111 + 1 = 112: stride 2 halves the size
        </Label>
        <Label x={130} y={540} anchor="start" size="sm" tone="success" show={s >= 6}>
          same size: stride 1 and p = (k − 1) / 2
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'How big is the output?',
  steps: [
    { caption: 'Three copies of the same setup: a 5 × 5 input and a 3 × 3 filter. Two settings decide how big the output is: the **stride** and the **padding**.', duration: 8500 },
    { caption: '**Stride 1**: the filter moves one pixel at a time. It must fit inside the image, so it fits at only 3 places per row: the output is **3 × 3**. It shrinks.', duration: 10000 },
    {
      caption: '**Stride 2**: the filter jumps two pixels each time. It fits at positions 1 and 3 only, so the output is **2 × 2**.',
      checkpoint: {
        prompt: 'Same 5 × 5 input and 3 × 3 filter, but the filter now jumps 2 pixels at a time. How big is the output?',
        options: ['3 × 3', '2 × 2', '1 × 1'],
        answer: 1,
        explanation: 'The filter fits starting at column 1 and column 3; another jump would stick out of the image. 2 positions per row, 2 per column.',
      },
      duration: 9000,
    },
    { caption: '**Padding 1** adds a border of zeros, so the input becomes 7 × 7. Now the filter fits at 5 places per row: the output stays **5 × 5**, and the edge pixels get visited as often as the middle ones.', duration: 13000 },
    { caption: 'One formula covers all three: output = ⌊(n + 2p − k) / s⌋ + 1, where n is the input size, k the filter size, s the stride, p the padding, and ⌊ ⌋ means round down.', duration: 11000 },
    { caption: 'A real first layer: a 224-pixel image, 7 × 7 filter, stride 2, padding 3. (224 + 6 − 7) / 2 = 111.5, round down to 111, plus 1: **112**. Stride 2 roughly halves the size.', duration: 11500 },
    { caption: 'Interview answer: output = ⌊(n + 2p − k) / s⌋ + 1. Stride is the step size and shrinks the output; padding adds a zero border. With stride 1 and p = (k − 1) / 2 the size stays the same, called same padding.', duration: 11000 },
  ],
  Scene,
});
