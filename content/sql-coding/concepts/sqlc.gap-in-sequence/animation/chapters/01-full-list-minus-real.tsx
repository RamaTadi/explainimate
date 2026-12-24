'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: info = the full list of numbers (s), ink = real invoices (i), accent = the step in focus, danger = missing number, warning = the blind spot.
const QUERY = `SELECT s.n AS missing_id
FROM generate_series(
  (SELECT MIN(id) FROM invoices),
  (SELECT MAX(id) FROM invoices)
) AS s(n)
LEFT JOIN invoices i ON i.id = s.n
WHERE i.id IS NULL
ORDER BY s.n;`;

const STORED = [105, 101, 108, 102, 104];
const SERIES = [101, 102, 103, 104, 105, 106, 107, 108];
const MISSING = [103, 106, 107];

const slot = (n: number) => 195 + (n - 101) * 90;
const S_Y = 445;
const I_Y = 560;
const RX = 195;
const resX = (i: number) => RX + 90 * i;
const R_Y = 675;

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  const invTone = (id: number): Tone => (s === 1 && (id === 101 || id === 108) ? 'accent' : 'ink');

  return (
    <>
      <SceneTitle>Which invoice numbers are missing?</SceneTitle>
      <CodeBlock x={40} y={90} w={620} lineH={31} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 2: [2, 5], 3: [6], 5: [7], 6: [4], 7: [1, 8] })} />

      <Label x={30} y={S_Y} anchor="start" size="sm" mono tone="info" show={c.at(2)}>s.n</Label>
      <Label x={30} y={I_Y} anchor="start" size="sm" mono tone="muted">{c.at(3) ? 'i.id' : 'invoices'}</Label>

      {SERIES.map((n, k) => {
        const miss = MISSING.includes(n);
        return (
          <Box key={n} x={slot(n)} y={S_Y} w={76} h={52} label={String(n)} mono labelSize="sm" tone={miss && c.at(5) ? 'danger' : 'info'} fill="soft" show={c.at(2)} delay={s === 2 ? 0.4 + k * 0.18 : 0} opacity={c.at(5) && !miss ? 0.35 : 1} />
        );
      })}
      {STORED.map((id, k) => (
        <Box key={id} x={c.at(3) ? slot(id) : 195 + k * 90} y={I_Y} w={76} h={52} label={String(id)} mono labelSize="sm" tone={invTone(id)} opacity={c.at(5) ? 0.35 : 1} />
      ))}
      {STORED.map((id) => (
        <Arrow key={id} from={[slot(id), S_Y]} to={[slot(id), I_Y]} trim={[30, 30]} tone="success" show={c.during(3, 4)} delay={s === 3 ? 0.9 : 0} />
      ))}
      {MISSING.map((n, k) => (
        <Label key={n} x={slot(n)} y={I_Y} size="sm" mono weight={700} tone="danger" show={c.during(4, 7)} delay={s === 4 ? 0.4 + k * 0.3 : 0}>
          NULL
        </Label>
      ))}

      <Label x={195 - 38} y={S_Y} anchor="start" size="sm" weight={600} tone="accent" show={s === 1} delay={0.5}>
        smallest id = 101, largest id = 108
      </Label>
      <Label x={195 - 38} y={S_Y} anchor="start" size="sm" tone="muted" show={s === 0}>
        Goal: the numbers that should be here, but are not
      </Label>

      {/* The answer fills in as each missing number lands. */}
      <Label x={30} y={R_Y} anchor="start" size="sm" mono tone="muted" show={c.during(5, 6)}>result</Label>
      {MISSING.map((n, k) => (
        <Box key={n} x={resX(k)} y={R_Y} w={76} h={52} label={String(n)} mono labelSize="sm" tone="success" fill="soft" show={c.during(5, 6)} delay={s === 5 ? 1.4 + k * 0.25 : 0} />
      ))}
      {s === 5 && MISSING.map((n, k) => <Travel key={n} path={[[slot(n), S_Y], [resX(k), R_Y]]} label={String(n)} tone="danger" delay={0.5 + k * 0.25} duration={0.9} absorb />)}

      <Box x={slot(109)} y={S_Y} w={76} h={52} label="109" mono labelSize="sm" tone="warning" dashed show={s === 6} delay={0.4} />
      <Label x={490} y={R_Y} anchor="start" size="sm" weight={650} tone="warning" wrap={470} show={s === 6} delay={0.8}>
        109 was issued and then lost? The list ends at 108, so it is never checked.
      </Label>

      <Table label="result" columns={['missing_id']} rows={MISSING.map((n) => [n])} x={720} y={125} rowH={50} colW={190} highlightRows={{ 0: 'success', 1: 'success', 2: 'success' }} show={s === 7} delay={0.3} />
    </>
  );
}

export default defineChapter({
  title: 'Find the missing invoice numbers in a sequence',
  steps: [
    { caption: 'Five invoices, stored in no special order. The numbers should go up by one without holes. Which numbers are **missing**? A table cannot show us a row that is not there.' },
    { caption: 'So we build the list we expect. It starts at the smallest id, 101, and ends at the largest, 108.' },
    { caption: '`generate_series` makes one row for **every number** from the first value to the last. This is the full list, called `s`.' },
    { caption: '`LEFT JOIN` keeps every number of the full list and looks for an invoice with the same id. Five numbers find one.' },
    {
      caption: '103, 106 and 107 find no invoice. The join keeps them and puts **NULL** where the invoice id would be.',
      checkpoint: {
        prompt: 'There is no invoice 103. After the `LEFT JOIN`, what is in `i.id` next to 103?',
        options: ['103', '0', 'NULL'],
        answer: 2,
        explanation: 'A LEFT JOIN keeps the number from the full list. With no matching invoice, the invoice columns are NULL.',
      },
    },
    { caption: '`WHERE i.id IS NULL` keeps only the numbers without an invoice. Those are the gaps.' },
    { caption: 'The trap: the list stops at the **largest id we have**. If 109 was lost, nothing shows it. When the true last number is known, use it instead of `MAX(id)`.', duration: 10500 },
    { caption: 'The result: 103, 106 and 107. Say it as: *build the full list of numbers, left join the real ones, and keep the numbers that found no match*.', duration: 9500 },
  ],
  Scene,
});
