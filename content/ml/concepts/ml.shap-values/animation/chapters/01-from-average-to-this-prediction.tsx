'use client';
import { Arrow, Box, Label, Place, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   base value (average prediction) muted · pushes up success · pushes down danger
 *   the final prediction accent · the feature being explained (size) info
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

// Illustrative house-price model (thousands) with a size × central interaction,
// explained against a four-house background dataset. Shapley values computed exactly below.
type House = readonly [number, number, number]; // size m², central 0/1, age years
const model = (h: readonly number[]) => 50 + 1.5 * h[0]! + 40 * h[1]! + 0.3 * h[0]! * h[1]! - 1.0 * h[2]!;
const BG: House[] = [
  [80, 0, 30],
  [120, 1, 10],
  [100, 0, 40],
  [140, 1, 20],
];
const X: House = [150, 1, 45];
// value of a coalition: average prediction with the features in S taken from X, the rest from the background
const value = (S: number[]) => BG.reduce((acc, b) => acc + model(b.map((v, i) => (S.includes(i) ? X[i]! : v))), 0) / BG.length;
const ORDERS = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];
const marginal = (f: number, order: number[]) => {
  const before = order.slice(0, order.indexOf(f));
  return value([...before, f]) - value(before);
};
const shap = (f: number) => ORDERS.reduce((acc, o) => acc + marginal(f, o), 0) / ORDERS.length;
const BASE = value([]); // 229.5
const PRED = model(X); // 315
const PHI = [0, 1, 2].map(shap); // [67.5, 38, −20]
const SIZE_FIRST = marginal(0, [0, 1, 2]); // 63
const SIZE_AFTER_CENTRAL = marginal(0, [1, 0, 2]); // 72

const sgn = (v: number) => (v >= 0 ? `+${v}` : `−${Math.abs(v)}`);
const NAMES = ['size = 150 m²', 'central location', 'age = 45 years'];

