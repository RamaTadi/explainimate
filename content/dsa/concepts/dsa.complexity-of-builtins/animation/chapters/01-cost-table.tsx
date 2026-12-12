'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson (colour = cost class):
 *   O(1) success · O(log n) info · O(n) danger · not a normal operation faint
 *   the row or column being discussed accent (outline)
 */

const ROWS = ['read one item', 'add', 'add at front', 'remove last / min', 'remove front', 'remove value x', 'x in …'];
const COLS = ['list', 'set / dict', 'heap'];
// cost per row, per column
const COST: string[][] = [
  ['O(1)', 'O(1)', 'O(1)'],
  ['O(1)*', 'O(1)', 'O(log n)'],
  ['O(n)', '—', '—'],
  ['O(1)', '—', 'O(log n)'],
  ['O(n)', '—', '—'],
  ['O(n)', 'O(1)', 'O(n)'],
  ['O(n)', 'O(1)', 'O(n)'],
];
const CALL: string[][] = [
  ['a[i]', 'd[k]', 'h[0]'],
  ['append', 'add', 'heappush'],
  ['insert(0, x)', '', ''],
  ['pop()', '', 'heappop'],
  ['pop(0)', '', ''],
  ['remove(x)', 'remove(x)', 'search'],
  ['scan', 'hash', 'scan'],
];

const toneOf = (cost: string): Tone => (cost.startsWith('O(1)') ? 'success' : cost === 'O(log n)' ? 'info' : cost === 'O(n)' ? 'danger' : 'faint');

