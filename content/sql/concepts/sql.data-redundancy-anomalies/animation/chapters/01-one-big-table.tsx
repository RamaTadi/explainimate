'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Row = readonly [number | null, string, string, string | null];
const BASE: Row[] = [
  [101, 'Asha', 'Pune', '30.00'],
  [102, 'Chen', 'Pune', '12.50'],
  [103, 'Asha', 'Pune', '8.00'],
  [104, 'Ben', 'London', '45.00'],
];

const CODE: Record<number, string> = {
  1: "UPDATE sales\nSET city = 'Mumbai'\nWHERE order_id = 101;",
  2: 'DELETE FROM sales\nWHERE order_id = 104;',
  3: "INSERT INTO sales\nVALUES (NULL, 'Dana',\n  'Austin', NULL);",
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const bigOn = s <= 3;
  let rows: Row[] = BASE;
  if (s >= 1) rows = rows.map((r) => (r[0] === 101 ? [101, 'Asha', 'Mumbai', '30.00'] : r));
  if (s >= 2) rows = rows.filter((r) => r[0] !== 104);
  const hl: Record<number, Tone> = s === 0 ? { 0: 'accent', 2: 'accent' } : s === 1 ? { 0: 'danger', 2: 'danger' } : {};
  return (
    <>
      <SceneTitle sub="the same fact stored in many rows">Redundancy and anomalies</SceneTitle>

      <CodeBlock x={30} y={150} w={430} lineH={40} lang="sql" code={CODE[s] ?? ''} highlight={[s === 1 ? 2 : 1]} show={s >= 1 && s <= 3} />
      <Table
        x={490}
        y={180}
        label="sales (stored table)"
        columns={['order_id', 'customer', 'city', 'amount']}
        colW={[120, 120, 120, 110]}
        rowH={54}
        rows={rows}
        rowKeys={rows.map((r) => r[0]!)}
        highlightRows={hl}
        highlightCols={s === 0 || s === 1 ? { 2: 'accent' } : {}}
        show={bigOn}
      />

      <Label x={500} y={520} size="sm" weight={620} tone="accent" wrap={900} show={s === 0}>
        &quot;Asha lives in Pune&quot; is stored twice: once per order
      </Label>

      <Label x={500} y={520} size="md" weight={650} tone="danger" show={s === 1}>
        update anomaly: Asha lives in Mumbai and in Pune?
      </Label>
      <Label x={500} y={580} size="sm" tone="muted" wrap={900} show={s === 1}>
        every copy had to change together; one was missed
      </Label>

      <Label x={500} y={520} size="md" weight={650} tone="danger" show={s === 2}>
        delete anomaly: Ben is gone too
      </Label>
      <Label x={500} y={580} size="sm" tone="muted" wrap={900} show={s === 2}>
        his only order held the only record that he exists and lives in London
      </Label>

      <Label x={500} y={520} size="sm" mono tone="danger" wrap={900} show={s === 3}>
        {'ERROR: null value in column "order_id" of relation "sales" violates not-null constraint'}
      </Label>
      <Label x={500} y={600} size="md" weight={650} tone="danger" show={s === 3}>
        insert anomaly: no order, no way to store Dana
      </Label>

      {/* step 4: each fact once */}
      <Table
        x={40}
        y={220}
        label="customers"
        columns={['id', 'name', 'city']}
        colW={[60, 100, 130]}
        rowH={54}
        rows={[
          [1, 'Asha', 'Mumbai'],
          [2, 'Ben', 'London'],
          [3, 'Chen', 'Pune'],
          [4, 'Dana', 'Austin'],
        ]}
        highlightRows={{ 0: 'success', 1: 'info', 3: 'success' }}
        show={s >= 4}
      />
      <Table
        x={420}
        y={220}
        label="orders"
        columns={['id', 'customer_id', 'amount']}
        colW={[80, 170, 110]}
        rowH={54}
        rows={[
          [101, 1, '30.00'],
          [102, 3, '12.50'],
          [103, 1, '8.00'],
        ]}
        show={s >= 4}
        delay={0.2}
      />
      <Label x={40} y={540} anchor="start" size="sm" tone="success" show={s === 4}>
        Asha's city: one cell, one update
      </Label>
      <Label x={40} y={590} anchor="start" size="sm" tone="info" show={s === 4}>
        Ben stays, with no orders
      </Label>
      <Label x={40} y={640} anchor="start" size="sm" tone="success" show={s === 4}>
        Dana stored before her first order
      </Label>

      <Label x={40} y={540} anchor="start" size="sm" weight={650} tone="accent" show={s >= 5}>
        one fact, one place: this is normalization
      </Label>
      <Label x={40} y={595} anchor="start" size="sm" tone="muted" wrap={940} show={s >= 5}>
        update: copies disagree · delete: a fact is lost · insert: a fact cannot be stored
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One big table',
  steps: [
    { caption: 'One big `sales` table holds orders **and** customers. Asha has two orders, so her city is stored twice. Storing the same fact in many rows is called **redundancy**.', duration: 8500 },
    {
      caption: 'Asha moves to Mumbai, and an update changes only order 101. Now the table says she lives in Mumbai **and** in Pune. This is an **update anomaly**: copies that disagree.',
      duration: 9500,
      checkpoint: {
        prompt: 'Asha moves. Only order 101\'s city is updated to Mumbai. Where does the table now say Asha lives?',
        options: ['Mumbai', 'Pune', 'Both: the rows contradict each other'],
        answer: 2,
        explanation: 'Order 103 still holds the old copy, Pune. Every copy of a repeated fact must change together, or the data contradicts itself.',
      },
    },
    { caption: 'Ben cancels order 104, his only order. Deleting it also deletes the only record that Ben exists and lives in London. This is a **delete anomaly**.', duration: 8000 },
    { caption: 'Dana signs up but has not ordered yet. Every row needs an order_id, the table\'s key, so she cannot be stored at all. This is an **insert anomaly**.', duration: 8000 },
    { caption: 'The cause: customers and orders share one table. Split them so **each fact is stored once**. A move changes one cell, Ben survives without orders, and Dana is stored before her first order.', duration: 10000 },
    { caption: 'In one line: redundancy causes **update, delete and insert anomalies**. Storing each fact once fixes all three; that is what normalization does.', duration: 7500 },
  ],
  Scene,
});
