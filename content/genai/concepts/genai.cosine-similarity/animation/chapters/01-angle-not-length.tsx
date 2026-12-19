'use client';
import { Arrow, Box, CodeBlock, Label, Meter, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the query q accent · stored vector a info · stored vector b warning
 *   cosine score success · Euclidean distance danger
 * The vectors are illustrative; every score below is computed from them.
 */

type V = readonly [number, number];
const Q: V = [2, 1.5];
const A: V = [8, 6];
const B: V = [1, 3];
const dot = (u: V, v: V) => u[0] * v[0] + u[1] * v[1];
const len = (u: V) => Math.hypot(u[0], u[1]);
const cos = (u: V, v: V) => dot(u, v) / (len(u) * len(v));
const dist = (u: V, v: V) => Math.hypot(u[0] - v[0], u[1] - v[1]);
const unit = (u: V): V => [u[0] / len(u), u[1] / len(u)];
const COS_QA = cos(Q, A); // 1.00
const COS_QB = cos(Q, B); // 0.82
const D_QA = dist(Q, A); // 7.50
const D_QB = dist(Q, B); // 1.80
const D_UNIT_QB = dist(unit(Q), unit(B)); // 0.60
const ANGLE = (Math.acos(COS_QB) * 180) / Math.PI; // ≈ 35°

const O: [number, number] = [150, 650];
// quarter circle of radius 1 (300 px once normalized), drawn as short segments
const UNIT_ARC = Array.from({ length: 19 }, (_, i) => {
  const t = (Math.PI / 2) * (i / 18);
  return [O[0] + Math.cos(t) * 300, O[1] - Math.sin(t) * 300] as [number, number];
});

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const norm = s >= 6;
  const scale = c.pick({ 0: 62, 6: 300 });
  const tip = (v: V): [number, number] => {
    const u = norm ? unit(v) : v;
    return [O[0] + u[0] * scale, O[1] - u[1] * scale];
  };
  const plot = c.during(0, 6);
  const showA = c.during(3, 6);
  const arcR = norm ? 120 : 90;
  const angQ = Math.atan2(Q[1], Q[0]);
  const angB = Math.atan2(B[1], B[0]);
  const ARC = Array.from({ length: 9 }, (_, i) => {
    const t = angQ + ((angB - angQ) * i) / 8;
    return [O[0] + Math.cos(t) * arcR, O[1] - Math.sin(t) * arcR] as [number, number];
  });
  const mid = (angQ + angB) / 2;
  const arcLabel: [number, number] = [O[0] + Math.cos(mid) * (arcR + 34), O[1] - Math.sin(mid) * (arcR + 34)];

  return (
    <>
      <SceneTitle sub="compare the direction of two arrows, ignore their length">Cosine similarity</SceneTitle>

      {/* axes */}
      <Arrow from={O} to={[660, O[1]]} tone="faint" width="hair" show={plot} />
      <Arrow from={O} to={[O[0], 180]} tone="faint" width="hair" show={plot} />

      {/* unit circle (quarter) */}
      {s === 6 &&
        UNIT_ARC.slice(1).map((p, i) => <Arrow key={`u-${i}`} from={UNIT_ARC[i]!} to={p} head="none" draw={false} dashed tone="faint" width="hair" />)}
      <Label x={O[0] + 300} y={O[1] + 30} size="xs" tone="faint" show={s === 6}>length 1</Label>

      {/* vectors */}
      <Arrow from={O} to={tip(A)} tone="info" width="bold" show={showA} />
      <Label x={tip(A)[0] - 10} y={tip(A)[1] - 34} anchor="end" size="sm" mono weight={650} tone="info" show={showA && !norm}>a (8, 6)</Label>
      <Arrow from={O} to={tip(Q)} tone="accent" width="bold" show={plot} />
      <Label x={tip(Q)[0] + 16} y={tip(Q)[1] + 18} anchor="start" size="sm" mono weight={650} tone="accent" show={plot}>{norm ? 'q and a' : 'q (2, 1.5)'}</Label>
      <Arrow from={O} to={tip(B)} tone="warning" width="bold" show={plot} />
      <Label x={tip(B)[0] + 14} y={tip(B)[1] - 14} anchor="start" size="sm" mono weight={650} tone="warning" show={plot}>{norm ? 'b' : 'b (1, 3)'}</Label>

      {/* the angle */}
      {(c.during(0, 2) || s === 6) &&
        ARC.slice(1).map((p, i) => <Arrow key={i} from={ARC[i]!} to={p} head="none" draw={false} tone="success" width="bold" />)}
      <Label x={arcLabel[0]} y={arcLabel[1]} size="sm" weight={650} tone="success" show={c.during(0, 2)}>{`${Math.round(ANGLE)}°`}</Label>

      {/* formula panel */}
      <Label x={560} y={200} anchor="start" size="sm" weight={650} show={c.during(1, 2)}>cosine(q, b) =</Label>
      <Label x={560} y={250} anchor="start" size="sm" mono show={c.during(1, 2)}>(q · b) / (|q| × |b|)</Label>
      <Label x={560} y={310} anchor="start" size="sm" mono tone="muted" show={s === 1} delay={0.5}>{`q·b = 2×1 + 1.5×3 = ${dot(Q, B)}`}</Label>
      <Label x={560} y={355} anchor="start" size="sm" mono tone="muted" show={s === 1} delay={0.9}>{`|q| = ${len(Q).toFixed(2)}, |b| = ${len(B).toFixed(2)}`}</Label>
      <Label x={560} y={420} anchor="start" size="md" mono weight={650} tone="success" show={c.during(1, 2)} delay={s === 1 ? 1.4 : 0}>{`= ${COS_QB.toFixed(2)}`}</Label>

      {/* the scale */}
      {s === 2 &&
        [
          { v: '1', t: 'same direction' },
          { v: '0', t: 'right angle: unrelated' },
          { v: '-1', t: 'opposite' },
        ].map((r, i) => (
          <Box key={r.v} x={830} y={500 + i * 66} w={300} h={54} label={`${r.v}  ${r.t}`} labelSize="sm" tone="success" fill="soft" delay={i * 0.3} />
        ))}

      {/* cosine scores */}
      <Meter x={690} y={400} w={270} h={20} value={COS_QA} tone="info" label="cosine(q, a)" valueLabel={COS_QA.toFixed(2)} show={c.during(4, 5)} />
      <Meter x={690} y={480} w={270} h={20} value={COS_QB} tone="warning" label="cosine(q, b)" valueLabel={COS_QB.toFixed(2)} show={c.during(4, 5)} delay={0.3} />
      <Label x={690} y={340} anchor="start" size="sm" weight={650} tone="success" show={c.during(4, 5)}>cosine: a wins</Label>

      {/* euclidean */}
      <Arrow from={tip(Q)} to={tip(A)} head="none" dashed tone="danger" trim={6} label={D_QA.toFixed(2)} labelOffset={-24} show={s === 5} delay={0.3} />
      <Arrow from={tip(Q)} to={tip(B)} head="none" dashed tone="danger" trim={6} label={D_QB.toFixed(2)} labelOffset={24} show={s === 5} delay={0.6} />
      <Label x={690} y={570} anchor="start" size="sm" weight={650} tone="danger" show={s === 5} delay={0.8}>distance: b wins</Label>
      <Label x={690} y={630} anchor="start" size="sm" tone="muted" wrap={290} show={s === 5} delay={1.1}>a is just longer, and distance counts length</Label>

      {/* normalized */}
      <Label x={600} y={200} anchor="start" size="sm" weight={650} show={s === 6}>normalized: every length is 1</Label>
      <Label x={600} y={260} anchor="start" size="sm" mono tone="muted" show={s === 6} delay={0.8}>{`dist(q, a) = ${dist(unit(Q), unit(A)).toFixed(2)}`}</Label>
      <Label x={600} y={305} anchor="start" size="sm" mono tone="muted" show={s === 6} delay={1}>{`dist(q, b) = ${D_UNIT_QB.toFixed(2)}`}</Label>
      <Label x={600} y={370} anchor="start" size="sm" tone="success" wrap={360} show={s === 6} delay={1.3}>same ranking as cosine, and dot product = cosine</Label>

      {/* code */}
      <CodeBlock
        x={40}
        y={170}
        w={920}
        code={'import numpy as np\n\ndef cosine(u, v):\n    return u @ v / (np.linalg.norm(u) * np.linalg.norm(v))\n\nq = np.array([2, 1.5])\na = np.array([8, 6])\nb = np.array([1, 3])\nprint(round(cosine(q, a), 2), round(cosine(q, b), 2))\n# 1.0 0.82'}
        highlight={[4, 10]}
        highlightTone="success"
        show={s === 7}
      />
      <Label x={500} y={690} size="sm" tone="muted" wrap={820} show={s === 7} delay={0.5}>
        u @ v is the dot product; np.linalg.norm gives the length
      </Label>

      <Box x={500} y={400} w={860} h={240} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={345} size="md" weight={650} wrap={780} show={c.at(8)}>
        Cosine compares direction and ignores length
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(8)} delay={0.2}>
        Dot product over both lengths, from -1 to 1. Normalize to length 1 and dot product, cosine and distance all agree.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Angle, not length',
  steps: [
    { caption: 'Two embeddings, drawn as arrows from the origin: a query `q` and a stored vector `b`. How similar are they? **Cosine similarity** looks only at the angle between them, here about 35°.', duration: 11000 },
    { caption: 'The formula: the dot product divided by both lengths. For `q` and `b` that is 6.5 divided by 2.5 times 3.16, which gives 0.82. That number is the cosine of the angle.', duration: 12500 },
    { caption: 'The score runs from 1 to -1. Same direction gives **1**, a right angle gives **0** (unrelated), and opposite directions give **-1**. A smaller angle means a higher score.', duration: 11000 },
    { caption: 'Now a second stored vector, `a = (8, 6)`. It points exactly the same way as `q`, just four times longer. Which one is more similar to `q`?', duration: 9500 },
    {
      caption: 'By cosine, `a` scores a perfect **1.00** and `b` only 0.82. Length does not count; only direction does, and direction is where an embedding keeps its meaning.',
      checkpoint: {
        prompt: 'By cosine similarity, which vector is more similar to q: the long a = (8, 6) or the short b = (1, 3)?',
        options: ['a: same direction', 'b: its tip is closer', 'They tie'],
        answer: 0,
        explanation: 'a points exactly along q, so the angle is 0 and cosine is 1. b is at about 35°, cosine 0.82.',
      },
      duration: 11500,
    },
    { caption: '**Euclidean distance**, the straight line between the tips, disagrees: `q` to `a` is 7.50, `q` to `b` only 1.80. Distance picks `b`, because `a` is long. Length fooled it.', duration: 12000 },
    { caption: 'Fix: **normalize**, dividing every vector by its own length so each has length 1. Now `q` and `a` land on the same point, and distance ranks items exactly like cosine. The dot product alone now equals the cosine, which is cheaper.', duration: 14000 },
    { caption: 'In Python, cosine similarity is one line with NumPy. Many embedding models already return normalized vectors; use the metric the model was designed for, and with normalized vectors all three agree.', duration: 11500 },
    { caption: 'Interview answer: cosine similarity is the dot product divided by both lengths, the cosine of the angle, from -1 to 1. It compares direction and ignores length, unlike Euclidean distance. After normalizing, dot product equals cosine and distance gives the same ranking.', duration: 13000 },
  ],
  Scene,
});
