'use client';
import { Box, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   true (ground-truth) box success · predicted box info · intersection accent · union warning
 *   NMS: candidate boxes info · kept box success · suppressed box danger
 * All areas and IoU values are computed below from the box coordinates.
 */

type R = readonly [number, number, number, number]; // x0, y0, x1, y1 in grid units
const area = (r: R) => (r[2] - r[0]) * (r[3] - r[1]);
function inter(a: R, b: R) {
  const w = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0]));
  const h = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  return w * h;
}
const iou = (a: R, b: R) => inter(a, b) / (area(a) + area(b) - inter(a, b));

/* part 1: IoU */
const U = 50;
const OX = 90;
const OY = 120;
const TRUE: R = [2, 2, 8, 8];
const PRED: R = [3, 3, 9, 9];
const I_R: R = [3, 3, 8, 8];
const I = inter(TRUE, PRED);
const UNION = area(TRUE) + area(PRED) - I;

/* part 2: NMS */
const V = 60;
const NX = 60;
const NY = 80;
type Det = { id: string; r: R; score: number };
const DETS: Det[] = [
  { id: 'A', r: [1, 2, 7, 8], score: 0.95 },
  { id: 'B', r: [1.5, 2.5, 7.5, 8.5], score: 0.88 },
  { id: 'D', r: [8.5, 3, 13.5, 8], score: 0.8 },
  { id: 'C', r: [0.5, 1.5, 6, 7.5], score: 0.7 },
  { id: 'E', r: [9, 3.5, 14, 8.8], score: 0.6 },
];
// where each score tag sits, so tags never overlap
const TAG: Record<string, { end?: boolean; bottom?: boolean; out?: boolean }> = { A: {}, B: { end: true, bottom: true }, C: { out: true }, D: {}, E: { end: true, bottom: true } };
const byId = (id: string) => DETS.find((d) => d.id === id)!;
const pct = (v: number) => v.toFixed(2);

function rect(r: R, u: number, ox: number, oy: number) {
  return { x: ox + ((r[0] + r[2]) / 2) * u, y: oy + ((r[1] + r[3]) / 2) * u, w: (r[2] - r[0]) * u, h: (r[3] - r[1]) * u };
}

