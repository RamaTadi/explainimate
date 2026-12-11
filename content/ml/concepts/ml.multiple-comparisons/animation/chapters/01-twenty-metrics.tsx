'use client';
import { Arrow, Box, Label, Meter, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   ordinary metrics ink · the lucky "significant" metric danger · the 0.05 threshold warning
 *   the corrected threshold (Bonferroni) success
 * Simulated: 20 metrics with NO real effect (p-values drawn uniformly, seeded). One lands below 0.05 by luck.
 */

const METRICS = ['conversion', 'revenue / user', 'clicks', 'searches', 'sign-ups', 'add to cart', 'bounce rate', 'pages / visit', 'returns', 'shares', 'logins', 'support tickets', 'scroll depth', 'video plays', 'coupon use', 'wishlist adds', 'time on page', 'reviews', 'repeat visits', 'refunds'];
const P = [0.259, 0.685, 0.684, 0.849, 0.186, 0.231, 0.147, 0.225, 0.734, 0.13, 0.531, 0.214, 0.295, 0.432, 0.838, 0.608, 0.014, 0.276, 0.147, 0.871];
const M = P.length;
const ALPHA = 0.05;
const BONF = ALPHA / M; // 0.0025
const ANY = 1 - (1 - ALPHA) ** M; // 0.64

const tileX = (i: number) => 140 + (i % 5) * 180;
const tileY = (i: number) => 236 + Math.floor(i / 5) * 92;
const lx = (p: number) => 150 + (p / 0.06) * 700; // zoomed p-value line 0..0.06

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tiles = c.during(1, 4);
  const lucky = c.at(2);
  const corrected = c.during(4, 4);
  const strip = c.during(2, 4);
  const toneFor = (p: number): Tone => (lucky && p < ALPHA ? (c.at(4) ? 'muted' : 'danger') : 'ink');

  return (
    <>
      <SceneTitle sub="test enough things and something will look significant">Multiple comparisons</SceneTitle>

      <Box x={500} y={360} w={800} h={150} tone="ink" fill="surface" label="A new homepage that changes nothing" sub="we test 20 metrics, each at α = 0.05 (simulated)" labelSize="md" show={s === 0} />

      {/* the 20 metric tiles */}
      {tiles &&
        P.map((p, i) => (
          <Box key={i} x={tileX(i)} y={tileY(i)} w={168} h={80} tone={toneFor(p)} fill={toneFor(p) === 'danger' ? 'soft' : 'surface'} label={METRICS[i]} sub={`p = ${p.toFixed(3)}`} labelSize="xs" glow={s === 2 && p < ALPHA} delay={i * 0.04} />
        ))}

      {/* zoomed p-value line */}
      <Arrow from={[lx(0), 640]} to={[lx(0.06), 640]} head="none" tone="faint" width="hair" draw={false} show={strip} />
      {[0, 0.02, 0.04, 0.06].map((v) => (
        <Label key={v} x={lx(v)} y={668} size="xs" mono tone="faint" show={strip}>{String(v)}</Label>
      ))}
      <Box x={lx(ALPHA)} y={640} w={4} h={60} radius={0} fill="solid" tone="warning" strokeWidth="hair" show={strip} />
      <Label x={lx(ALPHA)} y={596} size="xs" tone="warning" show={strip}>α = 0.05</Label>
      <Box x={lx(BONF)} y={640} w={4} h={60} radius={0} fill="solid" tone="success" strokeWidth="hair" show={corrected} delay={0.4} />
      <Label x={lx(BONF) + 8} y={596} anchor="start" size="xs" tone="success" show={corrected} delay={0.4}>0.05 / 20 = 0.0025</Label>
      <Box x={lx(P[16]!)} y={640} w={22} h={22} radius={11} fill="solid" tone={corrected ? 'muted' : 'danger'} show={strip} />
      <Label x={lx(P[16]!)} y={700} size="xs" mono tone={corrected ? 'muted' : 'danger'} show={strip}>0.014</Label>

      {/* the maths of many tests */}
      <Meter x={560} y={168} w={360} h={18} value={ANY} tone="danger" label="chance of ≥ 1 false winner" valueLabel={`${Math.round(ANY * 100)}%`} duration={1.6} show={s === 3} />
      <Label x={60} y={168} anchor="start" size="sm" mono show={s === 3}>1 − 0.95²⁰ = 0.64</Label>

      {/* FWER vs FDR */}
      {s === 5 && (
        <>
          <Box x={265} y={360} w={450} h={300} tone="success" fill="soft" />
          <Label x={265} y={250} size="md" weight={650} tone="success">Bonferroni</Label>
          <Label x={265} y={380} size="sm" wrap={410} lineHeight={1.5}>
            {'threshold α / number of tests\nlimits the chance of ANY false winner\nstrict: real effects get missed'}
          </Label>
          <Box x={735} y={360} w={450} h={300} tone="info" fill="soft" delay={0.2} />
          <Label x={735} y={250} size="md" weight={650} tone="info" delay={0.2}>False discovery rate</Label>
          <Label x={735} y={380} size="sm" wrap={410} lineHeight={1.5} delay={0.2}>
            {'Benjamini–Hochberg method\nlimits the SHARE of winners that are false\nless strict: good for many metrics'}
          </Label>
        </>
      )}
      {s === 6 &&
        ['Pick ONE primary metric before the test', 'Treat the other metrics as guardrails or ideas', 'Correct for the number of tests you run', 'Re-test a surprise winner before trusting it'].map((t, i) => (
          <Box key={t} x={500} y={220 + i * 110} w={820} h={84} tone={i === 0 ? 'accent' : 'ink'} fill={i === 0 ? 'soft' : 'surface'} label={t} labelSize="sm" delay={i * 0.2} />
        ))}

      <Box x={500} y={400} w={840} h={220} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={355} size="md" weight={650} wrap={760} show={c.at(7)}>
        20 tests at 5% → about one false winner expected
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={760} show={c.at(7)} delay={0.2}>
        Correct the threshold (Bonferroni, or control the false discovery rate) and name one primary metric in advance.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Twenty metrics, one lucky winner',
  steps: [
    { caption: 'We launch a new homepage that, secretly, changes nothing. To be thorough we check **20 metrics**, each with its own significance test at α = 0.05. (Simulated data.)', duration: 9000 },
    { caption: 'Here are the 20 p-values. Since nothing changed, they are spread out at random between 0 and 1.', duration: 7500 },
    { caption: 'But one of them, **time on page**, has p = 0.014, below 0.05. The dashboard flags it as significant. A report is already being drafted.', duration: 8500 },
    {
      caption: 'It is almost certainly luck. Each test has a 5% false-alarm chance, so with 20 tests we **expect** about one false winner, and the chance of at least one is 1 − 0.95²⁰ ≈ **64%**.',
      checkpoint: {
        prompt: 'Nothing really changed, and 20 metrics are each tested at α = 0.05. Roughly how likely is at least one "significant" result?',
        options: ['5%', 'About 64%', '100%'],
        answer: 1,
        explanation: 'Each test has a 95% chance of no false alarm; all 20 pass only 0.95²⁰ ≈ 36% of the time, so at least one fires about 64% of the time.',
      },
      duration: 11000,
    },
    { caption: 'The simplest fix is the **Bonferroni correction**: divide α by the number of tests. 0.05 / 20 = **0.0025**. Time on page, at 0.014, no longer passes. The "win" disappears.', duration: 10500 },
    { caption: 'Bonferroni keeps the chance of **any** false winner at 5%, but it is strict, so real effects get missed. The **false discovery rate** approach (the Benjamini–Hochberg method) instead limits the share of flagged results that are false, and is less strict when you test many things.', duration: 14000 },
    { caption: 'In practice: choose one **primary metric** before the test and make the decision on it. Treat the rest as guardrails or ideas for the next test, correct for the number of tests, and re-run a surprising winner.', duration: 11500 },
    { caption: 'Interview answer: with 20 metrics at 5%, about one will look significant by chance, so a lone winner is not convincing. Pre-register one primary metric and correct for multiple tests, with Bonferroni or false-discovery-rate control.', duration: 11500 },
  ],
  Scene,
});
