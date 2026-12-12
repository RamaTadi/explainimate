'use client';
import { Box, CodeBlock, Counter, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   board squares ink · queens accent · the row being tried info
 *   attacked squares danger · the finished solution success
 */

const CODE = `def place(row):
    if row == n:
        return True
    for col in range(n):
        if not safe(row, col):
            continue  # prune
        cols.append(col)  # choose
        if place(row + 1):
            return True
        cols.pop()  # un-choose
    return False  # back up`;

const N = 4;
const CELL = 92;
const BX = 50;
const BY = 170;

interface Frame {
  cols: number[];
  marks: number[]; // rows whose attacked squares are shown (attacked by queens above them)
  row: number | null; // the row being tried, outlined
  hl: number[];
  placed: number; // queens placed so far, counted from the real search
  note?: string;
  noteTone?: Tone;
}
const FRAMES: Frame[] = [
  { cols: [], marks: [], row: 0, hl: [], placed: 0 },
  { cols: [0], marks: [1, 2, 3], row: null, hl: [7, 8], placed: 1 },
  { cols: [0, 2], marks: [1], row: 1, hl: [5, 6, 7], placed: 2, note: 'row 1: columns 0 and 1 attacked → column 2' },
  { cols: [0, 2], marks: [2], row: 2, hl: [5, 6, 11], placed: 2, note: 'row 2: every square attacked → dead end', noteTone: 'danger' },
  { cols: [0, 3, 1], marks: [1, 2], row: 2, hl: [10, 7], placed: 4, note: 'back up: row 1 → column 3, then row 2 → column 1' },
  { cols: [0, 3, 1], marks: [3], row: 3, hl: [11, 10], placed: 4, note: 'row 3 dead; rows 2 and 1 run out of columns too', noteTone: 'danger' },
  { cols: [1, 3], marks: [1], row: 1, hl: [7, 8], placed: 6, note: 'row-0 queen moves to column 1' },
  { cols: [1, 3, 0, 2], marks: [], row: null, hl: [2, 3], placed: 8, note: 'solution: cols = [1, 3, 0, 2]', noteTone: 'success' },
];

const attacked = (cols: number[], r: number, c: number) => cols.some((qc, qr) => qr < r && (qc === c || Math.abs(qc - c) === r - qr));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const f = FRAMES[Math.min(s, FRAMES.length - 1)]!;
  const solved = f.cols.length === N;

  const squares = [];
  for (let r = 0; r < N; r++) {
    for (let col = 0; col < N; col++) {
      const queen = f.cols[r] === col;
      const hit = !queen && f.marks.includes(r) && attacked(f.cols, r, col);
      let tone: Tone = 'faint';
      if (queen) tone = solved ? 'success' : 'accent';
      else if (hit) tone = 'danger';
      squares.push(
        <Box key={`${r}-${col}`} x={BX + col * CELL + CELL / 2} y={BY + r * CELL + CELL / 2} w={CELL - 8} h={CELL - 8} radius={8} label={queen ? '♛' : hit ? '×' : undefined} labelSize={queen ? 'xl' : 'md'} tone={tone} fill={queen || hit ? 'soft' : 'surface'} glow={queen && solved && s === 7} glowTone="success" />,
      );
    }
  }

  return (
    <>
      <SceneTitle sub="4 queens on a 4 × 4 board, no two in a row, column or diagonal">N-Queens</SceneTitle>

      {[0, 1, 2, 3].map((i) => (
        <Label key={`c${i}`} x={BX + i * CELL + CELL / 2} y={BY - 18} size="xs" mono tone="faint">{String(i)}</Label>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Label key={`r${i}`} x={BX - 22} y={BY + i * CELL + CELL / 2} size="xs" mono tone="faint">{String(i)}</Label>
      ))}
      {squares}
      {f.row !== null && s <= 7 && <Box key="row" x={BX + (N * CELL) / 2} y={BY + f.row * CELL + CELL / 2} w={N * CELL + 6} h={CELL + 2} fill="none" tone={f.noteTone === 'danger' ? 'danger' : 'info'} dashed strokeWidth="bold" radius={12} />}

      <CodeBlock x={450} y={140} w={535} lineH={32} lineNumbers={false} code={CODE} highlight={s >= 8 ? [5, 6] : f.hl} focus={s >= 1} />
      <Label x={470} y={548} anchor="start" size="sm" tone="muted" wrap={510}>safe = no earlier queen in the same column or diagonal</Label>

      <Label x={50} y={615} anchor="start" size="sm" mono tone="accent">{`cols = [${f.cols.join(', ')}]`}</Label>
      <Label x={470} y={615} anchor="start" size="sm" tone="muted">queens placed</Label>
      <Counter x={720} y={615} value={f.placed} size="md" anchor="start" tone="accent" />

      {f.note && s <= 7 && (
        <Label key={`n${s}`} x={50} y={672} anchor="start" size="sm" tone={f.noteTone ?? 'info'} weight={600}>{f.note}</Label>
      )}
      <Box x={500} y={665} w={900} h={60} label="8 queens placed vs 4 × 4 × 4 × 4 = 256 boards" labelSize="sm" tone="accent" fill="soft" show={s === 8} />
      <Box x={500} y={712} w={940} h={52} label="one queen per row; skip attacked squares; undo when a row has no safe column" labelSize="sm" tone="success" fill="soft" show={s >= 9} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Row by row, skip attacked squares',
  steps: [
    { caption: '**N-Queens**: place 4 queens on a 4 × 4 board so no two attack. A queen attacks its whole row, column and both diagonals. Two queens in one row always clash, so we place **one queen per row** and only choose its column.', duration: 12000 },
    { caption: 'Row 0: put a queen in column 0. The red crosses mark the squares it attacks in the rows below: column 0 and one diagonal.', duration: 9000 },
    { caption: 'Row 1: columns 0 and 1 are attacked, so `safe` rejects them and the loop **skips** them. Column 2 is safe: place the queen and move to row 2.', duration: 10000 },
    {
      caption: 'Every square in row 2 is attacked by one queen or the other. **Dead end**: `place(2)` returns `False`, and row 1 must try another column.',
      duration: 11000,
      checkpoint: { prompt: 'Queens sit at row 0 col 0 and row 1 col 2. How many safe squares are left in row 2?', options: ['0', '1', '2'], answer: 0, explanation: 'Column 0 is attacked by the first queen; columns 1 and 3 are on the second queen\'s diagonals and column 2 is its column. No square is safe, so the search backs up.' },
    },
    { caption: '**Un-choose**: pop the row-1 queen and try column 3. Row 2 now has one safe square, column 1. Place it and move on.', duration: 9500 },
    { caption: 'Row 3 is fully attacked. Backing up, row 2 has no other safe column, and neither does row 1. So no answer starts with column 0: the row-0 queen itself must move.', duration: 11500 },
    { caption: 'Row 0 → column 1. Row 1: columns 0, 1 and 2 are attacked, column 3 is safe.', duration: 8000 },
    { caption: 'Row 2 takes column 0 and row 3 takes column 2. Every row has a queen and none attack: `cols = [1, 3, 0, 2]`.', duration: 9500 },
    { caption: '**Pruning** paid off. One queen per row allows 4 × 4 × 4 × 4 = 256 boards, but the search placed only **8 queens**, because nothing is ever built on an attacked square. Worst case is still exponential, but most branches are cut.', duration: 12500 },
    { caption: 'Interview line: backtrack row by row, try each column, and before placing check the column and both diagonals against earlier queens. Skip attacked squares; when a row has no safe column, undo the previous queen.', duration: 12000 },
  ],
  Scene,
});
