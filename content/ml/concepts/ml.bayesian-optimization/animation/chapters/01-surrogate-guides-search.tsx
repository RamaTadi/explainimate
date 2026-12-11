'use client';
import { Box, Label, LineChart, SceneTitle, Travel, defineChapter, useLessonClock, type Series } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   finished trials info · surrogate guess ink, its uncertainty band muted (dashed)
 *   acquisition (guess + 2 × uncertainty) accent · the hidden true score faint · best trial success
 * Illustrative 1-D tuning problem. The surrogate is a small Gaussian process computed below;
 * each next trial is where guess + 2 × uncertainty is highest (upper confidence bound).
 */

const truth = (x: number) => 0.7 + 0.14 * Math.exp(-(((x - 0.68) / 0.1) ** 2)) + 0.04 * Math.exp(-(((x - 0.2) / 0.12) ** 2));
const TRIALS = [0.1, 0.3, 0.55, 0.94, 0.73, 0.78, 0.67];
const L = 0.15;
const SIG = 0.06 ** 2;
const kern = (a: number, b: number) => SIG * Math.exp(-0.5 * ((a - b) / L) ** 2);

function solve(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((r, i) => [...r, b[i]!]);
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(M[r]![i]!) > Math.abs(M[p]![i]!)) p = r;
    [M[i], M[p]] = [M[p]!, M[i]!];
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = M[r]![i]! / M[i]![i]!;
      M[r] = M[r]!.map((v, j) => v - f * M[i]![j]!);
    }
  }
  return M.map((r, i) => r[n]! / r[i]!);
}

const XS = Array.from({ length: 101 }, (_, i) => i / 100);
function surrogate(n: number) {
  const X = TRIALS.slice(0, n);
  const Y = X.map(truth);
  const m0 = Y.reduce((a, b) => a + b, 0) / n;
  const K = X.map((a, i) => X.map((b, j) => kern(a, b) + (i === j ? 1e-6 : 0)));
  const alpha = solve(K, Y.map((y) => y - m0));
  return XS.map((x) => {
    const ks = X.map((a) => kern(x, a));
    const mu = m0 + ks.reduce((s, k, i) => s + k * alpha[i]!, 0);
    const v = solve(K, ks);
    const sd = Math.sqrt(Math.max(0, SIG - ks.reduce((s, k, i) => s + k * v[i]!, 0)));
    return { x, mu, sd };
  });
}

const Y0 = 0.6;
const Y1 = 0.95;
const clamp = (v: number) => Math.min(Y1, Math.max(Y0, v));
const CX = 110;
const CY = 180;
const CW = 600;
const CH = 400;
const px = (x: number) => CX + x * CW;
const py = (y: number) => CY + CH - ((y - Y0) / (Y1 - Y0)) * CH;

