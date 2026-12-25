'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   encoder (reads the input) info · decoder (writes the output) success
 *   the single context vector / bottleneck danger · attention weights accent
 * Attention scores are illustrative; the weights are their softmax, computed below.
 */

const SRC = ['the', 'black', 'cat', 'sat', 'down'];
const OUT = ['le', 'chat', 'noir', "s'est", 'assis'];
const EX = (i: number) => 85 + i * 90; // encoder state x
const DX = (j: number) => 600 + j * 85; // decoder state x
const ROW = 520;
const CTX_X = 515;

const softmax = (xs: readonly number[]) => {
  const e = xs.map((v) => Math.exp(v));
  const z = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / z);
};
// When writing "noir" (black) and "chat" (cat): how relevant each input word looks.
const ATTN: Record<number, number[]> = {
  2: softmax([0.2, 2.2, 0.6, 0.3, 0.1]), // noir → black 0.62
  1: softmax([0.2, 0.5, 2.4, 0.3, 0.1]), // chat → cat 0.67
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const enc = c.during(1, 7);
  const written = c.pick<number>({ 0: 0, 3: 5, 5: 3, 6: 2, 7: 5 });
  const attnFor = c.pick<number>({ 0: -1, 5: 2, 6: 1, 7: -1 });
  const weights = attnFor >= 0 ? ATTN[attnFor]! : null;

  return (
    <>
      <SceneTitle sub="sequence in, sequence out, and the squeeze in the middle">Seq2seq and attention</SceneTitle>

      {s === 0 && (
        <>
          <Box x={500} y={300} w={520} h={70} label="the black cat sat down" labelSize="md" tone="info" fill="soft" />
          <Arrow from={[500, 345]} to={[500, 420]} tone="muted" width="base" />
          <Box x={500} y={470} w={520} h={70} label="le chat noir s'est assis" labelSize="md" tone="success" fill="soft" delay={0.4} />
          <Label x={500} y={570} size="sm" tone="muted" wrap={760} delay={0.8}>different length, different word order: "black cat" becomes "chat noir"</Label>
        </>
      )}

      {/* encoder */}
      {enc && (
        <>
          <Label x={EX(2)} y={190} size="sm" weight={650} tone="info">encoder RNN (reads)</Label>
          {SRC.map((w, i) => (
            <Fragment key={w}>
              <Box x={EX(i)} y={650} w={82} h={44} label={w} labelSize="sm" tone="info" fill="none" strokeWidth="hair" delay={i * 0.1} />
              <Arrow from={[EX(i), 628]} to={[EX(i), ROW + 30]} tone="faint" width="hair" delay={i * 0.1} />
              <Box x={EX(i)} y={ROW} w={74} h={56} label={weights ? weights[i]!.toFixed(2) : `h${i + 1}`} labelSize="sm" mono tone={weights ? 'accent' : 'info'} fill={weights && weights[i]! > 0.5 ? 'solid' : 'soft'} delay={i * 0.1} />
              {i > 0 && <Arrow from={[EX(i - 1) + 37, ROW]} to={[EX(i) - 37, ROW]} tone="info" width="base" delay={i * 0.1} />}
            </Fragment>
          ))}
          {s === 1 && <Travel path={[[EX(0), ROW - 46], [EX(4), ROW - 46]]} label="memory" tone="info" duration={2.4} delay={0.6} />}
        </>
      )}

      {/* the single context vector */}
      <Box x={CTX_X} y={ROW} w={44} h={110} radius={8} tone="danger" fill="soft" label="c" labelSize="sm" mono show={enc && !weights} glow={s === 2} />
      <Arrow from={[EX(4) + 37, ROW]} to={[CTX_X - 22, ROW]} tone="danger" width="bold" show={enc && !weights} />
      <Arrow from={[CTX_X + 22, ROW]} to={[DX(0) - 30, ROW]} tone="danger" width="bold" show={enc && !weights} />
      <Label x={CTX_X} y={ROW - 120} size="sm" tone="danger" wrap={240} show={s === 2}>the whole sentence in one fixed-size vector</Label>

      {/* decoder */}
      {enc && (
        <>
          <Label x={DX(2)} y={190} size="sm" weight={650} tone="success">decoder RNN (writes)</Label>
          {OUT.map((w, j) => (
            <Fragment key={w}>
              <Box x={DX(j)} y={ROW} w={60} h={56} label={`s${j + 1}`} labelSize="sm" mono tone="success" fill={j === attnFor ? 'solid' : 'soft'} show={j < written || j === attnFor} delay={j * 0.25} />
              {j > 0 && <Arrow from={[DX(j - 1) + 30, ROW]} to={[DX(j) - 30, ROW]} tone="success" width="base" show={j < written || j === attnFor} delay={j * 0.25} />}
              <Arrow from={[DX(j), ROW - 28]} to={[DX(j), 420]} tone="faint" width="hair" show={j < written || j === attnFor} delay={j * 0.25 + 0.1} />
              <Box x={DX(j)} y={395} w={74} h={44} label={w} labelSize="sm" tone="success" fill="none" strokeWidth="hair" show={j < written || (j === attnFor && c.at(5))} delay={j * 0.25 + 0.2} glow={j === attnFor} />
            </Fragment>
          ))}
        </>
      )}

      {/* long sentence: same size vector */}
      {s === 4 && (
        <Box x={500} y={290} w={820} h={84} tone="danger" fill="soft" label="5 words or 50 words: the same small vector" sub="long sentences lose detail; the first words fade most" labelSize="sm" />
      )}

      {/* attention: look back at every encoder state */}
      {weights &&
        SRC.map((_, i) => (
          <Arrow key={`${attnFor}-${i}`} from={[EX(i), ROW - 30]} to={[DX(attnFor), ROW - 30]} bend={-0.18} tone="accent" width={weights[i]! > 0.5 ? 'bold' : 'hair'} head="none" dashed={weights[i]! < 0.5} delay={0.2 + i * 0.1} />
        ))}
      {weights && (
        <Label x={500} y={250} size="sm" tone="accent" wrap={820} delay={0.6}>
          {`writing "${OUT[attnFor]}": weights sum to 1; context = weighted mix of h1…h5`}
        </Label>
      )}

      {/* hand-off */}
      {s === 7 && (
        <Box x={500} y={290} w={820} h={84} tone="accent" fill="soft" label="attention: a fresh context for every output word" sub="transformers keep attention and drop the RNN entirely (see the GenAI track)" labelSize="sm" />
      )}

      <Box x={500} y={400} w={840} h={220} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={355} size="md" weight={650} wrap={760} show={c.at(8)}>
        Seq2seq squeezed the input into one vector; attention lets the decoder look back
      </Label>
      <Label x={500} y={445} size="sm" tone="muted" wrap={760} show={c.at(8)} delay={0.2}>
        Each output step weighs every input position, so long inputs keep their detail.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From one squeezed vector to looking back',
  steps: [
    { caption: 'Translation turns one sequence into another: "the black cat sat down" becomes "le chat noir s\'est assis". The lengths can differ and the order can change. A **seq2seq** (sequence-to-sequence) model handles this with two networks.', duration: 12000 },
    { caption: 'The **encoder**, an RNN such as an LSTM, reads the input one word at a time. Each step updates its hidden state h, its running memory of the sentence so far.', duration: 9500 },
    { caption: 'When the input ends, the encoder\'s last state becomes the **context vector** c: the entire sentence squeezed into one fixed-size list of numbers.', duration: 9000 },
    { caption: 'The **decoder**, a second RNN, starts from c and writes the output one word at a time, feeding each word it wrote back in to choose the next.', duration: 9500 },
    { caption: 'The weak spot is c. Five words or fifty, everything must fit in the same small vector. On long sentences detail gets lost, the first words most of all, and translations get worse. This is the **bottleneck**.', duration: 12000 },
    {
      caption: '**Attention** removes it. Before writing each word, the decoder scores every encoder state for relevance, turns the scores into weights that sum to 1 (softmax), and mixes the states with those weights. Writing "noir", it puts 0.62 on "black".',
      checkpoint: {
        prompt: 'Instead of one context vector, the decoder may look at every encoder state h1…h5 when writing "noir". Which should get the most weight?',
        options: ['h1 ("the")', 'h2 ("black")', 'h5 ("down"), the last one'],
        answer: 1,
        explanation: '"noir" translates "black", so a trained attention gives h2 the largest weight; the weighted mix becomes this step\'s context.',
      },
      duration: 14000,
    },
    { caption: 'Each output word gets its own context. Writing "chat", the weights move to "cat" (0.67). The model learns this alignment on its own, including the word-order swap.', duration: 10000 },
    { caption: 'With attention, nothing has to be crammed into one vector, and long inputs keep their detail. **Transformers** take the idea further: they drop the RNN and use attention everywhere. That story continues in the GenAI track.', duration: 11500 },
    { caption: 'Interview answer: a seq2seq RNN encodes the whole input into one fixed-size vector, a bottleneck that loses detail on long sequences. Attention lets the decoder look back at every encoder state with learned weights at each output step.', duration: 11500 },
  ],
  Scene,
});
