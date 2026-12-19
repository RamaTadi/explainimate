'use client';
import { Fragment } from 'react';
import { Arrow, Box, Cells, Label, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tokens ink · head 1 (refers to) info · head 2 (previous word) warning · head 3 (subject of) success
 *   the blur of one head danger · the combined output accent
 * Head scores and sizes are illustrative; the heatmap weights are the row softmax of those scores, computed below.
 */

const TOK = ['the', 'cat', 'sat', 'as', 'it', 'was', 'tired'] as const;
const N = TOK.length;
const IT = 4;

function weights(edges: readonly (readonly [number, number, number])[], self: number) {
  const S = TOK.map((_, i) => TOK.map((__, j) => (i === j ? self : 0)));
  edges.forEach(([i, j, v]) => (S[i]![j] = v));
  return S.map((row) => {
    const e = row.map(Math.exp);
    const z = e.reduce((a, b) => a + b, 0);
    return e.map((v) => v / z);
  });
}
const HEADS: readonly { id: string; name: string; tone: Tone; W: number[][] }[] = [
  { id: 'h1', name: 'head 1: what does it refer to?', tone: 'info', W: weights([[4, 1, 5], [6, 1, 3.5], [5, 1, 3]], 2) },
  { id: 'h2', name: 'head 2: the previous word', tone: 'warning', W: weights([[1, 0, 4.5], [2, 1, 4.5], [3, 2, 4.5], [4, 3, 4.5], [5, 4, 4.5], [6, 5, 4.5], [0, 0, 4.5]], 0.5) },
  { id: 'h3', name: 'head 3: what is said about it?', tone: 'success', W: weights([[1, 2, 4], [4, 6, 4.5], [4, 5, 3], [5, 4, 3.5], [6, 4, 3.5], [2, 1, 2]], 1.5) },
];
// one head that must serve both needs for "it": scores cat 3, tired 3, itself 1, rest 0
const ONE = (() => {
  const sc = TOK.map((_, j) => (j === 1 || j === 6 ? 3 : j === IT ? 1 : 0));
  const e = sc.map(Math.exp);
  const z = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / z);
})();

