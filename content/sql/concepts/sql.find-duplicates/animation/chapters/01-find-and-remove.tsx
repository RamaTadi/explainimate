'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const ROWS: [number, string][] = [
  [1, 'asha@mail.com'],
  [2, 'ben@mail.com'],
  [3, 'asha@mail.com'],
  [4, 'chen@mail.com'],
  [5, 'ben@mail.com'],
  [6, 'asha@mail.com'],
];
// row number inside each email group, ordered by id
const RN: Record<number, number> = { 1: 1, 3: 2, 6: 3, 2: 1, 5: 2, 4: 1 };
const GROUP_TONE: Record<string, Tone> = { 'asha@mail.com': 'accent', 'ben@mail.com': 'info', 'chen@mail.com': 'muted' };

const Q_FIND = `SELECT email, COUNT(*)
FROM customers
GROUP BY email
HAVING COUNT(*) > 1;`;
const Q_RANK = `SELECT id, email,
  ROW_NUMBER() OVER (
    PARTITION BY email
    ORDER BY id) AS rn
FROM customers;`;
const Q_CHECK = `SELECT id FROM (
  SELECT id,
    ROW_NUMBER() OVER (
      PARTITION BY email
      ORDER BY id) AS rn
  FROM customers) AS ranked
WHERE rn > 1;`;
const Q_DELETE = `DELETE FROM customers
WHERE id IN (
  SELECT id FROM (
    SELECT id,
      ROW_NUMBER() OVER (
        PARTITION BY email
        ORDER BY id) AS rn
    FROM customers) AS ranked
  WHERE rn > 1);`;
const Q_UNIQUE = `ALTER TABLE customers
  ADD UNIQUE (email);`;

