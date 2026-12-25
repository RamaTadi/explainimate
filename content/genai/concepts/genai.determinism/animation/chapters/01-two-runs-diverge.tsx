'use client';
import { BarChart, Box, Dim, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the shared prompt ink · next-token probabilities info · a diverging draw warning
 *   repeatable runs success · a guarantee breaking danger · the setting being changed accent
 * All probabilities are illustrative.
 */

const PROMPT = ['The', 'sky', 'is'];
const TX = (i: number) => 255 + i * 145;
const ROW = [225, 305];
const TW = 130;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;

  // what each run drew for token 3 and 4
  const run2Differs = s === 1 || s === 2 || s === 5;
  const row = (r: number) => (r === 1 && run2Differs ? ['clear', 'tonight'] : ['blue', 'today']);
  const rowTone = (r: number): Tone => (s <= 2 ? 'warning' : s === 5 && r === 1 ? 'danger' : 'success');
  const shown = s === 0 ? 3 : s === 1 ? 4 : 5;

  const bars = c.pick<[number, number]>({ 0: [0.55, 0.45], 4: [1, 0], 5: [0.5, 0.5] });
  const setting = c.pick<string>({ 0: 'T = 1', 3: 'T = 1 · seed 42', 4: 'T = 0', 5: 'T = 0 · seed 42' });

  return (
    <>
      <SceneTitle sub="the same prompt, sent twice">Why outputs differ</SceneTitle>
      <Box x={850} y={150} w={240} h={50} tone="accent" fill="soft" label={setting} labelSize="sm" mono show={s >= 0 && s <= 5} />

      <Dim when={final} to={0.08}>
        <Dim when={s === 6} to={0.3}>
          {ROW.map((y, r) => (
            <Place key={r}>
              <Label x={110} y={y} size="sm" mono tone="muted">
                {`run ${r + 1}`}
              </Label>
              {PROMPT.map((t, i) => (
                <Box key={t} x={TX(i)} y={y} w={TW} h={56} label={t} labelSize="sm" mono tone="ink" fill="soft" />
              ))}
              {row(r).map((t, j) => (
                <Box
                  key={`tail${j}`}
                  x={TX(3 + j)}
                  y={y}
                  w={TW}
                  h={56}
                  label={t}
                  labelSize="sm"
                  mono
                  tone={rowTone(r)}
                  fill="soft"
                  show={3 + j < shown}
                  delay={j * 0.5 + r * 0.25}
                  glow={(s === 2 && j === 1) || (s === 5 && r === 1 && j === 0)}
                  glowTone={s === 5 ? 'danger' : 'warning'}
                />
              ))}
            </Place>
          ))}
        </Dim>

        {/* the next-token probabilities after "The sky is" */}
        <Place show={s >= 1 && s <= 5}>
          <Label x={90} y={410} anchor="start" size="sm" tone="muted">
            next token after “The sky is”
          </Label>
          <BarChart
            x={90}
            y={450}
            w={300}
            h={160}
            max={1}
            format={(v) => v.toFixed(2)}
            bars={[
              { label: 'blue', value: bars[0], tone: 'info' },
              { label: 'clear', value: bars[1], tone: s === 5 ? 'danger' : 'info' },
            ]}
          />
        </Place>

        <Label x={460} y={470} anchor="start" size="sm" tone="warning" wrap={480} show={s === 1} delay={0.8}>
          sampling: each run rolls its own dice, and here they land differently
        </Label>
        <Label x={460} y={470} anchor="start" size="sm" tone="warning" wrap={480} show={s === 2} delay={0.8}>
          each new token is predicted from all earlier ones, so one different draw changes the rest
        </Label>
        <Label x={460} y={470} anchor="start" size="sm" tone="success" wrap={480} show={s === 3} delay={0.6}>
          seed = the starting value of the random number generator: same seed, same draws
        </Label>
        <Label x={460} y={470} anchor="start" size="sm" tone="success" wrap={480} show={s === 4} delay={0.6}>
          temperature 0: no dice, always the top token
        </Label>
        <Place show={s === 5}>
          <Label x={460} y={450} anchor="start" size="sm" tone="danger" wrap={480} delay={0.4}>
            a near-tie: run 2’s server rounds a tiny bit differently and “clear” edges ahead
          </Label>
          <Label x={460} y={560} anchor="start" size="sm" tone="muted" wrap={480} delay={1}>
            rounding depends on the order numbers are added, which changes with batching and hardware
          </Label>
        </Place>

        {/* other sources of difference */}
        <Place show={s === 6}>
          <Label x={500} y={420} size="sm" tone="muted" weight={650}>
            even with T = 0 and a seed, outputs can change when…
          </Label>
          {[
            ['rounding on the server', 'flips a near-tie'],
            ['the model is updated', 'same name, new weights'],
            ['the prompt changes', 'one extra space or date'],
          ].map(([a, b], i) => (
            <Place key={a} delay={0.3 + i * 0.4}>
              <Box x={200 + i * 300} y={555} w={270} h={160} tone="danger" fill="soft" />
              <Label x={200 + i * 300} y={515} size="sm" weight={650} wrap={240}>
                {a}
              </Label>
              <Label x={200 + i * 300} y={595} size="xs" tone="muted" wrap={240}>
                {b}
              </Label>
            </Place>
          ))}
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={860} h={290} tone="ink" fill="surface" />
        <Label x={100} y={335} anchor="start" size="sm" weight={650}>
          Run to run: sampled tokens + one draw changes the rest
        </Label>
        <Label x={100} y={395} anchor="start" size="sm" tone="success">
          seed + temperature 0: far more repeatable
        </Label>
        <Label x={100} y={455} anchor="start" size="sm" tone="danger">
          not guaranteed: rounding, model updates, input changes
        </Label>
        <Label x={100} y={515} anchor="start" size="sm" tone="accent" wrap={780}>
          test: pin the model, repeat runs, check properties
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Two runs diverge',
  steps: [
    { caption: 'Send the prompt “The sky is” to a large language model (LLM) twice, with temperature 1. Both runs start from exactly the same text.', duration: 8000 },
    { caption: 'The next token is **sampled**: “blue” has 0.55, “clear” 0.45 (illustrative numbers). Each run draws at random, so run 1 gets “blue” and run 2 gets “clear”.', duration: 10000 },
    { caption: 'From here the runs **diverge**. Every new token is predicted from all the tokens before it, so “today” follows “blue” and “tonight” follows “clear”. One different draw changes the whole rest of the reply.', duration: 11000 },
    { caption: 'Fix one: a fixed **seed**, the starting value of the random number generator. With the same seed, the same random draws repeat, so both runs choose the same tokens.', duration: 10000 },
    { caption: 'Fix two: **temperature 0**. There are no dice any more: the top token is always taken, so both runs say “blue today”.', duration: 8500 },
    {
      caption: 'But look at a **near-tie**. Computers round decimals, and the server adds numbers in an order that depends on batching and hardware. A tiny rounding difference puts “clear” on top for run 2, and the reply diverges again.',
      checkpoint: {
        prompt: 'Temperature 0 and a fixed seed, same prompt, same model name. Are the two replies guaranteed to be identical?',
        options: ['Yes: no randomness is left', 'No: tiny rounding differences can still flip a near-tie', 'Only if the reply is short'],
        answer: 1,
        explanation: 'Temperature 0 removes the dice, but the probabilities themselves are computed with rounding that can differ slightly between runs. When two tokens are nearly tied, that is enough to change which one is on top.',
      },
      duration: 13000,
    },
    { caption: 'Other things change outputs too: the provider can **update the model** behind the same name, and any change to the prompt, even one extra space or today’s date, is a different input.', duration: 10500 },
    { caption: 'Interview answer: outputs vary because tokens are sampled and one early difference changes the rest. Temperature 0 and a seed make runs far more repeatable, not guaranteed. So pin the model, run tests several times, and check **properties**, not exact text.', duration: 12500 },
  ],
  Scene,
});
