'use client';
import { Arrow, Box, Label, LineChart, Meter, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   daily p-value trace info · the 0.05 line warning · a false "winner" danger
 *   the honest decision point (planned end, sequential boundary) success
 * Simulated A/A test (seeded): both groups see the same page, 10% conversion, 500 users per group per day.
 * 30 daily looks at p < 0.05 gave a false winner in 28% of 20,000 simulated A/A tests (vs 5% with one look).
 * Sequential boundary: reject on day k if |z| > 2.16·√(30/k); 2.16 keeps the overall false-alarm rate at 5%.
 */

const P = [0.749, 0.708, 0.761, 0.751, 0.962, 0.895, 0.807, 0.543, 0.296, 0.05, 0.024, 0.042, 0.148, 0.269, 0.299, 0.329, 0.474, 0.69, 0.79, 0.813, 0.783, 0.703, 0.725, 0.898, 0.983, 0.885, 0.984, 0.921, 0.755, 0.618];
const FALSE_WIN = 0.28;
const DAYS = P.map((_, i) => i + 1);
function phi(z: number) {
  const t = 1 / (1 + (0.3275911 * Math.abs(z)) / Math.SQRT2);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-(z * z) / 2);
  return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}
const BOUND = DAYS.map((k) => 2 * (1 - phi(2.16 * Math.sqrt(30 / k)))); // day 11 ≈ 0.0004, day 30 ≈ 0.031

