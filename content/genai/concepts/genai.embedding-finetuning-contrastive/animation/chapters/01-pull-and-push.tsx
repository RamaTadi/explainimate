'use client';
import { Fragment } from 'react';
import { Arrow, Box, Cells, CodeBlock, Label, Matrix, SceneTitle, Sweep, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pair 1 (wifi) info · pair 2 (taxi) success · pair 3 (guest network) warning
 *   pull together accent · push apart / wrong answer danger
 * Similarity scores and map positions are illustrative; probabilities are the softmax of 10 × scores, computed below.
 */

interface Item {
  id: string;
  tone: Tone;
  query: boolean;
  a: readonly [number, number]; // before training
  b: readonly [number, number]; // after training
}
const ITEMS: readonly Item[] = [
  { id: 'q1', tone: 'info', query: true, a: [0.52, 0.55], b: [0.22, 0.72] },
  { id: 'd1', tone: 'info', query: false, a: [0.25, 0.8], b: [0.28, 0.78] },
  { id: 'q2', tone: 'success', query: true, a: [0.35, 0.2], b: [0.4, 0.2] },
  { id: 'd2', tone: 'success', query: false, a: [0.55, 0.15], b: [0.46, 0.16] },
  { id: 'q3', tone: 'warning', query: true, a: [0.8, 0.48], b: [0.78, 0.62] },
  { id: 'd3', tone: 'warning', query: false, a: [0.6, 0.62], b: [0.84, 0.66] },
];
const mx = (v: number) => 90 + v * 470;
const my = (v: number) => 640 - v * 440;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const BEFORE = [[0.41, 0.1, 0.58], [0.12, 0.55, 0.15], [0.3, 0.08, 0.66]];
const AFTER = [[0.82, 0.05, 0.31], [0.04, 0.8, 0.06], [0.22, 0.03, 0.85]];
const softmax10 = (xs: readonly number[]) => {
  const e = xs.map((v) => Math.exp(10 * v));
  const z = e.reduce((p, q) => p + q, 0);
  return e.map((v) => v / z);
};
const P_BEFORE = softmax10(BEFORE[0]!);
const P_AFTER = softmax10(AFTER[0]!);
const LOSS_BEFORE = -Math.log(P_BEFORE[0]!);
const LOSS_AFTER = -Math.log(P_AFTER[0]!);

const PAIRS = [
  ['q1 laptop won\'t join wifi', 'd1 renew network certificate'],
  ['q2 how to expense a taxi', 'd2 travel claims: receipts'],
  ['q3 guest wifi password', 'd3 guest network rules'],
];
const CODE = `p = softmax(10 * scores[0])   # q1's row
loss = -log(p[0])             # d1 is right`;

function MapView({ t, push }: { t: number; push: boolean }) {
  return (
    <>
      <Arrow from={[80, 650]} to={[570, 650]} tone="faint" width="hair" head="none" />
      <Arrow from={[80, 650]} to={[80, 180]} tone="faint" width="hair" head="none" />
      {ITEMS.map((it) => {
        const x = mx(lerp(it.a[0], it.b[0], t));
        const y = my(lerp(it.a[1], it.b[1], t));
        return (
          <Fragment key={it.id}>
            <Box x={x} y={y} w={26} h={26} radius={it.query ? 13 : 4} fill={it.query ? 'solid' : 'soft'} tone={it.tone} strokeWidth="bold" />
            <Label x={it.query ? x - 22 : x + 22} y={y} anchor={it.query ? 'end' : 'start'} size="sm" mono weight={650} tone={it.tone}>{it.id}</Label>
          </Fragment>
        );
      })}
      {push && <Label x={320} y={700} size="xs" tone="faint">circle = query · square = passage</Label>}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = s === 0 || c.during(4, 5);
  const t = s === 4 ? [0, 1] : s > 4 ? [1] : [0];
  const matrix = c.during(2, 4);
  const M = s === 4 ? AFTER : BEFORE;

  return (
    <>
      <SceneTitle sub="pull the right pairs together, push the rest apart">Contrastive fine-tuning</SceneTitle>

      {map && (
        <Sweep values={t} duration={4} delay={0.4} ease="inOut">
          {(v) => <MapView t={v} push={s >= 4} />}
        </Sweep>
      )}

      {/* 0: the hook */}
      {s === 0 && (
        <>
          <Arrow from={[mx(0.52), my(0.55)]} to={[mx(0.6), my(0.62)]} tone="danger" width="bold" head="none" trim={16} delay={0.8} />
          <Box x={790} y={300} w={360} h={90} tone="danger" fill="soft" label="q1's nearest: d3" sub="guest network rules (wrong)" labelSize="sm" delay={1} />
          <Box x={790} y={440} w={360} h={90} tone="info" fill="soft" label="right answer: d1" sub="renew your network certificate" labelSize="sm" delay={1.3} />
        </>
      )}

      {/* 1: training pairs */}
      <Table columns={['query', 'passage that answers it']} rows={PAIRS} x={40} y={230} colW={[460, 460]} rowH={64} highlightRows={{ 0: 'info', 1: 'success', 2: 'warning' }} show={s === 1} />
      <Label x={500} y={540} size="sm" tone="muted" wrap={800} show={s === 1} delay={0.6}>pairs come from search logs, FAQ pages, answered tickets</Label>

      {/* 2–4: every query against every passage */}
      {matrix && (
        <>
          {['d1', 'd2', 'd3'].map((d, j) => <Label key={d} x={(s === 4 ? 660 : 400) + j * 100 + 50} y={215} size="sm" mono tone="muted">{d}</Label>)}
          {['q1', 'q2', 'q3'].map((q, i) => <Label key={q} x={(s === 4 ? 640 : 380)} y={250 + i * 100 + 50} size="sm" mono anchor="end" tone="muted">{q}</Label>)}
        </>
      )}
      <Matrix
        data={M}
        x={s === 4 ? 660 : 400}
        y={250}
        cell={100}
        format={(v) => Number(v).toFixed(2)}
        highlight={[0, 1, 2].map((i) => ({ r: i, c: i, tone: 'accent' as Tone })).concat(s === 4 ? [] : [{ r: 0, c: 2, tone: 'danger' }])}
        show={matrix}
      />
      <Label x={550} y={600} size="sm" tone="accent" wrap={800} show={s === 2} delay={0.4}>diagonal = positives; every other cell = a free negative</Label>
      <Label x={550} y={645} size="sm" tone="danger" wrap={800} show={s === 2} delay={0.8}>q1 scores the wrong passage d3 higher than d1</Label>

      {/* 3: the loss for one row */}
      <CodeBlock code={CODE} x={60} y={570} w={620} lineNumbers={false} show={s === 3} />
      <Cells values={P_BEFORE.map((p) => `${Math.round(p * 100)}%`)} x={720} y={620} cell={58} gap={8} indices={false} highlight={{ 0: 'accent', 2: 'danger' }} show={s === 3} delay={0.4} />
      <Label x={815} y={685} size="sm" mono tone="accent" weight={650} show={s === 3} delay={0.8}>{`loss = ${LOSS_BEFORE.toFixed(2)}`}</Label>

      {/* 4: training moves the points */}
      {s === 4 && (
        <>
          <Label x={810} y={600} size="sm" tone="accent" wrap={440} delay={4.4}>{`q1 now: p(d1) = ${P_AFTER[0]!.toFixed(2)}, loss ${LOSS_AFTER.toFixed(2)}`}</Label>
          <Label x={320} y={160} size="sm" tone="muted" delay={0.2}>training steps…</Label>
        </>
      )}

      {/* 5: hard vs easy negatives */}
      {s === 5 && (
        <>
          <Box x={790} y={290} w={360} h={110} tone="muted" fill="surface" label="easy negative: d2 (taxi)" sub={`p = ${P_BEFORE[1]!.toFixed(3)}: almost no loss to fix`} labelSize="sm" />
          <Box x={790} y={460} w={360} h={110} tone="danger" fill="soft" label="hard negative: d3 (guest)" sub={`p = ${P_BEFORE[2]!.toFixed(2)}: most of the signal`} labelSize="sm" glow delay={0.4} />
          <Label x={790} y={590} size="sm" tone="muted" wrap={360} delay={0.8}>mine them: the top wrong results of today's search</Label>
        </>
      )}

      {/* 6: when to do it */}
      {s === 6 &&
        ['1. measure: a general model misses on your own test queries', '2. your domain has jargon or codes general text rarely uses', '3. you have hundreds to thousands of real query-passage pairs', '4. re-test on held-out queries, then re-embed every document'].map((line, i) => (
          <Box key={line} x={500} y={240 + i * 105} w={860} h={80} label={line} labelSize="sm" tone={i === 3 ? 'accent' : 'ink'} fill="surface" delay={i * 0.25} />
        ))}

      <Box x={500} y={400} w={840} h={220} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={355} size="md" weight={650} wrap={760} show={c.at(7)}>
        Pull query and right passage together, push the rest apart
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={760} show={c.at(7)} delay={0.2}>
        Hard negatives carry most of the signal. Fine-tune only when retrieval measurably fails on your domain.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pull the right pairs together, push the rest apart',
  steps: [
    { caption: 'An IT help search uses a general embedding model. For "laptop won\'t join office wifi" (q1), the nearest passage is d3, "guest network access rules": it shares words but is the wrong answer. The right one, d1, is further away.', duration: 13000 },
    { caption: 'To fix the space itself, collect **pairs**: a real query and the passage that answers it. Search logs, FAQ pages and answered tickets are good sources.', duration: 9500 },
    { caption: 'Put a batch of pairs through the model and score every query against every passage. The diagonal holds the **positives**. Every other cell is a **negative** for free: someone else\'s answer. Before training, q1 prefers d3.', duration: 13000 },
    { caption: `The **contrastive loss** looks at one row at a time. Softmax turns q1's scores into probabilities (scores × 10 sharpen them first). The right passage gets only ${P_BEFORE[0]!.toFixed(2)}, so the loss, minus the log of that, is high: ${LOSS_BEFORE.toFixed(2)}.`, duration: 13000 },
    { caption: `Gradient descent nudges the model's weights to lower the loss. Over many steps each query moves toward its own passage and away from the others. Now q1 gives d1 ${P_AFTER[0]!.toFixed(2)} and the loss is almost zero.`, duration: 13000 },
    {
      caption: 'Not all negatives teach equally. The taxi passage already has almost no probability, so it adds nearly nothing to fix. The look-alike guest-network passage holds most of it. Such **hard negatives** carry most of the learning signal.',
      checkpoint: {
        prompt: 'Which negative teaches q1 ("laptop won\'t join office wifi") more: d2 "travel claims: upload receipts" or d3 "guest network access rules"?',
        options: ['d2, because it is the most different', 'd3, because it looks similar but is wrong', 'Both teach the same amount'],
        answer: 1,
        explanation: 'An easy negative already scores low, so the loss barely depends on it. A hard negative scores high, so pushing it away is where most of the loss reduction comes from.',
      },
      duration: 14000,
    },
    { caption: 'When is it worth it? Measure first on your own queries; fine-tune when a general model misses, the domain has its own jargon, and you have enough real pairs. Re-test on queries held out from training, then re-embed every stored document.', duration: 13000 },
    { caption: 'Interview answer: contrastive fine-tuning trains on query-passage pairs, pulling each right pair together and pushing the other passages in the batch apart. Hard negatives, wrong passages that look right, carry most of the signal. I do it only when retrieval measurably fails.', duration: 13000 },
  ],
  Scene,
});
