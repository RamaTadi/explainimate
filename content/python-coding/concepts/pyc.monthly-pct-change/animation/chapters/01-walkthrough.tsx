'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: transactions and totals info / warning by month · the pair being compared accent · growth success · decline and mistake danger
 */

const CODE = 'month = tx["date"].dt.to_period("M")\ntotals = tx.groupby(month)["amount"].sum()\nchange = totals.pct_change() * 100';
const TX: [string, number, number][] = [
  ['2024-01-08', 120, 0],
  ['2024-01-25', 80, 0],
  ['2024-02-14', 250, 1],
  ['2024-03-05', 150, 2],
  ['2024-03-19', 50, 2],
  ['2024-04-10', 300, 3],
];
const NAMES = ['Jan', 'Feb', 'Mar', 'Apr'];
const TOTAL = [200, 250, 200, 300];
/** Month index per bar position when sorted by name. */
const ALPHA = [3, 1, 0, 2];
const CHANGE = ['NaN', '+25%', '-20%', '+50%'];
const WRONG = ['NaN', '-16.7%', '-20%', '0%'];
const TY = 325;
const H = 50;
const barX = (p: number) => 465 + p * 145;
const BASE = 660;
const px = (v: number) => v * 0.72;
const mTone = (m: number): Tone => (m % 2 ? 'warning' : 'info');

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 7;
  const summed = s >= 2;
  const cur = c.pick({ 0: -1, 3: 0, 4: 1, 5: 2, 6: 3, 7: -1 });
  const shown = c.pick({ 0: -1, 3: 0, 4: 1, 5: 2, 6: 3 });
  const pos = (m: number) => (trap ? ALPHA.indexOf(m) : m);
  const top = (m: number) => BASE - px(TOTAL[m]!);
  const tint: Record<number, Tone> = {};
  if (s === 1 || s === 2) TX.forEach((r, i) => { tint[i] = mTone(r[2]); });
  const formula = c.pick<[string, Tone]>({
    0: ['', 'muted'],
    3: ['nothing before January', 'muted'],
    4: ['(250 - 200) / 200 = 0.25', 'success'],
    5: ['(200 - 250) / 250 = -0.20', 'danger'],
    6: ['(300 - 200) / 200 = 0.50', 'success'],
    7: ['sorted by name: every change is wrong', 'danger'],
    8: ['(new - old) / old', 'success'],
  });

  return (
    <>
      <SceneTitle sub="each month compared with the one before">Month-over-month change</SceneTitle>
      <CodeBlock x={40} y={125} w={700} lineH={38} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [1], 2: [2], 3: [3], 7: [1, 3], 8: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label="tx" columns={['date', 'amount']} colW={[175, 95]} rowH={H} x={40} y={TY + 15} rows={TX.map((r) => [r[0], r[1]])} highlightRows={tint} dimRows={s >= 3 ? [0, 1, 2, 3, 4, 5] : []} />
      {s === 1 && TX.map((r, i) => (
        <Label key={i} x={328} y={TY + 15 + H * (i + 1.5)} anchor="start" size="sm" mono tone={mTone(r[2])} delay={0.4 + i * 0.12}>{r[0].slice(0, 7)}</Label>
      ))}

      <Box x={682} y={BASE + 2} w={580} h={3} tone="muted" fill="solid" radius={1} show={summed} />
      {TOTAL.map((v, m) => {
        const active = m === cur || (cur > 0 && m === cur - 1);
        const x = barX(pos(m));
        return (
          <g key={m}>
            <Box x={x} y={BASE - px(v) / 2} w={86} h={px(v)} radius={6} fill="soft" tone={trap ? 'danger' : active ? 'accent' : mTone(m)} show={summed} delay={s === 2 ? 1.6 : 0} />
            <Label x={x} y={BASE - 24} size="sm" mono weight={700} show={summed} delay={s === 2 ? 1.6 : 0}>{String(v)}</Label>
            <Label x={x} y={BASE + 28} size="sm" mono tone="muted" show={summed}>{trap ? NAMES[m]! : `2024-0${m + 1}`}</Label>
          </g>
        );
      })}
      {s === 2 && TX.map((r, i) => (
        <Travel key={i} path={[[265, TY + 15 + H * (i + 1.5)], [barX(r[2]), BASE - 40]]} label={String(r[1])} tone={mTone(r[2])} delay={0.4 + i * 0.08} duration={1.2} absorb />
      ))}
      {cur > 0 && <Arrow key={`a${s}`} from={[barX(cur - 1), top(cur - 1) - 6]} to={[barX(cur), top(cur) - 6]} bend={-0.25} tone="accent" delay={0.4} />}
      {(trap ? WRONG : CHANGE).map((v, p) => {
        const t: Tone = trap ? 'danger' : v === 'NaN' ? 'muted' : v.startsWith('-') ? 'danger' : 'success';
        return <Label key={`${trap}${p}`} x={barX(p)} y={BASE + 66} size="sm" mono weight={700} tone={t} show={p <= shown} delay={trap ? 1.2 + p * 0.15 : p === cur ? 1.5 : 0}>{v}</Label>;
      })}
      <Label key={`f${s}`} x={barX(0) - 43} y={345} anchor="start" size="sm" mono={!trap && s !== 3} weight={650} tone={formula[1]} show={s >= 3} delay={trap ? 1.2 : 0.9}>{formula[0]}</Label>
    </>
  );
}

export default defineChapter({
  title: 'Month-over-month percentage change',
  steps: [
    { caption: 'Six transactions in four months. By how many percent does each month differ from the **month before**?' },
    { caption: '`to_period("M")` keeps only the year and month of each date, so transactions in the same month share a label.', duration: 6500 },
    { caption: '`groupby` and `sum()` add up each month: 200, 250, 200 and 300.', duration: 6500 },
    { caption: '`pct_change()` compares each row with the **row above**. January has none, so it gets `NaN`, the marker for a missing number.', duration: 8000 },
    { caption: 'February: 250 is 50 more than 200, and 50 / 200 is 0.25. Times 100, that is **+25%**.', duration: 7000 },
    {
      caption: 'March falls back to 200. Now we divide by **250**, the old value, so it is −20% and not −25%.',
      duration: 8000,
      checkpoint: {
        prompt: 'Totals went 200, 250, and now 200 again. February was +25%. What is March?',
        options: ['-25%', '-20%', '0%'],
        answer: 1,
        explanation: '(200 - 250) / 250 = -0.20. The base is always the month before.',
      },
    },
    { caption: 'April rises from 200 to 300, which is **+50%**.', duration: 5000 },
    { caption: 'A trap: group by month **names** and the rows are sorted alphabetically. Now February is compared with April. `pct_change` only sees the row above.', duration: 9500 },
    { caption: 'In the interview: sum per month, keep the months in **time order**, then `pct_change() * 100`. Mention that the first month is empty.' },
  ],
  Scene,
});
