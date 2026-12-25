'use client';
import { Box, CodeBlock, Label, Pointer, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const DATES = ['2025-03-02', '2025-11-20', '2026-01-05', '2026-01-07', '2026-02-11', '2026-02-14', '2027-01-03'];
const IX = 200;
const ey = (i: number) => 300 + i * 56;

const CODE: Record<number, string> = {
  0: 'SELECT * FROM orders\nWHERE EXTRACT(YEAR FROM ordered_on) = 2026;',
  2: "SELECT * FROM orders\nWHERE ordered_on >= DATE '2026-01-01'\n  AND ordered_on <  DATE '2027-01-01';",
  3: 'WHERE amount * 2 > 60   -- not sargable\nWHERE amount > 30       -- sargable: same rows',
  4: "CREATE INDEX ON customers (LOWER(email));\nSELECT * FROM customers\nWHERE LOWER(email) = 'asha@mail.com';",
  5: '',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(5);
  const list = s <= 2;

  const tone = (i: number): Tone | undefined => {
    if (s === 1) return 'danger';
    if (s === 2 && i >= 2 && i <= 5) return 'success';
    return undefined;
  };

  return (
    <>
      <SceneTitle sub="a function around the column hides it from the index">Sargability</SceneTitle>

      <CodeBlock x={40} y={130} w={920} lineH={38} lang="sql" code={c.pick(CODE)} highlight={s === 1 ? [2] : s === 2 ? [2, 3] : []} highlightTone={s === 1 ? 'danger' : 'success'} show={!final} />

      {/* the index */}
      <Label x={IX} y={s === 2 ? 290 : 255} size="sm" weight={650} tone="info" show={list}>
        index on ordered_on (sorted)
      </Label>
      {DATES.map((d, i) => (
        <Box key={d} x={IX} y={ey(i) + (s === 2 ? 40 : 0)} w={220} h={44} label={d} mono labelSize="sm" tone={tone(i) ?? 'info'} fill="soft" show={list} />
      ))}

      {/* computing the year for every row */}
      {DATES.map((d, i) => (
        <Label key={`y-${d}`} x={330} y={ey(i)} anchor="start" size="sm" mono tone={d.startsWith('2026') ? 'accent' : 'muted'} show={c.during(1, 1)} delay={i * 0.08}>
          {`→ year ${d.slice(0, 4)}`}
        </Label>
      ))}
      <Label x={560} y={330} anchor="start" size="sm" tone="danger" wrap={400} show={c.during(1, 1)}>
        The index is sorted by dates, not by years. The year must be computed for every row: a full scan.
      </Label>
      <Label x={560} y={480} anchor="start" size="xs" mono tone="danger" show={c.during(1, 1)}>
        Seq Scan on orders
      </Label>
      <Label x={560} y={515} anchor="start" size="xs" mono tone="danger" show={c.during(1, 1)}>
        {'  Filter: (EXTRACT(year FROM ordered_on) = 2026)'}
      </Label>

      {/* the range */}
      <Pointer x={IX + 115} y={ey(2) + 40} dir="left" tone="success" label="start: ≥ 2026-01-01" show={c.during(2, 2)} />
      <Pointer x={IX + 115} y={ey(5) + 40 + 28} dir="left" tone="success" label="stop: < 2027-01-01" show={c.during(2, 2)} />
      <Label x={560} y={600} anchor="start" size="sm" tone="success" wrap={400} show={c.during(2, 2)}>
        Jump to the first 2026 date, read forward, stop at 2027.
      </Label>

      {/* arithmetic */}
      <Box x={270} y={420} w={420} h={170} tone="danger" fill="soft" show={c.during(3, 3)}>
        <Label y={-40} size="sm" mono weight={650}>
          amount * 2 &gt; 60
        </Label>
        <Label y={25} size="sm" tone="danger" wrap={360}>
          computed for every row: full scan
        </Label>
      </Box>
      <Box x={730} y={420} w={420} h={170} tone="success" fill="soft" show={c.during(3, 3)} delay={0.2}>
        <Label y={-40} size="sm" mono weight={650}>
          amount &gt; 30
        </Label>
        <Label y={25} size="sm" tone="success" wrap={360}>
          bare column: the index can search it
        </Label>
      </Box>
      <Label x={500} y={580} size="sm" weight={620} tone="accent" wrap={880} show={c.during(3, 3)} delay={0.3}>
        Sargable: the column alone on one side, a value on the other.
      </Label>
      <Label x={500} y={650} size="sm" tone="muted" wrap={880} show={c.during(3, 3)} delay={0.4}>
        LIKE '%ne' is not sargable either: the match can start with any letter.
      </Label>

      {/* expression index */}
      {['asha@mail.com', 'ben@mail.com', 'chen@mail.com', 'dana@mail.com'].map((e, i) => (
        <Box key={e} x={IX + 40} y={370 + i * 60} w={300} h={46} label={e} mono labelSize="sm" tone={i === 0 ? 'success' : 'info'} fill="soft" show={c.during(4, 4)} delay={i * 0.08} />
      ))}
      <Label x={IX + 40} y={320} size="sm" weight={650} tone="info" show={c.during(4, 4)}>
        index on LOWER(email)
      </Label>
      <Label x={560} y={420} anchor="start" size="sm" tone="muted" wrap={400} show={c.during(4, 4)}>
        Can't rewrite it? Index the expression itself. The index is sorted by the computed value.
      </Label>
      <Label x={560} y={560} anchor="start" size="sm" tone="warning" wrap={400} show={c.during(4, 4)}>
        The query must use exactly the same expression.
      </Label>

      {/* summary */}
      <Box x={500} y={340} w={860} h={260} tone="accent" fill="soft" show={final}>
        <Label y={-80} size="md" weight={650}>
          keep the column bare
        </Label>
        <Label y={15} size="sm" wrap={780}>
          YEAR(d) = 2026 → a date range. amount * 2 &gt; 60 → amount &gt; 30. Can't move it? Index the expression.
        </Label>
      </Box>
      <Label x={500} y={550} size="sm" tone="muted" show={final} delay={0.3}>
        Confirm with EXPLAIN: Seq Scan before, a scan on the index after.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Keep the column bare',
  steps: [
    { caption: 'There is an index on `ordered_on`, sorted by date. This query wants every order from 2026 by testing the **year** of each date.' },
    {
      caption: 'The index stores dates, not years. To test `EXTRACT(YEAR FROM ordered_on)`, the database computes it for **every row**. The index is ignored: a full scan.',
      checkpoint: {
        prompt: 'The index is on `ordered_on`. Can `WHERE EXTRACT(YEAR FROM ordered_on) = 2026` jump to the matches with it?',
        options: ['Yes: it is the same column', 'No: the index is not sorted by the year expression'],
        answer: 1,
        explanation: 'The function produces new values the index does not store, so every row must be computed and compared.',
      },
      duration: 9500,
    },
    { caption: 'Ask the same question with the column **bare**: a date range. Now the index jumps to the first 2026 date and reads forward until 2027.', duration: 8000 },
    { caption: 'A condition the index can search is **sargable** (from "search argument"): the column alone on one side, a value on the other. Move the math to the value side: `amount > 30`.', duration: 9000 },
    { caption: "When the expression can't be moved, as with case-insensitive `LOWER(email)`, create an **expression index**: an index sorted by the computed value. Queries must use the same expression.", duration: 9000 },
    { caption: 'Interview answer: wrapping an indexed column in a function or calculation forces a full scan. Keep the column bare, rewrite as a range, or index the expression, and confirm with EXPLAIN.', duration: 8500 },
  ],
  Scene,
});