const PX = 110;
const PY = 200;
const PW = 780;
const PH = 380;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const zoom = c.during(6, 6);
  const top = zoom ? 0.2 : 1;
  const until = c.pick<number>({ 0: 0, 1: 8, 2: 11, 3: 30 });
  const sx = (d: number) => PX + ((d - 1) / 29) * PW;
  const sy = (p: number) => PY + PH - (Math.min(p, top) / top) * PH;
  const chart = c.during(1, 6);
  const shown = P.slice(0, until).map((p, i) => [i + 1, Math.min(p, top)] as const);

  return (
    <>
      <SceneTitle sub="every extra look is another chance for luck">Peeking</SceneTitle>

      <Box x={500} y={360} w={760} h={150} tone="info" fill="soft" label="A/A test: both groups see the SAME page" sub="any difference between them is pure chance" labelSize="md" show={s === 0} />

      {/* daily p-value chart */}
      <LineChart
        series={[
          { id: 'alpha', points: [[1, 0.05], [30, 0.05]], tone: 'warning', dashed: true },
          ...(shown.length > 1 ? [{ id: 'p', points: shown, tone: 'info' as const }] : []),
          ...(zoom ? [{ id: 'bound', points: DAYS.map((d, i) => [d, BOUND[i]!] as const), tone: 'success' as const }] : []),
        ]}
        x={PX} y={PY} w={PW} h={PH} xDomain={[1, 30]} yDomain={[0, top]} xLabel="day of the test" yLabel={zoom ? 'p-value (zoomed to 0–0.2)' : 'p-value, recomputed each morning'} show={chart}
      />
      {chart &&
        P.slice(0, until).map((p, i) => (zoom && p > top ? null :
          <Box key={i} x={sx(i + 1)} y={sy(p)} w={14} h={14} radius={7} fill="solid" tone={p < 0.05 && !zoom ? 'danger' : 'info'} strokeWidth="hair" />
        ))}
      {[1, 10, 20, 30].map((d) => (
        <Label key={d} x={sx(d)} y={PY + PH + 24} size="xs" mono tone="faint" show={chart}>{String(d)}</Label>
      ))}
      <Label x={PX - 12} y={sy(0.05)} anchor="end" size="xs" mono tone="warning" show={chart}>0.05</Label>
      <Label x={PX - 12} y={PY} anchor="end" size="xs" mono tone="faint" show={chart}>{zoom ? '0.2' : '1'}</Label>
      <Box x={sx(30)} y={PY + PH / 2} w={4} h={PH} radius={0} fill="solid" tone="success" strokeWidth="hair" show={c.during(5, 5)} />
      <Label x={sx(30) - 14} y={PY + PH - 90} anchor="end" size="sm" tone="success" show={c.during(5, 5)}>planned end: decide once</Label>

      {/* the false winner */}
      <Box x={sx(24)} y={sy(0.15)} w={340} h={60} tone="danger" fill="soft" label="day 11: p = 0.024 → winner?!" labelSize="sm" show={c.during(2, 3)} delay={1.4} glow={s === 2} />
      <Arrow from={[sx(24) - 170, sy(0.15)]} to={[sx(11), sy(0.024)]} tone="danger" trim={[4, 14]} show={c.during(2, 3)} delay={1.4} />
      <Label x={sx(30) - 6} y={sy(0.618) + 40} anchor="end" size="sm" tone="info" show={c.during(3, 4)} delay={2}>day 30: p = 0.62</Label>
      <Meter x={530} y={690} w={380} h={18} value={FALSE_WIN} tone="danger" label="stop at first daily p < 0.05" valueLabel="28%" duration={1.4} show={c.during(4, 4)} />
      <Label x={500} y={645} size="xs" tone="muted" show={c.during(4, 4)}>false winners in 20,000 simulated A/A tests</Label>
      <Meter x={90} y={690} w={380} h={18} value={0.05} tone="success" label="one look at the end" valueLabel="5%" duration={1.4} show={c.during(4, 4)} />

      <Label x={sx(15)} y={sy(0.11)} anchor="start" size="sm" tone="success" wrap={400} show={zoom} delay={0.8}>
        sequential boundary: very strict early, looser near the end
      </Label>

      <Box x={500} y={400} w={840} h={220} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={355} size="md" weight={650} wrap={760} show={c.at(7)}>
        Stop at the first p &lt; 0.05 and false wins jump from 5% to about 28%
      </Label>
      <Label x={500} y={445} size="sm" tone="muted" wrap={760} show={c.at(7)} delay={0.2}>
        Fix the sample size and look once, or use a sequential test built for repeated looks.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Checking the p-value every day',
  steps: [
    { caption: 'Start with an **A/A test**: both groups see exactly the same page. There is no real difference, so any "effect" we find is pure chance. The plan: 30 days, then one test.', duration: 9500 },
    { caption: 'But the team recomputes the p-value every morning. For the first week it wanders between 0.3 and 1. No surprise: nothing is going on.', duration: 9000 },
    { caption: 'On day 11 the p-value dips to **0.024**, below 0.05. The dashboard says "significant". It is tempting to stop, declare a winner and ship.', duration: 9000 },
    {
      caption: 'Had we waited, the dip would have vanished: by day 30 the p-value is back at 0.62. The day-11 "win" was noise that happened to cross the line.',
      checkpoint: {
        prompt: 'In an A/A test (no real difference), you check every day for 30 days and stop the first time p < 0.05. How often do you declare a false winner?',
        options: ['About 5%, the α we chose', 'About 28%', 'Over 90%'],
        answer: 1,
        explanation: 'In our simulation of 20,000 A/A tests, 30 daily looks produced a false winner 28% of the time. One look at the end gives 5%.',
      },
      duration: 10000,
    },
    { caption: 'We simulated 20,000 such A/A tests. Looking once at the end gives a false winner **5%** of the time, as promised. Stopping at the first daily p < 0.05 gives about **28%**. Every look is another chance for the random wander to touch the line.', duration: 13000 },
    { caption: 'Fix 1: compute the sample size before starting and make the decision **once**, at the planned end. Daily dashboards are fine for spotting bugs, as long as nobody stops early because of the p-value.', duration: 11000 },
    { caption: 'Fix 2: a **sequential test** is built for repeated looks. Its boundary is very strict early (about 0.0004 on day 11) and loosens towards the end, so the overall false-alarm rate stays at 5% and a truly large effect can still stop early.', duration: 13000 },
    { caption: 'Interview answer: checking the p-value repeatedly and stopping when it first dips below 0.05 inflates false positives far above 5%. Fix the sample size and test once, or use a sequential method designed for continuous monitoring.', duration: 11500 },
  ],
  Scene,
});
