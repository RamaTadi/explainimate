'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = one row back, warning = two rows back, success = three equal numbers, danger = gap in the ids.
const QUERY = `SELECT DISTINCT num
FROM (
  SELECT num,
    LAG(num, 1) OVER (ORDER BY id) AS prev1,
    LAG(num, 2) OVER (ORDER BY id) AS prev2
  FROM logs
) AS t
WHERE num = prev1 AND num = prev2;`;

const LOGS = [
  [1, 8],
  [2, 5],
  [3, 5],
  [5, 5],
  [6, 5],
  [7, 8],
  [8, 8],
] as const;
const PASS = [3, 4] as const;

const TY = 390;
const RH = 42;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const X = 40;
const COLW = [70, 90, 100, 100];
const NUM_X = X + 84;
const P1_X = X + 174;
const P2_X = X + 274;
const RX = 780;
const back = (n: number, x: number): Point[][] => LOGS.slice(0, LOGS.length - n).map((_, i) => [[NUM_X + 8, rowY(i)], [x + 8, rowY(i + n)]]);
const BACK1 = back(1, P1_X);
const BACK2 = back(2, P2_X);
const TO_RESULT: Point[][] = PASS.map((r) => [[X + 360, rowY(r)], [RX + 40, rowY(0)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tint: Record<number, Tone> = {};
  if (s === 0) [0, 5, 6].forEach((i) => (tint[i] = 'warning'));
  if (c.during(3, 4) || s === 6) PASS.forEach((i) => (tint[i] = 'success'));
  if (s === 5) (tint[2] = 'danger'), (tint[3] = 'danger');
  const others = [0, 1, 2, 5, 6];

  return (
    <>
      <SceneTitle>Three in a row</SceneTitle>
      <CodeBlock x={40} y={88} w={760} lineH={30} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [4], 2: [5], 3: [8], 4: [1], 5: [4, 5], 6: [] })} />

      <Table
        label={c.at(1) ? 't' : 'logs'}
        columns={c.at(2) ? ['id', 'num', 'prev1', 'prev2'] : c.at(1) ? ['id', 'num', 'prev1'] : ['id', 'num']}
        rows={LOGS.map((r) => (c.at(2) ? [r[0], r[1], '', ''] : c.at(1) ? [r[0], r[1], ''] : r))}
        x={X}
        y={TY}
        rowH={RH}
        colW={COLW}
        highlightRows={tint}
      />
      {LOGS.map((_, i) => {
        const strong = c.during(3, 4) || s === 6 ? !others.includes(i) : true;
        return (
          <g key={i}>
            <Label x={P1_X} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone={i < 1 || !strong ? 'faint' : 'info'} show={c.at(1)} delay={s === 1 ? (i < 1 ? 0.3 : 1.3) : 0}>
              {i < 1 ? 'NULL' : String(LOGS[i - 1]![1])}
            </Label>
            <Label x={P2_X} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone={i < 2 || !strong ? 'faint' : 'warning'} show={c.at(2)} delay={s === 2 ? (i < 2 ? 0.3 : 1.3) : 0}>
              {i < 2 ? 'NULL' : String(LOGS[i - 2]![1])}
            </Label>
          </g>
        );
      })}
      {s === 1 && BACK1.map((p, i) => <Travel key={`a${i}`} path={p} label={String(LOGS[i]![1])} tone="info" delay={0.3} duration={1} w={40} h={32} absorb />)}
      {s === 2 && BACK2.map((p, i) => <Travel key={`b${i}`} path={p} label={String(LOGS[i]![1])} tone="warning" delay={0.3} duration={1} w={40} h={32} absorb />)}

      <Label x={440} y={500} anchor="start" weight={650} tone="accent" wrap={500} show={s === 0}>
        Three 8s in total, but never three in a row
      </Label>
      <Label x={440} y={500} anchor="start" size="sm" weight={650} tone="info" wrap={500} show={s === 1} delay={1.5}>
        prev1 = the number one row up
      </Label>
      <Label x={440} y={500} anchor="start" size="sm" weight={650} tone="warning" wrap={500} show={s === 2} delay={1.5}>
        prev2 = the number two rows up
      </Label>
      {PASS.map((r, i) => (
        <Label key={r} x={430} y={rowY(r)} anchor="start" size="sm" mono weight={650} tone="success" show={s === 3} delay={0.6 + i * 0.5}>
          5 = 5 = 5
        </Label>
      ))}
      <Label x={430} y={rowY(6)} anchor="start" size="sm" mono tone="muted" show={s === 3} delay={1.8}>
        8, 8, 5: not equal
      </Label>
      <Label x={440} y={(rowY(2) + rowY(3)) / 2} anchor="start" size="sm" weight={650} tone="danger" wrap={500} show={s === 5} delay={0.4}>
        id 4 is missing, so a join on id + 1 finds no neighbour here. LAG goes by row order and still works.
      </Label>

      <Table label="result" columns={['num']} rows={[['']]} x={RX} y={TY} rowH={RH} colW={[110]} show={s === 4 || s === 6} />
      <Label x={RX + 14} y={rowY(0)} anchor="start" size="sm" mono weight={700} tone="success" show={s === 4 || s === 6} delay={s === 4 ? 1.7 : 0}>
        5
      </Label>
      {s === 4 && PASS.map((r, i) => <Travel key={r} path={TO_RESULT[i]!} label="5" tone="success" delay={0.4 + i * 0.3} duration={1.2} absorb />)}
      <Label x={RX + 55} y={rowY(2)} size="sm" weight={650} tone="success" show={s === 4} delay={1.9}>
        listed once
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find numbers that appear at least three times in a row',
  steps: [
    { caption: 'Which numbers appear at least three times **in a row**? 8 appears three times in total, but its rows are not all neighbours. Counting alone is not enough.' },
    { caption: '`LAG(num, 1)` copies the number from **one row back**. The first row has nothing before it, so it gets NULL, which means no value.' },
    { caption: '`LAG(num, 2)` does the same from **two rows back**. Now each row holds its own number and the two before it.' },
    {
      caption: '`WHERE` keeps a row only if all three are equal. The third and the fourth 5 pass. The last 8 fails, because two rows back is a 5.',
      duration: 9500,
      checkpoint: {
        prompt: 'The number 5 appears four times in a row. How many rows will pass the test?',
        options: ['1', '2', '4'],
        answer: 1,
        explanation: 'A row passes when it and the two before it are equal. That is true for the third 5 and the fourth 5.',
      },
    },
    { caption: 'Two rows passed, but both say 5. `DISTINCT` removes the repeat, so 5 is listed **once**.' },
    { caption: 'Look at the ids: 4 is missing. A solution that joins on `id + 1` breaks at such a gap. `LAG` follows the row order, so it does not care.', duration: 9500 },
    { caption: 'The answer is 5. Say it as: *put the two previous numbers next to each row and keep the rows where all three match*.', duration: 7500 },
  ],
  Scene,
});
