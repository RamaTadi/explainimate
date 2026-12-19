'use client';
import { Fragment } from 'react';
import { Arrow, Box, Cells, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   token ids warning · the looked-up row / vector accent
 *   animals info · vehicles success · fruit muted · "meaningless" danger
 * Ids and 2-number vectors are illustrative (real embeddings have hundreds to thousands of numbers).
 */

interface Tok {
  w: string;
  id: number;
  v: readonly [number, number]; // after training
  r: readonly [number, number]; // random start
  tone: Tone;
}
const TOKS: readonly Tok[] = [
  { w: 'cat', id: 3797, v: [2.0, 7.5], r: [6.1, 2.4], tone: 'info' },
  { w: 'dog', id: 6234, v: [3.2, 7.0], r: [1.2, 3.3], tone: 'info' },
  { w: 'car', id: 5048, v: [7.5, 7.8], r: [3.6, 5.2], tone: 'success' },
  { w: 'truck', id: 9821, v: [8.6, 7.1], r: [8.9, 4.0], tone: 'success' },
  { w: 'bus', id: 1302, v: [7.6, 6.2], r: [2.3, 8.4], tone: 'success' },
  { w: 'apple', id: 4211, v: [3.0, 2.2], r: [7.4, 8.1], tone: 'muted' },
  { w: 'banana', id: 7655, v: [4.4, 1.6], r: [5.0, 6.7], tone: 'muted' },
];
const KITTEN = { w: 'kitten', v: [2.4, 8.5] as const };
const sx = (x: number) => 130 + x * 78;
const sy = (y: number) => 670 - y * 52;
const LINE_X = (id: number) => 100 + (id / 10000) * 800;
const ROW = (w: string) => TOKS.findIndex((t) => t.w === w);
const fmt = (v: readonly [number, number]) => `[${v[0].toFixed(1)}, ${v[1].toFixed(1)}]`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = c.during(3, 5);
  const trained = s >= 4;
  const cat = TOKS[0]!;

  return (
    <>
      <SceneTitle sub="a learned list of numbers per token">Embeddings</SceneTitle>

      {/* ids on a number line */}
      <Arrow from={[80, 380]} to={[930, 380]} tone="faint" show={s === 0} />
      {s === 0 &&
        ['cat', 'car', 'dog'].map((w, i) => {
          const t = TOKS[ROW(w)]!;
          return (
            <Fragment key={w}>
              <Box x={LINE_X(t.id)} y={380} w={18} h={18} radius={9} fill="solid" tone="warning" delay={i * 0.3} />
              <Label x={LINE_X(t.id)} y={330} size="md" weight={650} delay={i * 0.3}>{w}</Label>
              <Label x={LINE_X(t.id)} y={425} size="sm" mono tone="warning" delay={i * 0.3}>{String(t.id)}</Label>
            </Fragment>
          );
        })}
      <Label x={500} y={540} size="sm" tone="danger" wrap={760} show={s === 0} delay={1.2}>
        token ids are labels: car sits &quot;between&quot; cat and dog, which means nothing
      </Label>

      {/* one-hot */}
      <Label x={60} y={230} anchor="start" size="sm" weight={650} show={s === 1}>cat as one-hot: one slot per vocabulary token</Label>
      <Cells values={[0, 0, 0, 1, 0, 0, '…', 0, 0]} x={60} y={310} cell={64} indices={false} highlight={{ 3: 'accent' }} show={s === 1} />
      <Label x={60} y={400} anchor="start" size="sm" tone="muted" show={s === 1} delay={0.4}>50,000 tokens → 50,000 numbers, all 0 except one 1</Label>
      <Label x={500} y={520} size="sm" tone="danger" wrap={820} show={s === 1} delay={0.9}>
        every pair of words is equally different: cat is as far from kitten as from car
      </Label>

      {/* embedding table lookup */}
      <Table
        columns={['id', 'token', 'embedding']}
        rows={TOKS.slice(0, 5).map((t) => [t.id, t.w, fmt(t.v)])}
        x={60}
        y={200}
        colW={[130, 150, 240]}
        rowH={56}
        highlightRows={{ 0: 'accent' }}
        label="embedding table (learned)"
        show={s === 2}
      />
      <Box x={770} y={284} w={180} h={56} label={`id ${cat.id}`} mono labelSize="sm" tone="warning" fill="soft" show={s === 2} />
      <Arrow from={[678, 284]} to={[592, 284]} tone="warning" show={s === 2} delay={0.5} />
      <Label x={770} y={345} size="sm" tone="warning" show={s === 2} delay={0.5}>look up its row</Label>
      {s === 2 && <Travel path={[[520, 284], [620, 470], [770, 470]]} tone="accent" label={fmt(cat.v)} delay={1.2} duration={1.1} />}
      <Label x={760} y={540} size="sm" tone="accent" wrap={300} show={s === 2} delay={2.2}>cat&apos;s embedding: 2 numbers here</Label>

      {/* the map */}
      <Arrow from={[sx(0), sy(0)]} to={[sx(10.2), sy(0)]} tone="faint" show={map} />
      <Arrow from={[sx(0), sy(0)]} to={[sx(0), sy(9.5)]} tone="faint" show={map} />
      <Label x={sx(10)} y={sy(0) + 30} anchor="end" size="xs" tone="faint" show={map}>number 1</Label>
      <Label x={sx(0) + 12} y={sy(9.5)} anchor="start" size="xs" tone="faint" show={map}>number 2</Label>
      {map &&
        TOKS.map((t) => {
          const p = trained ? t.v : t.r;
          const tone = trained ? t.tone : 'faint';
          return (
            <Fragment key={t.w}>
              <Box x={sx(p[0])} y={sy(p[1])} w={20} h={20} radius={10} fill="solid" tone={tone} />
              <Label x={sx(p[0]) + 18} y={sy(p[1]) - 18} anchor="start" size="sm" weight={600} tone={trained ? t.tone : 'muted'}>{t.w}</Label>
            </Fragment>
          );
        })}
      <Label x={sx(2.6)} y={sy(9.3)} size="xs" tone="info" show={c.during(4, 5)} delay={1}>animals</Label>
      <Label x={sx(8)} y={sy(9.3)} size="xs" tone="success" show={c.during(4, 5)} delay={1}>vehicles</Label>
      <Label x={sx(3.7)} y={sy(0.6)} size="xs" tone="muted" show={c.during(4, 5)} delay={1}>fruit</Label>
      <Box x={sx(KITTEN.v[0])} y={sy(KITTEN.v[1])} w={24} h={24} radius={12} fill="solid" tone="accent" glow show={s === 5} delay={0.4} />
      <Label x={sx(KITTEN.v[0]) - 20} y={sy(KITTEN.v[1])} anchor="end" size="sm" weight={650} tone="accent" show={s === 5} delay={0.4}>kitten</Label>
      <Label x={940} y={150} anchor="end" size="sm" tone="muted" show={s === 3}>before training: random numbers, no pattern</Label>

      {/* real sizes */}
      <Label x={60} y={220} anchor="start" size="sm" weight={650} show={s === 6}>a real embedding of &quot;cat&quot; (illustrative values)</Label>
      <Box x={500} y={300} w={880} h={70} label="[0.12, -0.48, 0.91, … 764 more …, 0.05]" mono labelSize="sm" tone="accent" fill="soft" show={s === 6} />
      <Label x={500} y={380} size="sm" tone="accent" show={s === 6} delay={0.3}>768 numbers: too many to draw</Label>
      {s === 6 &&
        ['similar meaning → nearby vectors, in any number of dimensions', 'single numbers rarely mean anything a person could name', 'sentences, documents and images can be embedded too'].map((t, i) => (
          <Label key={t} x={500} y={490 + i * 60} size="sm" tone={i === 0 ? 'ink' : 'muted'} weight={i === 0 ? 650 : 500} delay={0.8 + i * 0.4}>{t}</Label>
        ))}

      <Box x={500} y={400} w={860} h={240} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={345} size="md" weight={650} wrap={780} show={c.at(7)}>
        An embedding is a learned vector for a token or text
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        Similar meaning, nearby vectors. Ids and one-hot vectors carry no meaning; embeddings let us compare meaning with vector maths.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Numbers that carry meaning',
  steps: [
    { caption: 'A model can only do maths on numbers. The tokenizer gives each token an **id**, but an id is just a label. Here car\'s id sits between cat and dog. That says nothing about meaning.', duration: 11000 },
    { caption: 'Another option is **one-hot**: one slot per vocabulary token, a 1 in this token\'s slot and 0 everywhere else. With 50,000 tokens that is 50,000 numbers per word, and every pair of words is exactly as different as every other.', duration: 13500 },
    { caption: 'An **embedding** is a short list of numbers per token, stored as one row of an **embedding table**. The model turns an id into its vector by looking up that row. Here each vector has just 2 numbers, so we can draw it.', duration: 12500 },
    { caption: 'Treat the 2 numbers as coordinates and every token becomes a point on a map. At the start of training the table is filled with random numbers, so the map has no pattern.', duration: 10500 },
    { caption: 'Training nudges the numbers, again and again, so the model predicts text better. Tokens used in similar ways drift together: animals in one corner, vehicles in another, fruit below. Meaning is learned from use.', duration: 13000 },
    {
      caption: '"kitten" appears in the same kinds of sentences as "cat", so training places it right next to cat. Nearby vectors, similar meaning.',
      checkpoint: {
        prompt: 'After training, where on this map will "kitten" land?',
        options: ['Next to cat and dog', 'Next to car and truck', 'At a random spot'],
        answer: 0,
        explanation: 'Kitten is used in the same contexts as cat, so training gives it a nearby vector.',
      },
      duration: 10000,
    },
    { caption: 'Real embeddings have hundreds to a few thousand numbers, too many to draw, and single numbers rarely mean anything a person could name. The rule is the same: similar meaning, nearby vectors. Sentences and images can be embedded too.', duration: 13000 },
    { caption: 'Interview answer: an embedding is a learned vector that represents a token or piece of text. Similar meanings get nearby vectors, unlike ids or one-hot vectors, so models and search tools can compare meaning with simple vector maths.', duration: 12000 },
  ],
  Scene,
});
