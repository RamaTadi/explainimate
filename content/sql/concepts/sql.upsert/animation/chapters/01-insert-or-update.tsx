'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const Q_PLAIN = `INSERT INTO customers
  (id, name, city)
VALUES (2, 'Ben', 'Paris');`;
const Q_UPSERT = `INSERT INTO customers
  (id, name, city)
VALUES (2, 'Ben', 'Paris')
ON CONFLICT (id) DO UPDATE
SET city = EXCLUDED.city;`;
const Q_NEW = `INSERT INTO customers
  (id, name, city)
VALUES (5, 'Eli', 'Delhi')
ON CONFLICT (id) DO UPDATE
SET city = EXCLUDED.city;`;
const Q_NOTHING = `INSERT INTO customers
  (id, name, city)
VALUES (2, 'Ben', 'Rome')
ON CONFLICT (id) DO NOTHING;`;
const Q_NOKEY = `INSERT INTO customers
  (id, name, city)
VALUES (6, 'Ben', 'Oslo')
ON CONFLICT (name) DO NOTHING;`;
const Q_MERGE = `MERGE INTO customers AS c
USING (VALUES (2, 'Ben', 'Paris'))
  AS v(id, name, city)
ON c.id = v.id
WHEN MATCHED THEN
  UPDATE SET city = v.city
