'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = the customer being tested, success = TRUE / kept, danger = FALSE / dropped, warning = NULL and UNKNOWN.
const BAD = `SELECT name
FROM customers
WHERE id NOT IN (
  SELECT customer_id FROM orders);`;
const GOOD = `SELECT c.name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.id);`;

const CUSTOMERS = [
  [1, 'Ana'],
  [2, 'Ben'],
  [3, 'Cara'],
  [4, 'Dev'],
] as const;
const ORDERS = [
  [101, 1],
  [102, 3],
  [103, null],
] as const;
const TY = 365;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const CX = 40;
const OX = 250;
const EX = 750;
const LIST_X = [650, 740, 850];
const TO_LIST: Point[][] = LIST_X.map((x, i) => [
  [OX + 150, rowY(i)],
  [x, 400],
]);

const TT: Record<string, Tone> = { TRUE: 'success', FALSE: 'danger', UNKNOWN: 'warning' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const bad = s <= 4;
  const who = c.pick<number>({ 0: -1, 2: 0, 3: 1, 4: -1, 5: 0, 6: 1, 7: -1 });
  const cTint: Record<number, Tone> = who >= 0 ? { [who]: 'accent' } : s === 4 ? { 0: 'danger', 1: 'danger', 2: 'danger', 3: 'danger' } : s === 7 ? { 1: 'success', 3: 'success' } : {};
  const oTint: Record<number, Tone> = s === 1 ? { 2: 'warning' } : s === 5 ? { 0: 'success' } : {};

  const tests = s === 2 ? [['1 <> 1', 'FALSE'], ['1 <> 3', 'TRUE'], ['1 <> NULL', 'UNKNOWN']] : s === 3 ? [['2 <> 1', 'TRUE'], ['2 <> 3', 'TRUE'], ['2 <> NULL', 'UNKNOWN']] : s === 6 ? [['1 = 2', 'FALSE'], ['3 = 2', 'FALSE'], ['NULL = 2', 'UNKNOWN']] : [];
  const verdict = c.pick<readonly [string, Tone] | null>({
    0: null,
    2: ['All joined by AND: FALSE. Ana is out.', 'danger'],
    3: ['All joined by AND: UNKNOWN. Ben is out too!', 'warning'],
    4: null,
    5: ['A matching order exists, so NOT EXISTS is FALSE. Ana is out.', 'danger'],
    6: ['No row passed, so NOT EXISTS is TRUE. Ben is kept.', 'success'],
    7: null,
  });

  return (
    <>
      <SceneTitle>{bad ? 'Customers without orders: zero rows?' : 'NOT EXISTS asks a safer question'}</SceneTitle>
      <CodeBlock x={40} y={95} w={560} lineH={38} lang="sql" code={BAD} focus highlight={c.pick<number[]>({ 0: [], 1: [4], 2: [3] })} highlightTone="danger" show={bad} />
      <CodeBlock x={40} y={95} w={560} lineH={38} lang="sql" code={GOOD} focus highlight={c.pick<number[]>({ 0: [], 5: [3, 4, 5], 7: [1] })} show={!bad} />

      <Table label="customers" columns={['id', 'name']} rows={CUSTOMERS} x={CX} y={TY} rowH={RH} colW={[60, 105]} highlightRows={cTint} dimRows={s === 7 ? [0, 2] : []} />
      <Table label="orders" columns={['id', 'customer_id']} rows={ORDERS} x={OX} y={TY} rowH={RH} colW={[75, 165]} highlightRows={oTint} />

      <Label x={540} y={rowY(1)} anchor="start" size="sm" weight={650} wrap={430} show={s === 0}>
        Ben and Dev have no order, so we expect Ben and Dev
      </Label>
      <Label x={540} y={rowY(3)} anchor="start" size="sm" tone="warning" wrap={430} show={s === 0} delay={0.6}>
        Order 103 is a guest order: its customer_id is NULL (unknown)
      </Label>

      <Label x={540} y={400} anchor="start" size="sm" mono tone="muted" show={s >= 1 && s <= 3}>
        list:
      </Label>
      {['1', '3', 'NULL'].map((v, i) => (
        <Travel key={v} path={TO_LIST[i]!} label={v} tone={v === 'NULL' ? 'warning' : 'info'} delay={0.3 + i * 0.35} duration={1} show={s >= 1 && s <= 3} />
      ))}
      <Label x={540} y={490} anchor="start" size="sm" weight={650} tone="warning" wrap={430} show={s === 1} delay={1.7}>
        The NULL is part of the list
      </Label>

      {tests.map(([expr, res], i) => (
        <Label key={`${s}e${i}`} x={540} y={(s === 6 ? 410 : 460) + i * 42} anchor="start" size="sm" mono delay={0.3 + i * 0.6}>
          {expr!}
        </Label>
      ))}
      {tests.map(([, res], i) => (
        <Label key={`${s}r${i}`} x={760} y={(s === 6 ? 410 : 460) + i * 42} anchor="start" size="sm" mono weight={700} tone={TT[res!]!} delay={0.6 + i * 0.6}>
          {res!}
        </Label>
      ))}
      <Label x={540} y={430} anchor="start" size="sm" weight={650} tone="success" wrap={430} show={s === 5} delay={0.5}>
        Order 101 has customer_id = 1: found
      </Label>
      {verdict && (
        <Label key={`v${s}`} x={540} y={s === 5 ? 530 : 615} anchor="start" size="sm" weight={700} tone={verdict[1]} wrap={430} delay={s === 5 ? 1.2 : 2.3}>
          {verdict[0]}
        </Label>
      )}

      <Box x={EX} y={470} w={400} h={130} tone="danger" label="0 rows" sub="WHERE keeps only TRUE" show={s === 4} delay={0.4} />
      <Table label="result" columns={['name']} rows={[['Ben'], ['Dev']]} x={620} y={TY} rowH={RH} colW={[180]} highlightRows={{ 0: 'success', 1: 'success' }} show={s === 7} delay={0.3} />
    </>
  );
}

