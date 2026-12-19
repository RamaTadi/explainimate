'use client';
import { Fragment } from 'react';
import { Arrow, Box, CodeBlock, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   token vectors ink · attention (tokens sharing information) accent
 *   feed-forward (each token alone) info · the residual add / same shape success
 *   the predicted next token warning
 */

const TOK = ['The', 'cat', 'sat', 'on', 'the'] as const;

// left: the whole stack
const LX = 180;
const SW = 280;
const STACK = [
  { id: 'emb', y: 640, label: 'embedding + position' },
  { id: 'b1', y: 555, label: 'block 1' },
  { id: 'b2', y: 475, label: 'block 2' },
  { id: 'bN', y: 345, label: 'block N' },
  { id: 'out', y: 260, label: 'output layer' },
] as const;

// right: inside one block
const colX = (i: number) => 480 + i * 105;
const IN_Y = 610;
const MID_Y = 420;
const FFN_Y = 335;
const OUT_Y = 235;

const CODE = `x = embed(tokens) + positions
for block in blocks:
    x = x + block.attention(norm(x))
    x = x + block.feed_forward(norm(x))
logits = output_layer(norm(x[-1]))
probs = softmax(logits)`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const detail = s >= 0 && s <= 3;
  const stackTone = (id: string) => {
    if (s === 0 && id === 'emb') return 'accent';
    if (s >= 1 && s <= 3 && id === 'b1') return 'accent';
    if (s === 4 && (id === 'b1' || id === 'b2' || id === 'bN')) return 'success';
    if (s === 5 && id === 'out') return 'warning';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="attention, then feed-forward, stacked many times">The transformer block</SceneTitle>

      {/* ---------- left: the stack ---------- */}
      <Place show={s <= 5}>
        <Label x={LX} y={700} size="sm" mono tone="muted">The cat sat on the</Label>
        {STACK.map((b) => (
          <Box key={b.id} x={LX} y={b.y} w={SW} h={54} label={b.label} labelSize="sm" tone={stackTone(b.id)} fill={stackTone(b.id) === 'ink' ? 'surface' : 'soft'} glow={s === 4 && b.id === 'bN'} />
        ))}
        <Label x={LX} y={412} size="md" tone="faint">⋮</Label>
        <Arrow from={[LX, 683]} to={[LX, 667]} tone="faint" width="hair" />
        <Arrow from={[LX, 613]} to={[LX, 582]} tone="faint" width="hair" />
        <Arrow from={[LX, 528]} to={[LX, 502]} tone="faint" width="hair" />
        <Arrow from={[LX, 318]} to={[LX, 287]} tone="faint" width="hair" />
      </Place>
      {s === 4 && <Travel key="up" path={[[LX, 555], [LX, 410]]} label="5 × d" tone="success" duration={2.4} delay={0.6} glow />}
      {s === 5 && <Travel key="top" path={[[LX, 233], [LX, 175]]} label="mat" tone="warning" duration={1} delay={0.8} glow />}

      {/* ---------- right: inside block 1 ---------- */}
      <Place show={detail}>
        <Box x={690} y={420} w={560} h={490} tone="faint" fill="none" dashed />
        <Label x={420} y={190} anchor="start" size="xs" tone="faint" show={s <= 2}>inside one block</Label>
        {TOK.map((t, i) => (
          <Box key={`in-${i}`} x={colX(i)} y={IN_Y} w={84} h={44} label={t} labelSize="xs" mono tone={s === 0 ? 'accent' : 'ink'} fill="surface" />
        ))}
        <Label x={690} y={IN_Y + 44} size="xs" tone="muted" show={s === 0}>5 vectors, d numbers each</Label>
      </Place>

      {/* attention: the last token gathers from itself and every earlier token */}
      <Place show={s >= 1 && s <= 3}>
        <Label x={690} y={515} size="sm" tone="accent" weight={650}>attention</Label>
        {TOK.map((_, i) => (
          <Arrow key={`att-${i}`} from={[colX(i), IN_Y - 24]} to={[colX(4), MID_Y + 24]} bend={i === 4 ? 0 : 0.12} tone="accent" width={i === 4 ? 'base' : 'hair'} delay={0.3 + i * 0.12} />
        ))}
        {TOK.map((_, i) => (
          <Box key={`mid-${i}`} x={colX(i)} y={MID_Y} w={84} h={44} tone={i === 4 ? 'accent' : 'ink'} fill={i === 4 ? 'soft' : 'surface'} delay={1} />
        ))}
      </Place>
      <Label x={690} y={MID_Y - 46} size="xs" tone="accent" show={s === 1} delay={1.2}>every token does this at once</Label>

      {/* feed-forward: each token alone */}
      <Place show={s >= 2 && s <= 3}>
        {TOK.map((_, i) => (
          <Fragment key={`ffn-${i}`}>
            <Box x={colX(i)} y={FFN_Y} w={84} h={44} label="FFN" labelSize="xs" tone="info" fill="soft" delay={0.2 + i * 0.1} />
            <Arrow from={[colX(i), MID_Y - 22]} to={[colX(i), FFN_Y + 24]} tone="info" width="hair" delay={0.2 + i * 0.1} />
            <Arrow from={[colX(i), FFN_Y - 22]} to={[colX(i), OUT_Y + 24]} tone="info" width="hair" delay={0.5 + i * 0.1} />
            <Box x={colX(i)} y={OUT_Y} w={84} h={44} tone={s === 3 ? 'success' : 'ink'} fill={s === 3 ? 'soft' : 'surface'} delay={0.7 + i * 0.1} glow={s === 3} />
          </Fragment>
        ))}
        <Label x={690} y={OUT_Y - 46} size="xs" tone="info" show={s === 2} delay={0.9}>one FFN, same weights for every token</Label>
      </Place>
      <Label x={690} y={705} size="xs" tone="success" mono show={s === 3} delay={0.4}>{'x = x + attention(norm(x))\nx = x + FFN(norm(x))'}</Label>
      <Label x={690} y={OUT_Y - 46} size="xs" tone="success" show={s === 3} delay={1}>5 vectors out, same size: the same shape as the input</Label>

      {/* stacking: the forward pass as code */}
      <CodeBlock x={355} y={240} w={630} code={CODE} title="sketch of a forward pass" highlight={s === 4 ? [2, 3, 4] : [5, 6]} focus show={s === 4 || s === 5} />
      <Label x={670} y={590} size="sm" tone="success" wrap={540} show={s === 4} delay={1.2}>output shape = input shape, so blocks stack; each block has its own weights</Label>
      <Label x={670} y={590} size="sm" tone="warning" wrap={540} show={s === 5} delay={1.2}>only the last token's final vector predicts the next token: "mat"</Label>

      <Place show={s === 6} delay={0.3}>
        <Box x={500} y={430} w={860} h={300} tone="ink" fill="surface" />
        <Label x={110} y={320} anchor="start" size="md" weight={650}>One forward pass</Label>
        <Label x={110} y={380} anchor="start" size="sm">tokens → embedding + position → n vectors of d numbers</Label>
        <Label x={110} y={430} anchor="start" size="sm" tone="accent">attention: tokens share information</Label>
        <Label x={110} y={480} anchor="start" size="sm" tone="info">feed-forward: each token refined on its own</Label>
        <Label x={110} y={530} anchor="start" size="sm" tone="success">norm + residual add; same shape out, so stack N blocks</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'One forward pass, block by block',
  steps: [
    { caption: 'The model reads "The cat sat on the". Each token is looked up in the **embedding** table and a position signal is added, giving 5 vectors of d numbers, one per token. These vectors go into **block 1**.', duration: 12000 },
    { caption: 'Sublayer one is **attention**. Each token\'s vector gathers information from itself and the earlier tokens; here the last "the" pulls from all five. Every token does this at the same time. Attention is the only place tokens talk to each other.', duration: 13000 },
    { caption: 'Sublayer two is the **feed-forward** network. It processes each token\'s vector on its own, using the same weights for every token. Attention mixes across tokens; feed-forward thinks about each token separately.', duration: 12000 },
    { caption: 'Each sublayer normalises its input and **adds** its result back (the residual connection), so the block nudges the vectors instead of replacing them. Five vectors of d numbers go in, five vectors of d numbers come out.', duration: 12500 },
    {
      caption: 'Because the output has the **same shape** as the input, it can go straight into block 2, then block 3, up to block N. Every block has its own weights, and each pass refines the vectors with more context.',
      checkpoint: {
        prompt: 'Block 1 returns 5 vectors of d numbers, exactly what it received. What does the model do with them next?',
        options: ['Turn them back into words before the next block', 'Feed them into another block, many times over', 'Average them into one vector and stop'],
        answer: 1,
        explanation: 'Same shape in and out means blocks can be chained. Models stack from about a dozen to around a hundred blocks, each with its own weights.',
      },
      duration: 13000,
    },
    { caption: 'After the last block, the **last token\'s** vector goes through a final norm and the **output layer**: one logit per vocabulary token. Softmax gives probabilities, and the model picks "mat". The token is appended and the whole pass runs again.', duration: 13000 },
    { caption: 'Interview answer: tokens become vectors, then pass through N stacked blocks. Each block is attention, where tokens share information, then a per-token feed-forward network, each with a norm and a residual add. The last token\'s final vector becomes the next-token logits.', duration: 12000 },
  ],
  Scene,
});
