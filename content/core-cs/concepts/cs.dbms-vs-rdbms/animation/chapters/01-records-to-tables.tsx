'use client';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   customers info · orders accent · keys and links warning
 *   rejected write danger · query result success
 */

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const records = s <= 1;
  const tables = s >= 2 && s <= 4;

  return (
    <>
      <SceneTitle sub="every RDBMS is a DBMS, not the other way round">DBMS vs RDBMS</SceneTitle>

      {/* steps 0-1: a DBMS that stores self-contained records */}
      <Box x={180} y={260} w={220} h={64} label="cust:1" mono labelSize="sm" tone="info" fill="soft" show={records} />
      <Box x={620} y={260} w={560} h={110} label='{ name: "Asha", city: "Pune",' sub="orders: [ {total: 40}, {total: 15} ] }" mono labelSize="sm" tone="ink" fill="surface" show={records} delay={0.4} />
      <Arrow from={[290, 260]} to={[340, 260]} tone="faint" show={records} delay={0.3} />
      <Box x={180} y={400} w={220} h={64} label="cust:2" mono labelSize="sm" tone="info" fill="soft" show={records} delay={0.6} />
      <Box x={620} y={400} w={560} h={80} label='{ name: "Ravi", city: "Delhi", orders: [] }' mono labelSize="xs" tone="ink" fill="surface" show={records} delay={0.8} />
      <Arrow from={[290, 400]} to={[340, 400]} tone="faint" show={records} delay={0.7} />
      <Label x={500} y={510} size="sm" tone="muted" wrap={760} show={s === 0} delay={1.4}>
        fast to fetch one whole customer by its key
      </Label>
      <Box x={500} y={560} w={640} h={64} label='write order for "cust:9"  →  stored' mono labelSize="sm" tone="danger" fill="soft" show={s === 1} delay={0.4} />
      <Label x={500} y={650} size="sm" tone="danger" wrap={760} show={s === 1} delay={1.2}>
        the store does not know what is inside a record, so nothing checks that customer 9 exists
      </Label>

      {/* steps 2-4: related tables */}
      <Table x={40} y={200} label="customers" columns={['id (PK)', 'name', 'city']} colW={[130, 120, 120]} rowH={50} rows={[[1, 'Asha', 'Pune'], [2, 'Ravi', 'Delhi']]} highlightCols={{ 0: 'warning' }} show={tables} />
      <Table x={480} y={200} label="orders" columns={['id', 'customer_id (FK)', 'total']} colW={[80, 260, 120]} rowH={50} rows={[[101, 1, 40], [102, 1, 15]]} highlightCols={{ 1: 'warning' }} show={tables} delay={0.6} />
      <Arrow from={[640, 358]} to={[100, 358]} bend={-0.18} tone="warning" label="refers to" labelSize="sm" labelOffset={-24} show={tables} delay={1.4} />
      <Label x={500} y={500} size="sm" tone="muted" wrap={820} show={s === 2} delay={2}>
        primary key (PK): identifies a row · foreign key (FK): points at a row in another table
      </Label>

      <Box x={500} y={540} w={600} h={64} label="INSERT order  customer_id = 9" mono labelSize="sm" tone="ink" fill="surface" show={s === 3} />
      {s === 3 && <Travel key="ins" path={[[500, 506], [700, 360]]} label="9" size="xs" tone="danger" duration={1.3} delay={0.4} until={0.85} />}
      <Box x={500} y={650} w={600} h={70} label="✗ rejected: no customer 9" sub="the database enforces the rule for every program" labelSize="sm" tone="danger" fill="soft" show={s === 3} delay={1.8} glow glowTone="danger" />

      <Box x={500} y={500} w={700} h={84} label="SELECT name, total FROM customers" sub="JOIN orders ON customers.id = orders.customer_id" mono labelSize="sm" tone="ink" fill="surface" show={s === 4} />
      <Table x={330} y={580} columns={['name', 'total']} colW={[180, 160]} rowH={46} rows={[['Asha', 40], ['Asha', 15]]} highlightRows={{ 0: 'success', 1: 'success' }} show={s === 4} delay={1.2} />

      {/* step 5: types of database */}
      {[
        ['relational', 'tables, keys, SQL', 'PostgreSQL, MySQL', 'accent'],
        ['key-value', 'a key maps to a value', 'Redis', 'ink'],
        ['document', 'JSON-like whole records', 'MongoDB', 'ink'],
        ['wide-column', 'flexible rows over many machines', 'Cassandra', 'ink'],
        ['graph', 'nodes and the links between them', 'Neo4j', 'ink'],
      ].map(([name, what, ex, tone], i) => (
        <g key={name}>
          <Box x={220} y={200 + i * 98} w={280} h={76} label={name} sub={ex} labelSize="sm" tone={tone as 'accent' | 'ink'} fill="soft" show={s === 5} delay={0.3 + i * 0.5} />
          <Label x={400} y={200 + i * 98} size="sm" anchor="start" tone="muted" show={s === 5} delay={0.5 + i * 0.5}>
            {what}
          </Label>
        </g>
      ))}
      <Label x={800} y={690} size="xs" tone="faint" show={s === 5} delay={3}>
        the last four are often called NoSQL
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        A DBMS manages data. An RDBMS stores it in related tables, links them with primary and foreign keys, enforces constraints, and answers SQL with joins.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From records to related tables',
  steps: [
    { caption: 'A **DBMS** (database management system) is any software that stores data for programs. A simple one keeps each customer as one **self-contained record**, looked up by a key.', duration: 10000 },
    { caption: 'But the store does not understand what is inside a record. A program writes an order for customer 9, who does not exist, and it is **stored anyway**.', duration: 9500 },
    { caption: 'An **RDBMS** (relational DBMS) stores data as **tables** of rows and columns. Each customer has a **primary key**; each order holds a **foreign key** that points at its customer.', duration: 11000 },
    {
      caption: 'Now try the bad write again. The RDBMS checks the foreign key and **rejects** it: there is no customer 9. The rule is enforced for every program, every time.',
      duration: 10500,
      checkpoint: {
        prompt: 'orders.customer_id is a foreign key to customers.id. A program inserts an order with customer_id = 9, and no customer 9 exists. What happens?',
        options: ['The order is stored', 'The database rejects the insert', 'The database creates customer 9'],
        answer: 1,
        explanation: 'A foreign key constraint says the value must match an existing row. The RDBMS refuses the insert.',
      },
    },
    { caption: 'Because tables share keys, one **SQL** query can **join** them: each order with its customer\'s name, while the name is stored only once.', duration: 10000 },
    { caption: '**Types of database** to know: relational, key-value, document, wide-column and graph. The non-relational ones trade some checks and joins for flexibility or scale.', duration: 11000 },
    { caption: 'The interview answer: a DBMS is any software that manages data; an RDBMS stores it in related tables with primary and foreign keys, enforces constraints, and is queried with SQL using joins.', duration: 10000 },
  ],
  Scene,
});
