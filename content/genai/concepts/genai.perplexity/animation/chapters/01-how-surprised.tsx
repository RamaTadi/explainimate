'use client';
import { BarChart, Box, Counter, Dim, Label, LineChart, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the held-out sentence ink · model A (weaker) info · model B (better) success
 *   surprise (-log p) warning · the perplexity number accent · limits danger
 * Probabilities are illustrative; surprise and perplexity are computed below.
 */

// the second "the" carries a no-break space so chart keys stay unique
const WORDS = ['the', 'cat', 'sat', 'on', 'the\u00a0', 'mat'];
const PA = [0.2, 0.05, 0.1, 0.3, 0.4, 0.05];
const PB = [0.4, 0.3, 0.4, 0.6, 0.7, 0.5];
const surprise = (p: readonly number[]) => p.map((v) => -Math.log(v));
const mean = (v: readonly number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const ppl = (p: readonly number[]) => Math.exp(mean(surprise(p)));
const f2 = (v: number) => v.toFixed(2);
const WX = (i: number) => 140 + i * 128;
const CURVE: [number, number][] = [
  [0, 60],
  [1, 24],
  [2, 14],
  [3, 10],
  [4, 8.4],
  [5, 7.6],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const useB = s === 4;
  const uniform = s === 3;
  const probs = uniform ? WORDS.map(() => 0.25) : useB ? PB : PA;
  const tone: Tone = useB ? 'success' : uniform ? 'muted' : 'info';
  const sur = surprise(probs);
  const bars = s <= 4;

  return (
    <>
      <SceneTitle sub="how surprised is the model by real, unseen text?">Perplexity</SceneTitle>

      <Dim when={final} to={0.08}>
        <Place show={bars}>
          <Label x={60} y={170} anchor="start" size="sm" tone="muted">
            {uniform ? 'every real word given p = 0.25' : useB ? 'model B: probability of each real next word' : 'model A: probability of each real next word'}
          </Label>
          <BarChart x={80} y={205} w={770} h={190} max={1} format={f2} bars={WORDS.map((w, i) => ({ label: w, value: probs[i]!, tone }))} />

          <Place show={s >= 1}>
            <Label x={60} y={478} anchor="start" size="sm" tone="warning" weight={650}>
              surprise = −log p
            </Label>
            {sur.map((v, i) => (
              <Label key={`${s}-${i}`} x={WX(i)} y={522} size="sm" mono tone="warning" delay={s === 1 ? 0.3 + i * 0.2 : 0}>
                {v.toFixed(2)}
              </Label>
            ))}
          </Place>

          <Place show={s >= 2}>
            <Label x={60} y={595} anchor="start" size="sm" tone="muted">
              {`average surprise ${f2(mean(sur))}  →  perplexity = e^${f2(mean(sur))} =`}
            </Label>
            <Counter x={830} y={595} value={ppl(probs)} format={f2} size="lg" tone="accent" delay={0.4} />
            <Label x={500} y={662} size="sm" tone="accent" wrap={860} show={s === 2} delay={1}>
              as unsure as picking among about 7 equally likely words
            </Label>
            <Label x={500} y={662} size="sm" tone="accent" wrap={860} show={uniform} delay={1}>
              4 equal choices at every step → perplexity exactly 4
            </Label>
            <Label x={500} y={662} size="sm" tone="success" wrap={860} show={useB} delay={1}>
              more probability on real words → lower perplexity
            </Label>
          </Place>
        </Place>

        {/* perplexity falls as training improves the model */}
        <Place show={s === 5}>
          <LineChart x={160} y={200} w={680} h={330} xDomain={[0, 5]} yDomain={[0, 60]} xLabel="training progress" yLabel="held-out perplexity" series={[{ id: 'p', points: CURVE, tone: 'accent', label: 'perplexity' }]} />
          <Label x={500} y={640} size="sm" tone="muted" wrap={820} delay={1.2}>
            illustrative: the same text, measured during training
          </Label>
        </Place>

        {/* why it is not enough */}
        <Place show={s === 6}>
          <Box x={500} y={250} w={760} h={80} tone="danger" fill="soft" label="“The capital of Australia is Sydney.”" labelSize="sm" />
          <Label x={500} y={330} size="sm" tone="danger" delay={0.4}>
            fluent and typical, so low surprise, yet false
          </Label>
          {['measures prediction, not truth or helpfulness', 'ignores following instructions', 'compare only on the same text and tokenizer'].map((t, i) => (
            <Label key={t} x={140} y={430 + i * 64} anchor="start" size="sm" tone="ink" delay={0.8 + i * 0.4}>
              {`• ${t}`}
            </Label>
          ))}
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={290} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>
          Perplexity = e^(average −log p of the real tokens)
        </Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="warning">
          measured on held-out text, token by token
        </Label>
        <Label x={90} y={435} anchor="start" size="sm" tone="accent">
          N ≈ as unsure as picking among N words; lower is better
        </Label>
        <Label x={90} y={485} anchor="start" size="sm" tone="success">
          good for tracking pretraining and base models
        </Label>
        <Label x={90} y={535} anchor="start" size="sm" tone="danger">
          not truth, not helpfulness; same tokenizer only
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'How surprised is the model?',
  steps: [
    { caption: 'Take **held-out** text, text the model never saw in training: “the cat sat on the mat”. Reading left to right, the model gives each real next word a probability. Model A’s are fairly low (illustrative numbers).', duration: 10500 },
    { caption: 'Turn each probability into a **surprise**: −log p. A likely word gives a small surprise; “cat” at 0.05 gives a big one, 3.00.', duration: 9000 },
    { caption: 'Average the surprises: 2.00. That average is the pretraining **loss**. Undo the log, e to the 2.00, and you get the **perplexity**: 7.42.', duration: 10000 },
    { caption: 'What the number means: if the model gave every real word probability 0.25, perplexity would be exactly **4**, like picking among 4 equally likely options. Perplexity N is “as unsure as N choices”.', duration: 11000 },
    {
      caption: 'Model B gives the real words more probability. Its average surprise drops to 0.77 and its perplexity to **2.15**: lower is better.',
      checkpoint: {
        prompt: 'Model B gives every real word a higher probability than model A did. What happens to perplexity?',
        options: ['It goes up', 'It goes down', 'It stays the same'],
        answer: 1,
        explanation: 'Higher probabilities mean smaller surprises, a smaller average, and so a smaller perplexity.',
      },
      duration: 10000,
    },
    { caption: 'That is why perplexity tracks **pretraining**: measured on the same held-out text, it falls as the model learns.', duration: 8000 },
    { caption: 'Why it is not enough: it rewards **typical** text, not true or helpful text. A fluent false sentence can score well. It ignores instruction following, and only compares models on the same text with the same **tokenizer**.', duration: 12000 },
    { caption: 'Interview answer: perplexity is e to the average negative log probability of the real next tokens on held-out text. Lower is better. It measures prediction, not correctness or helpfulness, so apps still need task-level evaluation.', duration: 11500 },
  ],
  Scene,
});
