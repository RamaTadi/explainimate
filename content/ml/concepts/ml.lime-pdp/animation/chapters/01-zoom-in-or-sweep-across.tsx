'use client';
import { Arrow, Box, Label, LineChart, Place, SceneTitle, Sweep, Swimlane, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the black-box model muted · the point being explained accent · LIME samples / local line info
 *   PDP (the average) accent · ice-cream rows success · soup rows warning · pitfalls danger
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

/* ── LIME: an illustrative one-feature black box, explained near one point ── */
const f = (x: number) => 0.5 + 0.35 * Math.sin(x);
const OFFS = [-1.1, -0.9, -0.6, -0.35, -0.15, 0.1, 0.3, 0.55, 0.8, 1.0];
const KW = 0.5; // closeness kernel width
function lime(x0: number) {
  const pts = OFFS.map((o) => ({ x: x0 + o, y: f(x0 + o), w: Math.exp(-(o * o) / (2 * KW * KW)) }));
  const W = pts.reduce((a, p) => a + p.w, 0);
  const mx = pts.reduce((a, p) => a + p.w * p.x, 0) / W;
  const my = pts.reduce((a, p) => a + p.w * p.y, 0) / W;
  const slope = pts.reduce((a, p) => a + p.w * (p.x - mx) * (p.y - my), 0) / pts.reduce((a, p) => a + p.w * (p.x - mx) ** 2, 0);
  return { pts, slope, line: (x: number) => my + slope * (x - mx) };
}
const L1 = lime(1.0); // slope ≈ +0.17
const L2 = lime(4.0); // slope ≈ −0.2
const LX = 90;
const LY = 200;
const LW = 500;
const LH = 380;
const XD = [-0.5, 5.5] as const;
const YD = [0.1, 1.0] as const;
const lx = (v: number) => LX + ((v - XD[0]) / (XD[1] - XD[0])) * LW;
const ly = (v: number) => LY + LH - ((v - YD[0]) / (YD[1] - YD[0])) * LH;
const CURVE = Array.from({ length: 61 }, (_, i) => {
  const x = XD[0] + (i / 60) * (XD[1] - XD[0]);
  return [x, f(x)] as const;
});

/* ── PDP: illustrative sales model, temperature effect flips sign by product ── */
const ROWS = [
  { name: 'ice cream A', base: 40, k: 2, tone: 'success' as Tone },
  { name: 'ice cream B', base: 50, k: 2, tone: 'success' as Tone },
  { name: 'hot soup A', base: 100, k: -2, tone: 'warning' as Tone },
  { name: 'hot soup B', base: 110, k: -2, tone: 'warning' as Tone },
];
const pred = (r: (typeof ROWS)[number], t: number) => r.base + r.k * t;
const pdp = (t: number) => ROWS.reduce((a, r) => a + pred(r, t), 0) / ROWS.length; // flat at 75
const QX = 560;
const QY = 210;
const QW = 380;
const QH = 340;
const qx = (t: number) => QX + (t / 30) * QW;
const qy = (v: number) => QY + QH - ((v - 30) / 90) * QH;
const TS = Array.from({ length: 31 }, (_, i) => i);
const s2 = (v: number) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const limeOn = s <= 3;
  const L = s === 3 ? L2 : L1;
  const x0 = s === 3 ? 4.0 : 1.0;
  const pdpOn = s >= 4 && s <= 6;
  const final = s === 7;
  return (
    <>
      <SceneTitle sub={limeOn ? 'LIME: explain one prediction by zooming in' : 'partial dependence: sweep one feature across all rows'}>LIME and partial dependence</SceneTitle>

      {/* ── LIME ── */}
      <Place show={limeOn}>
        <LineChart series={[{ id: 'bb', points: CURVE, tone: 'muted' }]} x={LX} y={LY} w={LW} h={LH} xDomain={XD} yDomain={YD} xLabel="feature value" yLabel="model output" />
        <Label x={lx(2.3)} y={ly(0.93)} anchor="start" size="xs" tone="muted">
          black-box model
        </Label>
        {L.pts.map((p, i) => (
          <Box key={`${x0}-${i}`} x={lx(p.x)} y={ly(p.y)} w={8 + 18 * p.w} h={8 + 18 * p.w} radius={13} fill="solid" tone="info" show={s >= 1} delay={0.3 + i * 0.12} />
        ))}
        <Arrow from={[lx(x0 - 0.9), ly(L.line(x0 - 0.9))]} to={[lx(x0 + 0.9), ly(L.line(x0 + 0.9))]} head="none" tone="info" width="bold" show={s >= 2} delay={s === 3 ? 1.8 : 0.4} />
        <Box x={lx(x0)} y={ly(f(x0))} w={26} h={26} radius={13} fill="solid" tone="accent" glow />
        <Label x={lx(x0) + (s === 3 ? -36 : 0)} y={ly(f(x0)) + (s === 3 ? 34 : 44)} anchor={s === 3 ? 'end' : 'middle'} size="xs" tone="accent" weight={650}>
          explain this one
        </Label>
      </Place>
      <Swimlane x={630} y={150} w={340} h={500} title="LIME, in four moves" tone="info" show={limeOn} />
      <Place show={limeOn}>
        {['1. nudge the input', '2. ask the model', '3. weight by closeness', '4. fit a straight line'].map((t, i) => (
          <Label key={t} x={655} y={260 + i * 62} anchor="start" size="sm" tone={s >= (i < 3 ? 1 : 2) ? 'ink' : 'faint'} wrap={320}>
            {t}
          </Label>
        ))}
        <Label x={800} y={540} size="sm" mono weight={650} tone="info" show={s >= 2} delay={s === 3 ? 2 : 0.8}>
          {`slope ${s2(L.slope)}`}
        </Label>
        <Label x={800} y={600} size="xs" tone="muted" wrap={300} show={s >= 2}>
          {s === 3 ? 'another point: the opposite slope' : 'here, raising the feature raises the output'}
        </Label>
      </Place>

      {/* ── PDP ── */}
      <Sweep values={s === 4 ? [0, 30] : [30]} duration={4} delay={0.6} ease="linear">
        {(v) => (
          <Place show={pdpOn}>
            <Table
              x={50}
              y={230}
              columns={['row', 'temp °C', 'predicted']}
              colW={[200, 120, 140]}
              rowH={56}
              rows={ROWS.map((r) => [r.name, Math.round(v), Math.round(pred(r, v))])}
              highlightRows={s === 5 ? { 0: 'success', 1: 'success', 2: 'warning', 3: 'warning' } : {}}
            />
            <Label x={280} y={540} size="sm" mono weight={650} tone="accent">
              {`average = ${Math.round(pdp(v))}`}
            </Label>
            <LineChart
              series={[
                ...(s >= 5 ? ROWS.map((r) => ({ id: r.name, points: TS.map((t) => [t, pred(r, t)] as const), tone: r.tone })) : []),
                { id: 'pdp', points: [...TS.filter((t) => t < v).map((t) => [t, pdp(t)] as const), [v, pdp(v)] as const], tone: 'accent' },
              ]}
              x={QX}
              y={QY}
              w={QW}
              h={QH}
              xDomain={[0, 30]}
              yDomain={[30, 120]}
              xLabel="temperature °C"
              yLabel="average prediction"
              draw={false}
            />
            <Arrow from={[qx(v), QY]} to={[qx(v), QY + QH]} head="none" dashed tone="faint" width="hair" draw={false} />
            <Box x={qx(v)} y={qy(pdp(v))} w={18} h={18} radius={9} fill="solid" tone="accent" />
          </Place>
        )}
      </Sweep>
      <Label x={750} y={620} size="sm" tone="accent" wrap={400} show={s === 4} delay={4.8}>
        flat: does the model ignore temperature?
      </Label>
      <Label x={750} y={620} size="sm" tone="danger" wrap={420} show={s === 5} delay={0.8}>
        no: per-row (ICE) lines go up and down and cancel
      </Label>

      <Place show={s === 6}>
        <Box x={500} y={660} w={880} h={90} tone="danger" fill="soft" />
        <Label x={500} y={660} size="sm" wrap={840}>
          correlated features: setting size to 300 m² but keeping 1 room makes rows that never occur
        </Label>
      </Place>

      <Place show={final} delay={0.2}>
        <Box x={500} y={410} w={860} h={320} tone="ink" fill="surface" />
        <Label x={110} y={300} anchor="start" size="sm" weight={650}>
          Two lenses on a black box
        </Label>
        <Label x={110} y={360} anchor="start" size="sm" tone="info" wrap={780}>
          LIME: a local straight-line fit around one input
        </Label>
        <Label x={110} y={415} anchor="start" size="sm" tone="accent" wrap={780}>
          PDP: one feature’s effect, averaged over all rows
        </Label>
        <Label x={110} y={470} anchor="start" size="sm" tone="danger" wrap={780}>
          PDP pitfalls: cancelling effects, correlated features
        </Label>
        <Label x={110} y={525} anchor="start" size="sm" tone="muted" wrap={780}>
          SHAP adds up exactly; LIME is a quicker approximation
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Zoom in, or sweep across',
  steps: [
    { caption: 'A model whose inside we cannot read: the grey curve, shown for one feature to keep it simple. We want to explain **one** prediction, the orange point. **LIME** (Local Interpretable Model-agnostic Explanations) zooms in on it.', duration: 9000 },
    { caption: 'LIME makes many slightly changed copies of the input and asks the model to predict each one. Copies closer to the original get more weight, drawn as bigger dots.', duration: 9500 },
    { caption: 'Then it fits a simple **straight line** to the weighted dots. Its slope is the explanation: near this input, raising the feature raises the output by about 0.17 per unit. With many features, each gets its own slope.', duration: 11500 },
    { caption: 'The explanation is **local**. Explain a different input, where the model curves down, and the same feature gets a **negative** slope. LIME tells you about one neighbourhood, never the whole model.', duration: 10500 },
    { caption: 'A **partial dependence plot** (PDP) asks a different question: on average, how does the prediction change with one feature? Set temperature to each value in **every** row, predict, average, and plot the average.', duration: 12500 },
    {
      caption: 'The PDP is flat at 75. But draw one line per row, called **ICE** (individual conditional expectation) curves: warmth raises ice cream sales and lowers soup sales. The model relies on temperature heavily; the effects **cancel** in the average.',
      checkpoint: {
        prompt: 'The partial dependence plot for temperature is completely flat. Does the model ignore temperature?',
        options: ['Yes, temperature has no effect', 'Not necessarily: opposite effects can cancel in the average', 'Only if the feature importance is also zero'],
        answer: 1,
        explanation: 'A PDP is an average over rows. If the feature pushes some rows up and others down, the average can stay flat. ICE curves show each row.',
      },
      duration: 13500,
    },
    { caption: 'A second trap: **correlated features**. A PDP for house size sets size to 300 m² even in a row with one room. Such houses never occur, so the model is guessing there and the curve can be nonsense.', duration: 11000 },
    { caption: 'Interview answer: LIME explains one prediction by fitting a weighted linear model to perturbed samples around it. A PDP averages predictions as one feature is swept for every row; it misleads when effects cancel or features are correlated. SHAP, unlike LIME, adds up exactly.', duration: 12500 },
  ],
  Scene,
});
