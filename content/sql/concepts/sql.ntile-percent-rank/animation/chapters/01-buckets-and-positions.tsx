'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// sorted by salary ascending: [name, salary, quartile, pct_rank, cume_dist]
const ROWS = [
  ['Eve', 2000, 1, 0, 1 / 6],
  ['Ana', 3000, 1, 0.2, 2 / 6],
  ['Cy', 4000, 2, 0.4, 3 / 6],
  ['Ben', 5000, 2, 0.6, 5 / 6],
  ['Fay', 5000, 3, 0.6, 5 / 6],
  ['Di', 6000, 4, 1, 1],
] as const;
const BUCKETS = [
  { n: 1, from: 0, size: 2, tone: 'accent' as Tone },
  { n: 2, from: 2, size: 2, tone: 'info' as Tone },
  { n: 3, from: 4, size: 1, tone: 'success' as Tone },
  { n: 4, from: 5, size: 1, tone: 'warning' as Tone },
];

const CODE =
  'SELECT name, salary,\n       NTILE(4)       OVER (ORDER BY salary) AS quartile,\n       PERCENT_RANK() OVER (ORDER BY salary) AS pct_rank,\n       CUME_DIST()    OVER (ORDER BY salary) AS cume\nFROM employees;';

const TX = 40;
const TY = 392;
const RH = 46;
const TW = 310;
const rowTop = (i: number) => TY + RH * (i + 1);
const LX0 = 600;
const LX1 = 920;
const LY = 600;
const lineX = (v: number) => LX0 + (LX1 - LX0) * v;
const fmt = (v: number) => v.toFixed(2);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const mode = s <= 0 ? 'none' : s <= 2 ? 'quartile' : s === 3 ? 'pct_rank' : 'cume';
  const cols = mode === 'none' ? ['name', 'salary'] : ['name', 'salary', mode];
  const rows = ROWS.map((r) => (mode === 'none' ? [r[0], r[1]] : [r[0], r[1], mode === 'quartile' ? r[2] : fmt(mode === 'pct_rank' ? r[3] : r[4])]));
  const tint: Record<number, Tone> = {};
  if (s === 1) BUCKETS.forEach((b) => Array.from({ length: b.size }, (_, k) => (tint[b.from + k] = b.tone)));
  if (s === 2) {
    tint[3] = 'warning';
    tint[4] = 'warning';
  }
  if (s === 3 || s === 4) tint[2] = 'accent';
  const hl = s === 0 ? [] : s <= 2 ? [2] : s === 3 ? [3] : s === 4 ? [4] : [2, 3, 4];
  const showLine = s >= 3;
  const val = (r: (typeof ROWS)[number]) => (s === 3 ? r[3] : r[4]);

  // group dots that share a position so their labels do not overlap
  const dots = ROWS.filter((r, i) => ROWS.findIndex((q) => val(q) === val(r)) === i).map((r) => ({
    key: r[0],
    v: val(r),
    names: ROWS.filter((q) => val(q) === val(r)).map((q) => q[0]).join(', '),
  }));

  return (
    <>
      <SceneTitle sub="where does each row stand among the others?">NTILE, PERCENT_RANK, CUME_DIST</SceneTitle>

      <CodeBlock x={40} y={140} w={920} lineH={34} lang="sql" code={CODE} highlight={hl} />

      <Table key={mode} x={TX} y={TY} rowH={RH} label="result (temporary)" columns={cols} colW={[80, 110, 120]} rows={rows} rowKeys={ROWS.map((r) => r[0])} highlightRows={tint} highlightCols={mode === 'none' ? {} : { 2: 'accent' }} />

      <Label x={560} y={TY + 120} anchor="start" size="sm" tone="muted" wrap={400} show={s === 0}>
        six salaries, sorted low to high: split them into quartiles (four equal groups)?
      </Label>

      {BUCKETS.map((b, bi) => (
        <g key={b.n}>
          <Box x={TX + TW / 2} y={rowTop(b.from) + (b.size * RH) / 2} w={TW + 14} h={b.size * RH - 6} fill="none" dashed tone={b.tone} show={s === 1} delay={0.3 + bi * 0.25} />
          <Label x={TX + TW + 26} y={rowTop(b.from) + (b.size * RH) / 2} anchor="start" size="sm" mono weight={650} tone={b.tone} show={s === 1} delay={0.3 + bi * 0.25}>
            {`bucket ${b.n}: ${b.size} ${b.size === 1 ? 'row' : 'rows'}`}
          </Label>
        </g>
      ))}
      <Label x={640} y={TY + 300} anchor="start" size="sm" tone="muted" wrap={320} show={s === 1} delay={1.4}>
        6 rows / 4 buckets: 1 each, the 2 leftovers go to the first buckets
      </Label>

      <Label x={560} y={TY + 185} anchor="start" size="sm" tone="warning" weight={620} wrap={400} show={s === 2}>
        Ben and Fay both earn 5000 but land in buckets 2 and 3: NTILE counts rows and ignores ties
      </Label>

      {/* 0-1 line */}
      <g>
        <Label x={LX0 - 40} y={LY - 190} anchor="start" size="sm" mono weight={650} tone="muted" show={showLine}>
          {s === 3 ? 'PERCENT_RANK' : 'CUME_DIST'}
        </Label>
        <Label x={LX0 - 40} y={LY - 150} anchor="start" size="sm" mono weight={650} tone="accent" show={showLine}>
          {s === 3 ? '(rank - 1) / (rows - 1)' : 'rows at or below / rows'}
        </Label>
        <Box x={(LX0 + LX1) / 2} y={LY} w={LX1 - LX0} h={4} fill="solid" tone="muted" radius={2} show={showLine} />
        {[0, 0.5, 1].map((t) => (
          <Label key={t} x={lineX(t)} y={LY + 34} size="xs" mono tone="faint" show={showLine}>
            {String(t)}
          </Label>
        ))}
        {dots.map((d, i) => (
          <g key={d.key}>
            <Box x={lineX(d.v)} y={LY} w={22} h={22} radius={11} fill="solid" tone={d.names.startsWith('Cy') ? 'accent' : 'info'} show={showLine} />
            <Label x={lineX(d.v)} y={LY - 30 - (i % 2) * 34} size="xs" mono tone={d.names.startsWith('Cy') ? 'accent' : 'muted'} show={showLine}>
              {d.names}
            </Label>
          </g>
        ))}
      </g>
      <Label x={560} y={LY + 100} anchor="start" size="sm" tone="muted" wrap={400} show={s === 3}>
        Cy: rank 3 of 6, so (3 - 1) / 5 = 0.4. Lowest is 0, highest is 1
      </Label>
      <Label x={560} y={LY + 100} anchor="start" size="sm" tone="muted" wrap={400} show={s === 4}>
        Cy: 3 of 6 rows earn 4000 or less, so 0.5. Never 0: a row counts itself
      </Label>
      <Label x={560} y={LY + 100} anchor="start" size="sm" tone="success" weight={620} wrap={400} show={s === 5}>
        top 10%: filter cume &gt; 0.9 (or pct_rank &gt;= 0.9) in an outer query
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Buckets and positions',
  steps: [
    { caption: 'Six salaries sorted from low to high. Task: split them into **quartiles**, four equal groups, and say where each row stands.', duration: 7000 },
    { caption: '**`NTILE(4)`** deals the sorted rows into 4 buckets by **count**: 6 rows is 1 each with 2 left over, and the leftovers go to the first buckets. Sizes: 2, 2, 1, 1.', duration: 9500 },
    { caption: 'Look at Ben and Fay: same salary, **different buckets**. NTILE only counts rows and ignores ties. If tied values must stay together, bucket on a percentile instead.', duration: 9000 },
    {
      caption: '**`PERCENT_RANK`** places each row on a **0-to-1 line**: `(rank - 1) / (rows - 1)`. The lowest row is 0, the highest 1, and Ben and Fay share 0.6 because they share a rank.',
      duration: 10500,
      checkpoint: {
        prompt: 'Di has the highest salary of the 6 rows (rank 6). What is Di\'s PERCENT_RANK?',
        options: ['0.83', '1', '6'],
        answer: 1,
        explanation: '(6 - 1) / (6 - 1) = 1. PERCENT_RANK always puts the lowest row at 0 and the highest at 1.',
      },
    },
    { caption: '**`CUME_DIST`** is the **share of rows at or below** this value. Cy: 3 of 6 rows earn 4000 or less, so 0.5. The dots shift right: a row always counts itself, so nothing sits at 0.', duration: 10000 },
    { caption: 'Interview line: **NTILE(n)** makes n buckets of nearly equal row count, ignoring ties; **PERCENT_RANK** and **CUME_DIST** give a 0-1 position. Filter them in an outer query for "top 10%".', duration: 10000 },
  ],
  Scene,
});
