'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: January = info, February = warning, success = rows in the answer, danger = the trap.
const JAN = "WHERE order_date >= '2026-01-01' AND order_date < '2026-02-01'";
const FEB = "WHERE order_date >= '2026-02-01' AND order_date < '2026-03-01'";
const setQuery = (first: string, op: string, second: string) => `SELECT customer FROM orders
${first}
${op}
SELECT customer FROM orders
${second}`;
const TRAP = `SELECT customer FROM orders
${JAN}
${FEB.replace('WHERE', '  AND')}`;

const ORDERS = [
  ['Ana', '2026-01-04'],
  ['Ben', '2026-01-10'],
  ['Ana', '2026-01-22'],
  ['Cara', '2026-02-02'],
  ['Ana', '2026-02-09'],
  ['Dev', '2026-01-28'],
  ['Dev', '2026-02-15'],
] as const;
const JAN_ROWS = [0, 1, 2, 5];
const FEB_ROWS = [3, 4, 6];

const TY = 368;
const RH = 42;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const JX = 380;
const FX = 560;
const RX = 760;
const mid = (x: number) => x + 50;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: setQuery(JAN, 'INTERSECT', FEB), 4: setQuery(JAN, 'EXCEPT', FEB), 5: setQuery(FEB, 'EXCEPT', JAN), 6: TRAP, 7: setQuery(JAN, 'INTERSECT  -- or EXCEPT for January only', FEB) });

  const oTint: Record<number, Tone> = {};
  if (s === 1) JAN_ROWS.forEach((i) => (oTint[i] = 'info'));
  if (s === 2) FEB_ROWS.forEach((i) => (oTint[i] = 'warning'));
  const all = (n: number, tone: Tone, rows: number[]) => (s === n ? Object.fromEntries(rows.map((r) => [r, tone])) : {});
  const jTint: Record<number, Tone> = { ...all(3, 'success', [0, 2, 3]), ...all(4, 'success', [1]) };
  const fTint: Record<number, Tone> = { ...all(3, 'success', [1, 2]), ...all(5, 'success', [0]) };

  const result = c.pick<string[]>({ 0: [], 3: ['Ana', 'Dev'], 4: ['Ben'], 5: ['Cara'], 6: [] });
  const flights: { key: string; label: string; tone: Tone; path: Point[]; delay: number }[] =
    s === 1
      ? JAN_ROWS.map((r, i) => ({ key: `j${i}`, label: ORDERS[r]![0], tone: 'info', path: [[84, rowY(r)], [mid(JX), rowY(i)]], delay: 0.3 + i * 0.25 }))
      : s === 2
        ? FEB_ROWS.map((r, i) => ({ key: `f${i}`, label: ORDERS[r]![0], tone: 'warning', path: [[84, rowY(r)], [mid(FX), rowY(i)]], delay: 0.3 + i * 0.25 }))
        : s === 3
          ? [
              { key: 'a', label: 'Ana', tone: 'success', path: [[mid(FX), rowY(1)], [mid(RX), rowY(0)]], delay: 0.8 },
              { key: 'd', label: 'Dev', tone: 'success', path: [[mid(FX), rowY(2)], [mid(RX), rowY(1)]], delay: 1.2 },
            ]
          : s === 4
            ? [{ key: 'b', label: 'Ben', tone: 'success', path: [[mid(JX), rowY(1)], [mid(RX), rowY(0)]], delay: 0.8 }]
            : s === 5
              ? [{ key: 'c', label: 'Cara', tone: 'success', path: [[mid(FX), rowY(0)], [mid(RX), rowY(0)]], delay: 0.8 }]
              : [];
  const note = c.pick<string>({
    0: 'Who ordered in both months? Who ordered only in January?',
    1: 'Four orders, and Ana is there twice',
    2: 'Three orders in February',
    3: 'In both lists, each name once',
    4: 'In January, but not in February',
    5: 'Swapped: in February, but not in January',
    6: 'One date cannot be in two months: 0 rows',
    7: 'One question, one operator',
  });

  return (
    <>
      <SceneTitle>{s <= 3 ? 'Ordered in both months' : s === 6 ? 'The trap: one filter for two months' : s === 7 ? 'Both months, or only January' : 'Ordered in one month only'}</SceneTitle>
      <CodeBlock x={24} y={92} w={952} lineH={36} lang="sql" code={code} focus highlight={c.pick<number[]>({ 0: [], 1: [1, 2], 2: [4, 5], 3: [3], 5: [2, 3, 5], 6: [2, 3], 7: [3] })} highlightTone={s === 6 ? 'danger' : 'accent'} />

      <Table label="orders" columns={['customer', 'order_date']} rows={ORDERS} x={24} y={TY} rowH={RH} colW={[130, 176]} highlightRows={oTint} dimRows={s >= 3 && s !== 6 ? [0, 1, 2, 3, 4, 5, 6] : []} />
      <Table label="January" columns={['customer']} rows={JAN_ROWS.map((r) => [ORDERS[r]![0]])} x={JX} y={TY} rowH={RH} colW={140} highlightRows={jTint} show={c.during(1, 5)} delay={s === 1 ? 1.5 : 0} />
      <Table label="February" columns={['customer']} rows={FEB_ROWS.map((r) => [ORDERS[r]![0]])} x={FX} y={TY} rowH={RH} colW={140} highlightRows={fTint} show={c.during(2, 5)} delay={s === 2 ? 1.5 : 0} />
      <Table key={`res${s}`} label="result" columns={['customer']} rows={result.map((r) => [r])} x={s === 6 ? JX : RX} y={TY} rowH={RH} colW={140} show={c.during(3, 6)} delay={s === 6 ? 0.3 : 1.9} />
      <Table label="INTERSECT" columns={['both months']} rows={[['Ana'], ['Dev']]} x={400} y={TY} rowH={RH} colW={200} highlightRows={{ 0: 'success', 1: 'success' }} show={s === 7} />
      <Table label="EXCEPT" columns={['January only']} rows={[['Ben']]} x={680} y={TY} rowH={RH} colW={200} highlightRows={{ 0: 'success' }} show={s === 7} delay={0.3} />
      {flights.map((f) => (
        <Travel key={`${s}${f.key}`} path={f.path} label={f.label} tone={f.tone} delay={f.delay} duration={1} absorb />
      ))}

      <Label key={`n${s}`} x={380} y={s === 0 ? 460 : 645} anchor="start" weight={650} tone={s === 6 ? 'danger' : s === 1 ? 'info' : s === 2 ? 'warning' : c.during(3, 5) ? 'success' : 'accent'} wrap={580} delay={c.during(3, 5) ? 2 : 0.3}>
        {note}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find customers who ordered in both months, or only in January',
  steps: [
    { caption: 'Seven orders from January and February. Which customers ordered in **both** months, and which ordered **only in January**?' },
    { caption: 'The first query makes one list: the customers with a January order. Ana ordered twice, so Ana is in this list twice.' },
    { caption: 'The second query makes another list: the customers with a February order.' },
    {
      caption: '`INTERSECT` keeps the names found in **both** lists: Ana and Dev. It also removes repeats, so Ana appears once.',
      duration: 9000,
      checkpoint: {
        prompt: 'Ana is twice in the January list and once in the February list. How often is Ana in the INTERSECT result?',
        options: ['Once', 'Twice', 'Three times'],
        answer: 0,
        explanation: '`INTERSECT` returns each different row once, however often it appears in the two lists.',
      },
    },
    { caption: 'Change one word. `EXCEPT` keeps the names from the first list that are **not** in the second. Ana and Dev are in both, so only Ben is left.', duration: 9000 },
    { caption: 'With `EXCEPT` the order matters. Swap the two queries and it answers another question: who ordered only in February? That is Cara.', duration: 8500 },
    { caption: 'A common mistake is to put both months in one `WHERE` with `AND`. It checks **one order at a time**, and one order has one date. No row can pass.', duration: 9500 },
    { caption: 'Say it as: *I build one list of customers per month, INTERSECT gives those in both, and EXCEPT gives those only in the first*.', duration: 8500 },
  ],
  Scene,
});
