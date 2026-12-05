'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const CONTACTS = [
  ['Asha', '98-111', null],
  ['Ben', null, '22-555'],
  ['Chen', null, null],
  ['Dana', "''", '22-777'],
] as const;

const CODE: Record<number, string> = {
  0: 'SELECT name, mobile, landline\nFROM contacts;',
  1: 'SELECT name\nFROM contacts\nWHERE mobile IS NULL;',
  2: "SELECT name,\n  COALESCE(mobile, landline, 'none') AS phone\nFROM contacts;",
  4: "SELECT name,\n  COALESCE(NULLIF(mobile, ''), landline, 'none') AS phone\nFROM contacts;",
};
const RESULT: Record<number, { cols: string[]; rows: (string | null)[][] }> = {
  1: { cols: ['name'], rows: [['Ben'], ['Chen']] },
  3: { cols: ['name', 'phone'], rows: [['Asha', '98-111'], ['Ben', '22-555'], ['Chen', 'none'], ['Dana', "''"]] },
  4: { cols: ['name', 'phone'], rows: [['Asha', '98-111'], ['Ben', '22-555'], ['Chen', 'none'], ['Dana', '22-777']] },
};

const TY = 330;
const RH = 56;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

const FUNCS = [
  ['COALESCE(a, b, ...)', 'SQL standard, any number of values: works everywhere', 'accent'],
  ['IFNULL(a, b)', 'MySQL and SQLite: two values only', 'ink'],
  ['ISNULL(a, b)', 'SQL Server: two values only', 'ink'],
] as const;

function Scene() {
  const c = useLessonClock();
  const final = c.at(6);
  const codeKey = c.pick<number>({ 0: 0, 1: 1, 2: 2, 4: 4 });
  const resKey = c.pick<number>({ 0: 0, 1: 1, 2: 0, 3: 3, 4: 4, 6: 0 });
  const res = RESULT[resKey];
  const srcRows: Record<number, Tone> = {};
  if (c.during(1, 1)) [1, 2].forEach((i) => (srcRows[i] = 'accent'));
  if (c.during(3, 3)) srcRows[3] = 'warning';
  if (c.during(4, 4)) srcRows[3] = 'success';
  const resRows: Record<number, Tone> = c.during(3, 3) ? { 3: 'warning' } : c.during(4, 4) ? { 3: 'success' } : {};
  return (
    <>
      <SceneTitle sub="test for NULL, replace it, or turn a value into NULL">Working with NULL</SceneTitle>

      <CodeBlock x={40} y={130} w={920} lineH={40} lang="sql" code={CODE[codeKey]!} highlight={c.during(1, 1) ? [3] : c.during(2, 5) ? [2] : []} show={!final} />

      <Table x={40} y={TY} label="contacts" columns={['name', 'mobile', 'landline']} colW={[100, 130, 130]} rowH={RH} rows={CONTACTS} highlightRows={srcRows} highlightCols={c.during(2, 2) ? { 1: 'accent', 2: 'info' } : {}} show={!final} />

      {/* COALESCE reading order */}
      <Label x={420} y={rowY(0)} anchor="start" size="sm" weight={620} tone="accent" wrap={540} show={c.during(2, 2)}>
        1. mobile, if it is not NULL
      </Label>
      <Label x={420} y={rowY(1)} anchor="start" size="sm" weight={620} tone="info" wrap={540} show={c.during(2, 2)}>
        2. otherwise landline
      </Label>
      <Label x={420} y={rowY(2)} anchor="start" size="sm" weight={620} tone="muted" wrap={540} show={c.during(2, 2)}>
        3. otherwise the text 'none'
      </Label>

      <Arrow from={[420, TY + RH * 2.5]} to={[530, TY + RH * 2.5]} tone="accent" show={!!res} />
      <Table
        x={560}
        y={TY}
        label="result"
        columns={res?.cols ?? []}
        colW={[110, 160]}
        rowH={RH}
        rows={res?.rows ?? []}
        rowKeys={(res?.rows ?? []).map((r) => `${res?.cols.length}-${r[0]}`)}
        highlightRows={resRows}
        show={!!res}
      />
      <Label x={560} y={rowY(2) + 30} anchor="start" size="sm" weight={620} tone="muted" wrap={440} show={c.during(1, 1)}>
        not Dana: '' is a value, not NULL
      </Label>
      <Label x={560} y={rowY(4) + 30} anchor="start" size="sm" weight={620} tone="warning" wrap={400} show={c.during(3, 3)}>
        COALESCE skips only NULL
      </Label>
      <Label x={560} y={rowY(4) + 30} anchor="start" size="sm" weight={620} tone="success" wrap={400} show={c.during(4, 4)}>
        NULLIF made '' into NULL
      </Label>

      <Box x={500} y={690} w={900} h={70} tone="info" fill="soft" show={c.during(5, 5)}>
        <Label size="sm" mono weight={600}>
          {'sales / NULLIF(visits, 0)   -- NULL, not an error'}
        </Label>
      </Box>

      {FUNCS.map(([f, who, tone], i) => (
        <Box key={f} x={500} y={240 + i * 130} w={760} h={100} tone={tone} fill="soft" show={final} delay={i * 0.15}>
          <Label y={-14} size="md" mono weight={600}>
            {f}
          </Label>
          <Label y={26} size="sm" tone="muted">
            {who}
          </Label>
        </Box>
      ))}
      <Label x={500} y={640} size="sm" weight={620} tone="success" show={final} delay={0.5}>
        COALESCE(bonus, 0) is the everyday way to turn NULL into 0.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Test, replace and create NULLs',
  steps: [
    { caption: 'A contacts table with gaps. Some numbers are **NULL** (unknown). Dana\'s mobile is different: it is an empty string `\'\'`, a real value with no characters.' },
    { caption: '**IS NULL** tests for a missing value, and **IS NOT NULL** for a present one. `mobile IS NULL` finds Ben and Chen. Dana is not included: `\'\'` is not NULL.' },
    { caption: '**COALESCE** takes a list of values and returns the **first one that is not NULL**, reading left to right. Here: the mobile, else the landline, else the text \'none\'.' },
    {
      caption: 'Asha gets her mobile, Ben his landline, Chen falls through to \'none\'. Dana gets `\'\'`: COALESCE skips **only NULL**, and an empty string is a value.',
      checkpoint: {
        prompt: "Dana's mobile is '' and her landline is 22-777. What does `COALESCE(mobile, landline, 'none')` give?",
        options: ['22-777', "'' (the empty string)", "'none'"],
        answer: 1,
        explanation: "COALESCE stops at the first value that is not NULL. '' is not NULL, so it stops at Dana's mobile.",
      },
      duration: 8500,
    },
    { caption: '**NULLIF(a, b)** gives NULL when a equals b, and a otherwise. `NULLIF(mobile, \'\')` turns Dana\'s empty mobile into NULL, so COALESCE moves on to her landline.', duration: 8000 },
    { caption: 'NULLIF has a second everyday use: dividing by `NULLIF(visits, 0)` gives NULL when visits is 0, instead of a division-by-zero error that stops the query.' },
    { caption: 'Some databases have two-value versions: **IFNULL** in MySQL and SQLite, **ISNULL** in SQL Server. **COALESCE** is standard, takes any number of values and works everywhere, so prefer it.', duration: 8500 },
  ],
  Scene,
});
