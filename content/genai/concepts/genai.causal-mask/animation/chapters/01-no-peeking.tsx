'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, Matrix, Place, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tokens and raw scores ink · attention weights accent · the future / the mask danger
 *   the next-token targets success
 * Scores are illustrative; the weights are their row softmax over visible cells, computed below.
 */

const TOK = ['the', 'cat', 'sat', 'on', 'mat'] as const;
const NEXT = ['cat', 'sat', 'on', 'mat', '…'] as const;
const SCORES = [
  [1.0, 0.8, 0.2, 0.1, 0.6],
  [0.5, 1.5, 1.9, 0.3, 0.7],
  [0.3, 2.0, 1.0, 1.8, 1.2],
  [0.0, 1.2, 1.6, 0.8, 2.1],
  [0.4, 1.0, 1.4, 1.1, 0.5],
];
const WEIGHTS = SCORES.map((row, r) => {
  const e = row.map((v, j) => (j <= r ? Math.exp(v) : 0));
  const t = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / t);
});

const CELL = 80;
const MX = 210;
const MY = 250;
const colX = (j: number) => MX + j * CELL + CELL / 2;
const rowY = (i: number) => MY + i * CELL + CELL / 2;
const PANEL_X = 790;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const masked = s >= 2;
  const weights = s >= 3;
  const grid = s <= 5;
  const data = SCORES.map((row, r) =>
    row.map((v, j) => {
      if (j > r && masked) return weights ? '0' : '−∞';
      return weights ? WEIGHTS[r]![j]!.toFixed(2) : v.toFixed(1);
    }),
  );
  const hl: { r: number; c: number; tone: 'danger' | 'accent' | 'success' }[] = [];
  SCORES.forEach((row, r) =>
    row.forEach((_, j) => {
      if (j > r && masked) hl.push({ r, c: j, tone: 'danger' });
      else if (weights && (s === 3 ? r === 2 : s === 5 ? r === 4 : false)) hl.push({ r, c: j, tone: 'accent' });
    }),
  );
  if (s === 1) hl.push({ r: 1, c: 2, tone: 'danger' });

  return (
    <>
      <SceneTitle sub="each token may look only at itself and earlier tokens">Causal masking</SceneTitle>

      <Place show={grid}>
        <Label x={MX + 2.5 * CELL} y={MY - 70} size="sm" tone="muted">looked at (keys)</Label>
        {TOK.map((t, j) => (
          <Label key={`c-${t}`} x={colX(j)} y={MY - 28} size="sm" mono tone={s === 1 && j === 2 ? 'danger' : 'ink'}>{t}</Label>
        ))}
        <Label x={MX - 120} y={MY - 28} size="xs" tone="muted">looking</Label>
        {TOK.map((t, i) => (
          <Label key={`r-${t}`} x={MX - 20} y={rowY(i)} size="sm" mono anchor="end" tone={(s === 1 && i === 1) || (s === 3 && i === 2) || (s === 5 && i === 4) ? 'accent' : 'ink'}>{t}</Label>
        ))}
        <Matrix data={data} x={MX} y={MY} cell={CELL} highlight={hl} brackets={false} />
      </Place>

      {/* right panel, per step */}
      <Place show={s === 0} delay={0.6}>
        <Box x={PANEL_X} y={360} w={340} h={170} tone="ink" fill="surface" />
        <Label x={PANEL_X} y={360} size="sm" wrap={300}>self-attention: every token scores every token, 25 scores</Label>
      </Place>
      <Place show={s === 1} delay={0.4}>
        <Box x={PANEL_X} y={MY + 120} w={340} h={200} tone="danger" fill="soft" />
        <Label x={PANEL_X} y={MY + 120} size="sm" wrap={300}>row "cat" must predict "sat", but can see "sat": it just copies the answer</Label>
      </Place>
      <Place show={s === 2} delay={0.8}>
        <Box x={PANEL_X} y={MY + 120} w={340} h={200} tone="danger" fill="soft" />
        <Label x={PANEL_X} y={MY + 120} size="sm" wrap={300}>every score above the diagonal → −∞, before the softmax</Label>
      </Place>
      <Place show={s === 3} delay={0.8}>
        <Box x={PANEL_X} y={rowY(2)} w={340} h={200} tone="accent" fill="soft" />
        <Label x={PANEL_X} y={rowY(2)} size="sm" wrap={300}>e^−∞ = 0: future weight is 0, and row "sat" still sums to 1</Label>
      </Place>

      {/* step 4: each row is a next-token prediction */}
      {s === 4 &&
        TOK.map((t, i) => (
          <Fragment key={`t-${t}`}>
            <Arrow from={[MX + 5 * CELL + 14, rowY(i)]} to={[PANEL_X - 70, rowY(i)]} tone="success" width="hair" delay={0.3 + i * 0.15} />
            <Box x={PANEL_X} y={rowY(i)} w={130} h={54} label={NEXT[i]} labelSize="sm" mono tone="success" fill="soft" delay={0.3 + i * 0.15} />
          </Fragment>
        ))}
      <Label x={PANEL_X} y={MY - 28} size="sm" tone="success" weight={650} show={s === 4}>predicts</Label>
      <Label x={MX + 2.5 * CELL} y={700} size="sm" tone="success" wrap={760} show={s === 4} delay={1.2}>
        one pass, five predictions, none sees its answer
      </Label>

      {/* step 5: generation adds one row at a time */}
      <Place show={s === 5} delay={0.4}>
        <Box x={PANEL_X} y={rowY(4)} w={340} h={150} tone="accent" fill="soft" />
        <Label x={PANEL_X} y={rowY(4)} size="sm" wrap={300}>generating: the newest token adds one row; the future does not exist yet</Label>
      </Place>

      <Place show={s === 6} delay={0.3}>
        <Box x={500} y={420} w={840} h={260} tone="ink" fill="surface" />
        <Label x={120} y={340} anchor="start" size="md" weight={650}>Causal mask: no peeking ahead</Label>
        <Label x={120} y={400} anchor="start" size="sm" tone="danger">scores for later tokens → −∞ before softmax</Label>
        <Label x={120} y={450} anchor="start" size="sm" tone="accent">their weight becomes 0; each row still sums to 1</Label>
        <Label x={120} y={500} anchor="start" size="sm" tone="success">every position trains in parallel, without cheating</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Hiding the future',
  steps: [
    { caption: 'In **self-attention** every token scores every other token. For "the cat sat on mat" that is a 5 × 5 grid: each row is the token doing the looking, each column the token it looks at. (Scores are illustrative.)', duration: 11000 },
    { caption: 'In training, the model reads the whole sentence and, at every position, predicts the next token. Row "cat" must predict "sat". But "sat" is right there in its row: the model could just **copy the answer** and learn nothing.', duration: 12000 },
    {
      caption: 'The fix is a **causal mask**: every cell above the diagonal is a look into the future, so its score is replaced by **minus infinity**, before the softmax runs.',
      checkpoint: {
        prompt: 'Each row may look only at itself and earlier tokens. Which cells of the grid must be hidden?',
        options: ['The diagonal', 'Every cell above the diagonal', 'Every cell below the diagonal'],
        answer: 1,
        explanation: 'Columns to the right of the diagonal are later tokens. Row "cat" (row 2) may see "the" and "cat", but not "sat", "on" or "mat".',
      },
      duration: 10500,
    },
    { caption: 'Now the softmax runs on each row. Since e to the minus infinity is 0, every future token gets **weight 0**. Row "sat" splits its attention as 0.12, 0.64, 0.24 over "the", "cat" and itself, which still sums to 1.', duration: 12500 },
    { caption: 'Each row is now an honest **next-token prediction**: "the" predicts "cat", "cat" predicts "sat", and so on. One forward pass trains all five predictions **in parallel**, and none can see its own answer.', duration: 12000 },
    { caption: 'The mask also matches how the model writes text. When generating, future tokens do not exist yet. Each new token adds one row at the bottom of the triangle and sees only what came before.', duration: 10500 },
    { caption: 'Interview answer: a causal mask sets attention scores for later positions to minus infinity before the softmax, so each token attends only to itself and earlier tokens. That stops the model copying the answer and lets one pass train every position at once.', duration: 11500 },
  ],
  Scene,
});
