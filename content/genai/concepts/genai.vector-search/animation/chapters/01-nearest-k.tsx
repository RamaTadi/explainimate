'use client';
import { Fragment } from 'react';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stored chunk vectors info · the query accent · the top-k hits success
 *   low-score hits returned anyway danger · the score threshold warning
 * Vectors are illustrative 2-number embeddings (real ones have hundreds); every score is computed from them
 * and matches the Python in the explanation.
 */

type V = readonly [number, number];
const DOCS: readonly { id: string; short: string; v: V }[] = [
  { id: 'd1', short: '18 vacation days', v: [0.97, 0.26] },
  { id: 'd2', short: 'days carry over', v: [0.77, 0.64] },
  { id: 'd3', short: 'laptops day one', v: [-0.57, 0.82] },
  { id: 'd4', short: 'expenses monthly', v: [0.34, -0.94] },
  { id: 'd5', short: 'welcome to ACME', v: [0.0, 1.0] },
];
const QUERY: V = [0.91, 0.42]; // "vacation days for new staff?"
const PIZZA: V = [-0.94, -0.34]; // "best pizza in town?"
const unit = (v: V): V => {
  const n = Math.hypot(v[0], v[1]);
  return [v[0] / n, v[1] / n];
};
const cos = (a: V, b: V) => {
  const u = unit(a);
  const w = unit(b);
  return u[0] * w[0] + u[1] * w[1];
};
const fmt = (x: number) => (Math.abs(x) < 0.005 ? '0.00' : x.toFixed(2));
const ranked = (q: V) => DOCS.map((d) => ({ ...d, score: cos(d.v, q) })).sort((a, b) => b.score - a.score);
const R_Q = ranked(QUERY);
const R_P = ranked(PIZZA);
const THRESH = 0.5;

