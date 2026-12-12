'use client';
import { Cells, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   text and pattern characters ink · matched characters success · the mismatch danger
 *   the overlap (end of the match = start of the pattern) warning · the failure table accent
 */

const TEXT = 'ABABABC'.split('');
const PAT = 'ABABC'.split('');
const LPS = [0, 0, 1, 2, 0];
const TX = 150;
const CELL = 72;
const GAP = 6;
const TY = 235;
const PY = 360;
const cx = (i: number) => cellX(TX, i, CELL, GAP);

interface State {
  start: number;
  i: number | null;
  j: number | null;
  text: Record<number, Tone>;
  pat: Record<number, Tone>;
  iBack?: boolean;
}
const ok = (from: number, to: number): Record<number, Tone> => Object.fromEntries(Array.from({ length: to - from }, (_, k) => [from + k, 'success' as Tone]));

const STATES: Record<number, State> = {
  0: { start: 0, i: null, j: null, text: {}, pat: {} },
  1: { start: 0, i: 4, j: 4, text: { ...ok(0, 4), 4: 'danger' }, pat: { ...ok(0, 4), 4: 'danger' } },
  2: { start: 1, i: 1, j: 0, text: { 1: 'danger' }, pat: { 0: 'danger' }, iBack: true },
  3: { start: 0, i: 4, j: 4, text: { 0: 'success', 1: 'success', 2: 'warning', 3: 'warning', 4: 'danger' }, pat: { 0: 'warning', 1: 'warning', 2: 'success', 3: 'success', 4: 'danger' } },
  4: { start: 0, i: 4, j: 4, text: { 0: 'success', 1: 'success', 2: 'warning', 3: 'warning', 4: 'danger' }, pat: { 0: 'warning', 1: 'warning', 2: 'success', 3: 'success', 4: 'danger' } },
  5: { start: 2, i: 4, j: 2, text: { 2: 'warning', 3: 'warning', 4: 'success' }, pat: { 0: 'warning', 1: 'warning', 2: 'success' } },
  6: { start: 2, i: 6, j: 5, text: ok(2, 7), pat: ok(0, 5) },
  7: { start: 2, i: 6, j: 5, text: ok(2, 7), pat: ok(0, 5) },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  const st = c.pick(STATES);
  const tableOn = s >= 4 && s <= 7;

  return (
    <>
      <SceneTitle sub="on a mismatch, slide the pattern; never re-read the text">KMP string matching</SceneTitle>

      {!card && (
        <>
          <Label x={TX - 24} y={TY} anchor="end" size="sm" mono tone="muted">text</Label>
          <Cells values={TEXT} x={TX} y={TY} cell={CELL} gap={GAP} highlight={st.text} />
          <Label x={cx(st.start) - CELL / 2 - 24} y={PY} anchor="end" size="sm" mono tone="muted">pattern</Label>
          <Cells values={PAT} keys={PAT.map((_, k) => `p${k}`)} x={TX + st.start * (CELL + GAP)} y={PY} cell={CELL} gap={GAP} highlight={st.pat} indices={false} />

          {st.i !== null && <Pointer key="i" x={cx(st.i)} y={TY - CELL / 2 - 8} dir="down" label="i" tone={st.iBack ? 'danger' : 'accent'} length={30} />}
          {st.j !== null && <Pointer key="j" x={cx(st.start + st.j)} y={PY + CELL / 2 + 8} dir="up" label={`j = ${st.j}`} tone="accent" length={30} />}

          <Label x={500} y={520} size="sm" tone="muted" wrap={820} show={s === 0} delay={0.3}>
            naive: try every start, compare up to m characters each time: O(n·m)
          </Label>
          <Label x={500} y={530} size="sm" tone="danger" wrap={820} show={s === 1} delay={0.5}>
            ABAB matched, then text A meets pattern C
          </Label>
          <Label x={500} y={530} size="sm" tone="danger" wrap={820} show={s === 2} delay={0.4}>
            naive restarts one place right: i jumps back and re-reads text it has seen
          </Label>
          <Label x={500} y={530} size="sm" tone="warning" wrap={820} show={s === 3} delay={0.4}>
            ABAB ends with AB, and the pattern starts with AB
          </Label>

          {/* the failure table */}
          {tableOn && (
            <>
              <Label x={TX + 520} y={545} anchor="start" size="sm" mono tone="muted">pattern</Label>
              <Cells values={PAT} keys={PAT.map((_, k) => `fp${k}`)} x={TX + 120} y={545} cell={56} gap={GAP} indices={false} highlight={s === 4 ? { 0: 'warning', 1: 'warning', 2: 'warning', 3: 'warning' } : {}} />
              <Label x={TX + 520} y={620} anchor="start" size="sm" mono tone="accent">failure table</Label>
              <Cells values={LPS} keys={LPS.map((_, k) => `fl${k}`)} x={TX + 120} y={620} cell={56} gap={GAP} highlight={s === 4 || s === 5 ? { 3: 'accent' } : {}} />
            </>
          )}
          <Label x={500} y={712} size="sm" tone="accent" wrap={860} show={s === 4} delay={0.6}>
            table[3] = 2: the prefix ABAB has an overlap of length 2 (AB)
          </Label>
          <Label x={500} y={712} size="sm" tone="success" wrap={860} show={s === 5} delay={0.6}>
            j = table[3] = 2: AB is already matched, i stays put
          </Label>
          <Label x={500} y={712} size="sm" tone="success" wrap={860} show={s === 6} delay={0.4}>
            match found at index 2
          </Label>
          <Label x={500} y={712} size="sm" tone="ink" wrap={860} show={s === 7}>
            i only moves forward: O(n) search + O(m) table = O(n + m)
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={260} size="md" weight={650}>KMP: slide, don&apos;t restart</Label>
          <Label x={500} y={330} size="sm" tone="accent" wrap={880}>failure table: longest proper prefix that is also a suffix</Label>
          <Label x={500} y={390} size="sm" mono tone="warning">mismatch: j = table[j - 1], i stays</Label>
          <Label x={500} y={450} size="sm" tone="success">the text pointer never moves back</Label>
          <Label x={500} y={530} size="sm" tone="muted" wrap={820}>O(n + m) vs naive O(n·m)</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: "Slide, don't restart",
  steps: [
    { caption: 'Find the pattern `ABABC` in the text `ABABABC`. The naive way tries every start position and compares character by character: up to m comparisons at each of n starts, **O(n·m)**.', duration: 10000 },
    { caption: 'At start 0, `A`, `B`, `A`, `B` match. Then the text\'s `A` meets the pattern\'s `C`: a **mismatch**.', duration: 8000 },
    { caption: 'The naive method moves the pattern one place right and starts over from its first character. The text pointer `i` jumps **back** and re-reads characters it has already seen.', duration: 9500 },
    { caption: 'But we know what we just read: `ABAB`. Its last two characters, `AB`, are exactly how the pattern **starts**. Those two characters are already a partial match.', duration: 9500 },
    { caption: 'The **failure table** records this for every prefix of the pattern: the length of the longest **proper prefix** (shorter than the whole) that is also a suffix. For `ABAB` that is 2, the shared `AB`.', duration: 11000 },
    {
      caption: 'So on the mismatch, set `j` to table[3] = 2: slide the pattern so its `AB` sits over the text\'s `AB`, and compare pattern position 2 with the **same** text character. `A` = `A`: a match, and `i` never moved back.',
      duration: 12500,
      checkpoint: {
        prompt: 'Mismatch after matching ABAB (j = 4). The table says 2 for ABAB. Where does the comparison continue?',
        options: ['Pattern position 2 against the same text character', 'Pattern position 0 against the next text character', 'Back at text index 1, from the start of the pattern'],
        answer: 0,
        explanation: 'The last two text characters already match the pattern\'s first two, so j becomes 2 and i stays where it was.',
      },
    },
    { caption: 'Keep going: `B` matches, then `C` matches. `j` reaches 5, the pattern length: **found at index 2**.', duration: 8000 },
    { caption: 'Why it is fast: `i` only ever moves forward, and each fallback shrinks `j`, which can only shrink as much as it grew. The search is **O(n)**; building the table, by matching the pattern against itself, is **O(m)**.', duration: 11500 },
    { caption: 'Interview answer: KMP precomputes, for each prefix of the pattern, the longest proper prefix that is also a suffix. On a mismatch it slides the pattern to that length instead of restarting, so the text pointer never goes back: O(n + m).', duration: 11500 },
  ],
  Scene,
});
