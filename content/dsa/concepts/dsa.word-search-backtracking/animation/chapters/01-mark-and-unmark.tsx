'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   grid letters ink · current path and its marks (#) accent
 *   dead end / the bug danger · the word found success
 */

const CODE = `def dfs(r, c, k):
    if not (0 <= r < R and 0 <= c < C):
        return False
    if board[r][c] != word[k]:
        return False
    if k == len(word) - 1:
        return True
    board[r][c] = '#'  # mark
    found = any(
        dfs(r + dr, c + dc, k + 1)
        for dr, dc in STEPS)
    board[r][c] = word[k]  # unmark
    return found`;

const GRID = ['KOB', 'COB'];
const WORD = 'BOOK';
const gx = (c: number) => 712 + c * 104;
const gy = (r: number) => 330 + r * 104;
type RC = readonly [number, number];

interface Frame {
  path: RC[]; // cells on the current path, in order
  marked: RC[]; // cells currently showing '#'
  matched: number; // letters of the word matched so far
  hl: number[];
  pathTone: Tone;
  bad?: RC[]; // neighbours that fail, shown red
  note?: string;
  noteTone?: Tone;
}
const DEAD: RC[] = [[0, 2], [0, 1], [1, 1]];
const WIN: RC[] = [[1, 2], [1, 1], [0, 1], [0, 0]];
const FRAMES: Frame[] = [
  { path: [], marked: [], matched: 0, hl: [], pathTone: 'accent' },
  { path: [[0, 2]], marked: [[0, 2]], matched: 1, hl: [4, 8], pathTone: 'accent', note: 'start: first B, top right', noteTone: 'accent' },
  { path: DEAD, marked: DEAD, matched: 3, hl: [8, 9, 10, 11], pathTone: 'accent', note: 'B → O → O, each cell marked #', noteTone: 'accent' },
  { path: DEAD, marked: DEAD, matched: 3, hl: [4, 5], pathTone: 'accent', bad: [[1, 2], [1, 0], [0, 1]], note: 'no K next to this O: dead end', noteTone: 'danger' },
  { path: [], marked: [], matched: 0, hl: [12, 13], pathTone: 'accent', note: 'back up: restore O, O, then B', noteTone: 'accent' },
  { path: [[1, 2]], marked: DEAD.concat([[1, 2]]), matched: 1, hl: [4, 5], pathTone: 'danger', bad: [[1, 1]], note: 'without unmark: the O still reads # → False ✗', noteTone: 'danger' },
  { path: WIN, marked: [], matched: 4, hl: [6, 7], pathTone: 'success', note: 'with unmark: B → O → O → K found', noteTone: 'success' },
];
const has = (list: RC[], r: number, c: number) => list.some(([a, b]) => a === r && b === c);

function Scene() {
  const cl = useLessonClock();
  const s = cl.step;
  const f = FRAMES[Math.min(s, FRAMES.length - 1)]!;
  const wordHl: Record<number, Tone> = {};
  for (let i = 0; i < f.matched; i++) wordHl[i] = f.pathTone;

  const cells = [];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const isMarked = has(f.marked, r, c);
      const onPath = has(f.path, r, c);
      const isBad = has(f.bad ?? [], r, c);
      let tone: Tone = 'ink';
      if (isBad) tone = 'danger';
      else if (onPath) tone = f.pathTone;
      else if (isMarked) tone = 'danger';
      cells.push(
        <Box key={`${r}${c}`} x={gx(c)} y={gy(r)} w={92} h={92} radius={10} label={isMarked ? '#' : GRID[r]![c]} mono labelSize="lg" tone={tone} fill={onPath || isBad || isMarked ? 'soft' : 'surface'} dashed={isMarked && !onPath} glow={s === 6 && onPath} glowTone="success" />,
      );
    }
  }
  const arrows = f.path.slice(1).map((p, i) => {
    const q = f.path[i]!;
    return <Arrow key={`a${s}-${i}`} from={[gx(q[1]), gy(q[0])]} to={[gx(p[1]), gy(p[0])]} tone={f.pathTone} trim={30} width="bold" delay={0.25 * i} />;
  });

  return (
    <>
      <SceneTitle sub="find BOOK moving up, down, left or right, each cell once">Word search</SceneTitle>

      <CodeBlock x={10} y={130} w={615} lineH={31} lineNumbers={false} code={CODE} highlight={s >= 7 ? [8, 12] : f.hl} focus={s >= 1} />

      <Label x={660} y={200} anchor="start" size="sm" tone="muted">word</Label>
      <Cells x={740} y={200} cell={54} values={WORD.split('')} highlight={wordHl} indices />
      {cells}
      {arrows}

      {f.note && s <= 6 && (
        <Label key={`n${s}`} x={816} y={540} size="sm" tone={f.noteTone ?? 'ink'} weight={600} wrap={330}>{f.note}</Label>
      )}

      <Box x={500} y={640} w={900} h={60} label="cost: rows × cols starts, ≤ 3 new directions per letter → O(R · C · 3^L)" labelSize="sm" tone="accent" fill="soft" show={s === 7} />
      <Box x={500} y={640} w={900} h={60} label="a mark means “on the current path”, not “seen ever”" labelSize="sm" tone="info" fill="soft" show={s >= 4 && s <= 6} />
      <Box x={500} y={712} w={940} h={52} label="DFS letter by letter; mark on the way in, unmark on the way out" labelSize="sm" tone="success" fill="soft" show={s >= 8} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Mark on the way in, unmark on the way out',
  steps: [
    { caption: '**Word search**: can we spell `BOOK` by stepping between neighbouring cells (up, down, left, right), using each cell at most once? Every cell is a possible start for a **depth-first search** (go as deep as possible before trying the next option).', duration: 12000 },
    { caption: 'The scan finds the first `B` at the top right. It matches `word[0]`, so `dfs` **marks** it: the cell becomes `#` while it is on the current path.', duration: 9500 },
    { caption: 'Its left neighbour `O` matches `word[1]`: mark it. Below that, another `O` matches `word[2]`: mark it too. Three letters matched.', duration: 9000 },
    { caption: 'We need a `K` next to this `O`, but its neighbours are `B`, `C` and a `#` already on the path. Every call returns `False`: a **dead end**.', duration: 10000 },
    { caption: 'Backtrack: each call **unmarks** its cell before returning, so the two `O`s and the `B` read as letters again. A mark means "on the current path", not "seen ever".', duration: 10500 },
    {
      caption: 'Suppose the code skipped the unmark. The next start, the bottom-right `B`, looks left and finds `#` instead of `O`. The search ends with `False`, though `BOOK` is really there.',
      duration: 11000,
      checkpoint: { prompt: 'If the dead-end path had NOT unmarked its cells, could a search from the bottom-right B still find BOOK?', options: ['Yes, it goes through the two O cells', 'No, those O cells still read #'], answer: 1, explanation: 'The O cells are left as #, which never equals a letter, so the second start is blocked and the search wrongly returns False.' },
    },
    { caption: 'With the unmark in place, the bottom-right `B` goes left to `O`, up to `O`, left to `K`: **found**, through the same two `O` cells the dead path had used.', duration: 10000 },
    { caption: 'Cost: up to rows × cols starting cells. After the first letter each step has at most 3 new directions, so a word of length L costs O(R · C · 3^L) in the worst case, with O(L) recursion depth.', duration: 11000 },
    { caption: 'Interview line: try every cell as a start and DFS letter by letter through the four neighbours. Mark a cell while it is on the current path and unmark it on the way back, so other paths can still use it.', duration: 11500 },
  ],
  Scene,
});
