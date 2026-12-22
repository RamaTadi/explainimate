'use client';
import { CodeBlock, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   SQL (relational) info · NoSQL (document) accent · a query in flight warning
 *   accepted / easy success · rejected / hard danger
 */

const DOC = `{ "id": 1, "name": "Asha",
  "orders": [
    { "id": 101, "amount": 30 },
    { "id": 103, "amount": 8 } ] }`;
const DOC_BAD = `{ "id": 2, "nme": "Ravi" }
// stored as-is`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 4;
  const data = s <= 2 || s === 4;

  return (
    <>
      <SceneTitle sub="the same customer and orders, stored two ways">SQL vs NoSQL</SceneTitle>

      <Swimlane x={30} y={130} w={460} h={590} title="SQL: tables + joins" tone="info" active={s === 1 || s === 4} show={lanes} />
      <Swimlane x={510} y={130} w={460} h={590} title="NoSQL: one document" tone="accent" active={s === 1} show={lanes} />

      {/* the data */}
      <Table x={55} y={230} columns={['id', 'name']} colW={[80, 140]} rowH={42} label="customers" rows={s === 2 ? [['1', 'Asha'], ['2', '(missing)']] : [['1', 'Asha']]} highlightRows={s === 1 ? { 0: 'warning' } : s === 2 ? { 1: 'danger' } : {}} show={data} />
      <Table
        x={55}
        y={420}
        columns={['id', 'customer_id', 'amount']}
        colW={[80, 200, 130]}
        rowH={42}
        label="orders"
        rows={[['101', '1', '30'], ['103', '1', '8'], ['104', '2', '25']]}
        highlightRows={s === 1 ? { 0: 'warning', 1: 'warning' } : s === 4 ? { 0: 'success', 2: 'success' } : {}}
        show={data}
      />
      <CodeBlock x={525} y={210} w={430} code={DOC} lang="js" lineNumbers={false} size="xs" lineH={34} highlight={s === 1 ? [1, 2, 3, 4] : []} highlightTone="success" show={data} />
      <CodeBlock x={525} y={410} w={430} code={DOC_BAD} lang="js" lineNumbers={false} size="xs" lineH={34} highlight={[1]} highlightTone="danger" show={s === 2} delay={1.6} />

      {/* step 1: one read vs a join */}
      <Label x={260} y={650} size="sm" tone="info" wrap={420} show={s === 1} delay={0.6}>
        JOIN customers and orders on customer_id
      </Label>
      <Label x={740} y={650} size="sm" tone="success" wrap={420} show={s === 1} delay={0.6}>
        one read by key: everything is together
      </Label>

      {/* step 2: who enforces the schema */}
      <Label x={260} y={650} size="sm" tone="danger" wrap={420} show={s === 2} delay={1.4}>
        rejected: name is a required column
      </Label>
      <Label x={740} y={650} size="sm" tone="muted" wrap={420} show={s === 2} delay={2}>
        accepted: the schema lives in your code
      </Label>

      {/* step 3: scaling */}
      <NetNode kind="db" x={260} y={330} size={130} label="one bigger primary" tone="info" show={s === 3} />
      <NetNode kind="db" x={180} y={540} size={70} label="read copy" tone="info" show={s === 3} delay={0.6} />
      <NetNode kind="db" x={340} y={540} size={70} label="read copy" tone="info" show={s === 3} delay={0.8} />
      {[0, 1, 2].map((i) => (
        <NetNode key={`n${i}`} kind="db" x={600 + i * 140} y={330} size={84} label={`node ${i + 1}`} sub={['keys a–h', 'keys i–p', 'keys q–z'][i]} tone="accent" show={s === 3} delay={0.4 + i * 0.3} />
      ))}
      <NetNode kind="db" x={740} y={510} size={84} label="node 4" sub="added later" tone="accent" show={s === 3} delay={2} glow />
      <Label x={740} y={670} size="sm" tone="muted" wrap={420} show={s === 3} delay={2.4}>
        built to spread by key over many machines
      </Label>
      <Label x={260} y={670} size="sm" tone="muted" wrap={420} show={s === 3} delay={1.2}>
        grows up; splitting it is manual work
      </Label>

      {/* step 4: a question nobody planned */}
      {s === 4 && <Travel key="q" path={[[260, 160], [260, 412]]} label="amount > 20" delay={0.2} duration={0.8} absorb />}
      <Label x={260} y={650} size="sm" tone="success" wrap={420} show={s === 4} delay={1}>
        one WHERE over the orders table
      </Label>
      <Label x={740} y={650} size="sm" tone="danger" wrap={420} show={s === 4} delay={1.4}>
        look inside every customer, unless you planned an index
      </Label>

      {/* choose */}
      <Table
        x={40}
        y={170}
        columns={['', 'SQL', 'NoSQL']}
        colW={[230, 330, 360]}
        rowH={62}
        rows={[
          ['schema', 'database enforces', 'app enforces'],
          ['queries', 'any, with joins', 'by known key'],
          ['transactions', 'many rows', 'often one item'],
          ['scaling', 'bigger primary', 'many machines'],
          ['fits', 'orders, money, stock', 'sessions, carts, logs'],
        ]}
        highlightRows={{ 4: 'success' }}
        show={s >= 5}
      />
      <Label x={500} y={590} size="sm" tone="muted" wrap={860} show={s >= 5} delay={0.4}>
        Many systems use both. When unsure, SQL is a safe default.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Same data, two stores',
  steps: [
    { caption: 'The same data two ways. Left, a **SQL** (relational) database: customers and orders in separate tables, linked by `customer_id`. Right, a **NoSQL** document store: Asha and her orders in one document.', duration: 11000 },
    { caption: 'Ask for "customer 1 with their orders". SQL **joins** the two tables on `customer_id`. The document store does **one read by key**: everything is already together.', duration: 10000 },
    {
      caption: 'Now save a customer with a typo, `nme` instead of `name`. SQL **rejects** it: the database enforces the schema. The document store **accepts** it: the shape is your code\'s job.',
      duration: 11000,
      checkpoint: {
        prompt: 'Does NoSQL mean the data has no schema?',
        options: ['Yes: anything goes and nothing needs checking', 'No: the data still has a shape, but the app enforces it instead of the database'],
        answer: 1,
        explanation: 'Your code still expects a name field. A document store simply does not check it on write, so the application must validate and handle old shapes.',
      },
    },
    { caption: 'Scaling. A SQL database usually grows **up**: one bigger primary server, plus read-only copies. Most NoSQL stores are built to **spread data by key** across many machines, and more can be added.', duration: 11000 },
    { caption: 'A question nobody planned: "all orders over 20, from anyone". SQL answers with one `WHERE`. The document store must look inside every customer, unless you planned an index for it.', duration: 10500 },
    { caption: 'The interview answer: SQL gives an enforced schema, joins, any query and multi-row transactions; NoSQL shapes data for known access by key, lets the app own the schema and spreads across many machines. Pick by data, queries and scale.', duration: 12000 },
  ],
  Scene,
});
