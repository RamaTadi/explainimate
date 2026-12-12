'use client';
import { Box, Label, Meter, Pointer, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stream items ink · reservoir slots info · the item arriving now accent
 *   an evicted item danger · a skipped item faint · the fairness result success
 */

const STREAM = ['A', 'B', 'C', 'D', 'E'];
const SY = 230;
const sx = (i: number) => 150 + i * 120;
const RY = 450;
const slotX = (j: number) => 330 + j * 200;

// reservoir contents after each step (illustrative random draws: C → slot 0, D skipped, E → slot 1)
const RES: Record<number, (string | null)[]> = { 0: [null, null], 1: ['A', 'B'], 2: ['C', 'B'], 4: ['C', 'E'] };
const CUR: Record<number, number> = { 0: -1, 1: 1, 2: 2, 3: 3, 4: 4, 5: -1 };
const DRAW: Record<number, string> = { 2: 'j = 0 < 2 → keep, slot 0', 3: 'j = 3 ≥ 2 → skip', 4: 'j = 1 < 2 → keep, slot 1' };
const OUT: Record<number, string> = { 2: 'A', 4: 'B' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 7;
  const res = c.pick(RES);
  const cur = c.pick(CUR);
  const proof = s === 5 || s === 6;
  const i = cur + 1; // 1-based count of items seen

  const itemTone = (idx: number): Tone => {
    if (s === 1 && idx < 2) return 'accent';
    if (idx === cur && s >= 2 && s <= 4) return 'accent';
    if (s === 3 && idx === 3) return 'faint';
    if (proof && idx === 2) return 'accent';
    return idx < (cur < 0 ? (s >= 5 ? 5 : 0) : cur + 1) ? 'ink' : 'faint';
  };

  return (
    <>
      <SceneTitle sub="k = 2 slots; the i-th item is kept with chance k/i">Reservoir sampling</SceneTitle>

      {!card && (
        <>
          {/* the stream */}
          <Label x={60} y={SY - 70} anchor="start" size="sm" tone="muted">stream (length unknown) →</Label>
          {STREAM.map((v, idx) => (
            <Box key={`s${v}`} x={sx(idx)} y={SY} w={86} h={70} label={v} mono tone={itemTone(idx)} fill={itemTone(idx) === 'accent' ? 'soft' : 'surface'} sub={`i=${idx + 1}`} />
          ))}
          <Label x={sx(5)} y={SY} size="md" tone="faint">…</Label>
          <Pointer x={sx(cur)} y={SY + 50} dir="up" label={`i = ${i}`} tone="accent" show={cur >= 2 && s <= 4} />

          {/* the item travelling into its slot */}
          {s === 1 && <Travel key="tA" path={[[sx(0), SY + 40], [slotX(0), RY - 40]]} label="A" tone="accent" w={50} h={40} absorb duration={1} />}
          {s === 1 && <Travel key="tB" path={[[sx(1), SY + 40], [slotX(1), RY - 40]]} label="B" tone="accent" w={50} h={40} absorb duration={1} delay={0.3} />}
          {s === 2 && <Travel key="tC" path={[[sx(2), SY + 40], [slotX(0), RY - 40]]} label="C" tone="accent" w={50} h={40} absorb duration={1.2} delay={0.8} />}
          {s === 4 && <Travel key="tE" path={[[sx(4), SY + 40], [slotX(1), RY - 40]]} label="E" tone="accent" w={50} h={40} absorb duration={1.2} delay={0.8} />}

          {/* the reservoir */}
          <Label x={60} y={RY} anchor="start" size="sm" tone="info">reservoir</Label>
          {res.map((v, j) => {
            const fresh = (s === 2 && j === 0) || (s === 4 && j === 1) || (s === 1);
            return <Box key={`r${j}-${v ?? 'empty'}`} x={slotX(j)} y={RY} w={130} h={80} label={v ?? ' '} mono tone="info" fill={v ? 'soft' : 'none'} dashed={!v} sub={`slot ${j}`} delay={fresh ? (s === 1 ? 1 + j * 0.3 : 2) : 0} glow={fresh && s !== 1} glowTone="info" />;
          })}
          {OUT[s] && <Label key={`out${s}`} x={slotX(s === 2 ? 0 : 1)} y={RY + 72} anchor="middle" size="sm" mono tone="danger" delay={2}>{`${OUT[s]} out`}</Label>}

          {/* keep chance */}
          {s >= 2 && s <= 4 && (
            <>
              <Meter key={`m${s}`} x={150} y={600} w={380} h={18} value={2 / i} tone="accent" label={`keep chance k/i = 2/${i}`} />
              <Label x={570} y={609} anchor="start" size="sm" mono tone={s === 3 ? 'faint' : 'accent'} delay={0.6}>{DRAW[s] ?? ''}</Label>
            </>
          )}

          {/* fairness proof for item C */}
          {proof && (
            <>
              <Label x={150} y={600} anchor="start" size="sm" tone="ink">P(C in the final sample) =</Label>
              <Label x={150} y={660} anchor="start" size="md" mono tone="accent">2/3 × 3/4 × 4/5 = 2/5</Label>
              <Label x={150} y={710} anchor="start" size="xs" tone="muted">enter · survive item 4 · survive item 5</Label>
              <Label x={620} y={660} anchor="start" size="md" tone="success" show={s === 6}>every item: k/n</Label>
            </>
          )}
          <Label x={150} y={620} anchor="start" size="sm" tone="ink" wrap={760} show={s === 0}>we can look at each item once, and cannot store them all</Label>
          <Label x={150} y={620} anchor="start" size="sm" tone="ink" wrap={760} show={s === 1} delay={1}>first k items: keep them all</Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={260} size="md" weight={650}>keep item i with chance k/i, in a random slot</Label>
          <Label x={500} y={350} size="sm" mono tone="info">{'j = randrange(i); if j < k: sample[j] = item'}</Label>
          <Label x={500} y={440} size="sm" tone="success">every item ends in the sample with chance k/n</Label>
          <Label x={500} y={520} size="sm" tone="muted">one pass · O(k) memory · n never needed</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Keep with chance k/i',
  steps: [
    { caption: 'A **stream** delivers items one at a time, and we don\'t know how many will come. We want k = 2 of them at random, each item equally likely, while storing only 2 items. The 2 kept items are the **reservoir**.', duration: 12000 },
    { caption: 'The first k items, A and B, go straight into the reservoir. So far every item seen is in the sample.', duration: 7000 },
    { caption: 'Item 3, C, is kept with chance **k/i = 2/3**. Draw a random j from 0 to 2: if j < 2, C replaces slot j. Here j = 0 (illustrative), so C replaces A.', duration: 11000 },
    { caption: 'Item 4, D, has chance 2/4. This time the draw is j = 3, which is not below 2, so D is skipped and the reservoir stays as it is.', duration: 9000 },
    {
      caption: 'Item 5, E, is kept with chance **2/5**. The draw is j = 1, so E replaces B in slot 1. Later items get smaller chances, which balances the extra rounds that earlier items had to survive.',
      duration: 12000,
      checkpoint: { prompt: 'With k = 2, what chance should the 5th item get of entering the reservoir?', options: ['1/5', '2/5', '1/2'], answer: 1, explanation: 'The rule is k/i = 2/5. That is exactly the chance every item must have of being in the final sample of 2 out of 5.' },
    },
    { caption: 'Why is it fair? Follow C. It enters with 2/3. Item 4 evicts it only if kept (2/4) and aimed at C\'s slot (1/2), so C survives with 3/4. Item 5 evicts it with 2/5 × 1/2 = 1/5, so it survives with 4/5. Total: **2/5**.', duration: 15000 },
    { caption: 'The fractions cancel the same way for every item, the first two included: each ends up in the sample with chance **k/n**, whatever n turns out to be. No item needs to know the stream\'s length.', duration: 10000 },
    { caption: 'Interview answer: keep the first k items; for the i-th item draw j in 0..i-1 and, if j < k, replace slot j. Each item enters with chance k/i and its survival chances telescope to k/n. One pass, O(n) time, O(k) memory.', duration: 12000 },
  ],
  Scene,
});
