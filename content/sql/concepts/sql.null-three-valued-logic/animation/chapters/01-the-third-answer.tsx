'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type V = 'TRUE' | 'FALSE' | 'UNKNOWN';
const TONE: Record<V, Tone> = { TRUE: 'success', FALSE: 'danger', UNKNOWN: 'warning' };

const EMP = [
  ['Asha', 0],
  ['Ben', null],
  ['Chen', 500],
] as const;

const HEAD = 'SELECT name, bonus\nFROM employees\n';
const STATES: Record<number, { code: string; v: readonly V[] }> = {
  0: { code: `${HEAD}WHERE bonus = NULL;`, v: ['UNKNOWN', 'UNKNOWN', 'UNKNOWN'] },
  3: { code: `${HEAD}WHERE bonus <> 0;`, v: ['FALSE', 'UNKNOWN', 'TRUE'] },
  6: { code: `${HEAD}WHERE bonus <> 0 OR bonus IS NULL;`, v: ['FALSE', 'TRUE', 'TRUE'] },
};

const AND_T = [
  ['TRUE', 'TRUE', 'FALSE', 'UNKNOWN'],
  ['FALSE', 'FALSE', 'FALSE', 'FALSE'],
  ['UNKNOWN', 'UNKNOWN', 'FALSE', 'UNKNOWN'],
];
const OR_T = [
  ['TRUE', 'TRUE', 'TRUE', 'TRUE'],
  ['FALSE', 'TRUE', 'FALSE', 'UNKNOWN'],
  ['UNKNOWN', 'TRUE', 'UNKNOWN', 'UNKNOWN'],
];

const TY = 330;
const RH = 60;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const logic = c.during(4, 5);
  const st = c.pick(STATES);
  const judged = !logic && (c.at(1) || c.during(3, 3) || c.at(6)) && !(c.during(0, 0));
  const passed = !logic && c.at(2);
  const result = EMP.filter((_, i) => st.v[i] === 'TRUE');
  const highlightRows: Record<number, Tone> = {};
  if (judged) st.v.forEach((v, i) => (highlightRows[i] = TONE[v]));
  const or = c.at(5);
  return (
    <>
      <SceneTitle sub="a comparison with NULL is neither true nor false">TRUE, FALSE and UNKNOWN</SceneTitle>

      {/* query phase */}
      <CodeBlock x={40} y={130} w={920} lineH={40} lang="sql" code={st.code} highlight={[3]} highlightTone={c.at(6) ? 'success' : 'accent'} show={!logic} />
      <Table x={40} y={TY} label="employees" columns={['name', 'bonus']} colW={[120, 120]} rowH={RH} rows={EMP} highlightRows={highlightRows} show={!logic} />
      {EMP.map((r, i) => (
        <Label key={`${st.code}-${r[0]}`} x={300} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone={TONE[st.v[i]!]} show={judged}>
          {st.v[i]}
        </Label>
      ))}
      <Label x={300} y={TY + RH * 4 + 40} anchor="start" size="sm" tone="muted" wrap={680} show={c.during(1, 1)}>
        0 = NULL? NULL = NULL? Nobody can say.
      </Label>
      <Arrow from={[470, TY + RH * 2]} to={[560, TY + RH * 2]} tone="success" show={passed && !logic} />
      <Table
        x={590}
        y={TY}
        label={`result: ${result.length} row${result.length === 1 ? '' : 's'}`}
        columns={['name', 'bonus']}
        colW={[120, 120]}
        rowH={RH}
        rows={result}
        rowKeys={result.map((r) => `${st.code}-${r[0]}`)}
        show={passed && !logic}
      />
      <Label x={710} y={TY + RH * 2} size="sm" weight={620} tone="warning" wrap={260} show={c.during(2, 2)}>
        empty: WHERE keeps only TRUE
      </Label>
      <Label x={590} y={TY + RH * 3 + 20} anchor="start" size="sm" weight={620} tone="warning" wrap={400} show={c.during(3, 3)}>
        Ben: not in = 0, not in &lt;&gt; 0
      </Label>
      <Label x={590} y={TY + RH * 4} anchor="start" size="sm" weight={620} tone="success" wrap={400} show={c.at(6)}>
        IS NULL: always TRUE or FALSE
      </Label>

      {/* truth tables */}
      <Table
        x={190}
        y={190}
        label={or ? 'a OR b' : 'a AND b'}
        columns={[or ? 'OR' : 'AND', 'TRUE', 'FALSE', 'UNKNOWN']}
        colW={[150, 150, 150, 170]}
        rowH={64}
        rows={or ? OR_T : AND_T}
        rowKeys={[`${or}-t`, `${or}-f`, `${or}-u`]}
        highlightRows={or ? { 0: 'success', 2: 'warning' } : { 1: 'danger', 2: 'warning' }}
        highlightCols={or ? { 1: 'success' } : { 2: 'danger' }}
        show={logic}
      />
      <Label x={500} y={510} size="sm" weight={620} tone={or ? 'success' : 'danger'} show={logic}>
        {or ? 'TRUE OR anything = TRUE' : 'FALSE AND anything = FALSE'}
      </Label>
      <Label x={500} y={560} size="sm" weight={620} tone="warning" show={logic}>
        {or ? 'FALSE OR UNKNOWN = UNKNOWN' : 'TRUE AND UNKNOWN = UNKNOWN'}
      </Label>
      <Label x={500} y={640} size="sm" mono weight={620} tone="warning" show={or && logic}>
        NOT UNKNOWN = UNKNOWN
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The third answer: UNKNOWN',
  steps: [
    { caption: 'Ben\'s bonus is NULL (unknown). So `WHERE bonus = NULL` looks like the way to find him. Watch what happens.' },
    { caption: 'In SQL, a comparison with NULL gives a **third** answer: **UNKNOWN**. Is 0 equal to an unknown value? Nobody can say. Is one unknown equal to another unknown? Nobody can say either.', duration: 8500 },
    {
      caption: 'WHERE keeps a row only when its condition is **TRUE**. FALSE and UNKNOWN are both dropped. So the result is **empty**: no error, just no rows.',
      checkpoint: {
        prompt: 'Every row gave UNKNOWN. How many rows does `WHERE bonus = NULL` return?',
        options: ['1: Ben', '0', 'all 3'],
        answer: 1,
        explanation: 'WHERE needs TRUE. UNKNOWN is not TRUE, so no row passes, not even Ben.',
      },
      duration: 8000,
    },
    { caption: 'The same trap hides in `bonus <> 0`. Asha gives FALSE, Chen TRUE, and Ben UNKNOWN, so Ben is dropped again. He is in neither `= 0` nor `<> 0`.', duration: 8000 },
    { caption: 'With AND, ask: could the unknown change the answer? **FALSE AND anything is FALSE**, so FALSE AND UNKNOWN is FALSE. But TRUE AND UNKNOWN depends on the unknown, so it stays UNKNOWN.', duration: 9000 },
    { caption: 'With OR, **TRUE OR anything is TRUE**, but FALSE OR UNKNOWN stays UNKNOWN. And NOT UNKNOWN is still UNKNOWN: flipping an unknown does not make it known.', duration: 8500 },
    { caption: 'The fix: **IS NULL** and **IS NOT NULL** always answer TRUE or FALSE, never UNKNOWN. `bonus <> 0 OR bonus IS NULL` says exactly what we mean, and Ben comes back.', duration: 8500 },
  ],
  Scene,
});
