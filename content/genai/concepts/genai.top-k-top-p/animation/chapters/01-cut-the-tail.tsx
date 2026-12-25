'use client';
import { Arrow, BarChart, Box, Dim, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   kept tokens info · cut-off tokens faint · the cut line accent
 *   the running sum (top-p) warning · the takeaway success
 * All probabilities are illustrative; kept ones are rescaled (divided by their sum), computed below.
 */

interface Dist {
  prompt: string;
  tokens: string[];
  probs: number[];
}
const FRUIT: Dist = { prompt: '“My favourite fruit is ___”', tokens: ['mango', 'apple', 'banana', 'kiwi', 'durian', 'rock'], probs: [0.4, 0.25, 0.15, 0.1, 0.06, 0.04] };
const SURE: Dist = { prompt: '“The capital of France is ___”', tokens: ['Paris', 'Lyon', 'Nice', 'a', 'the', 'one'], probs: [0.9, 0.05, 0.02, 0.01, 0.01, 0.01] };
const UNSURE: Dist = { prompt: '“A good name for a cat is ___”', tokens: ['Luna', 'Milo', 'Leo', 'Coco', 'Max', 'Nala'], probs: [0.22, 0.2, 0.18, 0.16, 0.13, 0.11] };

const topP = (probs: number[], p: number) => {
  let total = 0;
  for (let i = 0; i < probs.length; i++) {
    total += probs[i]!;
    if (total >= p - 1e-9) return i + 1;
  }
  return probs.length;
};
const cumulative = (probs: number[]) => probs.map((_, i) => probs.slice(0, i + 1).reduce((a, b) => a + b, 0));

const CX = 70; // chart left
const CW = 600;
const CY = 250;
const CH = 260;
const GAP = CW / 6;
const cutX = (n: number) => CX + n * GAP;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;

  const dist = c.pick<Dist>({ 0: FRUIT, 5: SURE, 6: UNSURE });
  // how many tokens are kept, and whether they are rescaled
  const mode = c.pick<'all' | 'k' | 'p'>({ 0: 'all', 1: 'k', 3: 'p' });
  const kept = mode === 'all' ? 6 : mode === 'k' ? 3 : topP(dist.probs, 0.9);
  const rescaled = s === 2 || s === 4;
  const mass = dist.probs.slice(0, kept).reduce((a, b) => a + b, 0);
  const shown = dist.probs.map((v, i) => (i >= kept ? (rescaled ? 0 : v) : rescaled ? v / mass : v));
  const cum = cumulative(dist.probs);
  const showCum = s >= 3 && s <= 6;
  const kLine = s === 5 || s === 6;

  return (
    <>
      <SceneTitle sub="drop the unlikely tail before the draw">Top-k and top-p</SceneTitle>

      <Dim when={final} to={0.08}>
        <Label x={CX} y={180} anchor="start" size="sm" mono tone="muted">
          {dist.prompt}
        </Label>
        <BarChart
          x={CX}
          y={CY}
          w={CW}
          h={CH}
          max={1}
          format={(v) => v.toFixed(2)}
          bars={dist.tokens.map((t, i) => ({ label: t, value: shown[i]!, tone: (i < kept ? 'info' : 'faint') as Tone }))}
        />

        {/* the cut line */}
        <Place show={mode !== 'all'}>
          <Arrow from={[cutX(kept), CY - 30]} to={[cutX(kept), CY + CH + 10]} tone="accent" dashed head="none" width="bold" />
          <Label x={kept === 6 ? cutX(kept) - 12 : cutX(kept) + 12} y={CY - 30} anchor={kept === 6 ? 'end' : 'start'} size="sm" mono tone="accent" weight={650}>
            {mode === 'k' ? 'top-k, k = 3' : 'top-p, p = 0.9'}
          </Label>
        </Place>
        {/* top-k 3 drawn for comparison on the later distributions */}
        <Place show={kLine && kept !== 3} delay={1}>
          <Arrow from={[cutX(3), CY + 40]} to={[cutX(3), CY + CH + 10]} tone="faint" dashed head="none" />
          <Label x={cutX(3) + 10} y={CY + 40} anchor="start" size="xs" mono tone="faint">
            k = 3
          </Label>
        </Place>

        {/* running sum for top-p */}
        <Place show={showCum}>
          <Label x={CX - 20} y={CY + CH + 75} anchor="end" size="xs" tone="warning">
            sum
          </Label>
          {cum.map((v, i) => (
            <Label key={`${dist.prompt}${i}`} x={CX + GAP * i + GAP / 2} y={CY + CH + 75} size="xs" mono tone={i < kept ? 'warning' : 'faint'} delay={s === 3 ? 0.3 + i * 0.3 : 0}>
              {v.toFixed(2)}
            </Label>
          ))}
        </Place>

        {/* side notes */}
        <Label x={720} y={300} anchor="start" size="sm" tone="muted" wrap={250} show={s === 0} delay={0.6}>
          the tail: unlikely, sometimes nonsense, but sampling can still draw it
        </Label>
        <Label x={720} y={300} anchor="start" size="sm" tone="accent" wrap={250} show={s === 1} delay={0.6}>
          keep a fixed count: the 3 most likely tokens
        </Label>
        <Label x={720} y={300} anchor="start" size="sm" tone="info" wrap={250} show={s === 2 || s === 4} delay={0.6}>
          rescale the kept ones so they sum to 1, then sample
        </Label>
        <Label x={720} y={300} anchor="start" size="sm" tone="warning" wrap={250} show={s === 3} delay={2}>
          add from the top until the sum reaches 0.9: keep 4
        </Label>
        <Label x={720} y={300} anchor="start" size="sm" tone="warning" wrap={250} show={s === 5} delay={0.8}>
          confident: “Paris” alone reaches 0.9, so top-p keeps 1; k = 3 would keep two poor options
        </Label>
        <Label x={720} y={300} anchor="start" size="sm" tone="warning" wrap={250} show={s === 6} delay={0.8}>
          unsure: top-p keeps all 6 good names; k = 3 would throw half away
        </Label>
        <Label x={720} y={470} anchor="start" size="sm" tone="success" weight={650} wrap={250} show={s === 6} delay={1.6}>
          top-p adapts to the model’s confidence
        </Label>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>
          temperature → cut (top-k or top-p) → rescale → sample
        </Label>
        <Label x={90} y={390} anchor="start" size="sm" tone="accent">
          top-k: keep the k most likely tokens
        </Label>
        <Label x={90} y={445} anchor="start" size="sm" tone="warning">
          top-p: keep the top tokens until their sum reaches p
        </Label>
        <Label x={90} y={500} anchor="start" size="sm" tone="success">
          temperature reshapes; top-k and top-p truncate
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Cut the tail',
  steps: [
    { caption: 'After “My favourite fruit is”, the model’s probabilities, sorted from most to least likely (illustrative numbers). With plain sampling even “rock” at 0.04 is drawn about once in 25 tries.', duration: 10500 },
    { caption: '**Top-k** keeps a fixed number of tokens. With k = 3, only mango, apple and banana stay; the rest are set to probability 0.', duration: 9000 },
    { caption: 'The kept probabilities, 0.80 in total, are **rescaled** to sum to 1: 0.50, 0.31, 0.19. Then one token is sampled from these three.', duration: 9500 },
    { caption: '**Top-p**, also called **nucleus sampling**, keeps a running sum instead. Add tokens from the top: 0.40, 0.65, 0.80, 0.90. The sum reaches p = 0.9 at kiwi, so four tokens stay.', duration: 11500 },
    { caption: 'Rescale the four kept ones: 0.44, 0.28, 0.17, 0.11. “durian” and “rock” can no longer be drawn.', duration: 8500 },
    {
      caption: 'Now a prompt where the model is **confident**: “Paris” has 0.90 on its own. Top-p 0.9 keeps just “Paris”. Top-k 3 would still keep “Lyon” and “Nice”.',
      checkpoint: {
        prompt: 'Next prompt: “The capital of France is”, with “Paris” at 0.90. How many tokens does top-p = 0.9 keep?',
        options: ['1', '3', '6'],
        answer: 0,
        explanation: '“Paris” alone already reaches the sum 0.9, so the set stops there. Top-p shrinks the set when the model is sure.',
      },
      duration: 11000,
    },
    { caption: 'And a prompt where the model is **unsure**: many cat names are fine. The sum only reaches 0.9 at the sixth name, so top-p keeps all six, while top-k 3 would throw half away. Top-p **adapts** to confidence.', duration: 12000 },
    { caption: 'Interview answer: top-k keeps the k most likely tokens; top-p keeps the smallest set whose sum reaches p; both rescale, then sample. Temperature reshapes the probabilities, these cut them. Tune one at a time.', duration: 12000 },
  ],
  Scene,
});
