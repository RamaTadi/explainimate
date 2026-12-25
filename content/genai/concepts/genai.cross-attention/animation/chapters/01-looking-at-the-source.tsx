'use client';
import { Arrow, Box, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   encoder side (source words, keys and values) info · decoder side (output, query) accent
 *   attention weights / the blended value in flight warning · the written word success
 * Scores are illustrative; weights are their softmax, computed below.
 */

const SRC = ['le', 'chat', 'noir'] as const;
const srcX = (i: number) => 130 + i * 140;
const softmax = (v: number[]) => {
  const e = v.map((x) => Math.exp(x));
  const t = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / t);
};
const W_BLACK = softmax([0.2, 0.6, 2.5]); // 0.08, 0.12, 0.80
const W_CAT = softmax([0.3, 2.4, 0.9]); // 0.09, 0.74, 0.17

const TOK_Y = 640;
const BOX_Y = 545;
const VEC_Y = 440;
const DEC_X = 790;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const second = s >= 4 && s <= 5;
  const out = second ? ['the', 'black'] : ['the'];
  const qx = second ? 860 : 790;
  const weights = second ? W_CAT : W_BLACK;
  const showW = (s >= 2 && s <= 3) || s === 4;
  const main = s <= 4;

  return (
    <>
      <SceneTitle sub="queries from the output, keys and values from the input">Cross-attention</SceneTitle>

      <Place show={main}>
        {/* encoder */}
        {SRC.map((w, i) => (
          <Label key={`src-${w}`} x={srcX(i)} y={TOK_Y + 50} size="sm" mono>{w}</Label>
        ))}
        <Box x={260} y={BOX_Y} w={400} h={60} label="encoder (ran once)" labelSize="sm" tone="info" fill="soft" />
        {SRC.map((w, i) => (
          <Box key={`kv-${w}`} x={srcX(i)} y={VEC_Y} w={110} h={48} label={s >= 1 ? 'K · V' : w} labelSize="xs" mono tone="info" fill="surface" glow={showW && weights[i]! > 0.5} />
        ))}
        {SRC.map((w, i) => (
          <Label key={`w-${w}-${second ? 2 : 1}`} x={srcX(i)} y={VEC_Y + 46} size="sm" mono weight={650} tone={weights[i]! > 0.5 ? 'warning' : 'muted'} show={showW} delay={0.8}>
            {weights[i]!.toFixed(2)}
          </Label>
        ))}

        {/* decoder */}
        {out.map((w, i) => (
          <Label key={`out-${w}`} x={720 + i * 140} y={TOK_Y + 50} size="sm" mono tone="accent">{w}</Label>
        ))}
        <Box x={DEC_X} y={BOX_Y} w={360} h={60} label="decoder" labelSize="sm" tone="accent" fill="soft" />
        <Box x={qx} y={VEC_Y} w={110} h={48} label="Q" labelSize="sm" mono tone="accent" fill="soft" show={s >= 1} glow={s === 1} />
                <Label x={DEC_X} y={VEC_Y + 52} size="xs" tone="accent" show={s === 1} delay={0.4}>query: what am I looking for?</Label>
        <Label x={260} y={VEC_Y + 52} size="xs" tone="info" show={s === 1} delay={0.8}>keys to match, values to hand over</Label>
      </Place>

      {/* query → each key, thickness by weight; the weight rides on the arc */}
      {main &&
        SRC.map((w, i) => (
          <Arrow
            key={`q-${w}-${second ? 2 : 1}`}
            from={[qx, VEC_Y - 26]}
            to={[srcX(i), VEC_Y - 28]}
            bend={0.3}
            tone="warning"
            width={!showW ? 'hair' : weights[i]! > 0.5 ? 'bold' : 'hair'}
            dashed={!showW}
            show={s >= 1}
            delay={0.4 + i * 0.15}
          />
        ))}
      {/* step 3: blended value flows to the decoder and becomes a word */}
      {s === 3 && <Travel key="blend" path={[[srcX(2), VEC_Y - 80], [srcX(2), 230], [DEC_X, 230]]} label="80% noir" tone="warning" duration={1.6} delay={0.4} absorb />}
      <Box x={DEC_X} y={230} w={170} h={50} label="black" labelSize="sm" mono tone="success" fill="soft" show={s === 3} delay={2} glow />
      <Box x={DEC_X} y={230} w={170} h={50} label="cat" labelSize="sm" mono tone="success" fill="soft" show={s === 4} delay={1.6} glow />
      <Label x={260} y={230} size="xs" tone="info" show={s === 4} delay={0.4} wrap={360}>same encoder vectors, reused at every output step</Label>

      {/* step 5: where it sits inside a decoder block */}
      <Place show={s === 5}>
        <Box x={330} y={420} w={420} h={380} tone="accent" fill="none" dashed />
        <Label x={140} y={250} anchor="start" size="xs" tone="faint">one decoder block</Label>
        <Box x={330} y={540} w={340} h={64} label="masked self-attention" sub="output looks at earlier output" labelSize="sm" tone="accent" fill="soft" delay={0.2} />
        <Box x={330} y={430} w={340} h={64} label="cross-attention" sub="output looks at the input" labelSize="sm" tone="warning" fill="soft" delay={0.5} glow />
        <Box x={330} y={320} w={340} h={64} label="feed-forward" sub="each token on its own" labelSize="sm" tone="ink" fill="surface" delay={0.8} />
        <Arrow from={[330, 506]} to={[330, 464]} tone="faint" width="hair" delay={0.4} />
        <Arrow from={[330, 396]} to={[330, 354]} tone="faint" width="hair" delay={0.7} />
        <Box x={760} y={430} w={180} h={56} label="encoder vectors" labelSize="xs" tone="info" fill="soft" delay={0.5} />
        <Arrow from={[668, 430]} to={[502, 430]} tone="info" width="base" delay={0.7} label="K, V" />
        <Label x={760} y={560} size="sm" tone="muted" wrap={320} delay={1.2}>also: an image generator looking at the text prompt</Label>
      </Place>

      <Place show={s === 6} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>Cross-attention</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="accent">query: from the output being written (decoder)</Label>
        <Label x={100} y={430} anchor="start" size="sm" tone="info">keys and values: from the input (encoder), computed once</Label>
        <Label x={100} y={480} anchor="start" size="sm" tone="warning">softmax weights pick which source words to blend</Label>
        <Label x={100} y={530} anchor="start" size="sm" tone="muted">self-attention: all three from the same sequence</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Looking at the source while writing',
  steps: [
    { caption: 'A translator model has read "le chat noir". Its **encoder** ran once and produced one vector per French word. The **decoder** has written "the" and must now choose the next English word.', duration: 11000 },
    { caption: 'In self-attention, queries, keys and values all come from one sequence. In **cross-attention** the **query** comes from the decoder, from the word being written, while the **keys** and **values** come from the encoder\'s vectors for the input.', duration: 13000 },
    {
      caption: 'The query is compared with each key, and softmax turns the scores into weights: 0.08 for "le", 0.12 for "chat" and **0.80 for "noir"**. (Scores are illustrative.) The model learned these alignments from translated pairs.',
      checkpoint: {
        prompt: 'After "the", the decoder is about to write "black". Which source word should its query weight most?',
        options: ['"le"', '"chat"', '"noir"'],
        answer: 2,
        explanation: '"noir" means "black", so its key matches this query best and it gets most of the weight.',
      },
      duration: 12500,
    },
    { caption: 'The decoder receives the **weighted blend of the values**: 80% the information from "noir". That blend flows into the rest of the decoder block, which writes **"black"**.', duration: 11500 },
    { caption: 'Next step: the decoder has written "the black". The new query matches "chat" best, so the weights shift to 0.09, 0.74, 0.17 and the model writes **"cat"**. The encoder vectors are reused, not recomputed.', duration: 12500 },
    { caption: 'Inside every decoder block there are three steps: **masked self-attention** over the output so far, **cross-attention** to the encoder, then feed-forward. Cross-attention needs no causal mask: the whole source is known. The same idea lets an image generator look at its text prompt.', duration: 14000 },
    { caption: 'Interview answer: cross-attention takes queries from one sequence and keys and values from another. In an encoder-decoder, each output token queries the encoder\'s vectors, softmaxes the scores and blends their values, so it focuses on the source words it is translating.', duration: 12500 },
  ],
  Scene,
});
