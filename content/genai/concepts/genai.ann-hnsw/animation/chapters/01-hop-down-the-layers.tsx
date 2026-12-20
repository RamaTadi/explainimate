'use client';
import { Fragment } from 'react';
import { Arrow, Box, Counter, Label, Meter, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stored vectors info · the query accent · comparisons in exact search warning
 *   the greedy search path accent · the found neighbours success · IVF cluster centres muted
 * 15 illustrative 2D points; every greedy hop and cluster choice below is computed from them.
 */

type P = readonly [number, number];
const PTS: Record<number, P> = {
  0: [1.0, 2.0], 1: [2.0, 7.5], 2: [3.0, 4.0], 3: [4.2, 8.5], 4: [1.5, 9.0], 5: [5.0, 3.0], 6: [6.0, 6.5], 7: [7.0, 1.5],
  8: [8.0, 5.0], 9: [9.0, 8.5], 10: [7.2, 8.4], 11: [8.6, 3.0], 12: [7.6, 6.6], 13: [3.8, 1.0], 14: [5.5, 5.0],
};
const IDS = Object.keys(PTS).map(Number);
const Q: P = [8.4, 7.2];
type E = readonly [number, number];
const L0: readonly E[] = [[0, 2], [0, 13], [2, 13], [2, 5], [2, 14], [2, 1], [1, 4], [1, 3], [4, 3], [3, 6], [3, 10], [5, 13], [5, 14], [5, 7], [7, 11], [7, 13], [11, 8], [8, 14], [8, 12], [6, 14], [6, 12], [12, 10], [12, 9], [10, 9], [6, 10]];
const L1: readonly E[] = [[4, 1], [1, 5], [5, 8], [8, 10], [1, 10]];
const L2: readonly E[] = [[4, 8]];
const LAYERS = [L0, L1, L2];
const nodesOf = (es: readonly E[]) => [...new Set(es.flat())];
const L1N = nodesOf(L1);
const L2N = nodesOf(L2);

const dq = (n: number) => Math.hypot(PTS[n]![0] - Q[0], PTS[n]![1] - Q[1]);
const nb = (es: readonly E[], n: number) => es.filter((e) => e.includes(n)).map((e) => (e[0] === n ? e[1] : e[0]));
function greedy(es: readonly E[], start: number): number[] {
  const path = [start];
  for (;;) {
    const here = path[path.length - 1]!;
    const best = nb(es, here).sort((a, b) => dq(a) - dq(b))[0];
    if (best === undefined || dq(best) >= dq(here)) return path;
    path.push(best);
  }
}
const FLAT_WALK = greedy(L0, 0); // 0 → 2 → 14 → 8 → 12
const WALK2 = greedy(L2, 4); // 4 → 8
const WALK1 = greedy(L1, WALK2[WALK2.length - 1]!); // 8 → 10
const WALK0 = greedy(L0, WALK1[WALK1.length - 1]!); // 10 → 12
const FOUND = WALK0[WALK0.length - 1]!;
const TOP3 = [...IDS].sort((a, b) => dq(a) - dq(b)).slice(0, 3); // true top-3, also the candidates explored

// IVF clusters
const CLUSTERS = [[0, 2, 13, 5, 14], [1, 3, 4], [7, 11, 8], [6, 9, 10, 12]];
const centre = (m: number[]): P => [m.reduce((a, n) => a + PTS[n]![0], 0) / m.length, m.reduce((a, n) => a + PTS[n]![1], 0) / m.length];
const CENTRES = CLUSTERS.map(centre);
const NEAR_C = CENTRES.map((c, i) => ({ i, d: Math.hypot(c[0] - Q[0], c[1] - Q[1]) })).sort((a, b) => a.d - b.d)[0]!.i;

// layout: one big flat panel, or three stacked layer panels
const LT = [500, 330, 160]; // top of panel for layer 0, 1, 2
const flatXY = (p: P): [number, number] => [90 + p[0] * 62, 620 - p[1] * 45];
const layerXY = (p: P, l: number): [number, number] => [90 + p[0] * 62, LT[l]! + 135 - p[1] * 12];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flat = s <= 2 || s === 8;
  const layered = c.during(3, 7);
  const xy = (n: number, l: number) => (flat ? flatXY(PTS[n]!) : layerXY(PTS[n]!, l));
  const qxy = (l: number) => (flat ? flatXY(Q) : layerXY(Q, l));
  const graph = (s >= 2 && s <= 7);
  const walk = s === 2 ? FLAT_WALK : [];
  const onPath = (l: number, a: number, b: number) => {
    const w = l === 2 && s >= 4 ? WALK2 : l === 1 && s >= 5 ? WALK1 : l === 0 && s >= 6 && layered ? WALK0 : l === 0 && s === 2 ? walk : [];
    for (let i = 0; i + 1 < w.length; i++) if ((w[i] === a && w[i + 1] === b) || (w[i] === b && w[i + 1] === a)) return true;
    return false;
  };
  const visible = s <= 8;
  const ptTone = (n: number, l: number): Tone => {
    if (s === 6 && l === 0 && TOP3.includes(n)) return 'success';
    if (s === 8) return CLUSTERS[NEAR_C]!.includes(n) ? 'info' : 'faint';
    if (l === 2 && s >= 4 && WALK2.includes(n)) return 'accent';
    if (l === 1 && s >= 5 && WALK1.includes(n)) return 'accent';
    if (l === 0 && s === 2 && FLAT_WALK.includes(n)) return 'accent';
    return 'info';
  };

  return (
    <>
      <SceneTitle sub="check a few vectors, almost always find the nearest">Approximate nearest neighbour</SceneTitle>

      {/* layer panels */}
      {[2, 1, 0].map((l) => (
        <Swimlane key={`lane-${l}`} x={40} y={LT[l]! - 6} w={660} h={156} title={`layer ${l}`} sub={l === 0 ? 'every vector' : undefined} tone={l === 0 ? 'info' : 'muted'} active={(l === 2 && s === 4) || (l === 1 && s === 5) || (l === 0 && s === 6)} show={layered} />
      ))}
      {layered &&
        L1N.map((n) => <Arrow key={`v-${n}`} from={layerXY(PTS[n]!, L2N.includes(n) ? 2 : 1)} to={layerXY(PTS[n]!, 0)} head="none" dashed tone="faint" width="hair" trim={10} draw={false} />)}

      {/* edges */}
      {LAYERS.map((es, l) =>
        es.map(([a, b]) => {
          const show = graph && (l === 0 || layered) && (s >= 3 || l === 0);
          const hot = onPath(l, a, b);
          return <Arrow key={`e${l}-${a}-${b}`} from={xy(a, l)} to={xy(b, l)} head="none" draw={false} tone={hot ? 'accent' : 'faint'} width={hot ? 'bold' : 'hair'} trim={10} show={show} />;
        }),
      )}

      {/* points: layer 0 copies keep their key so they glide from flat to layered */}
      {visible &&
        IDS.map((n) => <Box key={`p0-${n}`} x={xy(n, 0)[0]} y={xy(n, 0)[1]} w={18} h={18} radius={9} fill="solid" tone={ptTone(n, 0)} glow={s === 6 && n === FOUND} glowTone="success" />)}
      {layered && L1N.map((n) => <Box key={`p1-${n}`} x={layerXY(PTS[n]!, 1)[0]} y={layerXY(PTS[n]!, 1)[1]} w={18} h={18} radius={9} fill="solid" tone={ptTone(n, 1)} delay={0.3} />)}
      {layered && L2N.map((n) => <Box key={`p2-${n}`} x={layerXY(PTS[n]!, 2)[0]} y={layerXY(PTS[n]!, 2)[1]} w={18} h={18} radius={9} fill="solid" tone={ptTone(n, 2)} delay={0.6} />)}

      {/* the query, in each layer it is searched */}
      {(flat ? [0] : [0, 1, 2]).map((l) => (
        <Fragment key={`q-${l}`}>
          <Box x={qxy(l)[0]} y={qxy(l)[1]} w={14} h={14} radius={7} fill="none" tone="accent" strokeWidth="bold" show={visible && s !== 9} />
          <Label x={qxy(l)[0] + 14} y={qxy(l)[1] - 12} anchor="start" size="xs" weight={650} tone="accent" show={visible && s !== 9}>q</Label>
        </Fragment>
      ))}

      {/* 0: exact search */}
      {s === 0 && IDS.map((n, i) => <Arrow key={`x-${n}`} from={flatXY(Q)} to={flatXY(PTS[n]!)} head="none" tone="warning" width="hair" trim={[10, 10]} delay={0.2 + i * 0.08} />)}
      <Label x={730} y={240} anchor="start" size="sm" tone="warning" wrap={250} show={s === 0}>exact: compare q with every vector</Label>
      <Counter x={850} y={390} value={1000000} size="lg" tone="warning" show={s === 0} delay={0.8} />
      <Label x={850} y={450} size="xs" tone="muted" wrap={250} show={s === 0} delay={0.8}>comparisons per question at a million vectors</Label>

      {/* 1: the ANN bargain */}
      <Label x={730} y={240} anchor="start" size="sm" weight={650} wrap={250} show={s === 1}>ANN: check a small fraction, accept a rare miss</Label>
      <Meter x={730} y={420} w={240} h={18} value={0.9} tone="success" label="recall" valueLabel="90%" show={s === 1} delay={0.6} />
      <Label x={730} y={490} anchor="start" size="xs" tone="muted" wrap={250} show={s === 1} delay={0.9}>found 9 of the true top-10 (example)</Label>

      {/* 2: a neighbour graph, greedy walk */}
      {s === 2 && <Travel key="fw" path={FLAT_WALK.map((n) => flatXY(PTS[n]!))} tone="accent" w={22} h={22} duration={2.4} delay={0.8} />}
      <Label x={730} y={240} anchor="start" size="sm" wrap={250} show={s === 2}>each vector linked to its near neighbours</Label>
      <Label x={730} y={360} anchor="start" size="sm" tone="accent" wrap={250} show={s === 2} delay={0.8}>greedy: hop to whichever neighbour is closer to q</Label>
      <Label x={730} y={500} anchor="start" size="sm" tone="muted" wrap={250} show={s === 2} delay={2}>from a far start, a long walk at scale</Label>

      {/* 3–7: HNSW */}
      <Label x={730} y={240} anchor="start" size="sm" wrap={250} show={s === 3}>higher layers: fewer vectors, longer links</Label>
      <Label x={730} y={360} anchor="start" size="sm" tone="muted" wrap={250} show={s === 3} delay={0.6}>like express roads above local streets</Label>
      {s === 4 && <Travel key="w2" path={WALK2.map((n) => layerXY(PTS[n]!, 2))} tone="accent" w={22} h={22} duration={1.2} delay={0.4} />}
      <Label x={730} y={240} anchor="start" size="sm" tone="accent" wrap={250} show={s === 4}>start at the top entry point, one big jump</Label>
      <Label x={730} y={360} anchor="start" size="sm" tone="muted" wrap={250} show={s === 4} delay={1.4}>no closer neighbour: drop a layer</Label>
      {s === 5 && <Travel key="w1" path={[layerXY(PTS[WALK1[0]!]!, 2), ...WALK1.map((n) => layerXY(PTS[n]!, 1))]} tone="accent" w={22} h={22} duration={1.4} delay={0.3} />}
      <Label x={730} y={400} anchor="start" size="sm" tone="accent" wrap={250} show={s === 5}>closer and closer, still big steps</Label>
      {s === 6 && <Travel key="w0" path={[layerXY(PTS[WALK0[0]!]!, 1), ...WALK0.map((n) => layerXY(PTS[n]!, 0))]} tone="accent" w={22} h={22} duration={1.4} delay={0.3} />}
      <Label x={730} y={520} anchor="start" size="sm" tone="success" wrap={250} show={s === 6} delay={1.6}>bottom layer: a candidate list explores nearby, returns the top-k</Label>
      <Label x={730} y={240} anchor="start" size="sm" weight={650} wrap={250} show={s === 7}>the main knob: candidate list size</Label>
      <Meter x={730} y={360} w={240} h={18} value={0.85} tone="warning" label="short list" valueLabel="fast" show={s === 7} delay={0.4} />
      <Meter x={730} y={460} w={240} h={18} value={0.98} tone="success" label="long list" valueLabel="recall" show={s === 7} delay={0.7} />
      <Label x={730} y={560} anchor="start" size="xs" tone="muted" wrap={250} show={s === 7} delay={1}>longer list: higher recall, slower; links cost memory</Label>

      {/* 8: IVF */}
      {s === 8 &&
        CLUSTERS.map((m, i) => {
          const xs = m.map((n) => flatXY(PTS[n]!)[0]);
          const ys = m.map((n) => flatXY(PTS[n]!)[1]);
          const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
          const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
          const near = i === NEAR_C;
          return (
            <Fragment key={`cl-${i}`}>
              <Box x={cx} y={cy} w={Math.max(...xs) - Math.min(...xs) + 56} h={Math.max(...ys) - Math.min(...ys) + 56} radius={40} fill={near ? 'soft' : 'none'} dashed tone={near ? 'success' : 'muted'} delay={0.2 + i * 0.15} />
              <Box x={flatXY(CENTRES[i]!)[0]} y={flatXY(CENTRES[i]!)[1]} w={22} h={22} radius={3} fill="solid" tone={near ? 'success' : 'muted'} delay={0.6 + i * 0.15} />
              <Arrow from={flatXY(Q)} to={flatXY(CENTRES[i]!)} head="none" dashed={!near} tone={near ? 'success' : 'muted'} width="hair" trim={[10, 14]} delay={1.4 + i * 0.15} />
            </Fragment>
          );
        })}
      <Label x={730} y={240} anchor="start" size="sm" wrap={250} show={s === 8}>IVF: cluster the vectors ahead of time; squares are centres</Label>
      <Label x={730} y={390} anchor="start" size="sm" tone="success" wrap={250} show={s === 8} delay={1.8}>{`compare q with ${CENTRES.length} centres, search only the nearest cluster`}</Label>
      <Label x={730} y={530} anchor="start" size="xs" tone="muted" wrap={250} show={s === 8} delay={2.2}>probe more clusters: higher recall, more work</Label>

      {/* 9: trade-offs */}
      <Table
        columns={['method', 'speed', 'recall', 'memory']}
        rows={[
          ['exact', 'slow at scale', '100%', 'vectors only'],
          ['HNSW', 'very fast', 'high, tunable', '+ graph links'],
          ['IVF', 'fast', 'clusters probed', 'low'],
        ]}
        x={60}
        y={230}
        colW={[150, 230, 260, 220]}
        rowH={64}
        highlightRows={{ 1: 'success' }}
        show={s === 9}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 9} delay={0.6}>Use exact search for small collections and to measure an index&apos;s recall</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(10)} />
      <Label x={500} y={340} size="md" weight={650} wrap={780} show={c.at(10)}>Trade a rare miss for a huge speed-up</Label>
      <Label x={500} y={445} size="sm" tone="muted" wrap={780} show={c.at(10)} delay={0.2}>
        HNSW hops greedily from sparse top layers down to the full bottom layer; IVF searches only the nearest clusters. More search effort buys recall.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Hop down the layers',
  steps: [
    { caption: '**Exact search** compares the query `q` with every stored vector. It always finds the true nearest ones, and for a few thousand vectors it is fine. At a million vectors, every question costs a million comparisons.', duration: 13000 },
    { caption: '**Approximate nearest neighbour (ANN)** search checks only a small fraction of the vectors and *almost always* finds the right ones. Its quality is **recall**: the share of the true top-k it returned, for example 9 of 10.', duration: 13000 },
    { caption: 'Idea one: link each vector to its near neighbours, forming a graph. Search **greedily**: from a start point, hop to whichever neighbour is closer to `q`, until none is. From a far start, that walk gets long at scale.', duration: 14000 },
    { caption: 'Idea two, the H in **HNSW** (hierarchical navigable small world): stack layers. Layer 0 holds every vector. Each higher layer holds fewer, with longer links, like express roads above local streets.', duration: 13500 },
    { caption: 'Search starts at the entry point on the top layer and hops greedily. One long link crosses most of the space. No neighbour there is closer, so it drops to the layer below, at the same point.', duration: 12500 },
    { caption: 'On layer 1 it hops again toward `q`, then drops again when no neighbour is closer. Each layer narrows the neighbourhood.', duration: 10000 },
    {
      caption: 'On layer 0 the last hop lands on the true nearest neighbour. A greedy walk could stop at a point that is only *locally* nearest, so the bottom layer keeps a **list of the best candidates**, explores their neighbours too, and returns the top-k (green).',
      checkpoint: {
        prompt: 'A greedy walk stops at a point when none of its neighbours is closer to q. Is that point guaranteed to be the true nearest?',
        options: ['Yes, always', 'No: it may only be locally nearest, so the search keeps extra candidates', 'Only on the top layer'],
        answer: 1,
        explanation: 'Greedy search can get stuck in a local best. Keeping and exploring a list of candidates makes misses rare, but not impossible: that is why it is approximate.',
      },
      duration: 16000,
    },
    { caption: 'The main tuning knob is the size of that candidate list. A longer list explores more: higher recall, slower search. HNSW is fast with high recall, but storing the links costs extra memory.', duration: 12500 },
    { caption: 'A different ANN index, **IVF** (inverted file index): group the vectors into clusters ahead of time, each with a centre. Compare `q` with the centres, then search only inside the nearest cluster. Probing more clusters raises recall and cost.', duration: 14500 },
    { caption: 'Trade-offs: exact search is perfect but slow at scale; HNSW is very fast with tunable recall but uses more memory; IVF is lighter but can miss a neighbour just across a cluster border. Exact search is still how you measure an index\u2019s recall.', duration: 15000 },
    { caption: 'Interview answer: exact search compares the query with every vector, too slow at scale. ANN checks a fraction and almost always finds the true neighbours. HNSW hops greedily from sparse top layers down to the full bottom layer; IVF searches only the nearest clusters. More effort buys recall.', duration: 15500 },
  ],
  Scene,
});
