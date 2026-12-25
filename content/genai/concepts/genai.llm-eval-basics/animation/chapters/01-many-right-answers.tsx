'use client';
import { Arrow, Box, Dim, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   questions ink · model version 1 info · model version 2 accent
 *   a grade of "right" success · a grade of "wrong" danger · a second run warning
 * The questions and answers are illustrative.
 */

const COL_Q = 150;
const COL_V1 = 460;
const COL_V2 = 800;
const ROW = (i: number) => 260 + i * 112;

const ROWS = [
  { q: 'Refund window?', v1: 'Refunds are allowed within 30 days.', v2: 'You have a month to get your money back.' },
  { q: 'Summarise the ticket', v1: 'Customer cannot log in after a reset.', v2: 'User locked out; reset failed.' },
  { q: 'Write a polite reply', v1: 'Sorry! We have reset your account.', v2: 'We apologise. Your account is fixed.' },
];

const SIDES = ['correct', 'grounded', 'helpful', 'safe', 'format', 'tone'];
const TOOLS = [
  { t: 'code checks', s: 'JSON valid, tests pass' },
  { t: 'reference metrics', s: 'word overlap' },
  { t: 'human raters', s: 'rubric, trusted' },
  { t: 'LLM judge', s: 'fast, verify first' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const grid = c.during(1, 6);
  const exact = s === 2;
  const rerun = s === 4;

  return (
    <>
      <SceneTitle sub="free text has no single right answer">Why evaluating LLMs is hard</SceneTitle>

      {/* the easy case: a classifier */}
      <Place show={s === 0}>
        <Box x={230} y={330} w={260} h={80} label="email #17" labelSize="sm" tone="ink" />
        <Arrow from={[360, 330]} to={[500, 330]} tone="faint" />
        <Box x={620} y={290} w={220} h={64} label="predicted: spam" labelSize="sm" tone="info" fill="soft" />
        <Box x={620} y={380} w={220} h={64} label="true label: spam" labelSize="sm" tone="ink" delay={0.4} />
        <Label x={820} y={335} size="lg" tone="success" weight={700} delay={0.9}>
          ✓
        </Label>
        <Label x={500} y={540} size="sm" tone="muted" wrap={760} delay={1.2}>
          one input, one right label: accuracy = right ÷ total
        </Label>
      </Place>

      <Dim when={final} to={0.08}>
        <Place show={grid}>
          <Label x={COL_Q} y={190} size="sm" tone="muted">
            question
          </Label>
          <Label x={COL_V1} y={190} size="sm" tone="info" weight={650}>
            version 1
          </Label>
          <Label x={COL_V2} y={190} size="sm" tone="accent" weight={650}>
            version 2
          </Label>
          {ROWS.map((r, i) => {
            const hidden = (exact || rerun) && i > 0;
            const v2Text = rerun && i === 0 ? 'Refunds: up to 30 days after you buy.' : r.v2;
            const grade = (ok: boolean): Tone => (ok ? 'success' : 'danger');
            return (
              <Place key={r.q} show={!hidden}>
                <Box x={COL_Q} y={ROW(i)} w={240} h={92} tone="ink" />
                <Label x={COL_Q} y={ROW(i)} size="sm" wrap={210}>
                  {r.q}
                </Label>
                <Box x={COL_V1} y={ROW(i)} w={320} h={92} tone="info" fill="soft" />
                <Label x={COL_V1} y={ROW(i)} size="sm" wrap={290}>
                  {r.v1}
                </Label>
                <Box key={`v2-${rerun && i === 0 ? 'b' : 'a'}`} x={COL_V2} y={ROW(i)} w={320} h={92} tone={rerun && i === 0 ? 'warning' : 'accent'} fill="soft" glow={rerun && i === 0} glowTone="warning" />
                <Label key={`t-${v2Text}`} x={COL_V2} y={ROW(i)} size="sm" wrap={290}>
                  {v2Text}
                </Label>
                {exact && i === 0 && (
                  <>
                    <Label x={COL_V1} y={ROW(i) + 72} size="sm" tone={grade(false)} weight={700} delay={0.8}>
                      ✗ no match
                    </Label>
                    <Label x={COL_V2} y={ROW(i) + 72} size="sm" tone={grade(false)} weight={700} delay={1}>
                      ✗ no match
                    </Label>
                  </>
                )}
              </Place>
            );
          })}

          <Place show={exact}>
            <Box x={COL_Q} y={ROW(1) + 10} w={260} h={64} tone="success" fill="soft" label="reference: 30 days" labelSize="sm" delay={0.3} />
            <Label x={630} y={ROW(1) + 60} size="sm" tone="danger" wrap={620} delay={1.3}>
              exact match marks both wrong, yet both are right
            </Label>
          </Place>

          <Place show={rerun}>
            <Label x={630} y={ROW(0) + 80} size="sm" tone="warning" wrap={620} delay={0.6}>
              same prompt, run again: different words
            </Label>
          </Place>

          {/* quality has several sides */}
          <Place show={s === 3}>
            {SIDES.map((t, i) => (
              <Box key={t} x={130 + i * 148} y={640} w={132} h={52} label={t} labelSize="sm" tone="ink" fill="surface" delay={0.2 + i * 0.15} />
            ))}
            <Label x={500} y={588} size="sm" tone="muted" delay={0.1}>
              every answer is graded on several sides at once
            </Label>
          </Place>

          {/* four ways to grade */}
          <Place show={s >= 5}>
            {TOOLS.map((t, i) => (
              <Box key={t.t} x={140 + i * 240} y={640} w={220} h={78} label={t.t} sub={t.s} labelSize="sm" tone={i === 0 ? 'success' : 'ink'} fill="surface" delay={0.2 + i * 0.2} />
            ))}
          </Place>
          <Place show={s === 6}>
            <Label x={500} y={572} size="sm" tone="accent" weight={650} wrap={860}>
              define good → test set → mix of graders → rerun
            </Label>
          </Place>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={290} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>
          Why LLM evaluation is hard
        </Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="danger">
          many right answers, so exact match fails
        </Label>
        <Label x={90} y={435} anchor="start" size="sm" tone="ink">
          several sides of quality; outputs vary per run
        </Label>
        <Label x={90} y={485} anchor="start" size="sm" tone="success">
          code checks + metrics + humans + LLM judge
        </Label>
        <Label x={90} y={535} anchor="start" size="sm" tone="accent">
          on a fixed test set, rerun after every change
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Many right answers, no single label',
  steps: [
    { caption: 'The easy case first. A spam **classifier** outputs one label per email. Compare it with the true label, count the matches, and you have **accuracy**: one input, one right answer.', duration: 9500 },
    { caption: 'Now an LLM app. Two versions answer the same three questions in free text. Which version is better? There is no label column to compare against.', duration: 9000 },
    {
      caption: 'Try the classifier trick: compare each answer with a written **reference**, “30 days”, and require an **exact match**. Both answers fail, yet both are right.',
      checkpoint: {
        prompt: 'The reference answer is “30 days”. Version 2 says “You have a month to get your money back.” What does an exact-match check say?',
        options: ['Correct', 'Wrong, even though the meaning is right', 'Half correct'],
        answer: 1,
        explanation: 'Exact match compares strings, not meaning. Any rewording fails, so it punishes good answers.',
      },
      duration: 10500,
    },
    { caption: 'Second problem: quality has **several sides**. An answer can be correct but rude, helpful but unsafe, or right but in the wrong format. One number hides which side failed.', duration: 10000 },
    { caption: 'Third: outputs **vary**. Run the same prompt again and sampling picks different words. One try per question proves little, so you test many questions, sometimes several runs each.', duration: 10000 },
    { caption: 'So you grade with a mix: **code checks** where a program can decide, **reference metrics** where wording is fixed, **human raters** with a rubric, and an **LLM judge** that is checked against humans first.', duration: 11000 },
    { caption: 'The recipe: write down what “good” means for this app, keep a **fixed test set**, grade it with the right mix, and rerun it after every prompt or model change.', duration: 9500 },
    { caption: 'Interview answer: LLM output is open-ended, so many answers are right, quality has several sides and outputs vary. I define good, build a test set, and combine code checks, metrics, human rubric grading and a validated LLM judge.', duration: 11500 },
  ],
  Scene,
});
