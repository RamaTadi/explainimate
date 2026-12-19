'use client';
import { Fragment } from 'react';
import { Arrow, Box, Cells, CodeBlock, Label, Matrix, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   token vectors ink · the looking token ("sat") accent · scores warning · weights accent
 *   the other sequence in seq2seq info · new (output) vectors success
 * Token vectors are illustrative 3-number vectors; scores, weights and outputs are computed below.
 */

const TOK = ['the', 'cat', 'sat', 'on', 'mat'] as const;
const X = [
  [0.2, 0.1, 0.0],
  [1.5, 0.3, 0.2],
  [0.6, 1.4, 0.2],
  [0.1, 0.4, 0.5],
  [1.2, 0.1, 0.9],
];
const dot = (a: readonly number[], b: readonly number[]) => a.reduce((s, v, i) => s + v * b[i]!, 0);
const S = X.map((a) => X.map((b) => dot(a, b)));
const W = S.map((row) => {
  const e = row.map(Math.exp);
  const z = e.reduce((p, q) => p + q, 0);
  return e.map((v) => v / z);
});
const Y = W.map((w) => [0, 1, 2].map((d) => w.reduce((acc, wj, j) => acc + wj * X[j]![d]!, 0)));
const R = 2; // the row we follow: "sat"
const f2 = (v: number | string) => Number(v).toFixed(2);

const CODE = `scores = X @ X.T            # every pair at once
weights = softmax(scores)   # row by row
Y = weights @ X             # one new vector per token`;

const CELL = 76;
const XM = 130;
const YM = 230;
const rowY = (i: number) => YM + i * CELL + CELL / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const xView = c.during(1, 4);

  return (
    <>
      <SceneTitle sub="a sequence attends to itself">Self-attention</SceneTitle>

      {/* 0: seq2seq attention vs self-attention */}
      {s === 0 && (
        <>
          <Label x={260} y={200} size="sm" tone="muted" weight={650}>seq2seq attention</Label>
          {['le', 'chat'].map((t, i) => (
            <Box key={t} x={200 + i * 120} y={290} w={100} h={50} label={t} labelSize="sm" mono tone={i === 1 ? 'accent' : 'ink'} fill="soft" />
          ))}
          {['the', 'cat', 'sat'].map((t, i) => (
            <Fragment key={`e${t}`}>
              <Box x={140 + i * 120} y={480} w={100} h={50} label={t} labelSize="sm" mono tone="info" fill="soft" delay={0.3} />
              <Arrow from={[320, 316]} to={[140 + i * 120, 454]} tone="accent" width={i === 1 ? 'bold' : 'hair'} delay={0.6} />
            </Fragment>
          ))}
          <Label x={260} y={570} size="sm" tone="info" wrap={360} delay={0.9}>looks at a different sequence</Label>

          <Label x={740} y={200} size="sm" tone="muted" weight={650} delay={1.2}>self-attention</Label>
          {TOK.map((t, i) => (
            <Box key={`s${t}`} x={580 + i * 82} y={420} w={74} h={50} label={t} labelSize="sm" mono tone={i === R ? 'accent' : 'ink'} fill={i === R ? 'soft' : 'surface'} delay={1.2} />
          ))}
          {TOK.map((t, i) =>
            i === R ? null : (
              <Arrow key={`a${t}`} from={[580 + R * 82, 394]} to={[580 + i * 82, 394]} bend={i > R ? -0.5 : 0.5} tone="accent" width="hair" trim={[4, 4]} delay={1.6} />
            ),
          )}
          <Label x={740} y={570} size="sm" tone="accent" wrap={360} delay={2}>one sequence: every token looks at all of them, itself included</Label>
        </>
      )}

      {/* 1–4: the token vectors X, and the row we follow */}
      <Place show={xView}>
        <Label x={XM + 1.5 * CELL} y={YM - 50} size="sm" tone="muted">token vectors X (illustrative)</Label>
        {TOK.map((t, i) => (
          <Label key={`r${t}`} x={XM - 18} y={rowY(i)} size="sm" mono anchor="end" tone={i === R && s >= 2 ? 'accent' : 'ink'}>{t}</Label>
        ))}
        <Matrix data={X} x={XM} y={YM} cell={CELL} format={(v) => Number(v).toFixed(1)} rowHighlight={s >= 2 ? { [R]: 'accent' } : {}} />
      </Place>

      {/* 2: dot products of "sat" with every token */}
      <Place show={c.during(2, 4)}>
        <Label x={470} y={YM - 50} size="sm" tone="warning">score</Label>
        <Matrix data={S[R]!.map((v) => [v])} x={432} y={YM} cell={CELL} format={f2} brackets={false} highlight={[{ r: R, c: 0, tone: 'warning' }]} />
      </Place>
      {S[R]!.map((v, j) => (
        <Travel key={`t${j}`} path={[[XM + 3 * CELL + 10, rowY(R)], [XM + 3 * CELL + 30, rowY(j)], [430, rowY(j)]]} tone="warning" w={18} h={18} duration={0.9} delay={0.3 + j * 0.35} absorb show={s === 2} />
      ))}
      <Label x={520} y={650} size="sm" mono tone="warning" wrap={900} show={s === 2} delay={2.2}>
        {`sat · cat = 0.6×1.5 + 1.4×0.3 + 0.2×0.2 = ${S[R]![1]!.toFixed(2)}`}
      </Label>

      {/* 3: softmax → weights */}
      <Place show={c.during(3, 4)}>
        <Arrow from={[520, rowY(R)]} to={[566, rowY(R)]} tone="muted" />
        <Label x={614} y={YM - 50} size="sm" tone="accent">softmax</Label>
        <Matrix data={W[R]!.map((v) => [v])} x={576} y={YM} cell={CELL} format={f2} brackets={false} highlight={W[R]!.map((_, j) => ({ r: j, c: 0, tone: 'accent' as Tone }))} />
        <Label x={614} y={YM + 5 * CELL + 30} size="sm" mono tone="accent">sum = 1</Label>
      </Place>

      {/* 4: mix → new vector for "sat" */}
      <Place show={s === 4} delay={0.4}>
        <Arrow from={[662, rowY(R)]} to={[716, rowY(R)]} tone="success" />
        <Label x={845} y={rowY(R) - 70} size="sm" tone="success" weight={650}>new "sat"</Label>
        <Cells values={Y[R]!.map((v) => v.toFixed(2))} x={716} y={rowY(R)} cell={86} gap={2} indices={false} highlight={{ 0: 'success', 1: 'success', 2: 'success' }} />
        <Label x={500} y={670} size="sm" mono tone="success" wrap={900}>{`${W[R]!.map((w, j) => `${w.toFixed(2)}·${TOK[j]}`).join(' + ')}`}</Label>
      </Place>

      {/* 5: every token at once: the n × n grid */}
      <Place show={s === 5}>
        <Label x={330 + 2.5 * 80} y={YM - 50} size="sm" tone="muted">looked at</Label>
        {TOK.map((t, j) => (
          <Label key={`c${t}`} x={330 + j * 80 + 40} y={YM - 18} size="sm" mono tone="muted">{t}</Label>
        ))}
        {TOK.map((t, i) => (
          <Label key={`g${t}`} x={312} y={YM + i * 80 + 40} size="sm" mono anchor="end" tone={i === R ? 'accent' : 'ink'}>{t}</Label>
        ))}
        <Matrix data={W} x={330} y={YM} cell={80} format={f2} rowHighlight={{ [R]: 'accent' }} />
        <Label x={850} y={YM + 200} size="sm" tone="accent" wrap={220}>each row sums to 1</Label>
        <Label x={850} y={YM + 280} size="sm" tone="muted" wrap={220}>5 tokens → 25 weights</Label>
      </Place>

      {/* 6: matrix form, all in parallel */}
      {s === 6 && (
        <>
          <Matrix data={X} x={60} y={260} cell={52} format={(v) => Number(v).toFixed(1)} label="X" />
          <Matrix data={W} x={300} y={215} cell={72} format={f2} label="weights" delay={0.5} />
          <Matrix data={Y} x={770} y={260} cell={56} format={(v) => Number(v).toFixed(1)} label="Y" delay={1} />
          <Arrow from={[226, 390]} to={[290, 390]} tone="muted" />
          <Arrow from={[670, 390]} to={[760, 390]} tone="success" delay={1} />
          <CodeBlock code={CODE} x={90} y={590} w={820} lineNumbers={false} delay={1.3} />
        </>
      )}

      {/* 7: what real models add */}
      {s === 7 && (
        <>
          <Box x={500} y={260} w={820} h={84} tone="danger" fill="soft" label="raw vectors: one vector both seeks and offers" labelSize="sm" />
          <Box x={500} y={390} w={820} h={84} tone="ink" fill="surface" label="learned queries, keys and values decide who matches whom" labelSize="sm" delay={0.4} />
          <Box x={500} y={500} w={820} h={84} tone="ink" fill="surface" label="scaled scores, and several heads side by side" labelSize="sm" delay={0.7} />
          <Label x={500} y={610} size="sm" tone="accent" wrap={800} delay={1}>the core never changes: score, softmax, mix</Label>
        </>
      )}

      <Box x={500} y={400} w={840} h={240} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={340} size="md" weight={650} wrap={760} show={c.at(8)}>
        Every token attends to every token
      </Label>
      <Label x={500} y={430} size="sm" tone="muted" wrap={760} show={c.at(8)} delay={0.2}>
        Score each pair, softmax each row, replace each vector with its weighted mix, all in parallel.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Every token looks at every token',
  steps: [
    { caption: 'In seq2seq attention the decoder looked at a **different** sequence: the encoder\'s words. In **self-attention** there is one sequence, and every token looks at all of them, itself included.', duration: 11500 },
    { caption: 'Start with one vector per token. Here each of "the cat sat on mat" has 3 illustrative numbers. Follow the token "sat".', duration: 9000 },
    { caption: `Score "sat" against every token with a **dot product**: multiply matching numbers and add. Vectors pointing the same way score high. "sat" with "cat" gives ${S[R]![1]!.toFixed(2)}.`, duration: 12000 },
    { caption: 'Softmax turns the five scores into **weights**: positive, adding up to 1. "sat" keeps about half for itself and gives the biggest share of the rest to "cat".', duration: 11000 },
    { caption: 'The new vector for "sat" is the **weighted mix** of all five token vectors. It now carries a bit of its subject, "cat", along with itself.', duration: 11000 },
    {
      caption: 'Every token does the same thing at the same time. The result is a **grid of weights**: row i is token i\'s attention, and every row sums to 1. Five tokens give 25 weights.',
      checkpoint: {
        prompt: 'Every one of the 5 tokens scores every token, itself included. How many scores is that?',
        options: ['5', '10', '25'],
        answer: 2,
        explanation: '5 lookers × 5 tokens looked at = 25. In general n tokens give an n × n grid.',
      },
      duration: 12000,
    },
    { caption: 'In matrix form it is two multiplications: X times its own transpose gives every score at once, and the weights times X give every new vector. Nothing waits for a previous token, so it all runs **in parallel**.', duration: 12500 },
    { caption: 'Real models refine this. With raw vectors, the same numbers must say what a token is looking for and what it offers. So models first turn each vector into learned **queries, keys and values**, scale the scores, and run several heads. The core stays: score, softmax, mix.', duration: 12500 },
    { caption: 'Interview answer: self-attention lets each token attend to every token in the same sequence. It scores each pair, softmaxes each row into weights, and replaces each token\'s vector with the weighted mix, all in parallel.', duration: 11500 },
  ],
  Scene,
});
