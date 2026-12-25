'use client';
import { Box, CodeBlock, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: success = earns over 100K (counts as 1), muted = does not (counts as 0), accent = the share, danger = dropped / wrong.
const QUERY = `SELECT dept,
  AVG(CASE WHEN salary > 100000
      THEN 1.0 ELSE 0 END) AS share
FROM employees
GROUP BY dept
HAVING COUNT(*) >= 10
ORDER BY share DESC
LIMIT 3;`;
const BY_HAND = `SELECT dept,
  SUM(CASE WHEN salary > 100000
      THEN 1 ELSE 0 END) / COUNT(*) AS share
FROM employees
GROUP BY dept;`;

/** dept, employees, employees over 100K, share, rank after sorting (-1 = removed by HAVING) */
const DEPTS = [
  ['Sales', 10, 4, '0.40', 2],
  ['Legal', 4, 3, '0.75', -1],
  ['Data', 10, 6, '0.60', 0],
  ['HR', 10, 1, '0.10', 3],
  ['Eng', 12, 6, '0.50', 1],
] as const;

const TOP = 432;
const GAP = 60;
const CELL = 34;
const CX = 140;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sorted = c.during(5, 6) || s === 8;
  const trap = s === 7;

  return (
    <>
      <SceneTitle>Departments with the most high earners</SceneTitle>
      <CodeBlock x={40} y={86} w={640} lineH={32} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [5], 2: [2, 3], 4: [6], 5: [7], 6: [8], 8: [1] })} show={!trap} />
      <CodeBlock x={40} y={86} w={720} lineH={32} lang="sql" code={BY_HAND} focus highlight={[2, 3]} highlightTone="danger" show={trap} />

      <Label x={590} y={TOP - 38} anchor="start" size="xs" mono tone="muted" show={s >= 1}>
        people
      </Label>
      <Label x={700} y={TOP - 38} anchor="start" size="xs" mono tone="accent" show={s >= 3}>
        share
      </Label>
      <Label x={CX - 14} y={TOP - 38} anchor="start" size="xs" tone="muted">
        one square = one employee
      </Label>

      {DEPTS.map(([dept, n, high, share, rank], d) => {
        const gone = rank < 0 && s >= 5 && !trap;
        const cut = rank === 3 && (s === 6 || s === 8);
        const out = (rank < 0 && s === 4) || cut;
        const row = sorted ? Math.max(rank, 0) : d;
        const kept = s === 4 || s === 6 || s === 8;
        return (
          <Place key={dept} x={0} y={TOP + row * GAP} from="none" show={!gone && !(s === 8 && cut)} opacity={out ? 0.6 : 1} delay={s === 5 ? 0.3 : out ? 0.8 : 0}>
            <Label x={40} anchor="start" size="sm" weight={650} from="none">
              {dept}
            </Label>
            {Array.from({ length: n }, (_, i) => {
              const rich = i < high && s >= 2;
              const tone: Tone = rich ? 'success' : 'muted';
              return <Box key={i} x={CX + i * CELL} y={0} w={CELL - 6} h={CELL - 4} radius={6} tone={tone} fill={rich ? 'soft' : 'surface'} label={s >= 2 ? (rich ? '1' : '0') : undefined} labelSize="xs" mono from="none" />;
            })}
            <Label x={590} anchor="start" size="sm" mono tone={out && rank < 0 ? 'danger' : 'ink'} show={s >= 1} delay={s === 1 ? 0.3 + d * 0.15 : 0}>
              {String(n)}
            </Label>
            <Label key={trap ? 'int' : 'avg'} x={700} anchor="start" size="sm" mono weight={700} tone={trap ? 'danger' : 'accent'} show={s >= 3} delay={s === 3 || trap ? 0.3 + d * 0.3 : 0}>
              {trap ? '0' : share}
            </Label>
            <Label x={800} anchor="start" size="sm" weight={650} tone={rank < 0 ? 'danger' : 'success'} show={kept && !(s >= 6 && cut)} delay={0.6}>
              {s === 4 ? (rank < 0 ? 'only 4: drop' : 'keep') : `place ${rank + 1}`}
            </Label>
            <Label x={800} anchor="start" size="sm" weight={650} tone="danger" show={s === 6 && cut} delay={0.6}>
              place 4: cut
            </Label>
          </Place>
        );
      })}

      <Label x={715} y={200} anchor="start" size="sm" weight={650} tone="accent" wrap={265} show={s === 0}>
        Goal: top 3 departments by share of people over 100K, with at least 10 people
      </Label>
      <Label x={715} y={200} anchor="start" size="sm" weight={650} tone="accent" wrap={265} show={s === 3}>
        The average of 1s and 0s is the share of 1s
      </Label>
      <Label x={785} y={180} anchor="start" size="sm" weight={650} tone="danger" wrap={205} show={trap} delay={0.6}>
        6 / 10 with whole numbers is 0, not 0.6
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the top 3 departments by share of employees earning over 100K',
  steps: [
    { caption: 'Five departments, and one square per employee. We want the three with the **largest share** of people earning over 100,000. Departments with fewer than 10 people do not count.', duration: 9000 },
    { caption: '`GROUP BY dept` makes one group per department. The groups have different sizes, so we compare **shares**, not head counts.' },
    { caption: '`CASE` turns each employee into a number: **1** if they earn over 100,000, otherwise **0**.' },
    { caption: 'The **average** of ones and zeros is exactly the share of ones. In Data, 6 ones among 10 people give 0.60.' },
    {
      caption: '`HAVING` filters whole groups after they are counted. Legal has the best share, 0.75, but only 4 people, so it is removed.',
      duration: 8500,
      checkpoint: {
        prompt: 'Legal has a share of 0.75 but only 4 employees. Which clause removes it?',
        options: ['WHERE COUNT(*) >= 10', 'HAVING COUNT(*) >= 10', 'LIMIT 3'],
        answer: 1,
        explanation: 'WHERE checks single rows before grouping, so it cannot use a count. HAVING checks the finished groups.',
      },
    },
    { caption: '`ORDER BY share DESC` sorts the remaining departments, largest share first.' },
    { caption: '`LIMIT 3` keeps the first three. HR is fourth, so it is cut.' },
    { caption: 'A trap: dividing two **whole numbers** in PostgreSQL throws away the part after the point, so every share becomes 0. Writing `1.0` in the average avoids it.', duration: 9500 },
    { caption: 'The result: Data, Eng and Sales. Say it as: *average a 1-or-0 flag per group, filter group size with HAVING, sort, take three*.' },
  ],
  Scene,
});
