'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the model and its layers ink · logits (raw scores) info · e^logit warning
 *   probabilities accent · the true token and the loss danger · the chosen token success
 * Logit values are illustrative; e-values and probabilities are computed from them below.
 */

const TOKENS = ['mat', 'floor', 'sofa', 'moon'] as const;
const LOGITS = [3.0, 2.0, 1.0, -1.0];
const softmax = (z: readonly number[]) => {
  const e = z.map(Math.exp);
  const t = e.reduce((a, b) => a + b, 0);
  return { e, t, p: e.map((x) => x / t) };
};
const ROW = (i: number) => 300 + i * 82;
const TOK_X = 110;
const LOG_X = 290;
const EXP_X = 460;
const P_X = 570;
const P_W = 300;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const shifted = s === 4;
  const z = shifted ? LOGITS.map((v) => v + 10) : LOGITS;
  const { e, t, p } = softmax(LOGITS);
  const rows = s <= 6;
  const card = s === 7;
  const fmtLogit = (v: number) => (v < 0 ? `−${Math.abs(v).toFixed(1)}` : v.toFixed(1));

  return (
    <>
      <SceneTitle sub="one raw score per vocabulary token, then softmax">Logits and softmax</SceneTitle>

      {/* the model reading the prompt */}
      <Place show={rows}>
        <Box x={190} y={180} w={300} h={64} label={s === 5 ? 'The cat sat on the mat' : 'The cat sat on the'} labelSize="sm" tone="ink" fill="surface" />
        <Arrow from={[345, 180]} to={[425, 180]} tone="muted" />
        <Box x={530} y={180} w={200} h={64} label="transformer" labelSize="sm" tone="ink" fill="soft" />
        <Arrow from={[635, 180]} to={[715, 180]} tone="muted" />
        <Box x={820} y={180} w={200} h={64} label="output layer" labelSize="sm" tone="ink" fill="soft" glow={s === 0} />
      </Place>

      {/* column headers */}
      <Label x={TOK_X} y={250} size="sm" tone="muted" show={rows}>token</Label>
      <Label x={LOG_X} y={250} size="sm" tone="info" weight={650} show={rows}>{shifted ? 'logit + 10' : 'logit'}</Label>
      <Label x={EXP_X} y={250} size="sm" tone="warning" weight={650} show={rows && s >= 2 && !shifted}>e^logit</Label>
      <Label x={P_X + P_W / 2} y={250} size="sm" tone="accent" weight={650} show={rows && s >= 3}>probability</Label>

      {rows &&
        TOKENS.map((tok, i) => (
          <Fragment key={tok}>
            <Label x={TOK_X} y={ROW(i)} size="sm" mono tone={s === 5 && i === 0 ? 'success' : s === 6 && i === 0 ? 'danger' : 'ink'} weight={s >= 5 && i === 0 ? 700 : 500}>
              {tok}
            </Label>
            <Box x={LOG_X} y={ROW(i)} w={130} h={56} label={fmtLogit(z[i]!)} labelSize="sm" mono tone="info" fill="soft" glow={shifted} delay={0.2 + i * 0.12} />
            <Box x={EXP_X} y={ROW(i)} w={130} h={56} label={e[i]!.toFixed(2)} labelSize="sm" mono tone="warning" fill="soft" show={s >= 2 && !shifted} delay={0.3 + i * 0.12} />
            <Meter x={P_X} y={ROW(i) - 8} w={P_W} value={s >= 3 ? p[i]! : 0} tone={s === 6 && i === 0 ? 'danger' : 'accent'} valueLabel={s >= 3 ? p[i]!.toFixed(2) : undefined} show={s >= 3} delay={0.4 + i * 0.12} duration={0.9} />
          </Fragment>
        ))}

      {/* footers, one per step */}
      <Label x={500} y={650} size="sm" tone="info" wrap={880} show={s === 0} delay={0.8}>
        one logit for every token in the vocabulary: tens of thousands of scores (4 shown)
      </Label>
      <Label x={500} y={650} size="sm" tone="info" wrap={880} show={s === 1}>
        {`any size, any sign: they add up to ${LOGITS.reduce((a, b) => a + b, 0).toFixed(1)}, not 1. Not probabilities yet.`}
      </Label>
      <Label x={500} y={650} size="sm" tone="warning" wrap={880} show={s === 2} delay={0.8}>
        {`e^logit: always positive, gaps widen. Total = ${t.toFixed(2)}`}
      </Label>
      <Label x={500} y={650} size="sm" tone="accent" wrap={880} show={s === 3} delay={1.2}>
        {`divide each by ${t.toFixed(2)}: shares that sum to ${p.reduce((a, b) => a + b, 0).toFixed(2)}`}
      </Label>
      <Label x={500} y={650} size="sm" tone="accent" wrap={880} show={shifted} delay={0.8}>
        every e-value grows by the same factor e^10, which cancels in the division
      </Label>

      {/* step 5: pick and append */}
      <Travel path={[[TOK_X, ROW(0) - 30], [TOK_X, 240], [190, 225]]} label="mat" tone="success" duration={1.4} delay={0.6} show={s === 5} absorb />
      <Label x={500} y={650} size="sm" tone="success" wrap={880} show={s === 5} delay={1.6}>
        greedy takes the top token; sampling draws by probability. Append it and run the next step.
      </Label>

      {/* step 6: training loss */}
      <Place show={s === 6} delay={0.4}>
        <Box x={500} y={655} w={820} h={70} tone="danger" fill="soft" label="true next token: mat → loss = −log(0.66) = 0.42" labelSize="sm" />
      </Place>

      <Place show={card} delay={0.3}>
        <Box x={500} y={420} w={840} h={280} tone="ink" fill="surface" />
        <Label x={120} y={325} anchor="start" size="md" weight={650}>Logits → softmax → next token</Label>
        <Label x={120} y={385} anchor="start" size="sm" tone="info" wrap={780}>logit: raw score the output layer gives each token</Label>
        <Label x={120} y={435} anchor="start" size="sm" mono tone="accent">p_i = e^logit_i / Σ e^logit_j  (sums to 1)</Label>
        <Label x={120} y={485} anchor="start" size="sm" tone="muted" wrap={780}>only the gaps matter: shifting all logits changes nothing</Label>
        <Label x={120} y={535} anchor="start" size="sm" tone="success" wrap={780}>decoding picks from this distribution, then repeats</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'From scores to next-token probabilities',
  steps: [
    { caption: 'The model has read "The cat sat on the". The last token\'s vector goes through one final layer, the **output layer**, which gives a score to every token in the vocabulary. These raw scores are the **logits**.', duration: 11000 },
    { caption: 'Logits can be any size and any sign: "moon" gets −1.0. They do not add up to 1, so they are not probabilities yet. A higher logit just means "more likely next".', duration: 9500 },
    { caption: '**Softmax** step one: raise e to each logit. Every result is positive and the gaps widen: 20.09, 7.39, 2.72, 0.37. Their total is 30.56.', duration: 9500 },
    { caption: 'Step two: divide each by the total. "mat" gets 0.66, "floor" 0.24, "sofa" 0.09, "moon" 0.01. They sum to 1: a **probability distribution** over the vocabulary.', duration: 10500 },
    {
      caption: 'Add 10 to every logit and the probabilities stay exactly the same. Each e-value is multiplied by the same e^10, which cancels when you divide. **Only the gaps between logits matter.**',
      checkpoint: {
        prompt: 'Add 10 to every logit (mat 13.0, floor 12.0, …). What happens to the probabilities?',
        options: ['They all go up', 'They stay exactly the same', '"mat" grows the most'],
        answer: 1,
        explanation: 'Every e^logit is multiplied by the same factor e^10. That factor appears in every term and in the total, so it cancels: the shares do not change.',
      },
      duration: 12000,
    },
    { caption: 'Now the model picks a token. **Greedy decoding** takes the most likely one, "mat"; **sampling** draws at random by probability. The chosen token is appended and the whole step repeats for the next token.', duration: 11000 },
    { caption: 'Training uses the same numbers. If the real text said "mat", the loss is −log of its probability: −log(0.66) = 0.42. A more confident correct guess gives a smaller loss.', duration: 10000 },
    { caption: 'Interview answer: logits are the raw, unbounded scores the output layer gives every vocabulary token. Softmax exponentiates them and divides by the sum, giving probabilities that sum to 1. Only differences matter, and decoding samples from this distribution.', duration: 11500 },
  ],
  Scene,
});
