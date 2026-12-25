'use client';
import { Fragment } from 'react';
import { Arrow, Box, Cells, Counter, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stored records info · the query accent · a normal sorted index ink
 *   comparisons in a full scan warning · the vector index and the true nearest success · a wrong pick danger
 * The 2D points are illustrative (real embeddings have hundreds of dimensions); distances are computed from them.
 */

type P = readonly [number, number];
const Q: P = [5, 5];
const A: P = [5.1, 8.6]; // next to q by the first number only
const B: P = [6.0, 5.6]; // truly nearest
const OTHERS: readonly P[] = [
  [1.2, 2.0],
  [2.0, 1.4],
  [3.4, 2.6],
  [1.6, 7.8],
  [2.4, 8.6],
  [8.2, 2.0],
  [8.8, 3.0],
  [7.6, 8.4],
  [8.6, 7.4],
  [6.7, 4.1],
];
const ALL: readonly P[] = [A, B, ...OTHERS];
const dist = (u: P, v: P) => Math.hypot(u[0] - v[0], u[1] - v[1]);
const NEAR_R = 2.1; // the neighbourhood the index checks
const LOCAL = ALL.filter((p) => dist(p, Q) <= NEAR_R);
const NEAREST = [...ALL].sort((u, v) => dist(u, Q) - dist(v, Q))[0]!;
const BY_FIRST = [...ALL].sort((u, v) => Math.abs(u[0] - Q[0]) - Math.abs(v[0] - Q[0]))[0]!;

const sx = (x: number) => 540 + x * 42;
const sy = (y: number) => 640 - y * 46;
const at = (p: P): [number, number] => [sx(p[0]), sy(p[1])];

const RECORDS = [
  ['c1', '[0.31, 0.05, ...]', 'Welcome to ACME', 'handbook p.1'],
  ['c2', '[0.12, -0.40, ...]', 'New staff get 18 days', 'handbook p.3'],
  ['c3', '[0.09, -0.37, ...]', 'Unused days carry over', 'handbook p.3'],
  ['c4', '[-0.52, 0.66, ...]', 'Laptops on day one', 'it-guide p.2'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const plot = c.during(3, 5);

  return (
    <>
      <SceneTitle sub="store embeddings, find the nearest ones fast">Vector databases</SceneTitle>

      {/* records */}
      <Table
        columns={['id', 'vector', 'text', 'metadata']}
        rows={RECORDS}
        x={30}
        y={200}
        colW={[70, 290, 360, 220]}
        rowH={56}
        rowKeys={['c1', 'c2', 'c3', 'c4']}
        highlightCols={s === 0 ? { 1: 'info' } : {}}
        label="one record per chunk"
        show={c.during(0, 1)}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.6}>vector: for searching · text: for the prompt · metadata: for citing and filtering</Label>

      {/* operations */}
      {['add/update/delete', 'search(q, k=3)', 'filter by source'].map((op, i) => (
        <Box key={op} x={180 + i * 320} y={560} w={300} h={64} label={op} labelSize="sm" mono tone={i === 1 ? 'accent' : 'info'} fill="soft" show={s === 1} delay={i * 0.3} />
      ))}
      <Label x={500} y={660} size="sm" tone="muted" show={s === 1} delay={1}>search returns the top-k nearest records with their scores</Label>

      {/* a normal index sorts by one value */}
      <Cells values={[3, 5, 8, 12, 20, 31]} x={160} y={400} cell={96} keys={['a', 'b', 'c', 'd', 'e', 'f']} highlight={{ 0: 'success', 1: 'success', 2: 'success' }} indices={false} label="index on price, sorted" show={s === 2} />
      <Arrow from={[160 + 3 * 102 - 3, 350]} to={[160 + 3 * 102 - 3, 470]} head="none" dashed tone="ink" width="bold" show={s === 2} delay={0.5} />
      <Label x={160 + 3 * 102 - 3} y={500} size="sm" weight={650} show={s === 2} delay={0.7}>price &lt; 10: jump here, done</Label>
      <Label x={500} y={610} size="sm" tone="muted" wrap={820} show={s === 2} delay={1}>A normal database index keeps rows sorted by one value, so it can jump straight to the answer</Label>

      {/* the 2D picture of vectors */}
      <Box x={sx(5)} y={sy(5)} w={10 * 42 + 40} h={10 * 46 + 30} fill="none" tone="faint" strokeWidth="hair" show={plot} />
      <Label x={sx(10) + 10} y={sy(-0.6)} anchor="end" size="xs" tone="faint" show={plot}>2D sketch of embedding space</Label>
      {ALL.map((p, i) => {
        const isA = p === A;
        const isB = p === B;
        const local = LOCAL.includes(p);
        const tone = s === 3 && isA ? 'danger' : (s === 3 || s === 5) && isB ? 'success' : s === 5 && !local ? 'faint' : 'info';
        return <Box key={`pt-${i}`} x={sx(p[0])} y={sy(p[1])} w={20} h={20} radius={10} fill="solid" tone={tone} show={plot} />;
      })}
      <Box x={sx(Q[0])} y={sy(Q[1])} w={26} h={26} radius={13} fill="solid" tone="accent" glow show={plot} />
      <Label x={sx(Q[0]) - 18} y={sy(Q[1]) + 2} anchor="end" size="sm" weight={650} tone="accent" show={plot}>q</Label>

      {/* sorting by the first number picks the wrong one */}
      <Arrow from={[sx(Q[0]), sy(-0.2)]} to={[sx(Q[0]), sy(10.2)]} head="none" dashed tone="faint" width="hair" show={s === 3} />
      <Arrow from={at(Q)} to={at(BY_FIRST)} head="none" tone="danger" trim={[14, 12]} label={dist(Q, BY_FIRST).toFixed(1)} labelOffset={-22} show={s === 3} delay={0.4} />
      <Arrow from={at(Q)} to={at(NEAREST)} head="none" tone="success" width="bold" trim={[14, 12]} label={dist(Q, NEAREST).toFixed(1)} labelOffset={22} show={s === 3} delay={1} />
      <Label x={60} y={270} anchor="start" size="sm" tone="danger" wrap={400} show={s === 3} delay={0.4}>sorted by the first number: the closest is the red point</Label>
      <Label x={60} y={400} anchor="start" size="sm" weight={650} tone="success" wrap={400} show={s === 3} delay={1}>but the truly nearest is green: closeness needs all numbers at once</Label>

      {/* full scan */}
      {s === 4 &&
        ALL.map((p, i) => <Arrow key={`scan-${i}`} from={at(Q)} to={at(p)} head="none" tone="warning" width="hair" trim={[14, 12]} delay={0.2 + i * 0.12} />)}
      <Label x={60} y={260} anchor="start" size="sm" tone="warning" wrap={400} show={s === 4}>No sort order helps, so compare q with every record</Label>
      <Counter x={250} y={420} value={1000000} tone="warning" label="comparisons per question, at 1 million chunks" show={s === 4} delay={0.6} />
      <Label x={250} y={560} size="sm" tone="muted" wrap={400} show={s === 4} delay={1.2}>fine for thousands of rows, too slow for millions</Label>

      {/* vector index */}
      <Box x={sx(Q[0])} y={sy(Q[1])} w={NEAR_R * 2 * 42} h={NEAR_R * 2 * 46} radius={90} fill="none" dashed tone="success" show={s === 5} delay={0.3} />
      {s === 5 &&
        LOCAL.map((p, i) => (
          <Fragment key={`loc-${i}`}>
            <Arrow from={at(Q)} to={at(p)} head="none" tone="success" width="hair" trim={[14, 12]} delay={0.8 + i * 0.2} />
          </Fragment>
        ))}
      {s === 5 && <Travel key="ix" path={[[300, 300], [sx(Q[0]) - 60, sy(Q[1])]]} tone="accent" label="q" w={44} duration={0.8} absorb />}
      <Label x={60} y={260} anchor="start" size="sm" tone="success" wrap={400} show={s === 5}>A vector index groups records by neighbourhood</Label>
      <Label x={60} y={380} anchor="start" size="sm" weight={650} tone="success" wrap={400} show={s === 5} delay={0.8}>{`q checks only its neighbourhood: ${LOCAL.length} of ${ALL.length} here`}</Label>
      <Label x={60} y={500} anchor="start" size="sm" tone="muted" wrap={400} show={s === 5} delay={1.2}>fast, and almost always finds the true nearest</Label>

      {/* capability, not product */}
      <Box x={270} y={360} w={400} h={140} label="dedicated vector database" sub="built only for this" labelSize="sm" tone="success" fill="soft" show={s === 6} />
      <Box x={730} y={360} w={400} h={140} label="your usual database" sub="+ a vector index add-on" labelSize="sm" tone="success" fill="soft" show={s === 6} delay={0.3} />
      <Label x={500} y={520} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.7}>Same idea: records + a vector index + filters. Choose by scale and where the rest of your data lives.</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={340} size="md" weight={650} wrap={780} show={c.at(7)}>Records plus an index for nearness</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        A vector database stores id, vector, text and metadata, and a vector index returns the nearest records fast. A normal index sorts by one value, so without it every query scans every row.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A home for vectors',
  steps: [
    { caption: 'Indexing produced one vector per chunk. A **vector database** keeps one **record** for each: an id, the vector, the original text and **metadata** such as the source and page (vectors illustrative).', duration: 12000 },
    { caption: 'It supports a few operations: add, update and delete records as documents change, and **search**: given a query vector, return the top-k nearest records with their scores, optionally after a metadata filter.', duration: 12500 },
    { caption: 'Why not a normal database? A normal index keeps rows **sorted by one value**. To find prices under 10 it jumps to the right spot and stops. Fast, because there is one order.', duration: 11500 },
    {
      caption: 'Vectors have no single order. Sorted by the first number, the closest point to `q` is the red one, but it is far away in the second number. The truly nearest is green. Nearness needs all the numbers at once.',
      checkpoint: {
        prompt: 'Sort the vectors by their first number. Is the vector next to q in that order also the nearest to q?',
        options: ['Yes, sorting finds it', 'Not necessarily: it can be far in the other numbers', 'Only if k = 1'],
        answer: 1,
        explanation: 'Closeness depends on every dimension together. A vector can match q in one number and be far away in the others.',
      },
      duration: 14500,
    },
    { caption: 'With no useful sort order, a plain table must compare `q` with **every** record: a full scan. Fine for a few thousand rows; at a million chunks, that is a million comparisons for every question.', duration: 12500 },
    { caption: 'A **vector index** groups records by neighbourhood, so the query checks only the records near it, here 2 of 12. It is fast, and almost always returns the true nearest; the approximate nearest neighbour lesson shows how.', duration: 13500 },
    { caption: 'A vector database is a capability, not always a separate product. Many ordinary databases and search engines offer a vector index as an add-on. Choose by scale, filtering needs and where the rest of your data lives.', duration: 12500 },
    { caption: 'Interview answer: a vector database stores embeddings with ids, text and metadata, and builds a vector index that returns a query\u2019s nearest neighbours fast, with metadata filters. A normal index sorts by one value, so without a vector index every query scans every row.', duration: 14000 },
  ],
  Scene,
});