WHEN NOT MATCHED THEN
  INSERT VALUES (v.id, v.name, v.city);`;

const TX = 620;
const TY = 160;
const RH = 46;
const rowY = (k: number) => TY + RH * (k + 1) + RH / 2;

const RACE: { who: string; text: string; tone: Tone; y: number; x: number }[] = [
  { who: 'A', text: 'SELECT id 6: no row', tone: 'info', y: 260, x: 270 },
  { who: 'B', text: 'SELECT id 6: no row', tone: 'warning', y: 340, x: 730 },
  { who: 'A', text: 'INSERT id 6: ok', tone: 'success', y: 420, x: 270 },
  { who: 'B', text: 'INSERT id 6: ERROR', tone: 'danger', y: 500, x: 730 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: Q_PLAIN, 2: Q_UPSERT, 4: Q_NEW, 5: Q_NOTHING, 6: Q_NOKEY, 8: Q_MERGE });
  const highlight = c.pick<number[]>({ 0: [3], 1: [3], 2: [4, 5], 3: [5], 4: [3], 5: [4], 6: [4], 8: [5, 6, 7, 8], 9: [] });

  const benCity = c.at(3) ? 'Paris' : 'London';
  const rows: (string | number)[][] = [
    [1, 'Asha', 'Pune'],
    [2, 'Ben', benCity],
    [3, 'Chen', 'Pune'],
    [4, 'Dana', 'Austin'],
  ];
  if (c.at(4)) rows.push([5, 'Eli', 'Delhi']);
  const tint: Record<number, Tone> = {};
  if (s === 1) tint[1] = 'danger';
  if (c.during(2, 3)) tint[1] = 'accent';
  if (s === 4) tint[4] = 'success';
  if (s === 5) tint[1] = 'muted';

  const incoming = c.pick<string>({ 0: '(2, Ben, Paris)', 4: '(5, Eli, Delhi)', 5: '(2, Ben, Rome)', 6: '(6, Ben, Oslo)' });
  const showIncoming = c.during(0, 2) || c.during(5, 6);
  const tableShown = s <= 6;

  return (
    <>
      <SceneTitle sub="insert the row, or update it if the key already exists">Upsert</SceneTitle>

      <CodeBlock x={20} y={130} w={s === 8 ? 680 : 570} lineH={36} lang="sql" code={code} highlight={highlight} focus={highlight.length > 0} show={s !== 7 && s !== 9} />

      <Table columns={['id', 'name', 'city']} rows={rows} rowKeys={rows.map((r) => r[0] as number)} x={TX} y={TY} rowH={RH} colW={[60, 100, 140]} label="customers (stored table)" highlightRows={tint} highlightCols={c.during(2, 3) ? { 2: 'accent' } : {}} show={tableShown} />

      <Box x={770} y={560} w={270} h={58} label={incoming} mono labelSize="sm" tone={s === 1 ? 'danger' : 'accent'} fill="soft" tag={c.during(2, 2) ? 'EXCLUDED' : 'row to insert'} show={showIncoming} />
      <Arrow from={[640, 532]} to={[TX - 6, rowY(1)]} bend={-0.25} tone={s === 1 ? 'danger' : 'accent'} show={c.during(1, 2)} />
      <Arrow from={[640, 532]} to={[TX - 6, rowY(1)]} bend={-0.25} tone="muted" dashed show={s === 5} />

      <Label x={20} y={660} anchor="start" size="sm" tone="danger" mono weight={650} wrap={940} show={s === 1}>
        ERROR: duplicate key value violates unique constraint "customers_pkey"
      </Label>
      <Label x={20} y={420} anchor="start" size="sm" tone="accent" weight={650} wrap={540} show={s === 2}>
        the conflict is caught: run the UPDATE on the existing row instead
      </Label>
      <Label x={20} y={420} anchor="start" size="sm" tone="ink" wrap={540} show={s === 3}>
        EXCLUDED.city = 'Paris' (the row you tried to insert); city = the stored value
      </Label>
      <Label x={20} y={420} anchor="start" size="sm" tone="success" weight={650} wrap={540} show={s === 4}>
        id 5 is new: no conflict, so it is simply inserted
      </Label>
      <Label x={20} y={400} anchor="start" size="sm" tone="muted" weight={650} wrap={540} show={s === 5}>
        DO NOTHING: keep the old row, skip the new one (INSERT 0 0)
      </Label>
      <Label x={20} y={660} anchor="start" size="sm" tone="danger" mono weight={650} wrap={940} show={s === 6}>
        ERROR: there is no unique or exclusion constraint matching the ON CONFLICT specification
      </Label>

      <Label x={270} y={190} size="md" tone="info" weight={650} show={s === 7}>
        app A
      </Label>
      <Label x={730} y={190} size="md" tone="warning" weight={650} show={s === 7}>
        app B
      </Label>
      {RACE.map((r, i) => (
        <Box key={i} x={r.x} y={r.y} w={420} h={58} label={r.text} labelSize="sm" tone={r.tone} fill="soft" show={s === 7} delay={i * 0.5} />
      ))}
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 7}>
        check first, write later: both see "no row" before either writes
      </Label>

      <Label x={40} y={460} anchor="start" size="md" tone="accent" weight={650} wrap={900} show={s === 9}>
        INSERT ... ON CONFLICT (key) DO UPDATE SET col = EXCLUDED.col: insert or update in one statement. Needs a unique key.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Insert, or update if it exists',
  steps: [
    { caption: 'Ben moved from London to Paris. We want to **store this row**: add it if Ben is new, or update his row if he already exists. A plain `INSERT` is the first try.' },
    { caption: 'id 2 is already in the table, and `id` is the primary key, which allows each value once. The insert **fails** with a duplicate-key error and nothing changes.', duration: 7000 },
    { caption: '`ON CONFLICT (id) DO UPDATE` changes the plan: when the key already exists, run an `UPDATE` on that existing row instead of failing. `EXCLUDED` is the name for the row we tried to insert.', duration: 8500 },
    {
      caption: '`SET city = EXCLUDED.city` copies the new city into the stored row. Ben\'s row now says **Paris**, and there is still exactly one row for id 2.',
      checkpoint: {
        prompt: 'After the ON CONFLICT ... DO UPDATE statement, what does the row with id 2 say?',
        options: ['Ben, London (unchanged)', 'Ben, Paris', 'Two rows for id 2', 'An error'],
        answer: 1,
        explanation: 'The insert conflicts on id 2, so the UPDATE runs instead: city becomes EXCLUDED.city, which is Paris. No second row is added.',
      },
    },
    { caption: 'The same statement with a **new** id, 5, has no conflict, so it is simply inserted. One statement handles both cases: that is an **upsert**.' },
    { caption: '`DO NOTHING` is the other choice: if the key exists, keep the old row and skip the new one. Useful when the first copy should win.' },
    { caption: 'The conflict needs a **unique rule** to detect it. `name` has no UNIQUE constraint, so the database cannot tell what "already exists" means and refuses the statement.', duration: 7500 },
    {
      caption: 'Why not SELECT first, then INSERT or UPDATE? Two apps can both check, both see **no row**, and both insert. The second one fails. The upsert checks and writes in **one statement**, so this race cannot slip through.',
      duration: 9500,
      notes: 'This guarantee is for INSERT ... ON CONFLICT. In PostgreSQL, concurrent MERGE statements can still fail with a unique violation.',
    },
    { caption: '`MERGE` is the standard SQL way to write the same idea, and PostgreSQL supports it too: match on the key, then UPDATE when matched and INSERT when not.', duration: 7000 },
    { caption: 'The interview line: an upsert inserts a row or, if its key already exists, updates it, in one statement. It relies on a **unique key** and avoids the check-then-write race.', duration: 7500 },
  ],
  Scene,
});