const C: [number, number] = [250, 450];
const R = 190;
const tip = (v: V, r = R): [number, number] => {
  const u = unit(v);
  return [C[0] + u[0] * r, C[1] - u[1] * r];
};
const CIRCLE = Array.from({ length: 37 }, (_, i) => {
  const t = (2 * Math.PI * i) / 36;
  return [C[0] + Math.cos(t) * R, C[1] - Math.sin(t) * R] as [number, number];
});

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const space = s <= 3 || (s >= 5 && s <= 6);
  const pizza = c.during(5, 6);
  const q = pizza ? PIZZA : QUERY;
  const rows = pizza ? R_P : R_Q;
  const topIds = new Set(rows.slice(0, 3).map((r) => r.id));
  const sorted = s >= 3;
  const tableRows = sorted ? rows : DOCS.map((d) => ({ ...d, score: cos(d.v, q) }));
  const hitTone: Tone = pizza ? 'danger' : 'success';
  const highlight: Record<number, Tone> = {};
  if (sorted) [0, 1, 2].forEach((i) => (highlight[i] = s === 6 ? 'faint' : hitTone));

  return (
    <>
      <SceneTitle sub="score every stored vector, keep the k highest">Vector search and top-k</SceneTitle>

      {/* the space: every stored vector has length 1, so all sit on a circle */}
      {space && CIRCLE.slice(1).map((p, i) => <Arrow key={`c-${i}`} from={CIRCLE[i]!} to={p} head="none" draw={false} tone="faint" width="hair" />)}
      <Label x={C[0]} y={C[1] + R + 40} size="xs" tone="faint" show={space}>length-1 vectors on a circle (illustrative 2D)</Label>
      {DOCS.map((d) => {
        const lit = sorted && topIds.has(d.id) && s !== 6;
        const tone: Tone = lit ? hitTone : 'info';
        const [lx, ly] = tip(d.v, R + 34);
        return (
          <Fragment key={d.id}>
            <Arrow from={C} to={tip(d.v)} tone={tone} width={lit ? 'bold' : 'base'} show={space} />
            <Label x={lx} y={ly} size="sm" mono weight={650} tone={tone} show={space}>{d.id}</Label>
          </Fragment>
        );
      })}
      <Arrow from={C} to={tip(q, R + 4)} tone="accent" width="bold" show={space && s >= 1} delay={s === 1 || s === 5 ? 0.5 : 0} />
      <Label x={tip(q, R * 0.55)[0]} y={tip(q, R * 0.55)[1] + (pizza ? 30 : -26)} size="sm" weight={650} tone="accent" show={space && s >= 1} delay={s === 1 || s === 5 ? 0.9 : 0}>q</Label>

      {/* the query */}
      <Box x={740} y={200} w={420} h={60} label={pizza ? 'best pizza in town?' : 'vacation days for new staff?'} labelSize="sm" tone="accent" fill="soft" show={space && s >= 1} />
      {s === 1 && <Travel key="emb" path={[[530, 200], [tip(QUERY, R + 4)[0] + 10, tip(QUERY, R + 4)[1] - 10]]} tone="accent" label="embed" w={90} duration={1} absorb />}
      <Label x={740} y={300} size="sm" tone="muted" wrap={400} show={s === 1} delay={1.2}>embedded with the same model, normalized to length 1</Label>

      {/* the score table */}
      <Table
        columns={['id', 'text', 'cosine']}
        rows={tableRows.map((r) => [r.id, r.short, fmt(r.score)])}
        rowKeys={tableRows.map((r) => r.id)}
        x={540}
        y={270}
        colW={[70, 270, 110]}
        rowH={54}
        highlightRows={highlight}
        label={s === 6 ? `minimum score ${THRESH}: nothing passes` : sorted ? 'sorted, top-3 highlighted' : 'score every stored vector'}
        show={c.during(2, 3) || pizza}
      />
      {s === 2 && <Label x={765} y={630} size="sm" tone="muted" wrap={440} show delay={0.8}>lengths are 1, so cosine is just the dot product</Label>}
      <Label x={765} y={640} size="sm" weight={650} tone="success" wrap={440} show={s === 3} delay={0.6}>return these 3 texts to build the prompt</Label>
      <Label x={765} y={640} size="sm" weight={650} tone="danger" wrap={440} show={s === 5} delay={0.8}>still 3 results, none relevant</Label>

      {/* threshold */}
      <Arrow from={[530, 324]} to={[1000, 324]} head="none" dashed tone="warning" width="bold" show={s === 6} delay={0.3} />
      <Box x={765} y={655} w={450} h={60} label={'"Not in the documents."'} labelSize="sm" tone="warning" fill="soft" show={s === 6} delay={0.9} />

      {/* code */}
      <CodeBlock
        x={40}
        y={160}
        w={920}
        size="xs"
        lineH={30}
        code={'import numpy as np\n\ndocs = ["New staff get 18 vacation days.", "Unused days carry over.",\n        "Laptops are issued on day one.", "Expenses are paid monthly.",\n        "Welcome to ACME."]\nvectors = np.array([[0.97, 0.26], [0.77, 0.64], [-0.57, 0.82],\n                    [0.34, -0.94], [0.0, 1.0]])  # illustrative\nvectors = vectors / np.linalg.norm(vectors, axis=1, keepdims=True)\nquery = np.array([0.91, 0.42])  # "vacation days for new staff?"\nquery = query / np.linalg.norm(query)\n\nscores = vectors @ query            # cosine: all lengths are 1\ntop = np.argsort(-scores)[:3]       # the 3 highest scores\nfor i in top:\n    print(round(scores[i], 2), docs[i])\n# 0.99 New staff get 18 vacation days.\n# 0.97 Unused days carry over.\n# 0.42 Welcome to ACME.'}
        highlight={[12, 13]}
        show={s === 4}
      />

      {/* choosing k */}
      {[
        { k: 'k = 1', t: 'misses the carry-over fact', tone: 'warning' as Tone },
        { k: 'k = 3', t: 'both facts, little noise', tone: 'success' as Tone },
        { k: 'k = 20', t: 'noise, more tokens, distraction', tone: 'danger' as Tone },
      ].map((r, i) => (
        <Fragment key={r.k}>
          <Box x={200} y={290 + i * 120} w={180} h={80} label={r.k} labelSize="md" mono tone={r.tone} fill="soft" show={s === 7} delay={i * 0.3} />
          <Label x={330} y={290 + i * 120} anchor="start" size="sm" tone={r.tone} show={s === 7} delay={0.2 + i * 0.3}>{r.t}</Label>
        </Fragment>
      ))}
      <Label x={500} y={660} size="sm" weight={650} wrap={820} show={s === 7} delay={1.2}>Pick k by measuring on real questions</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={340} size="md" weight={650} wrap={780} show={c.at(8)}>Score everything, keep the top-k, check the scores</Label>
      <Label x={500} y={445} size="sm" tone="muted" wrap={780} show={c.at(8)} delay={0.2}>
        Embed the query with the same model, rank stored vectors by cosine similarity, return the k best. Top-k always returns k, so add a score threshold and tune k.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The nearest k',
  steps: [
    { caption: 'Five chunk embeddings, drawn as arrows (illustrative 2D). Each was **normalized** to length 1, so they all end on a circle and only their direction differs.', duration: 10000 },
    { caption: 'A question arrives: "vacation days for new staff?" It is embedded with the **same** model and normalized too. Its arrow points close to d1 and d2.', duration: 10500 },
    { caption: 'Score every stored vector against the query with **cosine similarity**. Because all lengths are 1, that is just the dot product. Higher means a smaller angle, closer meaning.', duration: 11500 },
    { caption: 'Sort by score and keep the **top-k**, here k = 3. The two leave-policy chunks score 0.99 and 0.97; their texts go into the prompt. Note the third hit: "welcome to ACME" at only 0.42.', duration: 13000 },
    { caption: 'The same search in NumPy: normalize, one matrix product gives every score, `argsort` ranks them. This brute-force version is exact; at millions of vectors, indexes find the top-k approximately and faster.', duration: 13500 },
    {
      caption: 'Now ask the HR bot "best pizza in town?" Nothing in the handbook is about pizza, yet top-3 still returns three chunks, with scores of 0.26 and below. **Top-k always returns k results.**',
      checkpoint: {
        prompt: 'Nothing in the handbook is about pizza. What does a top-3 search for "best pizza in town?" return?',
        options: ['Nothing, because no chunk is relevant', 'Still 3 chunks: the least far ones, with low scores', 'An error'],
        answer: 1,
        explanation: 'Top-k ranks and cuts; it never judges relevance. The three least-distant chunks come back, and the model may try to answer from them.',
      },
      duration: 14000,
    },
    { caption: 'Guard against it with a **minimum score**, tuned on your own data because score scales differ between models. Here nothing passes 0.5, so the app answers "not in the documents" instead of inventing one.', duration: 13000 },
    { caption: 'Choosing k: too small misses a second fact the answer needs; too large fills the prompt with noise, costs tokens and can distract the model. Measure on real questions.', duration: 11000 },
    { caption: 'Interview answer: vector search embeds the query with the same model, scores stored vectors by cosine similarity and returns the top-k. It matches meaning, not words. Top-k always returns k results, so I add a score threshold and tune k on real questions.', duration: 14000 },
  ],
  Scene,
});