export default defineChapter({
  title: 'One NULL empties the result',
  steps: [
    { caption: 'Which customers have no orders? Only Ana (1) and Cara (3) appear in `orders`, so the answer should be **Ben and Dev**.', duration: 8000 },
    { caption: 'With `NOT IN`, the subquery first becomes a list of customer ids: 1, 3 and **NULL**. NULL means "value unknown".' },
    { caption: '`NOT IN` means "different from **every** value in the list". Ana is id 1, and `1 <> 1` is false. One false is enough, so Ana is out. That is correct.', duration: 9500 },
    {
      caption: 'Ben is different from 1 and 3. But is 2 different from an unknown value? The database cannot say, so the whole test is **UNKNOWN**.',
      duration: 10000,
      checkpoint: {
        prompt: 'Ben has id 2 and the list is 1, 3, NULL. What is the result of `2 NOT IN (1, 3, NULL)`?',
        options: ['TRUE', 'FALSE', 'UNKNOWN'],
        answer: 2,
        explanation: 'TRUE AND TRUE AND UNKNOWN is UNKNOWN. The unknown value might be 2.',
      },
    },
    { caption: '`WHERE` keeps a row only when the test is TRUE. For every customer it is FALSE or UNKNOWN, so the result is **empty**, with no error message.', duration: 9000 },
    { caption: '`NOT EXISTS` asks something else: "is there **no** order row for this customer?" For Ana it finds order 101, so Ana is out.', duration: 8500 },
    { caption: 'For Ben, no order row passes the inner `WHERE`. The NULL row does not pass either, so it does no harm. Nothing was found, and Ben is **kept**.', duration: 9500 },
    { caption: 'Now we get Ben and Dev. Say it as: *NOT IN breaks when the list contains a NULL, so I use NOT EXISTS for "has no match"*.', duration: 8000 },
  ],
  Scene,
});