// waterfall geometry: price axis 200 → 340 (thousands)
const AX = 330;
const AW = 600;
const px = (v: number) => AX + ((v - 200) / 140) * AW;
const ROW = (i: number) => 210 + i * 92; // 0 base, 1..3 features, 4 prediction

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 6;
  const fall = s <= 2 || s === 4 || s === 5;
  let run = BASE;
  const bars = PHI.map((d, i) => {
    const from = run;
    run += d;
    return { i, from, to: run, d };
  });
  return (
    <>
      <SceneTitle sub="from the average prediction to this one, feature by feature">SHAP values</SceneTitle>

      <Place show={fall && !final}>
        {/* base value */}
        <Label x={AX - 24} y={ROW(0)} anchor="end" size="sm" tone="muted">
          average prediction
        </Label>
        <Box x={px(BASE)} y={ROW(0)} w={8} h={60} radius={3} fill="solid" tone="muted" show={s >= 1} />
        <Label x={px(BASE) + 18} y={ROW(0)} anchor="start" size="sm" mono tone="muted" show={s >= 1}>
          {String(BASE)}
        </Label>
        {/* features */}
        {bars.map((b) => {
          const tone: Tone = b.d >= 0 ? 'success' : 'danger';
          const x0 = px(Math.min(b.from, b.to));
          const w = Math.abs(px(b.to) - px(b.from));
          return (
            <Place key={b.i}>
              <Label x={AX - 24} y={ROW(b.i + 1)} anchor="end" size="sm" tone={s === 4 && b.i === 0 ? 'info' : 'ink'}>
                {NAMES[b.i]!}
              </Label>
              <Arrow from={[px(b.from), ROW(b.i) + 32]} to={[px(b.from), ROW(b.i + 1) - 32]} head="none" dashed tone="faint" width="hair" show={s >= 2} delay={0.4 + b.i * 0.9} />
              <Box x={x0 + w / 2} y={ROW(b.i + 1)} w={w} h={56} radius={6} fill="soft" tone={tone} glow={s === 4 && b.i === 0} glowTone="info" show={s >= 2} delay={0.6 + b.i * 0.9} />
              <Label x={(b.d >= 0 ? px(b.to) + 16 : px(b.to) - 16)} y={ROW(b.i + 1)} anchor={b.d >= 0 ? 'start' : 'end'} size="sm" mono weight={650} tone={tone} show={s >= 2} delay={0.9 + b.i * 0.9}>
                {sgn(b.d)}
              </Label>
            </Place>
          );
        })}
        {/* prediction */}
        <Label x={AX - 24} y={ROW(4)} anchor="end" size="sm" weight={650} tone="accent">
          this house
        </Label>
        <Arrow from={[px(PRED), ROW(3) + 32]} to={[px(PRED), ROW(4) - 32]} head="none" dashed tone="faint" width="hair" show={s >= 2} delay={3.2} />
        <Box x={px(PRED)} y={ROW(4)} w={8} h={60} radius={3} fill="solid" tone="accent" glow={s === 2} />
        <Label x={px(PRED) + 18} y={ROW(4)} anchor="start" size="sm" mono weight={650} tone="accent">
          {String(PRED)}
        </Label>
        <Label x={500} y={700} size="sm" tone="muted" wrap={900} show={s === 0}>
          the model predicts 315 (thousand) for this house; why?
        </Label>
        <Label x={500} y={700} size="sm" mono tone="accent" wrap={900} show={s === 2} delay={3.4}>
          {`${BASE} ${PHI.map(sgn).join(' ')} = ${PRED}`}
        </Label>
        <Label x={500} y={700} size="sm" tone="info" wrap={900} show={s === 4}>
          {`size: ${sgn(SIZE_FIRST)} first, ${sgn(SIZE_AFTER_CENTRAL)} after location → average ${sgn(PHI[0]!)}`}
        </Label>
        <Label x={500} y={700} size="sm" tone="muted" wrap={900} show={s === 5}>
          it explains the model, not causes in the world
        </Label>
      </Place>

      {/* step 3: where size's number comes from: every order of adding features */}
      <Place show={s === 3}>
        <Table
          x={110}
          y={190}
          label="size’s effect, depending on what is already known"
          columns={['order features are added', 'size adds']}
          colW={[520, 260]}
          rowH={56}
          rows={ORDERS.map((o) => [o.map((f) => ['size', 'location', 'age'][f]).join(' → '), sgn(marginal(0, o))])}
          highlightRows={{ 0: 'info', 2: 'info' }}
          stagger={0.15}
        />
        <Box x={500} y={640} w={640} h={70} tone="info" fill="soft" show delay={1.4} />
        <Label x={500} y={640} size="sm" mono weight={650} tone="info" delay={1.4}>
          {`average of the six = ${sgn(PHI[0]!)}`}
        </Label>
      </Place>

      <Place show={final} delay={0.2}>
        <Box x={500} y={410} w={860} h={320} tone="ink" fill="surface" />
        <Label x={110} y={300} anchor="start" size="sm" weight={650}>
          SHAP, in one picture
        </Label>
        <Label x={110} y={360} anchor="start" size="sm" tone="muted" wrap={780}>
          start at the average prediction (base value)
        </Label>
        <Label x={110} y={415} anchor="start" size="sm" tone="success" wrap={780}>
          each feature adds or subtracts its Shapley value
        </Label>
        <Label x={110} y={470} anchor="start" size="sm" tone="info" wrap={780}>
          Shapley value: its effect averaged over all orders
        </Label>
        <Label x={110} y={525} anchor="start" size="sm" tone="accent" wrap={780}>
          the pieces add up exactly to this prediction
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'From the average to this prediction',
  steps: [
    { caption: 'A house-price model predicts **315** (thousand) for one house. Global feature importance tells you what the model relies on overall, but not why it said 315 for **this** house. SHAP answers that.', duration: 9500 },
    { caption: 'Start from the **base value**: the model’s average prediction over a background dataset, here 229.5. Before we look at this house’s features, that is the best guess.', duration: 8500 },
    {
      caption: 'Now each feature pushes. A size of 150 m² adds **+67.5**, the central location **+38**, and an age of 45 years subtracts **20**. The pushes land exactly on the prediction: 229.5 + 67.5 + 38 − 20 = 315.',
      checkpoint: {
        prompt: 'The base value is 229.5 and the prediction is 315. What must the SHAP values of all features add up to?',
        options: ['315', '85.5', 'It depends on the features'],
        answer: 1,
        explanation: 'SHAP values are additive: base value + sum of contributions = prediction, so they sum to 315 − 229.5 = 85.5.',
      },
      duration: 13000,
    },
    { caption: 'Where does +67.5 come from? Size’s effect depends on what is already known, because size is worth more in a central location. Added first it adds +63; added after location it adds +72. Each order gives an answer.', duration: 12000 },
    { caption: 'The **Shapley value**, an idea from game theory for sharing a prize fairly, refuses to pick one order: it **averages** the feature’s contribution over every order. For size that is +67.5. Features not yet added are filled in from the background data.', duration: 12500 },
    { caption: 'Useful properties: contributions always sum to prediction minus average, and a feature the model never uses gets 0. Averaging their sizes over many rows gives global importance. But SHAP explains the **model**, not causes in the world.', duration: 11500 },
    { caption: 'Interview answer: SHAP explains one prediction as the average prediction plus a signed contribution per feature, adding up exactly. Each is a Shapley value: the feature’s effect averaged over all orders of adding features, which splits interactions fairly.', duration: 11000 },
  ],
  Scene,
});
