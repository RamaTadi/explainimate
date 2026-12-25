'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const ROWS = [
  [1, 'Asha', 'Pune'],
  [2, 'Ben', 'London'],
  [3, 'Chen', 'Pune'],
  [4, 'Dana', 'Austin'],
] as const;

const Q_CREATE = 'CREATE TABLE customers (\n  id   INTEGER,\n  name VARCHAR(50),\n  city VARCHAR(50)\n);';
const Q_ADD = 'ALTER TABLE customers\nADD COLUMN email VARCHAR(100);';
const Q_DROPCOL = 'ALTER TABLE customers\nDROP COLUMN email;';
const Q_DROP = 'DROP TABLE customers;';
const Q_SELECT = 'SELECT *\nFROM customers;';

const TX = 40;
const TY = 480;
const RH = 46;
const NX = 580;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const withEmail = s === 2;
  const cols = withEmail ? ['id', 'name', 'city', 'email'] : ['id', 'name', 'city'];
  const rows = s === 0 ? [] : ROWS.map((r) => (withEmail ? [...r, null] : [...r]));
  const code = c.pick<string>({ 0: Q_CREATE, 2: Q_ADD, 3: Q_DROPCOL, 4: Q_DROP, 5: Q_SELECT, 6: Q_CREATE });
  const tableOn = s <= 3 || s === 6;
  const hlCols: Record<number, Tone> = withEmail ? { 3: 'accent' } : {};
  return (
    <>
      <SceneTitle sub="these commands change the structure, not the rows">CREATE, ALTER, DROP</SceneTitle>

      <CodeBlock x={40} y={150} w={500} lineH={40} lang="sql" code={code} highlight={c.pick<number[]>({ 0: [2, 3, 4], 1: [], 2: [2], 3: [2], 4: [1], 5: [2], 6: [] })} highlightTone={s === 3 || s === 4 ? 'danger' : 'accent'} title="query" />

      <Table key={`t${s === 6 ? 'again' : 'first'}`} x={TX} y={TY} colW={[60, 100, 120, 180].slice(0, cols.length)} rowH={RH} columns={cols} rows={s === 6 ? [] : rows} rowKeys={ROWS.slice(0, rows.length).map((r) => r[0])} highlightCols={hlCols} highlightRows={s === 1 ? { 0: 'success', 1: 'success', 2: 'success', 3: 'success' } : {}} label="customers (stored table)" show={tableOn} />

      {/* step 0: empty table */}
      <Label x={NX} y={200} anchor="start" size="sm" tone="accent" weight={650} wrap={390} show={s === 0}>
        a name, columns in order, a type for each
      </Label>
      <Label x={NX} y={290} anchor="start" size="sm" tone="muted" wrap={390} show={s === 0}>
        0 rows: the table starts empty
      </Label>
      <Label x={NX} y={200} anchor="start" size="sm" tone="success" wrap={390} show={s === 1}>
        rows are added later with INSERT
      </Label>

      {/* step 2: ADD COLUMN */}
      <Label x={NX} y={200} anchor="start" size="sm" tone="accent" weight={650} wrap={390} show={s === 2}>
        the new column appears in every existing row
      </Label>
      <Label x={NX} y={290} anchor="start" size="sm" tone="muted" wrap={390} show={s === 2}>
        no address is known yet, so each gets the default: NULL
      </Label>

      {/* step 3: DROP COLUMN */}
      <Label x={NX} y={200} anchor="start" size="sm" tone="danger" wrap={390} show={s === 3}>
        DROP COLUMN removes the column and its values from every row
      </Label>

      {/* steps 4-5: DROP TABLE */}
      <Box x={TX + 140} y={TY + 115} w={280} h={230} dashed fill="none" tone="faint" label="(no table)" show={s === 4 || s === 5} />
      <Label x={NX} y={200} anchor="start" size="sm" tone="danger" weight={650} wrap={390} show={s === 4}>
        the definition and all 4 rows are gone
      </Label>
      <Label x={NX} y={200} anchor="start" size="sm" tone="muted" wrap={390} show={s === 5}>
        &quot;relation&quot; is the database&apos;s word for a table
      </Label>
      <Label x={NX} y={330} anchor="start" size="sm" mono tone="danger" wrap={390} show={s === 5}>
        ERROR: relation &quot;customers&quot; does not exist
      </Label>

      {/* step 6: DDL vs DML */}
      <Box x={NX + 180} y={250} w={360} h={110} label="DDL: structure" sub="CREATE · ALTER · DROP" tone="accent" fill="soft" show={s === 6} />
      <Box x={NX + 180} y={400} w={360} h={110} label="DML: rows" sub="INSERT · UPDATE · DELETE" tone="info" fill="soft" show={s === 6} delay={0.3} />
      <Label x={NX + 180} y={500 + 60} size="sm" tone="muted" wrap={360} show={s === 6}>
        DELETE empties a table; DROP removes it
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Define, change, remove a table',
  steps: [
    { caption: '**`CREATE TABLE`** defines a new table: its name, its columns in order, and a **data type** for each. The new table is empty.', duration: 7500 },
    { caption: 'Rows are added later, with `INSERT`. The table\'s definition decides what every row looks like.' },
    {
      caption: '**`ALTER TABLE ... ADD COLUMN`** changes the structure after rows exist. Every existing row gets the new `email` column, holding the column\'s default value: **NULL** unless one is given.',
      duration: 9000,
      checkpoint: {
        prompt: 'customers already has 4 rows. After ADD COLUMN email, what do those rows hold in email?',
        options: ['An empty string', 'NULL', 'Nothing: ADD COLUMN fails on a table that has rows'],
        answer: 1,
        explanation: 'The database cannot invent an email for existing customers, so they get the column default. With no DEFAULT given, that is NULL.',
      },
    },
    { caption: '`ALTER TABLE ... DROP COLUMN` does the opposite: the column and **all its values** disappear from every row. `RENAME COLUMN` works the same way for names.', duration: 8000 },
    { caption: '**`DROP TABLE`** removes the table itself: the definition **and** every row. Compare `DELETE FROM customers`, which only empties the rows.', duration: 8000 },
    { caption: 'Afterwards the table does not exist at all, so a `SELECT` on it is an error, not an empty result.' },
    { caption: 'Interview line: `CREATE`, `ALTER` and `DROP` are **DDL**, the data definition language: they change the **structure**. `INSERT`, `UPDATE` and `DELETE` are DML: they change the **rows** inside it.', duration: 9000 },
  ],
  Scene,
});
