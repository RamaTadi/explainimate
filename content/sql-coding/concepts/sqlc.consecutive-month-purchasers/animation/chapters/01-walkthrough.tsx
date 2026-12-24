'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = a month with a purchase, accent = previous month plus one, success = in a row, danger = not in a row / the mistake.
const QUERY = `SELECT DISTINCT customer
FROM (
  SELECT customer, month, LAG(month) OVER (
    PARTITION BY customer ORDER BY month) AS prev
  FROM (SELECT DISTINCT customer,
      DATE_TRUNC('month', bought_on) AS month
    FROM purchases) AS m
) AS t
WHERE month = prev + INTERVAL '1 month';`;

const MONTHS = ['Dec 2025', 'Jan 2026', 'Feb 2026', 'Mar 2026'];
const SHORT = ['Dec', 'Jan', 'Feb', 'Mar'];
const NUMBER = ['12', '1', '2', '3'];
const PEOPLE = [
  { name: 'Asha', buys: [[0, 'Dec 20'], [1, 'Jan 5']], active: [0, 1], step: 2, ok: true },
  { name: 'Ben', buys: [[1, 'Jan 10'], [1, 'Jan 28'], [3, 'Mar 2']], active: [1, 3], step: 3, ok: false },
  { name: 'Cara', buys: [[2, 'Feb 14'], [3, 'Mar 30']], active: [2, 3], step: 4, ok: true },
] as const;
const X = (m: number) => 235 + m * 190;
const Y = [465, 555, 645];
/** "Previous month + 1 month" always moves exactly one column to the right. */
const HOP: Point[][] = PEOPLE.map((p, i) => [[X(p.active[0]), Y[i]!], [X(p.active[0] + 1), Y[i]!]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 5;
  const note = c.pick<string>({
    0: 'Goal: customers with purchases in two months in a row',
    1: 'One mark per customer and month. Ben’s two January days become one.',
    2: 'December + 1 month = January, and Asha bought in January',
    3: 'January + 1 month = February, but Ben’s next month is March',
    4: 'February + 1 month = March. The days do not matter.',
    5: 'Month numbers only: 12 + 1 = 13, but January is 1. Asha is lost.',
    6: 'Asha and Cara bought in two months in a row',
  });

  return (
    <>
      <SceneTitle>Two months in a row</SceneTitle>
      <CodeBlock x={40} y={86} w={790} lineH={28} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [5, 6, 7], 2: [3, 4, 9], 5: [6, 9], 6: [1] })} highlightTone={trap ? 'danger' : 'accent'} />

      {MONTHS.map((m, i) => (
        <Label key={m} x={X(i)} y={404} size="sm" weight={650} tone="muted">
          {m}
        </Label>
      ))}
      {PEOPLE.map((p, i) => {
        const y = Y[i]!;
        const checked = s >= p.step;
        const dimmed = (s === 6 && !p.ok) || (trap && i !== 0);
        const bad = trap && i === 0;
        return (
          <g key={p.name} opacity={dimmed ? 0.35 : 1}>
            <Label x={40} y={y} anchor="start" size="sm" weight={700}>
              {p.name}
            </Label>
            {MONTHS.map((m, k) => (
              <Box key={m} x={X(k)} y={y} w={176} h={66} radius={8} tone="faint" fill="none" strokeWidth="hair" />
            ))}
            {p.buys.map(([m, d], k) => {
              const same = p.buys.filter((b) => b[0] === m);
              const pos = same.findIndex((b) => b[1] === d);
              return (
                <Label key={d} x={X(m)} y={y + (same.length > 1 ? (pos === 0 ? -15 : 15) : 0)} size="sm" mono weight={600} tone="info" show={s === 0} delay={0.2 + k * 0.1}>
                  {d}
                </Label>
              );
            })}
            {p.active.map((m, k) => {
              const hit = checked && k === 1;
              const tone: Tone = bad ? 'danger' : hit && p.ok ? 'success' : 'info';
              return <Box key={`${m}${tone}`} x={X(m)} y={y} w={112} h={46} label={bad ? NUMBER[m]! : SHORT[m]!} labelSize="sm" mono tone={tone} fill="soft" show={c.at(1)} delay={s === 1 ? 0.4 : s === p.step && k === 1 ? 1.5 : 0} />;
            })}
            {!p.ok && (
              <Label x={X(2)} y={y} size="sm" weight={650} tone="danger" show={checked && !trap} delay={s === p.step ? 1.5 : 0}>
                no purchase
              </Label>
            )}
            <Label key={bad ? 'b' : 'v'} x={905} y={y} anchor="start" size="md" weight={800} tone={p.ok && !bad ? 'success' : 'danger'} show={checked} delay={s === p.step || bad ? 1.7 : 0}>
              {p.ok && !bad ? '✓' : '✗'}
            </Label>
          </g>
        );
      })}
      {PEOPLE.map((p, i) => (s === p.step || (trap && i === 0) ? <Travel key={`${s}${i}`} path={HOP[i]!} label={trap ? '12 + 1' : '+ 1 month'} tone={trap ? 'danger' : 'accent'} delay={0.4} duration={1.1} absorb /> : null))}

      <Label key={s} x={40} y={714} anchor="start" size="sm" weight={650} tone={trap ? 'danger' : s === 6 ? 'success' : 'accent'} wrap={930} delay={c.during(2, 5) ? 1.7 : 0.4}>
        {note}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find customers who bought in two months in a row',
  steps: [
    { caption: 'Seven purchases, placed in their months. Which customers bought something in **two calendar months in a row**?' },
    { caption: '`DATE_TRUNC` cuts each date down to its month. `DISTINCT` then keeps one row per customer and month, so Ben’s two purchases in January count once.', duration: 8500 },
    { caption: '`LAG` fetches the previous month with a purchase. For Asha’s January that is December. December plus one month **is** January, so this is a match.', duration: 8500 },
    {
      caption: 'Ben bought in January and then in March. January plus one month is February, which is not March. There is a gap, so Ben does not match.',
      duration: 8500,
      checkpoint: {
        prompt: 'Ben has purchases in January and March. LAG gives January as the month before March. Does Ben qualify?',
        options: ['Yes, the two months are neighbours in the list', 'No, February is missing'],
        answer: 1,
        explanation: 'LAG returns the previous row, not the previous calendar month. That is why the outer query checks for exactly one month.',
      },
    },
    { caption: 'Cara bought on February 14 and March 30. That is 44 days apart, but the **months** follow each other, so Cara matches.' },
    { caption: 'The common mistake is to compare only month numbers. December is 12 and January is 1, so 12 + 1 does not match, and every pair across the new year is lost.', duration: 9500 },
    { caption: 'The result: Asha and Cara. Say it as: *one row per customer and month, lag the month, check that it is exactly one month earlier*.' },
  ],
  Scene,
});
