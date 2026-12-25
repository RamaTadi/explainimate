'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   animals info · food success · code warning · weather muted
 *   the query accent · keyword-only match danger
 * 2D coordinates are illustrative (real spaces have hundreds of dimensions); every distance is computed from them.
 */

type Pt = readonly [number, number];
interface Word { w: string; p: Pt; tone: Tone; left?: boolean }
const WORDS: readonly Word[] = [
  { w: 'dog', p: [2.3, 7.9], tone: 'info' },
  { w: 'cat', p: [1.2, 6.5], tone: 'info', left: true },
  { w: 'kitten', p: [0.8, 7.6], tone: 'info' },
  { w: 'wolf', p: [3.6, 8.9], tone: 'info' },
  { w: 'pizza', p: [6.9, 2.2], tone: 'success' },
  { w: 'pasta', p: [7.9, 2.9], tone: 'success' },
  { w: 'bread', p: [6.6, 1.1], tone: 'success' },
  { w: 'python', p: [6.8, 7.9], tone: 'warning' },
  { w: 'java', p: [7.9, 7.1], tone: 'warning' },
  { w: 'rain', p: [2.4, 2.4], tone: 'muted' },
  { w: 'snow', p: [1.3, 1.6], tone: 'muted' },
  { w: 'storm', p: [3.1, 1.2], tone: 'muted' },
];
const QUERY: Pt = [2.6, 6.9];
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const RANKED = [...WORDS].map((w) => ({ ...w, d: dist(w.p, QUERY) })).sort((a, b) => a.d - b.d);
const TOP3 = RANKED.slice(0, 3);
const CLUSTERS = [
  { name: 'animals', c: [2.1, 7.7] as Pt, tone: 'info' as Tone },
  { name: 'food', c: [7.2, 2.1] as Pt, tone: 'success' as Tone },
  { name: 'code', c: [7.35, 7.5] as Pt, tone: 'warning' as Tone },
  { name: 'weather', c: [2.2, 1.75] as Pt, tone: 'muted' as Tone },
];

// sentence map, stage coordinates (illustrative); distances shown are stage distance / 100
const SQ: Pt = [250, 440];
const SENT = [
  { t: 'How do I reset my password?', p: [320, 270] as Pt, tone: 'success' as Tone },
  { t: 'Best pizza near me', p: [770, 260] as Pt, tone: 'muted' as Tone },
  { t: 'My account balance is wrong', p: [720, 620] as Pt, tone: 'danger' as Tone },
];

/** Trim so a line between two 56-high box centres starts and ends at the box edges. */
const edgeTrim = (p: Pt): number => (28 / Math.abs(p[1] - SQ[1])) * dist(p, SQ) + 6;

