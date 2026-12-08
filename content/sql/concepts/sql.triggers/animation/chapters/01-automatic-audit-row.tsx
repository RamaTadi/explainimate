'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const TRIG = 'CREATE TRIGGER orders_audit\nAFTER INSERT ON orders\nFOR EACH ROW\nEXECUTE FUNCTION log_new_order();';
const FN =
  "CREATE FUNCTION log_new_order()\nRETURNS trigger\nLANGUAGE plpgsql\nAS $$\nBEGIN\n  INSERT INTO order_audit\n    (order_id, action)\n  VALUES (NEW.id, 'inserted');\n  RETURN NEW;\nEND;\n$$;";
const INS1 = "INSERT INTO orders VALUES\n  (105, 4, 60.00, '2026-03-01');";
const INS2 = "INSERT INTO orders VALUES\n  (106, 3, 25.00, '2026-03-02'),\n  (107, 2, 9.00, '2026-03-03');";
const INS3 = "INSERT INTO orders VALUES\n  (108, 1, 5.00, '2026-03-04');";
const ORDERS: [number, string][] = [
  [101, '30.00'],
  [102, '12.50'],
  [103, '8.00'],
  [104, '45.00'],
  [105, '60.00'],
  [106, '25.00'],
  [107, '9.00'],
  [108, '5.00'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = [TRIG, FN, INS1, INS2, INS3][Math.min(s, 4)]!;
  const hl = c.pick<number[]>({ 0: [2, 3], 1: [6, 7, 8], 2: [1, 2], 3: [2, 3], 4: [2] });
  const nOrders = s <= 1 ? 4 : s === 2 ? 5 : s === 3 ? 7 : 8;
  const orders = ORDERS.slice(0, nOrders);
  const newIds = s === 2 ? [105] : s === 3 ? [106, 107] : s === 4 ? [108] : [];
  const orderHl: Record<number, Tone> = {};
  orders.forEach((r, i) => {
    if (newIds.includes(r[0])) orderHl[i] = s === 4 ? 'danger' : 'accent';
  });
  const audit = s <= 1 ? [] : s === 2 ? [105] : [105, 106, 107];
  const auditHl: Record<number, Tone> = {};
  audit.forEach((id, i) => {
    if (newIds.includes(id)) auditHl[i] = 'success';
  });
  const firing = s >= 2 && s <= 4;
  return (
    <>
      <SceneTitle sub="the database runs it by itself, inside the same statement">Triggers</SceneTitle>

      <CodeBlock x={40} y={150} w={570} lineH={36} lang="sql" code={code} highlight={hl} highlightTone={s === 4 ? 'danger' : 'accent'} show={s <= 4} />

      <Table x={680} y={180} colW={[90, 120]} rowH={36} columns={['id', 'amount']} rows={orders} rowKeys={orders.map((r) => r[0])} highlightRows={orderHl} dimRows={s === 4 ? [7] : []} label="orders (stored table)" show={s <= 4} />
      <Table x={680} y={560} colW={[130, 150]} rowH={36} columns={['order_id', 'action']} rows={audit.map((id) => [id, 'inserted'])} rowKeys={audit} highlightRows={auditHl} label="order_audit (stored)" show={s <= 4} />

      <Box x={300} y={500} w={460} h={96} tone="accent" fill="soft" mono label="trigger orders_audit" sub="AFTER INSERT ON orders · FOR EACH ROW" glow={s === 2} show={s !== 1 && s <= 4} />
      <Arrow from={[670, 300]} to={[535, 470]} tone="accent" show={firing} />
      <Arrow from={[535, 530]} to={[670, 600]} tone={s === 4 ? 'danger' : 'success'} dashed={s === 4} show={firing} />
      <Label x={60} y={612} anchor="start" size="sm" tone="muted" wrap={460} show={s === 0}>
        runs log_new_order() after each inserted row
      </Label>
      <Label x={60} y={612} anchor="start" size="sm" tone="success" wrap={460} show={s === 3}>
        one statement, two rows → two audit rows
      </Label>
      <Label x={60} y={612} anchor="start" size="sm" tone="danger" weight={650} wrap={480} show={s === 4}>
        audit insert fails → the whole INSERT fails: 108 is not saved
      </Label>

      {/* step 5: when to use */}
      <Box x={270} y={400} w={420} h={260} tone="success" fill="soft" show={s === 5} />
      <Label x={270} y={310} size="md" weight={650} tone="success" show={s === 5}>
        good fits
      </Label>
      <Label x={270} y={420} size="sm" wrap={360} show={s === 5}>
        audit and history tables; keeping a derived value in sync; a rule every app must obey
      </Label>
      <Box x={730} y={400} w={420} h={260} tone="warning" fill="soft" show={s === 5} />
      <Label x={730} y={310} size="md" weight={650} tone="warning" show={s === 5}>
        costs
      </Label>
      <Label x={730} y={420} size="sm" wrap={360} show={s === 5}>
        hidden from the app code; runs for every row, slowing bulk loads; triggers can fire triggers
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'An insert that writes its own audit row',
  steps: [
    {
      caption: 'A **trigger** is a rule stored on a table. This one says: **after** each `INSERT` into `orders`, once **for each row**, run the function `log_new_order()`.',
      duration: 9000,
    },
    {
      caption: 'The **trigger function** is the work to do, written in PL/pgSQL (SQL plus steps like `BEGIN ... END`). `NEW` is the row just inserted, so it logs `NEW.id`.',
      duration: 9000,
    },
    {
      caption: 'An app inserts order 105 and nothing else. The trigger fires on its own and `order_audit` gains the row `105 | inserted`.',
      duration: 8500,
      checkpoint: {
        prompt: 'The app runs only INSERT INTO orders ... (105, ...). It never touches order_audit. What does order_audit contain now?',
        options: ['Nothing: nobody wrote to it', 'One row: 105 | inserted', 'Every order: 101 to 105'],
        answer: 1,
        explanation: 'The AFTER INSERT trigger ran log_new_order() for the new row, which inserted one audit row for order 105.',
      },
    },
    { caption: 'Two rows in one statement fire the trigger **twice**, because it runs `FOR EACH ROW`.', duration: 6500 },
    {
      caption: 'The trigger runs **inside the same statement**. If its audit insert fails, the `INSERT` into `orders` fails too and order 108 is not saved. No order can exist without its log row.',
      duration: 10000,
    },
    {
      caption: 'Interview angle: triggers suit audit logs and rules every app must obey. But their effects are **invisible** from the application code and they add work to every row, so keep them few and small.',
      duration: 10000,
    },
  ],
  Scene,
});
