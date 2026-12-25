'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, codeLineY, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = a stored value that is kept, accent = a default filling a gap, danger = the misleading average.
const QUERY = `SELECT id,
  COALESCE(name, 'Unknown') AS name,
  COALESCE(dept, 'Unassigned') AS dept,
  COALESCE(salary, 0) AS salary
FROM employees
ORDER BY id;`;

type Row = readonly [id: number, name: string | null, dept: string | null, salary: number | null];
const ROWS: Row[] = [
  [1, 'Ana', 'IT', 5000],
  [2, 'Ben', null, 4000],
  [3, null, 'HR', 3000],
  [4, 'Dev', 'Sales', null],
  [5, 'Eli', null, null],
];
const DEFAULTS = ['Unknown', 'Unassigned', '0'] as const;
/** Character position of the middle of each default inside its code line. */
const LITERAL_AT = [21.5, 23, 19.5] as const;

const TY = 370;
const RH = 48;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const LX = 40;
const LW = [50, 95, 95, 100];
const RX = 510;
const RW = [50, 130, 170, 100];
const left = (x: number, w: readonly number[], col: number) => x + w.slice(0, col).reduce((a, b) => a + b, 0) + 14;
const mid = (start: number, text: string) => start + (text.length * 14.4) / 2;

/** One entry per output cell: its final text, where it comes from and the route it takes. */
const CELLS = ROWS.flatMap((r, ri) =>
  ([0, 1, 2] as const).map((col) => {
    const stored = r[col + 1] as string | number | null;
    const filled = stored === null;
    const text = filled ? DEFAULTS[col] : String(stored);
    const from: Point = filled ? [40 + 52 + LITERAL_AT[col] * 14.4, codeLineY(86, col + 2, 32)] : [mid(left(LX, LW, col + 1), text), rowY(ri)];
    const to: Point = [mid(left(RX, RW, col + 1), text), rowY(ri)];
    return { key: `${ri}-${col}`, ri, col, text, filled, path: [from, to] as Point[] };
  }),
);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  /** Step at which a cell is filled: Ana's name alone first, then column by column. */
  const stepOf = (ri: number, col: number) => (col === 0 ? (ri === 0 ? 1 : 2) : col + 2);
  const delayOf = (filled: boolean, ri: number) => (filled ? 1.3 : 0.2) + ri * 0.12;

  const tint: Record<number, Tone> = {};
  if (s === 1) tint[0] = 'info';
  if (s === 2) tint[2] = 'accent';
  if (s === 3) tint[1] = tint[4] = 'accent';
  if (s === 4) tint[3] = tint[4] = 'accent';
  if (s === 5) tint[3] = tint[4] = 'danger';

  return (
    <>
      <SceneTitle>Fill the gaps with COALESCE</SceneTitle>
      <CodeBlock x={40} y={86} w={640} lineH={32} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 3: [3], 4: [4], 6: [] })} />

      <Table label="employees" columns={['id', 'name', 'dept', 'salary']} rows={ROWS} x={LX} y={TY} rowH={RH} colW={LW} highlightRows={tint} />
      <Table label="result" columns={['id', 'name', 'dept', 'salary']} rows={ROWS.map((r) => [r[0], '', '', ''])} x={RX} y={TY} rowH={RH} colW={RW} highlightRows={s === 6 ? {} : tint} show={c.at(1)} />

      {CELLS.map((k) => (
        <Label
          key={k.key}
          x={left(RX, RW, k.col + 1)}
          y={rowY(k.ri)}
          anchor="start"
          size="sm"
          mono
          weight={k.filled ? 700 : 500}
          tone={k.filled ? 'accent' : 'ink'}
          show={s >= stepOf(k.ri, k.col)}
          delay={s === stepOf(k.ri, k.col) ? delayOf(k.filled, k.ri) + 0.85 : 0}
        >
          {k.text}
        </Label>
      ))}
      {CELLS.filter((k) => s === stepOf(k.ri, k.col)).map((k) => (
        <Travel key={k.key} path={k.path} label={k.text} tone={k.filled ? 'accent' : 'info'} delay={delayOf(k.filled, k.ri)} duration={0.9} absorb />
      ))}

      <Label x={510} y={500} anchor="start" weight={650} tone="accent" wrap={440} show={s === 0}>
        Goal: the same five rows, with a default in every gap
      </Label>
      <Label x={LX} y={705} anchor="start" size="sm" weight={650} tone="success" show={s === 5} delay={0.3}>
        AVG = 12000 / 3 = 4000
      </Label>
      <Label x={RX} y={705} anchor="start" size="sm" weight={650} tone="danger" show={s === 5} delay={1.1}>
        AVG = 12000 / 5 = 2400
      </Label>
      <Label x={LX} y={705} anchor="start" size="sm" weight={650} tone="muted" show={s === 6}>
        Still has its NULLs
      </Label>
      <Label x={RX} y={705} anchor="start" size="sm" weight={650} tone="success" show={s === 6} delay={0.4}>
        No NULLs left
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Replace missing values with defaults',
  steps: [
    { caption: 'Five employees, but some values are missing. SQL shows a missing value as `NULL`. We want a readable default in every gap.' },
    { caption: '`COALESCE` reads its values from left to right and returns the **first one that is not NULL**. Ana has a name, so the name is used and the default is ignored.' },
    {
      caption: 'Row 3 has no name. `COALESCE` skips the NULL and returns the next value, `\'Unknown\'`. The other names pass through unchanged.',
      checkpoint: {
        prompt: 'What does `COALESCE(NULL, \'Unknown\')` return?',
        options: ['NULL', "'Unknown'", 'An error'],
        answer: 1,
        explanation: 'It skips NULLs and returns the first real value it finds.',
      },
    },
    { caption: 'The same rule fills the department: Ben and Eli have none, so they get `\'Unassigned\'`.' },
    { caption: 'Salary is a number, so its default must be a number too. Dev and Eli get `0`.' },
    { caption: 'Careful: 0 is a real number. `AVG` skips NULLs, so the true average is 4000. After the replacement two zeros are counted, and it drops to **2400**.', duration: 10500 },
    { caption: 'The final result has no gaps, and the stored table has not changed. Say it as: *COALESCE returns the first value that is not NULL*.', duration: 8000 },
  ],
  Scene,
});