function curves(n: number, acq: boolean, showTruth: boolean): Series[] {
  const g = surrogate(n);
  const out: Series[] = [
    { id: 'hi', points: g.map((p) => [p.x, clamp(p.mu + p.sd)] as const), tone: 'muted', dashed: true },
    { id: 'lo', points: g.map((p) => [p.x, clamp(p.mu - p.sd)] as const), tone: 'muted', dashed: true },
    { id: 'mu', points: g.map((p) => [p.x, clamp(p.mu)] as const), tone: 'ink' },
  ];
  if (acq) out.push({ id: 'ucb', points: g.map((p) => [p.x, clamp(p.mu + 2 * p.sd)] as const), tone: 'accent' });
  if (showTruth) out.push({ id: 'true', points: XS.map((x) => [x, truth(x)] as const), tone: 'faint', dashed: true });
  return out;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const n = c.pick({ 0: 3, 3: 4, 4: 5, 5: 7 });
  const prevN = c.pick({ 0: 3, 3: 3, 4: 4, 5: 5, 6: 7 });
  const chart = s >= 1 && s <= 6;
  const shown = TRIALS.slice(0, n);
  const bestY = Math.max(...shown.map(truth));

  return (
    <>
      <SceneTitle sub="learn from every trial to choose the next one">Bayesian optimization</SceneTitle>

      {/* axes are always there; curves only from step 1 */}
      <LineChart x={CX} y={CY} w={CW} h={CH} xDomain={[0, 1]} yDomain={[Y0, Y1]} xLabel="hyperparameter value →" yLabel="validation score" series={chart ? curves(s === 4 ? prevN : n, s === 2 || s === 4, s === 6) : []} show={!final} />

      {/* trials */}
      {shown.map((x, i) => {
        const fresh = i >= prevN;
        return (
          <Box
            key={`t${i}`}
            x={px(x)}
            y={py(truth(x))}
            w={22}
            h={22}
            radius={11}
            fill="solid"
            tone={truth(x) === bestY && s >= 5 ? 'success' : 'info'}
            glow={fresh || (truth(x) === bestY && s >= 5)}
            glowTone={truth(x) === bestY && s >= 5 ? 'success' : 'accent'}
            show={!final}
            delay={fresh ? 1.2 + (i - prevN) * 1.4 : i * 0.15}
          />
        );
      })}
      {/* the chosen next trial drops from the acquisition peak to its real score */}
      {TRIALS.slice(prevN, n).map((x, i) => (
        <Travel key={`drop${prevN + i}`} path={[[px(x), CY - 10], [px(x), py(truth(x))]]} tone="accent" w={14} h={14} duration={0.9} delay={0.2 + i * 1.4} absorb show={s >= 3 && s <= 5} />
      ))}

      {/* readouts */}
      <Label x={750} y={220} anchor="start" size="sm" weight={650} tone="info" show={!final}>
        {`trials so far: ${n}`}
      </Label>
      <Label x={750} y={260} anchor="start" size="sm" mono tone="success" show={!final}>
        {`best score: ${bestY.toFixed(2)}`}
      </Label>
      <Label x={750} y={350} anchor="start" size="sm" tone="muted" wrap={230} show={s === 1}>
        band: narrow near trials, wide in the gaps
      </Label>
      <Label x={750} y={350} anchor="start" size="sm" tone="accent" wrap={230} show={s === 2 || s === 4}>
        orange = guess + 2 × uncertainty; try its peak next
      </Label>
      <Label x={750} y={350} anchor="start" size="sm" tone="muted" wrap={230} show={s === 3}>
        low score: that whole gap is ruled out
      </Label>
      <Label x={750} y={350} anchor="start" size="sm" tone="success" wrap={230} show={s === 5}>
        homing in on the peak
      </Label>
      <Label x={750} y={350} anchor="start" size="sm" tone="faint" wrap={230} show={s === 6}>
        dashed = the true score, never seen
      </Label>
      <Label x={410} y={660} size="sm" tone="muted" wrap={700} show={s === 0}>
        each trial = train + cross-validate a model: slow and costly
      </Label>
      <Label x={410} y={660} size="sm" tone="muted" wrap={700} show={s === 6}>
        7 trials, none wasted in places already known to be bad
      </Label>

      <Box x={500} y={380} w={820} h={200} fill="soft" tone="accent" show={final} />
      <Label x={500} y={335} size="md" wrap={760} show={final}>
        Surrogate + uncertainty → try where guess + uncertainty peaks
      </Label>
      <Label x={500} y={425} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Exploit good regions, explore unknown ones, waste fewer expensive trials.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A surrogate guides the search',
  steps: [
    { caption: 'One hyperparameter, and its validation score as a hidden curve. Every trial costs a full training run. Three random trials to start: the best scores 0.73. Random search would ignore these results; Bayesian optimization learns from them.', duration: 11000 },
    { caption: 'Fit a **surrogate model**: a cheap guess of the score for every setting (solid line) plus an **uncertainty band** (dashed). Near a trial it is sure; in the gaps, especially on the far right, it is not.', duration: 10500 },
    {
      caption: 'The **acquisition function** scores how promising each setting is. Here: guess + 2 × uncertainty (orange). Its peak is in the big untested gap on the right, so that is the next trial: **exploration**.',
      checkpoint: {
        prompt: 'The next trial goes where guess + 2 × uncertainty is highest. Where is that?',
        options: ['Right next to the best trial so far', 'In the wide, untested gap on the right', 'On top of an existing trial'],
        answer: 1,
        explanation: 'The guess there is mediocre, but the uncertainty is huge, so the optimistic score is the highest. Untested gaps get explored before they are ruled out.',
      },
      duration: 11500,
    },
    { caption: 'The real trial at 0.94 scores only 0.70. Refit: the band collapses on the right. One trial has ruled out that whole region.', duration: 9000 },
    { caption: 'New acquisition curve. Now the peak sits between the good trials, where the guess is high: **exploitation**. That trial scores 0.81, a new best. (The surrogate is refit after every trial.)', duration: 10000 },
    { caption: 'Two more rounds of fit, pick, try. The trials close in on the peak and reach **0.84**.', duration: 8500 },
    { caption: 'The dashed curve is the true score we never saw. Seven trials found its peak because each one used everything learned so far. Random search would keep spending trials in regions already known to be bad.', duration: 11000 },
    { caption: 'Interview answer: Bayesian optimization fits a surrogate of score versus hyperparameters with uncertainty, and tries where guess plus uncertainty is highest. It balances exploring and exploiting, so it needs fewer expensive trials, but runs them mostly one at a time.', duration: 11000 },
  ],
  Scene,
});
