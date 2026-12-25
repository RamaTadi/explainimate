'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, codeLineY, defineChapter, useLessonClock, type Tone } from '@/lesson';

const Q = `SELECT dept, COUNT(*) AS n
FROM employees
WHERE salary >= 3000
GROUP BY dept
HAVING COUNT(*) >= 2
ORDER BY n DESC
LIMIT 1;`;
const Q_BAD = Q.replace('WHERE salary >= 3000', 'WHERE n >= 2');

// stations in run order: [label, written line]
const STATIONS: [string, number][] = [
  ['FROM', 2],
  ['WHERE', 3],
  ['GROUP BY', 4],
  ['HAVING', 5],
  ['SELECT', 1],
  ['ORDER BY', 6],
  ['LIMIT', 7],
];

// what is in hand after each station (step = station index + 1)
const STATE: { head: string; detail: string }[] = [
  { head: '7 rows', detail: 'all employees: Ana, Ben, Cy, Di, Eve, Fay, Gus' },
  { head: '6 rows', detail: 'Gus (salary 2000) removed' },
  { head: '3 groups', detail: 'Sales: 3 rows · IT: 2 rows · HR: 1 row' },
  { head: '2 groups', detail: 'HR dropped: its count 1 is below 2' },
  { head: 'columns dept, n', detail: 'Sales 3 · IT 2 (the alias n exists from here on)' },
  { head: 'sorted by n DESC', detail: 'Sales 3, then IT 2' },
  { head: '1 row', detail: 'Sales 3' },
];

const CY = 172;
const LH = 38;
const SX = 620;
const SW = 330;
const stY = (i: number) => codeLineY(CY, i + 1, LH);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cur = s >= 1 && s <= 7 ? s - 1 : -1;
  const bad = s === 8;
  const line = cur >= 0 ? STATIONS[cur]![1] : -1;
  const state = cur >= 0 ? STATE[cur]! : null;
  return (
    <>
      <SceneTitle sub="written SELECT-first, run FROM-first">The logical order of a query</SceneTitle>

      <Label x={40} y={CY - 18} anchor="start" size="xs" tone="faint" mono show={c.at(1)}>
        written order
      </Label>
      <CodeBlock x={40} y={CY} w={450} lineH={LH} lang="sql" code={bad ? Q_BAD : Q} highlight={bad ? [3] : line > 0 ? [line] : []} highlightTone={bad ? 'danger' : 'accent'} focus={line > 0 || bad} />

      <Label x={SX} y={CY - 18} anchor="start" size="xs" tone="faint" mono show={c.at(1)}>
        run order
      </Label>
      {STATIONS.map(([name, ln], i) => {
        const on = i === cur;
        const tone: Tone = bad && (i === 1 || i === 4) ? (i === 1 ? 'danger' : 'accent') : on ? 'accent' : cur > i || s === 9 ? 'ink' : 'faint';
        return (
          <g key={name}>
            <Arrow from={[492, codeLineY(CY, ln, LH)]} to={[SX - 6, stY(i)]} tone={on ? 'accent' : 'faint'} width="hair" show={c.at(1) && !bad} delay={s === 1 ? 0.1 * i : 0} />
            <Box x={SX + SW / 2} y={stY(i)} w={SW} h={LH - 6} tone={tone} fill={on || (bad && (i === 1 || i === 4)) ? 'soft' : 'surface'} glow={on && i === 4} show={c.at(1)} delay={s === 1 ? 0.1 * i : 0} />
            <Label x={SX + 16} y={stY(i)} anchor="start" size="sm" mono weight={650} tone={tone} show={c.at(1)} delay={s === 1 ? 0.1 * i : 0}>
              {`${i + 1}  ${name}`}
            </Label>
          </g>
        );
      })}

      {/* what is in hand */}
      <Box x={500} y={580} w={920} h={130} fill="surface" tone="faint" tag="what this step hands on" show={state !== null} />
      <Label x={70} y={560} anchor="start" size="md" weight={700} tone="accent" show={state !== null}>
        {state?.head ?? ''}
      </Label>
      <Label x={70} y={610} anchor="start" size="sm" tone="muted" show={state !== null}>
        {state?.detail ?? ''}
      </Label>

      <Box x={500} y={580} w={920} h={130} fill="soft" tone="danger" show={bad} />
      <Label x={500} y={560} size="md" weight={700} tone="danger" show={bad}>
        ERROR: column &quot;n&quot; does not exist
      </Label>
      <Label x={500} y={610} size="sm" tone="muted" show={bad}>
        WHERE runs at step 2; n is created at step 5
      </Label>

      <Label x={500} y={590} size="sm" tone="muted" wrap={880} show={s === 9}>
        The database may physically do the work in another way, but the result is always as if it ran in this order.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Written order vs run order',
  steps: [
    { caption: 'A query you **write** starting with `SELECT`. But the database does not **run** it top to bottom.' },
    { caption: 'It runs the clauses in a fixed **logical order**. Step 1 is `FROM`: pick the table. All seven employee rows are in hand.' },
    { caption: 'Step 2, `WHERE`, tests each row on its own and removes Gus, who earns 2000. Six rows go on.' },
    { caption: 'Step 3, `GROUP BY`, forms one group per department: Sales 3, IT 2, HR 1.' },
    { caption: 'Step 4, `HAVING`, tests each group\'s count and drops HR, which has only 1.' },
    { caption: 'Only now, at step 5, does `SELECT` run: it computes `dept` and `COUNT(*)` and **names it n**. Before this step, `n` does not exist.', duration: 8000 },
    { caption: 'Step 6, `ORDER BY n DESC`, sorts the result. It runs **after** SELECT, so it can use the alias `n`.' },
    { caption: 'Step 7, `LIMIT 1`, keeps the first row: Sales with 3.' },
    {
      caption: 'Try `WHERE n >= 2`: it fails with **column "n" does not exist**. WHERE runs at step 2, three steps before the alias is made. Test the aggregate in `HAVING` instead.',
      duration: 9000,
      checkpoint: {
        prompt: 'The alias n is created in SELECT. Can WHERE use it?',
        options: ['Yes: it is in the same query', 'No: WHERE runs before SELECT'],
        answer: 1,
        explanation: 'WHERE is step 2 and SELECT is step 5, so n does not exist yet when WHERE runs.',
      },
    },
    { caption: 'The interview line: SQL is written SELECT-first but runs **FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT**. That is why an alias works in ORDER BY but not in WHERE.' },
  ],
  Scene,
});
