'use client';
import { Box, Label, LineChart, Place, SceneTitle, Sweep, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   "no effect" world info · "real effect = MDE" world success · significance cut-off warning
 *   the sample size (the answer) accent
 * Illustrative setting: 10% baseline conversion (variance p(1 − p) = 0.09), α = 0.05 two-sided, 80% power.
 * The curves are the spread of the observed lift (B − A, in percentage points) for n users per group.
 */

const VAR = 0.09;
const Z_ALPHA = 1.959964;
// standard normal CDF via erf (Abramowitz–Stegun 7.1.26, error < 2e-7)
function phi(z: number) {
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-(z * z) / 2);
  return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}
const sdPts = (n: number) => Math.sqrt((2 * VAR) / n) * 100; // spread of the observed lift, in points
const power = (n: number, mde: number) => 1 - phi(Z_ALPHA - mde / sdPts(n));
const usersNeeded = (mde: number) => (2 * (Z_ALPHA + 0.841621) ** 2 * VAR) / (mde / 100) ** 2; // 14,128 for 1 point
const N1 = usersNeeded(1);
const N05 = usersNeeded(0.5);
// Bell shape scaled to a fixed peak height, so only the width changes with n (heights are not to scale).
const pdf = (x: number, mu: number, sd: number) => Math.exp(-(((x - mu) / sd) ** 2) / 2);
const XS = Array.from({ length: 121 }, (_, i) => -2 + i * (5 / 120));

