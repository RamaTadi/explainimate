'use client';
import { Box, Label, Meter, Place, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   words in flight accent · the spam class warning · the not-spam class info
 *   the verdict success · the zero-count problem danger
 */

// Illustrative counts from training emails.
const WORDS = [
  { w: 'free', spam: 0.2, ham: 0.02 },
  { w: 'money', spam: 0.1, ham: 0.03 },
  { w: 'tomorrow', spam: 0.02, ham: 0.05 },
];
const PRIOR = { spam: 0.4, ham: 0.6 };
const fmt = (v: number) => (v >= 0.001 ? String(Number(v.toPrecision(2))) : v.toFixed(6).replace(/0+$/, ''));

// running products after the prior (0) and after each word (1..3)
const RUN = [0, 1, 2, 3].map((n) => {
  const used = WORDS.slice(0, n);
  const spam = used.reduce((p, x) => p * x.spam, PRIOR.spam);
  const ham = used.reduce((p, x) => p * x.ham, PRIOR.ham);
  return { spam, ham, share: spam / (spam + ham) };
});

const WX = [330, 520, 710];
const FX = [140, 320, 500, 680, 860];
const SPAM_Y = 362;
const HAM_Y = 557;
// how many words have been multiplied in, per step
const USED: Record<number, number> = { 0: -1, 1: 0, 3: 1, 4: 2, 5: 2, 6: 3 };

function Lane({ y, cls, used }: { y: number; cls: 'spam' | 'ham'; used: number }) {
  const tone = cls === 'spam' ? 'warning' : 'info';
  const run = RUN[Math.max(0, used)]!;
  return (
    <>
      <Box x={FX[0]!} y={y} w={150} h={70} label={`${PRIOR[cls]}`} sub="prior" labelSize="sm" mono tone={tone} fill="soft" show={used >= 0} />
      {WORDS.map((x, i) => (
        <Box key={x.w} x={FX[i + 1]!} y={y} w={150} h={70} label={`× ${x[cls]}`} sub={`P(${x.w} | ·)`} labelSize="sm" mono tone={tone} fill="surface" show={used > i} delay={1.4} />
      ))}
      <Label x={FX[4]!} y={y - 52} size="xs" tone="faint" show={used >= 0}>score so far</Label>
      <Box x={FX[4]!} y={y} w={170} h={70} label={fmt(cls === 'spam' ? run.spam : run.ham)} labelSize="sm" mono tone={tone} fill="solid" show={used >= 0} delay={used > 0 ? 1.6 : 0} />
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const used = c.pick(USED);
  const table = s === 2;
  const card = s === 8;
  const lanesDim = table || card;
  const run = RUN[Math.max(0, used)]!;
  const from = (i: number): Point => [WX[i]!, 205];
  return (
    <>
      <SceneTitle sub="multiply one factor per word, compare the classes">Naive Bayes</SceneTitle>

      {/* the message */}
      {WORDS.map((x, i) => (
        <Box key={x.w} x={WX[i]!} y={185} w={170} h={52} label={x.w} labelSize="sm" mono tone={used > i || (s === 5 && i === 2) ? 'accent' : 'ink'} fill="surface" glow={s === 5 && i === 2} />
      ))}
      <Label x={140} y={185} size="xs" tone="faint">message</Label>

      <Swimlane x={40} y={250} w={920} h={180} title="spam" tone="warning" dim={lanesDim} active={s === 6 || s === 7} />
      <Swimlane x={40} y={445} w={920} h={180} title="not spam" tone="info" dim={lanesDim} />
      <Place opacity={lanesDim ? 0.15 : 1}>
        <Lane y={SPAM_Y} cls="spam" used={table ? -1 : used} />
        <Lane y={HAM_Y} cls="ham" used={table ? -1 : used} />
      </Place>

      {/* each word travels into both classes when it is used */}
      {[1, 2, 3].map((n) =>
        used === n && s !== 5 ? (
          <Place key={`w${n}`}>
            <Travel key={`ws${s}`} path={[from(n - 1), [from(n - 1)[0], 250], [FX[n]!, 327]]} tone="accent" w={18} h={18} duration={1.2} delay={0.2} absorb />
            <Travel key={`wh${s}`} path={[from(n - 1), [from(n - 1)[0], 250], [FX[n]! - 100, 445], [FX[n]!, 522]]} tone="accent" w={18} h={18} duration={1.4} delay={0.2} absorb />
          </Place>
        ) : null,
      )}

      {/* step 2: per-word likelihoods learned by counting */}
      <Table
        x={200}
        y={290}
        columns={['word', 'in spam', 'in not spam']}
        colW={[200, 200, 200]}
        rowH={58}
        rows={WORDS.map((x) => [x.w, x.spam, x.ham])}
        highlightCols={{ 1: 'warning', 2: 'info' }}
        show={table}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={760} show={table} delay={0.4}>
        how often each word shows up in each class of training email (illustrative)
      </Label>

      {/* P(spam | message) */}
      <Meter x={140} y={690} w={720} h={20} value={run.share} tone="warning" label="P(spam | message)" valueLabel={`${Math.round(run.share * 100)}%`} delay={used > 0 ? 1.8 : 0.3} show={s >= 1 && !card} />

      <Box x={840} y={185} w={200} h={52} label="spam" labelSize="sm" tone="success" fill="soft" glow show={s === 7} delay={0.3} />

      {/* step 8: two practical fixes */}
      <Place show={card} delay={0.2}>
        <Box x={500} y={440} w={820} h={300} tone="ink" fill="surface" />
        <Label x={120} y={340} anchor="start" size="sm" tone="danger" weight={650}>A word never seen in spam: × 0 wipes out the score</Label>
        <Label x={120} y={390} anchor="start" size="sm" tone="success">fix: smoothing, add 1 to every word count</Label>
        <Label x={120} y={470} anchor="start" size="sm" tone="danger" weight={650}>Hundreds of tiny factors: the product underflows to 0</Label>
        <Label x={120} y={520} anchor="start" size="sm" tone="success">fix: add log-probabilities instead of multiplying</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'One word at a time',
  steps: [
    { caption: 'Is the email "free money tomorrow" spam? **Naive Bayes** uses Bayes\' rule: score each class by its prior times the likelihood of the words in that class, then compare the two scores.', duration: 9500 },
    { caption: 'Start with the **priors**: 40% of training emails were spam and 60% were not. Before reading a single word, the email is 40% likely to be spam.', duration: 8500 },
    { caption: 'Next we need P(these words | spam). This exact email never appeared before, so the model makes the **naive** assumption: words are independent once you know the class. Then each word gets its own likelihood, learned by counting.', duration: 11000 },
    { caption: '"free" is ten times more common in spam: multiply the spam score by 0.20 and the not-spam score by 0.02. Spam jumps from 40% to 87%.', duration: 9000 },
    { caption: '"money" also favours spam, 0.10 against 0.03. Spam rises to 96%.', duration: 7000 },
    {
      caption: '"tomorrow" is more common in normal mail: 0.02 in spam against 0.05 in not spam.',
      duration: 6500,
    },
    { caption: 'The spam score shrinks more than the other one, so spam falls back to **90%**. Every word nudges the running products; none decides alone.', checkpoint: { prompt: 'What happens to P(spam) when "tomorrow" is multiplied in?', options: ['It drops a little but stays high', 'It flips to not spam', 'Nothing, one word cannot matter'], answer: 0, explanation: 'The spam score is multiplied by 0.02 and the not-spam score by 0.05: a factor 2.5 against spam, but spam was ahead by more than 20 to 1.', }, duration: 8500 },
    { caption: 'The bigger product wins: **spam**. Dividing each product by their sum gives 90%; the evidence P(words) in Bayes\' rule is the same for both classes, so it cancels.', duration: 9000 },
    { caption: 'Two practical fixes. A word never seen in a class would multiply by zero, so add a small count to every word (**smoothing**). And sum log-probabilities, because a product of hundreds of tiny numbers underflows.', duration: 10500 },
    { caption: 'Interview answer: naive Bayes multiplies each class\'s prior by the likelihood of every feature in that class and picks the larger product. It is naive because it assumes features are independent given the class. Wrong, but fast and good for text.', duration: 10500 },
  ],
  Scene,
});
