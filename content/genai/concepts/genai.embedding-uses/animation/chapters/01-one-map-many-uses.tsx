'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   products ink (dimmed when not involved) · the use being shown accent
 *   the user's purchase info · duplicates warning · outlier danger
 * Product coordinates and the threshold are illustrative; distances are computed from them.
 */

type Pt = readonly [number, number];
interface Item { id: string; label: string; p: Pt; group: number }
const ITEMS: readonly Item[] = [
  { id: 'run', label: 'running shoes', p: [1.2, 7.2], group: 0 },
  { id: 'trail', label: 'trail shoes', p: [0.7, 8.5], group: 0 },
  { id: 'socks', label: 'sports socks', p: [1.9, 5.9], group: 0 },
  { id: 'yoga', label: 'yoga mat', p: [0.8, 3.0], group: 1 },
  { id: 'bells', label: 'dumbbells', p: [2.8, 2.3], group: 1 },
  { id: 'kettle', label: 'kettlebell', p: [1.2, 1.2], group: 1 },
  { id: 'press', label: 'French press', p: [7.2, 5.8], group: 2 },
  { id: 'grinder', label: 'grinder', p: [7.9, 7.3], group: 2 },
  { id: 'beans', label: 'espresso beans', p: [6.8, 4.4], group: 2 },
];
const SEARCH_Q: Pt = [6.2, 6.6];
const GROUPS = [
  { c: [1.75, 7.2] as Pt, w: 390, h: 230 },
  { c: [1.9, 2.1] as Pt, w: 380, h: 220 },
  { c: [7.5, 5.85] as Pt, w: 320, h: 300 },
];
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const nearestTo = (q: Pt, skip: readonly string[] = []) => [...ITEMS].filter((i) => !skip.includes(i.id)).sort((a, b) => dist(a.p, q) - dist(b.p, q));
const SEARCH_HIT = nearestTo(SEARCH_Q)[0]!;
const RUN = ITEMS[0]!;
const RECS = nearestTo(RUN.p, ['run']).slice(0, 2);
const DUP_D = 0.04; // illustrative distance between the two duplicate listings
const THRESHOLD = 0.2;

