'use client';
import { Box, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   healthy people faint · sick people danger · false alarms (healthy but positive) warning
 *   the answer (posterior) accent
 */

// 1,000 people in a 50 × 20 grid. 1% are sick; the test catches 9 of the 10 and
// wrongly flags 89 of the 990 healthy people (9%).
const SICK = [37, 142, 251, 318, 466, 529, 603, 711, 845, 958];
const MISSED = 603;
type Kind = 'tp' | 'fn' | 'fp' | 'tn';
const PEOPLE: { i: number; kind: Kind }[] = [];
{
  let h = 0;
  for (let i = 0; i < 1000; i++) {
    if (SICK.includes(i)) PEOPLE.push({ i, kind: i === MISSED ? 'fn' : 'tp' });
    else {
      PEOPLE.push({ i, kind: (h * 337) % 990 < 89 ? 'fp' : 'tn' });
      h++;
    }
  }
}
// order inside the "tested positive" block: the 9 true alarms first, then the 89 false ones
const POS_RANK = new Map<number, number>();
[...PEOPLE.filter((p) => p.kind === 'tp'), ...PEOPLE.filter((p) => p.kind === 'fp')].forEach((p, r) => POS_RANK.set(p.i, r));

const GAP = 16;
const gx = (i: number) => 108 + (i % 50) * GAP;
const gy = (i: number) => 190 + Math.floor(i / 50) * GAP;
const bx = (r: number) => 110 + (r % 14) * GAP;
const by = (r: number) => 560 + Math.floor(r / 14) * GAP;

function look(kind: Kind, s: number): { tone: Tone; opacity: number; size: number } {
  const sick = kind === 'tp' || kind === 'fn';
  if (s === 0) return { tone: 'faint', opacity: 0.7, size: 11 };
  if (s === 1) return sick ? { tone: 'danger', opacity: 1, size: 14 } : { tone: 'faint', opacity: 0.5, size: 11 };
  if (s === 2) return kind === 'tp' ? { tone: 'danger', opacity: 1, size: 14 } : kind === 'fn' ? { tone: 'danger', opacity: 0.35, size: 14 } : { tone: 'faint', opacity: 0.5, size: 11 };
  if (kind === 'tp') return { tone: 'danger', opacity: 1, size: 14 };
  if (kind === 'fp') return { tone: 'warning', opacity: 1, size: 12 };
  if (kind === 'fn') return { tone: 'danger', opacity: s >= 5 ? 0.12 : 0.35, size: 14 };
  return { tone: 'faint', opacity: s >= 5 ? 0.12 : 0.5, size: 11 };
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const gathered = s >= 5;
  return (
    <>
      <SceneTitle sub="flip P(test | disease) into P(disease | test)">Bayes&apos; rule</SceneTitle>

      {PEOPLE.map((p) => {
        const l = look(p.kind, s);
        const pos = p.kind === 'tp' || p.kind === 'fp';
        const r = POS_RANK.get(p.i) ?? 0;
        const x = gathered && pos ? bx(r) : gx(p.i);
        const y = gathered && pos ? by(r) : gy(p.i);
        return <Box key={p.i} x={x} y={y} w={l.size} h={l.size} radius={l.size / 2} tone={l.tone} fill="solid" strokeWidth="hair" opacity={l.opacity} delay={gathered && pos ? 0.3 + (r % 14) * 0.02 : 0} />;
      })}

      {/* running counts */}
      <Label x={108} y={540} anchor="start" size="sm" tone="muted" show={s === 0}>1,000 people take the test</Label>
      <Label x={108} y={540} anchor="start" size="sm" tone="danger" show={s === 1}>1% are sick: 10 people</Label>
      <Label x={108} y={590} anchor="start" size="sm" tone="faint" show={s === 1} delay={0.3}>990 are healthy</Label>
      <Label x={108} y={540} anchor="start" size="sm" tone="danger" show={s >= 2 && s <= 4}>9 of the 10 sick test positive (90%)</Label>
      <Label x={108} y={590} anchor="start" size="sm" tone="warning" show={s >= 3 && s <= 4}>89 of the 990 healthy also test positive (9%)</Label>
      <Label x={108} y={650} anchor="start" size="sm" tone="accent" show={s === 4}>You test positive. How likely is it that you are sick?</Label>

      {/* the positives, gathered */}
      <Place show={gathered}>
        <Label x={110} y={530} anchor="start" size="xs" tone="muted">all 98 positive tests</Label>
      </Place>
      <Label x={400} y={570} anchor="start" size="sm" tone="danger" show={s === 5} delay={0.8}>9 are sick</Label>
      <Label x={400} y={610} anchor="start" size="sm" tone="warning" show={s === 5} delay={1}>89 are false alarms</Label>
      <Box x={760} y={600} w={330} h={110} label="9 / 98 ≈ 9%" sub="P(sick | positive)" labelSize="lg" mono tone="accent" fill="soft" glow show={s === 5} delay={1.4} />

      <Box x={640} y={575} w={580} h={70} label="P(A | B) = P(B | A) × P(A) / P(B)" labelSize="sm" mono tone="accent" fill="soft" show={s === 6} />
      <Label x={640} y={650} size="sm" mono show={s === 6} delay={0.4}>= 0.90 × 0.01 / 0.098 ≈ 0.09</Label>
      <Label x={640} y={700} size="xs" tone="muted" wrap={580} show={s === 6} delay={0.7}>
        posterior = likelihood × prior / evidence
      </Label>

      <Label x={400} y={570} anchor="start" size="sm" wrap={560} show={s === 7}>
        A second positive test, starting from 9% as the new prior:
      </Label>
      <Box x={690} y={650} w={420} h={80} label="≈ 50% sick" sub="the posterior becomes the next prior" labelSize="md" tone="accent" fill="soft" show={s === 7} delay={0.5} />

      <Label x={650} y={590} size="sm" wrap={560} show={s >= 8}>
        A classifier wants P(class | features). Bayes&apos; rule gets it from P(features | class) and the prior.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A thousand people, one test',
  steps: [
    { caption: 'Here are 1,000 people, one dot each. A disease affects **1%** of them, and a test for it catches 90% of sick people but also flags 9% of healthy ones.', duration: 9000 },
    { caption: 'The disease is rare: only **10** people are sick. The other 990 are healthy. How common something is before any test is the **prior**.', duration: 8000 },
    { caption: 'The test catches 90% of the sick: **9** true alarms, one missed. How often the evidence appears when the cause is present, P(positive | sick), is the **likelihood**.', duration: 9000 },
    { caption: 'But 9% of the 990 healthy people also test positive: about **89** false alarms, scattered through the big healthy crowd.', duration: 8000 },
    {
      caption: 'You get a positive result.',
      duration: 5000,
    },
    { caption: 'Gather everyone who tested positive: 98 people. Only 9 of them are sick. So P(sick | positive) = 9 / 98, about **9%**. The rare disease makes false alarms outnumber true ones.', checkpoint: { prompt: 'The test is 90% accurate on sick people. What is the chance that you are actually sick?', options: ['About 90%', 'About 50%', 'About 9%'], answer: 2, explanation: 'Only 9 of the 98 positive tests come from sick people. The false alarms from the large healthy group outnumber them almost ten to one.', }, duration: 11000 },
    { caption: '**Bayes\' rule** does this counting in one line: likelihood 0.9 times prior 0.01, divided by the overall chance of a positive test, 0.098. The result is the **posterior**, the updated belief.', duration: 10500 },
    { caption: 'Beliefs update step by step. Take 9% as the new prior and test again: a second positive raises the chance to about **50%**.', duration: 8000 },
    { caption: 'Interview answer: P(A | B) = P(B | A) × P(A) / P(B). Never ignore the prior: with a rare condition, false positives from the large healthy group swamp the true ones. Classifiers such as naive Bayes use the same rule.', duration: 10500 },
  ],
  Scene,
});
