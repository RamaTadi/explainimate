'use client';
import { Arrow, Box, Cells, Graph, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   each family's card ink, the family being explained accent
 *   keys / row keys accent · stored values ink · a workload question in flight warning · the matching family success
 * Keys and values are illustrative.
 */

const W = 450;
const H = 230;
const CARDS = [
  { id: 'kv', x: 40, y: 160, title: 'key-value', shape: 'one key → one value' },
  { id: 'doc', x: 510, y: 160, title: 'document', shape: 'a whole record, query its fields' },
  { id: 'wide', x: 40, y: 405, title: 'wide-column', shape: 'row key + range, huge writes' },
  { id: 'graph', x: 510, y: 405, title: 'graph', shape: 'follow relationships' },
] as const;
const mid = (i: number): Point => [CARDS[i]!.x + W / 2, CARDS[i]!.y + 160];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grid = s <= 6;
  const focus = c.pick<number>({ 0: -1, 1: 0, 2: 1, 3: 2, 4: 3, 5: -1 });
  const seen = (i: number) => s >= i + 1;

  return (
    <>
      <SceneTitle sub="pick the family whose shape matches your question">Four NoSQL families</SceneTitle>

      {CARDS.map((cd, i) => (
        <Swimlane
          key={cd.id}
          x={cd.x}
          y={cd.y}
          w={W}
          h={H}
          title={cd.title}
          sub={seen(i) ? cd.shape : undefined}
          tone={s === 6 && i === 0 ? 'success' : focus === i ? 'accent' : 'ink'}
          active={focus === i || (s === 6 && i === 0)}
          dim={(focus >= 0 && focus !== i) || (s === 6 && i !== 0)}
          show={grid}
          delay={i * 0.15}
        />
      ))}

      {/* key-value: a key points at an opaque value */}
      <Box x={150} y={mid(0)[1]} w={180} h={54} label='"cart:u42"' mono labelSize="sm" tone="accent" fill="soft" show={grid && seen(0)} delay={0.4} />
      <Arrow from={[245, mid(0)[1]]} to={[325, mid(0)[1]]} tone="muted" show={grid && seen(0)} delay={0.7} />
      <Box x={400} y={mid(0)[1]} w={140} h={54} label="value" sub="(opaque)" labelSize="sm" tone="ink" show={grid && seen(0)} delay={0.9} />

      {/* document: one nested record */}
      <Box x={mid(1)[0]} y={mid(1)[1]} w={420} h={100} tone="ink" show={grid && seen(1)} delay={0.4} />
      <Label x={mid(1)[0] - 190} y={mid(1)[1]} anchor="start" size="xs" mono show={grid && seen(1)} delay={0.6}>
        {'{ "_id": "u42",\n  "address": { "city": "Pune" },\n  "orders": [ … ] }'}
      </Label>

      {/* wide-column: row key then sorted columns */}
      <Box x={130} y={mid(2)[1]} w={130} h={54} label="chat:42" mono labelSize="sm" tone="accent" fill="soft" show={grid && seen(2)} delay={0.4} />
      <Cells values={['m1', 'm2', 'm3', 'm4']} x={210} y={mid(2)[1]} cell={56} indices={false} show={grid && seen(2)} delay={0.6} />

      {/* graph: nodes and links */}
      <Graph
        nodes={[
          { id: 'A', x: 610, y: 560, r: 26 },
          { id: 'B', x: 720, y: 520, r: 26 },
          { id: 'C', x: 720, y: 600, r: 26 },
          { id: 'D', x: 840, y: 560, r: 26 },
        ]}
        edges={[
          { from: 'A', to: 'B' },
          { from: 'A', to: 'C' },
          { from: 'B', to: 'D' },
          { from: 'C', to: 'D' },
        ]}
        r={26}
        show={grid && seen(3)}
        delay={0.4}
      />

      {/* steps 5-6: a workload looking for its family */}
      <Box x={500} y={690} w={820} h={64} label="shopping cart: read and written by session id" labelSize="sm" tone="warning" fill="soft" show={s === 5 || s === 6} />
      {s === 6 && <Travel key="q" path={[[500, 655], [500, 400], [265, 400], [265, 380]]} label="cart" tone="warning" delay={0.3} duration={1.4} absorb />}

      {/* step 7: summary table */}
      <Table
        x={70}
        y={180}
        columns={['family', 'answers best', 'example']}
        colW={[230, 360, 270]}
        rowH={62}
        rows={[
          ['key-value', 'get / put by key', 'sessions, carts'],
          ['document', 'whole record by id', 'user profiles'],
          ['wide-column', 'key + range, writes', 'messages, events'],
          ['graph', 'many-hop links', 'friends, fraud'],
        ]}
        show={s === 7}
      />
      <Label x={500} y={550} size="sm" tone="muted" show={s === 7} delay={0.6} wrap={820}>
        Need joins and multi-row transactions? Stay relational.
      </Label>

      <Label x={500} y={400} size="md" wrap={820} show={s === 8} delay={0.2}>
        NoSQL is four families, each fast for one query shape: key-value for lookups by key, document for whole records, wide-column for huge writes read by key and range, graph for relationships.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Four query shapes',
  steps: [
    { caption: '**NoSQL** ("not only SQL") is not one kind of database. It is four families, and each is built to answer one **shape of question** quickly.', duration: 9000 },
    { caption: 'A **key-value store** is a giant dictionary: you `put` a value under a key and `get` it back by that key. The store does not look inside the value. Fastest for "give me the thing with this key".', duration: 11500 },
    { caption: 'A **document database** stores each record as one self-contained document, usually JSON (a text format of nested fields and lists). You read a whole record by id, and you can also search by a field inside it.', duration: 12000 },
    { caption: 'A **wide-column store** finds rows by a row key, and each row holds many columns kept sorted. It absorbs huge write volumes and reads a key plus a range, like the latest messages of one chat.', duration: 12000 },
    { caption: 'A **graph database** stores things as nodes and relationships as links between them. It answers questions that follow links, like friends of friends.', duration: 10000 },
    {
      caption: 'A workload: each visitor\'s shopping cart, saved and loaded by session id, thousands of times a second. No searching inside, no relationships.',
      duration: 9500,
      checkpoint: {
        prompt: 'A shopping cart is always read and written whole, by session id. Which family fits best?',
        options: ['Graph', 'Key-value', 'Wide-column'],
        answer: 1,
        explanation: 'The only question is "get or put the value for this key", which is exactly what a key-value store is built for.',
      },
    },
    { caption: 'The only question is "get or put by key", so a **key-value store** fits. Match the family to the question you will ask most often, not to the data\'s topic.', duration: 10500 },
    { caption: 'The summary: what each family answers best, with a typical use. When you need joins across tables or transactions that change many rows together, a relational database is still the safe default.', duration: 12000 },
    { caption: 'Interview answer: NoSQL is four families, each fast for one query shape. Key-value for lookups by key, document for whole records, wide-column for huge writes read by key and range, graph for relationships.', duration: 11500 },
  ],
  Scene,
});
