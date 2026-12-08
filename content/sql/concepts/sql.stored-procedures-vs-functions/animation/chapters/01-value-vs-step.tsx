'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const FN = 'CREATE FUNCTION\n  with_tax(amount NUMERIC)\nRETURNS NUMERIC\nLANGUAGE sql\nAS $$\n  SELECT ROUND(amount * 1.18, 2)\n$$;';
const USE_FN = 'SELECT id,\n       amount,\n       with_tax(amount)\nFROM orders;';
const PROC =
  'CREATE PROCEDURE\n  archive_order(order_id INT)\nLANGUAGE sql\nAS $$\n  INSERT INTO archived_orders\n  SELECT * FROM orders\n  WHERE id = order_id;\n  DELETE FROM orders\n  WHERE id = order_id;\n$$;\nCALL archive_order(103);';
const WRONG = 'SELECT archive_order(102);';
const ORDERS: [number, string][] = [
  [101, '30.00'],
  [102, '12.50'],
  [103, '8.00'],
  [104, '45.00'],
];
const TAXED = [
  [101, '30.00', '35.40'],
  [102, '12.50', '14.75'],
  [103, '8.00', '9.44'],
  [104, '45.00', '53.10'],
];
const COMPARE = [
  ['run with', 'inside a query', 'CALL'],
  ['gives back', 'a value', 'nothing: does a job'],
  ['typical use', 'a calculation', 'a multi-step change'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = [FN, USE_FN, PROC, WRONG][Math.min(s, 3)]!;
  const hl = c.pick<number[]>({ 0: [2, 3], 1: [3], 2: [11], 3: [1] });
  const orders = s >= 2 ? ORDERS.filter((r) => r[0] !== 103) : ORDERS;
  return (
    <>
      <SceneTitle sub="both are named SQL saved in the database">Functions and stored procedures</SceneTitle>

      <CodeBlock x={40} y={150} w={560} lineH={s === 2 ? 36 : 40} lang="sql" code={code} highlight={hl} highlightTone={s === 3 ? 'danger' : 'accent'} show={s <= 3} />

      {/* step 0: the function is stored */}
      <Box x={800} y={260} w={360} h={100} tone="accent" fill="soft" mono label="with_tax(x)" sub="function: returns a value" show={s === 0} />
      <Label x={800} y={360} size="sm" tone="muted" wrap={300} show={s === 0}>
        30.00 in → 35.40 out
      </Label>

      {/* step 1: used inside a query, once per row */}
      <Table x={630} y={190} colW={[80, 110, 140]} rowH={42} columns={['id', 'amount', 'with_tax']} rows={TAXED} rowKeys={[101, 102, 103, 104]} highlightCols={{ 2: 'accent' }} label="result (temporary)" show={s === 1} />
      <Label x={630} y={440} anchor="start" size="sm" tone="muted" wrap={330} show={s === 1}>
        used like any value, once for each row
      </Label>

      {/* step 2-3: the procedure does a job */}
      <Table x={680} y={190} colW={[90, 120]} rowH={42} columns={['id', 'amount']} rows={orders} rowKeys={orders.map((r) => r[0])} label="orders (stored table)" show={s === 2} />
      <Table x={680} y={460} colW={[90, 120]} rowH={42} columns={['id', 'amount']} rows={[[103, '8.00']]} rowKeys={[103]} highlightRows={s === 2 ? { 0: 'success' } : {}} label="archived_orders" show={s === 2} />
      <Arrow from={[640, 280]} to={[660, 500]} bend={0.3} tone="accent" show={s === 2} />
      <Label x={40} y={640} anchor="start" size="sm" tone="success" wrap={560} show={s === 2}>
        one CALL ran two statements: copy, then delete
      </Label>

      <Label x={40} y={300} anchor="start" size="sm" mono tone="danger" show={s === 3}>
        ERROR: archive_order(integer) is a procedure
      </Label>
      <Label x={40} y={345} anchor="start" size="sm" mono tone="muted" show={s === 3}>
        HINT: To call a procedure, use CALL.
      </Label>
      <Label x={40} y={420} anchor="start" size="sm" tone="ink" wrap={560} show={s === 3}>
        A procedure gives back no value, so there is nothing for SELECT to show.
      </Label>

      {/* step 4: comparison */}
      <Table x={60} y={230} colW={[230, 300, 350]} rowH={64} columns={['', 'function', 'procedure']} rows={COMPARE} rowKeys={['a', 'b', 'c']} highlightCols={{ 1: 'accent', 2: 'info' }} label="side by side" show={s === 4} />

      {/* step 5: why keep logic in the database */}
      <Box x={270} y={360} w={420} h={260} tone="success" fill="soft" show={s === 5} />
      <Label x={270} y={270} size="md" weight={650} tone="success" show={s === 5}>
        for
      </Label>
      <Label x={270} y={380} size="sm" wrap={360} show={s === 5}>
        one shared rule for every app; a multi-step job runs next to the data, no network trip per step
      </Label>
      <Box x={730} y={360} w={420} h={260} tone="warning" fill="soft" show={s === 5} />
      <Label x={730} y={270} size="md" weight={650} tone="warning" show={s === 5}>
        against
      </Label>
      <Label x={730} y={380} size="sm" wrap={360} show={s === 5}>
        harder to version, test and debug; logic split between the app and the database
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A value in a query vs a step you call',
  steps: [
    { caption: 'A **function** is named SQL saved in the database. It takes inputs and `RETURNS` a value: `with_tax` turns 30.00 into 35.40.', duration: 8000 },
    { caption: 'Because it returns a value, a function is used **inside a query**, anywhere a value fits. Here it runs once for each row of `orders`.', duration: 8000 },
    {
      caption: 'A **stored procedure** is named SQL that does a **job**. `CALL archive_order(103)` copies order 103 into `archived_orders` and deletes it from `orders`: two statements, one call.',
      duration: 10000,
    },
    {
      caption: 'Put the procedure inside a `SELECT` and PostgreSQL refuses: a procedure returns no value, so it cannot be part of a query. It must be started with `CALL`.',
      duration: 9000,
      checkpoint: {
        prompt: 'What happens when you run SELECT archive_order(102); ?',
        options: ['Order 102 is archived and the query shows nothing', 'ERROR: archive_order(integer) is a procedure', 'It returns the archived row'],
        answer: 1,
        explanation: 'A procedure cannot be used inside a query. PostgreSQL rejects it and hints: To call a procedure, use CALL.',
      },
    },
    { caption: 'Side by side: a function is a **value inside a query**; a procedure is a **step you run** to change data, often in several statements.', duration: 7500 },
    {
      caption: 'Interview angle: why keep logic in the database? It is shared by every app and runs next to the data, but it is harder to version, test and debug. Keep it for small rules that belong with the data.',
      duration: 10000,
    },
  ],
  Scene,
});
