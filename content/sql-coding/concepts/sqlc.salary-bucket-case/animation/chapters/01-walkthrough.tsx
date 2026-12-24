'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: High = success, Medium = info, Low = warning, Unknown = muted; danger = the wrong label; accent = the salary being tested.
const QUERY = `SELECT name, salary,
  CASE
    WHEN salary >= 80000 THEN 'High'
    WHEN salary >= 50000 THEN 'Medium'
    WHEN salary < 50000 THEN 'Low'
    ELSE 'Unknown'
  END AS bucket
FROM employees;`;
const SHORTCUT = `SELECT name, salary,
  CASE
    WHEN salary >= 80000 THEN 'High'
    WHEN salary >= 50000 THEN 'Medium'
    ELSE 'Low'
  END AS bucket
FROM employees;`;

const TESTS = ['salary >= 80000', 'salary >= 50000', 'salary < 50000', 'ELSE'] as const;
const LABELS = ['High', 'Medium', 'Low', 'Unknown'] as const;
const TONES: Tone[] = ['success', 'info', 'warning', 'muted'];
/** name, salary, index of the test that matches */
const EMPS = [
  ['Ana', 95000, 0],
  ['Ben', 42000, 2],
  ['Cara', 60000, 1],
  ['Dev', null, 3],
  ['Eli', 75000, 1],
] as const;
/** The employee tested in each step. */
const ORDER: Record<number, number> = { 1: 0, 2: 2, 3: 1, 4: 4, 5: 3 };

const TY = 412;
const RH = 50;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const gateY = (g: number) => 430 + g * 74;
const LANE_X = 470;
const BUCKET_X = 40 + 200;
const DOWN: Point[][] = EMPS.map((e, i) => [[230, rowY(i)], [LANE_X, gateY(0)], [LANE_X, gateY(e[2])]]);
const BACK: Point[][] = EMPS.map((e, i) => [[545, gateY(e[2])], [BUCKET_X + 65, rowY(i)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const emp = ORDER[s];
  const hit: number = emp === undefined ? -1 : EMPS[emp]![2];
  const trap = s === 6;
  /** Time the chip needs to reach its gate. */
  const arrive = 1.6;

  return (
    <>
      <SceneTitle>Label salaries with CASE</SceneTitle>
      <CodeBlock x={40} y={86} w={640} lineH={31} lang="sql" code={QUERY} focus highlight={hit >= 0 ? TESTS.map((_, g) => g + 3).slice(0, hit + 1) : s === 7 ? [6] : []} show={!trap} />
      <CodeBlock x={40} y={86} w={640} lineH={31} lang="sql" code={SHORTCUT} focus highlight={[5]} highlightTone="danger" show={trap} />

      <Table
        label="employees"
        columns={['name', 'salary', 'bucket']}
        rows={EMPS.map((e) => [e[0], e[1], ''])}
        x={40}
        y={TY}
        rowH={RH}
        colW={[90, 110, 135]}
        highlightRows={emp !== undefined ? { [emp]: 'accent' } : trap ? { 3: 'danger' } : {}}
      />
      {EMPS.map((e, i) => {
        const at = Number(Object.keys(ORDER).find((k) => ORDER[Number(k)] === i));
        return (
          <Label key={e[0]} x={BUCKET_X + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={TONES[e[2]]!} show={s >= at && !(trap && i === 3)} delay={s === at ? arrive + 1.4 : 0}>
            {LABELS[e[2]]}
          </Label>
        );
      })}
      <Label x={BUCKET_X + 14} y={rowY(3)} anchor="start" size="sm" mono weight={700} tone="danger" show={trap} delay={0.6}>
        Low
      </Label>

      {TESTS.map((test, g) => (
        <Box key={`${test}${s}`} x={730} y={gateY(g)} w={370} h={54} from="none" tone="muted" show={!trap}>
          <Box w={370} h={54} tone={TONES[g]!} fill="soft" show={g === hit} delay={arrive} />
          <Label x={-168} anchor="start" size="sm" mono from="none">
            {test}
          </Label>
          <Label x={168} anchor="end" size="sm" mono weight={700} tone={TONES[g]!} from="none">
            {LABELS[g]!}
          </Label>
        </Box>
      ))}
      {emp !== undefined && (
        <>
          <Travel key={`d${s}`} path={DOWN[emp]!} label={EMPS[emp]![1] === null ? 'NULL' : String(EMPS[emp]![1])} tone="accent" delay={0.2} duration={1.3} />
          <Travel key={`b${s}`} path={BACK[emp]!} label={LABELS[hit]!} tone={TONES[hit]!} delay={arrive + 0.4} duration={0.9} absorb />
        </>
      )}
      <Label x={450} y={rowY(2)} anchor="start" weight={650} tone="danger" wrap={500} show={trap} delay={0.4}>
        Dev’s salary is missing, but the report now says Dev is paid less than 50000
      </Label>
    </>
  );
}

export default defineChapter({
  title: "Label each employee's salary as Low, Medium or High",
  steps: [
    { caption: 'Five employees. Each needs a label: **High** from 80000 up, **Medium** from 50000 up, **Low** below that. Dev’s salary is missing: **NULL** means "no value".' },
    { caption: '`CASE` tests one row at a time, from top to bottom. Ana’s 95000 passes the first test, so Ana is High and the other tests are **never looked at**.', duration: 8500 },
    { caption: 'Cara’s 60000 fails the first test and passes the second. We need no `AND salary < 80000`: anyone above that has already left.', duration: 8500 },
    { caption: 'Ben’s 42000 fails twice and matches the third test: Low.' },
    { caption: 'Eli’s 75000 takes the same path as Cara: not 80000, but at least 50000. Medium.' },
    {
      caption: 'Dev’s salary is NULL. Comparing NULL with a number is never true, so all three tests fail and only `ELSE` is left: Unknown.',
      duration: 9500,
      checkpoint: {
        prompt: 'Dev’s salary is NULL. Which line gives Dev a label?',
        options: ["salary >= 50000", 'salary < 50000', 'ELSE'],
        answer: 2,
        explanation: 'A comparison with NULL is never true, not even "less than". Only ELSE catches it.',
      },
    },
    { caption: 'Many people write `ELSE \'Low\'` to save a line. Then ELSE catches the missing salary too, and Dev is **wrongly** labelled Low.', duration: 8500 },
    { caption: 'So test every bucket, and keep `ELSE` for missing values. Say it as: *CASE takes the first true test, and NULL falls through to ELSE*.' },
  ],
  Scene,
});
