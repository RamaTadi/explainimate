'use client';
import { CodeBlock, Label, Matrix, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: row of A info · column of B warning · result cell accent · finished result success · the shared row danger
 */

const CODE = 'def multiply(A, B):\n    C = [[0] * len(B[0]) for _ in A]\n    for i in range(len(A)):\n        for j in range(len(B[0])):\n            for k in range(len(B)):\n                C[i][j] += A[i][k] * B[k][j]\n    return C';
const BAD = 'C = [[0] * 2] * 2';
const A = [[2, 0, 1], [1, 3, 2]];
const B = [[1, 4], [2, 0], [3, 1]];
const C = [[5, 9], [13, 6]];
const CELL = 68;
const AX = 60;
const AY = 484;
const BX = 350;
const BY = 450;
const CX = 640;
const CY = 484;
const mid = (x: number, y: number, r: number, c: number): [number, number] => [x + c * CELL + CELL / 2, y + r * CELL + CELL / 2];
const FY = 705;
const fx = (k: number) => 105 + k * 135;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cell = c.pick<[number, number] | null>({ 0: null, 3: [0, 0], 4: [0, 1], 5: [1, 0], 6: [1, 1], 7: null });
  const filled = c.pick({ 0: 0, 3: 1, 4: 2, 5: 3, 6: 4 });
  const trap = s === 7;
  const zeros = s >= 2;
  const [i, j] = cell ?? [0, 0];
  const blank = [['', ''], ['', '']];

  return (
    <>
      <SceneTitle sub="row of A times column of B">Multiply two matrices</SceneTitle>
      <CodeBlock x={40} y={125} w={700} lineH={34} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 3: [3, 4, 5, 6], 7: [2], 8: [] })} highlightTone={trap ? 'danger' : 'accent'} />
      {(['i', 'j', 'k'] as const).map((n, q) => (
        <Label key={n} x={775} y={250 + q * 42} anchor="start" size="sm" mono weight={650} tone={(['info', 'warning', 'muted'] as Tone[])[q]!} show={cell !== null}>
          {n === 'i' ? `i = ${i}  row` : n === 'j' ? `j = ${j}  column` : 'k = 0, 1, 2'}
        </Label>
      ))}

      <Matrix data={A} x={AX} y={AY} cell={CELL} label="A" rowHighlight={cell ? { [i]: 'info' } : {}} show={!trap} />
      <Matrix data={B} x={BX} y={BY} cell={CELL} label="B" colHighlight={cell ? { [j]: 'warning' } : {}} show={!trap} />
      <Label x={307} y={552} size="lg" tone="muted" show={!trap}>×</Label>
      <Label x={565} y={552} size="lg" tone="muted" show={!trap}>=</Label>
      <Matrix data={blank} x={CX} y={CY} cell={CELL} label="C" highlight={cell ? [{ r: i, c: j, tone: 'accent' }] : []} show={s >= 1 && !trap} />
      {C.map((row, r) => row.map((v, q) => {
        const n = r * 2 + q;
        const [x, y] = mid(CX, CY, r, q);
        const isNow = cell !== null && n === filled - 1;
        const has = n < filled;
        return (
          <g key={n}>
            <Label key={`z${n}`} x={x} y={y} size="sm" mono tone="faint" show={zeros && !has && !trap}>0</Label>
            <Label x={x} y={y} size="md" mono weight={700} tone={s >= 8 ? 'success' : isNow ? 'accent' : 'ink'} show={has && !trap} delay={isNow ? 3.4 : 0}>{String(v)}</Label>
          </g>
        );
      }))}

      <Label x={AX + 102} y={655} size="sm" tone="info" show={s === 1} delay={0.3}>2 rows, 3 columns</Label>
      <Label x={BX + 68} y={690} size="sm" tone="warning" show={s === 1} delay={0.6}>3 rows, 2 columns</Label>
      <Label x={CX + 68} y={655} size="sm" tone="accent" show={s === 1} delay={1}>2 rows, 2 columns</Label>

      {cell && [0, 1, 2].map((k) => (
        <g key={`${s}${k}`}>
          <Label x={fx(k)} y={FY} size="md" mono weight={650} delay={1.3 + k * 0.6}>{`${A[i]![k]}×${B[k]![j]}`}</Label>
          {k > 0 && <Label x={fx(k) - 67} y={FY} size="md" mono tone="muted" delay={1.3 + k * 0.6}>+</Label>}
          <Travel path={[mid(AX, AY, i, k), [fx(k) - 22, FY]]} label={String(A[i]![k])} tone="info" delay={0.4 + k * 0.6} duration={0.9} absorb />
          <Travel path={[mid(BX, BY, k, j), [fx(k) + 22, FY]]} label={String(B[k]![j])} tone="warning" delay={0.4 + k * 0.6} duration={0.9} absorb />
        </g>
      ))}
      {cell && <Label key={`r${s}`} x={fx(3) - 62} y={FY} anchor="start" size="md" mono weight={700} tone="accent" delay={2.6}>{`= ${C[i]![j]}`}</Label>}
      {cell && <Travel key={`c${s}`} path={[[fx(3), FY], mid(CX, CY, i, j)]} label={String(C[i]![j])} tone="accent" delay={2.8} duration={0.8} absorb />}

      <Label x={60} y={440} anchor="start" size="md" mono tone="danger" weight={650} show={trap}>{BAD}</Label>
      <Matrix data={[[18, 15], [18, 15]]} x={CX - 40} y={CY - 10} cell={CELL} label="result" rowHighlight={{ 0: 'danger', 1: 'danger' }} show={trap} delay={1.4} />
      <Label x={60} y={520} anchor="start" size="sm" wrap={470} show={trap} delay={0.7}>Both rows are the same list object. Every number is added to both.</Label>
      <Label x={60} y={610} anchor="start" size="sm" tone="success" wrap={470} show={trap} delay={2}>The comprehension in line 2 builds a new list per row.</Label>
      <Label x={60} y={FY} anchor="start" size="sm" weight={650} tone="success" show={s === 8}>three loops: O(n³) for two n × n matrices</Label>
    </>
  );
}

