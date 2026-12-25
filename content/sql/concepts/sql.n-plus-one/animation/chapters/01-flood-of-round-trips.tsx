'use client';
import { Arrow, CodeBlock, Label, NetNode, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const BOTTOM = 722;
const APP = { x: 170, y: 500 };
const DB = { x: 830, y: 500 };
const L = APP.x + 75;
const R = DB.x - 75;

const LOOP_CODE = 'customers = db.query("SELECT id, name FROM customers")\nfor c in customers:\n    c.orders = db.query(\n        "SELECT amount FROM orders WHERE customer_id = %s", c.id)';
const JOIN_CODE = 'SELECT c.id, c.name, o.amount\nFROM customers AS c\nLEFT JOIN orders AS o\n  ON o.customer_id = c.id;';
const LOG = '-- query log for ONE page load\nSELECT id, name FROM customers;\nSELECT amount FROM orders WHERE customer_id = 1;\nSELECT amount FROM orders WHERE customer_id = 2;\nSELECT amount FROM orders WHERE customer_id = 3;\nSELECT amount FROM orders WHERE customer_id = 4;\n-- ...the same query, a new id, N times';

const LOOP_Y = [470, 505, 540, 575];
const FLOOD_Y = Array.from({ length: 12 }, (_, i) => 420 + i * 15);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const count = c.pick<string>({ 0: '', 1: 'queries: 1', 2: 'queries: 1 + 4 = 5', 3: 'queries: 1 + 1,000 = 1,001  (≈ 1 s of round trips)', 4: 'queries: 1, whatever N is' });
  const nodes = s <= 4;

  return (
    <>
      <SceneTitle sub="not one slow query: too many fast ones">The N+1 query problem</SceneTitle>

      <CodeBlock x={40} y={130} w={920} lineH={34} lang={s >= 4 ? 'sql' : 'python'} code={s >= 4 ? JOIN_CODE : LOOP_CODE} highlight={c.pick<number[]>({ 0: [], 1: [1], 2: [2, 3, 4], 3: [2, 3, 4], 4: [3, 4] })} highlightTone={s === 4 ? 'success' : s === 3 ? 'warning' : 'accent'} show={nodes} />
      <Label x={40} y={320} anchor="start" size="xs" tone="faint" show={s <= 3}>
        application code (Python-style sketch)
      </Label>

      <NetNode kind="server" x={APP.x} y={APP.y} label="application" show={nodes} active={s >= 1 && s <= 4} />
      <NetNode kind="db" x={DB.x} y={DB.y} label="database" show={nodes} />

      <Arrow from={[L, 430]} to={[R, 430]} head="both" tone="accent" show={s === 1 || s === 2} draw label="customers" labelSize="xs" />
      {LOOP_Y.map((y, i) => (
        <Arrow key={`l${i}`} from={[L, y]} to={[R, y]} head="both" tone="warning" show={s === 2} draw delay={0.3 + i * 0.35} label={`orders of ${i + 1}`} labelSize="xs" />
      ))}
      {FLOOD_Y.map((y, i) => (
        <Arrow key={`f${i}`} from={[L, y]} to={[R, y]} head="both" tone="danger" width="hair" show={s === 3} draw delay={0.1 + i * 0.12} />
      ))}
      <Arrow from={[L, 500]} to={[R, 500]} head="both" tone="success" width="bold" show={s === 4} draw label="one query, all rows" labelSize="xs" />

      <Label x={500} y={650} size="sm" mono weight={650} tone={s === 4 ? 'success' : s >= 2 ? 'danger' : 'accent'} show={s >= 1 && s <= 4}>
        {count}
      </Label>

      <CodeBlock x={40} y={140} w={920} lineH={36} lang="sql" code={LOG} highlight={[3, 4, 5, 6]} highlightTone="warning" show={s === 5} />
      <Label x={500} y={480} size="sm" tone="muted" wrap={880} show={s === 5}>
        each line is fast, so no slow-query log flags it. Count the queries per request instead.
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        every query is a round trip: there and back, with a fixed cost
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={900} show={s === 2}>
        one more round trip per customer
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={900} show={s === 4}>
        let the database match rows: one join, one round trip
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 5}>
        check the query count stays constant as the data grows
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A flood of round trips',
  steps: [
    { caption: 'We want every customer with their orders. This application code (the program that talks to the database) looks innocent. Remember: every query is a **round trip**, to the database and back, with a fixed cost even when the query is instant.', duration: 9500 },
    { caption: 'First, **one** query fetches the list of customers. One round trip. So far so good.', duration: 6000 },
    { caption: 'Then the loop runs **one more query per customer** to fetch that customer\'s orders. With our 4 customers: 1 + 4 = **5 queries**. Each takes about a millisecond; nobody notices.', duration: 8500 },
    {
      caption: 'Production has **1,000 customers**: 1 + 1,000 = **1,001 round trips** for one page load, about a second spent just talking to the database. This is the **N+1 query problem**: N rows, N+1 queries.',
      checkpoint: {
        prompt: 'With 1,000 customers, how many queries does this code run for one page load?',
        options: ['1', '2', '1,001'],
        answer: 2,
        explanation: 'One query for the list, then one per customer: 1 + 1,000 = 1,001 round trips.',
      },
      duration: 10000,
    },
    { caption: 'The fix: **ask once**. A single `JOIN` lets the database match customers to orders and return everything in one round trip, whatever N is (`LEFT JOIN` keeps customers with no orders). A batched `WHERE customer_id IN (...)` works too.', duration: 10000 },
    { caption: 'Why it slips through review: each query is fast, and ORMs (libraries that map rows to objects) hide the loop. Spot it by **counting queries per request** and seeing the same query repeated with new ids. Interview line: N+1 is too many round trips; fix with a join or a batched query.', duration: 11000 },
  ],
  Scene,
});
