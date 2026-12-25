'use client';
import { Fragment } from 'react';
import { Box, Brace, Dim, Label, Meter, Pointer, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   "fair coin" world (null hypothesis) info · observed result + p-value tail accent
 *   alpha cut-off / rejection region warning · biased-coin world (real effect) success · errors danger
 * Bars are the exact binomial distribution of heads in 100 flips (computed below, not illustrative).
 */

const N = 100;
const OBS = 62;
const CUT = 61; // two-sided rejection region at alpha 0.05: heads >= 61 or <= 39 (exact size 0.035)
function binom(p: number) {
  const out: number[] = [];
  let lc = 0; // log of n choose k
  for (let k = 0; k <= N; k++) {
    if (k > 0) lc += Math.log(N - k + 1) - Math.log(k);
    out.push(Math.exp(lc + k * Math.log(p) + (N - k) * Math.log(1 - p)));
  }
  return out;
}
const FAIR = binom(0.5);
const BIASED = binom(0.6);
const P_VALUE = FAIR.reduce((a, v, k) => a + (k >= OBS || k <= N - OBS ? v : 0), 0); // 0.021
const POWER = BIASED.reduce((a, v, k) => a + (k >= CUT || k <= N - CUT ? v : 0), 0); // 0.46
const KS = Array.from({ length: 41 }, (_, i) => 30 + i);

const BASE = 560;
const sx = (k: number) => 100 + (k - 30) * 20;
const bh = (p: number) => (p / 0.085) * 320;

function Scene() {
  const c = useLessonClock();
  const chart = c.during(2, 6) || c.during(8, 9);
  const tail = c.during(4, 6);
  const rejection = c.at(6) && chart;
  const alt = c.during(8, 9);

  const fairTone = (k: number): Tone => (tail && (k >= OBS || k <= N - OBS) ? 'accent' : 'info');

  return (
    <>
      <SceneTitle sub="how surprising is the data if nothing is going on?">Hypothesis tests</SceneTitle>

      {/* hook */}
      <Label x={500} y={330} size="hero" weight={700} mono tone="accent" show={c.during(0, 1)}>
        62 / 100
      </Label>
      <Label x={500} y={410} size="md" tone="muted" show={c.during(0, 1)}>
        heads in 100 flips. Fair coin or rigged?
      </Label>
      <Box x={290} y={560} w={400} h={110} tone="info" fill="soft" label="null hypothesis H0" sub="the coin is fair: 50% heads" labelSize="sm" show={c.during(1, 1)} />
      <Box x={710} y={560} w={400} h={110} tone="muted" fill="soft" label="alternative H1" sub="the coin is not fair" labelSize="sm" show={c.during(1, 1)} delay={0.2} />

      {/* the null distribution as bars */}
      <Dim when={alt} to={0.35}>
        {KS.map((k) => (
          <Box key={k} x={sx(k)} y={BASE - bh(FAIR[k]!) / 2} w={15} h={Math.max(1, bh(FAIR[k]!))} radius={3} fill="solid" tone={fairTone(k)} strokeWidth="hair" show={chart} delay={(k - 30) * 0.015} />
        ))}
      </Dim>
      {alt &&
        KS.map((k) => (
          <Box key={`b${k}`} x={sx(k)} y={BASE - bh(BIASED[k]!) / 2} w={15} h={Math.max(1, bh(BIASED[k]!))} radius={3} fill={k >= CUT ? 'solid' : 'none'} tone="success" strokeWidth="base" delay={0.3 + (k - 30) * 0.015} />
        ))}
      <Box x={500} y={BASE + 2} w={840} h={2} radius={0} fill="solid" tone="faint" strokeWidth="hair" show={chart} />
      {[30, 40, 50, 60, 70].map((k) => (
        <Label key={k} x={sx(k)} y={BASE + 28} size="xs" mono tone="faint" show={chart}>
          {String(k)}
        </Label>
      ))}
      <Label x={500} y={BASE + 60} size="xs" tone="faint" show={chart}>
        heads in 100 flips
      </Label>
      <Label x={100} y={170} anchor="start" size="sm" tone="info" show={c.during(2, 3)} wrap={560}>
        If H0 is true: how often each head count turns up
      </Label>

      {/* observed result */}
      <Pointer x={sx(OBS)} y={BASE + 52} dir="up" label="62 observed" tone="accent" show={c.during(3, 6)} />

      {/* p-value */}
      <Box x={760} y={200} w={330} h={92} tone="accent" fill="soft" label={`p-value ≈ ${P_VALUE.toFixed(3)}`} sub="both tails: ≥ 62 or ≤ 38" labelSize="sm" show={c.during(4, 5)} />
      <Box x={330} y={200} w={500} h={92} tone="accent" fill="surface" label="if the coin were fair, data this extreme" sub="would turn up only about 2% of the time" labelSize="sm" show={c.during(5, 5)} glow />

      {/* alpha and rejection region */}
      {[CUT, N - CUT].map((k) => (
        <Box key={`cut${k}`} x={k >= 50 ? sx(k) - 10 : sx(k) + 10} y={BASE - 170} w={4} h={340} radius={0} fill="solid" tone="warning" strokeWidth="hair" show={rejection} />
      ))}
      <Brace x1={sx(CUT) - 10} x2={sx(70) + 10} y={250} tone="warning" flip label="reject H0" show={c.during(6, 6)} />
      <Brace x1={sx(30) - 10} x2={sx(N - CUT) + 10} y={250} tone="warning" flip label="reject H0" show={c.during(6, 6)} />
      <Label x={500} y={170} size="sm" tone="warning" show={c.during(6, 6)} wrap={760}>
        α = 0.05, set in advance: 62 is past the cut-off
      </Label>

      {/* errors 2x2 */}
      {c.during(7, 7) && (
        <>
          <Label x={455} y={190} size="sm" tone="muted">truth: coin fair (H0 true)</Label>
          <Label x={775} y={190} size="sm" tone="muted">truth: coin rigged</Label>
          <Label x={150} y={300} size="sm" tone="muted" wrap={190}>we reject H0</Label>
          <Label x={150} y={480} size="sm" tone="muted" wrap={190}>we keep H0</Label>
          <Box x={455} y={300} w={300} h={150} tone="danger" fill="soft" label="Type I error" sub="false alarm · rate α" labelSize="sm" />
          <Box x={775} y={300} w={300} h={150} tone="success" fill="soft" label="correct" sub="rate = power" labelSize="sm" delay={0.2} />
          <Box x={455} y={480} w={300} h={150} tone="ink" fill="surface" label="correct" sub="rate 1 − α" labelSize="sm" delay={0.4} />
          <Box x={775} y={480} w={300} h={150} tone="danger" fill="soft" label="Type II error" sub="missed effect · rate β" labelSize="sm" delay={0.6} />
          <Label x={500} y={640} size="sm" tone="muted" wrap={820} delay={0.8}>
            power = 1 − β = chance of catching an effect that is really there
          </Label>
        </>
      )}

      {/* power */}
      <Label x={100} y={170} anchor="start" size="sm" tone="success" show={alt} wrap={460}>
        Suppose the coin truly lands heads 60% of the time
      </Label>
      <Box x={780} y={190} w={300} h={84} tone="success" fill="soft" label={`power ≈ ${Math.round(POWER * 100)}%`} sub="filled bars: past the cut-off" labelSize="sm" show={c.during(8, 8)} delay={0.8} />
      <Meter x={600} y={200} w={320} h={20} value={c.at(9) ? 0.98 : POWER} tone="success" label="power" valueLabel={c.at(9) ? '98%' : `${Math.round(POWER * 100)}%`} duration={1.6} show={c.during(9, 9)} />

      {/* interview line */}
      <Box x={500} y={380} w={840} h={230} tone="accent" fill="soft" show={c.at(10)} />
      <Label x={500} y={330} size="md" weight={650} wrap={760} show={c.at(10)}>
        p-value: how often data this extreme appears if H0 is true
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={760} show={c.at(10)} delay={0.2}>
        It is not the chance H0 is true. Reject when p &lt; α (false-alarm rate); power is the chance of catching a real effect.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Is the coin fair?',
  steps: [
    { caption: 'A friend flips a coin 100 times and gets **62 heads**. Is the coin rigged, or is that just luck? A **hypothesis test** turns this into a number.', duration: 8000 },
    { caption: 'Write down two claims. The **null hypothesis** (H0) is the boring one: the coin is fair, 50% heads. The **alternative** (H1): it is not fair. We start by assuming H0 is true.', duration: 10000 },
    { caption: 'If H0 is true, how many heads would 100 flips give? Repeat the experiment many times and count: most runs land near 50, and far-off counts get rare. This is the **null distribution**.', duration: 11000 },
    { caption: 'Now place what we actually saw: 62. It sits out in the right side of the bars, where the fair coin rarely goes.', duration: 7000 },
    { caption: 'Add up the chance of every result **at least as extreme** as 62, on both sides: 62 or more heads, or 38 or fewer. That shaded total is the **p-value**: about 0.021.', duration: 10500 },
    {
      caption: 'So the p-value means: **if the coin were fair**, a result this extreme would turn up only about 2% of the time. It is a statement about the data assuming H0, not about H0 itself.',
      checkpoint: {
        prompt: 'The p-value is 0.021. What does that number mean?',
        options: ['There is a 2.1% chance the coin is fair', 'If the coin were fair, data at least this extreme would appear about 2.1% of the time', 'There is a 97.9% chance the coin is rigged'],
        answer: 1,
        explanation: 'A p-value is computed assuming H0 is true. It measures how surprising the data is under H0; it is not the probability that H0 or H1 is true.',
      },
      duration: 11000,
    },
    { caption: 'Before looking at the data we chose a threshold, **α (alpha) = 0.05**. That fixes a cut-off: 61 heads or more, or 39 or fewer. Our 62 is past it, so we **reject H0**.', duration: 10500 },
    { caption: 'Any decision can be wrong in two ways. Rejecting a true H0 is a **Type I error**, a false alarm; α caps how often it happens. Keeping H0 when there is a real effect is a **Type II error**, a miss.', duration: 12000 },
    { caption: 'Suppose the coin truly lands heads 60% of the time. Its results (green) overlap the fair coin\'s. Only the filled bars reach past the cut-off, so the test catches this coin about 46% of the time: its **power**.', duration: 12000 },
    { caption: 'More data narrows both piles and pulls them apart. With 400 flips instead of 100, the power to catch the same 60% coin rises to about 98%. Small samples miss real effects.', duration: 10000 },
    { caption: 'Interview answer: the p-value is the probability of data at least this extreme if the null hypothesis is true. Reject when it is below α, the false-alarm rate you accept. Power is the chance of detecting a real effect; it grows with sample size.', duration: 12000 },
  ],
  Scene,
});
