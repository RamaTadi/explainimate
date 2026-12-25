'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, Matrix, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   animals info · vehicles warning · people / royalty success · the looked-up word accent
 *   "far apart / no meaning" danger
 * 2-number embeddings below are illustrative (real ones have hundreds of numbers); distances are computed from them.
 */

interface Word {
  w: string;
  v: readonly [number, number];
  tone: Tone;
}
const WORDS: readonly Word[] = [
  { w: 'cat', v: [2.0, 7.4], tone: 'info' },
  { w: 'dog', v: [3.0, 7.9], tone: 'info' },
  { w: 'car', v: [7.8, 7.5], tone: 'warning' },
  { w: 'truck', v: [8.7, 8.1], tone: 'warning' },
  { w: 'man', v: [1.5, 1.5], tone: 'success' },
  { w: 'woman', v: [1.6, 4.0], tone: 'success' },
  { w: 'king', v: [6.5, 1.7], tone: 'success' },
  { w: 'queen', v: [6.6, 4.1], tone: 'success' },
];
const get = (w: string) => WORDS.find((x) => x.w === w)!.v;
const dist = (a: string, b: string) => Math.hypot(get(a)[0] - get(b)[0], get(a)[1] - get(b)[1]);
// king − man + woman
const ANALOGY = [get('king')[0] - get('man')[0] + get('woman')[0], get('king')[1] - get('man')[1] + get('woman')[1]] as const;

