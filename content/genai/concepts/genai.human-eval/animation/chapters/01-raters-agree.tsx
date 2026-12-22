'use client';
import { Box, Counter, Dim, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   answer A info · answer B warning · rater 1 and rater 2 ink rows
 *   agreement success · disagreement danger · the chance-corrected score accent
 * The votes are illustrative; agreement, chance and kappa are computed below.
 */

const R1 = 'AABABAAABA'.split('');
const R2 = 'AABBBAABBA'.split('');
const N = R1.length;
const agree = R1.filter((v, i) => v === R2[i]).length / N;
const pA = (r: readonly string[]) => r.filter((v) => v === 'A').length / N;
const chance = pA(R1) * pA(R2) + (1 - pA(R1)) * (1 - pA(R2));
const kappa = (agree - chance) / (1 - chance);
const f2 = (v: number) => v.toFixed(2);

const CX = (i: number) => 250 + i * 66;
const Y1 = 300;
const Y2 = 370;
const RUBRIC = ['correct: facts match the source', 'complete: answers every part', 'clear and polite'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const pair = s <= 2;
  const votes = s >= 3 && s <= 6;
  const showAgree = s >= 4 && s <= 6;
  const voteTone = (v: string): Tone => (v === 'A' ? 'info' : 'warning');

  return (
    <>
      <SceneTitle sub="people grade outputs; check that they agree">Human evaluation</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* one comparison */}
        <Place show={pair}>
          <Box x={500} y={190} w={760} h={56} tone="ink" fill="surface" label="Q: Summarise this refund policy" labelSize="sm" />
          <Box x={290} y={330} w={380} h={140} tone="info" fill="soft" tag={s === 2 ? 'left (model hidden)' : 'answer A'} />
          <Label x={290} y={330} size="sm" wrap={340}>
            Refunds within 30 days with a receipt.
          </Label>
          <Box x={710} y={330} w={380} h={140} tone="warning" fill="soft" tag={s === 2 ? 'right (model hidden)' : 'answer B'} delay={0.2} />
          <Label x={710} y={330} size="sm" wrap={340} delay={0.2}>
            You can return items for a full refund within 30 days if you keep the receipt.
          </Label>
          <Label x={500} y={450} size="sm" tone="accent" weight={650} show={s >= 1} delay={0.4}>
            Which answer is better?
          </Label>
        </Place>
        <Place show={s === 1}>
          <Box x={500} y={590} w={600} h={160} tone="ink" fill="surface" delay={0.6} />
          <Label x={230} y={530} anchor="start" size="sm" weight={650} delay={0.6}>
            rubric
          </Label>
          {RUBRIC.map((r, i) => (
            <Label key={r} x={230} y={570 + i * 38} anchor="start" size="sm" tone="muted" delay={0.8 + i * 0.2}>
              {`• ${r}`}
            </Label>
          ))}
        </Place>
        <Label x={500} y={560} size="sm" tone="muted" wrap={900} show={s === 2} delay={0.4}>
          blind: model names hidden · order shuffled · several raters per item
        </Label>

        {/* two raters, ten pairs */}
        <Place show={votes}>
          <Label x={500} y={215} size="sm" tone="muted">
            10 pairs, each judged by both raters
          </Label>
          <Label x={150} y={Y1} anchor="end" size="sm" weight={650}>
            rater 1
          </Label>
          <Label x={150} y={Y2} anchor="end" size="sm" weight={650}>
            rater 2
          </Label>
          {R1.map((v, i) => {
            const same = v === R2[i];
            return (
              <Place key={i}>
                <Box x={CX(i)} y={Y1} w={54} h={54} label={v} labelSize="sm" mono tone={voteTone(v)} fill="soft" delay={s === 3 ? i * 0.12 : 0} />
                <Box x={CX(i)} y={Y2} w={54} h={54} label={R2[i]} labelSize="sm" mono tone={voteTone(R2[i]!)} fill="soft" delay={s === 3 ? 0.3 + i * 0.12 : 0} />
                <Label x={CX(i)} y={Y2 + 58} size="sm" weight={700} tone={same ? 'success' : 'danger'} show={showAgree} delay={s === 4 ? 0.3 + i * 0.1 : 0}>
                  {same ? '✓' : '✗'}
                </Label>
              </Place>
            );
          })}
          <Place show={showAgree}>
            <Label x={130} y={520} anchor="start" size="sm" tone="success">
              {`observed agreement = ${Math.round(agree * N)} / ${N} =`}
            </Label>
            <Counter x={720} y={520} value={agree} format={f2} size="md" tone="success" delay={1.2} />
          </Place>
          <Place show={s >= 5}>
            <Label x={130} y={580} anchor="start" size="sm" tone="muted">
              {`chance = ${f2(pA(R1))}×${f2(pA(R2))} + ${f2(1 - pA(R1))}×${f2(1 - pA(R2))} =`}
            </Label>
            <Counter x={720} y={580} value={chance} format={f2} size="md" tone="muted" delay={0.4} />
            <Label x={130} y={645} anchor="start" size="sm" tone="accent" weight={650}>
              {`kappa = (${f2(agree)} − ${f2(chance)}) / (1 − ${f2(chance)}) =`}
            </Label>
            <Counter x={720} y={645} value={kappa} format={f2} size="md" tone="accent" delay={1} />
          </Place>
          <Label x={500} y={705} size="sm" tone="danger" wrap={860} show={s === 6} delay={0.3}>
            low kappa? discuss the ✗ items, sharpen the rubric
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={290} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>
          Human evaluation: trusted, slow, costly
        </Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="ink">
          clear rubric; blind, shuffled pairwise comparisons
        </Label>
        <Label x={90} y={435} anchor="start" size="sm" tone="success">
          several raters on the same items
        </Label>
        <Label x={90} y={485} anchor="start" size="sm" tone="accent">
          kappa = agreement beyond chance (1 perfect, 0 luck)
        </Label>
        <Label x={90} y={535} anchor="start" size="sm" tone="danger">
          low agreement → fix the rubric before trusting scores
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Raters, rubrics and agreement',
  steps: [
    { caption: 'Some quality only people can judge: is this summary faithful, clear and polite? No code check or reference answer decides it. **Human evaluation** puts the outputs in front of people.', duration: 10000 },
    { caption: 'Raters follow a **rubric**: a short written list of what to judge, each item defined. And they compare two answers side by side, **pairwise**, because people compare more consistently than they score 1 to 5.', duration: 11000 },
    { caption: 'Keep it fair: **blind**, so raters don’t know which model wrote which answer, and **shuffled**, so the left slot isn’t always the same model. Several raters judge the same items.', duration: 10000 },
    { caption: 'Two raters judge the same 10 pairs. Each box is their pick: answer A or answer B (illustrative votes).', duration: 8000 },
    { caption: 'Compare their picks item by item. They agree on 8 of 10: an **observed agreement** of 0.80.', duration: 8000 },
    {
      caption: 'But luck alone produces agreement. Rater 1 picks A 70% of the time, rater 2 50%, so they would match half the time by chance. **Cohen’s kappa** removes that: (0.80 − 0.50) ÷ (1 − 0.50) = **0.60**.',
      checkpoint: {
        prompt: 'Rater 1 picks A 70% of the time and rater 2 picks A 50% of the time. If both picked at random at those rates, how often would they agree?',
        options: ['About 20%', 'About 50%', 'About 80%'],
        answer: 1,
        explanation: 'Both pick A: 0.7 × 0.5 = 0.35. Both pick B: 0.3 × 0.5 = 0.15. Together 0.50, which kappa subtracts out.',
      },
      duration: 12500,
    },
    { caption: 'Kappa 1 is perfect agreement, 0 is no better than chance. When it is low, the rubric is unclear or the task subjective: discuss the disagreements, sharpen the definitions and grade again.', duration: 10500 },
    { caption: 'Interview answer: I use human evaluation for open-ended quality, with a clear rubric, blind and shuffled pairwise comparisons and several raters per item. I measure agreement with Cohen’s kappa and fix the rubric if it is low. It is costly, so I sample.', duration: 12000 },
  ],
  Scene,
});