const PX = 100;
const PY = 250;
const PW = 800;
const PH = 300;
const sx = (v: number) => PX + ((v + 2) / 5) * PW;
const sy = (d: number) => PY + PH - (d / 1.25) * PH; // pdf peaks at 1
const fmtN = (n: number) => Math.round(n).toLocaleString('en-US');

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chart = c.during(2, 5);
  const mde = c.at(5) ? 0.5 : 1;
  const logN = c.pick<number[]>({ 0: [Math.log10(2000)], 3: [Math.log10(2000), Math.log10(N1)], 4: [Math.log10(N1)], 5: [Math.log10(N1), Math.log10(N1), Math.log10(N05)] });

  return (
    <>
      <SceneTitle sub="enough users to see the effect, and no more">How many users?</SceneTitle>

      {/* hook and inputs */}
      <Label x={500} y={270} size="md" wrap={780} show={s === 0}>
        Too few users: a real improvement hides in the noise.
      </Label>
      <Label x={500} y={410} size="md" tone="muted" wrap={780} show={s === 0} delay={0.6}>
        Too many: weeks wasted, and more users stuck on a worse version.
      </Label>
      {s === 1 &&
        [
          ['α = 0.05', 'false-alarm rate we accept', 'warning'],
          ['power = 80%', 'chance to catch a real effect', 'success'],
          ['variance σ² = 0.09', 'noise of the metric (10% conversion)', 'info'],
          ['MDE = +1 point', 'smallest lift worth detecting', 'accent'],
        ].map(([a, b, t], i) => <Box key={a} x={i % 2 ? 715 : 285} y={i < 2 ? 280 : 430} w={400} h={110} tone={t as 'accent'} fill="soft" label={a} sub={b} labelSize="sm" delay={i * 0.25} />)}

      {/* the two worlds */}
      <Sweep values={logN} duration={c.at(5) ? 3.2 : 2.6} delay={0.6} times={s === 5 ? [0, 0.3, 1] : undefined}>
        {(v) => {
          const n = 10 ** v;
          const sd = sdPts(n);
          const cut = Z_ALPHA * sd;
          const pw = power(n, mde);
          return (
            <Place show={chart}>
              <LineChart
                series={[
                  { id: 'h0', points: XS.map((x) => [x, pdf(x, 0, sd)] as const), tone: 'info' },
                  { id: 'h1', points: XS.map((x) => [x, pdf(x, mde, sd)] as const), tone: 'success' },
                ]}
                x={PX} y={PY} w={PW} h={PH} xDomain={[-2, 3]} yDomain={[0, 1.25]} draw={false}
              />
              {XS.filter((x) => x >= cut).map((x) => (
                <Box key={x} x={sx(x)} y={(sy(pdf(x, mde, sd)) + PY + PH) / 2} w={PW / 120} h={Math.max(0, PY + PH - sy(pdf(x, mde, sd)))} radius={0} fill="soft" tone="success" strokeWidth="hair" />
              ))}
              <Box x={sx(Math.min(cut, 3))} y={PY + PH / 2} w={4} h={PH} radius={0} fill="solid" tone="warning" strokeWidth="hair" />
              <Label x={sx(Math.min(cut, 3)) - 10} y={PY - 14} anchor="end" size="xs" tone="warning">significant beyond here →</Label>
              <Label x={sx(0.5)} y={PY + PH + 50} size="xs" tone="faint">observed lift, B − A (percentage points)</Label>
              {[-2, -1, 0, 1, 2, 3].map((t) => (
                <Label key={t} x={sx(t)} y={PY + PH + 22} size="xs" mono tone="faint">{t > 0 ? `+${t}` : String(t)}</Label>
              ))}
              <Label x={sx(-1.9)} y={PY + 20} anchor="start" size="sm" tone="info">if no effect</Label>
              <Label x={sx(-1.9)} y={PY + 52} anchor="start" size="sm" tone="success">{`if the lift is really +${mde}`}</Label>
              <Label x={110} y={660} anchor="start" size="md" mono weight={650} tone="accent">{`n = ${fmtN(n)} per group`}</Label>
              <Label x={890} y={660} anchor="end" size="md" mono weight={650} tone="success">{`power ${Math.round(pw * 100)}%`}</Label>
            </Place>
          );
        }}
      </Sweep>
      <Box x={500} y={185} w={720} h={64} tone="accent" fill="soft" label="n per group ≈ 16 × σ² / MDE² = 16 × 0.09 / 0.01² ≈ 14,400" labelSize="sm" show={c.during(4, 4)} glow />
      <Box x={500} y={185} w={720} h={64} tone="accent" fill="soft" label={`half the MDE → 4× the users: ${fmtN(N05)} per group`} labelSize="sm" show={c.during(5, 5)} delay={3.6} />

      {/* variance and duration */}
      {c.during(6, 7) && (
        <>
          <Box x={500} y={250} w={820} h={110} tone="info" fill="soft" label="noisier metric (e.g. revenue) → more users" sub="halve the variance → halve the users (see CUPED)" labelSize="sm" />
          <Box x={500} y={400} w={820} h={110} tone="accent" fill={s === 7 ? 'soft' : 'surface'} label="duration = users needed ÷ daily traffic" sub="2 × 14,128 ≈ 28,300 users at 5,000 a day ≈ 6 days → run 1 full week" labelSize="sm" show={s === 7} />
          <Label x={500} y={540} size="sm" tone="muted" wrap={780} show={s === 7} delay={0.4}>
            Round up to whole weeks so weekdays and weekends are both covered.
          </Label>
        </>
      )}

      <Box x={500} y={400} w={840} h={220} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={355} size="md" weight={650} wrap={760} show={c.at(8)}>
        n per group ≈ 16 σ² / MDE²
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={760} show={c.at(8)} delay={0.2}>
        Set α, power and the smallest effect worth finding first. Half the effect needs four times the users.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'How many users do we need?',
  steps: [
    { caption: 'Before an A/B test starts, someone asks: **how many users do we need?** Too few, and a real improvement is lost in the noise. Too many, and we waste weeks.', duration: 9000 },
    { caption: 'Four inputs decide it: **α**, the false-alarm rate (0.05); **power**, the chance to catch a real effect (80%); the metric\'s **variance** (σ², 0.09 for a 10% conversion rate); and the **MDE** (minimum detectable effect), the smallest lift worth finding: +1 point.', duration: 14000 },
    { caption: 'Picture every lift the test could observe. Blue: if the change does nothing, lifts pile up around 0. Green: if it truly adds +1 point, they pile up around +1. With 2,000 users per group the piles overlap, and only 18% of the green pile clears the significance cut-off.', duration: 14500 },
    { caption: 'Add users. Each pile narrows (its width shrinks with the square root of n), the cut-off moves in, and the piles pull apart. At about **14,100 users per group**, 80% of the green pile is significant: power reaches 80%.', duration: 12000 },
    { caption: 'A handy rule for α = 0.05 and 80% power: **n per group ≈ 16 × σ² / MDE²**. Here 16 × 0.09 / 0.01² ≈ 14,400, close to the exact 14,128.', duration: 10000 },
    {
      caption: 'The product team asks to detect +0.5 points instead. At 14,128 users power collapses to about 29%. To get back to 80% we need about **56,500 users per group**: half the effect costs four times the users, because MDE is squared.',
      checkpoint: {
        prompt: 'We now want to detect a lift half as big (+0.5 instead of +1 point). Roughly how many users per group?',
        options: ['The same, about 14,000', 'Twice as many, about 28,000', 'Four times as many, about 56,000'],
        answer: 2,
        explanation: 'n grows with 1 / MDE², so halving the effect multiplies the users by four.',
      },
      duration: 14000,
    },
    { caption: 'Variance matters just as much. A noisy metric like revenue per user needs many more users than conversion. Cut the variance in half and you need half the users; that is the idea behind CUPED.', duration: 10500 },
    { caption: 'Turn users into time: 2 × 14,128 ≈ 28,300 users. At 5,000 new users a day that is about 6 days, so run one full week, so that weekdays and weekends are both in the data.', duration: 11000 },
    { caption: 'Interview answer: fix α, power and the minimum detectable effect, estimate the metric\'s variance, then n per group ≈ 16 σ² / MDE². Halving the effect you want to detect quadruples the users; lower variance means fewer users.', duration: 12000 },
  ],
  Scene,
});
