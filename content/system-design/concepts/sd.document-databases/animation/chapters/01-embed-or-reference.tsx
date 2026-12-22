'use client';
import { CodeBlock, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the user document accent · order documents info · a query in flight warning
 *   one read / a good fit success · a problem danger
 */

const USER = `{ "_id": 7, "name": "Asha", "city": "Pune",
  "addresses": [
    { "label": "home", "pin": "411001" } ] }`;
const EMBED = `{ "_id": 7, "name": "Asha", "city": "Pune",
  "orders": [
    { "id": 101, "total": 30 },
    { "id": 103, "total": 8 } ] }`;
const HUGE = `{ "_id": 7, "name": "Asha", "city": "Pune",
  "orders": [
    { "id": 101, "total": 30 },
    { "id": 103, "total": 8 },
    ... 4,000 more, growing every week ] }`;
const REF_USER = `{ "_id": 7, "name": "Asha", "city": "Pune" }`;
const REF_ORDERS = `{ "_id": 101, "user_id": 7, "total": 30 }
{ "_id": 103, "user_id": 7, "total": 8 }`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const ref = s === 4;

  return (
    <>
      <SceneTitle sub="JSON-like documents, grouped in collections">Document databases</SceneTitle>

      {/* steps 0-2: one document */}
      <CodeBlock x={50} y={150} w={900} lang="js" size="sm" code={s === 0 || s === 1 ? USER : s === 2 ? EMBED : HUGE} title="users collection" lineNumbers={false} highlight={c.pick<number[]>({ 0: [], 1: [1], 2: [2, 3, 4], 3: [5] })} highlightTone={s === 3 ? 'danger' : s === 1 ? 'warning' : 'success'} show={s <= 3} />

      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.8}>
        one user, its addresses nested inside; other documents may have different fields
      </Label>
      {s === 1 && <Travel key="q1" path={[[500, 480], [500, 260]]} label='find city = "Pune"' delay={0.3} duration={1} absorb />}
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 1} delay={1.3}>
        unlike a key-value store, it looks inside: query and index any field
      </Label>
      {s === 2 && <Travel key="q2" path={[[500, 520], [500, 380]]} label="get user 7" delay={0.3} duration={0.9} absorb />}
      <Label x={500} y={590} size="sm" tone="success" wrap={860} show={s === 2} delay={1.3}>
        embedded: one read returns the user and their orders, no join
      </Label>
      <Label x={500} y={560} size="sm" tone="danger" wrap={860} show={s === 3} delay={0.8}>
        unbounded: the document keeps growing, and stores cap one document's size
      </Label>
      <Label x={500} y={650} size="sm" tone="danger" wrap={860} show={s === 3} delay={1.6}>
        every read of the user drags all the orders along
      </Label>

      {/* step 4: reference */}
      <Swimlane x={40} y={140} w={920} h={170} title="users" tone="accent" show={ref} />
      <Swimlane x={40} y={340} w={920} h={230} title="orders: one document each" tone="info" show={ref} delay={0.3} />
      <CodeBlock x={70} y={200} w={860} lang="js" size="sm" code={REF_USER} lineNumbers={false} show={ref} />
      <CodeBlock x={70} y={400} w={860} lang="js" size="sm" code={REF_ORDERS} lineNumbers={false} highlight={[1, 2]} highlightTone="info" show={ref} delay={0.4} />
      {ref && <Travel key="r1" path={[[980, 120], [940, 235]]} label="query 1" delay={1} duration={0.7} absorb />}
      {ref && <Travel key="r2" path={[[980, 320], [940, 450]]} label="query 2: user_id = 7" delay={1.9} duration={0.8} absorb />}
      <Label x={500} y={630} size="sm" tone="muted" wrap={860} show={ref} delay={2.8}>
        two reads, the app joins them; each order stays small and usable on its own
      </Label>

      {/* rule of thumb */}
      <Table
        x={40}
        y={170}
        columns={['the related data', 'choose']}
        colW={[560, 320]}
        rowH={64}
        rows={[
          ['read with the parent, stays small', 'embed'],
          ['grows without limit (orders)', 'reference'],
          ['shared by many (a product)', 'reference'],
          ['used on its own (today\'s orders)', 'reference'],
        ]}
        highlightRows={{ 0: 'success' }}
        show={s >= 5}
      />
    </>
  );
}

export default defineChapter({
  title: 'Embed or reference',
  steps: [
    { caption: 'A **document database** stores each record as a **document**, a JSON-like object with fields, nested objects and lists. Documents live in **collections**, the document version of tables.', duration: 9500 },
    { caption: 'Unlike a key-value store, it understands the inside of a document: you can ask for every user whose `city` is Pune and add an **index** on that field to make it fast.', duration: 10000 },
    { caption: '**Embed**: put a user\'s orders inside the user document. Reading user 7 returns everything in one read, with no join.', duration: 8500 },
    { caption: 'But orders never stop coming. After a few years the document holds thousands of orders: it keeps growing, stores cap a document\'s size, and every read of the user drags them all along.', duration: 11000 },
    {
      caption: '**Reference**: each order is its own document holding `user_id`. Getting a user with orders takes two queries, a join the app does itself, but each document stays small.',
      duration: 11000,
      checkpoint: {
        prompt: 'Each user places thousands of orders over the years. Embed the orders in the user document, or reference them?',
        options: ['Embed: one read is always better', 'Reference: orders grow without limit, so store them separately with user_id'],
        answer: 1,
        explanation: 'Unbounded lists make documents huge and slow to read. Separate order documents keep each one small, at the cost of a second query.',
      },
    },
    { caption: 'The interview answer: a document database stores JSON-like documents and can query fields inside them. Embed what is read together and stays small; reference what grows without limit, is shared or is used on its own.', duration: 11000 },
  ],
  Scene,
});
