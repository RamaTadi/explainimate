'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: each quartile keeps one tone (1 success, 2 info, 3 warning, 4 accent); danger = the split tie.
const QUERY = `WITH q AS (
  SELECT name, salary, NTILE(4) OVER (
    ORDER BY salary DESC, name) AS quartile
  FROM employees
)
SELECT quartile, COUNT(*) AS people,
  MIN(salary) AS lowest, MAX(salary) AS highest
FROM q
GROUP BY quartile ORDER BY quartile;`;

type Emp = readonly [name: string, salary: number];
const STORED: Emp[] = [['Eli', 6000], ['Ana', 9000], ['Gus', 4000], ['Cara', 8000], ['Fay', 5000], ['Ben', 8000], ['Dev', 7000]];
const SORTED: Emp[] = [['Ana', 9000], ['Ben', 8000], ['Cara', 8000], ['Dev', 7000], ['Eli', 6000], ['Fay', 5000], ['Gus', 4000]];
const QUART = [1, 1, 2, 2, 3, 3, 4] as const;
const TONES: Tone[] = ['success', 'info', 'warning', 'accent'];
const toneOf = (i: number) => TONES[QUART[i]! - 1]!;
const SUMMARY = [
  [1, 2, 8000, 9000],
  [2, 2, 7000, 8000],
  [3, 2, 5000, 6000],
  [4, 1, 4000, 4000],
] as const;

const TY = 398;
const RH = 41;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const X = 40;
const COLW = [90, 100, 125];
const Q_X = X + 190 + 14;
const SX = 470;
const SW = [120, 100, 105, 110];
const sx = (col: number) => SX + SW.slice(0, col).reduce((a, b) => a + b, 0) + 14;
const TO_SUM: Point[][] = SORTED.map((_, i) => [[X + 280, rowY(i)], [SX + 160, rowY(QUART[i]! - 1)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = c.at(1) ? SORTED : STORED;
  const tint: Record<number, Tone> = {};
  if (s === 3 || c.at(5)) SORTED.forEach((_, i) => (tint[i] = toneOf(i)));
  if (s === 4) (tint[1] = 'danger'), (tint[2] = 'danger');

  return (
    <>
      <SceneTitle>Four pay groups</SceneTitle>
      <CodeBlock x={40} y={80} w={800} lineH={27} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [2], 4: [3], 5: [6, 7, 9], 6: [] })} />

      <Table
        label={c.at(3) ? 'q' : 'employees'}
        columns={c.at(3) ? ['name', 'salary', 'quartile'] : ['name', 'salary']}
        rows={rows.map((r) => (c.at(3) ? [r[0], r[1], ''] : r))}
        rowKeys={rows.map((r) => r[0])}
        x={X}
        y={TY}
        rowH={RH}
        colW={COLW}
        highlightRows={tint}
        dimRows={s === 4 ? [0, 3, 4, 5, 6] : []}
      />
      {SORTED.map((_, i) => (
        <Label key={i} x={Q_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={toneOf(i)} show={c.at(3)} delay={s === 3 ? 0.4 + i * 0.35 : 0}>
          {String(QUART[i])}
        </Label>
      ))}

      <Label x={420} y={520} anchor="start" weight={650} tone="accent" wrap={520} show={s === 0}>
        Goal: four groups of nearly equal size, best paid first
      </Label>
      <Label x={420} y={520} anchor="start" size="sm" weight={650} tone="accent" wrap={520} show={s === 1} delay={0.8}>
        Highest salary on top. Ben and Cara tie, so the name decides.
      </Label>

      <Label x={420} y={rowY(0)} anchor="start" size="sm" weight={650} tone="muted" show={s === 2}>
        7 people into 4 groups
      </Label>
      {[2, 2, 2, 1].map((n, i) => (
        <g key={i}>
          <Label x={420} y={rowY(i + 1) + 14} anchor="start" size="sm" weight={650} tone={TONES[i]} show={s === 2} delay={0.4}>
            {`group ${i + 1}`}
          </Label>
          <Label x={560} y={rowY(i + 1) + 14} anchor="start" size="sm" mono weight={650} tone={TONES[i]} show={s === 2} delay={0.6 + i * 0.15}>
            1
          </Label>
          <Label x={590} y={rowY(i + 1) + 14} anchor="start" size="sm" mono weight={650} tone={TONES[i]} show={s === 2 && n === 2} delay={1.6 + i * 0.3}>
            + 1 left over
          </Label>
        </g>
      ))}
      <Label x={420} y={520} anchor="start" size="sm" weight={650} tone="danger" wrap={520} show={s === 4} delay={0.4}>
        Same salary, different groups: NTILE counts rows, it does not look at values
      </Label>

      <Table label={s === 6 ? 'result' : 'one row per quartile'} columns={['quartile', 'people', 'lowest', 'highest']} rows={SUMMARY.map(() => ['', '', '', ''])} x={SX} y={TY} rowH={RH} colW={SW} show={c.at(5)} />
      {SUMMARY.map((r, i) =>
        r.map((v, col) => (
          <Label key={`${i}-${col}`} x={sx(col)} y={rowY(i)} anchor="start" size="sm" mono weight={col === 0 ? 700 : 500} tone={col === 0 ? TONES[i] : 'ink'} show={c.at(5)} delay={s === 5 ? (col === 0 ? 0.2 : 1.7 + i * 0.1) : 0}>
            {String(v)}
          </Label>
        )),
      )}
      {s === 5 && SORTED.map((r, i) => <Travel key={r[0]} path={TO_SUM[i]!} label={String(r[1])} tone={toneOf(i)} delay={0.3 + (i % 2) * 0.35} duration={1.1} absorb />)}
      <Label x={SX} y={rowY(5)} anchor="start" size="sm" weight={650} tone="muted" wrap={480} show={s === 6}>
        8000 appears in groups 1 and 2, because the tie was split
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Split employees into four pay groups and summarise each',
  steps: [
    { caption: 'Seven employees. We want four groups of nearly equal size, called **quartiles**, and the salary range of each group.' },
    { caption: 'Everything depends on the order. `ORDER BY salary DESC` puts the best paid first. Ben and Cara earn the same, so `name` decides who comes first.' },
    {
      caption: '`NTILE(4)` makes four groups. Seven does not divide evenly: each group gets one person, and the three left over go to the **first** groups. The sizes are 2, 2, 2, 1.',
      duration: 11000,
      checkpoint: {
        prompt: 'Seven people are split into four groups. Which sizes does NTILE(4) make?',
        options: ['1, 2, 2, 2', '2, 2, 2, 1', '3, 2, 1, 1'],
        answer: 1,
        explanation: 'Sizes differ by at most one, and the extra people go to the first groups.',
      },
    },
    { caption: 'It walks down the sorted list and writes the group number on each row: 1, 1, 2, 2, 3, 3, 4.' },
    { caption: 'Watch the tie. Ben and Cara both earn 8000 but land in different groups. The `name` tiebreaker does not prevent this; it only makes the split the **same every time**.', duration: 10500 },
    { caption: 'Now `quartile` is an ordinary column, so the outer query can group by it, count the people and take the lowest and highest salary.' },
    { caption: 'Quartile 1 is the best paid, because we sorted `DESC`. Say it as: *NTILE numbers the rows by position, then I group by that number*.', duration: 8500 },
  ],
  Scene,
});
