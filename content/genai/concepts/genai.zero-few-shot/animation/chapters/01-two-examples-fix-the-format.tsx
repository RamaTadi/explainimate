'use client';
import { Box, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the instruction / real input ink · examples (shots) accent · model replies info
 *   inconsistent format danger · consistent answer success · trade-offs warning
 * Replies are illustrative of typical model behaviour.
 */

const PX = 330; // prompt panel centre
const PW = 600;
const ROW = (i: number) => 250 + i * 80;
const OX = 820;

const ZERO_REPLIES = ['The sentiment is negative.', 'Negative. The customer is unhappy.', 'NEGATIVE 😞'];
const EXAMPLES = [
  { input: 'Love the screen', label: 'positive' },
  { input: 'Arrived broken', label: 'negative' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const zero = s <= 1;
  const few = s >= 2 && s <= 4;

  return (
    <>
      <SceneTitle sub="a shot = a worked example in the prompt">Zero-shot and few-shot</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* zero-shot prompt */}
        <Place show={zero}>
          <Box x={PX} y={300} w={PW} h={130} tone="ink" fill="soft" tag="zero-shot prompt: no examples" />
          <Label x={PX - PW / 2 + 20} y={300} anchor="start" size="sm" wrap={PW - 40}>
            Classify the sentiment of this review: The battery died in a day.
          </Label>
        </Place>
        <Place show={s === 1}>
          {ZERO_REPLIES.map((r, i) => (
            <Place key={r} delay={0.4 + i * 0.6}>
              <Travel path={[[PX + PW / 2, 300], [655, 220 + i * 120]]} tone="info" w={22} h={22} duration={0.5} absorb />
              <Box x={OX} y={220 + i * 120} w={300} h={90} tone="danger" fill="soft" tag={`run ${i + 1}`} />
              <Label x={OX - 135} y={220 + i * 120} anchor="start" size="sm" wrap={270}>
                {r}
              </Label>
            </Place>
          ))}
          <Label x={500} y={600} size="sm" tone="danger" wrap={880} delay={2.4}>
            right meaning, different format every time: code cannot match it to a label
          </Label>
        </Place>

        {/* few-shot prompt */}
        <Place show={few || s === 5}>
          <Box x={PX} y={330} w={PW} h={290} tone="ink" fill="none" tag="few-shot prompt: two examples" />
          {EXAMPLES.map((e, i) => (
            <Place key={e.input} delay={s === 2 ? 0.3 + i * 0.4 : 0}>
              <Box x={PX} y={ROW(i)} w={PW - 40} h={62} tone="accent" fill="soft" glow={s === 4} glowTone="accent" />
              <Label x={PX - PW / 2 + 40} y={ROW(i)} anchor="start" size="sm" mono>
                {`Review: ${e.input} ->`}
              </Label>
              <Label x={PX + PW / 2 - 40} y={ROW(i)} anchor="end" size="sm" mono weight={650} tone="accent">
                {e.label}
              </Label>
            </Place>
          ))}
          <Box x={PX} y={ROW(2)} w={PW - 40} h={62} tone="ink" fill="soft" />
          <Label x={PX - PW / 2 + 40} y={ROW(2)} anchor="start" size="sm" mono>
            Review: The battery died in a day -&gt;
          </Label>
          <Label x={650} y={(ROW(0) + ROW(1)) / 2} anchor="start" size="sm" tone="accent" weight={650} show={s === 2} delay={1.2}>
            ← the shots
          </Label>
        </Place>
        <Place show={s >= 3 && s <= 4}>
          <Travel path={[[PX + PW / 2, ROW(2)], [670, ROW(2)]]} tone="info" w={22} h={22} duration={0.5} absorb />
          <Box x={OX} y={ROW(2)} w={260} h={70} tone="success" fill="soft" label="negative" labelSize="md" mono glow={s === 3} glowTone="success" delay={0.4} />
          <Label x={OX} y={ROW(2) + 70} size="sm" tone="success" delay={0.8}>
            every run: one lowercase word
          </Label>
        </Place>
        <Label x={OX} y={ROW(0) + 20} size="sm" tone="accent" wrap={290} show={s === 4} delay={0.4}>
          the pattern: review, arrow, one lowercase label. The model continues it.
        </Label>

        {/* choosing examples */}
        <Place show={s === 5}>
          {[
            ['look like real inputs', 'and cover every label'],
            ['identical format', 'in every example'],
            ['mix the order', 'the model copies quirks'],
          ].map(([a, b], i) => (
            <Place key={a} delay={0.3 + i * 0.4}>
              <Box x={OX} y={230 + i * 130} w={300} h={104} tone="accent" fill="soft" />
              <Label x={OX} y={215 + i * 130} size="sm" weight={650}>
                {a}
              </Label>
              <Label x={OX} y={250 + i * 130} size="xs" tone="muted">
                {b}
              </Label>
            </Place>
          ))}
        </Place>

        {/* trade-offs */}
        <Place show={s === 6}>
          <Box x={280} y={390} w={400} h={220} tone="warning" fill="soft" />
          <Label x={280} y={320} size="sm" weight={650} tone="warning">
            cost
          </Label>
          <Label x={280} y={410} size="sm" wrap={340}>
            examples are sent on every call: more tokens, more delay
          </Label>
          <Box x={720} y={390} w={400} h={220} tone="success" fill="soft" delay={0.5} />
          <Label x={720} y={320} size="sm" weight={650} tone="success" delay={0.5}>
            rule of thumb
          </Label>
          <Label x={720} y={410} size="sm" wrap={340} delay={0.5}>
            start zero-shot; add 2–5 examples when the format wobbles, then test
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={280} tone="ink" fill="surface" />
        <Label x={90} y={340} anchor="start" size="sm" weight={650}>
          zero-shot: instruction only
        </Label>
        <Label x={90} y={395} anchor="start" size="sm" tone="accent">
          few-shot: a few input → output examples first
        </Label>
        <Label x={90} y={450} anchor="start" size="sm" tone="success">
          the model continues the pattern: format, labels, style
        </Label>
        <Label x={90} y={505} anchor="start" size="sm" tone="warning">
          costs tokens every call: start zero-shot
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Two examples fix the format',
  steps: [
    { caption: 'A **shot** is a worked example: an input with its correct output. A **zero-shot** prompt has none, only the instruction: classify the sentiment of this review.', duration: 9000 },
    { caption: 'The large language model (LLM) gets the meaning right, but the format changes from run to run: a sentence, a sentence with a reason, capitals and an emoji (illustrative replies). Code cannot match that to a label.', duration: 11500 },
    { caption: 'A **few-shot** prompt puts two examples first: “Love the screen” → positive, “Arrived broken” → negative. Then the real review, ending at the arrow.', duration: 10000 },
    {
      caption: 'The reply is `negative`: one lowercase word, exactly like the examples, on every run.',
      checkpoint: {
        prompt: 'After two examples that each end in one lowercase word, what does the model most likely write for “The battery died in a day ->”?',
        options: ['A full sentence explaining the sentiment', '“negative”, one lowercase word', '“NEGATIVE 😞”'],
        answer: 1,
        explanation: 'The model predicts the next tokens by continuing the text. The examples set up a pattern, and the most likely continuation is one more lowercase label.',
      },
      duration: 9500,
    },
    { caption: 'Why: the model continues the text it is given. The examples set a **pattern**, review, arrow, one lowercase label, and the most natural next tokens follow it. Examples pin down format, labels and style better than a description.', duration: 12000 },
    { caption: 'Choosing examples: make them look like **real inputs** and cover every label, keep the format **identical**, and mix the order, because the model copies quirks. Mostly “positive” examples make it lean positive.', duration: 12000 },
    { caption: 'The trade-off: examples are sent on **every call**, so they add tokens, cost and delay, and they teach format, not new facts. Start zero-shot; add two to five examples when the format wobbles, then test.', duration: 11500 },
    { caption: 'Interview answer: zero-shot gives only the instruction; few-shot adds a few input-output examples. The model continues the pattern, so examples fix format, labels and style. They cost tokens every call, so start zero-shot.', duration: 11500 },
  ],
  Scene,
});
