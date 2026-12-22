'use client';
import { Box, Cells, Counter, Dim, Label, Meter, Place, SceneTitle, Swimlane, Timeline, Travel, cellX, defineChapter, useLessonClock, type Segment } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   prompt tokens / prefill info · generated tokens / decode success
 *   the model (one forward pass) ink · the bottleneck in focus accent
 * Timeline lengths are illustrative (relative sizes only).
 */

const TOKENS = ['The', 'cat', 'sat', 'on', 'the', 'mat', '.', 'It'];
const PROMPT = 5;
const TX = 60;
const TY = 250;
const CELL = 100;
const GAP = 8;
const cx = (i: number) => cellX(TX, i, CELL, GAP);
const MODEL: [number, number] = [500, 450];

const decodeSegs = (n: number, from: number, step: number): Segment[] =>
  Array.from({ length: n }, (_, i) => ({ start: from + i * step, end: from + i * step + step * 0.7, tone: 'success' as const }));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const shown = s === 0 ? PROMPT : s === 1 ? PROMPT + 1 : s === 2 ? PROMPT + 2 : PROMPT + 3;
  const passes = s === 0 ? 0 : s === 1 ? 1 : s === 2 ? 2 : 3;
  const tokenScene = s <= 3;
  const highlight: Record<number, 'info' | 'success' | 'accent'> = {};
  for (let i = 0; i < shown; i++) highlight[i] = i < PROMPT ? (s === 1 ? 'accent' : 'info') : 'success';
  if (s >= 2) highlight[shown - 1] = 'accent';

  const lanes = [
    { id: 'gpu', label: 'GPU', segments: [{ start: 0, end: 1, tone: 'info' as const, label: 'prefill' }, ...decodeSegs(16, 1.1, 0.5)] },
  ];

  return (
    <>
      <SceneTitle sub="the prompt in one parallel pass, then one token per pass">Prefill and decode</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* tokens and the model */}
        <Place show={tokenScene}>
          <Label x={TX} y={TY - 80} anchor="start" size="sm" tone="info" weight={650}>prompt</Label>
          <Label x={cx(PROMPT) - CELL / 2} y={TY - 80} anchor="start" size="sm" tone="success" weight={650} show={s >= 1} delay={s === 1 ? 2.2 : 0}>answer</Label>
          <Cells x={TX} y={TY} cell={CELL} gap={GAP} values={TOKENS.slice(0, shown)} keys={TOKENS.map((t, i) => `${t}-${i}`).slice(0, shown)} highlight={highlight} indices={false} mono={false} />
          <Box x={MODEL[0]} y={MODEL[1]} w={360} h={110} label="model" sub="one forward pass = all layers" labelSize="md" tone="ink" fill="surface" glow={s >= 1} glowTone={s === 1 ? 'info' : 'success'} />
          <Counter x={860} y={450} value={passes} size="xl" tone="accent" label="FORWARD PASSES" />
        </Place>

        {/* 1: prefill, all prompt tokens at once */}
        {s === 1 &&
          [0, 1, 2, 3, 4].map((i) => <Travel key={`p-${i}`} path={[[cx(i), TY + 55], [MODEL[0] - 120 + i * 60, MODEL[1] - 55]]} label={TOKENS[i]} tone="info" duration={1} delay={0.3} absorb />)}
        {s === 1 && <Travel key="o-mat" path={[[MODEL[0], MODEL[1] - 55], [cx(5), TY + 55]]} label="mat" tone="success" duration={1} delay={1.4} absorb glow />}
        <Label x={MODEL[0]} y={560} size="sm" tone="info" show={s === 1} delay={0.4}>all 5 known in advance: processed together</Label>

        {/* 2–3: decode, one token per pass */}
        {s >= 2 && s <= 3 && (
          <>
            <Travel key={`in-${s}`} path={[[cx(shown - 2), TY + 55], [MODEL[0], MODEL[1] - 55]]} label={TOKENS[shown - 2]} tone="success" duration={1} delay={0.3} absorb />
            <Travel key={`out-${s}`} path={[[MODEL[0] + 40, MODEL[1] - 55], [cx(shown - 1), TY + 55]]} label={TOKENS[shown - 1]} tone="success" duration={1} delay={1.5} absorb glow />
          </>
        )}
        <Label x={MODEL[0]} y={560} size="sm" tone="success" show={s >= 2 && s <= 3} delay={0.4}>the next token needs this one first</Label>
        <Label x={MODEL[0]} y={610} size="xs" tone="muted" show={s === 3} delay={1}>(it still sees the whole text so far)</Label>

        {/* 4 and 6: timeline */}
        <Place show={s === 4 || s === 6}>
          <Label x={60} y={250} anchor="start" size="sm" weight={650}>prompt 1,000 tokens · answer 1,000 tokens</Label>
          <Label x={940} y={250} anchor="end" size="xs" tone="muted">illustrative, not to scale</Label>
          <Timeline lanes={lanes} x={60} y={340} w={880} laneH={80} labelW={90} domain={[0, 9.2]} />
          <Label x={150} y={460} anchor="start" size="sm" tone="info" show={s === 4} delay={0.6}>prefill: 1 parallel pass</Label>
          <Label x={940} y={460} anchor="end" size="sm" tone="success" show={s === 4} delay={1}>decode: 1,000 passes in a row</Label>
          <Label x={500} y={560} size="sm" tone="accent" wrap={820} show={s === 4} delay={1.6}>long answers usually cost far more time than long prompts</Label>
          <Label x={150} y={460} anchor="start" size="sm" tone="info" show={s === 6} wrap={300}>sets the wait for the first word</Label>
          <Label x={940} y={460} anchor="end" size="sm" tone="success" show={s === 6}>sets how fast the rest streams</Label>
          <Label x={500} y={570} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.8}>prefill also saves notes on every prompt token, so decode does not redo it (the KV cache, next)</Label>
        </Place>

        {/* 5: bottlenecks */}
        <Place show={s === 5}>
          <Swimlane x={50} y={200} w={430} h={400} title="prefill" sub="many tokens per pass" tone="info" active />
          <Swimlane x={520} y={200} w={430} h={400} title="decode" sub="one token per pass" tone="success" active />
          <Meter x={80} y={340} w={370} value={0.9} tone="accent" label="arithmetic" valueLabel="busy" delay={0.3} />
          <Meter x={80} y={430} w={370} value={0.35} tone="muted" label="reading weights" delay={0.5} />
          <Label x={265} y={530} size="sm" tone="accent" weight={650} delay={1}>compute-bound</Label>
          <Meter x={550} y={340} w={370} value={0.12} tone="muted" label="arithmetic" valueLabel="mostly idle" delay={1.4} />
          <Meter x={550} y={430} w={370} value={0.95} tone="accent" label="reading all weights" valueLabel="busy" delay={1.6} />
          <Label x={735} y={530} size="sm" tone="accent" weight={650} delay={2.2}>memory-bound</Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={440} w={880} h={340} tone="ink" fill="surface" />
        <Label x={100} y={315} anchor="start" size="md" weight={650}>Two phases of inference</Label>
        <Label x={100} y={375} anchor="start" size="sm" tone="info">prefill: whole prompt in one parallel pass</Label>
        <Label x={100} y={420} anchor="start" size="sm" tone="info">compute-bound; sets the wait for the first token</Label>
        <Label x={100} y={470} anchor="start" size="sm" tone="success">decode: one pass per token, in order</Label>
        <Label x={100} y={515} anchor="start" size="sm" tone="success">memory-bound; sets streaming speed</Label>
        <Label x={100} y={565} anchor="start" size="sm" tone="accent">decode usually takes most of the time</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'The prompt in parallel, then one token at a time',
  steps: [
    { caption: 'The prompt “The cat sat on the” is five tokens. The model must turn it into an answer. A **forward pass** is one run of input through all the model’s layers. How many passes will it take?', duration: 11500 },
    { caption: '**Prefill**: all five prompt tokens are known before the model starts, so they go through together, in **one** parallel pass. That pass produces the first answer token: “mat”.', duration: 11500 },
    { caption: '**Decode**: to write the next token, the model needs “mat” first. So “mat” goes back in, one more pass runs, and out comes “.”. This cannot be done ahead of time.', duration: 11500 },
    { caption: 'And again: one pass, one token, strictly in order. Each pass still looks at the whole text so far, but it adds just one token. Three passes have made three answer tokens.', duration: 11000 },
    {
      caption: 'Scale it up: a 1,000-token prompt is one fast parallel pass. A 1,000-token answer needs 1,000 passes in a row. Decode usually takes most of the time.',
      checkpoint: {
        prompt: 'A 1,000-token prompt and a 1,000-token answer. Which phase usually takes longer?',
        options: ['Prefill, because the prompt is processed first', 'Decode, because it needs 1,000 passes in a row', 'They take the same time'],
        answer: 1,
        explanation: 'Prefill handles all prompt tokens together in one pass. Decode cannot start token n+1 before token n exists, so it runs one pass per token.',
      },
      duration: 12000,
    },
    { caption: 'The phases hit different limits. Prefill gives the GPU lots of arithmetic at once: it is **compute-bound**. Each decode pass does little math for one token, yet must read **all the weights** from memory: it is **memory-bound**.', duration: 14000 },
    { caption: 'For users: prefill time is the wait before the **first** word appears; decode speed is how fast the rest streams. Prefill also saves notes on every prompt token so decode never redoes that work. Those notes are the KV cache.', duration: 13500 },
    { caption: 'Interview answer: prefill processes the whole prompt in one parallel, compute-bound pass and yields the first token. Decode then generates one token per pass, in order, because each depends on the last; it is memory-bound and usually dominates.', duration: 12500 },
  ],
  Scene,
});