const sx = (x: number) => 150 + x * 82;
const sy = (y: number) => 650 - y * 50;
const ONE_HOT = WORDS.map((_, r) => WORDS.map((__, c) => (r === c ? 1 : 0)));
const CELL = 44;
const MX = 170;
const MY = 200;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tables = c.during(0, 1);
  const map = c.during(2, 7);
  const analogy = c.during(5, 6);

  return (
    <>
      <SceneTitle sub="similar meaning → nearby points">Embeddings</SceneTitle>

      {/* one-hot */}
      <Matrix data={ONE_HOT} x={MX} y={MY} cell={CELL} rowHighlight={s === 1 ? { 0: 'accent' } : {}} label="one-hot" show={tables} />
      {tables &&
        WORDS.map((w, i) => (
          <Label key={w.w} x={MX - 14} y={MY + i * CELL + CELL / 2} anchor="end" size="sm" mono tone={s === 1 && i === 0 ? 'accent' : 'muted'}>{w.w}</Label>
        ))}
      <Label x={MX + 4 * CELL} y={MY + 8 * CELL + 70} size="sm" tone="danger" wrap={520} show={s === 0} delay={0.6}>
        every pair is equally far apart (√2): cat is as close to car as to dog
      </Label>
      <Label x={760} y={330} size="sm" tone="muted" wrap={380} show={s === 0} delay={1}>
        With 50,000 words: 50,000 numbers per word, all zero but one
      </Label>

      {/* embedding table */}
      <Matrix data={WORDS.map((w) => [w.v[0], w.v[1]])} x={720} y={MY} cell={54} rowHighlight={{ 0: 'accent' }} format={(v) => Number(v).toFixed(1)} label="embedding table" show={s === 1} delay={0.3} />
      <Arrow from={[MX + 8 * CELL + 10, MY + CELL / 2]} to={[720 - 10, MY + 27]} tone="accent" label="look up row" labelOffset={-18} show={s === 1} delay={0.8} />
      <Label x={774} y={MY + 8 * 54 + 50} size="sm" tone="muted" wrap={300} show={s === 1} delay={1}>
        2 learned numbers per word (real: hundreds)
      </Label>

      {/* the map */}
      {map &&
        WORDS.map((w, i) => (
          <Fragment key={w.w}>
            <Box x={sx(w.v[0])} y={sy(w.v[1])} w={20} h={20} radius={10} fill="solid" tone={w.tone} glow={analogy && w.w === 'queen'} delay={i * 0.06} />
            <Label x={sx(w.v[0]) + 18} y={sy(w.v[1]) - 18} anchor="start" size="sm" weight={600} tone={w.tone} delay={i * 0.06}>{w.w}</Label>
          </Fragment>
        ))}
      <Label x={sx(2.4)} y={sy(9.2)} size="xs" tone="info" show={map}>animals</Label>
      <Label x={sx(8.2)} y={sy(9.2)} size="xs" tone="warning" show={map}>vehicles</Label>
      <Label x={sx(4)} y={sy(0.4)} size="xs" tone="success" show={map}>people</Label>

      {/* distances */}
      <Arrow from={[sx(2), sy(7.4)]} to={[sx(3), sy(7.9)]} head="none" tone="success" width="bold" trim={10} show={s === 3} />
      <Label x={sx(2.2)} y={sy(7.4) + 50} size="sm" weight={650} tone="success" show={s === 3}>{`cat–dog: ${dist('cat', 'dog').toFixed(1)}`}</Label>
      <Arrow from={[sx(2), sy(7.4)]} to={[sx(7.8), sy(7.5)]} head="none" tone="danger" width="base" dashed trim={12} show={s === 3} delay={0.5} />
      <Label x={sx(4.9)} y={sy(7.45) - 26} size="sm" weight={650} tone="danger" show={s === 3} delay={0.5}>{`cat–car: ${dist('cat', 'car').toFixed(1)}`}</Label>

      {/* learned from context */}
      {s === 4 && (
        <>
          <Box x={500} y={330} w={560} h={56} tone="info" fill="soft" label="the ___ chased the ball across the garden" labelSize="sm" />
          <Label x={500} y={390} size="sm" tone="muted" delay={0.3}>cat and dog both fit, so training pulls them together</Label>
        </>
      )}

      {/* analogy */}
      <Arrow from={[sx(1.5), sy(1.5)]} to={[sx(1.6), sy(4.0)]} tone="accent" width="bold" trim={12} show={analogy} />
      <Arrow from={[sx(6.5), sy(1.7)]} to={[sx(ANALOGY[0]), sy(ANALOGY[1])]} tone="accent" width="bold" trim={12} dashed show={analogy} delay={0.8} />
      <Label x={sx(1.55) - 16} y={sy(2.75)} anchor="end" size="xs" tone="accent" show={analogy}>+ (woman − man)</Label>
      <Box x={sx(ANALOGY[0])} y={sy(ANALOGY[1])} w={36} h={36} radius={18} fill="none" tone="accent" strokeWidth="bold" show={analogy} delay={1.4} />
      <Label x={500} y={sy(5.6)} size="sm" mono tone="accent" show={analogy} delay={1.4}>
        {`king − man + woman = (${ANALOGY[0].toFixed(1)}, ${ANALOGY[1].toFixed(1)}) → nearest: queen`}
      </Label>
      <Label x={500} y={700} size="sm" tone="muted" wrap={820} show={s === 6}>
        the same arrow means "female version of" anywhere on the map
      </Label>

      {/* beyond words */}
      <Label x={500} y={700} size="sm" tone="muted" wrap={820} show={s === 7}>
        products, songs, users, movies get vectors too: nearby = similar, used for search and recommendations
      </Label>

      <Box x={500} y={400} w={840} h={220} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={355} size="md" weight={650} wrap={760} show={c.at(8)}>
        An embedding: a short learned vector per word or item
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={760} show={c.at(8)} delay={0.2}>
        Similar things land close together. One-hot vectors are huge and treat every pair as equally different.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Words as points on a map',
  steps: [
    { caption: 'A model needs numbers, not words. The simplest code is **one-hot**: one slot per word in the vocabulary, a 1 in that word\'s slot, 0 everywhere else. Every pair of words is then exactly as far apart as every other, so "cat" is no closer to "dog" than to "car".', duration: 14000 },
    { caption: 'An **embedding** gives each word a short list of learned numbers instead: one row of an **embedding table**. Using it is just a lookup: find the word\'s row. Here 2 numbers per word, so we can draw them; real models use hundreds.', duration: 12500 },
    { caption: 'Treat each row as a point on a map. After training, words with related meaning sit together: animals in one corner, vehicles in another, people at the bottom.', duration: 9500 },
    { caption: 'Now distance means something. Cat to dog: 1.1. Cat to car: 5.8. A model that learned something about "cat" can reuse it for "dog", its neighbour.', duration: 10000 },
    { caption: 'Where do the numbers come from? They are ordinary weights of a layer, trained with the rest of the model. Words that appear in similar contexts, like "the ___ chased the ball", get pushed toward similar vectors.', duration: 12000 },
    {
      caption: 'Directions carry meaning too. Take the arrow from man to woman, start it at king, and you land at (6.6, 4.2): right next to **queen**.',
      checkpoint: {
        prompt: 'On this map, what does king − man + woman land closest to?',
        options: ['man', 'queen', 'truck'],
        answer: 1,
        explanation: 'The man → woman arrow encodes a direction ("female version of"). Added to king, it lands next to queen.',
      },
      duration: 10500,
    },
    { caption: 'The man → woman arrow is the same "female version of" direction wherever you apply it. Real embeddings have hundreds of directions, and such analogies hold only roughly, but the idea is the same.', duration: 11000 },
    { caption: 'Embeddings are not only for words. Products, songs, users and movies get vectors the same way. Nearby vectors mean similar items, which powers search and recommendations.', duration: 10000 },
    { caption: 'Interview answer: an embedding maps each word or item to a short, dense, learned vector, looked up from a trained table. Similar things end up close together. One-hot vectors are huge, mostly zeros and treat every pair as equally different.', duration: 12000 },
  ],
  Scene,
});