const LX = 60;
const colX = (j: number) => 450 + j * 190;
const rowY = (i: number) => 220 + i * 62;
const CW = 176;
const CH = 52;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  // how many columns are filled in
  const filled = c.pick({ 0: 0, 1: 1, 2: 2, 3: 3 });
  const focusRow = c.pick<number[]>({ 0: [], 4: [], 5: [6], 6: [2, 4], 7: [] });
  const focusCol = s >= 1 && s <= 3 ? s - 1 : -1;

  return (
    <>
      <SceneTitle sub="colour = cost: green O(1), blue O(log n), red O(n)">Cost of built-in operations (Python)</SceneTitle>

      {!card && (
        <>
          {COLS.map((name, j) => (
            <Label key={`h${j}`} x={colX(j)} y={170} size="sm" mono weight={650} tone={focusCol === j ? 'accent' : 'ink'}>{name}</Label>
          ))}
          {ROWS.map((r, i) => (
            <Label key={`r${i}`} x={LX} y={rowY(i)} anchor="start" size="sm" tone={focusRow.includes(i) ? 'accent' : 'muted'}>{r}</Label>
          ))}

          {ROWS.map((_, i) =>
            COLS.map((__, j) => {
              const cost = COST[i]![j]!;
              const t = toneOf(cost);
              const on = focusRow.includes(i) || focusCol === j;
              const dim = (focusRow.length > 0 && !focusRow.includes(i)) || (focusCol >= 0 && focusCol !== j);
              return (
                <Box
                  key={`c${i}-${j}`}
                  x={colX(j)}
                  y={rowY(i)}
                  w={CW}
                  h={CH}
                  label={cost}
                  sub={on ? CALL[i]![j] || undefined : undefined}
                  mono
                  labelSize="sm"
                  tone={t}
                  fill={t === 'faint' ? 'none' : 'soft'}
                  show={j < filled}
                  delay={i * 0.12}
                  opacity={dim ? 0.3 : 1}
                  glow={s === 5 && i === 6 && j !== 2}
                  glowTone={t}
                />
              );
            }),
          )}

          <Label x={500} y={680} size="sm" tone="ink" wrap={860} show={s === 0}>which of these is fast? a hidden O(n) inside a loop makes the loop O(n²)</Label>
          <Label x={500} y={680} size="sm" tone="ink" wrap={860} show={s === 1}>dynamic array: the end is cheap, the front shifts everything, 'in' scans · * amortized</Label>
          <Label x={500} y={680} size="sm" tone="ink" wrap={860} show={s === 2}>hash table: jump to one bucket · average cost</Label>
          <Label x={500} y={680} size="sm" tone="ink" wrap={860} show={s === 3}>heap: smallest at h[0]; push/pop repair one root-to-leaf path</Label>
          <Label x={500} y={680} size="sm" mono tone="danger" show={s === 4}>for x in data: if x not in seen  →  ?</Label>
          <Label x={500} y={680} size="sm" mono tone="success" show={s === 5}>seen = set() → each check O(1), loop O(n)</Label>
          <Label x={500} y={680} size="sm" tone="ink" wrap={860} show={s === 6}>many front operations? use a deque (double-ended queue): O(1) at both ends</Label>
          <Label x={500} y={680} size="sm" tone="ink" wrap={860} show={s === 7}>pick the structure by the operation you repeat most</Label>
        </>
      )}

      {card && (
        <>
          <Box x={500} y={280} w={800} h={90} tone="danger" fill="soft" label="list: O(1) at the end, O(n) at the front and for in" labelSize="sm" />
          <Box x={500} y={390} w={800} h={90} tone="success" fill="soft" label="set / dict: O(1) average add, remove, in" labelSize="sm" delay={0.3} />
          <Box x={500} y={500} w={800} h={90} tone="info" fill="soft" label="heap: O(log n) push and pop, O(1) peek at the minimum" labelSize="sm" delay={0.6} />
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'The cost table',
  steps: [
    { caption: 'Every built-in operation has a fixed cost. Here are the ones you use daily, for a Python **list**, a **set** or **dict**, and a **heap** (the `heapq` module). Colour shows the cost: green O(1), blue O(log n), red O(n).', duration: 11000 },
    { caption: 'A **list** is a dynamic array, items side by side. Reading `a[i]`, `append` (O(1) amortized, marked *) and `pop()` touch only one spot. Anything at the **front** shifts every item, and `x in a` checks items one by one: O(n).', duration: 13000 },
    { caption: 'A **set** or **dict** is a hash table. The key\'s hash points to the one bucket where it can be, so add, remove and `in` are O(1) on average. Front and back mean nothing here, so those rows are blank.', duration: 12000 },
    { caption: 'A **heap** keeps the smallest item at `h[0]`: reading it is O(1). `heappush` and `heappop` repair the order along one root-to-leaf path, O(log n). Finding any other value means scanning: O(n).', duration: 12000 },
    { caption: 'A common trap: `if x not in seen` inside a loop over n items, with `seen` a list. What does the whole loop cost?', duration: 7000 },
    {
      caption: '`x in list` is O(n), so the loop is **O(n²)**. Make `seen` a set: each check becomes O(1) and the loop O(n). Same code shape, very different cost.',
      duration: 10000,
      checkpoint: { prompt: 'The loop checks `x not in seen` n times, and seen is a list. Total cost?', options: ['O(n)', 'O(n log n)', 'O(n²)'], answer: 2, explanation: 'Each `in` on a list scans up to n items, and it runs n times. With a set each check is O(1) on average, so the loop is O(n).' },
    },
    { caption: '`list.insert(0, x)` and `pop(0)` are O(n) because of the shift. If a queue needs many front operations, a **deque** (double-ended queue) does them in O(1).', duration: 9500 },
    { caption: 'The rule: choose the structure by the operation you repeat most. Membership: set. Key lookup: dict. Repeated smallest: heap. Index and end: list.', duration: 9000 },
    { caption: 'Interview answer: list is O(1) by index and at the end, O(n) at the front and for `in`. Set and dict are O(1) on average for add, remove and lookup. A heap is O(log n) for push and pop and O(1) to peek at the minimum.', duration: 12000 },
  ],
  Scene,
});
