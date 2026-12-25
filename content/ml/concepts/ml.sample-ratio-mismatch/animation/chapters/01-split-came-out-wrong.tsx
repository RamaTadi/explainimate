'use client';
import { Box, Counter, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   control (A) ink · treatment (B) info · lost / broken users danger
 *   the health check (chi-square, guardrails) warning · passing guardrail success
 * Illustrative counts: 20,000 users, planned 50/50, observed 10,600 vs 9,400.
 * Chi-square = Σ (observed − expected)² / expected = 36 + 36 = 72, p ≈ 2 × 10⁻¹⁷ (1 degree of freedom).
 */

const TOTAL = 20000;
const OBS_A = 10600;
const OBS_B = 9400;
const EXP = TOTAL / 2;
const CHI = (OBS_A - EXP) ** 2 / EXP + (OBS_B - EXP) ** 2 / EXP; // 72
const LUCK = 2 * Math.sqrt(TOTAL * 0.25); // about ±141 users covers 95% of fair splits

// Users heading into B; some drop out before they are logged (the hidden cause).
const B_USERS = [0, 1, 2, 3, 4, 5, 6, 7];
const DROPS = new Set([2, 5]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = c.during(0, 3);
  const flow = c.during(3, 3);

  return (
    <>
      <SceneTitle sub="check that the split itself worked before reading any result">Sample ratio mismatch</SceneTitle>

      <Swimlane x={70} y={180} w={400} h={360} title="A · control" sub="planned 50%" tone="ink" show={lanes} />
      <Swimlane x={530} y={180} w={400} h={360} title="B · treatment" sub="planned 50%" tone="info" active={flow} show={lanes} delay={0.1} />
      <Counter x={270} y={380} value={s === 0 ? 0 : OBS_A} tone="ink" size="xl" label="users logged" show={c.during(0, 2)} />
      <Counter x={730} y={380} value={s === 0 ? 0 : OBS_B} tone="info" size="xl" label="users logged" show={c.during(0, 2)} />
      <Label x={270} y={480} size="md" mono weight={650} show={c.during(1, 2)}>53%</Label>
      <Label x={730} y={480} size="md" mono weight={650} tone="info" show={c.during(1, 2)}>47%</Label>

      {/* chi-square check */}
      <Box x={500} y={620} w={860} h={110} tone="danger" fill="soft" label={`χ² = 600²/10,000 + 600²/10,000 = ${CHI}  →  p ≈ 2 × 10⁻¹⁷`} sub={`a fair 50/50 split of 20,000 is off by more than ±${Math.round(LUCK)} only 5% of the time`} labelSize="sm" show={c.during(2, 2)} glow />
      <Label x={500} y={600} size="sm" tone="muted" wrap={800} show={s === 1} delay={0.6}>
        Is a 600-user gap just luck?
      </Label>

      {/* the hidden cause: slow page, users leave before being logged */}
      {flow && (
        <>
          <Box x={730} y={420} w={340} h={4} radius={0} fill="solid" tone="warning" strokeWidth="hair" />
          <Label x={910} y={445} anchor="end" size="xs" tone="warning">users are logged here</Label>
          {B_USERS.map((i) => (
            <Travel key={i} path={DROPS.has(i) ? [[600 + i * 40, 280], [600 + i * 40, 370], [600 + i * 40 + 18, 390]] : [[600 + i * 40, 280], [600 + i * 40, 490]]} tone={DROPS.has(i) ? 'danger' : 'info'} w={28} h={28} duration={1.4} delay={0.3 + i * 0.25} absorb={DROPS.has(i)} />
          ))}
          <Label x={270} y={400} size="sm" tone="muted" wrap={340}>A keeps everyone, patient or not</Label>
          <Box x={500} y={640} w={860} h={110} tone="danger" fill="soft" label="Slow new page: impatient users leave before being logged" sub="B keeps only the patient ones → A vs B is no longer a fair comparison" labelSize="sm" delay={2.6} />
        </>
      )}

      {/* what to do */}
      {s === 4 &&
        ['Do not read the result: the groups are no longer comparable', 'Find the cause: assignment bug, redirect, logging, crash, bot filter', 'Fix it and re-run the experiment', 'Run this split check automatically on every test'].map((t, i) => (
          <Box key={t} x={500} y={220 + i * 110} w={860} h={84} tone={i === 0 ? 'danger' : 'ink'} fill={i === 0 ? 'soft' : 'surface'} label={t} labelSize="sm" delay={i * 0.2} />
        ))}

      {/* guardrails */}
      {s === 5 && (
        <>
          <Box x={500} y={200} w={860} h={80} tone="success" fill="soft" label="primary metric: purchases +1.2%  ✓" labelSize="sm" />
          <Label x={70} y={285} anchor="start" size="sm" tone="warning">guardrail metrics: must not get worse</Label>
          {[['sample ratio 50/50', 'success', 'ok'], ['page load time', 'danger', '+40%'], ['error rate', 'success', 'ok'], ['unsubscribes', 'success', 'ok']].map(([n, t, v], i) => (
            <Box key={n} x={i % 2 ? 715 : 285} y={i < 2 ? 380 : 500} w={400} h={96} tone={t as 'success'} fill="soft" label={n} sub={v} labelSize="sm" delay={0.3 + i * 0.2} glow={t === 'danger'} />
          ))}
          <Label x={500} y={620} size="sm" tone="danger" wrap={800} delay={1.4}>
            A guardrail failed: do not ship, even though the primary metric won
          </Label>
        </>
      )}

      <Box x={500} y={400} w={840} h={220} tone="accent" fill="soft" show={c.at(6)} />
      <Label x={500} y={355} size="md" weight={650} wrap={760} show={c.at(6)}>
        Planned 50/50, got 53/47? Stop and debug the split
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={760} show={c.at(6)} delay={0.2}>
        A chi-square test flags it; the missing users are not random, so the result is biased. Guardrails catch harm the main metric misses.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The 50/50 split came out 53/47',
  steps: [
    { caption: 'An A/B test is set up to send **50%** of users to control (A) and **50%** to treatment (B). After a week, 20,000 users have been logged.', duration: 8000 },
    { caption: 'The counts: **10,600** in A and **9,400** in B, a 53/47 split instead of 50/50. The treatment metric looks good. Is a 600-user gap just luck?', duration: 9500 },
    {
      caption: 'Check with a **chi-square test**: it compares observed counts with the counts the plan expects (10,000 each). Here χ² = 72 and p ≈ 2 × 10⁻¹⁷. Luck alone moves a fair split by about ±140 users, not 600. This is a **sample ratio mismatch** (SRM).',
      checkpoint: {
        prompt: '20,000 users, planned 50/50, observed 10,600 vs 9,400. Could a fair coin flip produce this?',
        options: ['Yes, a 3-point gap is normal noise', 'Practically never: something is breaking the split'],
        answer: 1,
        explanation: 'With 20,000 users a fair split is within about ±140 of 10,000 in 95% of tests. A 600-user gap has a p-value around 10⁻¹⁷.',
      },
      duration: 14000,
    },
    { caption: 'Why it matters: the missing users are not random. Say the new page is slow and impatient users leave before they are logged. B keeps only the **patient** users, A keeps everyone. The groups are no longer alike, so any difference is biased.', duration: 13500 },
    { caption: 'So do not read the result. Find the cause: a bug in assignment, a redirect that drops users, a logging or crash problem in one version, or bot filtering that treats the groups differently. Fix it and re-run. Good platforms run this check on every test.', duration: 13500 },
    { caption: 'The SRM check is one **guardrail**. **Guardrail metrics** are things that must not get worse even if the main metric wins: load time, error rate, unsubscribes. Here purchases rose, but load time got 40% worse: do not ship as is.', duration: 13000 },
    { caption: 'Interview answer: a planned 50/50 split that comes out 53/47 on large numbers is a sample ratio mismatch. Confirm it with a chi-square test, distrust the result, and debug assignment and logging. Guardrail metrics catch harm the primary metric misses.', duration: 12000 },
  ],
  Scene,
});
