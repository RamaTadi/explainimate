'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BASE = [
  [1, 'Asha', 'asha@mail.com'],
  [2, 'Ben', 'ben@mail.com'],
  [3, 'Chen', null],
] as const;

const CODE: Record<number, string> = {
  0: 'CREATE TABLE customers (\n  id    INTEGER PRIMARY KEY,\n  name  TEXT,\n  email TEXT UNIQUE\n);',
  1: "INSERT INTO customers\nVALUES (4, 'Dana',\n  'asha@mail.com');",
  2: "UPDATE customers\nSET email = 'asha@mail.com'\nWHERE id = 2;",
  3: "INSERT INTO customers\nVALUES (4, 'Dana', NULL);",
};

const TX = 540;
const TY = 170;
const RH = 56;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tableOn = s <= 3;
  const rows = s === 3 ? [...BASE, [4, 'Dana', null] as const] : BASE;
  const hl: Record<number, Tone> = {};
  if (s === 1 || s === 2) hl[0] = 'danger';
  if (s === 2) hl[1] = 'accent';
  if (s === 3) {
    hl[2] = 'accent';
    hl[3] = 'success';
  }
  const incoming = c.pick<string | null>({ 0: null, 1: "(4, 'Dana', 'asha@mail.com')", 2: "Ben: email → 'asha@mail.com'", 3: null });
  return (
    <>
      <SceneTitle sub="no two rows may share a value in the column">UNIQUE constraint</SceneTitle>

      <CodeBlock x={30} y={150} w={480} lineH={40} lang="sql" code={CODE[Math.min(s, 3)]!} highlight={s === 0 ? [4] : [1]} show={tableOn} />
      <Table
        x={TX}
        y={TY}
        label="customers (stored table)"
        columns={['id', 'name', 'email']}
        colW={[60, 110, 250]}
        rowH={RH}
        rows={rows}
        rowKeys={rows.map((r) => r[0])}
        highlightRows={hl}
        highlightCols={s <= 1 ? { 2: 'accent' } : {}}
        show={tableOn}
      />

      {/* the attempted change and the error */}
      <Box x={500} y={500} w={620} h={60} mono labelSize="sm" label={incoming ?? ''} tone="danger" fill="soft" show={incoming !== null} />
      <Label x={500} y={590} size="sm" mono tone="danger" wrap={900} show={incoming !== null}>
        {'ERROR: duplicate key value violates unique constraint "customers_email_key"'}
      </Label>
      <Label x={500} y={660} size="sm" tone="muted" show={incoming !== null}>
        {s === 1 ? 'asha@mail.com is already in the column: rejected' : 'the update is refused, Ben keeps his old email'}
      </Label>

      {/* step 3: two NULLs are fine */}
      <Label x={500} y={540} size="md" weight={650} tone="success" show={s === 3}>
        accepted: two NULLs are not duplicates
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 3}>
        NULL means unknown, and one unknown never equals another
      </Label>

      {/* step 4: primary key vs UNIQUE */}
      <Box x={270} y={330} w={400} h={250} tone="accent" fill="soft" show={s >= 4}>
        <Label y={-80} size="md" weight={650} tone="accent">PRIMARY KEY</Label>
        <Label y={-20} size="sm">the row's main identity</Label>
        <Label y={25} size="sm">only one per table</Label>
        <Label y={70} size="sm">never NULL</Label>
      </Box>
      <Box x={730} y={330} w={400} h={250} tone="info" fill="soft" show={s >= 4} delay={0.2}>
        <Label y={-80} size="md" weight={650} tone="info">UNIQUE</Label>
        <Label y={-20} size="sm">any other no-repeat column</Label>
        <Label y={25} size="sm">as many as you need</Label>
        <Label y={70} size="sm">NULL allowed, many times</Label>
      </Box>
      <Label x={500} y={510} size="sm" tone="muted" show={s >= 4}>
        both reject a repeated value
      </Label>
      <Label x={500} y={600} size="md" weight={650} tone="accent" wrap={880} show={s >= 5}>
        UNIQUE = no repeats in this column
      </Label>
      <Label x={500} y={660} size="sm" tone="muted" wrap={880} show={s >= 5}>
        checked on every INSERT and UPDATE
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'No two the same',
  steps: [
    { caption: 'A **constraint** is a rule the database checks whenever a row is added or changed. `email TEXT UNIQUE` says: no two customers may have the same email.', duration: 7500 },
    { caption: 'Dana signs up with `asha@mail.com`. The database looks for that value in the email column, finds it on Asha\'s row, and **rejects the insert**. Dana\'s row is never stored.', duration: 8500 },
    { caption: 'The rule also guards changes. Setting Ben\'s email to `asha@mail.com` with `UPDATE` would create a duplicate, so it fails the same way.' },
    {
      caption: 'Dana signs up again without an email, so it is **NULL**. Chen\'s email is already NULL, yet the insert is **accepted**: NULL means unknown, and one unknown never equals another.',
      duration: 9000,
      checkpoint: {
        prompt: 'Chen\'s email is already NULL. Is Dana\'s row with a NULL email accepted?',
        options: ['Yes, accepted', 'No, rejected as a duplicate'],
        answer: 0,
        explanation: 'Two NULLs are not equal (each is unknown), so they never count as duplicates. A UNIQUE column may hold many NULLs; add NOT NULL if a value is required.',
      },
    },
    { caption: 'Compare it with a **primary key**, the row\'s main identity. A primary key is unique and never NULL, and a table has only one. A table can have many UNIQUE columns, and they allow NULL.', duration: 8500 },
    { caption: 'In one line: **UNIQUE means no repeated value in this column**, checked on every insert and update. Use it for things like emails that must not repeat but are not the row\'s identity.', duration: 8000 },
  ],
  Scene,
});
