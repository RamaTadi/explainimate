'use client';
import { Box, Cells, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   bits ink (0) · bits set to 1 info · hash results in flight info
 *   the slots being checked accent · "definitely not" success · "maybe" warning · false positive danger
 */

const BX = 68;
const BY = 420;
const CELL = 66;
const GAP = 6;
const WX = 80;
const WY = 205;

// Slot numbers are illustrative outputs of two hash functions.
const OPS: Record<number, { word: string; add: boolean; slots: [number, number] } | null> = {
  0: null,
  1: { word: 'cat', add: true, slots: [1, 6] },
  2: { word: 'dog', add: true, slots: [3, 9] },
  3: { word: 'emu', add: true, slots: [6, 10] },
  4: { word: 'fox', add: false, slots: [3, 5] },
  5: { word: 'cat', add: false, slots: [1, 6] },
  6: { word: 'owl', add: false, slots: [1, 9] },
  7: null,
};
const SET_AFTER: Record<number, number[]> = { 0: [], 1: [], 2: [1, 6], 3: [1, 6, 3, 9], 4: [1, 3, 6, 9, 10] };
const VERDICT: Record<number, [string, Tone]> = { 4: ['slot 5 is 0: definitely not', 'success'], 5: ['both 1: maybe (and cat was added)', 'warning'], 6: ['both 1: maybe, but owl was never added', 'danger'] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const op = OPS[s] ?? null;
  const before = c.pick(SET_AFTER);
  const bits = Array.from({ length: 12 }, (_, i) => (before.includes(i) ? 1 : 0));
  const hl: Record<number, Tone> = {};
  bits.forEach((b, i) => {
    if (b) hl[i] = 'info';
  });
  if (op && !op.add) op.slots.forEach((i) => (hl[i] = bits[i] ? 'accent' : 'success'));
  if (s === 7) hl[6] = 'danger';
  const verdict = VERDICT[s];
  const summary = s >= 8;

  return (
    <>
      <SceneTitle sub="a bit array and a few hash functions">Bloom filter</SceneTitle>

      {op && (
        <>
          <Label x={WX} y={WY} anchor="start" size="lg" mono tone={op.add ? 'info' : 'accent'} weight={650}>{`${op.add ? 'add' : 'check'}("${op.word}")`}</Label>
          <Label x={WX} y={WY + 55} anchor="start" size="sm" mono tone="muted">{`h1 → ${op.slots[0]},  h2 → ${op.slots[1]}`}</Label>
          {op.slots.map((slot, k) => (
            <Travel key={`${s}-${k}`} path={[[WX + 300, WY + 55], [cellX(BX, slot, CELL, GAP), WY + 55], [cellX(BX, slot, CELL, GAP), BY - 42]]} label={`h${k + 1}`} tone={op.add ? 'info' : 'accent'} delay={0.5 + k * 0.4} duration={1.1} absorb />
          ))}
        </>
      )}
      <Label x={940} y={WY} anchor="end" size="xs" tone="faint" show={s >= 1 && s <= 7}>slot numbers illustrative</Label>

      <Cells values={bits} keys={bits.map((_, i) => i)} x={BX} y={BY} cell={CELL} gap={GAP} highlight={hl} label={s === 0 ? '12 bits, all 0' : 'bits'} show={!summary} />
      {/* bits switch on when the hashes arrive */}
      {op?.add &&
        op.slots.map((slot) => (
          <g key={`on${s}${slot}`}>
            <Box x={cellX(BX, slot, CELL, GAP)} y={BY} w={CELL} h={CELL} radius={8} tone="info" fill="surface" delay={1.7} />
            <Box x={cellX(BX, slot, CELL, GAP)} y={BY} w={CELL} h={CELL} radius={8} label="1" mono tone="info" fill="soft" strokeWidth="bold" delay={1.7} />
          </g>
        ))}
      <Label x={500} y={BY + 95} size="sm" tone="muted" show={s === 3} delay={2}>slot 6 was already 1: it is now shared by cat and emu</Label>

      {verdict && (
        <Label x={500} y={BY + 110} size="md" tone={verdict[1]} weight={650} delay={1.8}>{verdict[0]}</Label>
      )}
      <Label x={500} y={BY + 170} size="sm" tone="danger" wrap={820} show={s === 6} delay={2.4}>slot 1 came from cat, slot 9 from dog: a false positive</Label>

      <Label x={WX} y={660} anchor="start" size="sm" tone="muted" show={s >= 1 && s <= 7}>{`added: ${s >= 3 ? 'cat, dog, emu' : s === 2 ? 'cat, dog' : 'cat'}`}</Label>

      {/* step 7: why no deletes */}
      <Label x={WX} y={WY} anchor="start" size="md" tone="ink" show={s === 7}>bits only ever go from 0 to 1</Label>
      <Label x={WX} y={WY + 55} anchor="start" size="sm" tone="success" show={s === 7} delay={0.4}>an added item always finds its bits: no false negatives</Label>
      <Label x={500} y={BY + 110} size="sm" tone="danger" wrap={820} show={s === 7} delay={1}>clearing cat’s bits would clear slot 6, and emu would vanish</Label>

      {/* summary */}
      <Label x={500} y={230} size="md" tone="ink" wrap={860} show={summary}>add: set k bits · check: read k bits</Label>
      <Label x={500} y={310} size="sm" tone="success" wrap={860} show={summary} delay={0.2}>any 0: definitely not (never wrong)</Label>
      <Label x={500} y={370} size="sm" tone="warning" wrap={860} show={summary} delay={0.4}>all 1: maybe (sometimes a false positive)</Label>
      <Label x={500} y={430} size="sm" tone="muted" wrap={860} show={summary} delay={0.6}>fuller array, more false positives; more bits, fewer</Label>
      <Label x={500} y={490} size="sm" tone="muted" wrap={860} show={summary} delay={0.8}>no deletes; a few bits per item instead of the items</Label>
      <Label x={500} y={570} size="sm" tone="info" wrap={860} show={summary} delay={1}>use it to skip a slow lookup when the answer is no</Label>
    </>
  );
}

export default defineChapter({
  title: 'Bits that say maybe',
  steps: [
    { caption: 'A set stores every item. A **Bloom filter** stores only bits: an array of 12 slots, all 0, plus two different hash functions, `h1` and `h2`, that each turn an item into a slot number.', duration: 10000 },
    { caption: '`add("cat")`: `h1` picks slot 1 and `h2` picks slot 6. Both bits are set to 1. The word itself is not stored anywhere.', duration: 8500 },
    { caption: '`add("dog")` sets slots 3 and 9.', duration: 5000 },
    { caption: '`add("emu")` picks slots 6 and 10. Slot 6 is already 1, so emu and cat now **share** it.', duration: 7500 },
    { caption: '`check("fox")` reads slots 3 and 5. Slot 5 is 0. Had fox been added, slot 5 would be 1, so the answer is **definitely not**.', duration: 9000 },
    { caption: '`check("cat")` reads slots 1 and 6: both 1. The filter can only say **maybe**. Here it is right: cat was added.', duration: 8000 },
    {
      caption: '`check("owl")` reads slots 1 and 9: both 1, so **maybe**. But owl was never added. Slot 1 came from cat and slot 9 from dog: a **false positive**.',
      checkpoint: {
        prompt: 'owl was never added. Its slots are 1 and 9. What does the filter answer?',
        options: ['Definitely not', 'Maybe', 'It depends on the order items were added'],
        answer: 1,
        explanation: 'Slot 1 was set by cat and slot 9 by dog. The filter only sees bits, not who set them, so owl looks present: a false positive.',
      },
      duration: 10000,
    },
    { caption: 'The errors go one way only. Bits never turn back to 0, so an added item always finds its bits: **no false negatives**. That is also why you cannot delete: clearing cat’s bits would clear slot 6, and emu would vanish.', duration: 12000 },
    { caption: 'Trade-off: the fuller the bit array, the more false positives; more bits per item means fewer. In return it needs a few bits per item instead of the items. Use it to skip a slow disk or network lookup when the answer is no.', duration: 12000 },
    { caption: 'Interview answer: a Bloom filter is a bit array plus k hash functions. Add sets k bits; check reads them. Any 0 means definitely not; all 1s means maybe, because other items can set the same bits. No false negatives, no deletes.', duration: 11000 },
  ],
  Scene,
});
