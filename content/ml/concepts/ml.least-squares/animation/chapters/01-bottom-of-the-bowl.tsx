'use client';
import { Arrow, Box, Label, LineChart, Meter, Place, SceneTitle, Sweep, Swimlane, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   students (data dots) ink · the candidate line accent · squared errors (squares, total) warning
 *   the slope (knob, bowl marker) info · the least-squares answer success · outlier danger
 * Colour says WHO; brightness (active / dim / glow) says WHERE TO LOOK.
 */

const XS = [1, 2, 3, 4, 5];
const YS = [2, 4, 5, 4, 6];
const XM = 3;
const YM = 4.2;
const total = (w: number) => XS.reduce((a, x, i) => a + (YS[i]! - (YM + w * (x - XM))) ** 2, 0);

// left lane: the data plot (hours 0..6, score 0..7)
const LX = 40;
const LW = 460;
const LANE_Y = 130;
const LANE_H = 570;
const px = (h: number) => LX + 40 + h * 66;
const py = (v: number) => 600 - v * 52;
const P = (h: number, v: number): Point => [px(h), py(v)];
const U = 52; // px per score point (square sides)

// right lane: total squared error against the slope (slope 0..1.6, total 0..10)
const RX = 520;
const RW = 440;
const BX = RX + 50;
const BW = 340;
const BY = 240;
const BH = 300;
const bx = (w: number) => BX + (w / 1.6) * BW;
const by = (t: number) => BY + BH - (t / 10) * BH;
const BOWL = Array.from({ length: 33 }, (_, i) => {
  const w = i * 0.05;
  return [w, total(w)] as const;
});

const SLOPE: Record<number, number[]> = { 0: [0], 1: [0, 1.6], 2: [1.6, 0.8], 3: [0.8] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dimRight = s === 0 || s === 5;
  return (
    <>
      <SceneTitle sub="turn the line until the squares have the smallest total area">Least squares</SceneTitle>

      <Swimlane x={LX} y={LANE_Y} w={LW} h={LANE_H} title="the line" sub="turns around the centre (3, 4.2)" tone="accent" active={s <= 2} />
      <Swimlane x={RX} y={LANE_Y} w={RW} h={LANE_H} title="total squared area" sub="for every slope" tone="info" active={s >= 1 && s <= 3} dim={dimRight} />
      <LineChart series={[{ id: 'bowl', points: BOWL, tone: 'muted' }]} x={BX} y={BY} w={BW} h={BH} xDomain={[0, 1.6]} yDomain={[0, 10]} draw={false} show={s >= 1} />
      {[0, 0.4, 0.8, 1.2, 1.6].map((w) => (
        <Label key={w} x={bx(w)} y={BY + BH + 24} size="xs" tone="faint" show={s >= 1}>
          {String(w)}
        </Label>
      ))}
      <Label x={BX + BW} y={BY + BH + 54} anchor="end" size="xs" tone="faint" show={s >= 1}>
        slope →
      </Label>

      <Sweep values={c.pick(SLOPE)} duration={s === 1 ? 4.5 : 3} delay={0.5} ease={s === 2 ? 'inOut' : 'linear'}>
        {(w) => {
          const t = total(w);
          const atBest = Math.abs(w - 0.8) < 0.01 && s >= 2;
          // keep the line inside the plot (score 0.3..7) however steep it gets
          const xa = w > 0.01 ? Math.max(0.2, XM + (0.3 - YM) / w) : 0.2;
          const xb = w > 0.01 ? Math.min(5.8, XM + (7 - YM) / w) : 5.8;
          return (
            <>
              {XS.map((x, i) => {
                const fit = YM + w * (x - XM);
                const r = YS[i]! - fit;
                const side = Math.abs(r) * U;
                const [dx, dy] = P(x, YS[i]!);
                const dir = x <= 3 ? 1 : -1;
                return <Box key={`sq${x}`} x={dx + (dir * side) / 2} y={dy + (r > 0 ? side / 2 : -side / 2)} w={Math.max(side, 0.01)} h={Math.max(side, 0.01)} radius={2} tone="warning" fill="soft" strokeWidth="hair" opacity={side < 0.5 || s === 4 ? 0 : 1} />;
              })}
              <Arrow from={P(xa, YM + w * (xa - XM))} to={P(xb, YM + w * (xb - XM))} tone={atBest ? 'success' : 'accent'} head="none" width="bold" draw={false} />
              <Meter x={LX + 24} y={660} w={LW - 48} value={t / 10} tone="warning" label="total squared area" valueLabel={t.toFixed(1)} />
              {/* the bowl marker follows the same slope */}
              <Box x={bx(w)} y={by(t)} w={22} h={22} radius={11} tone={atBest ? 'success' : 'info'} fill="solid" show={s >= 1} opacity={dimRight ? 0.3 : 1} glow={atBest && s === 2} glowTone="success" />
              <Label x={RX + 24} y={225} anchor="start" size="sm" mono tone="info" show={s >= 1} opacity={dimRight ? 0.3 : 1}>
                {`slope ${w.toFixed(2)} → total ${t.toFixed(1)}`}
              </Label>
            </>
          );
        }}
      </Sweep>

      {XS.map((x, i) => (
        <Box key={x} x={px(x)} y={py(YS[i]!)} w={18} h={18} radius={9} tone="ink" fill="solid" />
      ))}
      <Box x={px(XM)} y={py(YM)} w={14} h={14} radius={7} tone="accent" fill="surface" strokeWidth="bold" show={s <= 1 || s === 4} />

      {/* step 3: the bottom found by a formula */}
      <Place show={s === 3} delay={0.4}>
        <Box x={RX + RW / 2} y={650} w={RW - 40} h={78} tone="success" fill="soft" />
        <Label x={RX + 36} y={632} anchor="start" size="sm" mono tone="success">
          slope = 8 ÷ 10 = 0.8
        </Label>
        <Label x={RX + 36} y={668} anchor="start" size="sm" mono tone="success">
          b = 4.2 − 0.8 × 3 = 1.8
        </Label>
      </Place>

      {/* step 4: at the fit, errors above and below balance */}
      {XS.map((x, i) => {
        const r = YS[i]! - (YM + 0.8 * (x - XM));
        return (
          <Label key={`r${x}`} x={px(x)} y={py(YS[i]!) + (r > 0 ? -30 : 32)} size="sm" mono tone={r > 0 ? 'success' : 'danger'} show={s === 4} delay={0.3 + i * 0.25}>
            {`${r > 0 ? '+' : '−'}${Math.abs(r).toFixed(1)}`}
          </Label>
        );
      })}
      <Place show={s === 4} delay={1.8}>
        <Box x={RX + RW / 2} y={650} w={RW - 40} h={78} tone="success" fill="soft" />
        <Label x={RX + 36} y={632} anchor="start" size="sm" tone="success">
          errors sum to 0
        </Label>
        <Label x={RX + 36} y={668} anchor="start" size="sm" tone="success">
          the line passes through (3, 4.2)
        </Label>
      </Place>

      {/* step 5: the price of squaring */}
      <Place show={s === 5} delay={0.3}>
        <Box x={RX + RW / 2} y={420} w={RW - 40} h={250} tone="danger" fill="surface" />
        <Label x={RX + 36} y={330} anchor="start" size="sm" tone="danger" weight={650}>
          the price: outliers
        </Label>
        <Label x={RX + 36} y={402} anchor="start" size="sm" tone="ink" wrap={RW - 80}>
          one far-off point has a huge square, so it pulls the whole line toward it
        </Label>
        <Label x={RX + 36} y={492} anchor="start" size="sm" tone="muted" wrap={RW - 80}>
          more robust: minimize absolute errors
        </Label>
      </Place>

      <Label x={500} y={728} size="sm" tone="muted" wrap={940} show={s === 0}>
        a flat line through the centre: total area 8.8
      </Label>
      <Label x={500} y={728} size="sm" tone="info" wrap={940} show={s === 1}>
        the total falls, then rises again: a bowl
      </Label>
      <Label x={500} y={728} size="sm" tone="success" wrap={940} show={s === 2} delay={3.5}>
        the bottom: slope 0.8, total 2.4, the least-squares line
      </Label>
      <Label x={500} y={728} size="sm" tone="ink" wrap={940} show={s >= 6}>
        minimize the sum of squared errors: a smooth bowl, solved exactly
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The bottom of the bowl',
  steps: [
    { caption: 'Same five students. For any slope, the best line passes through the centre point (3, 4.2): the mean of the hours and the mean of the scores. Start flat. Each **error** is drawn as a square; together they cover **8.8**.', duration: 10000 },
    { caption: 'Turn the line steeper. The total area falls, reaches a low point, then grows again. On the right, every slope is plotted against its total: the points trace a **bowl**.', duration: 10000 },
    {
      caption: 'Turn back to the bottom of the bowl: slope **0.8**, total **2.4**. No other straight line has a smaller total. That is the **least-squares** line.',
      checkpoint: {
        prompt: 'Slopes 0.4 and 1.2 both give a total of 4.0. Where is the total smallest?',
        options: ['0.4', '0.8', '1.2', '1.6'],
        answer: 1,
        explanation: 'The bowl is symmetric here: 0.4 and 1.2 sit at the same height, so the bottom is halfway, at 0.8, where the total is 2.4.',
      },
      duration: 9500,
    },
    { caption: 'Because the total is a smooth bowl with **one** lowest point, a formula finds it exactly, no searching: slope = Σ(x − x̄)(y − ȳ) ÷ Σ(x − x̄)² = 8 ÷ 10 = 0.8, and the intercept b = 4.2 − 0.8 × 3 = 1.8.', duration: 11000 },
    { caption: 'Why squares and not plain errors? Plain errors cancel: at the fit the errors above (+) and below (−) sum to **zero**. Squares are always positive, and they make big misses count most.', duration: 10000 },
    { caption: 'That is also the price. One far-off point, an **outlier**, has a huge square, so least squares bends the whole line toward it. Minimizing absolute errors, or handling the outlier first, is more robust.', duration: 10000 },
    { caption: 'Interview answer: least squares picks the line that minimizes the sum of squared errors. Squaring stops errors cancelling and punishes big misses, and the total is a smooth bowl with one minimum that a formula solves exactly.', duration: 10000 },
  ],
  Scene,
});
