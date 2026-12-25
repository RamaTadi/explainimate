'use client';
import { Fragment } from 'react';
import { Arrow, BarChart, Box, Cells, Label, LineChart, Meter, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the snake text info · the code text success · other texts muted
 *   cost (storage, search time) warning · incompatibility danger · the key idea accent
 * All coordinates and vector values are illustrative. Storage = dims × 4 bytes × 1,000,000 vectors.
 */

interface Pt {
  id: string;
  label: string;
  v: readonly [number, number];
  tone: Tone;
}
const PTS: readonly Pt[] = [
  { id: 'snake', label: 'pet python care', v: [0.8, 0.6], tone: 'info' },
  { id: 'code', label: 'Python list tutorial', v: [0.72, 0.62], tone: 'success' },
  { id: 'pasta', label: 'pasta recipe', v: [0.15, 0.25], tone: 'muted' },
  { id: 'sauce', label: 'tomato sauce', v: [0.25, 0.18], tone: 'muted' },
  { id: 'tax', label: 'tax deadline', v: [0.85, 0.12], tone: 'muted' },
];
const px = (v: number) => 140 + v * 560;
const py = (v: number) => 640 - v * 440;

const SNAKE8 = [0.8, 0.6, 0.9, 0.1, 0.7, 0.0, 0.2, 0.8];
const CODE8 = [0.7, 0.6, 0.0, 0.9, 0.1, 0.8, 0.2, 0.0];
const DIFF: Record<number, Tone> = {};
SNAKE8.forEach((v, i) => {
  if (Math.abs(v - CODE8[i]!) > 0.4) DIFF[i] = 'accent';
});

const DIMS = [384, 768, 1536, 3072];
const GB = (d: number) => (d * 4 * 1e6) / 1e9;
const QUALITY: readonly (readonly [number, number])[] = [[0, 0.2], [1, 0.48], [2, 0.86], [3, 0.92], [4, 0.94]];
const QLABELS = ['2', '8', '384', '1536', '3072'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = s === 1;
  const bars = c.during(4, 5);

  return (
    <>
      <SceneTitle sub="how many numbers per vector, and what that costs">Embedding dimensions</SceneTitle>

      {/* 0: a text becomes a vector of N numbers */}
      {s === 0 && (
        <>
          <Box x={500} y={210} w={420} h={60} label="How to feed a pet python" labelSize="sm" tone="info" fill="soft" />
          <Arrow from={[500, 245]} to={[500, 300]} tone="muted" />
          <Box x={500} y={335} w={340} h={64} label="embedding model" labelSize="sm" fill="surface" delay={0.3} />
          <Arrow from={[500, 370]} to={[500, 430]} tone="muted" delay={0.5} />
          <Cells values={[0.12, -0.4, 0.88, 0.05, -0.3, '…', 0.27]} x={155} y={490} cell={92} indices={false} delay={0.7} />
          <Label x={500} y={580} size="sm" tone="accent" weight={650} delay={1.2}>1536 numbers in total: the dimension is 1536</Label>
          <Label x={500} y={630} size="sm" tone="muted" wrap={760} delay={1.5}>each number is one direction the model can use to place meaning</Label>
        </>
      )}

      {/* 1: two dimensions, meanings collide */}
      {map && (
        <>
          <Arrow from={[120, 660]} to={[760, 660]} tone="faint" width="hair" />
          <Arrow from={[120, 660]} to={[120, 170]} tone="faint" width="hair" />
          <Label x={440} y={700} size="xs" tone="faint">number 1</Label>
          <Label x={95} y={180} size="xs" tone="faint" anchor="end">no. 2</Label>
          {PTS.map((p, i) => (
            <Fragment key={p.id}>
              <Box x={px(p.v[0])} y={py(p.v[1])} w={22} h={22} radius={11} fill="solid" tone={p.tone} delay={i * 0.1} />
              <Label x={px(p.v[0]) + (p.id === 'code' ? -70 : p.id === 'snake' ? 70 : 20)} y={py(p.v[1]) + (p.id === 'code' ? 34 : p.id === 'snake' ? -50 : -26)} anchor={p.id === 'code' ? 'end' : 'start'} size="sm" tone={p.tone} delay={i * 0.1}>{p.label}</Label>
            </Fragment>
          ))}
          <Box x={px(0.76)} y={py(0.61)} w={130} h={90} radius={45} fill="none" tone="danger" dashed glow delay={1} />
          <Box x={870} y={225} w={210} h={100} fill="soft" tone="danger" label="collision" sub="2 numbers: no room" labelSize="sm" delay={1.2} />
        </>
      )}

      {/* 2: eight dimensions pull them apart */}
      <Cells values={SNAKE8} x={250} y={260} cell={70} highlight={DIFF} label="pet python care (8 numbers)" show={s === 2} />
      <Cells values={CODE8} x={250} y={440} cell={70} highlight={DIFF} label="Python list tutorial (8 numbers)" show={s === 2} delay={0.3} />
      <Label x={500} y={580} size="sm" tone="accent" wrap={760} show={s === 2} delay={0.9}>the first two numbers still match; the extra slots (animal? code?) tell them apart</Label>

      {/* 3: diminishing returns */}
      <LineChart series={[{ id: 'q', points: QUALITY, tone: 'accent', label: 'quality' }]} x={170} y={190} w={680} h={380} xDomain={[0, 4]} yDomain={[0, 1]} yLabel="how well meanings separate (illustrative)" show={s === 3} />
      {s === 3 && QLABELS.map((l, i) => <Label key={l} x={170 + i * 170} y={610} size="xs" mono tone="muted">{l}</Label>)}
      <Label x={510} y={660} size="sm" tone="muted" show={s === 3} delay={0.8}>dimensions: big gains early, small gains late</Label>

      {/* 4–5: storage grows in a straight line */}
      <BarChart
        bars={DIMS.map((d) => ({ label: `${d} dims`, value: s === 4 && d !== 384 ? 0 : GB(d), tone: d === 384 ? 'warning' : ('muted' as Tone) }))}
        x={130} y={200} w={500} h={360} max={13} format={(v) => (v ? `${v.toFixed(1)} GB` : '')} yLabel="storage for 1 million chunks (4 bytes per number)" show={bars}
      />
      {s === 5 && (
        <>
          <Label x={700} y={250} size="sm" anchor="start" weight={650} tone="warning">time to compare one pair</Label>
          {DIMS.map((d, i) => (
            <Meter key={d} x={700} y={310 + i * 70} w={240} value={d / 3072} tone="warning" valueLabel={`${d}`} duration={0.6 + i * 0.4} delay={0.4} />
          ))}
          <Label x={820} y={610} size="xs" tone="muted" wrap={260}>one multiply-add per number</Label>
        </>
      )}

      {/* 6: vectors from different models do not mix */}
      {s === 6 && (
        <>
          <Box x={260} y={280} w={300} h={80} label="model A" sub="384 numbers" labelSize="sm" tone="info" fill="soft" />
          <Box x={740} y={280} w={300} h={80} label="model B" sub="1536 numbers" labelSize="sm" tone="success" fill="soft" delay={0.2} />
          <Label x={500} y={280} size="xl" tone="danger" weight={700} delay={0.5}>≠</Label>
          <Box x={500} y={470} w={720} h={110} tone="danger" fill="soft" label="each model places meaning its own way" sub="even two 1536-number models cannot be compared" labelSize="sm" delay={0.7} />
          <Label x={500} y={600} size="sm" tone="muted" wrap={760} delay={1}>switching models means re-embedding every stored document</Label>
        </>
      )}

      {/* 7: choose by testing */}
      <Table
        columns={['model', 'dims', 'right chunk found', 'GB / 1M']}
        rows={[['small', 384, '86%', '1.5'], ['medium', 768, '90%', '3.1'], ['large', 3072, '91%', '12.3']]}
        x={110} y={230} colW={[190, 130, 260, 190]} rowH={58} highlightRows={{ 1: 'accent' }} show={s === 7}
      />
      <Label x={500} y={520} size="sm" tone="accent" wrap={780} show={s === 7} delay={0.6}>quality bar 90%: the medium model is enough; large costs 4× for 1 point</Label>
      <Label x={500} y={580} size="xs" tone="faint" show={s === 7} delay={0.8}>illustrative test results on your own questions</Label>

      <Box x={500} y={400} w={840} h={220} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={355} size="md" weight={650} wrap={760} show={c.at(8)}>
        Dimension = numbers per vector
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={760} show={c.at(8)} delay={0.2}>
        More separates meaning finer, with diminishing returns; storage and search grow linearly. Pick by testing on your data.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'More room for meaning, more cost',
  steps: [
    { caption: 'An embedding model turns a text into a vector. Its **dimension** is just the length of that vector: "1536 dimensions" means every text comes back as 1536 numbers.', duration: 10000 },
    { caption: 'Picture a model with only 2 numbers. Every text must land on a flat map, so unrelated texts collide: a pet python care guide and a Python list tutorial end up almost on top of each other.', duration: 11500 },
    { caption: 'Give it 8 numbers. The first two still match, but the extra slots differ: one text scores high on something like "animal", the other on "code". More directions, more ways to tell meanings apart.', duration: 11500 },
    { caption: 'Real models use hundreds or thousands of numbers. The gains shrink as you add more: 2 to 384 helps hugely, 1536 to 3072 helps far less.', duration: 10000 },
    { caption: 'Now the bill. Each number is usually a 4-byte float. One million stored chunks at 384 dimensions take about 1.5 GB.', duration: 8500 },
    {
      caption: 'Storage grows in a straight line: 1536 dimensions is 4× the numbers, so about **6.1 GB**. Search slows the same way, because comparing two vectors multiplies and adds every pair of numbers.',
      checkpoint: {
        prompt: '384 dimensions take about 1.5 GB per million chunks. About how much do 1536 dimensions take?',
        options: ['About 1.5 GB: dimension does not matter', 'About 3 GB', 'About 6 GB'],
        answer: 2,
        explanation: '1536 is 4 × 384, and every number takes the same space, so storage is about 4 × 1.5 = 6.1 GB.',
      },
      duration: 12000,
    },
    { caption: 'The dimension is fixed by the model, and each model places meaning in its own way. Vectors from two models cannot be compared, even if both have 1536 numbers. Switching models means re-embedding everything.', duration: 12000 },
    { caption: 'So choose by testing. Run a few models on your own questions and documents, then pick the smallest that reaches your quality bar. Here the medium model is enough; the large one costs 4× for one point.', duration: 12000 },
    { caption: 'Interview answer: dimension is the length of the embedding vector. More dimensions separate meanings more finely, with diminishing returns, while storage and search cost grow linearly. Vectors from different models are incompatible, so I pick by testing on my data.', duration: 12500 },
  ],
  Scene,
});
