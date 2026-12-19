'use client';
import { Fragment } from 'react';
import { Arrow, Box, Cells, Label, LineChart, Matrix, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tokens ink · "dog" info · "man" success · position vectors warning
 *   order-blind (same output) danger · order-aware (different output) accent
 * Token embeddings are illustrative 4-number vectors. Position vectors use a small version of the
 * wave recipe: [sin p, cos p, sin p/10, cos p/10]. All outputs are plain self-attention, computed below.
 */

type Vec = number[];
const EMB: Record<string, Vec> = {
  dog: [1.0, 0.2, 0.5, 0.1],
  bites: [0.1, 1.0, 0.3, 0.6],
  man: [0.9, 0.3, 0.1, 0.6],
};
const A = ['dog', 'bites', 'man'];
const B = ['man', 'bites', 'dog'];
const pe = (p: number): Vec => [Math.sin(p), Math.cos(p), Math.sin(p / 10), Math.cos(p / 10)];
const add = (a: Vec, b: Vec) => a.map((v, i) => v + b[i]!);
const dot = (a: Vec, b: Vec) => a.reduce((s, v, i) => s + v * b[i]!, 0);
function attend(X: Vec[]): Vec[] {
  return X.map((x) => {
    const e = X.map((y) => Math.exp(dot(x, y)));
    const z = e.reduce((p, q) => p + q, 0);
    return x.map((_, d) => X.reduce((acc, y, j) => acc + (e[j]! / z) * y[d]!, 0));
  });
}
const plain = (s: string[]) => attend(s.map((t) => EMB[t]!));
const withPos = (s: string[]) => attend(s.map((t, i) => add(EMB[t]!, pe(i))));
const OUT_A = plain(A);
const OUT_B = plain(B);
const POS_A = withPos(A);
const POS_B = withPos(B);
const f2 = (v: number) => v.toFixed(2);
const tone = (t: string): Tone => (t === 'dog' ? 'info' : t === 'man' ? 'success' : 'ink');

const WAVES = [
  { id: 'fast', f: 1, sin: true, label: 'sin p (fast)' },
  { id: 'slow', f: 0.1, sin: true, label: 'sin p/10 (slow)' },
];
const wavePts = (f: number) => Array.from({ length: 61 }, (_, k) => [k / 10, Math.sin((k / 10) * f)] as const);

function Sentence({ words, y, show = true }: { words: string[]; y: number; show?: boolean }) {
  return (
    <Place show={show}>
      {words.map((t, i) => (
        <Box key={`${y}-${t}`} x={180 + i * 150} y={y} w={130} h={56} label={t} labelSize="sm" mono tone={tone(t)} fill={t === 'bites' ? 'surface' : 'soft'} tag={`pos ${i}`} />
      ))}
    </Place>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  return (
    <>
      <SceneTitle sub="self-attention cannot see word order">Positional encoding</SceneTitle>

      {/* 0–2: same words, opposite meaning, same outputs */}
      <Sentence words={A} y={250} show={s <= 2 || s === 6} />
      <Sentence words={B} y={460} show={s <= 2 || s === 6} />
      <Label x={600} y={250} size="sm" tone="muted" anchor="start" show={s === 0}>a dog does the biting</Label>
      <Label x={600} y={460} size="sm" tone="muted" anchor="start" show={s === 0}>a man does the biting</Label>

      {(s === 1 || s === 2) && (
        <>
          <Label x={580} y={300} size="sm" tone="muted" anchor="start">output for "dog"</Label>
          <Cells values={OUT_A[0]!.map(f2)} x={580} y={360} cell={86} gap={2} indices={false} highlight={{ 0: 'danger', 1: 'danger', 2: 'danger', 3: 'danger' }} />
          <Arrow from={[180, 280]} to={[575, 360]} tone="info" width="hair" />
          <Cells values={OUT_B[2]!.map(f2)} x={580} y={560} cell={86} gap={2} indices={false} highlight={{ 0: 'danger', 1: 'danger', 2: 'danger', 3: 'danger' }} delay={0.4} />
          <Arrow from={[480, 490]} to={[575, 560]} tone="info" width="hair" delay={0.4} />
          <Label x={755} y={462} size="lg" tone="danger" weight={700} delay={0.8}>=</Label>
        </>
      )}
      {s === 2 && (
        <>
          <Label x={300} y={650} size="sm" tone="danger" wrap={520} delay={0.4}>{`"man" too: [${OUT_A[2]!.map(f2).join(', ')}] in both`}</Label>
          <Travel path={[[180, 250], [180, 360], [480, 360], [480, 460]]} label="dog" tone="info" duration={1.6} delay={0.8} absorb />
          <Travel path={[[480, 250], [480, 340], [180, 340], [180, 460]]} label="man" tone="success" duration={1.6} delay={0.8} absorb />
        </>
      )}

      {/* 3: add a position vector */}
      {s === 3 && (
        <>
          {[
            ['embedding("dog")', EMB.dog!, 'info', 260],
            ['+ position 0', pe(0), 'warning', 380],
            ['= input at pos 0', add(EMB.dog!, pe(0)), 'accent', 500],
          ].map(([name, v, t, y], i) => (
            <Fragment key={name as string}>
              <Label x={370} y={y as number} size="sm" anchor="end" tone={t as Tone} weight={650} delay={i * 0.4}>{name as string}</Label>
              <Cells values={(v as Vec).map(f2)} x={400} y={y as number} cell={90} gap={2} indices={false} highlight={Object.fromEntries([0, 1, 2, 3].map((k) => [k, t as Tone]))} delay={i * 0.4} />
            </Fragment>
          ))}
          <Label x={500} y={630} size="sm" tone="muted" wrap={800} delay={1.2}>the position vector depends only on where the token sits</Label>
        </>
      )}

      {/* 4: waves of different speeds */}
      {s === 4 && (
        <>
          <LineChart
            series={WAVES.map((w, k) => ({ id: w.id, points: wavePts(w.f), tone: (k === 0 ? 'warning' : 'muted') as Tone, label: w.label }))}
            x={120} y={210} w={660} h={340} xDomain={[0, 6]} yDomain={[-1.1, 1.1]} xLabel="position p" yLabel="value"
          />
          {[0, 1, 2, 3, 4, 5].map((p) => (
            <Box key={p} x={120 + (p / 6) * 660} y={210 + (1 - (Math.sin(p) + 1.1) / 2.2) * 340} w={14} h={14} radius={7} fill="solid" tone="warning" delay={0.6 + p * 0.15} />
          ))}
          <Label x={500} y={650} size="sm" tone="muted" wrap={820} delay={1.2}>each number of the position vector is read off one wave at the token's position</Label>
        </>
      )}

      {/* 5: every position gets its own pattern */}
      {s === 5 && (
        <>
          {[0, 1, 2, 3, 4, 5].map((p) => (
            <Label key={p} x={300} y={250 + p * 78 + 39} size="sm" mono anchor="end" tone="warning">{`pos ${p}`}</Label>
          ))}
          <Label x={474} y={220} size="xs" tone="muted">fast pair · slow pair</Label>
          <Matrix data={[0, 1, 2, 3, 4, 5].map(pe)} x={320} y={250} cell={78} format={(v) => Number(v).toFixed(2)} highlight={[{ r: 2, c: 0, tone: 'warning' }, { r: 2, c: 1, tone: 'warning' }, { r: 2, c: 2, tone: 'warning' }, { r: 2, c: 3, tone: 'warning' }]} />
          <Label x={810} y={330} size="sm" tone="muted" wrap={300}>fast waves tell neighbours apart</Label>
          <Label x={810} y={470} size="sm" tone="muted" wrap={300}>slow waves change gently: nearby positions look alike</Label>
        </>
      )}

      {/* 6: now the outputs differ */}
      {s === 6 && (
        <>
          <Label x={580} y={300} size="sm" tone="muted" anchor="start">output for "dog", with positions</Label>
          <Cells values={POS_A[0]!.map(f2)} x={580} y={360} cell={86} gap={2} indices={false} highlight={{ 0: 'accent', 1: 'accent', 2: 'accent', 3: 'accent' }} />
          <Cells values={POS_B[2]!.map(f2)} x={580} y={560} cell={86} gap={2} indices={false} highlight={{ 0: 'accent', 1: 'accent', 2: 'accent', 3: 'accent' }} delay={0.4} />
          <Label x={755} y={462} size="lg" tone="accent" weight={700} delay={0.8}>≠</Label>
        </>
      )}

      {/* 7: the limit */}
      {s === 7 && (
        <>
          {Array.from({ length: 14 }, (_, p) => (
            <Box key={p} x={100 + p * 62} y={330} w={52} h={52} label={String(p)} labelSize="sm" mono tone={p < 9 ? 'warning' : 'danger'} fill={p < 9 ? 'soft' : 'none'} dashed={p >= 9} delay={p * 0.05} />
          ))}
          <Label x={340} y={410} size="sm" tone="warning" delay={0.6}>positions seen in training</Label>
          <Label x={810} y={410} size="sm" tone="danger" delay={0.9}>never seen</Label>
          <Label x={500} y={540} size="sm" tone="muted" wrap={800} delay={1.2}>many LLMs instead rotate queries and keys by position, so attention sees relative distance: the next idea</Label>
        </>
      )}

      <Box x={500} y={400} w={840} h={240} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={340} size="md" weight={650} wrap={760} show={c.at(8)}>
        Attention is order-blind; add position
      </Label>
      <Label x={500} y={430} size="sm" tone="muted" wrap={760} show={c.at(8)} delay={0.2}>
        A position vector, learned or built from waves, is added to each token embedding so order changes the result.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Attention cannot see order',
  steps: [
    { caption: '"dog bites man" and "man bites dog" use the same three words and mean opposite things. The only difference is **order**.', duration: 9000 },
    { caption: 'Run plain self-attention on both (illustrative 4-number embeddings). The output for "dog" is **exactly the same** in both sentences, to the last digit.', duration: 10500 },
    {
      caption: 'Why: scores come only from comparing vector contents. Swapping two tokens just swaps rows and columns of the grid, so each token\'s output follows it around unchanged. To attention, a sentence is a bag of words.',
      checkpoint: {
        prompt: 'Without position information, does "man" get the same self-attention output in "dog bites man" and "man bites dog"?',
        options: ['Yes, exactly the same', 'No, because it moved', 'Only if the sentences are short'],
        answer: 0,
        explanation: 'The weights depend only on which vectors are present, not where. Reordering the tokens reorders the outputs but does not change any of them.',
      },
      duration: 13000,
    },
    { caption: 'The fix: before the first layer, **add a position vector** to each token\'s embedding. It depends only on where the token sits, so "dog" at position 0 and "dog" at position 2 become different vectors.', duration: 12000 },
    { caption: 'Where do position vectors come from? Either a **learned** table, one vector per position, or fixed **waves**: each number is read off a sine or cosine wave at the token\'s position, each pair at a different speed.', duration: 12500 },
    { caption: 'Every position gets its own pattern. Fast waves change a lot between neighbours; slow waves change gently, so nearby positions get similar patterns.', duration: 10500 },
    { caption: 'Now run attention again. The output for "dog" differs between the two sentences: the model can finally tell who bit whom.', duration: 9500 },
    { caption: 'The limit: the model only meets positions up to its longest training text. Beyond that, the patterns are new and quality drops. Many current LLMs instead rotate queries and keys by position: the next lesson.', duration: 11500 },
    { caption: 'Interview answer: self-attention is order-blind; permuting the tokens just permutes the outputs. Positional encoding adds a position-dependent vector, learned or sinusoidal, to each embedding so the model can tell "dog bites man" from "man bites dog".', duration: 12500 },
  ],
  Scene,
});
