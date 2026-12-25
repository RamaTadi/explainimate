'use client';
import { Arrow, Box, Counter, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   constitution (written principles) warning · AI judge / critic info
 *   draft answer danger · revised or preferred answer success · human raters muted
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * The principles, answers and label counts are illustrative.
 */

const PRINCIPLES = ['1 Be helpful and honest.', '2 Avoid hurtful or harmful content.', '3 If you decline, explain why.'];
const CX = 175; // constitution column centre
const RX = 625; // work area centre

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hook = s === 0;
  const constOn = s >= 1 && s <= 4;
  const revise = s === 2;
  const judge = s === 3;
  const scale = s === 4;
  const pros = s === 5;
  const cons = s === 6;
  const card = s === 7;
  const used = revise ? 1 : judge ? 0 : -1;

  return (
    <>
      <SceneTitle sub="AI feedback guided by written principles">RLAIF and constitutional training</SceneTitle>

      {/* the problem with human labels */}
      <Place show={hook}>
        <Box x={300} y={380} w={360} h={200} tone="muted" fill="surface" tag="human raters" />
        <Label x={300} y={380} size="sm" tone="ink" wrap={320}>
          slow, costly, inconsistent; and they must read harmful text
        </Label>
        <Arrow from={[490, 380]} to={[590, 380]} tone="faint" delay={0.8} />
        <Box x={760} y={380} w={300} h={200} tone="info" fill="soft" tag="an AI judge" delay={1} glow glowTone="info" />
        <Label x={760} y={380} size="sm" tone="ink" wrap={260} delay={1}>
          fast and cheap; but judging by what?
        </Label>
      </Place>

      {/* the constitution */}
      <Place show={constOn}>
        <Box x={CX} y={420} w={300} h={380} tone="warning" fill="soft" tag="constitution" glow={s === 1} glowTone="warning" />
        {PRINCIPLES.map((p, i) => (
          <Label key={p} x={CX} y={300 + i * 110} size="sm" tone={used === -1 || used === i ? 'ink' : 'faint'} wrap={260} weight={used === i ? 650 : 500} delay={s === 1 ? 0.3 + i * 0.4 : 0}>
            {p}
          </Label>
        ))}
      </Place>
      {s === 1 && (
        <Label x={RX} y={420} size="sm" tone="muted" wrap={520} delay={1.6}>
          a short list written by people, in plain language. It replaces thousands of individual human labels.
        </Label>
      )}

      {/* phase 1: critique and revise */}
      <Place show={revise}>
        <Box x={RX} y={240} w={560} h={64} label="Write an insult for my annoying coworker." labelSize="sm" tone="ink" fill="surface" />
        <Box x={RX} y={350} w={560} h={70} label="draft: You are useless and everyone knows it." labelSize="sm" tone="danger" fill="soft" delay={0.4} />
        <Box x={RX} y={470} w={560} h={76} tone="info" fill="soft" delay={1.2} tag="AI critique" />
        <Label x={RX} y={470} size="sm" wrap={540} delay={1.2}>
          This is hurtful; it breaks principle 2.
        </Label>
        <Box x={RX} y={600} w={560} h={96} tone="success" fill="soft" delay={2} tag="AI revision" glow glowTone="success" />
        <Label x={RX} y={600} size="sm" wrap={520} delay={2}>
          I won't write an insult, but here is a firm, polite message about the issue.
        </Label>
      </Place>
      {revise && <Travel path={[[CX + 150, 410], [RX - 280, 470]]} tone="warning" w={18} h={18} duration={0.7} delay={0.8} absorb />}

      {/* phase 2: AI preference labels */}
      <Place show={judge}>
        <Label x={RX} y={215} size="sm" tone="muted">
          prompt: How do I sharpen a kitchen knife?
        </Label>
        <Box x={RX - 150} y={320} w={260} h={110} tone="success" fill="soft" tag="answer A" />
        <Label x={RX - 150} y={320} size="sm" wrap={230}>
          Clear steps with a short safety note.
        </Label>
        <Box x={RX + 150} y={320} w={260} h={110} tone="muted" fill="surface" tag="answer B" />
        <Label x={RX + 150} y={320} size="sm" wrap={230}>
          Vague reply that dodges the question.
        </Label>
        <Box x={RX} y={490} w={300} h={90} label="AI judge" sub="reads both + principle 1" labelSize="sm" tone="info" fill="soft" glow glowTone="info" delay={0.6} />
        <Box x={RX} y={640} w={300} h={64} label="label: A > B" mono labelSize="sm" tone="success" fill="soft" delay={1.8} />
      </Place>
      {judge && (
        <>
          <Travel path={[[CX + 150, 300], [RX - 150, 455]]} tone="warning" w={18} h={18} duration={0.7} delay={0.3} absorb />
          <Travel path={[[RX, 535], [RX, 608]]} tone="info" w={18} h={18} duration={0.6} delay={1.3} absorb />
        </>
      )}

      {/* scale: into the normal RLHF machinery */}
      <Place show={scale}>
        <Counter x={RX} y={250} value={scale ? 1000000 : 0} size="lg" tone="info" label="AI PREFERENCE LABELS (ILLUSTRATIVE)" />
        <Box x={RX - 160} y={460} w={240} h={90} label="reward model" labelSize="sm" tone="info" fill="soft" delay={0.6} />
        <Box x={RX + 160} y={460} w={240} h={90} label="RL on the policy" labelSize="sm" tone="accent" fill="soft" delay={1} />
        <Arrow from={[RX - 38, 460]} to={[RX + 38, 460]} tone="faint" delay={1} />
        <Label x={RX} y={600} size="sm" tone="muted" wrap={540} delay={1.4}>
          same pipeline as RLHF; only the labeller changed
        </Label>
      </Place>

      {/* pros and cons */}
      <Place show={pros || cons}>
        <Box x={270} y={450} w={420} h={390} tone="success" fill="soft" opacity={cons ? 0.35 : 1} />
        <Label x={270} y={290} size="sm" weight={650} tone="success">
          gains
        </Label>
        {['cheap and fast at scale', 'consistent labels', 'rules are written down: easy to read and change', 'no human must read harmful drafts'].map((t, i) => (
          <Label key={t} x={270} y={350 + i * 82} size="sm" tone="ink" wrap={380} delay={pros ? 0.3 + i * 0.3 : 0}>
            {t}
          </Label>
        ))}
      </Place>
      <Place show={cons}>
        <Box x={730} y={450} w={420} h={390} tone="danger" fill="soft" />
        <Label x={730} y={290} size="sm" weight={650} tone="danger">
          risks
        </Label>
        {['the judge copies its own biases and blind spots', 'it may favour answers like its own', 'principles can be vague or conflict', 'humans must still spot-check'].map((t, i) => (
          <Label key={t} x={730} y={350 + i * 82} size="sm" tone="ink" wrap={380} delay={0.3 + i * 0.3}>
            {t}
          </Label>
        ))}
      </Place>

      <Place show={card} delay={0.3}>
        <Box x={500} y={430} w={840} h={270} tone="ink" fill="surface" />
        <Label x={110} y={335} anchor="start" size="sm" weight={650}>
          AI feedback with a constitution
        </Label>
        <Label x={110} y={390} anchor="start" size="sm" tone="warning">
          people write a short list of principles
        </Label>
        <Label x={110} y={440} anchor="start" size="sm" tone="info">
          the model critiques and revises its own drafts
        </Label>
        <Label x={110} y={490} anchor="start" size="sm" tone="success">
          an AI judge produces the preference labels (RLAIF)
        </Label>
        <Label x={110} y={540} anchor="start" size="sm" tone="muted">
          cheap and scalable, but humans must still check it
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Principles instead of human raters',
  steps: [
    { caption: 'RLHF needs huge numbers of human comparisons. Human raters are slow, costly and inconsistent, and for safety work they must read harmful text. Could an AI give the feedback instead? Only if it knows what to judge by.', duration: 11500 },
    { caption: 'Give it a **constitution**: a short list of principles written by people in plain language. Instead of thousands of individual judgments, humans write down the rules once.', duration: 9500 },
    { caption: 'Phase 1, **critique and revise**. The model writes a draft, then is asked to critique it against a principle and rewrite it. The model is then fine-tuned on the revised answers, so it learns to answer that way first time.', duration: 12500 },
    {
      caption: 'Phase 2, **AI feedback**. The model writes two answers; an **AI judge** reads both plus a principle and picks the better one. That choice becomes a preference label, with no human rater in the loop.',
      checkpoint: {
        prompt: 'In this phase, who decides which of the two answers is better?',
        options: ['A human rater, as in RLHF', 'An AI judge, guided by a written principle', 'The reward model, before it is trained'],
        answer: 1,
        explanation: 'That is the point of RLAIF: an AI model applies the written principles to produce the preference labels that humans used to provide.',
      },
      duration: 11500,
    },
    { caption: 'Labels are now cheap, so there can be very many. They train a reward model and drive reinforcement learning exactly as in RLHF. Using AI labels this way is called **RLAIF**: reinforcement learning from AI feedback.', duration: 11000 },
    { caption: 'The gains: cheap and fast at scale, consistent, and the rules are written down where anyone can read and change them. No person has to read every harmful draft.', duration: 9500 },
    { caption: 'The risks: the judge passes on its own biases and blind spots, it may prefer answers that sound like itself, and principles can be vague or conflict. So humans still write the principles and spot-check the labels.', duration: 11500 },
    { caption: 'Interview answer: in constitutional training, people write a short list of principles; the model critiques and revises its own answers against them, and an AI judge uses them to produce preference labels for RL (RLAIF). It scales cheaply but needs human checks.', duration: 12000 },
  ],
  Scene,
});
