'use client';
import { Fragment } from 'react';
import { Arrow, BarChart, Box, Cells, CodeBlock, Label, Matrix, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   query accent · keys info · values success · scores warning · saturation / problems danger
 * All vectors are illustrative 2-number vectors; scores, weights and the output are computed below.
 */

const TOK = ['the', 'cat', 'sat', 'it'] as const;
const Q_IT = [1.8, 0.3];
const K = [
  [0.1, 0.0],
  [2.0, 0.2],
  [0.2, 1.5],
  [0.6, 0.4],
];
const V = [
  [0.0, 0.1],
  [0.9, 0.2],
  [0.1, 0.9],
  [0.3, 0.3],
];
const D = 2;
const dot = (a: readonly number[], b: readonly number[]) => a.reduce((s, v, i) => s + v * b[i]!, 0);
const softmax = (xs: readonly number[]) => {
  const e = xs.map(Math.exp);
  const z = e.reduce((p, q) => p + q, 0);
  return e.map((v) => v / z);
};
const SCORES = K.map((k) => dot(Q_IT, k));
const SCALED = SCORES.map((v) => v / Math.sqrt(D));
const W = softmax(SCALED);
const OUT = [0, 1].map((d) => W.reduce((acc, w, j) => acc + w * V[j]![d]!, 0));

// the √d demo: typical scores for 64-number vectors (illustrative), before and after ÷ √64
const BIG = [8, 2, -3, 1];
const P_BIG = softmax(BIG);
const P_SCALED = softmax(BIG.map((v) => v / 8));

const CODE = `def attention(Q, K, V):
    d = K.shape[1]
    scores = Q @ K.T / np.sqrt(d)
    w = np.exp(scores)
    w = w / w.sum(axis=1, keepdims=True)
    return w @ V`;

const CELL = 72;
const YM = 300;
const rowY = (i: number) => YM + i * CELL + CELL / 2;
const KX = 140;
const SX = 340;
const WX = 470;
const VX = 640;
const f2 = (v: number | string) => Number(v).toFixed(2);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grid = s === 2 || s === 3 || s === 5 || s === 6;

  return (
    <>
      <SceneTitle sub="search with a query, blend the values">Queries, keys and values</SceneTitle>

      {/* 0: the search analogy */}
      {s === 0 && (
        <>
          <Box x={150} y={400} w={200} h={70} label="query" sub="&quot;cat facts&quot;" labelSize="sm" tone="accent" fill="soft" />
          {[
            ['Cats sleep a lot', 'cats sleep 15 hours…', 'success'],
            ['Tax deadlines', 'file by April…', 'muted'],
            ['Cat food guide', 'cats need protein…', 'success'],
          ].map(([key, body, t], i) => (
            <Fragment key={key}>
              <Box x={500} y={260 + i * 140} w={230} h={64} label={key} labelSize="sm" tone="info" fill="soft" tag={i === 0 ? 'key (title)' : undefined} delay={0.3} />
              <Box x={805} y={260 + i * 140} w={290} h={64} label={body} labelSize="sm" tone={t as Tone} fill="surface" tag={i === 0 ? 'value (body)' : undefined} delay={0.5} />
              <Arrow from={[250, 400]} to={[385, 260 + i * 140]} tone="accent" width={i === 1 ? 'hair' : 'bold'} dashed={i === 1} delay={0.9} />
            </Fragment>
          ))}
          <Label x={500} y={680} size="sm" tone="muted" wrap={820} delay={1.4}>match the query against every key, hand back the matching values</Label>
        </>
      )}

      {/* 1: three learned projections */}
      {s === 1 && (
        <>
          <Cells values={[0.5, 0.5, 0.2]} x={90} y={420} cell={60} indices={false} label="&quot;it&quot; vector x" />
          {[
            ['W_Q', 'query q', 'what am I looking for?', 'accent', 260],
            ['W_K', 'key k', 'what do I offer to match on?', 'info', 420],
            ['W_V', 'value v', 'what do I hand over?', 'success', 580],
          ].map(([m, name, role, t, y], i) => (
            <Fragment key={m as string}>
              <Arrow from={[280, 420]} to={[380, y as number]} tone={t as Tone} delay={0.3 + i * 0.3} />
              <Box x={440} y={y as number} w={110} h={60} label={m as string} labelSize="sm" mono tone={t as Tone} fill="surface" delay={0.3 + i * 0.3} />
              <Arrow from={[495, y as number]} to={[560, y as number]} tone={t as Tone} delay={0.5 + i * 0.3} />
              <Box x={650} y={y as number} w={160} h={60} label={name as string} labelSize="sm" tone={t as Tone} fill="soft" delay={0.5 + i * 0.3} />
              <Label x={740} y={(y as number) + 0} anchor="start" size="xs" tone="muted" wrap={250} delay={0.7 + i * 0.3}>{role as string}</Label>
            </Fragment>
          ))}
        </>
      )}

      {/* 2–6: the worked example for "it" */}
      <Place show={grid}>
        <Label x={SX - 20} y={210} size="sm" anchor="end" tone="accent" weight={650}>query of "it"</Label>
        <Cells values={Q_IT} x={SX} y={210} cell={CELL} indices={false} highlight={{ 0: 'accent', 1: 'accent' }} />
        <Label x={KX + CELL} y={YM - 26} size="sm" tone="info">keys K</Label>
        {TOK.map((t, i) => (
          <Label key={`r${t}`} x={KX - 18} y={rowY(i)} size="sm" mono anchor="end" tone="ink">{t}</Label>
        ))}
        <Matrix data={K} x={KX} y={YM} cell={CELL} format={(v) => Number(v).toFixed(1)} colHighlight={{ 0: 'info', 1: 'info' }} brackets={false} />
      </Place>
      <Place show={grid && s >= 3}>
        <Label x={SX + CELL / 2} y={YM - 26} size="sm" tone="warning">{s >= 5 ? `÷ √${D}` : 'q · k'}</Label>
        <Matrix data={(s >= 5 ? SCALED : SCORES).map((v) => [v])} x={SX} y={YM} cell={CELL} format={f2} brackets={false} highlight={[{ r: 1, c: 0, tone: 'warning' }]} />
      </Place>
      <Place show={grid && s >= 5}>
        <Label x={WX + CELL / 2} y={YM - 26} size="sm" tone="accent">softmax</Label>
        <Matrix data={W.map((v) => [v])} x={WX} y={YM} cell={CELL} format={f2} brackets={false} highlight={W.map((_, j) => ({ r: j, c: 0, tone: (j === 1 ? 'accent' : 'faint') as Tone }))} />
      </Place>
      <Label x={640} y={680} size="sm" mono tone="warning" show={s === 3} delay={0.6}>{`cat: 1.8×2.0 + 0.3×0.2 = ${SCORES[1]!.toFixed(2)}`}</Label>

      {/* 6: blend the values */}
      <Place show={s === 6}>
        <Label x={VX + CELL} y={YM - 26} size="sm" tone="success">values V</Label>
        <Matrix data={V} x={VX} y={YM} cell={CELL} format={(v) => Number(v).toFixed(1)} rowHighlight={{ 1: 'success' }} brackets={false} />
        <Label x={VX + CELL + 60} y={210} size="sm" tone="success" weight={650} anchor="middle">{`output = [${OUT.map((v) => v.toFixed(2)).join(', ')}]`}</Label>
      </Place>
      {W.map((w, j) => (
        <Travel key={`v${j}`} path={[[VX + CELL, rowY(j)], [VX + 2 * CELL + 40, rowY(j)], [VX + 2 * CELL + 40, 250]]} label={w.toFixed(2)} tone="success" size="xs" duration={1.3} delay={0.5 + j * 0.3} absorb show={s === 6} />
      ))}

      {/* 4: why divide by √d */}
      {s === 4 && (
        <>
          <BarChart bars={P_BIG.map((p, i) => ({ label: String(BIG[i]), value: p, tone: (i === 0 ? 'danger' : 'muted') as Tone }))} x={80} y={260} w={360} h={280} max={1.2} format={f2} yLabel="softmax of raw scores" />
          <BarChart bars={P_SCALED.map((p, i) => ({ label: String(BIG[i]! / 8), value: p, tone: 'accent' as Tone }))} x={560} y={260} w={360} h={280} max={1.2} format={f2} yLabel="after ÷ √64 = ÷ 8" />
          <Label x={260} y={640} size="sm" tone="danger" wrap={380}>almost one-hot: weights barely move, training gets no signal</Label>
          <Label x={740} y={640} size="sm" tone="accent" wrap={380} delay={0.6}>soft again: every token still gets some weight</Label>
        </>
      )}

      {/* 7: the whole thing at once */}
      {s === 7 && (
        <>
          <Label x={500} y={240} size="lg" mono tone="accent" weight={650}>softmax(Q Kᵀ / √d) V</Label>
          <CodeBlock code={CODE} x={130} y={330} w={740} delay={0.5} />
          <Label x={500} y={650} size="sm" tone="muted" wrap={800} delay={1}>one row of Q per token: every query against every key, at once</Label>
        </>
      )}

      <Box x={500} y={400} w={840} h={240} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={340} size="md" weight={650} wrap={760} show={c.at(8)}>
        Query matches keys, values get blended
      </Label>
      <Label x={500} y={430} size="sm" tone="muted" wrap={760} show={c.at(8)} delay={0.2}>
        Three learned projections; divide by √d so softmax stays soft and training keeps a signal.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Search with a query, blend the values',
  steps: [
    { caption: 'Think of a search engine. Your **query** is compared with each document\'s title, its **key**. The engine hands back the bodies, the **values**, of the documents whose keys match best.', duration: 11000 },
    { caption: 'Attention gives every token all three. The model learns three weight matrices; multiplying a token\'s vector by each one gives its **query** (what it looks for), **key** (what it offers to match on) and **value** (what it hands over).', duration: 13000 },
    { caption: 'Follow the token "it" in "the cat sat it" (illustrative 2-number vectors). Its query looks for a noun. Every token, "it" included, has a key. Separate roles let a token look for something different from what it advertises.', duration: 12500 },
    { caption: `Score the query against every key with a dot product. "cat" scores highest, ${SCORES[1]!.toFixed(2)}: its key matches what "it" is looking for.`, duration: 10500 },
    {
      caption: 'Real vectors have many more numbers, and a dot product adds one product per number, so scores get large: for 64 numbers, around ±8. Softmax of 8, 2, −3, 1 gives 0.997 to one token. Dividing by √64 = 8 makes it soft again.',
      checkpoint: {
        prompt: 'Softmax gets raw scores 8, 2, −3 and 1. What does it do with them?',
        options: ['Spreads the weight fairly evenly', 'Puts almost all the weight on the first token', 'Gives the negative score the most weight'],
        answer: 1,
        explanation: 'e⁸ is about 400 times e². The first token takes 0.997 of the weight, so small changes to the scores barely change the weights and training gets almost no signal.',
      },
      duration: 14000,
    },
    { caption: `So our scores are divided by √d, here √${D}, then softmaxed. "cat" gets ${W[1]!.toFixed(2)} of the attention of "it".`, duration: 10000 },
    { caption: `Now blend the **values**, not the keys: each value is multiplied by its weight and added up. The output for "it", [${OUT.map((v) => v.toFixed(2)).join(', ')}], is mostly the value of "cat".`, duration: 11500 },
    { caption: 'For every token at once, Q, K and V are matrices with one row per token: softmax(QKᵀ/√d)V. That is the whole attention formula, a few lines of NumPy.', duration: 11000 },
    { caption: 'Interview answer: each token is projected into a query, a key and a value. Attention scores queries against keys, divides by √d so softmax does not saturate, and returns the softmax-weighted sum of the values.', duration: 11500 },
  ],
  Scene,
});
