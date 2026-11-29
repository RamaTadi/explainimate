'use client';
import { Arrow, Box, Callout, Cells, CodeBlock, Label, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const TRAP = `grid = [[0] * 3] * 3
grid[0][0] = 1
print(grid)
# [[1, 0, 0], [1, 0, 0], [1, 0, 0]]`;

const FIX = `grid = [[0] * 3 for _ in range(3)]
grid[0][0] = 1
print(grid)
# [[1, 0, 0], [0, 0, 0], [0, 0, 0]]`;

const COPY = `import copy
x = [[1], [2]]
y = x.copy()          # new outer list, same rows
y[0].append(99)
print(x)              # [[1, 99], [2]]
z = copy.deepcopy(x)  # copies the rows too`;

const OX = 120;
const OY = 470;
const RX = 560;

function Scene() {
  const c = useLessonClock();
  const mutated = c.at(3);
  const fixed = c.during(6, 6);
  const diagram = c.during(1, 6);
  const rowYs = fixed ? [410, 530, 650] : [OY];
  const rowVals = (r: number) => (mutated && r === 0 ? [1, 0, 0] : [0, 0, 0]);
  const code = c.pick({ 0: TRAP, 6: FIX, 7: COPY });
  return (
    <>
      <SceneTitle sub="a list stores references, so * copies references">References, not values</SceneTitle>
      <CodeBlock
        x={60}
        y={140}
        w={c.at(7) ? 760 : 620}
        code={code}
        reveal={c.during(0, 2) ? 3 : undefined}
        highlight={c.pick({ 0: [], 1: [1], 3: [2], 4: [4], 5: [2], 6: [1], 7: [3, 4, 5] })}
        size={c.at(7) ? 'xs' : 'sm'}
        lineH={c.at(7) ? 36 : 42}
      />

      {/* Outer list */}
      <Cells x={OX} y={OY} values={['•', '•', '•']} label="grid" highlight={c.during(3, 4) ? { 0: 'accent', 1: 'accent', 2: 'accent' } : {}} show={diagram && c.at(2)} />
      {/* Rows */}
      {rowYs.map((y, r) => (
        <Cells key={`row${r}`} x={RX} y={y} values={rowVals(r)} keys={[`r${r}a`, `r${r}b`, `r${r}c`]} label={fixed ? `row ${r}` : 'the only row: [0] * 3'} highlight={mutated && r === 0 && c.during(3, 5) ? { 0: 'accent' } : {}} show={diagram} />
      ))}
      {/* Outer → rows */}
      {[0, 1, 2].map((i) => (
        <Arrow
          key={`o${i}`}
          from={[cellX(OX, i), OY + 36]}
          to={fixed ? [RX - 4, rowYs[i] ?? OY] : [RX - 4, OY + 14]}
          bend={fixed ? 0 : 0.25 - i * 0.08}
          tone={c.during(2, 4) ? 'accent' : 'muted'}
          trim={[4, 6]}
          show={diagram && c.at(2)}
        />
      ))}
      {/* Int objects (shown when explaining rebinding) */}
      <Box x={cellX(RX, 2) + 10} y={650} w={130} h={64} label="0" sub="int (cached)" mono labelSize="sm" show={c.during(1, 1) || c.during(5, 5)} />
      <Box x={cellX(RX, 0) - 90} y={650} w={130} h={64} label="1" sub="int (cached)" mono labelSize="sm" tone="accent" show={c.during(5, 5)} />
      {[0, 1, 2].map((i) => (
        <Arrow
          key={`i${i}`}
          from={[cellX(RX, i), OY + 36]}
          to={c.during(5, 5) && i === 0 ? [cellX(RX, 0) - 90, 618] : [cellX(RX, 2) + 10, 618]}
          tone={c.during(5, 5) && i === 0 ? 'accent' : 'faint'}
          trim={[4, 6]}
          show={c.during(1, 1) || c.during(5, 5)}
        />
      ))}

      <Label x={RX} y={372} anchor="start" mono size="sm" tone="accent" show={c.during(4, 4)}>
        grid[0] is grid[1] is grid[2]  →  True
      </Label>
      <Callout at={[260, 650]} width={340} text="Three slots, one object: mutate it through any slot and every slot sees it." tone="accent" show={c.during(4, 4)} />
      <Callout at={[230, 660]} width={300} text="The comprehension runs [0] * 3 once per iteration: three new lists." tone="success" show={fixed} />
      <Callout at={[500, 560]} width={760} text="Every copy that is not deep copies pointers: x.copy(), x[:], list(x), [*x] and copy.copy(x) all share the inner objects." tone="info" show={c.at(7)} />
    </>
  );
}

export default defineChapter({
  title: 'References, not values: the [[0]*3]*3 trap',
  steps: [
    {
      caption: 'A classic trap. Build a 3×3 grid of zeros with `[[0] * 3] * 3`, set the top-left cell to 1, and print it. Before you look — what do you expect?',
    },
    {
      caption: 'Python evaluates the inner expression first. `[0] * 3` builds **one** new list whose three slots all point to the same cached int `0`. That is harmless: ints cannot be changed.',
      duration: 8000,
      notes: 'list_repeat copies the pointer for each repetition and increments the refcount; it never copies the objects. Small ints -5..256 are preallocated singletons in CPython.',
    },
    {
      caption: 'Then `[row] * 3` repeats the outer list\'s contents — which is a **pointer** to that row. Result: three slots, all holding the address of the *same* row list.',
      duration: 8000,
    },
    {
      caption: '`grid[0][0] = 1` follows the first pointer to the row and changes its slot 0. But all three outer slots point at that row — so the printout shows `[1, 0, 0]` **three times**.',
      duration: 9000,
      checkpoint: {
        prompt: 'grid = [[0] * 3] * 3; grid[0][0] = 1; print(grid) — what is printed?',
        options: ['[[1, 0, 0], [0, 0, 0], [0, 0, 0]]', '[[1, 0, 0], [1, 0, 0], [1, 0, 0]]', 'TypeError: cannot repeat a nested list'],
        answer: 1,
        explanation: 'All three rows are the same list object, so a change through grid[0] is visible through grid[1] and grid[2].',
      },
      notes: 'Verified on CPython 3.12.3: prints [[1, 0, 0], [1, 0, 0], [1, 0, 0]]. Same with [[]] * 3 followed by a[0].append("x") → [["x"], ["x"], ["x"]].',
    },
    {
      caption: 'You can prove it: `grid[0] is grid[1]` is `True`, and `id()` is the same for all three rows. There were never three rows — only three **references** to one.',
    },
    {
      caption: 'Why is `[0] * 3` itself fine? Because `row[0] = 1` does not change the int 0 — it **rebinds** slot 0 to a different object, the int 1. Assignment rebinds; only mutation (like `append`) is shared.',
      duration: 9000,
    },
    {
      caption: 'The fix: a comprehension evaluates `[0] * 3` **once per iteration**, producing three independent lists. Now only row 0 changes.',
    },
    {
      caption: 'The same rule hides in every **shallow copy**: `x.copy()`, `x[:]` and `list(x)` make a new pointer array but share the elements. Mutating a nested element shows through both lists; `copy.deepcopy` copies the nested objects too.',
      duration: 10000,
      notes: 'Verified: x = [[1], [2]]; y = x.copy(); y[0].append(99); x == [[1, 99], [2]].',
    },
  ],
  Scene,
});
