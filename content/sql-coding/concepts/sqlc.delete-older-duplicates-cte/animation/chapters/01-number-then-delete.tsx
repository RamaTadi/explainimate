'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: info / warning / muted = the three emails, accent = the row number, success = the row we keep, danger = a row to delete.
const QUERY = `WITH numbered AS (
  SELECT id, ROW_NUMBER() OVER (
      PARTITION BY email
      ORDER BY updated_at DESC, id DESC) AS rn
  FROM users
)
DELETE FROM users
WHERE id IN (SELECT id FROM numbered WHERE rn > 1);`;
const TRAP = `DELETE FROM users
WHERE id NOT IN (
  SELECT MAX(id) FROM users GROUP BY email
);`;

type User = readonly [id: number, email: string, city: string, updated: string, rn: number];
const USERS: User[] = [
  [1, 'ana@x.com', 'Rome', '2026-03-09', 1],
  [2, 'ben@x.com', 'Oslo', '2026-01-15', 2],
  [3, 'ana@x.com', 'Pune', '2026-01-02', 3],
  [4, 'cy@x.com', 'Lima', '2026-02-20', 1],
  [5, 'ben@x.com', 'Bonn', '2026-02-28', 1],
  [6, 'ana@x.com', 'Kyiv', '2026-02-11', 2],
];
const byId = (ids: number[]) => ids.map((id) => USERS.find((u) => u[0] === id)!);
const GROUPED = byId([1, 3, 6, 2, 5, 4]);
const NUMBERED = byId([1, 6, 3, 5, 2, 4]);
const KEPT = byId([1, 4, 5]);
const REMOVED = [6, 3, 2];

const TX = 24;
const TY = 404;
const RH = 43;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const COLS = [48, 158, 86, 164];
const RN_X = TX + 456 + 14;
const listX = (i: number) => 690 + i * 100;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const final = s === 7;
  const numbered = c.during(1, 4);
  const rows = s === 0 || trap ? USERS : s === 1 ? GROUPED : s <= 4 ? NUMBERED : KEPT;

  const tint: Record<number, Tone> = {};
  rows.forEach((u, i) => {
    if (c.during(1, 2)) tint[i] = u[1].startsWith('ana') ? 'info' : u[1].startsWith('ben') ? 'warning' : 'success';
    if (s === 4) tint[i] = u[4] > 1 ? 'danger' : 'success';
    if (s === 5 || final) tint[i] = 'success';
    if (trap) tint[i] = [4, 5, 6].includes(u[0]) ? 'success' : 'danger';
  });

  return (
    <>
      <SceneTitle>{trap ? 'The trap: the highest id is not the newest' : 'Keep the newest row per email'}</SceneTitle>
      <CodeBlock x={24} y={86} w={830} lineH={31} lang="sql" code={trap ? TRAP : QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [4], 3: [2], 4: [8], 5: [7], 6: [3], 7: [] })} highlightTone={trap || c.during(4, 5) ? 'danger' : 'accent'} />

      <Table
        label={numbered ? 'users, with the row number from the CTE' : s === 5 || final ? 'users, after the DELETE' : 'users'}
        columns={numbered ? ['id', 'email', 'city', 'updated_at', 'rn'] : ['id', 'email', 'city', 'updated_at']}
        rows={rows.map((u) => (numbered ? [u[0], u[1], u[2], u[3], ''] : [u[0], u[1], u[2], u[3]]))}
        rowKeys={rows.map((u) => u[0])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={numbered ? [...COLS, 60] : COLS}
        highlightRows={tint}
        delay={s === 5 ? 0.4 : 0}
      />
      {NUMBERED.map((u, i) => (
        <Label key={u[0]} x={RN_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={u[4] > 1 ? 'danger' : 'success'} show={c.during(3, 4)} delay={s === 3 ? 0.4 + i * 0.35 : 0}>
          {String(u[4])}
        </Label>
      ))}

      <Label x={650} y={610} anchor="start" size="sm" mono tone="muted" show={c.during(4, 5)}>
        ids to delete
      </Label>
      {REMOVED.map((id, i) => (
        <Box key={id} x={listX(i)} y={660} w={80} h={54} label={String(id)} mono tone="danger" fill="soft" show={c.during(4, 5)} delay={s === 4 ? 1.7 + i * 0.35 : 0} />
      ))}
      {s === 4 &&
        REMOVED.map((id, i) => <Travel key={`t${id}`} path={[[TX + 24, rowY(NUMBERED.findIndex((u) => u[0] === id))], [listX(i), 660]]} label={String(id)} tone="danger" delay={0.6 + i * 0.35} duration={1.1} absorb />)}

      <Label key={`n${s}`} x={trap ? 520 : 620} y={c.during(4, 5) ? 500 : 530} anchor="start" weight={650} tone={trap ? 'danger' : final || s === 5 ? 'success' : 'accent'} wrap={trap ? 440 : 355} delay={0.3}>
        {c.pick<string>({
          0: 'Three rows for ana, two for ben. Which one is up to date?',
          1: 'One group per email',
          2: 'Newest date first inside each group',
          3: 'Number 1 is always the newest row',
          4: 'rn > 1: an older copy',
          5: 'One row per email is left',
          6: 'This keeps id 6, but id 1 was updated later. The correct city, Rome, would be deleted.',
          7: 'The newest row of each email, whatever its id is',
        })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Delete older duplicates and keep the newest row per email',
  steps: [
    { caption: 'The same email is stored on several rows. We want to keep only the row that was **updated last** and delete the others.' },
    { caption: 'The CTE, a named query at the top, runs first. `PARTITION BY email` makes one group per email.' },
    { caption: '`ORDER BY updated_at DESC` puts the newest row of each group on top. If two dates are equal, the higher id comes first.' },
    { caption: '`ROW_NUMBER` counts from the top and starts again for each email. So **number 1 is the row to keep**.', duration: 8000 },
    { caption: 'Every row with a number above 1 is an older copy. We collect the ids of these rows: 6, 3 and 2.', duration: 8500 },
    { caption: '`DELETE` removes exactly these ids from `users`. Cy had only one row, with number 1, so it is safe.', duration: 8000 },
    {
      caption: 'A shorter query keeps the highest id per email. But row 1 is old and was **updated in March**, later than row 6. The best row would be lost.',
      duration: 10500,
      checkpoint: {
        prompt: 'For ana@x.com, a query keeps the row with the highest id. Which city is left?',
        options: ['Rome, updated in March', 'Kyiv, updated in February', 'Pune, updated in January'],
        answer: 1,
        explanation: 'The highest id is 6, Kyiv. But row 1, Rome, was updated later, so the newest data would be deleted.',
      },
    },
    { caption: 'Say it as: *I number the rows per email from newest to oldest in a CTE, and delete every row whose number is above 1*.', duration: 8500 },
  ],
  Scene,
});