const TX = 600;
const TY = 160;
const RH = 46;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: Q_FIND, 4: Q_RANK, 6: Q_CHECK, 7: Q_DELETE, 8: Q_UNIQUE, 9: Q_FIND });
  const highlight = c.pick<number[]>({ 0: [], 1: [3], 2: [4], 3: [], 4: [2, 3, 4], 5: [4], 6: [7], 7: [1, 2, 9], 8: [2], 9: [] });

  const deleted = c.at(7) && s !== 9;
  const rows = ROWS.filter(([id]) => !deleted || RN[id] === 1);
  const sorted = c.at(4) && s !== 9 ? [...rows].sort((a, b) => (a[1] === b[1] ? a[0] - b[0] : a[1] < b[1] ? -1 : 1)) : rows;
  const withRn = c.during(4, 8);
  const columns = withRn ? ['id', 'email', 'rn'] : ['id', 'email'];
  const tableRows = sorted.map(([id, email]) => (withRn ? [id, email, RN[id] ?? 1] : [id, email]));

  const tint: Record<number, Tone> = {};
  sorted.forEach(([id, email], i) => {
    if (c.during(1, 3)) tint[i] = GROUP_TONE[email] ?? 'muted';
    else if (c.during(5, 6)) tint[i] = RN[id] === 1 ? 'success' : 'danger';
    else if (c.during(7, 8)) tint[i] = 'success';
  });
  const dim = s === 3 ? sorted.flatMap(([, email], i) => (email === 'chen@mail.com' ? [i] : [])) : [];

  return (
    <>
      <SceneTitle sub="group to find repeats, number rows to delete all but one">Find and remove duplicates</SceneTitle>

      <CodeBlock x={20} y={130} w={560} lineH={36} lang="sql" code={code} highlight={highlight} focus={highlight.length > 0} show={c.at(1) && s !== 9} />

      <Table
        columns={columns}
        rows={tableRows}
        rowKeys={sorted.map((r) => r[0])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={withRn ? [60, 230, 70] : [60, 230]}
        label="customers (stored table)"
        highlightRows={tint}
        highlightCols={s === 4 ? { 2: 'accent' } : {}}
        dimRows={dim}
      />

      <Label x={TX} y={TY + RH * 7 + 40} anchor="start" size="sm" tone="muted" wrap={380} show={s === 0}>
        a sign-up form saved some people twice
      </Label>
      <Label x={TX} y={TY + RH * 7 + 40} anchor="start" size="sm" tone="accent" weight={650} wrap={380} show={s === 1}>
        GROUP BY email: one group per email (colour = group)
      </Label>

      <Table
        columns={['email', 'count']}
        rows={[
          ['asha@mail.com', 3],
          ['ben@mail.com', 2],
        ]}
        rowKeys={['asha', 'ben']}
        x={20}
        y={400}
        rowH={RH}
        colW={[230, 90]}
        label="result (temporary)"
        highlightRows={{ 0: 'accent', 1: 'info' }}
        stagger={0.2}
        show={c.during(2, 3)}
      />
      <Label x={360} y={400 + RH * 2} anchor="start" size="sm" tone="muted" wrap={220} show={c.during(2, 3)}>
        chen has 1 row: HAVING drops it
      </Label>
      <Label x={20} y={600} anchor="start" size="sm" tone="danger" weight={650} wrap={560} show={s === 3}>
        the groups are collapsed: this result cannot say WHICH row to delete
      </Label>

      <Label x={TX} y={TY + RH * 7 + 40} anchor="start" size="sm" tone="accent" weight={650} wrap={380} show={s === 4}>
        rn restarts at 1 for each email, lowest id first
      </Label>
      <Label x={TX} y={TY + RH * 7 + 30} anchor="start" size="sm" tone="success" weight={650} wrap={380} show={c.during(5, 6)}>
        rn = 1: the copy we keep
      </Label>
      <Label x={TX} y={TY + RH * 7 + 70} anchor="start" size="sm" tone="danger" weight={650} wrap={380} show={c.during(5, 6)}>
        rn &gt; 1: extra copies
      </Label>
      <Label x={20} y={450} anchor="start" size="sm" tone="ink" weight={650} wrap={560} show={s === 6}>
        returns ids 3, 5, 6: three rows, the expected 2 + 1. Look before you delete.
      </Label>
      <Label x={20} y={500} anchor="start" size="sm" tone="success" mono weight={650} show={s === 7}>
        DELETE 3
      </Label>
      <Label x={TX} y={TY + RH * 4 + 40} anchor="start" size="sm" tone="success" weight={650} wrap={380} show={s === 7}>
        one row per email left
      </Label>
      <Label x={20} y={260} anchor="start" size="sm" tone="ink" wrap={560} show={s === 8}>
        the next duplicate insert fails with an error instead of being stored
      </Label>

      <Label x={40} y={480} anchor="start" size="md" tone="accent" weight={650} wrap={520} show={s === 9}>
        Find: GROUP BY + HAVING COUNT(*) &gt; 1. Delete: ROW_NUMBER per value, keep 1, delete the rest. Prevent: UNIQUE.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the repeats, keep one copy',
  steps: [
    { caption: '`customers` holds some emails more than once: a sign-up form saved Asha three times and Ben twice. Two jobs: **find** the repeated emails, then **delete** the extra rows while keeping one.' },
    { caption: '`GROUP BY email` gathers all rows with the same email into one group: three Asha rows, two Ben rows, one Chen row.' },
    {
      caption: '`COUNT(*)` counts each group and `HAVING COUNT(*) > 1` keeps only groups with more than one row. Asha (3) and Ben (2) come back; Chen, with one row, is dropped.',
      checkpoint: {
        prompt: 'How many rows does the HAVING COUNT(*) > 1 query return?',
        options: ['1', '2', '3', '6'],
        answer: 1,
        explanation: 'One row per repeated email: asha (3 rows) and ben (2 rows). chen appears once, so HAVING removes its group.',
      },
    },
    { caption: 'That finds the repeats, but grouping **collapses** each email to one result row. It cannot tell you which of Asha\'s three rows to delete.', duration: 6500 },
    { caption: '`ROW_NUMBER()` numbers rows 1, 2, 3 in a chosen order. `PARTITION BY email` restarts the count for each email, and `ORDER BY id` gives the lowest id number 1. Every row stays; each gets an `rn`.', duration: 8000 },
    { caption: 'Now the choice is explicit: **rn = 1 is the copy to keep** (the oldest, lowest id). Every row with rn 2 or more is an extra copy.', duration: 6500 },
    { caption: 'Before deleting, run the selection on its own and **look**. It returns ids 3, 5 and 6: three rows, exactly each group\'s count minus one (2 + 1). A careful engineer checks this first.', duration: 8000 },
    { caption: 'Now `DELETE ... WHERE id IN (...)` removes exactly those rows. The database reports `DELETE 3`, and one row per email remains.', duration: 7000 },
    { caption: 'Cleaning is half the fix. A `UNIQUE` constraint on email makes the database **reject** the next duplicate, so the problem cannot come back.' },
    { caption: 'The interview line: find duplicates with **GROUP BY plus HAVING COUNT(*) > 1**; delete them by numbering rows per value with **ROW_NUMBER**, keeping row 1; then add a UNIQUE constraint.', duration: 8000 },
  ],
  Scene,
});
