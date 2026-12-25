'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Row = readonly [number, number, string, string];
const BASE: Row[] = [
  [101, 1, '30.00', '2026-01-05'],
  [102, 3, '12.50', '2026-01-07'],
  [103, 1, '8.00', '2026-02-11'],
  [104, 2, '45.00', '2026-02-14'],
];
const NEW: Row = [105, 4, '19.99', '2026-03-01'];

const Q_INS = "INSERT INTO orders\n  (customer_id, amount, ordered_on)\nVALUES (4, 19.99, '2026-03-01');";
const Q_RET = "INSERT INTO orders\n  (customer_id, amount, ordered_on)\nVALUES (4, 19.99, '2026-03-01')\nRETURNING id;";
const Q_UPD = 'UPDATE orders\nSET amount = amount + 5\nWHERE customer_id = 1\nRETURNING id, amount;';
const Q_MISS = 'UPDATE orders\nSET amount = 0\nWHERE id = 999;';

const TX = 40;
const TY = 410;
const RH = 46;
const RX = 600;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const upd = s >= 3;
  const rows: Row[] = [...BASE.map((r): Row => (upd && r[1] === 1 ? [r[0], r[1], (Number(r[2]) + 5).toFixed(2), r[3]] : r)), ...(s >= 1 ? [NEW] : [])];
  const hl: Record<number, Tone> = {};
  if (s === 1 || s === 2) hl[4] = 'accent';
  if (s === 3) (hl[0] = 'success'), (hl[2] = 'success');
  const code = c.pick<string>({ 0: Q_INS, 2: Q_RET, 3: Q_UPD, 5: Q_MISS });
  const codeHl = c.pick<number[]>({ 0: [], 2: [4], 3: [4], 4: [], 5: [3] });
  const tag = c.pick<string>({ 0: '', 1: 'INSERT 0 1', 3: 'UPDATE 2', 5: 'UPDATE 0' });
  return (
    <>
      <SceneTitle sub="ask for the changed rows back, and check how many">RETURNING and row counts</SceneTitle>

      <CodeBlock x={40} y={140} w={600} lineH={40} lang="sql" code={code} highlight={codeHl} highlightTone={s === 5 ? 'warning' : 'accent'} />
      <Table x={TX} y={TY} colW={[80, 150, 100, 165]} rowH={RH} columns={['id', 'customer_id', 'amount', 'ordered_on']} rows={rows} rowKeys={rows.map((r) => r[0])} highlightRows={hl} highlightCols={s === 1 ? { 0: 'accent' } : {}} label="orders (stored table)" />

      <Label x={680} y={170} anchor="start" size="sm" mono weight={650} tone={s === 5 ? 'warning' : 'success'} show={s >= 1 && s !== 4 && s !== 6}>
        {tag}
      </Label>

      <Label x={RX} y={TY + 20} anchor="start" size="sm" tone="muted" wrap={380} show={s === 0}>
        no id given: the database generates it, counting up
      </Label>
      <Label x={RX} y={TY + 20} anchor="start" size="sm" tone="accent" wrap={380} show={s === 1}>
        the new order got id 105, but the program was not told
      </Label>
      <Label x={RX} y={TY + 130} anchor="start" size="sm" tone="danger" wrap={380} show={s === 1}>
        SELECT MAX(id) afterwards can return someone else&apos;s order
      </Label>

      <Table x={RX + 40} y={TY} colW={[90]} rowH={RH} columns={['id']} rows={[[105]]} rowKeys={[105]} highlightRows={{ 0: 'accent' }} label="result (temporary)" show={s === 2} />
      <Label x={RX + 40} y={TY + 140} anchor="start" size="sm" tone="success" wrap={340} show={s === 2}>
        the new id comes back in the same statement
      </Label>

      <Table x={RX + 40} y={TY} colW={[90, 110]} rowH={RH} columns={['id', 'amount']} rows={[[101, '35.00'], [103, '13.00']]} rowKeys={[101, 103]} highlightRows={{ 0: 'success', 1: 'success' }} label="result (temporary)" show={s === 3} />
      <Label x={RX + 40} y={TY + 190} anchor="start" size="sm" tone="muted" wrap={340} show={s === 3}>
        UPDATE ... RETURNING shows the rows after the change
      </Label>

      {['INSERT 0 1', 'UPDATE 2', 'DELETE 1'].map((t, i) => (
        <Label key={t} x={680} y={170 + i * 44} anchor="start" size="sm" mono weight={650} tone="ink" show={s === 4} delay={i * 0.2}>
          {t}
        </Label>
      ))}
      <Label x={RX} y={TY + 20} anchor="start" size="sm" tone="muted" wrap={360} show={s === 4}>
        every change reports a count; programs read it as a row count
      </Label>

      <Label x={RX} y={TY + 20} anchor="start" size="sm" tone="warning" weight={650} wrap={380} show={s === 5}>
        no order 999: nothing matched, and no error
      </Label>
      <Label x={RX} y={TY + 110} anchor="start" size="sm" tone="muted" wrap={380} show={s === 5}>
        0 usually means &quot;not found&quot;; a huge number means the WHERE was too wide
      </Label>
      <Label x={RX} y={TY + 20} anchor="start" size="sm" tone="accent" weight={650} wrap={380} show={s === 6}>
        RETURNING: which rows changed. The count: how many.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Which rows changed, and how many',
  steps: [
    { caption: 'This insert gives no `id`. Here the `orders` table generates ids itself, counting up from the last one.' },
    { caption: 'The row is stored with id **105**, and PostgreSQL reports `INSERT 0 1` (the last number is the row count). But the program that inserted it still does not know the id. A second query like `SELECT MAX(id)` can pick up someone else\'s order inserted at the same moment.', duration: 10000 },
    { caption: 'Add **`RETURNING id`**. The same statement now sends back the new row\'s id as a small result: 105, guaranteed to be this row.', duration: 7500 },
    { caption: '`RETURNING` works on `UPDATE` and `DELETE` too. Here it returns the two changed orders with their **new** amounts, and the statement reports `UPDATE 2`.', duration: 8000 },
    { caption: 'That count is the **affected-row count**. Every `INSERT`, `UPDATE` and `DELETE` reports one, and programs read the same number from their database library.', duration: 7500 },
    {
      caption: 'This update targets order 999, which does not exist. Nothing matches, and PostgreSQL reports **`UPDATE 0`**: success, no error, nothing changed.',
      duration: 8500,
      checkpoint: {
        prompt: 'No order has id 999. What does UPDATE orders SET amount = 0 WHERE id = 999; do?',
        options: ['Fails with an error: row not found', 'Succeeds and reports UPDATE 0', 'Inserts a new order 999'],
        answer: 1,
        explanation: 'A WHERE that matches no rows is not an error. The statement succeeds and changes zero rows, so only the count tells you nothing happened.',
      },
    },
    { caption: 'Interview line: use `RETURNING` to get generated ids or changed rows back in the same statement, and **check the affected-row count**, because an `UPDATE` or `DELETE` that matches nothing succeeds silently with 0.', duration: 9500 },
  ],
  Scene,
});
