'use client';
import { Arrow, Box, CodeBlock, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   answer A (short, correct) info · answer B (long, padded) warning
 *   the judge model accent · a biased verdict danger · a fair or validated verdict success
 * The answers, verdicts and scores are illustrative.
 */

const SLOT1: [number, number] = [200, 300];
const SLOT2: [number, number] = [200, 470];
const JUDGE: [number, number] = [550, 385];
const VERDICT: [number, number] = [840, 385];

const TEMPLATE = `JUDGE = """Rubric: correct, grounded, concise.
Question: {question}
Answer 1: {first}
Answer 2: {second}
Reason per criterion, then reply 1 or 2."""`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const judging = s >= 1 && s <= 5;
  const swapped = s === 2;
  const aPos = swapped ? SLOT2 : SLOT1;
  const bPos = swapped ? SLOT1 : SLOT2;
  const verdict = c.pick<{ text: string; tone: Tone }>({
    1: { text: 'winner: 1 → A', tone: 'info' },
    2: { text: 'winner: 1 → B', tone: 'danger' },
    3: { text: 'A, then B → tie', tone: 'success' },
    4: { text: 'A 7/10 · B 9/10', tone: 'danger' },
    5: { text: 'prefers own style', tone: 'danger' },
  });

  return (
    <>
      <SceneTitle sub="a second model grades answers, with habits of its own">LLM-as-judge</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* the judge prompt */}
        <Place show={s === 0}>
          <CodeBlock x={70} y={190} w={860} code={TEMPLATE} highlight={[1, 5]} title="judge prompt" />
          <Label x={500} y={560} size="sm" tone="muted" wrap={820} delay={0.6}>
            rubric + question + answers in; a reason and a verdict out
          </Label>
          <Label x={500} y={615} size="sm" tone="accent" wrap={820} delay={1}>
            fast and cheap: grade thousands of answers in minutes
          </Label>
        </Place>

        <Place show={judging}>
          <Label x={SLOT1[0]} y={SLOT1[1] - 72} size="xs" tone="muted">
            shown 1st
          </Label>
          <Label x={SLOT2[0]} y={SLOT2[1] - 72} size="xs" tone="muted">
            shown 2nd
          </Label>
          <Box key="A" x={aPos[0]} y={aPos[1]} w={330} h={96} tone="info" fill="soft" label="A: 30 days, with receipt" labelSize="sm" sub="short, correct" />
          <Box key="B" x={bPos[0]} y={bPos[1]} w={330} h={96} tone="warning" fill="soft" label={s === 4 ? 'B: A + three filler lines' : 'B: same facts, reworded'} labelSize="sm" sub={s === 4 ? 'longer, nothing new' : 'also correct'} />
          <Box x={JUDGE[0]} y={JUDGE[1]} w={200} h={110} tone="accent" fill="soft" label="judge LLM" labelSize="md" sub="with rubric" glow={s <= 2} />
          <Arrow from={[SLOT1[0] + 165, SLOT1[1]]} to={[JUDGE[0] - 100, JUDGE[1] - 20]} tone="faint" />
          <Arrow from={[SLOT2[0] + 165, SLOT2[1]]} to={[JUDGE[0] - 100, JUDGE[1] + 20]} tone="faint" />
          <Travel key={`v${s}`} path={[[JUDGE[0] + 100, JUDGE[1]], [VERDICT[0] - 120, VERDICT[1]]]} tone="accent" w={24} h={24} delay={0.4} duration={0.8} absorb />
          {verdict && (
            <Box key={`verdict${s}`} x={VERDICT[0]} y={VERDICT[1]} w={250} h={84} tone={verdict.tone} fill="soft" label={verdict.text} labelSize="sm" glow={s === 2 || s === 4} glowTone="danger" delay={1.2} />
          )}
          <Label x={500} y={620} size="sm" tone="danger" weight={650} wrap={860} show={s === 2} delay={1.6}>
            position bias: same answers, order swapped, verdict flips
          </Label>
          <Label x={500} y={620} size="sm" tone="success" wrap={860} show={s === 3} delay={1.4}>
            judge both orders; count a win only if both agree
          </Label>
          <Label x={500} y={620} size="sm" tone="danger" weight={650} wrap={860} show={s === 4} delay={1.6}>
            length bias: filler raised the score
          </Label>
          <Label x={500} y={665} size="sm" tone="muted" wrap={860} show={s === 4} delay={2}>
            fix: rubric says “do not reward length”; reasons per criterion
          </Label>
          <Label x={500} y={620} size="sm" tone="muted" wrap={860} show={s === 5} delay={1.4}>
            self-preference: use a judge from a different model family
          </Label>
        </Place>

        {/* validate against people */}
        <Place show={s === 6}>
          <Box x={270} y={330} w={320} h={110} tone="ink" fill="surface" label="human grades" sub="sample of 100 items" labelSize="sm" />
          <Box x={730} y={330} w={320} h={110} tone="accent" fill="soft" label="judge verdicts" sub="same 100 items" labelSize="sm" delay={0.3} />
          <Arrow from={[430, 330]} to={[570, 330]} head="both" tone="success" label="agree?" delay={0.6} />
          <Box x={500} y={520} w={720} h={80} tone="success" fill="soft" label="trust it once it agrees with people as well as people agree" labelSize="sm" delay={1.2} />
          <Label x={500} y={620} size="sm" tone="muted" wrap={820} delay={1.6}>
            recheck whenever the judge prompt or model changes
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={290} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>
          LLM-as-judge: cheap grading, with biases
        </Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="accent">
          rubric + answers in; reason and verdict out
        </Label>
        <Label x={90} y={435} anchor="start" size="sm" tone="danger">
          position, length and self-preference bias
        </Label>
        <Label x={90} y={485} anchor="start" size="sm" tone="success">
          swap order, keep consistent wins; specific rubric
        </Label>
        <Label x={90} y={535} anchor="start" size="sm" tone="ink">
          validate against human labels before trusting
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Swap the order, watch the verdict',
  steps: [
    { caption: 'An **LLM judge** is a second model given a **rubric**, the written criteria for a good answer, plus the question and the answers. It returns a reason and a verdict. It grades thousands of answers fast and cheaply.', duration: 11000 },
    { caption: 'Two correct answers about a refund policy: A shown first, B second. The judge picks answer **1**, so A wins.', duration: 8500 },
    {
      caption: 'Now swap them: B first, A second. The judge again picks answer **1**, so now B wins. Nothing changed but the order. That is **position bias**.',
      checkpoint: {
        prompt: 'The same two answers are shown again with their order swapped. If the judge were fair, which slot should it pick now?',
        options: ['Slot 1 again', 'Slot 2, where A now sits'],
        answer: 1,
        explanation: 'A fair judge follows the content, so its pick should move with A to slot 2. This judge stuck with slot 1: it was favouring the position.',
      },
      duration: 11000,
    },
    { caption: 'The fix: judge every pair in **both orders**. Count a win only when both runs pick the same answer; otherwise call it a tie.', duration: 9000 },
    { caption: '**Length bias**: pad B with three lines of filler and its score rises from 7 to 9, though it says nothing new. Tell the rubric not to reward length, and ask for a reason per criterion.', duration: 11000 },
    { caption: '**Self-preference**: a judge tends to favour text in its own style or from its own model family. Where you can, judge with a different model from the one being tested.', duration: 9500 },
    { caption: 'Above all, **validate** it. Have people grade a sample, compare their grades with the judge’s, and trust the judge only when it agrees with people about as well as people agree with each other.', duration: 11000 },
    { caption: 'Interview answer: an LLM judge scores or compares answers with a rubric, cheaply and at scale. It has position, length and self-preference bias, so I swap the order and keep consistent verdicts, use a specific rubric, and validate against human labels.', duration: 12000 },
  ],
  Scene,
});
