'use client';
import { Arrow, Box, Dim, Label, Place, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the question ink · the direct route warning · the step-by-step route info
 *   a wrong answer danger · the right answer success · reused written result accent
 * The wrong direct answer (27) is illustrative; 23 - 20 + 6 = 9.
 */

const L = 265; // left lane centre
const R = 735; // right lane centre
const LINE_X = 560;
const CH = 14.4; // width of one mono character at size sm
const STEPS_TXT = ['23 − 20 = 3', '3 + 6 = 9', 'Answer: 9'];
const LINE_Y = (i: number) => 405 + i * 70;
const TOKENS = 14;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const tradeoffs = s === 6;

  return (
    <>
      <SceneTitle sub="let the model write its working">Chain of thought</SceneTitle>

      <Dim when={final || tradeoffs} to={final ? 0.08 : 0.15}>
        <Box x={500} y={190} w={900} h={76} tone="ink" fill="surface" />
        <Label x={500} y={190} size="sm" wrap={850}>
          A café had 23 apples. It used 20 for lunch and bought 6 more. How many apples does it have?
        </Label>

        {/* direct route */}
        <Place show={s >= 1}>
          <Label x={L} y={270} size="sm" weight={650} tone="warning">
            direct
          </Label>
          <Box x={L} y={330} w={400} h={56} tone="warning" fill="soft" label="“Answer with just the number.”" labelSize="sm" />
          <Box x={L} y={450} w={130} h={80} tone="danger" fill="soft" label="27" mono labelSize="lg" delay={0.8} glow={s === 1} glowTone="danger" />
          <Label x={L + 110} y={450} size="md" tone="danger" weight={650} delay={1.2}>
            ✗
          </Label>
          <Label x={L} y={525} size="sm" tone="muted" delay={1.4}>
            plausible, but the true answer is 9
          </Label>
        </Place>
        <Place show={s >= 2}>
          <Box x={L} y={625} w={34} h={34} tone="warning" fill="solid" />
          <Label x={L} y={680} size="sm" tone="warning" wrap={400}>
            1 answer token = 1 fixed slice of work
          </Label>
        </Place>

        {/* step-by-step route */}
        <Place show={s >= 3}>
          <Label x={R} y={270} size="sm" weight={650} tone="info">
            step by step
          </Label>
          <Box x={R} y={330} w={400} h={56} tone="info" fill="soft" label="“Think step by step.”" labelSize="sm" />
        </Place>
        {STEPS_TXT.map((t, i) => (
          <Place key={t} show={s >= (i === 0 ? 3 : 4)} delay={s === 4 ? (i - 1) * 1.2 : s === 3 ? 0.8 : 0}>
            <Label x={LINE_X} y={LINE_Y(i)} anchor="start" size="sm" mono weight={i === 2 ? 650 : 500} tone={i === 2 ? 'success' : 'ink'}>
              {t}
            </Label>
          </Place>
        ))}
        <Label x={LINE_X + 190} y={LINE_Y(2)} anchor="start" size="md" tone="success" weight={650} show={s >= 4} delay={s === 4 ? 1.6 : 0}>
          ✓
        </Label>
        <Place show={s >= 4 && s <= 5} delay={s === 4 ? 1.4 : 0}>
          <Box x={LINE_X + 10.5 * CH} y={LINE_Y(0)} w={28} h={38} tone="accent" fill="none" />
          <Box x={LINE_X + 0.5 * CH} y={LINE_Y(1)} w={28} h={38} tone="accent" fill="none" />
          <Arrow from={[LINE_X + 10.5 * CH - 6, LINE_Y(0) + 20]} to={[LINE_X + 0.5 * CH + 8, LINE_Y(1) - 20]} tone="accent" />
        </Place>
        <Label x={LINE_X + 300} y={LINE_Y(1)} size="sm" tone="accent" wrap={150} show={s === 5}>
          reads the 3 it just wrote
        </Label>
        <Place show={s >= 5}>
          {Array.from({ length: TOKENS }, (_, i) => (
            <Box key={i} x={R - 6.5 * 28 + i * 28} y={625} w={22} h={34} tone="info" fill="solid" delay={i * 0.12} />
          ))}
          <Label x={R} y={680} size="sm" tone="info" wrap={420} delay={1.6}>
            every written token = one more slice of work
          </Label>
        </Place>
      </Dim>

      {/* trade-offs */}
      <Place show={tradeoffs}>
        {[
          { x: 195, t: 'more output tokens: more cost and latency', tone: 'warning' as const },
          { x: 500, t: 'steps can still be wrong, and may not be how it really decided', tone: 'danger' as const },
          { x: 805, t: 'helps multi-step problems; little gain on simple lookups', tone: 'info' as const },
        ].map((b, i) => (
          <Place key={b.x} delay={i * 0.4}>
            <Box x={b.x} y={450} w={280} h={190} tone={b.tone} fill="surface" />
            <Label x={b.x} y={450} size="sm" wrap={240}>
              {b.t}
            </Label>
          </Place>
        ))}
      </Place>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={345} anchor="start" size="sm" weight={650}>
          Chain of thought: reasoning before the answer
        </Label>
        <Label x={100} y={400} anchor="start" size="sm" tone="warning">
          each token gets the same fixed work
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="info">
          written steps = scratch paper + more total work
        </Label>
        <Label x={100} y={500} anchor="start" size="sm" tone="danger">
          cost: more tokens, more latency; steps can be wrong
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Writing the steps down',
  steps: [
    { caption: 'A two-step word problem: start with 23, take away 20, add 6. Easy for you. Let us ask a large language model (LLM) two ways.', duration: 8000 },
    { caption: 'Ask for **just the number** and the model can blurt out a plausible but wrong figure: 27 (illustrative). The true answer is 9.', duration: 9000 },
    { caption: 'Why? The model writes one token at a time, and **each token gets the same fixed amount of computation**. A direct answer must squeeze the whole two-step calculation into that one token, so it guesses.', duration: 12000 },
    { caption: 'Now add **“Think step by step.”** The model first writes the small step it can do easily: 23 − 20 = 3.', duration: 8500 },
    {
      caption: 'Next it writes 3 + 6 = 9, reusing the 3 it just wrote, and finishes with **Answer: 9**. Correct.',
      checkpoint: {
        prompt: 'The model has written “23 − 20 = 3”. What final answer will the step-by-step version reach?',
        options: ['27, the same as before', '9', '29'],
        answer: 1,
        explanation: 'The written 3 is now in the text, so the next step is just 3 + 6 = 9: two small, easy predictions instead of one big leap.',
      },
      duration: 10000,
    },
    { caption: 'This is **chain of thought**. The written steps act as **scratch paper**: later tokens read results already in the text. And every written token is one more slice of computation spent on the problem.', duration: 12500 },
    { caption: 'The trade-offs: more output tokens cost money and time; the steps can still be wrong and may not reflect how the model really decided; and it adds little to simple lookups. Ask for “Answer: …” in a fixed format so code can extract it.', duration: 13000 },
    { caption: 'Interview answer: chain of thought asks the model to write its reasoning before the answer. Each token gets fixed computation, so written steps give it scratch paper and more compute on multi-step problems, at the cost of more tokens.', duration: 11500 },
  ],
  Scene,
});
