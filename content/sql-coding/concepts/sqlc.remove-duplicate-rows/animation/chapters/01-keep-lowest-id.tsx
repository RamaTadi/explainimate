'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: info / accent / warning = the three groups, success = the id we keep, danger = a row to delete.
const FIND = `SELECT name, city, COUNT(*) AS copies
FROM contacts
GROUP BY name, city
HAVING COUNT(*) > 1;`;
const DELETE = `DELETE FROM contacts
WHERE id NOT IN (
  SELECT MIN(id)
  FROM contacts
  GROUP BY name, city
);`;
const TRAP = DELETE.replace('GROUP BY name, city', 'GROUP BY name');

type Row = readonly [id: number, name: string, city: string];
const STORED: Row[] = [
  [1, 'Ana', 'Pune'],
  [2, 'Ben', 'Delhi'],
  [3, 'Ana', 'Pune'],
  [4, 'Ana', 'Delhi'],
  [5, 'Ben', 'Delhi'],
  [6, 'Ana', 'Pune'],
];
const byId = (ids: number[]) => ids.map((id) => STORED[id - 1]!);
const GROUPED = byId([1, 3, 6, 2, 5, 4]);
const GROUPS = [
  ['Ana', 'Pune', 3, 1],
  ['Ben', 'Delhi', 2, 2],
  ['Ana', 'Delhi', 1, 4],
] as const;
const TONES: Tone[] = ['info', 'accent', 'warning'];
const groupOf = (r: Row) => GROUPS.findIndex((g) => g[0] === r[1] && g[1] === r[2]);
const KEEP = [1, 2, 4];

const TX = 40;
const TY = 376;
const RH = 48;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const GX = 470;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const rows = s === 0 || trap ? STORED : c.during(1, 3) ? GROUPED : s === 4 ? STORED : byId(KEEP);
  const tint: Record<number, Tone> = {};
  rows.forEach((r, i) => {
    if (c.during(1, 3)) tint[i] = TONES[groupOf(r)]!;
    if (s === 4) tint[i] = KEEP.includes(r[0]) ? 'success' : 'danger';
    if (trap) tint[i] = r[0] <= 2 ? 'success' : 'danger';
    if (s === 7) tint[i] = 'success';
  });
  const showGroups = c.during(2, 5);

  return (
    <>
      <SceneTitle>Delete duplicate rows in place</SceneTitle>
      <CodeBlock x={40} y={90} w={590} lineH={34} lang="sql" code={FIND} focus highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [4] })} show={c.during(1, 2)} title="find them" />
      <CodeBlock x={40} y={90} w={590} lineH={34} lang="sql" code={trap ? TRAP : DELETE} focus highlight={c.pick<number[]>({ 0: [], 3: [3, 5], 4: [2], 5: [1], 6: [5], 7: [] })} highlightTone={trap ? 'danger' : 'accent'} show={s >= 3} />
      <Label x={40} y={200} anchor="start" wrap={640} tone="muted" show={s === 0}>
        Same name and same city means the same contact, stored more than once
      </Label>

      <Table label={s === 7 ? 'contacts after the DELETE' : 'contacts'} columns={['id', 'name', 'city']} rows={rows} rowKeys={rows.map((r) => r[0])} x={TX} y={TY} rowH={RH} colW={[70, 100, 120]} highlightRows={tint} />

      <Table label="one row per name and city" columns={['name', 'city', 'copies', 'MIN(id)']} rows={GROUPS.map((g) => [g[0], g[1], g[2], ''])} x={GX} y={TY} rowH={RH} colW={[90, 100, 110, 120]} highlightRows={c.during(2, 3) ? { 0: 'info', 1: 'accent', 2: 'warning' } : {}} dimRows={s === 2 ? [2] : []} show={showGroups} />
      {GROUPS.map((g, i) => (
        <Label key={g[3]} x={GX + 314} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone="success" show={c.during(3, 5)} delay={s === 3 ? 1.4 + i * 0.3 : 0}>
          {String(g[3])}
        </Label>
      ))}
      {s === 3 && [0, 3, 5].map((r, i) => <Travel key={r} path={[[TX + 30, rowY(r)], [GX + 330, rowY(i)]]} label={String(GROUPED[r]![0])} tone="success" delay={0.3 + i * 0.3} duration={1.1} absorb />)}

      <Label key={`n${s}`} x={trap ? 420 : GX} y={rowY(trap ? 2 : 4)} anchor="start" size="sm" weight={650} tone={s === 4 || trap ? 'danger' : s === 1 ? 'muted' : 'success'} wrap={490} show={s >= 1 && s !== 7} delay={0.5}>
        {c.pick<string>({ 0: '', 1: 'Three different contacts, six rows', 2: 'Two contacts have more than one copy', 3: 'Keep ids 1, 2 and 4', 4: '3, 5 and 6 are not in the list', 5: 'DELETE 3: three rows removed', 6: 'Row 4, the Ana in Delhi, is a different contact but would be deleted' })}
      </Label>
      <Label x={GX} y={rowY(1)} anchor="start" weight={650} tone="success" wrap={460} show={s === 7}>
        One row for each contact, and no second table
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Keep the lowest id of each group',
  steps: [
    { caption: 'Six contacts. Two rows are duplicates when the **name and the city** are the same. We want to keep one copy of each, without creating another table.' },
    { caption: 'First find them. `GROUP BY name, city` puts equal contacts together: three for Ana in Pune, two for Ben in Delhi, and one for Ana in Delhi.', duration: 8500 },
    { caption: '`COUNT(*)` counts the copies, and `HAVING` shows only groups with more than one. Ana in Delhi has no duplicate.' },
    { caption: 'Now decide which copy stays. `MIN(id)` picks the **lowest id** in every group: 1, 2 and 4.', duration: 8000 },
    {
      caption: '`NOT IN` compares each row with that list. Ids 3, 5 and 6 are **not in it**, so these are the extra copies.',
      duration: 8000,
      checkpoint: {
        prompt: 'The list of ids to keep is 1, 2 and 4. Which rows will the `DELETE` remove?',
        options: ['1, 2 and 4', '3, 5 and 6', 'All six rows'],
        answer: 1,
        explanation: 'The condition is id NOT IN the list, so only rows outside the list are removed.',
      },
    },
    { caption: '`DELETE` removes those three rows from the table itself. One row of every contact is left.' },
    { caption: 'The trap is grouping by too little. With `GROUP BY name` only, all four Anas become one group, and the Ana in **Delhi** is deleted too. Check with a `SELECT` first.', duration: 10500 },
    { caption: 'The final table. Say it as: *group by the columns that define a duplicate, keep the minimum id, delete the rest*.' },
  ],
  Scene,
});
