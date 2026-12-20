'use client';
import { Arrow, BarChart, Box, Dim, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the model's probabilities info · the grammar state machine accent
 *   allowed / valid output success · masked (forbidden) tokens danger
 *   limits of the guarantee warning
 * Logits are illustrative; probabilities are softmax(logits) with forbidden logits set to minus infinity.
 */

const softmax = (z: number[]) => {
  const e = z.map((v) => (v === -Infinity ? 0 : Math.exp(v)));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / sum);
};

const STEP1 = { tokens: ['"yes"', 'true', 'Sure', 'false', '}'], logits: [1.5, 1.2, 0.6, 0.3, -0.5], allowed: [1, 3] };
const STEP2 = { tokens: ['}', ',', '"why"', 'and', '.'], logits: [0.4, 1.1, 0.8, 0.2, -0.3], allowed: [0] };

const STATES = ['{', '"ok"', ':', 'true | false', '}'];
const SX = (i: number) => 110 + i * 195;
const SW = (i: number) => (i === 3 ? 190 : 120);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;

  const d = s >= 5 ? STEP2 : STEP1;
  const masked = (s >= 3 && s <= 4) || s === 5;
  const z = masked ? d.logits.map((v, i) => (d.allowed.includes(i) ? v : -Infinity)) : d.logits;
  const p = softmax(z);
  const toneOf = (i: number): Tone => (s >= 2 && s <= 5 ? (d.allowed.includes(i) ? 'success' : 'danger') : 'info');

  const state = c.pick<number>({ 0: 3, 4: 4, 6: 5 });
  const output = c.pick<string>({ 0: '{"ok": ', 4: '{"ok": true', 5: '{"ok": true}' });

  return (
    <>
      <SceneTitle sub="only tokens that fit the format can be drawn">Constrained decoding</SceneTitle>

      <Dim when={final} to={0.08}>
        <Dim when={s === 6} to={0.3}>
          {/* the grammar as a state machine */}
          <Label x={40} y={160} anchor="start" size="xs" tone="accent">
            grammar (state machine): where are we in the format?
          </Label>
          {STATES.map((st, i) => (
            <Place key={st}>
              <Box x={SX(i)} y={215} w={SW(i)} h={52} label={st} labelSize="sm" mono tone={i === state ? 'accent' : i < state ? 'success' : 'muted'} fill="soft" glow={i === state && s >= 2 && s <= 5} />
              {i < 4 && <Arrow from={[SX(i) + SW(i) / 2 + 4, 215]} to={[SX(i + 1) - SW(i + 1) / 2 - 6, 215]} tone="faint" />}
            </Place>
          ))}

          {/* the output so far */}
          <Label x={40} y={300} anchor="start" size="sm" tone="muted">
            output so far:
          </Label>
          <Label x={230} y={300} anchor="start" size="md" mono weight={650} tone={s >= 5 ? 'success' : 'ink'}>
            {output}
          </Label>
          <Label x={560} y={300} anchor="start" size="sm" tone="success" weight={650} show={s === 5} delay={1.2}>
            complete: always parses
          </Label>

          {/* the next-token probabilities */}
          <Place show={s <= 5}>
            <Label x={70} y={370} anchor="start" size="xs" tone="muted">
              {masked ? 'after the mask (rescaled)' : 'the model’s next-token probabilities'}
            </Label>
          </Place>
          <BarChart key={s >= 5 ? 'b2' : 'b1'} show={s <= 5} x={70} y={440} w={520} h={170} max={1} format={(v) => v.toFixed(2)} bars={d.tokens.map((t, i) => ({ label: t, value: p[i]!, tone: toneOf(i) }))} />
        </Dim>

        <Label x={640} y={440} anchor="start" size="sm" tone="info" wrap={320} show={s === 1} delay={0.6}>
          the top choice “yes” is a string, not a boolean: plain sampling would often break the format
        </Label>
        <Label x={640} y={440} anchor="start" size="sm" tone="accent" wrap={320} show={s === 2} delay={0.6}>
          after “ok” and the colon, a boolean must come next: only true or false are allowed
        </Label>
        <Label x={640} y={440} anchor="start" size="sm" tone="danger" wrap={320} show={s === 3} delay={0.6}>
          forbidden logits → minus infinity → probability 0
        </Label>
        <Label x={640} y={540} anchor="start" size="sm" tone="success" wrap={320} show={s === 3} delay={1.2}>
          true 0.71, false 0.29
        </Label>
        <Label x={640} y={440} anchor="start" size="sm" tone="success" wrap={320} show={s === 4} delay={0.6}>
          “true” is sampled; the state machine moves on to the closing brace
        </Label>
        <Label x={640} y={440} anchor="start" size="sm" tone="accent" wrap={320} show={s === 5} delay={0.6}>
          {'only “}” is allowed, so it is forced even though the model preferred a comma'}
        </Label>

        {/* limits */}
        <Place show={s === 6}>
          {[
            ['content', 'it can still pick false when the answer is true'],
            ['quality', 'forcing unwanted tokens can make answers worse'],
            ['needs logits', 'runs inside the serving engine, not in the prompt'],
          ].map(([a, b], i) => (
            <Place key={a} delay={0.3 + i * 0.4}>
              <Box x={200 + i * 300} y={560} w={270} h={170} tone="warning" fill="soft" />
              <Label x={200 + i * 300} y={510} size="sm" weight={650} tone="warning">
                {a}
              </Label>
              <Label x={200 + i * 300} y={580} size="xs" wrap={230}>
                {b}
              </Label>
            </Place>
          ))}
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>
          Constrained decoding, every step:
        </Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="accent">
          the grammar state says which tokens may come next
        </Label>
        <Label x={90} y={440} anchor="start" size="sm" tone="danger">
          others: logit → minus infinity → probability 0
        </Label>
        <Label x={90} y={495} anchor="start" size="sm" tone="success">
          sample from the rest: the format is guaranteed
        </Label>
        <Label x={90} y={550} anchor="start" size="sm" tone="warning">
          the content is not
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Mask the invalid tokens',
  steps: [
    { caption: 'The reply must be `{"ok": true}` or `{"ok": false}`. A **grammar**, the rules of the allowed text, is tracked as a **state machine**: it knows where the output is in the format. So far the model has written `{"ok": `.', duration: 11500 },
    { caption: 'The model computes its next-token probabilities as usual (illustrative numbers). Its top choice is `"yes"`, a string where a boolean belongs. Plain sampling would break the format 39% of the time.', duration: 11000 },
    { caption: 'The state machine says: after the key and the colon, only `true` or `false` may come next. Every other token is **forbidden** at this position.', duration: 9500 },
    {
      caption: 'The forbidden tokens get the logit **minus infinity**. Softmax turns that into probability **0**, and the allowed tokens share everything: `true` 0.71, `false` 0.29.',
      checkpoint: {
        prompt: 'The logit of `"yes"` is set to minus infinity before softmax. What is its probability afterwards?',
        options: ['Still 0.39', 'A little lower', 'Exactly 0: it can never be sampled'],
        answer: 2,
        explanation: 'e to the power of minus infinity is 0, so softmax gives the token zero probability. The sampler can only pick an allowed token.',
      },
      duration: 11500,
    },
    { caption: 'The sampler draws `true`. The state machine **advances**: the next state is the closing brace.', duration: 8000 },
    { caption: 'Next step, the same trick. The model would like a comma, but only `}` is allowed, so `}` gets all the probability and is **forced**. The output is complete and always parses.', duration: 11000 },
    { caption: 'The limits: the **content** can still be wrong (it may pick `false`). Forcing tokens the model did not favour can hurt **quality**, so keep schemas simple. And it needs the **logits** at every step, so it runs inside the serving engine.', duration: 13000 },
    { caption: 'Interview answer: constrained decoding tracks the format with a grammar state machine and, at each step, sets the logits of format-breaking tokens to minus infinity. Only valid tokens can be sampled, so the format is guaranteed, though the content is not.', duration: 12500 },
  ],
  Scene,
});
