'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tokens ink · router warning · chosen (active) experts accent · idle experts faint
 *   mixed output success · costs and pitfalls danger
 * Router scores and parameter sizes are illustrative; weights are the softmax of the top-2 scores, computed below.
 */

const E = 8;
const CAT = [0.1, 0.4, 1.9, -0.3, 0.2, 1.5, 0.0, -0.5];
const PARIS = [-0.2, 1.7, 0.1, 0.3, -0.4, 0.0, 1.2, 0.5];
const top2 = (sc: number[]) => [...sc.keys()].sort((a, b) => sc[b]! - sc[a]!).slice(0, 2);
const mix = (sc: number[], idx: number[]) => {
  const e = idx.map((i) => Math.exp(sc[i]!));
  const t = e[0]! + e[1]!;
  return e.map((v) => v / t);
};

const TX = 100;
const RX = 270;
const EX = 540;
const ey = (i: number) => 195 + i * 62;
const MIDY = (ey(0) + ey(E - 1)) / 2;
const CX = 860;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dense = s === 0;
  const moe = s >= 1 && s <= 4;
  const paris = s === 4;
  const sc = paris ? PARIS : CAT;
  const pick = top2(sc);
  const w = mix(sc, pick);
  const routed = s >= 2 && s <= 4;
  const token = paris ? 'Paris' : 'cat';

  return (
    <>
      <SceneTitle sub="a router sends each token to only a few experts">Mixture of experts</SceneTitle>

      {/* token on the left */}
      <Place show={s <= 4}>
        <Box x={TX} y={MIDY} w={120} h={56} label={token} labelSize="sm" mono tone="ink" fill="surface" />
      </Place>

      {/* step 0: dense feed-forward */}
      <Place show={dense}>
        <Box x={EX} y={MIDY} w={260} h={480} label="one big feed-forward" sub="all weights, every token" labelSize="sm" tone="accent" fill="soft" />
        <Arrow from={[TX + 62, MIDY]} to={[EX - 134, MIDY]} tone="faint" width="base" />
        <Meter x={700} y={MIDY} w={270} value={1} tone="danger" label="used per token" valueLabel="100%" duration={1} delay={0.6} />
      </Place>
      {dense && <Travel key="dense" path={[[TX + 62, MIDY], [EX + 134, MIDY]]} label="cat" tone="ink" duration={1.4} delay={0.4} absorb />}

      {/* step 1–4: router and experts */}
      <Place show={moe}>
        <Box x={RX} y={MIDY} w={130} h={70} label="router" labelSize="sm" tone="warning" fill="soft" glow={s === 1} />
        <Arrow from={[TX + 62, MIDY]} to={[RX - 67, MIDY]} tone="faint" width="base" />
        {Array.from({ length: E }, (_, i) => {
          const on = routed && pick.includes(i);
          return (
            <Fragment key={`e-${i}`}>
              <Box x={EX} y={ey(i)} w={170} h={48} label={`expert ${i + 1}`} labelSize="xs" tone={on ? 'accent' : routed ? 'faint' : 'ink'} fill={on ? 'soft' : 'surface'} glow={on} delay={s === 1 ? 0.1 * i : 0} />
              <Label x={EX + 100} y={ey(i)} anchor="start" size="xs" mono tone={on ? 'warning' : 'faint'} show={routed}>{sc[i]!.toFixed(1)}</Label>
              <Arrow from={[RX + 67, MIDY]} to={[EX - 87, ey(i)]} tone={on ? 'warning' : 'faint'} width={on ? 'base' : 'hair'} dashed={!on} show={s >= 1} />
            </Fragment>
          );
        })}
        <Label x={EX + 120} y={ey(0) - 44} size="xs" tone="warning" show={routed}>router score</Label>
      </Place>
      {routed &&
        pick.map((i, k) => (
          <Travel key={`go-${token}-${i}`} path={[[RX + 67, MIDY], [EX - 87, ey(i)]]} label={token} tone="ink" size="xs" duration={0.9} delay={0.6 + k * 0.2} absorb />
        ))}

      {/* step 3–4: weighted mix */}
      <Place show={s === 3 || s === 4}>
        {pick.map((i, k) => (
          <Arrow key={`mix-${token}-${i}`} from={[EX + 175, ey(i)]} to={[CX - 82, MIDY]} tone="success" width="base" label={w[k]!.toFixed(2)} labelSize="sm" delay={1} />
        ))}
        <Box x={CX} y={MIDY} w={160} h={64} label="weighted sum" labelSize="xs" tone="success" fill="soft" delay={1.3} />
        <Label x={CX} y={MIDY + 70} size="xs" tone="success" delay={1.6}>{`${w[0]!.toFixed(1)}·E${pick[0]! + 1} + ${w[1]!.toFixed(1)}·E${pick[1]! + 1}`}</Label>
      </Place>
      <Label x={CX} y={ey(E - 1)} size="xs" tone="muted" wrap={240} show={paris} delay={1.8}>each token, in each layer, picks its own experts</Label>

      {/* step 5: total vs active */}
      <Place show={s === 5}>
        <Label x={120} y={220} anchor="start" size="sm" weight={650}>shared 2B (attention, embeddings) + 8 experts × 1B, top-2</Label>
        <Meter x={120} y={320} w={760} value={1} tone="ink" label="total parameters (stored)" valueLabel="10B" duration={1} delay={0.3} />
        <Meter x={120} y={420} w={760} value={0.4} tone="accent" label="active per token (used)" valueLabel="4B" duration={1} delay={0.8} />
        <Label x={120} y={500} anchor="start" size="sm" tone="muted" delay={1.4}>active = 2B shared + 2 × 1B experts (sizes illustrative)</Label>
      </Place>

      {/* step 6: trade-offs */}
      <Place show={s === 6}>
        <Box x={260} y={380} w={380} h={240} tone="success" fill="soft" delay={0.2} />
        <Label x={260} y={300} size="sm" weight={650} tone="success" delay={0.2}>wins</Label>
        <Label x={260} y={380} size="sm" wrap={330} delay={0.3}>compute per token of a 4B model, capacity closer to a 10B model</Label>
        <Box x={740} y={380} w={380} h={240} tone="danger" fill="soft" delay={0.6} />
        <Label x={740} y={300} size="sm" weight={650} tone="danger" delay={0.6}>costs</Label>
        <Label x={740} y={390} size="sm" wrap={330} delay={0.7}>all 10B must sit in memory; the router needs a balancing penalty so no expert is overloaded</Label>
      </Place>

      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>Mixture of experts</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="warning">router scores experts; each token uses its top few</Label>
        <Label x={100} y={430} anchor="start" size="sm" tone="success">output = softmax-weighted sum of the chosen experts</Label>
        <Label x={100} y={480} anchor="start" size="sm" tone="accent">compute follows active parameters</Label>
        <Label x={100} y={530} anchor="start" size="sm" tone="danger">memory follows total parameters; keep load balanced</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'A router picks a few experts per token',
  steps: [
    { caption: 'In a normal, **dense** transformer block, every token goes through the same feed-forward network and uses **all** of its weights. Make the network bigger, and every token gets more expensive.', duration: 10500 },
    { caption: 'A **mixture of experts** (MoE) replaces that network with several smaller ones, the **experts**, here 8. A tiny **router** layer sits in front and gives every expert a score for the current token.', duration: 11500 },
    { caption: 'For the token "cat" the router scores all 8 experts and keeps the **top 2**: experts 3 and 6. Only those two run. The other six stay idle for this token. (Scores are illustrative.)', duration: 11500 },
    { caption: 'The two outputs are mixed by a softmax over their scores: **0.6 × expert 3 + 0.4 × expert 6**. The result continues through the block, just as a dense feed-forward output would.', duration: 11000 },
    { caption: 'The next token, "Paris", gets different scores and goes to experts 2 and 7, mixed 0.62 and 0.38. Every token, in every MoE layer, picks its own experts. Attention is still shared by all tokens.', duration: 12000 },
    {
      caption: 'Count the parameters. Shared parts hold 2B (billion) and each expert 1B, so the model **stores 10B**. But each token uses only 2B + 2 × 1B = **4B active** parameters.',
      checkpoint: {
        prompt: 'Shared attention and embeddings: 2B parameters. Experts: 8 × 1B, and each token uses the top 2. How many parameters does one token actually use?',
        options: ['2B', '4B', '10B'],
        answer: 1,
        explanation: 'Every token uses the shared 2B plus its 2 chosen experts of 1B each: 4B active, out of 10B stored.',
      },
      duration: 12500,
    },
    { caption: 'The trade-off: compute per token is like a 4B model, while capacity to hold knowledge is closer to 10B. But all 10B must sit in memory, and a lazy router could send everything to a few favourites, so training adds a **balancing** penalty.', duration: 14000 },
    { caption: 'Interview answer: an MoE layer replaces one feed-forward network with many experts and a router that sends each token to the top few. Every expert is stored, but each token uses only its chosen ones, so compute follows active parameters while memory and capacity follow the total.', duration: 13000 },
  ],
  Scene,
});