const sx = (x: number) => 90 + x * 64;
const sy = (y: number) => 650 - y * 54;
const P = (p: Pt): [number, number] => [sx(p[0]), sy(p[1])];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = c.during(0, 4);
  const query = c.during(2, 4);
  const top = new Set(c.at(3) ? TOP3.map((t) => t.w) : []);

  return (
    <>
      <SceneTitle sub="similar meaning sits close together">Embedding space</SceneTitle>

      {/* cluster outlines */}
      {CLUSTERS.map((k) => (
        <Fragment key={k.name}>
          <Box x={sx(k.c[0])} y={sy(k.c[1])} w={220} h={170} radius={80} fill="none" dashed tone={k.tone} strokeWidth="hair" show={c.during(1, 1)} />
          <Label x={sx(k.c[0])} y={sy(k.c[1]) + 104} size="xs" tone={k.tone} weight={650} show={c.during(1, 1)}>{k.name}</Label>
        </Fragment>
      ))}

      {/* words */}
      {map &&
        WORDS.map((w, i) => {
          const dim = query && !top.has(w.w) && c.at(3);
          return (
            <Fragment key={w.w}>
              <Box x={sx(w.p[0])} y={sy(w.p[1])} w={18} h={18} radius={9} fill="solid" tone={dim ? 'faint' : w.tone} delay={s === 0 ? i * 0.06 : 0} />
              <Label x={sx(w.p[0]) + (w.left ? -16 : 16)} y={sy(w.p[1]) - 16} anchor={w.left ? 'end' : 'start'} size="sm" weight={600} tone={dim ? 'faint' : w.tone} delay={s === 0 ? i * 0.06 : 0}>{w.w}</Label>
            </Fragment>
          );
        })}

      {/* far apart */}
      <Arrow from={P([2.3, 7.9])} to={P([6.9, 2.2])} head="none" dashed tone="faint" trim={14} show={s === 1} delay={0.8} />
      <Label x={sx(4.9) - 4} y={sy(4.2)} anchor="end" size="sm" tone="muted" show={s === 1} delay={1}>far = unrelated</Label>

      {/* the query */}
      <Box x={820} y={200} w={160} h={54} label="puppy" labelSize="sm" tone="accent" fill="soft" show={query} />
      <Label x={820} y={250} size="xs" tone="faint" show={query}>query, same model</Label>
      {s === 2 && <Travel path={[[820, 228], P(QUERY)]} tone="accent" w={22} h={22} delay={0.5} duration={1.2} absorb />}
      <Box x={sx(QUERY[0])} y={sy(QUERY[1])} w={24} h={24} radius={12} fill="solid" tone="accent" glow show={query} delay={s === 2 ? 1.6 : 0} />

      {/* neighbours */}
      {c.during(3, 4) &&
        TOP3.map((t, i) => (
          <Fragment key={t.w}>
            <Arrow from={P(QUERY)} to={P(t.p)} head="none" tone="accent" width="bold" trim={[14, 11]} delay={i * 0.4} />
          </Fragment>
        ))}
      <Box x={sx(QUERY[0])} y={sy(QUERY[1])} w={2 * TOP3[2]!.d * 64 + 40} h={2 * TOP3[2]!.d * 54 + 40} radius={200} fill="none" dashed tone="accent" strokeWidth="hair" show={s === 3} delay={1.2} />

      <Table
        columns={['rank', 'word', 'distance']}
        rows={RANKED.slice(0, 5).map((r, i) => [i + 1, r.w, r.d.toFixed(2)])}
        x={690}
        y={320}
        colW={[66, 106, 122]}
        rowH={52}
        highlightRows={{ 0: 'accent', 1: 'accent', 2: 'accent' }}
        label="top-k, k = 3"
        show={s === 4}
      />

      {/* sentences */}
      {s === 5 && (
        <>
          {SENT.map((t, i) => (
            <Arrow key={`a-${t.t}`} from={SQ} to={t.p} head="none" dashed={i > 0} tone={i === 0 ? 'success' : 'faint'} width={i === 0 ? 'bold' : 'base'} trim={edgeTrim(t.p)} label={(dist(t.p, SQ) / 100).toFixed(1)} labelOffset={24} delay={1.2 + i * 0.3} />
          ))}
          <Box x={SQ[0]} y={SQ[1]} w={360} h={56} label="I can't get into my account" labelSize="sm" tone="accent" fill="soft" glow />
          <Label x={SQ[0] - 170} y={SQ[1] + 52} anchor="start" size="xs" tone="accent">query</Label>
          {SENT.map((t, i) => (
            <Box key={t.t} x={t.p[0]} y={t.p[1]} w={370} h={56} label={t.t} labelSize="sm" tone={t.tone} fill="soft" delay={0.3 + i * 0.3} />
          ))}
          <Label x={320} y={210} size="xs" tone="success" delay={2}>no shared words, yet nearest in meaning</Label>
          <Label x={720} y={675} size="xs" tone="danger" delay={2}>shares the word &quot;account&quot;, but far in meaning</Label>
        </>
      )}

      {/* cautions */}
      {s === 6 &&
        [
          { t: 'A 2D map is only a picture', sub: 'real spaces have hundreds of dimensions; near and far work the same way' },
          { t: 'Compare vectors from the same model only', sub: 'two models build two different maps' },
          { t: 'Near means "used in similar ways"', sub: 'usually similar meaning, but "hot" and "cold" can sit close' },
        ].map((b, i) => <Box key={b.t} x={500} y={250 + i * 140} w={820} h={100} label={b.t} sub={b.sub} labelSize="sm" tone="info" fill="soft" delay={i * 0.4} />)}

      <Box x={500} y={400} w={860} h={240} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={345} size="md" weight={650} wrap={780} show={c.at(7)}>
        Similar meaning is nearby in embedding space
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        Embed the query with the same model and return its k nearest stored vectors. Matches need no shared keywords.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Finding the nearest neighbours',
  steps: [
    { caption: 'Here are the embeddings of twelve words, drawn with 2 numbers each, so each is a point on a map. This map is the **embedding space**: the space all of a model\'s vectors live in.', duration: 10500 },
    { caption: 'Training has organised it. Animals sit together, food together, programming languages together, weather together. **Close means similar meaning**; far apart means unrelated.', duration: 11000 },
    { caption: 'Now a query: "puppy". It is embedded with the **same model**, so it lands on the same map, among the animals.', duration: 9000 },
    {
      caption: 'Measure the distance from the query to every stored point and keep the closest: dog, cat, kitten. These are its **nearest neighbours**.',
      checkpoint: {
        prompt: 'Which three words are the nearest neighbours of "puppy"?',
        options: ['dog, cat, kitten', 'dog, python, rain', 'pizza, pasta, bread'],
        answer: 0,
        explanation: 'The query landed among the animals, so the closest stored points are animals.',
      },
      duration: 10500,
    },
    { caption: 'Sorted by distance, this is a ranked list. Returning the closest k items is called **top-k** search, here with k = 3. It is the heart of semantic search, recommendations and RAG.', duration: 11500 },
    { caption: 'It works for whole sentences too, and needs no shared words. "I can\'t get into my account" lands nearest "How do I reset my password?". A keyword search would match "account" instead, the wrong answer.', duration: 13500 },
    { caption: 'Three cautions. The 2D map is only a picture: real spaces have hundreds of dimensions. Vectors from different models cannot be compared. And near means "used in similar ways", so even opposites can sit close.', duration: 13000 },
    { caption: 'Interview answer: in an embedding space, similar meanings sit close together. To find related items, embed the query with the same model and return its k nearest stored vectors. That finds matches that share no keywords.', duration: 11500 },
  ],
  Scene,
});