const sx = (x: number) => 90 + x * 62;
const sy = (y: number) => 690 - y * 62;
const P = (p: Pt): [number, number] => [sx(p[0]), sy(p[1])];
const PANEL = 860; // centre x of the right-hand panel

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = c.during(0, 4);
  const involved = (id: string): boolean => {
    if (s === 1) return id === SEARCH_HIT.id;
    if (s === 4) return id === 'run' || RECS.some((r) => r.id === id);
    return true;
  };
  const toneOf = (it: Item): Tone => {
    if (s === 1 && it.id === SEARCH_HIT.id) return 'accent';
    if (s === 2 || s === 3) return 'ink';
    if (s === 4 && it.id === 'run') return 'info';
    if (s === 4 && RECS.some((r) => r.id === it.id)) return 'accent';
    return s === 0 ? 'ink' : 'faint';
  };

  return (
    <>
      <SceneTitle sub="embed once, then ask: what is near what?">One map, many uses</SceneTitle>

      {/* the product map */}
      {map &&
        ITEMS.map((it, i) => (
          <Fragment key={it.id}>
            <Box x={sx(it.p[0])} y={sy(it.p[1])} w={18} h={18} radius={9} fill="solid" tone={toneOf(it)} glow={involved(it.id) && (s === 1 || s === 4) && it.id !== 'run'} delay={s === 0 ? i * 0.07 : 0} />
            <Label x={sx(it.p[0]) + 16} y={sy(it.p[1]) - 16} anchor="start" size="sm" weight={600} tone={toneOf(it) === 'faint' ? 'faint' : toneOf(it) === 'ink' ? 'muted' : toneOf(it)} delay={s === 0 ? i * 0.07 : 0}>{it.label}</Label>
          </Fragment>
        ))}
      <Label x={PANEL} y={300} size="sm" tone="muted" wrap={250} show={s === 0} delay={0.8}>each product description → one vector, computed once and stored</Label>

      {/* 1: semantic search */}
      <Label x={PANEL} y={180} size="sm" weight={650} tone="accent" show={s === 1}>semantic search</Label>
      <Box x={PANEL} y={250} w={250} h={70} label="something to" sub="brew coffee" labelSize="sm" tone="accent" fill="soft" show={s === 1} />
      {s === 1 && <Travel path={[[PANEL - 125, 250], P(SEARCH_Q)]} tone="accent" w={22} h={22} delay={0.5} duration={1} />}
      <Arrow from={P(SEARCH_Q)} to={P(SEARCH_HIT.p)} tone="accent" width="bold" trim={[14, 14]} show={s === 1} delay={1.6} />
      <Label x={PANEL} y={360} size="sm" tone="muted" wrap={250} show={s === 1} delay={1.8}>nearest: French press, with no shared words</Label>

      {/* 2-3: clustering */}
      {GROUPS.map((g, i) => (
        <Fragment key={i}>
          <Box x={sx(g.c[0])} y={sy(g.c[1])} w={g.w} h={g.h} radius={90} fill="none" dashed tone="accent" strokeWidth="hair" show={c.during(2, 3)} delay={0.4 + i * 0.4} />
          <Label x={sx(g.c[0])} y={sy(g.c[1]) + g.h / 2 + 22} size="xs" tone="accent" weight={650} show={c.during(2, 3)} delay={0.6 + i * 0.4}>{`group ${i + 1}`}</Label>
        </Fragment>
      ))}
      <Label x={PANEL} y={180} size="sm" weight={650} tone="accent" show={c.during(2, 3)}>clustering</Label>
      <Label x={PANEL} y={280} size="sm" tone="muted" wrap={250} show={c.during(2, 3)} delay={1.6}>groups found from distances alone: nobody labelled them</Label>
      <Label x={PANEL} y={430} size="sm" tone="muted" wrap={250} show={s === 3}>a person may later name them: running, gym, coffee</Label>

      {/* 4: recommendations */}
      <Label x={PANEL} y={180} size="sm" weight={650} tone="accent" show={s === 4}>recommendations</Label>
      <Box x={PANEL} y={250} w={250} h={64} label="user bought" sub="running shoes" labelSize="sm" tone="info" fill="soft" show={s === 4} />
      {s === 4 && RECS.map((r, i) => <Arrow key={r.id} from={P(RUN.p)} to={P(r.p)} tone="accent" width="bold" trim={[14, 14]} delay={0.6 + i * 0.4} />)}
      <Label x={PANEL} y={410} size="sm" tone="muted" wrap={250} show={s === 4} delay={1.4}>{`suggest the nearest items not yet owned: ${RECS.map((r) => r.label).join(', ')}`}</Label>

      {/* 5: duplicates */}
      {s === 5 && (
        <>
          <Label x={500} y={190} size="sm" weight={650} tone="warning">duplicate detection</Label>
          <Box x={290} y={300} w={360} h={64} label="Espresso beans 1kg" labelSize="sm" tone="warning" fill="soft" />
          <Box x={710} y={300} w={360} h={64} label="1 kg espresso coffee beans" labelSize="sm" tone="warning" fill="soft" delay={0.3} />
          <Arrow from={[300, 340]} to={[480, 470]} tone="faint" delay={0.8} />
          <Arrow from={[700, 340]} to={[520, 470]} tone="faint" delay={0.8} />
          <Box x={489} y={490} w={18} h={18} radius={9} fill="solid" tone="warning" delay={1.4} />
          <Box x={511} y={492} w={18} h={18} radius={9} fill="solid" tone="warning" glow glowTone="warning" delay={1.5} />
          <Label x={500} y={560} size="sm" mono tone="warning" delay={1.8}>{`distance ${DUP_D.toFixed(2)} < threshold ${THRESHOLD.toFixed(2)} → likely duplicate`}</Label>
          <Label x={500} y={630} size="xs" tone="faint" delay={1.8}>distance and threshold illustrative</Label>
        </>
      )}

      {/* 6: more uses */}
      {s === 6 &&
        [
          { t: 'classification', sub: 'label a new item like its nearest labelled neighbours', tone: 'accent' as Tone },
          { t: 'outlier detection', sub: 'an item far from everything is unusual: spam, fraud, a broken record', tone: 'danger' as Tone },
          { t: 'RAG retrieval', sub: 'semantic search over documents, then paste the hits into the prompt', tone: 'accent' as Tone },
        ].map((b, i) => <Box key={b.t} x={500} y={250 + i * 140} w={840} h={100} label={b.t} sub={b.sub} labelSize="sm" tone={b.tone} fill="soft" delay={i * 0.4} />)}

      <Box x={500} y={400} w={860} h={240} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={345} size="md" weight={650} wrap={780} show={c.at(7)}>
        Every use is a nearest-neighbour question
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        Search, clustering, recommendations, duplicates, classification and RAG all reuse the same vectors. Embed everything with the same model.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One map, many uses',
  steps: [
    { caption: 'A shop runs every product description through an embedding model once and stores the vectors. Similar products now sit close together. One map, and it can answer many questions.', duration: 10500 },
    { caption: '**Semantic search**: embed the query "something to brew coffee" with the same model. Its nearest product is the French press, though no words match. RAG\'s retrieval step is exactly this.', duration: 12000 },
    { caption: '**Clustering**: look for tight groups of nearby points. Three groups appear from distances alone, with no labels given.', duration: 9500 },
    { caption: 'A person can name them afterwards: running gear, gym gear, coffee. Run the same thing on support tickets and topics such as "login problems" appear on their own.', duration: 10500 },
    {
      caption: '**Recommendations**: start from what the user bought, running shoes, and suggest the nearest products they do not own yet: trail shoes and sports socks.',
      checkpoint: {
        prompt: 'A user just bought running shoes. Using this map, what should the shop recommend?',
        options: ['espresso beans and grinder', 'trail shoes and sports socks', 'a random product'],
        answer: 1,
        explanation: 'Recommendations are the nearest items to what the user liked, skipping what they already own.',
      },
      duration: 11000,
    },
    { caption: '**Duplicate detection**: two sellers list the same beans with different wording. Their vectors land almost on top of each other. If the distance is below a chosen threshold, flag them as duplicates.', duration: 12000 },
    { caption: 'More of the same: **classification** labels a new item like its nearest labelled neighbours, **outlier detection** flags items far from everything, and **RAG** retrieves the nearest documents to paste into a prompt.', duration: 12500 },
    { caption: 'Interview answer: embeddings place items so nearby means similar, so one set of vectors powers semantic search, clustering, recommendations, duplicate detection, classification and RAG. Each is a nearest-neighbour question, and everything must use the same model.', duration: 13000 },
  ],
  Scene,
});
