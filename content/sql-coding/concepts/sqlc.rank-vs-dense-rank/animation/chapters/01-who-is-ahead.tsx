'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: warning = the tie, info = RANK (people ahead), success = DENSE_RANK (amounts ahead), accent = ROW_NUMBER.
const QUERY = `SELECT name, sales,
  ROW_NUMBER() OVER (ORDER BY sales DESC, name) AS row_num,
  RANK()       OVER (ORDER BY sales DESC) AS rnk,
  DENSE_RANK() OVER (ORDER BY sales DESC) AS dense_rnk
FROM reps
ORDER BY sales DESC, name;`;

const STORED = [
  ['Cara', 700],
  ['Ana', 900],
  ['Eli', 500],
  ['Dev', 700],
  ['Ben', 700],
  ['Fay', 300],
] as const;
/** Sorted, with [name, sales, row_num, rnk, dense_rnk]. */
const RANKED = [
  ['Ana', 900, 1, 1, 1],
  ['Ben', 700, 2, 2, 2],
  ['Cara', 700, 3, 2, 2],
  ['Dev', 700, 4, 2, 2],
  ['Eli', 500, 5, 5, 3],
  ['Fay', 300, 6, 6, 4],
] as const;

const TY = 365;
const RH = 48;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const TX = 40;
const W = [85, 90, 110, 75, 135];
const colX = (i: number) => TX + W.slice(0, i).reduce((a, b) => a + b, 0) + 14;
const TRAY_X = 770;
const TRAY_Y = 480;
const AHEAD = RANKED.slice(0, 4).map((r, i) => ({ name: r[0], slot: [TRAY_X - 135 + i * 90, TRAY_Y] as Point }));
const PEOPLE_PATHS: Point[][] = AHEAD.map((a, i) => [[TX + 40, rowY(i)], a.slot]);
const AMOUNTS = [
  { label: '900', path: [[colX(1) + 22, rowY(0)], [TRAY_X - 60, TRAY_Y]] as Point[] },
  { label: '700', path: [[colX(1) + 22, rowY(2)], [TRAY_X + 60, TRAY_Y]] as Point[] },
];
const RANK_BACK: Point[] = [[TRAY_X, 575], [colX(3) + 7, rowY(4)]];
const DENSE_BACK: Point[] = [[TRAY_X, 575], [colX(4) + 7, rowY(4)]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = s === 0 ? STORED : RANKED;

  /** Step at which row i of a column is filled. */
  const stepOf = (col: number, i: number) => (col === 2 ? 2 : col === 3 ? (i < 4 ? 3 : 4) : i < 4 ? 5 : 6);
  const delayOf = (col: number, i: number) => (i === 4 && col > 2 ? 3.6 : i === 5 && col > 2 ? 4.3 : 0.4 + i * 0.35);
  const TONES: Record<number, Tone> = { 2: 'accent', 3: 'info', 4: 'success' };

  const tint: Record<number, Tone> = {};
  if (s === 1 || s === 3 || s === 5 || s === 7) tint[1] = tint[2] = tint[3] = 'warning';
  if (s === 4 || s === 6) tint[4] = s === 4 ? 'info' : 'success';

  return (
    <>
      <SceneTitle>Three ways to rank a tie</SceneTitle>
      <CodeBlock x={40} y={86} w={925} lineH={31} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [6], 2: [2], 3: [3], 5: [4], 7: [2], 8: [] })} />

      <Table
        label={s === 0 ? 'reps' : 'result'}
        columns={s === 0 ? ['name', 'sales'] : ['name', 'sales', 'row_num', 'rnk', 'dense_rnk']}
        rows={rows.map((r) => (s === 0 ? [r[0], r[1]] : [r[0], r[1], '', '', '']))}
        rowKeys={rows.map((r) => r[0])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={W}
        highlightRows={tint}
        highlightCols={s === 8 ? { 2: 'accent', 3: 'info', 4: 'success' } : {}}
      />
      {([2, 3, 4] as const).map((col) =>
        RANKED.map((r, i) => (
          <Label key={`${col}-${i}`} x={colX(col)} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={TONES[col]} show={s >= stepOf(col, i)} delay={s === stepOf(col, i) ? delayOf(col, i) : 0}>
            {String(r[col])}
          </Label>
        )),
      )}

      <Label x={570} y={480} anchor="start" weight={650} tone="accent" wrap={390} show={s === 0}>
        Goal: rank everyone from highest to lowest sales
      </Label>
      <Label x={570} y={rowY(2)} anchor="start" weight={650} tone="warning" wrap={390} show={s === 1} delay={0.6}>
        Ben, Cara and Dev tie with 700
      </Label>
      <Label x={570} y={rowY(2)} anchor="start" weight={650} tone="accent" wrap={390} show={s === 2} delay={2.2}>
        1 to 6, never a repeat
      </Label>
      <Label x={570} y={rowY(2)} anchor="start" weight={650} tone="info" wrap={390} show={s === 3} delay={1.6}>
        One person is ahead of all three, so all three are 2nd
      </Label>
      <Label x={570} y={rowY(2)} anchor="start" weight={650} tone="success" wrap={390} show={s === 5} delay={1.6}>
        One amount, 900, is ahead of 700, so again all three get 2
      </Label>

      <Box x={TRAY_X} y={TRAY_Y} w={385} h={80} tone="muted" fill="none" tag={s === 6 ? 'different amounts above 500' : 'people ahead of Eli'} show={s === 4 || s === 6} />
      {s === 4 && AHEAD.map((a, i) => <Travel key={a.name} path={PEOPLE_PATHS[i]!} label={a.name} tone="info" delay={0.3 + i * 0.35} duration={0.9} />)}
      {s === 6 && AMOUNTS.map((a, i) => <Travel key={a.label} path={a.path} label={a.label} tone="success" delay={0.3 + i * 0.5} duration={0.9} />)}
      <Label x={TRAY_X} y={575} weight={650} tone={s === 4 ? 'info' : 'success'} show={s === 4 || s === 6} delay={2.2}>
        {s === 4 ? '4 ahead, so rank 4 + 1 = 5' : '2 ahead, so rank 2 + 1 = 3'}
      </Label>
      {s === 4 && <Travel path={RANK_BACK} label="5" tone="info" delay={2.8} duration={0.8} absorb />}
      {s === 6 && <Travel path={DENSE_BACK} label="3" tone="success" delay={2.8} duration={0.8} absorb />}

      <Label x={570} y={rowY(2)} anchor="start" weight={650} tone="warning" wrap={390} show={s === 7} delay={0.4}>
        Without name in ORDER BY, 2, 3 and 4 could go to these three in any order
      </Label>

      <Label x={570} y={rowY(1)} anchor="start" size="sm" weight={650} tone="accent" wrap={400} show={s === 8} delay={0.3}>
        ROW_NUMBER: exactly one person per number
      </Label>
      <Label x={570} y={rowY(3)} anchor="start" size="sm" weight={650} tone="info" wrap={400} show={s === 8} delay={0.7}>
        RANK: like a race, three 2nds mean no 3rd or 4th
      </Label>
      <Label x={570} y={rowY(5)} anchor="start" size="sm" weight={650} tone="success" wrap={400} show={s === 8} delay={1.1}>
        DENSE_RANK: levels, with no gaps
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rank salespeople three ways when sales tie',
  steps: [
    { caption: 'Six salespeople and their sales. Ranking them is easy until two people have the **same** number.' },
    { caption: 'Sorted from high to low, Ben, Cara and Dev all have 700. This is a **tie**, and each function treats it differently.' },
    { caption: '`ROW_NUMBER` simply counts the rows: 1, 2, 3, 4, 5, 6. Tied people still get different numbers.' },
    { caption: '`RANK` asks: *how many people are ahead of me?* and adds 1. Only Ana is ahead of the three tied people, so they **share rank 2**.' },
    {
      caption: 'Four people are ahead of Eli, so Eli\'s `RANK` is **5**. Ranks 3 and 4 do not exist: the tie used them up. Fay gets 6.',
      duration: 10500,
      checkpoint: {
        prompt: 'Ben, Cara and Dev share rank 2. What does `RANK` give Eli, the next person?',
        options: ['3', '4', '5'],
        answer: 2,
        explanation: 'RANK counts people. Four people have higher sales than Eli, so Eli is 5th.',
      },
    },
    { caption: '`DENSE_RANK` asks a different question: *how many different **amounts** are ahead of me?* For the tied three it is one, so they get 2 again.' },
    { caption: 'Above Eli\'s 500 there are only two different amounts, 900 and 700. So Eli gets **3** and Fay gets 4. "Dense" means no gaps.', duration: 10500 },
    { caption: 'Why does `ROW_NUMBER` also sort by `name`? Without it the database may number the tied rows in any order, and the result could change from run to run.', duration: 9000 },
    { caption: 'The three functions side by side. Say it as: *ROW_NUMBER never repeats, RANK repeats and skips, DENSE_RANK repeats without skipping*.', duration: 9000 },
  ],
  Scene,
});