function Heat({ W, tone, x, y, cell, labels, row }: { W: number[][]; tone: Tone; x: number; y: number; cell: number; labels: boolean; row?: number }) {
  return (
    <>
      {labels &&
        TOK.map((t, j) => (
          <Fragment key={`l${t}`}>
            <Label x={x + j * cell + cell / 2} y={y - 20} size="xs" tone="muted">{t}</Label>
            <Label x={x - 10} y={y + j * cell + cell / 2} size="xs" anchor="end" tone={j === row ? tone : 'muted'}>{t}</Label>
          </Fragment>
        ))}
      {W.map((r, i) =>
        r.map((v, j) => (
          <Box key={`${i}-${j}`} x={x + j * cell + cell / 2} y={y + i * cell + cell / 2} w={cell - 4} h={cell - 4} radius={4} fill="solid" tone={tone} strokeWidth="hair" opacity={0.08 + 0.92 * v} />
        )),
      )}
      {row !== undefined && <Box x={x + (N * cell) / 2} y={y + row * cell + cell / 2} w={N * cell + 8} h={cell + 4} radius={6} fill="none" tone={tone} strokeWidth="bold" />}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const big = s >= 1 && s <= 3 ? HEADS[s - 1]! : null;

  return (
    <>
      <SceneTitle sub="several attention patterns side by side">Multi-head attention</SceneTitle>

      {/* 0: one head blurs two needs */}
      {s === 0 && (
        <>
          {TOK.map((t, i) => (
            <Box key={t} x={110 + i * 130} y={260} w={110} h={54} label={t} labelSize="sm" mono tone={i === IT ? 'accent' : i === 1 ? 'info' : i === 6 ? 'success' : 'ink'} fill={i === IT || i === 1 || i === 6 ? 'soft' : 'surface'} />
          ))}
          <Arrow from={[110 + IT * 130, 230]} to={[110 + 130, 230]} bend={0.35} tone="info" label="refers to?" labelSize="sm" trim={[4, 4]} delay={0.4} />
          <Arrow from={[110 + IT * 130, 290]} to={[110 + 6 * 130, 290]} bend={0.4} tone="success" label="said about it?" labelSize="sm" trim={[4, 4]} delay={0.7} />
          <Cells values={ONE.map((v) => v.toFixed(2))} x={95} y={480} cell={112} gap={2} indices={false} highlight={{ 1: 'danger', 6: 'danger' }} label="one head, one set of weights for &quot;it&quot;" delay={1.1} />
          <Label x={500} y={620} size="sm" tone="danger" wrap={800} delay={1.6}>both needs share one budget of 1: the mix is part cat, part tired, a blur</Label>
        </>
      )}

      {/* 1–3: one head at a time, large */}
      {big && (
        <>
          <Label x={500} y={190} size="sm" tone={big.tone} weight={650}>{big.name}</Label>
          <Heat key={big.id} W={big.W} tone={big.tone} x={280} y={250} cell={62} labels row={s === 2 ? undefined : IT} />
          <Label x={840} y={360} size="sm" tone="muted" wrap={220}>rows: the token looking</Label>
          <Label x={840} y={440} size="sm" tone="muted" wrap={220}>brighter = more weight</Label>
        </>
      )}

      {/* 4: all three, each with its own Q, K, V on a slice */}
      {(s === 4 || s === 5) && (
        <>
          {HEADS.map((h, k) => (
            <Fragment key={h.id}>
              <Heat W={h.W} tone={h.tone} x={70 + k * 310} y={330} cell={36} labels={false} />
              <Label x={70 + k * 310 + 126} y={300} size="sm" tone={h.tone} weight={650}>{`head ${k + 1}`}</Label>
              <Label x={70 + k * 310 + 126} y={610} size="xs" mono tone={h.tone}>{`own W_Q, W_K, W_V`}</Label>
            </Fragment>
          ))}
          <Cells values={Array.from({ length: 12 }, () => '')} x={140} y={200} cell={60} gap={2} indices={false} highlight={Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, HEADS[Math.floor(i / 4)]!.tone]))} label="12-number token vector (illustrative): 3 slices of 4" />
        </>
      )}
      <Place show={s === 5}>
        <Meter x={150} y={680} w={300} value={1} tone="ink" label="1 head × 12 numbers" duration={1.2} delay={0.5} />
        <Meter x={560} y={680} w={300} value={1} tone="accent" label="3 heads × 4 numbers" duration={1.2} delay={0.5} />
      </Place>

      {/* 6: concatenate and project */}
      {s === 6 && (
        <>
          {HEADS.map((h, k) => (
            <Fragment key={h.id}>
              <Cells values={['', '', '', '']} x={80 + k * 300} y={250} cell={52} gap={2} indices={false} highlight={{ 0: h.tone, 1: h.tone, 2: h.tone, 3: h.tone }} label={`head ${k + 1} output`} />
              <Travel path={[[185 + k * 300, 290], [185 + k * 300, 360], [250 + k * 216, 410]]} tone={h.tone} w={40} h={24} duration={1.2} delay={0.4 + k * 0.3} absorb />
            </Fragment>
          ))}
          <Cells values={Array.from({ length: 12 }, () => '')} x={140} y={440} cell={58} gap={2} indices={false} highlight={Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, HEADS[Math.floor(i / 4)]!.tone]))} label="concatenated: 12 numbers" delay={1.4} />
          <Arrow from={[500, 480]} to={[500, 560]} tone="accent" delay={1.8} />
          <Label x={520} y={522} size="sm" anchor="start" tone="accent" delay={1.8}>output projection W_O</Label>
          <Cells values={Array.from({ length: 12 }, () => '')} x={140} y={600} cell={58} gap={2} indices={false} highlight={Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, 'accent' as Tone]))} label="" delay={2.1} />
          <Label x={500} y={685} size="sm" tone="accent" delay={2.3}>mixed: every number can use every head</Label>
        </>
      )}

      {/* 7: roles are learned */}
      {s === 7 && (
        <>
          {HEADS.map((h, k) => (
            <Fragment key={h.id}>
              <Heat W={h.W} tone={h.tone} x={70 + k * 310} y={250} cell={36} labels={false} />
              <Label x={70 + k * 310 + 126} y={540} size="xs" tone={h.tone} wrap={260}>{h.name.replace(/^head \d: /, '')}</Label>
            </Fragment>
          ))}
          <Label x={500} y={610} size="sm" tone="muted" wrap={820} delay={0.6}>nobody assigns these roles: heads find useful patterns in training, and the names are our reading of them</Label>
        </>
      )}

      <Box x={500} y={400} w={840} h={240} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={340} size="md" weight={650} wrap={760} show={c.at(8)}>
        Several heads, several relations
      </Label>
      <Label x={500} y={430} size="sm" tone="muted" wrap={760} show={c.at(8)} delay={0.2}>
        Each head has its own Q, K, V on a slice; outputs are concatenated and projected, at about the cost of one head.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Several heads, several relations',
  steps: [
    { caption: 'In "the cat sat as it was tired", the word "it" needs two things: **what it refers to** (cat) and **what is said about it** (was tired). One attention head gives "it" one set of weights adding up to 1, so the two needs compete and the result is a blur.', duration: 13500 },
    { caption: 'Multi-head attention runs several **heads** side by side. Here is head 1 as a heatmap: each row is a token looking, brighter cells get more weight. In the "it" row, almost everything goes to "cat". (All patterns are illustrative.)', duration: 13000 },
    { caption: 'Head 2 learned a different habit: every token looks at the word just before it. That shows up as a bright stripe under the diagonal.', duration: 9500 },
    { caption: 'Head 3 links words to what is said about them: in the "it" row, the weight goes to "tired". Three heads, three relations, no competition for one budget.', duration: 10500 },
    { caption: 'How? Each head has its **own learned query, key and value matrices**, and works on a smaller **slice** of the vector: a 12-number vector becomes 3 heads of 4 numbers (illustrative sizes). Each head runs ordinary attention on its slice.', duration: 13000 },
    {
      caption: 'Because each head is narrower, three heads of 4 numbers do about the **same arithmetic** as one head of 12. You get three attention patterns for roughly the price of one, all running in parallel.',
      checkpoint: {
        prompt: 'A 12-number model splits attention into 3 heads of 4 numbers each. Compared with one 12-number head, the cost is…',
        options: ['About 3 times higher', 'About the same', 'About 3 times lower'],
        answer: 1,
        explanation: 'Each head works on a third of the width, so three of them add up to about the same multiplications as one full-width head.',
      },
      duration: 12500,
    },
    { caption: 'Each head outputs a 4-number vector per token. They are **concatenated**, placed end to end, back into 12 numbers. Then one more learned matrix, the **output projection**, mixes them so every number can use what every head found.', duration: 13500 },
    { caption: 'Nobody assigns the heads\' jobs. Training finds whatever patterns lower the loss; the names we give them are our reading of the heatmaps, and some heads end up doing nearly the same thing.', duration: 11000 },
    { caption: 'Interview answer: multi-head attention runs several heads in parallel, each with its own query, key and value weights on a slice of the vector, so each can follow a different relation. Outputs are concatenated and projected, at about the cost of one head.', duration: 12500 },
  ],
  Scene,
});
