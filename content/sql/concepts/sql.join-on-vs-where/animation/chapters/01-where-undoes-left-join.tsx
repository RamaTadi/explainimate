'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const RH = 42;
const MID = { x: 40, y: 430, w: [90, 90, 100] };
const RES = { x: 640, y: 430, w: [90, 90, 100] };
const BOTTOM = 722;

type Row = (string | number | null)[];
const JOINED: Row[] = [
  ['Asha', 101, '30.00'],
  ['Asha', 103, '8.00'],
  ['Ben', 104, '45.00'],
  ['Chen', 102, '12.50'],
  ['Dana', null, null],
];
type V = 'TRUE' | 'FALSE' | 'UNKNOWN';
const VERDICT: V[] = ['TRUE', 'FALSE', 'TRUE', 'FALSE', 'UNKNOWN'];
const VTONE: Record<V, Tone> = { TRUE: 'success', FALSE: 'danger', UNKNOWN: 'warning' };
const WHERE_RESULT: Row[] = [JOINED[0]!, JOINED[2]!];
const ON_RESULT: Row[] = [JOINED[0]!, JOINED[2]!, ['Chen', null, null], ['Dana', null, null]];

const HEAD = 'SELECT c.name, o.id, o.amount\nFROM customers AS c\nLEFT JOIN orders AS o\n  ON o.customer_id = c.id\n';
const Q_WHERE = `${HEAD}WHERE o.amount > 20;`;
const Q_ON = `${HEAD} AND o.amount > 20;`;

const STAGES = ['1  FROM + JOIN ... ON', '2  WHERE', '3  SELECT'];
const stageY = (i: number) => 170 + i * 78;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const fixed = s >= 3;
  const activeStage = c.pick<number>({ 0: 0, 1: 1, 2: 2, 3: 0, 5: -1 });
  const result = fixed ? ON_RESULT : WHERE_RESULT;
  const midTint: Record<number, Tone> = {};
  if (s === 1 || s === 2) VERDICT.forEach((v, i) => (midTint[i] = VTONE[v]));
  const resTint: Record<number, Tone> = fixed && s <= 4 ? { 2: 'success', 3: 'success' } : {};
  return (
    <>
      <SceneTitle sub="the join runs first; WHERE filters what it built">ON vs WHERE in a LEFT JOIN</SceneTitle>

      <CodeBlock x={40} y={130} w={560} lineH={36} lang="sql" code={fixed ? Q_ON : Q_WHERE} highlight={c.pick<number[]>({ 0: [3, 4], 1: [5], 2: [5], 3: [4, 5], 5: [] })} highlightTone={s === 2 ? 'danger' : fixed ? 'success' : 'accent'} />

      {/* the order the parts run in */}
      {STAGES.map((st, i) => {
        const skip = fixed && i === 1;
        return <Box key={st} x={800} y={stageY(i)} w={330} h={56} label={skip ? '2  WHERE (none)' : st} mono labelSize="sm" tone={activeStage === i ? 'accent' : skip ? 'faint' : 'ink'} fill={activeStage === i ? 'soft' : 'surface'} glow={activeStage === i && s === 1} dashed={skip} />;
      })}
      {[0, 1].map((i) => (
        <Arrow key={i} from={[800, stageY(i) + 28]} to={[800, stageY(i + 1) - 28]} tone="muted" />
      ))}

      {/* rows after the join, before WHERE */}
      <Table x={MID.x} y={MID.y} columns={['name', 'id', 'amount']} colW={MID.w} rowH={RH} rows={JOINED} label="after the LEFT JOIN" highlightRows={midTint} dimRows={s === 2 ? [1, 3, 4] : []} show={!fixed} />
      {VERDICT.map((v, i) => (
        <Label key={i} x={340} y={MID.y + RH * (i + 1) + RH / 2} anchor="start" size="sm" mono weight={650} tone={VTONE[v]} show={s === 1 || s === 2} delay={s === 1 ? 0.3 + i * 0.3 : 0}>
          {i === 4 ? 'NULL > 20: UNKNOWN' : v}
        </Label>
      ))}

      <Table key={fixed ? 'on' : 'where'} x={RES.x} y={RES.y} columns={['name', 'id', 'amount']} colW={RES.w} rowH={RH} rows={result} rowKeys={result.map((r) => `${r[0]}-${r[1]}`)} label="result (temporary)" highlightRows={resTint} stagger={0.2} show={s === 2 || fixed} />

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        step 1: the LEFT JOIN keeps every customer, Dana with NULLs
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={900} show={s === 1}>
        WHERE keeps a row only when the test is TRUE
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={900} show={s === 2}>
        Chen and Dana are gone: the LEFT JOIN acts like an inner join
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={900} show={s === 3}>
        in ON it is part of the match: every customer survives
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 4}>
        right-table conditions: ON. Whole-row filters: WHERE.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A WHERE that undoes the LEFT JOIN',
  steps: [
    { caption: 'Goal: **every customer**, with their orders over 20.00 if any. The join runs **first**: the LEFT JOIN builds five rows, keeping Dana with NULL order columns.', duration: 8500 },
    { caption: 'Then `WHERE o.amount > 20` tests each finished row. 30 and 45 pass; 8 and 12.50 fail. Dana\'s row tests `NULL > 20`, which is **unknown**, not true.', duration: 9000 },
    {
      caption: 'WHERE keeps only TRUE rows, so **Chen and Dana disappear**. The rows the LEFT JOIN kept are filtered out afterwards: it now behaves like an inner join, with no error.',
      checkpoint: {
        prompt: 'Which customers are left after WHERE o.amount > 20?',
        options: ['All four customers', 'Asha and Ben only', 'Asha, Ben and Dana'],
        answer: 1,
        explanation: 'Only rows where the test is TRUE survive. Chen\'s 12.50 is FALSE and Dana\'s NULL > 20 is unknown, so both are dropped.',
      },
      duration: 9500,
    },
    { caption: 'The fix: move the test into `ON`. Now "over 20" is part of the **matching rule**. Chen has no order that matches, so the LEFT JOIN keeps him once with NULLs, just like Dana. Four rows.', duration: 10000 },
    { caption: 'Rule of thumb: in a LEFT JOIN, conditions on the **right** table go in `ON`. Conditions that should remove whole result rows go in `WHERE`. For an inner join both give the same rows.', duration: 9000 },
    { caption: 'The interview line: `ON` decides what **matches**, and unmatched left rows survive with NULLs; `WHERE` filters **after** the join, so a WHERE test on the right table turns a LEFT JOIN into an inner join.', duration: 9000 },
  ],
  Scene,
});
