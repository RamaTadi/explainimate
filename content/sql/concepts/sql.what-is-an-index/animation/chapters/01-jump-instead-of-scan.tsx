'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, fontSize, ink, useLessonClock, type Tone } from '@/lesson';

const CUSTOMERS: [number, string][] = [
  [1, 'dana@mail.com'],
  [2, 'asha@mail.com'],
  [3, 'hana@mail.com'],
  [4, 'ben@mail.com'],
  [5, 'gus@mail.com'],
  [6, 'chen@mail.com'],
  [7, 'fay@mail.com'],
  [8, 'eli@mail.com'],
];
const SORTED = [...CUSTOMERS].sort((a, b) => (a[1] < b[1] ? -1 : 1));
const GUS_ROW = CUSTOMERS.findIndex((r) => r[0] === 5);
const GUS_IDX = SORTED.findIndex((r) => r[0] === 5);

const Q_FIND = `SELECT * FROM customers
WHERE email = 'gus@mail.com';`;
const Q_INDEX = `CREATE INDEX customers_email_idx
ON customers (email);`;
const Q_INSERT = `INSERT INTO customers
VALUES (9, 'ivy@mail.com');`;

const TX = 640;
const TY = 170;
const RH = 42;
const IX = 60;
const IY = 330;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: Q_FIND, 3: Q_INDEX, 4: Q_FIND, 6: Q_INSERT });
  const showBook = s === 2;
  const showIndex = c.during(3, 6);
  const tableShown = s !== 2 && s !== 7 && s !== 8;

  const tableTint: Record<number, Tone> = {};
  if (s === 1) CUSTOMERS.forEach((_, i) => (tableTint[i] = i === GUS_ROW ? 'success' : 'warning'));
  if (c.during(4, 5)) tableTint[GUS_ROW] = 'success';
  const dimTable = c.during(4, 5) ? CUSTOMERS.flatMap((_, i) => (i === GUS_ROW ? [] : [i])) : [];
  const tableRows = s === 6 ? [...CUSTOMERS, [9, 'ivy@mail.com'] as [number, string]] : CUSTOMERS;
  if (s === 6) tableTint[8] = 'accent';

  const indexRows = s === 6 ? [...SORTED.slice(0, 7), [9, 'ivy@mail.com'] as [number, string], ...SORTED.slice(7)] : SORTED;
  const indexTint: Record<number, Tone> = {};
  if (c.during(4, 5)) indexTint[GUS_IDX] = 'accent';
  if (s === 6) indexTint[7] = 'accent';

  return (
    <>
      <SceneTitle sub="a sorted list of values that points to the rows">What an index is</SceneTitle>

      <CodeBlock x={20} y={130} w={600} lineH={38} lang="sql" code={code} highlight={[]} show={s <= 6 && s !== 2} />

      <Table
        columns={['id', 'email']}
        rows={tableRows}
        rowKeys={tableRows.map((r) => r[0])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={[60, 220]}
        label="customers (stored table)"
        highlightRows={tableTint}
        dimRows={dimTable}
        show={tableShown}
      />
      <Label x={TX} y={TY + RH * 10 + 20} anchor="start" size="sm" tone="muted" wrap={300} show={s === 0}>
        rows sit in no useful order
      </Label>
      <Label x={60} y={330} anchor="start" size="md" tone="warning" weight={650} show={s === 1}>
        full table scan: read 8 of 8 rows
      </Label>
      <Label x={60} y={380} anchor="start" size="sm" tone="muted" wrap={560} show={s === 1}>
        every row is checked, even after gus is found: another gus could be further down
      </Label>

      <Box x={260} y={420} w={300} h={380} tone="muted" fill="surface" label="400 pages" sub="read every page?" show={showBook} />
      <Box x={720} y={420} w={340} h={380} tone="accent" fill="soft" show={showBook} glow>
        <text x={-140} y={-150} className="mono" style={{ fontSize: fontSize('sm'), fill: ink('muted') }}>
          INDEX (sorted A-Z)
        </text>
        {['array ...... 41', 'B-tree ..... 212', 'cache ...... 97', 'deadlock ... 305'].map((t, i) => (
          <text key={t} x={-140} y={-90 + i * 56} className="mono" style={{ fontSize: fontSize('sm'), fill: ink(i === 1 ? 'accent' : 'ink'), fontWeight: i === 1 ? 700 : 400 }}>
            {t}
          </text>
        ))}
      </Box>
      <Label x={720} y={650} size="sm" tone="accent" weight={650} show={showBook}>
        find the term, jump to page 212
      </Label>

      <Table
        columns={['email (sorted)', 'row']}
        rows={indexRows.map(([id, e]) => [e, `id ${id}`])}
        rowKeys={indexRows.map((r) => r[0])}
        x={IX}
        y={IY}
        rowH={RH}
        colW={[230, 90]}
        label="customers_email_idx (index)"
        highlightRows={indexTint}
        show={showIndex}
      />
      <Arrow
        from={[IX + 324, IY + RH * (GUS_IDX + 1) + RH / 2]}
        to={[TX - 6, TY + RH * (GUS_ROW + 1) + RH / 2]}
        tone="accent"
        bend={-0.1}
        width="bold"
        show={c.during(4, 5)}
        delay={0.3}
      />
      <Label x={TX} y={TY + RH * 10 + 20} anchor="start" size="sm" tone="success" weight={650} wrap={300} show={s === 4}>
        1 row read instead of 8
      </Label>
      <Label x={TX} y={TY + RH * 10 + 20} anchor="start" size="sm" tone="ink" wrap={300} show={s === 5}>
        same query, same result: only the speed changed
      </Label>
      <Label x={TX} y={TY + RH * 10 + 50} anchor="start" size="sm" tone="warning" weight={650} wrap={300} show={s === 6}>
        one INSERT, two writes: the table and the index
      </Label>

      <Label x={500} y={260} size="md" tone="muted" show={s === 7}>
        illustrative: a table with 1,000,000 rows
      </Label>
      <Box x={280} y={420} w={380} h={140} tone="warning" fill="soft" label="scan" sub="reads 1,000,000 rows" show={s === 7} />
      <Box x={720} y={420} w={380} h={140} tone="success" fill="soft" label="index lookup" sub="a few steps, then 1 row" show={s === 7} glow />
      <Label x={500} y={580} size="sm" tone="muted" wrap={760} show={s === 7}>
        how the lookup stays this fast is the next lesson: the B-tree
      </Label>

      <Label x={500} y={420} size="md" tone="accent" weight={650} wrap={860} show={s === 8}>
        An index is a sorted copy of a column with pointers to the rows: faster reads, costs storage and slower writes, same results.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Jump to the row instead of reading them all',
  steps: [
    { caption: 'We want the customer whose email is `gus@mail.com`. The rows are stored in the order they arrived, **not sorted** by email.' },
    { caption: 'With nothing else to go on, the database reads **every row** and checks its email. This is a **full table scan**. Here it is 8 rows; on a big table it is millions.', duration: 7500 },
    { caption: 'A book has the same problem. To find "B-tree" you could read all 400 pages, or open the **index** at the back: terms sorted A to Z, each with a page number. Find the term, jump to the page.', duration: 9000 },
    { caption: '`CREATE INDEX` builds that list for the table: every email **in sorted order**, each pointing to the row that holds it. It is a separate structure next to the table.', duration: 8000 },
    {
      caption: 'Now the lookup uses the sorted list: g comes after f and before h, so gus is found in a few steps. The pointer leads **straight to row 5**.',
      duration: 8000,
      checkpoint: {
        prompt: 'With the index on email, how many table rows must the database read to return gus?',
        options: ['1', '4', '8'],
        answer: 0,
        explanation: 'The index says exactly where gus lives, so only that one row is read from the table.',
      },
    },
    { caption: 'The query text and its result are **exactly the same** as before. An index never changes the answer, only how fast it is found. The database decides by itself when to use it.', duration: 8000 },
    { caption: 'The cost: the index is an extra copy to store, and every `INSERT` (and every DELETE or UPDATE of email) must also update it. Reads get faster, **writes get slower**.', duration: 8000 },
    { caption: 'At scale the gap is huge (illustrative numbers): a scan of a million rows against a lookup of a few steps. How a sorted index stays that fast is the B-tree, the next lesson.', duration: 8000 },
    { caption: 'The interview line: an index is a **sorted copy of a column with pointers to the rows**, like a book\'s index. It speeds up reads, costs storage and write time, and never changes results.' },
  ],
  Scene,
});
