'use client';
import { Box, Cells, CodeBlock, Label, Pointer, SceneTitle, Table, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the range [lo, hi] where the target can still be  info (lo / hi pointers)
 *   the middle item being compared                    accent
 *   dropped half                                      dimmed
 *   found                                             success
 *   the unsorted mistake                              danger
 */

const SORTED = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
const UNSORTED = [38, 2, 91, 23, 5, 72, 16, 12, 56, 8];
const TARGET = 23;
const CODE = `def binary_search(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        elif a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`;

const AX = 150;
const AY = 250;
const CELL = 64;
const GAP = 6;
const cx = (i: number) => cellX(AX, i, CELL, GAP);

type St = { lo: number; hi: number; mid?: number; lines: number[]; note: string; noteTone: Tone; checks: number };
const ST: Record<number, St> = {
  0: { lo: 0, hi: 9, lines: [2], note: 'the target can only be in a[lo..hi]', noteTone: 'info', checks: 0 },
  1: { lo: 0, hi: 9, mid: 4, lines: [4, 7], note: 'a[4] = 16 < 23: the target is to the right', noteTone: 'accent', checks: 1 },
  2: { lo: 5, hi: 9, mid: 4, lines: [8], note: 'drop the left half: lo = mid + 1 = 5', noteTone: 'info', checks: 1 },
  3: { lo: 5, hi: 9, mid: 7, lines: [4], note: 'mid = (5 + 9) // 2 = 7, a[7] = 56', noteTone: 'accent', checks: 2 },
  4: { lo: 5, hi: 6, mid: 7, lines: [9, 10], note: '56 > 23: drop the right half, hi = mid - 1 = 6', noteTone: 'info', checks: 2 },
  5: { lo: 5, hi: 6, mid: 5, lines: [4, 5, 6], note: 'mid = 5, a[5] = 23: found after 3 checks (linear search: 6)', noteTone: 'success', checks: 3 },
  6: { lo: 5, hi: 9, mid: 4, lines: [7, 8], note: 'unsorted: a[4] = 5 < 23, so the left half is dropped, and 23 was in it', noteTone: 'danger', checks: 1 },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = s <= 6 ? ST[s]! : undefined;
  const unsorted = s === 6;
  const a = unsorted ? UNSORTED : SORTED;

  const hl: Record<number, Tone> = {};
  const dim: number[] = [];
  if (st) {
    a.forEach((_, i) => {
      if ((i < st.lo || i > st.hi) && !(unsorted && a[i] === TARGET)) dim.push(i);
    });
    if (st.mid !== undefined) hl[st.mid] = s === 5 ? 'success' : 'accent';
    if (unsorted) hl[UNSORTED.indexOf(TARGET)] = 'danger';
  }

  return (
    <>
      <SceneTitle sub="check the middle, throw away the half that cannot hold the target">Binary search</SceneTitle>

      <Cells values={a} keys={a.map((v) => `${unsorted ? 'u' : 's'}${v}`)} x={AX} y={AY} cell={CELL} gap={GAP} highlight={hl} dim={dim} show={s <= 6} />
      <Label x={AX - 20} y={AY} anchor="end" size="sm" mono tone="muted" show={s <= 6}>{unsorted ? 'unsorted' : 'a'}</Label>
      <Label x={AX + 360} y={170} anchor="start" size="sm" mono tone="muted" show={s <= 6}>{`target = ${TARGET}`}</Label>

      {st?.mid !== undefined && <Pointer key="mid" x={cx(st.mid)} y={AY - 40} dir="down" label="mid" tone="accent" length={30} />}
      {st && <Pointer key="lo" x={cx(st.lo)} y={AY + 62} dir="up" label="lo" tone="info" length={34} />}
      {st && <Pointer key="hi" x={cx(st.hi)} y={AY + 62} dir="up" label="hi" tone="info" length={34} />}

      <CodeBlock x={20} y={378} w={560} lineH={31} code={CODE} highlight={st?.lines ?? []} show={s <= 6} />

      {st && (
        <>
          <Label x={610} y={420} anchor="start" size="md" mono tone="info">{`lo = ${st.lo}   hi = ${st.hi}`}</Label>
          <Label key={`n${s}`} x={610} y={540} anchor="start" size="sm" tone={st.noteTone} wrap={360} delay={0.3}>{st.note}</Label>
          <Label x={610} y={680} anchor="start" size="sm" mono tone="muted">{`checks: ${st.checks}`}</Label>
        </>
      )}
      <Label x={610} y={720} anchor="start" size="sm" tone="danger" show={unsorted} delay={1.2}>returns -1: wrong!</Label>

      {/* cost */}
      <Label x={500} y={190} size="md" mono tone="accent" show={s >= 7}>10 → 5 → 2 → 1</Label>
      <Label x={500} y={240} size="sm" tone="muted" show={s >= 7}>each check halves the range: about log₂ n checks</Label>
      <Table
        x={210}
        y={300}
        colW={[300, 280]}
        rowH={56}
        columns={['items n', 'checks at most']}
        rows={[
          ['10', '4'],
          ['1,000', '10'],
          ['1,000,000', '20'],
          ['1,000,000,000', '30'],
        ]}
        highlightRows={{ 2: 'accent' }}
        show={s >= 7}
        stagger={0.25}
      />
      <Box x={500} y={640} w={820} h={84} label="O(log n) time, O(1) extra space; needs sorted data" labelSize="sm" tone="success" fill="soft" show={s >= 8} />
    </>
  );
}

export default defineChapter({
  title: 'Halve the range',
  steps: [
    { caption: 'A **sorted** array of 10 numbers, and we want 23. Linear search might check every item. **Binary search** keeps two indices, `lo` and `hi`: the range where the target could still be. At first that is the whole array.', duration: 11000 },
    { caption: 'Check the **middle**: mid = (0 + 9) // 2 = 4, and a[4] is 16. 16 is smaller than 23. Because the array is sorted, every item to the left of 16 is smaller too.', duration: 10000 },
    { caption: 'So the whole left half can go in one move: lo = mid + 1 = 5. One check removed five items.', duration: 7500 },
    { caption: 'Check the middle of what is left: mid = (5 + 9) // 2 = 7, and a[7] is 56.', duration: 6500 },
    {
      caption: '56 is **bigger** than 23, so 23 must be to its left. Drop the right half: hi = mid - 1 = 6. Only two items remain.',
      duration: 8000,
      checkpoint: { prompt: 'a[7] = 56 and the target is 23. Which part is thrown away?', options: ['The left part, so lo moves', 'The right part, so hi = 6', 'Nothing yet'], answer: 1, explanation: 'Everything from 56 rightwards is at least 56, so it cannot be 23: hi becomes mid - 1 = 6.' },
    },
    { caption: 'mid = (5 + 6) // 2 = 5, and a[5] is **23**: found, after **3 checks**. Linear search would have needed 6.', duration: 8000 },
    { caption: 'Why must the array be sorted? Run the same steps on an unsorted array. The middle is 5, smaller than 23, so the left half is dropped, but 23 was in it. The search ends with -1: a **wrong answer**.', duration: 11000 },
    { caption: 'Each check halves the range: 10, 5, 2, 1. Halving n down to one item takes about log₂ n steps, so a million items need at most **20 checks**, a billion only 30.', duration: 10000 },
    { caption: 'Interview answer: binary search keeps a range [lo, hi], compares the target with the middle, and discards the half that cannot contain it. O(log n) time and O(1) space, and it needs sorted data, because discarding a half is only safe when the order says the target is not there.', duration: 13000 },
  ],
  Scene,
});
