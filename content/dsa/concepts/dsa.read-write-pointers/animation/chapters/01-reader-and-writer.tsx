'use client';
import { Box, Cells, CodeBlock, Label, Place, Pointer, SceneTitle, Sweep, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   values               ink
 *   reader r             accent
 *   writer w             info
 *   kept part a[:w]      success
 *   a value being copied warning (in flight too)
 *   skipped / leftovers  muted, dimmed
 */

const START = [1, 1, 2, 2, 2, 3, 4, 4];
const N = START.length;
const CODE = `def dedupe(a):
    w = 1
    for r in range(1, len(a)):
        if a[r] != a[w - 1]:
            a[w] = a[r]
            w += 1
    return w`;

// Dedupe, computed: state after the reader has processed index r.
type S = { arr: number[]; w: number; r: number; wrote: boolean };
const AFTER: S[] = [{ arr: [...START], w: 1, r: 0, wrote: false }];
{
  const a = [...START];
  let w = 1;
  for (let r = 1; r < N; r++) {
    let wrote = false;
    if (a[r] !== a[w - 1]) {
      a[w] = a[r]!;
      w++;
      wrote = true;
    }
    AFTER.push({ arr: [...a], w, r, wrote });
  }
}
// Which processed index each step shows (step 1 shows the start, r about to read index 1).
const SHOW: Record<number, number> = { 0: 0, 1: 0, 2: 1, 3: 2, 4: 4, 5: 5, 6: 7, 7: 7 };

// Move zeroes, computed for the side example.
const Z0 = [0, 1, 0, 3, 12];
const ZSTATES: { arr: number[]; w: number }[] = [{ arr: [...Z0], w: 0 }];
{
  const a = [...Z0];
  let w = 0;
  for (let r = 0; r < a.length; r++) {
    if (a[r] !== 0) a[w++] = a[r]!;
    ZSTATES.push({ arr: [...a], w });
  }
  for (let x = w; x < a.length; x++) a[x] = 0;
  ZSTATES.push({ arr: [...a], w });
}

const AX = 188;
const AY = 570;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const zero = s === 8;
  const idx = c.pick(SHOW);
  const st = AFTER[idx]!;
  const rShown = s === 1 ? 1 : st.r;
  const tracing = s >= 1 && s <= 6;
  const hl: Record<number, Tone> = {};
  if (s >= 1) for (let x = 0; x < st.w; x++) hl[x] = 'success';
  if (tracing && s >= 2) hl[rShown] = st.wrote && s !== 4 && s !== 6 ? 'warning' : 'accent';
  if (tracing && st.wrote && s !== 4 && s !== 6) hl[st.w - 1] = 'warning';
  const dim = s >= 7 ? Array.from({ length: N - st.w }, (_, x) => x + st.w) : [];
  const justWrote = tracing && (s === 3 || s === 5 || s === 6);
  const writeAt = s === 6 ? 3 : st.w - 1;
  const readAt = s === 6 ? 6 : rShown;
  const lines = c.pick<number[]>({ 0: [], 1: [2], 2: [4], 3: [5, 6], 4: [4], 5: [5, 6], 6: [5, 6], 7: [7] });

  return (
    <>
      <SceneTitle sub="a fast reader, a slow writer, one array">Read and write pointers</SceneTitle>

      <Place show={!zero}>
        <CodeBlock code={CODE} x={40} y={135} w={520} lineH={34} highlight={lines} focus={lines.length > 0} />
        <Box x={790} y={230} w={150} h={76} tag="w (next write slot)" mono label={String(st.w)} labelSize="lg" tone="info" fill="soft" show={s >= 1} />
        <Box x={790} y={350} w={150} h={76} tag="r (reading)" mono label={String(rShown)} labelSize="lg" tone="accent" fill="soft" show={tracing} />
        <Label x={790} y={350} size="sm" tone="success" weight={620} wrap={400} show={s >= 7}>{`kept: a[:${st.w}] = [${st.arr.slice(0, st.w).join(', ')}]`}</Label>
        <Label x={500} y={438} size="sm" tone="muted" show={s === 0}>sorted · remove duplicates in place · no second array</Label>
        <Label x={500} y={438} size="sm" tone="muted" show={s === 2 || s === 4} key={`k${s}`}>{`a[r] equals the last kept value ${st.arr[st.w - 1]}: skip, only r moves`}</Label>
        <Label x={500} y={438} size="sm" tone="warning" show={justWrote} key={`j${s}`} delay={1.4}>{`new value ${s === 6 ? 4 : st.arr[st.w - 1]}: copy it to a[${writeAt}], w moves on`}</Label>
        <Label x={500} y={438} size="sm" tone="success" weight={620} show={s === 7}>reader visits each item once: O(n) time · only r and w: O(1) space</Label>
        <Cells values={st.arr} x={AX} y={AY} highlight={hl} dim={dim} label="a" />
        {justWrote && <Travel key={`t${s}`} path={[[cellX(AX, readAt), AY + 40], [cellX(AX, readAt), AY + 120], [cellX(AX, writeAt), AY + 120], [cellX(AX, writeAt), AY + 40]]} label={String(s === 6 ? 4 : st.arr[st.w - 1])} tone="warning" delay={0.4} duration={1.1} absorb />}
        <Pointer x={cellX(AX, Math.min(st.w, N - 1))} y={AY - 40} dir="down" label="w" tone="info" length={26} show={s >= 1 && st.w < N} />
        <Pointer x={cellX(AX, rShown)} y={AY + 66} label="r" tone="accent" length={26} show={tracing} />
      </Place>

      {/* same pattern: move zeroes */}
      <Place show={zero}>
        <Label x={60} y={190} anchor="start" size="sm" tone="muted">same pattern, other rule: keep every value that isn&apos;t 0</Label>
        <Sweep values={zero ? [0, ZSTATES.length - 1] : [0]} duration={6} delay={0.6} ease="inOut">
          {(v) => {
            const i = Math.round(v);
            const z = ZSTATES[i]!;
            const zhl: Record<number, Tone> = {};
            for (let x = 0; x < z.w; x++) zhl[x] = 'success';
            const filled = i === ZSTATES.length - 1;
            if (filled) for (let x = z.w; x < Z0.length; x++) zhl[x] = 'muted';
            return (
              <>
                <Cells values={z.arr} x={305} y={400} highlight={zhl} label="a" />
                <Pointer x={cellX(305, Math.min(i, Z0.length - 1))} y={466} label="r" tone="accent" length={26} show={!filled && i < Z0.length} />
                <Pointer x={cellX(305, Math.min(z.w, Z0.length - 1))} y={360} dir="down" label="w" tone="info" length={26} show={!filled} />
                <Label x={500} y={600} size="sm" tone="success" weight={620} show={filled}>then fill a[w:] with zeroes: [1, 3, 12, 0, 0]</Label>
              </>
            );
          }}
        </Sweep>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'A fast reader and a slow writer',
  steps: [
    { caption: 'Remove the duplicates from a **sorted** array **in place**: no second array. The unique values should end up packed at the front.', duration: 7500 },
    { caption: 'Two pointers move in the **same direction**. The writer `w` marks where the next kept value goes; the reader `r` visits every item. `a[0]` is always kept, so `w` starts at 1 and the green part `a[:w]` is what we keep.', duration: 12000 },
    { caption: '`r` reads index 1: a 1, equal to the last kept value `a[w - 1]`. Sorted means a duplicate always equals the last kept value. Skip it: only `r` moves.', duration: 9500 },
    { caption: '`r` reads 2, a **new** value. Copy it to the write slot `a[1]` and move `w` to 2. The kept part is now `[1, 2]`.', duration: 9000 },
    { caption: 'Indexes 3 and 4 hold more 2s. Each equals the last kept value, so both are skipped. `r` races ahead while `w` waits.', duration: 8500 },
    {
      caption: '`r` reads 3 at index 5: a new value. It is copied to `a[2]`, and `w` moves to 3.',
      duration: 8500,
      checkpoint: {
        prompt: 'w is 2 and the kept part is [1, 2]. r reads 3 at index 5. What happens?',
        options: ['3 is copied to a[2] and w becomes 3', '3 is copied to a[5] and w stays 2', '3 is skipped'],
        answer: 0,
        explanation: '3 differs from the last kept value a[w - 1] = 2, so it is new: write it at a[w] = a[2], then move w to 3.',
      },
    },
    { caption: '`r` reads 4 at index 6: new, so it is copied to `a[3]` and `w` becomes 4. The last 4 at index 7 is a duplicate and is skipped. The reader has reached the end.', duration: 10000 },
    { caption: 'The result is the first `w` = 4 slots: `[1, 2, 3, 4]`. The rest is leftover and ignored. The reader visited each item once: **O(n)** time, and only `r` and `w` are extra: **O(1)** space.', duration: 11000 },
    { caption: 'The same pattern **moves zeroes to the end**: keep every value that isn\'t 0 by copying it to `a[w]`, then fill the rest with zeroes. Only the "keep it?" test changed.', duration: 10500 },
    { caption: 'Interview answer: a fast reader scans every item and a slow writer marks where the next kept item goes. Keep: copy a[r] to a[w] and move w; skip: move only r. The kept items end up in a[:w], O(n) time and O(1) space.', duration: 11500 },
  ],
  Scene,
});
