'use client';
import { Arrow, Box, Label, Place, Pointer, SceneTitle, Sweep, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   not yet sorted piece          ink
 *   sorted (merged) piece         success
 *   left half and its pointer i   info
 *   right half and its pointer j  warning
 *   the comparison being made     accent
 */

const START = [6, 3, 8, 1, 5, 2, 7, 4];
const N = START.length;

/* ── the split / merge tree ── */
const PITCH = 62;
const BOX = 52;
const GAP = 26;
const CX = 430;
const ROW_Y = [190, 280, 370, 460];
function slotX(k: number, level: number) {
  const segs = 1 << level;
  const size = N / segs;
  const width = (N - 1) * PITCH + BOX + (segs - 1) * GAP;
  return CX - width / 2 + BOX / 2 + k * PITCH + Math.floor(k / size) * GAP;
}
function rowValues(level: number, merged: boolean) {
  const size = N >> level;
  const out: number[] = [];
  for (let s = 0; s < N; s += size) {
    const seg = START.slice(s, s + size);
    out.push(...(merged ? [...seg].sort((a, b) => a - b) : seg));
  }
  return out;
}
const segCentre = (level: number, seg: number) => {
  const size = N >> level;
  return (slotX(seg * size, level) + slotX(seg * size + size - 1, level)) / 2;
};

/* ── the final merge, step by step (computed) ── */
const LEFT = rowValues(1, true).slice(0, 4); // [1, 3, 6, 8]
const RIGHT = rowValues(1, true).slice(4); // [2, 4, 5, 7]
interface MF { out: number[]; i: number; j: number; note: string }
const MERGE: MF[] = [{ out: [], i: 0, j: 0, note: '' }];
{
  const out: number[] = [];
  let i = 0;
  let j = 0;
  while (i < LEFT.length && j < RIGHT.length) {
    const l = LEFT[i]!;
    const r = RIGHT[j]!;
    if (l <= r) { out.push(l); i++; } else { out.push(r); j++; }
    MERGE.push({ out: [...out], i, j, note: l <= r ? `${l} ≤ ${r}: take ${l}` : `${r} < ${l}: take ${r}` });
  }
  while (i < LEFT.length) { out.push(LEFT[i++]!); MERGE.push({ out: [...out], i, j, note: 'right is empty: copy the rest' }); }
  while (j < RIGHT.length) { out.push(RIGHT[j++]!); MERGE.push({ out: [...out], i, j, note: 'left is empty: copy the rest' }); }
}
const MLAST = MERGE.length - 1;
const MP = 76;
const lx = (k: number) => 260 + (k - 1.5) * MP;
const rx = (k: number) => 740 + (k - 1.5) * MP;
const ox = (k: number) => 500 + (k - 3.5) * MP;
const SRC_Y = 290;
const OUT_Y = 480;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function posAt(f: MF, val: number): [number, number] {
  const o = f.out.indexOf(val);
  if (o >= 0) return [ox(o), OUT_Y];
  const l = LEFT.indexOf(val);
  return l >= 0 ? [lx(l), SRC_Y] : [rx(RIGHT.indexOf(val)), SRC_Y];
}

function MergePanel({ v }: { v: number }) {
  const f = Math.max(0, Math.min(MLAST, Math.floor(v)));
  const A = MERGE[f]!;
  const B = MERGE[Math.min(MLAST, f + 1)]!;
  const t = v - f;
  const cur = t > 0.02 ? B : A;
  return (
    <>
      <Label x={lx(-0.5)} y={SRC_Y - 70} size="sm" mono tone="info" anchor="start">left (sorted)</Label>
      <Label x={rx(-0.5)} y={SRC_Y - 70} size="sm" mono tone="warning" anchor="start">right (sorted)</Label>
      <Label x={ox(-0.5)} y={OUT_Y - 60} size="sm" mono tone="success" anchor="start">output</Label>
      {[...LEFT, ...RIGHT].map((val) => {
        const [x0, y0] = posAt(A, val);
        const [x1, y1] = posAt(B, val);
        const placed = cur.out.includes(val);
        const tone: Tone = placed ? 'success' : LEFT.includes(val) ? 'info' : 'warning';
        return <Box key={val} x={lerp(x0, x1, t)} y={lerp(y0, y1, t)} w={64} h={64} label={String(val)} mono tone={tone} fill="soft" />;
      })}
      <Pointer x={lx(Math.min(cur.i, 3))} y={SRC_Y + 40} dir="up" label="i" tone="info" show={cur.i < LEFT.length} />
      <Pointer x={rx(Math.min(cur.j, 3))} y={SRC_Y + 40} dir="up" label="j" tone="warning" show={cur.j < RIGHT.length} />
      <Label x={500} y={600} size="sm" mono tone="accent" weight={620} show={cur.note !== ''}>{cur.note}</Label>
    </>
  );
}

function TreeView() {
  const c = useLessonClock();
  const s = c.step;
  const mergedRow = (level: number) => (level === 3 ? s >= 2 : level === 2 ? s >= 2 : level === 1 ? s >= 3 : s >= 6);
  const glowRow = s === 2 ? 2 : s === 3 ? 1 : s === 6 ? 0 : -1;
  return (
    <>
      {[0, 1, 2, 3].map((level) => {
        const vals = rowValues(level, mergedRow(level));
        const tone: Tone = level === 3 ? (s >= 2 ? 'success' : 'ink') : mergedRow(level) ? 'success' : 'ink';
        return (
          <Place key={level} show={level === 0 || s >= 1} delay={s === 1 ? level * 0.5 : 0}>
            {vals.map((val, k) => (
              <Box key={`${level}-${val}`} x={slotX(k, level)} y={ROW_Y[level]!} w={BOX} h={BOX} label={String(val)} labelSize="sm" mono tone={tone} fill={tone === 'ink' ? 'surface' : 'soft'} glow={glowRow === level} glowTone="success" />
            ))}
            {level < 3 &&
              Array.from({ length: 1 << level }, (_, seg) => (
                <Place key={`e-${seg}`} show={s >= 1}>
                  <Arrow from={[segCentre(level, seg), ROW_Y[level]! + 30]} to={[segCentre(level + 1, seg * 2), ROW_Y[level + 1]! - 30]} head="none" tone="faint" width="hair" draw={false} />
                  <Arrow from={[segCentre(level, seg), ROW_Y[level]! + 30]} to={[segCentre(level + 1, seg * 2 + 1), ROW_Y[level + 1]! - 30]} head="none" tone="faint" width="hair" draw={false} />
                </Place>
              ))}
          </Place>
        );
      })}
      <Label x={810} y={ROW_Y[3]!} size="sm" tone="success" anchor="start" show={s >= 1 && s <= 2}>size 1: sorted</Label>
      <Place show={s === 6}>
        {[0, 1, 2].map((level) => (
          <Label key={level} x={800} y={ROW_Y[level]!} size="sm" tone="accent" anchor="start">copies all 8</Label>
        ))}
        <Label x={500} y={570} size="sm" tone="ink" weight={620}>3 merge levels = log₂ 8, each O(n)</Label>
        <Label x={500} y={620} size="md" mono tone="success" weight={650}>O(n) × log n = O(n log n)</Label>
      </Place>
      <Place show={s === 7}>
        <Label x={500} y={570} size="sm" tone="warning" weight={620}>each merge writes into a new output list</Label>
        <Label x={500} y={620} size="md" mono tone="warning" weight={650}>extra space O(n)</Label>
        <Label x={500} y={670} size="sm" tone="muted">ties take from the left half first: stable</Label>
      </Place>
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const panel = s === 4 || s === 5;
  const values = s === 4 ? [0, 1, 2, 3, 4, 5] : s === 5 ? [5, 6, 7, MLAST] : [0];
  return (
    <>
      <SceneTitle sub="split down to single items, merge sorted halves back up">Merge sort</SceneTitle>
      <Place show={!panel}>
        <TreeView />
      </Place>
      <Sweep values={values} duration={s === 4 ? 4.5 : 3} delay={0.5} ease="inOut" show={panel}>
        {(v) => <MergePanel v={v} />}
      </Sweep>
      <Label x={500} y={690} size="sm" tone="success" weight={620} show={s === 8} wrap={920}>
        split to size 1 · merge with two pointers · O(n log n) always · O(n) extra space · stable
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Split down, merge back up',
  steps: [
    { caption: '**Merge sort** has two phases. First split the array in half, again and again. Then **merge** the pieces back together in sorted order. Start with `[6, 3, 8, 1, 5, 2, 7, 4]`.', duration: 9500 },
    { caption: 'Split: 8 items become two halves of 4, then four pieces of 2, then eight single items. A piece with **one item is already sorted**, so the splitting stops there.', duration: 10000 },
    { caption: 'Now merge back up in pairs. 6 and 3 become `[3, 6]`, 8 and 1 become `[1, 8]`, and so on. Every piece on this row is sorted.', duration: 9000 },
    { caption: 'Merge again: `[3, 6]` with `[1, 8]` gives `[1, 3, 6, 8]`, and `[2, 5]` with `[4, 7]` gives `[2, 4, 5, 7]`. How exactly is one merge done? Zoom into the last one.', duration: 10500 },
    { caption: 'A **merge** keeps one pointer at the front of each sorted half. Compare the two fronts, copy the **smaller** one to the output, and move that pointer on. 1, 2, 3, 4, 5 come out in order.', duration: 11500 },
    {
      caption: 'Fronts 6 and 7: take 6, then 7. Now the right half is used up. The 8 left over is already in order, so it is **copied straight to the end** with no more comparisons.',
      duration: 11000,
      checkpoint: {
        prompt: 'The output so far is [1, 2, 3, 4, 5]. The left half still has 6, 8 and the right half has 7. Which value comes out next?',
        options: ['7, the right front', '6, the left front', '8, the largest'],
        answer: 1,
        explanation: 'The merge compares the two fronts, 6 and 7, and copies the smaller, 6. Then it compares 8 with 7, takes 7, and the right half is empty, so 8 is copied.',
      },
    },
    { caption: 'Back to the whole picture. There are **3 merge levels** for 8 items, log₂ 8, and about log₂ n in general. Each level copies all n items once. So merge sort costs O(n) × log n = **O(n log n)**, whatever the input order.', duration: 12500 },
    { caption: 'The price: a merge writes into a **separate output list**, so merge sort needs **O(n) extra space**. On ties it takes from the left half first, so equal values keep their order: it is **stable**.', duration: 10500 },
    { caption: 'Interview answer: merge sort splits the array in halves down to single items, then merges sorted halves with two pointers, taking the smaller front each time. log n levels of O(n) merging give O(n log n) in every case, using O(n) extra space. It is stable.', duration: 11500 },
  ],
  Scene,
});
