'use client';
import { Fragment } from 'react';
import { Box, Label, Meter, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   misclassified examples muted · biggest bucket / next fix accent · ceiling success
 *   training error info · validation error warning · production-only problems danger
 * Illustrative fraud model with 12% validation error; 100 sampled mistakes, one card = 5 examples.
 */

const ERR = 12;
const BUCKETS = [
  { id: 'new', label: 'new customers, no history', n: 40 },
  { id: 'fx', label: 'foreign-currency payments', n: 25 },
  { id: 'other', label: 'other', n: 15 },
  { id: 'tiny', label: 'tiny test payments', n: 10 },
  { id: 'label', label: 'wrong labels', n: 10 },
];
const PER_CARD = 5;
// card k belongs to bucket CARD_BUCKET[k]; shuffled so the pile is mixed
const CARD_BUCKET = [0, 1, 0, 3, 2, 0, 4, 1, 0, 2, 1, 0, 3, 0, 4, 1, 2, 0, 1, 0];
const slotOf = CARD_BUCKET.map((b, k) => CARD_BUCKET.slice(0, k).filter((x) => x === b).length);

const PILE = (k: number): [number, number] => [100 + (k % 4) * 62, 250 + Math.floor(k / 4) * 74];
const BKX = 480;
const bky = (b: number) => 230 + b * 92;
const slot = (b: number, i: number): [number, number] => [BKX + 30 + i * 46, bky(b) + 18];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const pile = s === 2;
  const sorted = s >= 3 && s <= 5;

  return (
    <>
      <SceneTitle sub="count the causes before you choose a fix">Error analysis</SceneTitle>

      {/* step 0: guessing */}
      <Box x={500} y={240} w={420} h={90} fill="soft" tone="warning" label={`validation error: ${ERR}%`} show={s === 0} />
      {['bigger model?', 'more data?', 'new features?'].map((g, i) => (
        <Box key={g} x={220 + i * 280} y={450} w={240} h={80} fill="none" dashed tone="muted" label={g} labelSize="sm" show={s === 0} delay={0.5 + i * 0.3} />
      ))}

      {/* step 1: bias or variance? */}
      <Meter x={250} y={300} w={500} value={11 / 30} tone="info" label="training error" valueLabel="11%" show={s === 1} />
      <Meter x={250} y={390} w={500} value={ERR / 30} tone="warning" label="validation error" valueLabel={`${ERR}%`} show={s === 1} delay={0.3} />
      <Label x={500} y={490} size="sm" tone="accent" wrap={700} show={s === 1} delay={0.9}>
        both high, small gap → high bias: more data alone will not help
      </Label>

      {/* the pile of mistakes, then travelling into buckets */}
      {CARD_BUCKET.map((b, k) => {
        const [x, y] = PILE(k);
        return <Box key={`pile${k}`} x={x} y={y} w={48} h={60} radius={6} fill="soft" tone="muted" label="✕" labelSize="sm" show={pile} delay={k * 0.04} />;
      })}
      <Label x={193} y={650} size="sm" tone="muted" wrap={320} show={pile} delay={0.8}>
        100 misclassified validation examples (1 card = 5)
      </Label>
      {CARD_BUCKET.map((b, k) => (
        <Travel key={`fly${k}`} path={[PILE(k), slot(b, slotOf[k]!)]} tone="muted" w={36} h={30} duration={0.8} delay={0.2 + k * 0.14} show={s === 3} />
      ))}

      {/* buckets */}
      {BUCKETS.map((bk, b) => {
        const tone: Tone = s >= 4 && b === 0 ? 'accent' : 'muted';
        return (
          <Fragment key={bk.id}>
            <Label x={BKX} y={bky(b) - 20} anchor="start" size="sm" tone={tone === 'accent' ? 'accent' : 'ink'} show={sorted}>
              {bk.label}
            </Label>
            {Array.from({ length: bk.n / PER_CARD }, (_, i) => (
              <Box key={i} x={slot(b, i)[0]} y={slot(b, i)[1]} w={36} h={30} radius={5} fill="soft" tone={tone} show={sorted && s >= 4} />
            ))}
            <Label x={BKX + 30 + (bk.n / PER_CARD) * 46} y={bky(b) + 18} anchor="start" size="sm" mono tone={tone === 'accent' ? 'accent' : 'muted'} show={sorted} delay={s === 3 ? 3.2 : 0}>
              {`${bk.n}%`}
            </Label>
          </Fragment>
        );
      })}
      <Label x={200} y={380} size="sm" tone="muted" wrap={300} show={s === 3} delay={0.2}>
        read each one, tag its cause
      </Label>

      {/* step 5: the ceiling */}
      <Label x={200} y={300} size="sm" tone="success" wrap={320} show={s === 5}>
        {`fix every new-customer error: ${ERR}% → ${(ERR * (1 - 0.4)).toFixed(1)}% at best`}
      </Label>
      <Label x={200} y={460} size="sm" tone="muted" wrap={320} show={s === 5} delay={0.4}>
        {`fix every wrong label: ${ERR}% → ${(ERR * (1 - 0.1)).toFixed(1)}% at best`}
      </Label>

      {/* step 6: offline vs production */}
      <Box x={280} y={380} w={400} h={300} fill="soft" tone="info" show={s === 6} />
      <Label x={280} y={275} size="sm" weight={650} tone="info" show={s === 6}>
        offline mistakes
      </Label>
      <Label x={280} y={390} size="sm" wrap={340} lineHeight={1.5} show={s === 6}>
        {'new customers\nforeign currency\nother'}
      </Label>
      <Box x={720} y={380} w={400} h={300} fill="soft" tone="danger" show={s === 6} delay={0.3} />
      <Label x={720} y={275} size="sm" weight={650} tone="danger" show={s === 6} delay={0.3}>
        production mistakes
      </Label>
      <Label x={720} y={390} size="sm" wrap={340} lineHeight={1.5} show={s === 6} delay={0.3}>
        {'new customers\nforeign currency\nNEW: one feature always empty'}
      </Label>
      <Label x={500} y={600} size="sm" tone="danger" wrap={820} show={s === 6} delay={0.9}>
        a bucket that only appears live → training and live data differ
      </Label>

      <Box x={500} y={380} w={820} h={200} fill="soft" tone="accent" show={final} />
      <Label x={500} y={335} size="md" wrap={760} show={final}>
        Diagnose, read the mistakes, count the causes
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Fix the biggest bucket first; its share caps the gain.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Sort the mistakes, fix the biggest pile',
  steps: [
    { caption: 'A fraud model has **12% validation error**, and the team starts guessing: a bigger model? More data? New features? Each guess can cost weeks. Error analysis replaces guessing with counting.', duration: 9500 },
    { caption: 'First, two numbers. Training error 11%, validation error 12%: both high, small gap. That is **high bias**: the model is too simple for the problem, so more data alone will not help.', duration: 10500 },
    { caption: 'Next, take a sample of about **100 misclassified** validation examples. Each card here stands for 5 of them.', duration: 7500 },
    { caption: 'Read each mistake and tag **why** it went wrong. Then put it in a bucket with the others that failed for the same reason.', duration: 10000 },
    {
      caption: 'Count the buckets. **40%** of the mistakes are new customers with no history: the model has nothing to judge them by. That is where to work first, perhaps with features about a new customer’s device and first payments.',
      checkpoint: {
        prompt: 'Which problem should the team work on first?',
        options: ['Wrong labels, because label noise is always the root cause', 'New customers with no history, the biggest bucket', 'Whatever is quickest to code'],
        answer: 1,
        explanation: 'The biggest bucket holds the most errors, so fixing it has the most room to lower the error. Count first, then choose.',
      },
      duration: 12000,
    },
    { caption: 'A bucket’s share is also a **ceiling**. Fixing every new-customer error can at best take error from 12% to 7.2%. Cleaning every wrong label gains at most 1.2 points. Fix, re-measure, and repeat: the buckets change after each fix.', duration: 12500 },
    { caption: '**Good offline, bad in production?** Do the same on live mistakes and compare. A bucket that only appears in production means live data differs from training data: drift, a feature computed differently when serving, or leakage that inflated the offline score.', duration: 13000 },
    { caption: 'Interview answer: first compare training and validation error to tell bias from variance. Then read about 100 mistakes, tag each with a cause and count. Fix the biggest bucket first; its share caps the gain.', duration: 10500 },
  ],
  Scene,
});
