'use client';
import { Fragment } from 'react';
import { Arrow, Box, Cells, CodeBlock, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   token vector x ink · feed-forward network info · residual shortcut success
 *   layer norm warning · attention (between tokens) accent · gradient danger
 * x and f(x) are illustrative (they match explanation.md); the sum and the layer-norm
 * output are computed below. The hidden-layer numbers are illustrative too.
 */

const X = [1.0, -0.5, 2.0, 0.3];
const FX = [0.2, 0.1, -0.4, 0.0];
const SUM = X.map((v, i) => +(v + FX[i]!).toFixed(1));
const MEAN = SUM.reduce((a, b) => a + b, 0) / SUM.length;
const SD = Math.sqrt(SUM.reduce((a, b) => a + (b - MEAN) ** 2, 0) / SUM.length);
const NORM = SUM.map((v) => (v - MEAN) / SD);
const HID = [0.9, -1.2, 0.4, -0.3, 1.5, -0.8, 0.2, -0.1, 0.7, -1.0, 1.1, -0.6, 0.3, -0.2, 0.8, -0.5];
const RELU = HID.map((v) => Math.max(0, v));

const f1 = (v: number) => v.toFixed(1);
const f2 = (v: number) => v.toFixed(2);
const sign = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '0');
const allTone = (n: number, tone: Tone) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, tone]));
const TOKS = ['the', 'cat', 'sat'] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  return (
    <>
      <SceneTitle sub="feed-forward, residual, layer norm">The rest of the block</SceneTitle>

      {/* 0: attention moves info between tokens, FFN works within each */}
      {s === 0 && (
        <>
          {TOKS.map((t, i) => (
            <Fragment key={t}>
              <Box x={220 + i * 280} y={250} w={150} h={56} label={t} mono labelSize="sm" />
              <Box x={220 + i * 280} y={480} w={150} h={70} label="FFN" sub="same weights" tone="info" fill="soft" delay={1.4 + i * 0.2} />
              <Arrow from={[220 + i * 280, 280]} to={[220 + i * 280, 444]} tone="info" trim={[4, 4]} delay={1.2 + i * 0.2} />
            </Fragment>
          ))}
          <Arrow from={[220, 220]} to={[500, 220]} bend={0.3} tone="accent" trim={[6, 6]} delay={0.3} />
          <Arrow from={[780, 220]} to={[500, 220]} bend={-0.3} tone="accent" trim={[6, 6]} delay={0.5} />
          <Label x={500} y={155} size="sm" tone="accent" delay={0.6}>attention: between tokens</Label>
          <Label x={500} y={590} size="sm" tone="info" delay={1.8}>feed-forward: within each token, on its own</Label>
        </>
      )}

      {/* 1: expand, activate, shrink */}
      {s === 1 && (
        <>
          <Cells values={X.map(f1)} x={326} y={210} cell={84} gap={4} indices={false} />
          <Label x={690} y={210} size="sm" anchor="start" tone="muted">x: one token</Label>
          <Arrow from={[500, 255]} to={[500, 300]} tone="info" delay={0.6} />
          <Label x={520} y={278} size="xs" anchor="start" tone="info" delay={0.6}>1. expand to 16 numbers (× W₁)</Label>
          <Cells values={HID.map(sign)} x={54} y={330} cell={52} gap={4} indices={false} highlight={allTone(16, 'info')} delay={0.9} stagger={0.02} />
          <Arrow from={[500, 362]} to={[500, 405]} tone="info" delay={2.0} />
          <Label x={520} y={384} size="xs" anchor="start" tone="info" delay={2.0}>2. activate: ReLU turns negatives into 0</Label>
          <Cells values={RELU.map(sign)} x={54} y={435} cell={52} gap={4} indices={false} highlight={Object.fromEntries(RELU.map((v, i) => [i, v > 0 ? 'info' : 'muted']))} dim={RELU.flatMap((v, i) => (v > 0 ? [] : [i]))} delay={2.3} stagger={0.02} />
          <Arrow from={[500, 467]} to={[500, 512]} tone="info" delay={3.4} />
          <Label x={520} y={490} size="xs" anchor="start" tone="info" delay={3.4}>3. shrink back to 4 numbers (× W₂)</Label>
          <Cells values={FX.map(f1)} x={326} y={560} cell={84} gap={4} indices={false} highlight={allTone(4, 'info')} delay={3.7} />
          <Label x={690} y={560} size="sm" anchor="start" tone="info" delay={3.7}>f(x)</Label>
          <Label x={500} y={660} size="xs" tone="muted" delay={4}>hidden layer shows only signs; all numbers illustrative</Label>
        </>
      )}

      {/* 2: same weights for every token */}
      {s === 2 && (
        <>
          {TOKS.map((t, i) => (
            <Fragment key={t}>
              <Box x={220 + i * 280} y={230} w={150} h={56} label={t} mono labelSize="sm" />
              <Travel path={[[220 + i * 280, 262], [220 + i * 280, 470]]} tone="ink" w={60} h={26} duration={1.4} delay={0.4 + i * 0.25} absorb />
              <Box x={220 + i * 280} y={400} w={190} h={110} label="FFN" sub="W₁ · ReLU · W₂" tone="info" fill="soft" />
              <Arrow from={[220 + i * 280, 455]} to={[220 + i * 280, 540]} tone="info" trim={[2, 4]} delay={1.6 + i * 0.25} />
              <Box x={220 + i * 280} y={570} w={150} h={50} label={`f(${t})`} mono labelSize="sm" tone="info" delay={1.8 + i * 0.25} />
            </Fragment>
          ))}
          <Label x={500} y={660} size="sm" tone="muted" wrap={820} delay={2.4}>one shared set of weights; tokens do not talk to each other here</Label>
        </>
      )}

      {/* 3–5: residual connection */}
      {s >= 3 && s <= 5 && (
        <>
          <Cells values={X.map(f1)} x={100} y={245} cell={84} gap={4} indices={false} label="x" />
          <Box x={720} y={245} w={200} h={80} label="sublayer f" sub="attention or FFN" tone="info" fill="soft" />
          <Arrow from={[452, 245]} to={[618, 245]} tone="info" trim={[2, 2]} />
          <Arrow from={[274, 290]} to={[274, 425]} tone="success" width="bold" delay={0.4} />
          <Label x={290} y={358} size="sm" anchor="start" tone="success" delay={0.5}>shortcut: x skips around</Label>
          <Arrow from={[720, 286]} to={[720, 424]} tone="info" delay={0.6} />
          <Cells values={X.map(f1)} x={100} y={470} cell={84} gap={4} indices={false} delay={0.5} />
          <Label x={500} y={470} size="lg" weight={650} tone="success" delay={1.0}>+</Label>
          <Cells values={(s === 4 ? [0, 0, 0, 0] : FX).map(f1)} x={552} y={470} cell={84} gap={4} indices={false} highlight={allTone(4, 'info')} delay={s === 3 ? 0.8 : 0} />
          <Label x={726} y={535} size="sm" tone="info" delay={s === 3 ? 0.8 : 0}>{s === 4 ? 'f(x) = all zeros' : 'f(x): the change'}</Label>
          {s !== 4 && <Cells values={(s === 5 ? X : SUM).map(f1)} x={326} y={630} cell={84} gap={4} indices={false} highlight={allTone(4, 'success')} delay={1.3} />}
          {s !== 4 && <Label x={500} y={695} size="sm" mono tone="success" delay={1.3}>{s === 5 ? 'x + 0 = x: passes through untouched' : 'x + f(x)'}</Label>}
          {s === 4 && <Label x={500} y={630} size="md" tone="muted" delay={0.6}>what comes out?</Label>}
          {s === 5 && <Travel path={[[274, 520], [274, 300]]} tone="danger" label="gradient" w={100} h={28} duration={1.6} delay={2.4} />}
        </>
      )}

      {/* 6: layer norm */}
      {s === 6 && (
        <>
          <Cells values={SUM.map(f1)} x={302} y={220} cell={96} gap={4} indices={false} />
          <Label x={716} y={220} size="sm" anchor="start" tone="muted">x + f(x): one token</Label>
          <Label x={500} y={305} size="sm" mono tone="warning" delay={0.6}>{`mean = ${MEAN.toFixed(3)}   spread = ${SD.toFixed(2)}`}</Label>
          <Arrow from={[500, 330]} to={[500, 398]} tone="warning" delay={1.0} />
          <Label x={520} y={364} size="xs" anchor="start" tone="warning" delay={1.0}>(value − mean) ÷ spread</Label>
          <Cells values={NORM.map(f2)} x={302} y={450} cell={96} gap={4} indices={false} highlight={allTone(4, 'warning')} delay={1.4} />
          <Label x={716} y={450} size="sm" anchor="start" tone="warning" delay={1.4}>mean 0, spread 1</Label>
          <Label x={500} y={580} size="sm" tone="muted" wrap={800} delay={2.2}>then a learned scale and shift; each token is normalised on its own</Label>
        </>
      )}

      {/* 7: how they fit (pre-norm) */}
      <Place show={s === 7}>
        <CodeBlock code={'x = x + Attention(LayerNorm(x))\nx = x + FFN(LayerNorm(x))'} x={150} y={190} w={700} title="one block (pre-norm)" highlight={[1]} />
        <Label x={250} y={420} size="sm" tone="warning">LayerNorm first</Label>
        <Label x={500} y={420} size="sm" tone="info">then the sublayer</Label>
        <Label x={750} y={420} size="sm" tone="success">then add x back</Label>
        <Label x={500} y={520} size="sm" tone="muted" wrap={800} delay={0.8}>stack dozens of these: values stay stable and gradients keep a direct path</Label>
      </Place>

      <Box x={500} y={400} w={840} h={240} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={340} size="md" weight={650} wrap={760} show={c.at(8)}>
        Mix, process, add back, rescale
      </Label>
      <Label x={500} y={430} size="sm" tone="muted" wrap={760} show={c.at(8)} delay={0.2}>
        Attention mixes across tokens, the FFN processes each token, residuals add the input back, layer norm keeps values stable.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The rest of the block',
  steps: [
    { caption: 'A transformer block has more than attention. **Attention** moves information **between** tokens. Then a **feed-forward network** (FFN) works **within** each token, on its own.', duration: 11000 },
    { caption: 'The FFN is a small two-layer network. **Expand**: multiply the token\'s 4 numbers by a weight matrix to get 16. **Activate**: ReLU keeps positives and turns negatives into 0. **Shrink**: multiply back down to 4. (Numbers illustrative.)', duration: 15000 },
    { caption: 'Every token goes through the **same** FFN weights, separately. No token looks at another here. Most of a model\'s parameters live in these FFN weights.', duration: 11000 },
    { caption: 'A **residual connection**: the sublayer\'s output does not replace x, it is **added** to x. So the sublayer only has to learn a change: 1.0 + 0.2 = 1.2, and so on.', duration: 12500 },
    { caption: 'Suppose this sublayer has nothing useful to add and outputs all zeros.', duration: 6000 },
    {
      caption: 'x + 0 = x: the token **passes through untouched**. The same shortcut also gives gradients a direct path back through a deep stack, so early blocks still learn.',
      checkpoint: {
        prompt: 'A sublayer with a residual connection outputs all zeros. What comes out of the block step?',
        options: ['All zeros', 'The input x, unchanged', 'An error'],
        answer: 1,
        explanation: 'The output is x + f(x). With f(x) = 0 that is just x, so the token passes through.',
      },
      duration: 12500,
    },
    { caption: '**Layer norm** stops values drifting as blocks add up. It takes one token\'s vector, subtracts its mean and divides by its spread, so it ends with mean 0 and spread 1. Then a learned scale and shift are applied.', duration: 14000 },
    { caption: 'Most current LLMs normalise **before** each sublayer: layer norm, then attention or FFN, then add x back. These two lines are one block, stacked dozens of times.', duration: 12000 },
    { caption: 'Interview answer: attention mixes across tokens; the FFN expands, activates and shrinks each token on its own; residuals add each sublayer\'s input back so it learns a change and gradients flow; layer norm keeps each token\'s values stable.', duration: 13000 },
  ],
  Scene,
});
