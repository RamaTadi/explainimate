'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = today (t), warning = yesterday (y), success = warmer, danger = not warmer or a wrong comparison.
const QUERY = `SELECT t.day, t.temp
FROM weather AS t
JOIN weather AS y
  ON y.day = t.day - 1
WHERE t.temp > y.temp
ORDER BY t.day;`;

const WEATHER = [
  ['2026-03-01', 20],
  ['2026-03-02', 24],
  ['2026-03-03', 22],
  ['2026-03-05', 27],
  ['2026-03-06', 29],
] as const;
/** today row → yesterday row */
const PAIRS = [
  { t: 1, y: 0 },
  { t: 2, y: 1 },
  { t: 4, y: 3 },
] as const;
const WINNERS = [1, 4] as const;

const TY = 392;
const RH = 50;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const COLW = [165, 75];
const W = 240;
const X = 30;
const YX = 400;
const RX = 730;
const TO_RESULT: Point[][] = WINNERS.map((t, i) => [[X + 200, rowY(t)], [330, 725], [RX - 30, 725], [RX + 60, rowY(i)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tint: Record<number, Tone> = {};
  const yTint: Record<number, Tone> = {};
  if (s === 2) PAIRS.forEach((p) => ((tint[p.t] = 'info'), (yTint[p.y] = 'warning')));
  if (s === 4) PAIRS.forEach((p) => (tint[p.t] = WEATHER[p.t]![1] > WEATHER[p.y]![1] ? 'success' : 'danger'));
  if (s === 5) (tint[3] = 'danger'), (yTint[2] = 'danger');
  if (s === 6) WINNERS.forEach((t) => (tint[t] = 'success'));

  return (
    <>
      <SceneTitle>Warmer than the day before</SceneTitle>
      <CodeBlock x={30} y={92} w={480} lineH={36} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 2: [4], 4: [5], 5: [4], 6: [1, 6] })} />

      <Table label={c.at(1) ? 't (today)' : 'weather'} columns={['day', 'temp']} rows={WEATHER} x={X} y={TY} rowH={RH} colW={COLW} highlightRows={tint} dimRows={s === 3 || s === 4 ? [0, 3] : s === 5 ? [0, 1, 2, 4] : s === 6 ? [0, 2, 3] : []} />
      <Table label="y (yesterday)" columns={['day', 'temp']} rows={WEATHER} x={YX} y={TY} rowH={RH} colW={COLW} highlightRows={yTint} dimRows={s === 5 ? [0, 1, 3, 4] : []} show={c.during(1, 5)} />

      <Label x={400} y={520} anchor="start" weight={650} tone="accent" wrap={520} show={s === 0}>
        Goal: days warmer than the calendar day before
      </Label>
      <Label x={690} y={520} anchor="start" size="sm" weight={650} tone="accent" wrap={290} show={s === 1} delay={0.6}>
        The same table, used twice
      </Label>

      {PAIRS.map((p, i) => (
        <Arrow key={p.t} from={[X + W, rowY(p.t)]} to={[YX, rowY(p.y)]} tone="warning" trim={[6, 6]} show={c.during(2, 3)} delay={s === 2 ? 0.4 + i * 0.5 : 0} />
      ))}
      <Label x={690} y={520} anchor="start" size="sm" weight={650} tone="warning" wrap={290} show={s === 2} delay={1.8}>
        Each arrow goes back exactly one day
      </Label>
      <Label x={690} y={520} anchor="start" size="sm" weight={650} tone="muted" wrap={290} show={s === 3} delay={0.5}>
        No February 28 and no March 4 in the table: no pair
      </Label>

      {PAIRS.map((p, i) => {
        const a = WEATHER[p.t]![1];
        const b = WEATHER[p.y]![1];
        return (
          <Label key={p.t} x={(X + W + YX) / 2} y={rowY(p.t)} size="sm" mono weight={650} tone={a > b ? 'success' : 'danger'} show={s === 4} delay={0.4 + i * 0.6}>
            {`${a} > ${b}`}
          </Label>
        );
      })}
      <Label x={690} y={520} anchor="start" size="sm" weight={650} tone="success" wrap={290} show={s === 4} delay={2}>
        March 2 and March 6 pass. March 3 was colder.
      </Label>

      <Arrow from={[X + W, rowY(3)]} to={[YX, rowY(2)]} tone="danger" trim={[6, 6]} show={s === 5} delay={0.5} />
      <Label x={690} y={520} anchor="start" size="sm" weight={650} tone="danger" wrap={290} show={s === 5} delay={1.1}>
        LAG reads the row before: March 3, two days earlier
      </Label>

      <Table label="result" columns={['day', 'temp']} rows={[['', ''], ['', '']]} x={RX} y={TY} rowH={RH} colW={COLW} show={s === 6} />
      {WINNERS.map((t, i) => (
        <g key={t}>
          <Label x={RX + 14} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone="success" show={s === 6} delay={1.9}>
            {WEATHER[t]![0]}
          </Label>
          <Label x={RX + 179} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone="success" show={s === 6} delay={1.9}>
            {String(WEATHER[t]![1])}
          </Label>
        </g>
      ))}
      {s === 6 && WINNERS.map((t, i) => <Travel key={t} path={TO_RESULT[i]!} label={String(WEATHER[t]![1])} tone="success" delay={0.4 + i * 0.25} duration={1.3} absorb />)}
    </>
  );
}

export default defineChapter({
  title: 'Find the days that were warmer than the day before',
  steps: [
    { caption: 'One temperature per day. Which days were warmer than the **day before**? Look closely: March 4 was never measured.' },
    { caption: 'A row cannot see another row. So use the table twice: `t` plays today, `y` plays yesterday. This is a **self-join**.' },
    { caption: 'The `ON` line pairs each day with the row exactly **one day earlier**. March 2 meets March 1, March 3 meets March 2, and March 6 meets March 5.', duration: 9500 },
    { caption: 'March 1 and March 5 find no partner, so the join drops them. That is correct: there is nothing to compare them with.' },
    { caption: 'Both temperatures now sit in one row, so `WHERE` can compare them. 24 beats 20 and 29 beats 27, but 22 does not beat 24.' },
    {
      caption: 'Careful with `LAG`, which reads the **previous row**. For March 5 that is March 3, not the day before. March 5 would be returned by mistake.',
      duration: 9500,
      checkpoint: {
        prompt: 'If we compared with the previous row instead, which day would March 5 be compared with?',
        options: ['March 3', 'March 4', 'Nothing'],
        answer: 0,
        explanation: 'March 4 has no row, so the row just before March 5 is March 3.',
      },
    },
    { caption: 'The answer is March 2 and March 6. Say it as: *join the table to itself on the date minus one day, then compare*.', duration: 7500 },
  ],
  Scene,
});
