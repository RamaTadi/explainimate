'use client';
import { Box, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   numbers            ink (the digit the pass looks at: accent)
 *   buckets            muted, dashed
 *   collected / sorted success
 *   bucket sort's range buckets  info
 */

const A0 = [52, 17, 33, 21, 48, 13];

/** One stable bucket pass on the digit at place `e` (1 = ones, 10 = tens). */
function pass(list: number[], e: number) {
  const b: number[][] = Array.from({ length: 10 }, () => []);
  for (const x of list) b[Math.floor(x / e) % 10]!.push(x);
  return { buckets: b, out: b.flat() };
}
const P1 = pass(A0, 1); // out [21, 52, 33, 13, 17, 48]
const P2 = pass(P1.out, 10); // out [13, 17, 21, 33, 48, 52]

const ROW_Y = 250;
const rowX = (i: number) => 250 + i * 100;
const bucketX = (d: number) => 95 + d * 90;
const BUCKET_TOP = 465;
const inBucket = (p: number) => BUCKET_TOP + 40 + p * 62;

// Bucket sort example: decimals in [0, 1), 5 buckets by range.
const V = [0.42, 0.32, 0.73, 0.25, 0.47, 0.91];
const VB: number[][] = Array.from({ length: 5 }, () => []);
for (const x of V) VB[Math.floor(x * 5)]!.push(x);
const VSORTED = [...V].sort((a, b) => a - b);
const vbX = (b: number) => 140 + b * 180;
const vRowX = (i: number) => 225 + i * 110;

type Pos = { x: number; y: number };
function positions(step: number): Record<number, Pos> {
  const pos: Record<number, Pos> = {};
  const row = (list: number[]) => list.forEach((x, i) => (pos[x] = { x: rowX(i), y: ROW_Y }));
  const bk = (buckets: number[][]) => buckets.forEach((b, d) => b.forEach((x, p) => (pos[x] = { x: bucketX(d), y: inBucket(p) })));
  if (step === 0) row(A0);
  else if (step === 1) bk(P1.buckets);
  else if (step === 2) row(P1.out);
  else if (step === 3) bk(P2.buckets);
  else row(P2.out);
  return pos;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const radix = s <= 5;
  const pos = positions(s);
  const place = s === 1 ? 1 : s === 3 ? 10 : s === 2 ? 1 : s === 4 ? 10 : 0;
  const order = s === 1 ? A0 : s === 2 ? P1.out : s === 3 ? P1.out : P2.out;
  const sorted = s >= 4;

  return (
    <>
      <SceneTitle sub="distribute into buckets, collect in order, repeat">Radix and bucket sort</SceneTitle>

      <Place show={radix}>
        <Label x={60} y={170} anchor="start" size="sm" tone="muted">
          {s === 0 ? 'pass by pass, one digit at a time' : place === 1 ? 'pass 1: look at the ones digit' : place === 10 ? 'pass 2: look at the tens digit' : 'every pass kept ties in order'}
        </Label>
        {Array.from({ length: 10 }, (_, d) => (
          <Place key={d}>
            <Box x={bucketX(d)} y={BUCKET_TOP + 85} w={80} h={170} dashed tone="muted" fill="none" />
            <Label x={bucketX(d)} y={BUCKET_TOP + 200} size="sm" mono tone="muted">{String(d)}</Label>
          </Place>
        ))}
        {A0.map((x) => {
          const p = pos[x]!;
          const tens = Math.floor(x / 10);
          const ones = x % 10;
          const delay = s === 0 ? 0 : 0.4 + order.indexOf(x) * 0.6;
          const tOnes: Tone = place === 1 ? 'accent' : 'muted';
          const tTens: Tone = place === 10 ? 'accent' : 'muted';
          return (
            <Box key={x} x={p.x} y={p.y} w={80} h={52} tone={sorted ? 'success' : 'ink'} fill={sorted ? 'soft' : 'surface'} delay={delay} glow={s === 4} glowTone="success">
              <Label x={-10} y={0} size="md" mono tone={place === 0 ? 'ink' : tTens} weight={place === 10 ? 700 : 500}>{String(tens)}</Label>
              <Label x={10} y={0} size="md" mono tone={place === 0 ? 'ink' : tOnes} weight={place === 1 ? 700 : 500}>{String(ones)}</Label>
            </Box>
          );
        })}
        <Label x={500} y={330} size="sm" tone="success" weight={620} show={s === 4} delay={4}>sorted after 2 passes, no comparisons</Label>
        <Label x={500} y={330} size="sm" tone="success" weight={620} show={s === 5}>d passes × (n numbers + 10 buckets) = O(d·(n + 10))</Label>
        <Label x={500} y={380} size="sm" tone="muted" show={s === 5} delay={0.6}>buckets keep arrival order: each pass is stable</Label>
      </Place>

      {/* bucket sort */}
      <Place show={!radix}>
        <Label x={60} y={170} anchor="start" size="sm" tone="muted">bucket sort: decimals in [0, 1), buckets by range</Label>
        {VB.map((_, b) => (
          <Place key={b}>
            <Box x={vbX(b)} y={520} w={160} h={190} dashed tone="info" fill="none" />
            <Label x={vbX(b)} y={640} size="sm" mono tone="info">{`${(b / 5).toFixed(1)}-${((b + 1) / 5).toFixed(1)}`}</Label>
          </Place>
        ))}
        {V.map((x, i) => {
          let p: Pos;
          const b = Math.floor(x * 5);
          const inB = s === 7 ? [...VB[b]!].sort((m, n) => m - n) : VB[b]!;
          if (s >= 8) p = { x: vRowX(VSORTED.indexOf(x)), y: ROW_Y };
          else p = { x: vbX(b), y: 470 + inB.indexOf(x) * 64 };
          const moved = s === 7 && VB[b]!.length > 1;
          return (
            <Place key={x}>
              {s === 6 && <Travel path={[[vRowX(i), ROW_Y], [p.x, ROW_Y + 80], [p.x, p.y]]} label={x.toFixed(2)} tone="ink" delay={0.4 + i * 0.6} duration={0.9} absorb />}
            <Box x={p.x} y={p.y} w={96} h={52} label={x.toFixed(2)} mono labelSize="sm" tone={s >= 8 ? 'success' : moved ? 'accent' : 'ink'} fill={s >= 8 ? 'soft' : 'surface'} delay={s === 6 ? 1.2 + i * 0.6 : s >= 8 ? 0.3 + VSORTED.indexOf(x) * 0.3 : 0.4} />
            </Place>
          );
        })}
        <Label x={500} y={330} size="sm" tone="accent" show={s === 7}>sort each small bucket</Label>
        <Label x={500} y={330} size="sm" tone="success" weight={620} show={s === 8} delay={2.2}>join the buckets in order: sorted</Label>
        <Label x={500} y={720} size="sm" tone="muted" show={s >= 7} delay={0.6}>spread evenly: few per bucket, about O(n) on average</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Digit by digit into buckets',
  steps: [
    { caption: '**Radix sort** sorts whole numbers one digit at a time, with 10 **buckets**, one for each digit 0 to 9. It starts with the ones digit, not the biggest one.', duration: 9000 },
    { caption: 'Pass 1: take the numbers left to right and drop each into the bucket of its **ones digit**. 33 arrives before 13, so it sits above 13 in bucket 3.', duration: 11000 },
    { caption: 'Collect the buckets from 0 to 9, each top to bottom, in arrival order: `[21, 52, 33, 13, 17, 48]`. Now the list is sorted by the ones digit.', duration: 10000 },
    {
      caption: 'Pass 2: drop each number, in the new order, into the bucket of its **tens digit**. 13 and 17 both go to bucket 1, and 13 arrives first.',
      duration: 11000,
      checkpoint: {
        prompt: 'Pass 2 reads [21, 52, 33, 13, 17, 48] in order. 13 and 17 both have tens digit 1. Which is on top in bucket 1?',
        options: ['13, because pass 1 put it before 17', '17, because it arrived last', 'It depends on luck'],
        answer: 0,
        explanation: 'A bucket keeps arrival order, and pass 1 left 13 ahead of 17 (sorted by ones digit). So the tie on the tens digit is already broken correctly.',
      },
    },
    { caption: 'Collect again: `[13, 17, 21, 33, 48, 52]`. **Sorted**, after two passes and without comparing any two numbers.', duration: 9500 },
    { caption: 'Why it works: buckets keep arrival order, so every pass is **stable**: ties keep the order from earlier passes. Cost: d digit passes, each touching n numbers and 10 buckets, O(d·(n + 10)).', duration: 11500 },
    { caption: '**Bucket sort** uses the same distribute idea, but by range. For decimals in [0, 1), make 5 buckets: 0.0-0.2, 0.2-0.4, and so on. Each value drops into the bucket its range falls in.', duration: 11000 },
    { caption: 'Each bucket now holds only a few values, so sort each one with any simple sort: 0.25 moves above 0.32. If values are spread evenly, this is cheap.', duration: 9500 },
    { caption: 'Interview answer: radix sort does one stable bucket pass per digit, ones digit first, O(d·(n + 10)) with no comparisons. Bucket sort splits values by range, sorts each bucket and joins them: about O(n) when the values are spread evenly.', duration: 12000 },
  ],
  Scene,
});
