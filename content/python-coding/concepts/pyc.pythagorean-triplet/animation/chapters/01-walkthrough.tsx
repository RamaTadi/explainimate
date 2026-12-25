'use client';
import { Box, Cells, CodeBlock, Label, Pointer, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: c squared (the target) info · the pair being tried accent · match success · too big or too slow danger
 */

const CODE = 'def has_triplet(nums):\n    sq = sorted(x * x for x in nums)\n    for c in range(len(sq) - 1, 1, -1):\n        lo, hi = 0, c - 1\n        while lo < hi:\n            total = sq[lo] + sq[hi]\n            if total == sq[c]:\n                return True\n            if total < sq[c]:\n                lo += 1\n            else:\n                hi -= 1\n    return False';
const NUMS = [8, 11, 4, 10, 6];
const SQ = [16, 36, 64, 100, 121];
const ROOT = [4, 6, 8, 10, 11];
const X = 60;
const Y = 632;
const CELL = 88;
const PX = 830;
/** Steps 2..6: [c, lo, hi]. */
const TRY: Record<number, [number, number, number]> = { 2: [4, 0, 3], 3: [4, 1, 3], 4: [4, 1, 2], 5: [3, 0, 2], 6: [3, 1, 2] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const [ci, lo, hi] = c.pick(TRY);
  const running = c.during(2, 6);
  const match = s >= 6;
  const total = SQ[lo]! + SQ[hi]!;
  const target = SQ[ci]!;
  const verdict = total === target ? 'equal: found!' : total < target ? 'too small: lo moves right' : 'too big: hi moves left';
  const vTone: Tone = total === target ? 'success' : total < target ? 'accent' : 'danger';
  const pair: Tone = match ? 'success' : 'accent';
  const at = (i: number) => cellX(X, i, CELL);

  return (
    <>
      <SceneTitle sub="do three numbers satisfy a² + b² = c²?">Find a Pythagorean triplet</SceneTitle>
      <CodeBlock x={40} y={125} w={625} lineH={29} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3, 4, 6, 9, 10], 3: [6, 11, 12], 4: [6, 9, 10], 5: [3, 4, 6, 9, 10], 6: [6, 7, 8], 7: [] })} highlightTone={s === 6 ? 'success' : 'accent'} />

      <Cells values={NUMS} x={X} y={Y} cell={CELL} label="nums" indices={false} show={s === 0} />
      <Cells values={SQ} x={X} y={Y} cell={CELL} label="sq = squares, sorted" indices={false} show={s >= 1} stagger={s === 1 ? 0.25 : 0} highlight={s >= 2 ? { [ci]: 'info', [lo]: pair, [hi]: pair } : {}} dim={c.during(5, 6) ? [4] : []} />
      {ROOT.map((r, i) => (
        <Label key={r} x={at(i)} y={Y + 66} size="xs" mono tone="faint" show={s === 1 || s >= 7} delay={s === 1 ? 0.4 + i * 0.25 : 0}>{`${r}²`}</Label>
      ))}
      <Pointer x={at(lo)} y={Y + 50} label="lo" length={24} show={running} tone={pair} />
      <Pointer x={at(hi)} y={Y + 50} label="hi" length={24} show={running} tone={pair} />
      <Pointer x={at(ci)} y={Y + 50} label="c" length={24} show={running} tone="info" />

      <Label x={PX} y={150} size="sm" mono tone="muted" show={running}>sq[c]</Label>
      <Box key={`c${ci}`} x={PX} y={200} w={130} h={62} label={String(target)} mono tone="info" fill="soft" show={running} />
      <Label x={PX} y={275} size="sm" mono tone="muted" show={running}>sq[lo] + sq[hi]</Label>
      <Box key={`t${s}`} x={PX} y={328} w={280} h={62} label={`${SQ[lo]} + ${SQ[hi]} = ${total}`} mono tone={vTone} fill="soft" show={running} delay={1.4} glow={s === 6} glowTone="success" />
      <Label key={`v${s}`} x={PX} y={400} size="sm" weight={650} tone={vTone} wrap={300} show={running} delay={1.9}>{verdict}</Label>
      {running && <Travel key={`l${s}`} path={[[at(lo), Y - 62], [PX - 70, Y - 62], [PX - 70, 328]]} label={String(SQ[lo])} tone={pair} delay={0.6} duration={0.9} absorb />}
      {running && <Travel key={`h${s}`} path={[[at(hi), Y - 62], [PX + 10, Y - 62], [PX + 10, 328]]} label={String(SQ[hi])} tone={pair} delay={0.6} duration={0.9} absorb />}

      <Box x={PX} y={210} w={280} h={70} label="6² + 8² = 10²" mono tone="success" fill="soft" show={s >= 7} />
      <Label x={PX} y={290} size="md" mono tone="success" weight={650} show={s >= 7}>True</Label>
      <Label x={PX} y={375} size="sm" tone="danger" wrap={290} show={s === 7} delay={0.5}>three nested loops: O(n³)</Label>
      <Label x={PX} y={455} size="sm" tone="success" wrap={290} show={s === 7} delay={0.9}>two pointers per c: O(n²)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Check whether a list contains a Pythagorean triplet',
  steps: [
    { caption: 'Do any three of these numbers satisfy **a² + b² = c²**? Such a group is called a Pythagorean triplet.', duration: 6500 },
    { caption: 'Square every number, then sort the squares. Now the question is simpler: do two of them **add up to a third**?', duration: 7500 },
    { caption: 'Take the largest square, 121, as c². Put `lo` on the smallest square and `hi` on the largest one below c². 16 + 100 = 116 is **too small**, so we need a bigger number: `lo` will move right.', duration: 12000 },
    { caption: '36 + 100 = 136 is **too big**. Only a smaller number can help, so `hi` will move left.', duration: 7500 },
    { caption: '36 + 64 = 100 is too small. Moving `lo` right makes it meet `hi`, so no pair adds up to 121. Next c.', duration: 8500 },
    { caption: 'Now c² is 100, and the search starts again on the squares below it. 16 + 64 = 80 is too small: `lo` will move right.', duration: 8500 },
    {
      caption: '36 + 64 = **100**, exactly c². The function returns `True`.',
      duration: 7000,
      checkpoint: {
        prompt: 'c² is 100, and lo moves from 16 to 36 while hi stays on 64. What happens?',
        options: ['Too small, lo moves again', 'Equal: a triplet is found', 'Too big, hi moves left'],
        answer: 1,
        explanation: '36 + 64 = 100, which is c². In the original numbers: 6² + 8² = 10².',
      },
    },
    { caption: 'In the interview: sort the squares, fix the largest as c², and close in with **two pointers**. That is O(n²) for n numbers, while trying every group of three is O(n³).', duration: 10000 },
  ],
  Scene,
});
