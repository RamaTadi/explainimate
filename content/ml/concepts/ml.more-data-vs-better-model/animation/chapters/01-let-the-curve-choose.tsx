'use client';
import { Arrow, Box, Label, LineChart, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   training error info · validation error warning · the goal success (dashed)
 *   fix "more data" success · fix "bigger model" accent · fix "better features" danger
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

// Illustrative learning curves (error vs number of training examples), measured to 1,000.
const NS = Array.from({ length: 19 }, (_, i) => 100 + i * 50);
const NX = Array.from({ length: 21 }, (_, i) => 1000 + i * 50); // extrapolation 1,000 → 2,000
const varTrain = (n: number) => 0.1 - 0.4 / Math.sqrt(n);
const varVal = (n: number) => 0.09 + 3.5 / Math.sqrt(n);
const biasTrain = (n: number) => 0.25 - 0.08 * Math.exp(-n / 200);
const biasVal = (n: number) => 0.26 + 0.2 * Math.exp(-n / 200);
const bigTrain = (n: number) => 0.06 - 0.03 * Math.exp(-n / 200); // a more flexible model on the high-bias data
const GOAL = 0.1;
const pts = (ns: number[], f: (n: number) => number) => ns.map((n) => [n, f(n)] as const);

const CX = 80;
const CY = 200;
const CW = 400;
const CH = 380;

// the decision fork on the right
type Node = { id: string; x: number; y: number; w: number; label: string; sub?: string; tone: Tone; from: number };
const NODES: Node[] = [
  { id: 'lc', x: 785, y: 200, w: 230, label: 'learning curve', tone: 'ink', from: 1 },
  { id: 'gap', x: 690, y: 320, w: 170, label: 'big gap', sub: 'still closing', tone: 'warning', from: 2 },
  { id: 'conv', x: 880, y: 320, w: 170, label: 'both high', sub: 'converged', tone: 'warning', from: 3 },
  { id: 'data', x: 690, y: 440, w: 170, label: 'more data', sub: 'or regularize', tone: 'success', from: 2 },
  { id: 'big', x: 880, y: 440, w: 170, label: 'bigger model', sub: 'cheap to test', tone: 'accent', from: 4 },
  { id: 'keep', x: 720, y: 600, w: 160, label: 'keep it', sub: 'now it fits', tone: 'accent', from: 5 },
  { id: 'feat', x: 890, y: 600, w: 160, label: 'features', sub: 'still can’t fit', tone: 'danger', from: 5 },
];
const EDGES: [string, string][] = [
  ['lc', 'gap'],
  ['lc', 'conv'],
  ['gap', 'data'],
  ['conv', 'big'],
  ['big', 'keep'],
  ['big', 'feat'],
];
const byId = (id: string) => NODES.find((n) => n.id === id)!;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const intro = s === 0;
  const chart = s >= 1 && s <= 5;
  const variance = s === 2;
  const bias = s >= 3 && s <= 5;
  const fork = s >= 1 && s <= 6;
  const focus = s === 2 ? 'data' : s === 3 ? 'conv' : s === 4 ? 'big' : s === 5 ? 'feat' : null;
  return (
    <>
      <SceneTitle sub="three fixes, each for a different problem">More data, bigger model or better features?</SceneTitle>

      {/* the three options */}
      <Place show={intro}>
        {[
          { x: 200, t: 'more data', sub: 'weeks of labelling', tone: 'success' as Tone },
          { x: 500, t: 'bigger model', sub: 'more flexibility', tone: 'accent' as Tone },
          { x: 800, t: 'better features', sub: 'new information', tone: 'danger' as Tone },
        ].map((o, i) => (
          <Box key={o.t} x={o.x} y={380} w={250} h={130} label={o.t} sub={o.sub} tone={o.tone} fill="soft" delay={0.3 + i * 0.3} />
        ))}
        <Label x={500} y={240} size="md" tone="muted">
          validation error far above the 0.10 goal: which first?
        </Label>
      </Place>

      {/* the learning curve */}
      <Place show={chart}>
        <LineChart
          x={CX}
          y={CY}
          w={CW}
          h={CH}
          xDomain={[100, 2000]}
          yDomain={[0, 0.5]}
          xLabel="training examples"
          yLabel="error"
          series={[
            { id: 'goal', points: [[100, GOAL], [2000, GOAL]], tone: 'success', dashed: true, label: 'goal' },
            ...(variance
              ? [
                  { id: 'vt', points: pts(NS, varTrain), tone: 'info' as Tone, label: 'train' },
                  { id: 'vv', points: pts(NS, varVal), tone: 'warning' as Tone },
                  { id: 'vx', points: pts(NX, varVal), tone: 'warning' as Tone, dashed: true, label: 'validation' },
                ]
              : []),
            ...(bias
              ? [
                  { id: 'bt', points: pts(NS, biasTrain), tone: 'info' as Tone, label: 'train' },
                  { id: 'bv', points: pts(NS, biasVal), tone: 'warning' as Tone },
                  { id: 'bx', points: pts(NX, biasVal), tone: 'warning' as Tone, dashed: true, label: 'validation' },
                ]
              : []),
            ...(s === 4 ? [{ id: 'big', points: pts(NS, bigTrain), tone: 'accent' as Tone, label: 'bigger model: train' }] : []),
          ]}
        />
        <Label x={CX + CW / 2} y={CY + CH + 74} size="sm" tone="muted" wrap={480} show={s === 1}>
          retrain on growing slices: cheap
        </Label>
        <Label x={CX + CW / 2} y={CY + CH + 74} size="sm" tone="warning" wrap={480} show={variance} delay={1}>
          dashed: the trend with more data
        </Label>
        <Label x={CX + CW / 2} y={CY + CH + 74} size="sm" tone="warning" wrap={480} show={s === 3} delay={1}>
          flat: 2× the data changes nothing
        </Label>
        <Label x={CX + CW / 2} y={CY + CH + 74} size="sm" tone="accent" wrap={480} show={s === 4} delay={1}>
          training error drops: capacity was the limit
        </Label>
        <Label x={CX + CW / 2} y={CY + CH + 74} size="sm" tone="danger" wrap={480} show={s === 5}>
          if even it stays high: the inputs lack the information
        </Label>
      </Place>
      {s === 1 && [100, 400, 700, 1000].map((n, i) => <Travel key={`slice${n}`} path={[[CX + ((n - 100) / 1900) * CW, CY + CH + 4], [CX + ((n - 100) / 1900) * CW, CY + CH - 30]]} delay={0.4 + i * 0.4} duration={0.5} label={String(n)} size="xs" tone="info" absorb />)}

      {/* the decision fork */}
      <Place show={fork}>
        {EDGES.map(([a, b]) => {
          const A = byId(a);
          const B = byId(b);
          return <Arrow key={a + b} from={[A.x, A.y + 36]} to={[B.x, B.y - 36]} tone="faint" width="hair" show={s >= B.from} />;
        })}
        {NODES.map((n) => (
          <Box key={n.id} x={n.x} y={n.y} w={n.w} h={72} label={n.label} sub={n.sub} labelSize="sm" tone={n.tone} fill={focus === n.id ? 'soft' : 'surface'} glow={focus === n.id} glowTone={n.tone} show={s >= n.from} delay={s === n.from ? 0.8 : 0} />
        ))}
      </Place>

      <Place show={final} delay={0.2}>
        <Box x={500} y={410} w={860} h={320} tone="ink" fill="surface" />
        <Label x={110} y={300} anchor="start" size="sm" weight={650}>
          Let the learning curve choose
        </Label>
        <Label x={110} y={360} anchor="start" size="sm" tone="success" wrap={780}>
          gap still closing → more data (or regularize)
        </Label>
        <Label x={110} y={415} anchor="start" size="sm" tone="accent" wrap={780}>
          converged above the goal → bigger model first
        </Label>
        <Label x={110} y={470} anchor="start" size="sm" tone="danger" wrap={780}>
          bigger model can’t fit training data → better features
        </Label>
        <Label x={110} y={525} anchor="start" size="sm" tone="muted" wrap={780}>
          error analysis says which information is missing
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Let the curve choose',
  steps: [
    { caption: 'A model’s validation error is far above the goal of 0.10. Three big levers: **more data**, a **bigger model**, or **better features**. Each fixes a different problem, and more data can take weeks. Which first?', duration: 10500 },
    { caption: 'Don’t guess: draw the **learning curve**. Retrain on growing slices of the data and plot training and validation error for each. It costs an afternoon, not weeks.', duration: 9000 },
    { caption: '**Case 1:** a big gap, and validation error is **still falling** as data grows. That is high variance. The trend says more data will keep closing the gap; regularization is a cheaper thing to try first.', duration: 11000 },
    {
      caption: '**Case 2:** both curves are **flat and close together**, above the goal. That is high bias: the model has learned all it can. Doubling the data would change nothing, so don’t pay for labelling.',
      checkpoint: {
        prompt: 'Training and validation error have both flattened out together at 0.25, well above the goal. Will five times more data help much?',
        options: ['Yes, more data always helps', 'No, the curves have converged: the limit is the model or the features', 'Only if the new data is cleaner'],
        answer: 1,
        explanation: 'Converged curves mean extra examples add nothing new for this model to learn. The limit is its capacity or the information in the features.',
      },
      duration: 12000,
    },
    { caption: 'High bias has two possible causes. Test the cheap one first: train a **bigger, more flexible model**. If its training error drops, the old model was too simple. Keep it, then redraw the curve to check the new gap.', duration: 11500 },
    { caption: 'If even a very flexible model **cannot lower training error**, no model can: the inputs don’t contain the information. You need **better features** or cleaner labels, and error analysis of the mistakes shows what is missing.', duration: 11500 },
    { caption: 'The whole fork: gap still closing, more data. Converged high, bigger model. Bigger model still stuck on training data, better features. An inexperienced engineer reaches for one lever by habit; an experienced one reads the curve first.', duration: 12000 },
    { caption: 'Interview answer: plot learning curves first. A closing gap means more data or regularization. Converged curves above the goal mean high bias, so try a more flexible model; if that can’t fit the training data either, work on features, guided by error analysis.', duration: 11500 },
  ],
  Scene,
});
