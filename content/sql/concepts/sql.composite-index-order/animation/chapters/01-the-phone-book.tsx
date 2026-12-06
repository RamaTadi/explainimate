'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOOK = [
  ['Brown', 'Ali'],
  ['Brown', 'Zoe'],
  ['Khan', 'Ana'],
  ['Khan', 'Ben'],
  ['Lee', 'Ana'],
  ['Lee', 'Tom'],
  ['Patel', 'Ana'],
  ['Patel', 'Raj'],
] as const;
const BX = 250;
const by = (i: number) => 290 + i * 50;

const CODE: Record<number, string> = {
  0: '-- index on (last, first)',
  1: "WHERE last = 'Khan'",
  2: "WHERE last = 'Lee' AND first = 'Tom'",
  3: "WHERE first = 'Ana'",
  4: '-- index on (last, first) can seek on:\n--   last        ✓\n--   last, first ✓\n--   first alone ✗',
  5: 'CREATE INDEX ON orders (customer_id, ordered_on);',
  7: '',
};

const QUERIES = [
  { q: 'WHERE customer_id = 1', ok: true, why: 'jumps to customer 1' },
  { q: "WHERE customer_id = 1\n  AND ordered_on >= '2026-02-01'", ok: true, why: 'jumps to (1, Feb 1), reads on' },
  { q: 'WHERE customer_id = 1\nORDER BY ordered_on', ok: true, why: 'already in date order: no sort' },
  { q: "WHERE ordered_on = '2026-02-14'", ok: false, why: 'dates scattered: cannot jump' },
] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const book = s <= 4;

  const tones: Record<number, Tone> = {};
  if (s === 1) [2, 3].forEach((i) => (tones[i] = 'accent'));
  if (s === 2) tones[5] = 'accent';
  if (s === 3) [2, 4, 6].forEach((i) => (tones[i] = 'danger'));

  return (
    <>
      <SceneTitle sub="sorted by the first column, then the second within it">Composite index column order</SceneTitle>

      <CodeBlock x={500} y={130} w={460} lineH={40} lang="sql" code={c.pick(CODE)} show={book} />

      {/* phone book */}
      <Label x={BX} y={240} size="sm" weight={650} tone="muted" show={book}>
        phone book = index on (last, first)
      </Label>
      {BOOK.map(([last, first], i) => (
        <Box key={`${last}-${first}`} x={BX} y={by(i)} w={300} h={42} label={`${last}, ${first}`} mono labelSize="sm" tone={tones[i] ?? 'ink'} fill={tones[i] ? 'soft' : 'surface'} glow={s === 2 && i === 5} show={book} delay={i * 0.04} />
      ))}
      <Label x={BX + 175} y={(by(2) + by(3)) / 2} anchor="start" size="sm" tone="accent" show={c.during(1, 1)}>
        ← all together: one jump
      </Label>
      <Label x={BX + 175} y={by(5)} anchor="start" size="sm" tone="accent" show={c.during(2, 2)}>
        ← Lee, then Tom: one jump
      </Label>
      <Label x={BX + 175} y={by(4)} anchor="start" size="sm" tone="danger" wrap={400} show={c.during(3, 3)}>
        ← an Ana inside every last name: no single place to jump, so read it all
      </Label>
      <Label x={60} y={710} anchor="start" size="sm" tone="muted" wrap={900} show={c.during(0, 0)}>
        Sorted by last name; first names are in order only within the same last name.
      </Label>
      <Label x={560} y={470} anchor="start" size="md" weight={650} tone="accent" wrap={400} show={c.during(4, 4)}>
        the leftmost prefix rule
      </Label>
      <Label x={560} y={540} anchor="start" size="sm" tone="muted" wrap={400} show={c.during(4, 4)}>
        Seek on the first column, or the first and second together; never on a later column alone.
      </Label>

      {/* real SQL */}
      <CodeBlock x={40} y={130} w={920} lineH={40} lang="sql" code="CREATE INDEX ON orders (customer_id, ordered_on);" show={c.during(5, 6)} />
      {QUERIES.map((k, i) => (
        <Box key={k.q} x={330} y={280 + i * 105} w={560} h={88} tone={k.ok ? 'success' : 'danger'} fill="soft" show={c.during(5, 6)} delay={i * 0.12}>
          <Label x={-260} anchor="start" size="xs" mono>
            {k.q}
          </Label>
        </Box>
      ))}
      {QUERIES.map((k, i) => (
        <Label key={`w-${k.q}`} x={640} y={280 + i * 105} anchor="start" size="sm" tone={k.ok ? 'success' : 'danger'} wrap={330} show={c.during(5, 5)} delay={0.3 + i * 0.12}>
          {`${k.ok ? '✓' : '✗'} ${k.why}`}
        </Label>
      ))}
      <Box x={810} y={440} w={300} h={330} tone="accent" fill="soft" show={c.during(6, 6)}>
        <Label y={-135} size="sm" weight={650}>
          choosing the order
        </Label>
        <Label y={25} size="sm" wrap={260}>
          1. = columns first, range or sort column last. 2. Lead with the column used alone. 3. A later column searched alone needs its own index.
        </Label>
      </Box>

      {/* summary */}
      <Box x={500} y={340} w={860} h={250} tone="accent" fill="soft" show={final}>
        <Label y={-70} size="md" weight={650}>
          (a, b) is sorted by a, then b within each a
        </Label>
        <Label y={20} size="sm" wrap={780}>
          It seeks on a, or a and b, but not on b alone. Equality columns first; the range or sort column last.
        </Label>
      </Box>
      <Label x={500} y={540} size="sm" tone="muted" show={final} delay={0.3}>
        (a, b) and (b, a) are different indexes. Check the plan with EXPLAIN.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The phone book: last name, then first name',
  steps: [
    { caption: 'A phone book is sorted by **last name**, and only within the same last name by **first name**. An index on `(last, first)` is sorted exactly the same way.', duration: 8000 },
    { caption: "`last = 'Khan'`: all the Khans sit together, so the index jumps to them in one step.", duration: 6500 },
    { caption: "`last = 'Lee' AND first = 'Tom'`: jump to the Lees, and inside them the first names are sorted, so Tom is found directly.", duration: 7500 },
    {
      caption: "`first = 'Ana'` alone: the Anas are **scattered**, one inside every last name. There is no single place to jump to, so the whole book has to be read.",
      checkpoint: {
        prompt: "The index is on (last, first). Can it jump straight to everyone with `first = 'Ana'`?",
        options: ['Yes: first is in the index', 'No: the Anas are scattered across every last name'],
        answer: 1,
        explanation: 'First names are sorted only within each last name, so the matches are spread through the whole index.',
      },
      duration: 9000,
    },
    { caption: 'This is the **leftmost prefix rule**: a composite index can seek on its first column, or the first and second together, but never on a later column alone.', duration: 8000 },
    { caption: 'The same with orders. `(customer_id, ordered_on)` serves customer 1, customer 1 from February on, and customer 1 sorted by date for free. A date alone gets no jump.', duration: 9500 },
    { caption: 'So choose the order from the queries: equality columns first, the range or sort column last, and lead with the column often searched alone. A later column searched alone needs its own index.', duration: 9500 },
    { caption: 'Interview answer: an index on (a, b) is sorted by a, then by b within each a, like a phone book. It can seek on a, or on a and b, but not on b alone.', duration: 8000 },
  ],
  Scene,
});