export default defineChapter({
  title: 'Multiply two matrices without a library',
  steps: [
    { caption: 'A **matrix** is a grid of numbers. Here each one is a list of rows. We want the product of A and B, with plain loops.' },
    { caption: 'The columns of A must match the rows of B: 3 and 3. The result takes the outer sizes: **2 rows, 2 columns**.', duration: 7500 },
    { caption: 'Start with zeros in every cell of C.', duration: 4000 },
    { caption: 'Cell (0, 0) uses **row 0 of A** and **column 0 of B**. Multiply position by position and add: 2 + 0 + 3 = 5.', duration: 9000 },
    { caption: 'Same row of A, next column of B: 8 + 0 + 1 = 9.', duration: 7000 },
    {
      caption: 'Now row 1 of A with column 0 of B: 1 + 6 + 6 = **13**.',
      duration: 7500,
      checkpoint: {
        prompt: 'Row 1 of A is 1, 3, 2. Column 0 of B is 1, 2, 3. What goes into cell (1, 0)?',
        options: ['12', '13', '9'],
        answer: 1,
        explanation: '1×1 + 3×2 + 2×3 = 1 + 6 + 6 = 13.',
      },
    },
    { caption: 'The last cell: 4 + 0 + 2 = 6.', duration: 6500 },
    { caption: 'A trap in line 2: `[[0] * 2] * 2` makes **one** row and points to it twice. Each number lands in both rows, and the result is wrong.', duration: 9500 },
    { caption: 'In the interview: `i` picks the row, `j` the column, `k` walks along both. **O(n³)** for two n × n matrices. In practice, use NumPy.' },
  ],
  Scene,
});
