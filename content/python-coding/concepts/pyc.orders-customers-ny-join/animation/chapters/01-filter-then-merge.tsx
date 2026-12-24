'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: Ana info · Cara warning · orders without a match faint · result success · the duplicate danger
 */

const CODE = 'ny = customers[customers["city"] == "New York"]\nresult = orders.merge(ny, on="customer_id")\nresult[["order_id", "name", "amount"]]';
const ORDERS: [number, number, number][] = [[101, 1, 50], [102, 2, 20], [103, 1, 70], [104, 3, 40], [105, 4, 90]];
type Cust = [id: number, name: string, city: string];
const CUSTOMERS: Cust[] = [[1, 'Ana', 'New York'], [2, 'Ben', 'Boston'], [3, 'Cara', 'New York'], [4, 'Dev', 'Chicago']];
const NY: Cust[] = [CUSTOMERS[0]!, CUSTOMERS[2]!];
const NY_DUP: Cust[] = [CUSTOMERS[0]!, CUSTOMERS[2]!, [1, 'Ana', 'New York']];
const RESULT: [number, string, number][] = [[101, 'Ana', 50], [103, 'Ana', 70], [104, 'Cara', 40]];
const DOUBLE: [number, string, number][] = [[101, 'Ana', 50], [101, 'Ana', 50], [103, 'Ana', 70], [103, 'Ana', 70], [104, 'Cara', 40]];
const TY = 325;
const OH = 46;
const CH = 40;
const CX = 500;
const RY = 535;
const RH = 34;
const oy = (i: number) => TY + OH * (i + 1.5);
const cy = (i: number) => TY + CH * (i + 1.5);
const ry = (i: number) => RY + RH * (i + 1.5);
const who = (id: number): Tone | undefined => (id === 1 ? 'info' : id === 3 ? 'warning' : undefined);
/** [order row, ny row, result row] */
const MATCH: [number, number, number][] = [[0, 0, 0], [2, 0, 1], [3, 1, 2]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 5;
  const cust = trap ? NY_DUP : s >= 2 ? NY : CUSTOMERS;
  const res = trap ? DOUBLE : RESULT;
  const custTint: Record<number, Tone> = {};
  cust.forEach((r, i) => {
    if (s === 1) custTint[i] = r[2] === 'New York' ? 'success' : 'danger';
    const t = who(r[0]);
    if (s >= 3 && t) custTint[i] = t;
    if (trap && i === 2) custTint[i] = 'danger';
  });
  const orderTint: Record<number, Tone> = {};
  ORDERS.forEach((r, i) => {
    const t = who(r[1]);
    if (s >= 3 && t) orderTint[i] = t;
  });
  const resTint: Record<number, Tone> = {};
  res.forEach((r, i) => {
    resTint[i] = trap ? (i === 1 || i === 3 ? 'danger' : r[1] === 'Ana' ? 'info' : 'warning') : s >= 6 ? 'success' : r[1] === 'Ana' ? 'info' : 'warning';
  });
  const note = c.pick<[string, Tone]>({
    0: ['orders has no city, only a customer_id', 'muted'],
    1: ['green rows pass the test', 'success'],
    2: ['two customers are left', 'muted'],
    3: ['same customer_id = a match', 'accent'],
    4: ['orders 102 and 105 drop out', 'muted'],
    5: ['5 rows instead of 3: Ana’s orders count twice', 'danger'],
    6: ['3 orders from New York', 'success'],
  });

  return (
    <>
      <SceneTitle sub="two tables, connected by customer_id">Orders from New York customers</SceneTitle>
      <CodeBlock x={40} y={125} w={750} lineH={36} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [1], 3: [2], 4: [2, 3], 5: [2], 6: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label="orders" columns={['order_id', 'customer_id', 'amount']} colW={[115, 155, 100]} rowH={OH} x={40} y={TY} rows={ORDERS} highlightRows={orderTint} dimRows={s >= 3 ? [1, 4] : []} />
      <Table label={s >= 2 ? 'ny' : 'customers'} columns={['customer_id', 'name', 'city']} colW={[155, 90, 145]} rowH={CH} x={CX} y={TY} rows={cust} rowKeys={cust.map((r, i) => (trap && i === 2 ? 'dup' : r[0]))} highlightRows={custTint} />
      {MATCH.map(([o, n]) => (
        <Arrow key={o} from={[412, oy(o)]} to={[CX - 2, cy(n)]} tone={n === 0 ? 'info' : 'warning'} show={s === 3 || trap} delay={s === 3 ? 0.5 + o * 0.25 : 0} trim={[0, 4]} />
      ))}
      {trap && [0, 2].map((o) => <Arrow key={`d${o}`} from={[412, oy(o)]} to={[CX - 2, cy(2)]} tone="danger" delay={0.7} trim={[0, 4]} />)}

      <Table key={trap ? 'dup' : 'ok'} label="result" columns={['order_id', 'name', 'amount']} colW={[115, 90, 100]} rowH={RH} x={CX} y={RY} rows={res} highlightRows={resTint} show={s >= 4} delay={s === 4 ? 1.6 : trap ? 1.5 : 0} />
      {s === 4 && MATCH.map(([o, n, r]) => (
        <Travel key={o} path={[[240, oy(o)], [CX + 150, ry(r)]]} label={`${ORDERS[o]![0]} ${n === 0 ? 'Ana' : 'Cara'}`} tone={n === 0 ? 'info' : 'warning'} delay={0.4 + r * 0.15} duration={1.1} absorb />
      ))}

      <Label key={`n${s}`} x={40} y={665} anchor="start" size="sm" weight={650} tone={note[1]} wrap={410} delay={trap ? 1.7 : 0.6}>{note[0]}</Label>
    </>
  );
}

export default defineChapter({
  title: 'Orders placed by customers in New York',
  steps: [
    { caption: 'Which orders come from customers in **New York**? The orders are in one table, the city is in the other. Both have a `customer_id`.' },
    { caption: 'Start with the customers. The test `city == "New York"` is true for Ana and Cara, false for Ben and Dev.' },
    { caption: 'Only the true rows stay. We call this small table `ny`.', duration: 5000 },
    {
      caption: '`merge` connects each order to the row in `ny` with the same `customer_id`. This is a **join**. Orders 101 and 103 find Ana, order 104 finds Cara.',
      checkpoint: {
        prompt: 'ny holds Ana (1) and Cara (3). How many of the five orders find a match?',
        options: ['2, one per customer', '3', '5'],
        answer: 1,
        explanation: 'Ana has two orders and Cara has one. Customers 2 and 4 are not in ny.',
      },
    },
    { caption: 'By default an order **without** a match is left out. That is called an inner join, and here it does the filtering for us. Three orders remain.', duration: 9000 },
    { caption: 'A trap: Ana is listed **twice** in `customers`. Now each of these orders finds two rows and appears twice, so any total is too high.', duration: 9000 },
    { caption: 'In the interview: filter customers to New York, then merge on `customer_id`. Add `validate="many_to_one"` to get an error if a customer is repeated.' },
  ],
  Scene,
});
