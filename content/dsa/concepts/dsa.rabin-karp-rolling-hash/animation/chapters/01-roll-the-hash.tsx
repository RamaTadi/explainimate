'use client';
import { Box, Cells, Highlight, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   text digits ink · the current window accent · the pattern and its hash info
 *   the digit leaving the window danger, the digit entering success
 *   a hash match that still needs checking warning · a confirmed match success · a spurious hit danger
 */

const TEXT = '31415926'.split('');
const HASHES = [6, 9, 8, 5, 9]; // window value % 11, computed with python
const TX = 150;
const CELL = 72;
const GAP = 6;
const TY = 250;
const HY = 400;
const cx = (i: number) => cellX(TX, i, CELL, GAP);
const winX = (w: number) => cx(w + 1);

interface State {
  win: number | null;
  shown: number; // how many window hashes are computed
  verdict?: { text: string; tone: Tone };
  roll?: boolean;
}
const STATES: Record<number, State> = {
  0: { win: null, shown: 0 },
  1: { win: 0, shown: 1, verdict: { text: '314 % 11 = 6 ≠ 9: skip, no character checks', tone: 'muted' } },
  2: { win: 1, shown: 2, roll: true, verdict: { text: '141 % 11 = 9 = pattern hash!', tone: 'warning' } },
  3: { win: 1, shown: 2, verdict: { text: 'compare characters: 141 ≠ 592, a spurious hit', tone: 'danger' } },
  4: { win: 3, shown: 4, verdict: { text: '415 → 8, 159 → 5: no match, keep rolling', tone: 'muted' } },
  5: { win: 4, shown: 5, verdict: { text: 'hash 9 = 9, characters 592 = 592: match at index 4', tone: 'success' } },
  6: { win: 4, shown: 5 },
  7: { win: 4, shown: 5 },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  const st = c.pick(STATES);
  const winTone: Tone = s === 3 ? 'danger' : s === 5 ? 'success' : s === 2 ? 'warning' : 'accent';
  const hashHl: Record<number, Tone> = {};
  HASHES.slice(0, st.shown).forEach((h, k) => (hashHl[k] = h === 9 ? (k === 1 ? 'danger' : 'success') : 'faint'));
  if (s === 2) hashHl[1] = 'warning';

  return (
    <>
      <SceneTitle sub="compare numbers, and only check characters when the numbers agree">Rabin-Karp: rolling hash</SceneTitle>

      {!card && (
        <>
          {st.win !== null && <Highlight x={winX(st.win)} y={TY} w={3 * (CELL + GAP) + 8} h={CELL + 22} tone={winTone} />}
          <Label x={TX - 24} y={TY} anchor="end" size="sm" mono tone="muted">text</Label>
          <Cells values={TEXT} x={TX} y={TY} cell={CELL} gap={GAP} />

          <Box x={880} y={TY} w={170} h={110} label="592" sub="pattern" mono tone="info" fill="soft" />
          <Label x={880} y={TY + 90} size="sm" mono tone="info">hash = 9</Label>
          <Label x={880} y={TY + 125} size="xs" tone="faint">592 % 11</Label>

          {/* window hashes, one per start position */}
          <Label x={TX - 24} y={HY} anchor="end" size="sm" mono tone="muted" show={st.shown > 0}>hash</Label>
          <Cells values={HASHES.slice(0, st.shown)} keys={HASHES.slice(0, st.shown).map((_, k) => `h${k}`)} x={TX} y={HY} cell={CELL} gap={GAP} highlight={hashHl} indices={false} show={st.shown > 0} />

          {/* rolling from 314 to 141 */}
          {st.roll && (
            <>
              <Travel key="out3" path={[[cx(0), TY], [cx(0), 520]]} label="3" tone="danger" duration={1} delay={0.3} absorb />
              <Travel key="in1" path={[[cx(3), TY], [cx(3), 520]]} label="1" tone="success" duration={1} delay={0.9} absorb />
              <Label x={430} y={540} size="sm" mono tone="ink" delay={1.6}>(314 − 3·100) · 10 + 1 = 141</Label>
              <Label x={430} y={590} size="xs" tone="muted" wrap={600} delay={1.9}>drop the left digit, shift, add the right digit: O(1)</Label>
            </>
          )}

          {st.verdict && (
            <Label x={500} y={s === 2 ? 660 : 560} size="sm" tone={st.verdict.tone} weight={650} wrap={860} delay={s === 2 ? 2.3 : 0.5}>
              {st.verdict.text}
            </Label>
          )}
          <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.3}>
            checking every window character by character costs O(m) each
          </Label>
          <Label x={500} y={560} size="sm" tone="ink" wrap={860} show={s === 6}>
            each roll O(1): O(n + m) on average
          </Label>
          <Label x={500} y={620} size="sm" tone="danger" wrap={860} show={s === 6} delay={0.6}>
            many collisions → a character check per window: O(n·m) worst case
          </Label>
          <Label x={500} y={560} size="sm" tone="info" wrap={860} show={s === 7}>
            KMP: O(n + m) guaranteed, no hashing
          </Label>
          <Label x={500} y={620} size="sm" tone="accent" wrap={860} show={s === 7} delay={0.5}>
            Rabin-Karp: simpler, and many same-length patterns at once via a set of hashes
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={260} size="md" weight={650}>compare hashes, confirm with characters</Label>
          <Label x={500} y={330} size="sm" tone="accent" wrap={880}>rolling hash: drop the left char, shift, add the right char</Label>
          <Label x={500} y={390} size="sm" tone="warning" wrap={880}>equal hashes can be a collision: always verify</Label>
          <Label x={500} y={450} size="sm" tone="success">average O(n + m) · worst O(n·m)</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={820}>real code: ord(c), base 256, a large prime modulus</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Roll the hash',
  steps: [
    { caption: 'Find `592` in `31415926`. Comparing the pattern with every window costs O(m) per window. **Rabin-Karp** compares a **hash** instead, one number per window. With digits, the hash here is the window\'s value modulo 11; the pattern\'s is 9.', duration: 12000 },
    { caption: 'First window `314`: its hash is 314 % 11 = 6. That is not 9, so it cannot be the pattern. Skip it without looking at a single character.', duration: 9000 },
    { caption: 'Slide one place. Do not recompute from scratch: **roll** the hash. Remove the leaving 3 (subtract 300), shift (times 10), add the entering 1. That is O(1). The new window `141` hashes to **9**, the same as the pattern.', duration: 13000 },
    {
      caption: 'But `141` is not `592`. Two different strings can share a hash: a **collision**, here a **spurious hit**. That is why every hash match is confirmed by comparing the characters.',
      duration: 10500,
      checkpoint: {
        prompt: 'The window 141 has hash 9, the same as the pattern 592. What should the algorithm do?',
        options: ['Report a match at index 1', 'Compare the characters to confirm', 'Skip it: equal hashes are always wrong'],
        answer: 1,
        explanation: 'Equal hashes are necessary but not sufficient. Comparing the characters shows 141 ≠ 592, so it is a collision, not a match.',
      },
    },
    { caption: 'Keep rolling: `415` hashes to 8 and `159` to 5. Neither equals 9, so both are skipped instantly.', duration: 7500 },
    { caption: '`592` hashes to 9. Compare the characters: they match. The pattern is at **index 4**.', duration: 8000 },
    { caption: 'Cost: each roll is O(1), so the search is **O(n + m) on average**. But if collisions were frequent, every window would need a character check: **O(n·m)** worst case. Real code uses a large prime modulus to keep collisions rare.', duration: 12000 },
    { caption: '**Rabin-Karp vs KMP**: KMP guarantees O(n + m) and never hashes. Rabin-Karp is simpler and can search for **many patterns of the same length** at once by keeping their hashes in a set.', duration: 10500 },
    { caption: 'Interview answer: Rabin-Karp compares a rolling hash of each text window with the pattern\'s hash, updating it in O(1) per slide, and verifies characters only on a hash match. Average O(n + m); collisions can push it to O(n·m).', duration: 11500 },
  ],
  Scene,
});