// NMS state per step: which boxes are kept / removed
const KEPT: Record<number, string[]> = { 0: [], 8: ['A'], 10: ['A', 'D'] };
const GONE: Record<number, string[]> = { 0: [], 9: ['B', 'C'], 10: ['B', 'C', 'E'] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const iouPart = s <= 5;
  const nms = s >= 6 && s <= 10;
  const kept = c.pick(KEPT);
  const gone = c.pick(GONE);

  const t = rect(TRUE, U, OX, OY);
  const p = rect(PRED, U, OX, OY);
  const ir = rect(I_R, U, OX, OY);

  return (
    <>
      <SceneTitle sub={iouPart ? 'how well does a box match?' : 'one box per object'}>{iouPart ? 'IoU: intersection over union' : 'Non-max suppression'}</SceneTitle>

      {/* ── part 1: IoU ── */}
      <Place show={iouPart}>
        <Box x={t.x} y={t.y} w={t.w} h={t.h} radius={4} tone="success" fill={s === 3 ? 'none' : 'none'} strokeWidth="bold" tag="true box" />
        <Box x={p.x} y={p.y} w={p.w} h={p.h} radius={4} tone="info" fill="none" strokeWidth="bold" dashed show={s >= 1} />
        <Label x={p.x + p.w / 2 - 10} y={p.y + p.h / 2 + 22} anchor="end" size="xs" tone="info" show={s >= 1}>
          predicted box
        </Label>
        <Box x={ir.x} y={ir.y} w={ir.w} h={ir.h} radius={2} tone="accent" fill="soft" strokeWidth="hair" show={s >= 2} glow={s === 2} label={s >= 2 ? `${I}` : ''} labelSize="lg" />
        {/* union outline */}
        <Box x={t.x} y={t.y} w={t.w + 8} h={t.h + 8} radius={6} tone="warning" fill="none" strokeWidth="base" show={s === 3} delay={0.3} />
        <Box x={p.x} y={p.y} w={p.w + 8} h={p.h + 8} radius={6} tone="warning" fill="none" strokeWidth="base" show={s === 3} delay={0.3} />

        <Label x={620} y={220} anchor="start" size="sm" tone="muted" wrap={360} show={s === 0}>
          the box a person drew around the object: 6 × 6
        </Label>
        <Label x={620} y={220} anchor="start" size="sm" tone="info" wrap={360} show={s === 1}>
          the model’s box: also 6 × 6, shifted 1 right and 1 down
        </Label>
        <Place show={s >= 2}>
          <Label x={620} y={240} anchor="start" size="sm" mono tone="accent">
            {`intersection = 5 × 5 = ${I}`}
          </Label>
        </Place>
        <Place show={s >= 3}>
          <Label x={620} y={300} anchor="start" size="sm" mono tone="warning">
            {`union = 36 + 36 − ${I} = ${UNION}`}
          </Label>
          <Label x={620} y={345} anchor="start" size="xs" tone="muted" wrap={350}>
            subtract the overlap once: it was counted twice
          </Label>
        </Place>
        <Place show={s >= 4}>
          <Label x={620} y={420} anchor="start" size="md" mono tone="ink" weight={650}>
            {`IoU = ${I} / ${UNION} = ${pct(I / UNION)}`}
          </Label>
          <Label x={620} y={480} anchor="start" size="sm" tone="success" wrap={350} delay={0.8}>
            ≥ 0.5: counts as a correct detection
          </Label>
        </Place>
        <Place show={s === 5}>
          <Box x={790} y={600} w={340} h={14} radius={7} tone="faint" fill="soft" strokeWidth="hair" />
          <Box x={620 + 340 * (I / UNION)} y={600} w={18} h={34} radius={4} tone="accent" fill="solid" />
          <Label x={620} y={640} anchor="start" size="xs" tone="danger">
            0: no overlap
          </Label>
          <Label x={960} y={640} anchor="end" size="xs" tone="success">
            1: perfect
          </Label>
        </Place>
      </Place>

      {/* ── part 2: NMS ── */}
      <Place show={nms || s === 11}>
        <Box x={NX + 4 * V} y={NY + 5 * V} w={260} h={260} radius={60} tone="faint" fill="none" dashed label="cat 1" labelSize="sm" />
        <Box x={NX + 11.2 * V} y={NY + 5.8 * V} w={240} h={240} radius={60} tone="faint" fill="none" dashed label="cat 2" labelSize="sm" />
        {DETS.map((d) => {
          const r = rect(d.r, V, NX, NY);
          const isKept = kept.includes(d.id);
          const isGone = gone.includes(d.id);
          const tone: Tone = isKept ? 'success' : isGone ? 'danger' : 'info';
          return (
            <g key={d.id}>
              <Box x={r.x} y={r.y} w={r.w} h={r.h} radius={4} tone={tone} fill="none" strokeWidth={isKept ? 'bold' : 'base'} dashed={isGone} opacity={isGone ? 0.35 : 1} glow={isKept && kept[kept.length - 1] === d.id && (s === 8 || s === 10)} glowTone="success" />
              <Label x={TAG[d.id]!.end ? r.x + r.w / 2 - 6 : r.x - r.w / 2 + 6} y={TAG[d.id]!.bottom ? r.y + r.h / 2 - 16 : r.y - r.h / 2 + (TAG[d.id]!.out ? -16 : 18)} anchor={TAG[d.id]!.end ? 'end' : 'start'} size="xs" mono tone={tone} opacity={isGone ? 0.5 : 1}>
                {pct(d.score)}
              </Label>
            </g>
          );
        })}
      </Place>

      {/* sorted list */}
      <Place show={s >= 7 && s <= 10}>
        <Label x={NX + 60} y={655} anchor="start" size="sm" tone="muted">
          sorted:
        </Label>
        {DETS.map((d, i) => {
          const isKept = kept.includes(d.id);
          const isGone = gone.includes(d.id);
          return <Box key={`l${d.id}`} x={NX + 210 + i * 120} y={655} w={100} h={46} radius={8} tone={isKept ? 'success' : isGone ? 'danger' : 'info'} fill={isKept ? 'soft' : 'surface'} label={pct(d.score)} mono labelSize="sm" opacity={isGone ? 0.35 : 1} delay={i * 0.1} />;
        })}
      </Place>

      {/* IoU readouts that drive the removals */}
      <Place show={s === 9}>
        <Label x={500} y={712} size="sm" mono tone="danger">
          {`IoU with 0.95: ${pct(iou(byId('A').r, byId('B').r))} and ${pct(iou(byId('A').r, byId('C').r))} > 0.5 → remove`}
        </Label>
      </Place>
      <Place show={s === 10}>
        <Label x={500} y={712} size="sm" mono tone="danger">
          {`0.60 vs 0.80: IoU ${pct(iou(byId('D').r, byId('E').r))} > 0.5 → remove`}
        </Label>
      </Place>
      <Label x={500} y={712} size="sm" mono tone="success" show={s === 8}>
        {`0.80 vs 0.95: IoU ${pct(iou(byId('A').r, byId('D').r))}: a different object, it stays`}
      </Label>

      <Label x={500} y={705} size="sm" tone="ink" wrap={900} show={s === 11}>
        IoU = overlap / union · NMS: keep best, drop overlaps above the threshold, repeat
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Overlap and prune',
  steps: [
    { caption: 'An **object detector** draws a box around each object it finds. To grade a box, compare it with the **true box** a person drew, here 6 × 6 units.', duration: 8500 },
    { caption: 'The model predicts a box of the same size, shifted 1 unit right and 1 down. How good is it? We need one number for “how well do these boxes match”.', duration: 9000 },
    { caption: 'The **intersection** is the area where they overlap: a 5 × 5 square, area **25**.', duration: 6500 },
    { caption: 'The **union** is the area covered by either box. Add both areas, 36 + 36, and subtract the overlap once, because it was counted twice: **47**.', duration: 9000 },
    {
      caption: '**IoU = intersection / union = 25 / 47 ≈ 0.53.** A common rule counts a prediction as correct when IoU is at least **0.5**, so this one is a hit.',
      checkpoint: {
        prompt: 'Overlap = 25, each box has area 36. What is the IoU?',
        options: ['25 / 36 ≈ 0.69', '25 / 47 ≈ 0.53', '25 / 72 ≈ 0.35'],
        answer: 1,
        explanation: 'Union = 36 + 36 − 25 = 47: the overlap must not be counted twice. 25 / 47 ≈ 0.53.',
      },
      duration: 10000,
    },
    { caption: 'IoU runs from **0**, no overlap at all, to **1**, a perfect match. It doesn’t care how big the boxes are, only how well they line up.', duration: 8000 },
    { caption: 'Now a second problem. A detector proposes many candidate boxes, so one cat often gets **several near-identical boxes**, each with a confidence score. We want exactly one box per cat.', duration: 10000 },
    { caption: '**Non-max suppression (NMS)** starts by sorting all boxes by score, highest first.', duration: 6000 },
    { caption: '**Keep** the highest-scoring box, 0.95. The 0.80 box doesn’t overlap it at all: it is on a different cat.', duration: 8000 },
    { caption: '**Remove** every remaining box whose IoU with the kept box is above a threshold, here 0.5: the 0.88 and 0.70 boxes are near-copies of the same cat.', duration: 9500 },
    { caption: '**Repeat** with the highest box still left: keep 0.80, and remove 0.60, which overlaps it strongly. Nothing is left: **one box per cat**.', duration: 9000 },
    { caption: 'Interview answer: IoU is the overlap divided by the union of two boxes, from 0 to 1; a detection usually counts at IoU ≥ 0.5. NMS sorts boxes by score, keeps the best, removes boxes overlapping it above an IoU threshold, and repeats.', duration: 11000 },
  ],
  Scene,
});
