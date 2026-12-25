'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the app info · requests and replies in flight warning · the primary key accent
 *   items, attributes and machines ink · the relational side (RDS) success
 * Item counts and timings are illustrative.
 */

const ITEMS = [
  { key: 'user_id: 42', attrs: 'name: "Asha"   plan: "pro"', odd: false },
  { key: 'user_id: 7', attrs: 'name: "Ravi"   phone: "555-0101"', odd: true },
  { key: 'user_id: 19', attrs: 'name: "Mei"   tags: ["beta"]   plan: "free"', odd: true },
];
const ROW_Y = [260, 350, 440];
const KEY_X = 140;
const ATTR_X = 520;
const APP: Point = [900, 300];
const MACH_X = [200, 400, 600, 800];
const MACH_Y = 520;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const list = s <= 2;
  const machines = s === 3 || s === 4;
  const compare = s === 5;

  return (
    <>
      <SceneTitle sub="items with flexible attributes, fetched by key">DynamoDB</SceneTitle>

      <Label x={60} y={190} anchor="start" size="sm" tone="muted" show={list} mono>
        table: users
      </Label>
      {ITEMS.map((it, i) => (
        <Box key={`k${i}`} x={KEY_X} y={ROW_Y[i]!} w={170} h={64} label={it.key} mono labelSize="xs" tone="accent" fill="soft" tag={i === 0 ? 'primary key' : undefined} glow={s === 2 && i === 0} show={list} delay={i * 0.3} />
      ))}
      {ITEMS.map((it, i) => (
        <Box key={`a${i}`} x={ATTR_X} y={ROW_Y[i]!} w={560} h={64} label={it.attrs} mono labelSize="xs" tone={s === 1 && it.odd ? 'accent' : 'ink'} tag={i === 0 ? 'other attributes' : undefined} show={list} delay={i * 0.3 + 0.15} />
      ))}
      <Label x={500} y={540} size="sm" tone="accent" wrap={760} show={s === 1} delay={0.6}>
        no fixed columns: each item has its own attributes, only the key is required
      </Label>

      <NetNode kind="client" x={APP[0]} y={APP[1]} size={80} tone="info" label="app" show={s >= 2 && s <= 4} />

      {/* step 2: get_item by key */}
      {s === 2 && [
        <Travel key="q2" path={[[APP[0] - 40, APP[1] - 12], [KEY_X + 85, ROW_Y[0]! - 12]]} label="get_item(42)" size="xs" tone="warning" delay={0.4} duration={1.2} absorb />,
        <Travel key="r2" path={[[KEY_X + 85, ROW_Y[0]! + 14], [APP[0] - 40, APP[1] + 14]]} label="Asha's item" size="xs" tone="warning" delay={1.9} duration={1.2} absorb />,
      ]}
      <Meter x={60} y={670} w={400} value={0.12} tone="success" label="lookup time: 3 items" valueLabel="a few ms" show={s === 2 || s === 4} delay={s === 2 ? 3 : 0} />

      {/* steps 3-4: the table grows and is spread over machines */}
      <Label x={500} y={360} size="md" show={machines}>
        users: about 1 billion items
      </Label>
      {MACH_X.map((x, i) => (
        <NetNode key={`m${i}`} kind="storage" x={x} y={MACH_Y} size={84} label={`machine ${i + 1}`} tone={s === 4 && i === 2 ? 'accent' : 'ink'} glow={s === 4 && i === 2} show={machines} delay={s === 3 ? i * 0.35 : 0} />
      ))}
      <Label x={500} y={430} size="sm" tone="muted" show={s === 3} delay={1.6}>
        AWS adds machines as the table grows
      </Label>
      <Box x={500} y={250} w={330} h={52} label="key 42 lives on machine 3" labelSize="xs" tone="accent" fill="soft" show={s === 4} delay={0.2} />
      {s === 4 && [
        <Travel key="q4" path={[[APP[0] - 40, APP[1]], [MACH_X[2]! + 20, MACH_Y - 50]]} label="get_item(42)" size="xs" tone="warning" delay={0.8} duration={1.2} absorb />,
        <Travel key="r4" path={[[MACH_X[2]! + 50, MACH_Y - 30], [APP[0] - 40, APP[1] + 30]]} label="item" size="xs" tone="warning" delay={2.3} duration={1.1} absorb />,
      ]}
      <Meter x={540} y={670} w={400} value={0.12} tone="success" label="1 billion items" valueLabel="a few ms" show={s === 4} delay={3.4} />

      {/* step 5: DynamoDB vs RDS */}
      <Label x={270} y={190} size="md" tone="accent" show={compare}>
        DynamoDB
      </Label>
      <Label x={730} y={190} size="md" tone="success" show={compare}>
        RDS (relational)
      </Label>
      {['fast get by key at any size', 'no servers to size', 'no joins, few ad-hoc queries', 'design for known questions'].map((t, i) => (
        <Box key={`d${i}`} x={270} y={270 + i * 95} w={420} h={72} label={t} labelSize="sm" tone={i < 2 ? 'accent' : 'warning'} fill="soft" show={compare} delay={i * 0.3} />
      ))}
      {['joins and any SQL question', 'fixed schema, transactions', 'you pick the instance size', 'more writes = bigger instance'].map((t, i) => (
        <Box key={`r${i}`} x={730} y={270 + i * 95} w={420} h={72} label={t} labelSize="sm" tone={i < 2 ? 'success' : 'warning'} fill="soft" show={compare} delay={1.2 + i * 0.3} />
      ))}

      <Label x={500} y={420} size="md" wrap={820} show={s === 6} delay={0.2}>
        A managed key-value store: tables of flexible items fetched by key in milliseconds at any scale. It trades joins and ad-hoc queries for predictable speed.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Items looked up by key',
  steps: [
    { caption: 'A **DynamoDB** table called `users`. Each row of boxes is an **item**, one record. Each `name: value` pair is an **attribute**. The first attribute, `user_id`, is the **primary key**: the value that identifies the item.', duration: 13000 },
    { caption: 'Look at the attributes: Ravi has a `phone`, Mei has `tags`, Asha has neither. There is **no fixed list of columns**. The only attribute every item must have is the key.', duration: 11000 },
    { caption: 'The app asks for one item by its key: `get_item(user_id=42)`. DynamoDB goes straight to that item and returns it in a few milliseconds.', duration: 10500 },
    { caption: 'Now the table grows to about a billion items. No single machine could hold that, so AWS spreads the items across many machines, adding more as the table grows. You never choose a server size.', duration: 12000 },
    {
      caption: 'The key tells DynamoDB which machine holds the item, so it asks only machine 3. The lookup still takes **a few milliseconds**: speed by key does not depend on table size.',
      duration: 12500,
      checkpoint: {
        prompt: 'The table grows from 3 items to about a billion. What happens to the time of get_item by key?',
        options: ['It grows with the table size', 'It stays about the same', 'It becomes impossible without a scan'],
        answer: 1,
        explanation: 'The key points straight at the one machine that holds the item, so no other item is read. Time stays at a few milliseconds.',
      },
    },
    { caption: 'The price is flexibility. DynamoDB has **no joins**, and an efficient read must use the key, so you list the app\'s questions (its **access patterns**) first. RDS keeps joins and any SQL question, but you size the instance and more writes means a bigger one.', duration: 15000 },
    { caption: 'The interview answer: DynamoDB is a managed key-value database of items with flexible attributes, fetched by key in milliseconds at any scale. Choose it for huge, simple, known lookups; choose RDS for relational data and flexible queries.', duration: 12500 },
  ],
  Scene,
});
