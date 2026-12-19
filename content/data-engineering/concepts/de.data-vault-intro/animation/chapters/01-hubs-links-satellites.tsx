'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source rows muted · hubs info · links warning · satellites success
 *   the new row or table accent · marts built on top ink
 */

const HUB_C = { x: 210, y: 250 };
const HUB_O = { x: 790, y: 250 };
const LINK = { x: 500, y: 250 };

const SAT_C_X = 30;
const SAT_C_Y = 380;
const SAT_O_X = 620;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const vault = s >= 1 && s <= 5;
  const moved = s >= 4;

  const satRows = moved
    ? [
        ['C1', 'Asha', 'Pune', '03-01'],
        ['C1', 'Asha', 'Mumbai', '06-10'],
      ]
    : [['C1', 'Asha', 'Pune', '03-01']];

  return (
    <>
      <SceneTitle sub="keys, relationships and attributes in separate tables">Data Vault: hubs, links, satellites</SceneTitle>

      {/* step 0: source rows */}
      <Table x={140} y={250} label="shop: customers" columns={['customer_id', 'name', 'city']} colW={[200, 140, 140]} rowH={50} rows={[['C1', 'Asha', 'Pune']]} show={s === 0} />
      <Table x={140} y={430} label="shop: orders" columns={['order_id', 'customer_id', 'amount']} colW={[180, 200, 140]} rowH={50} rows={[['O500', 'C1', '20']]} show={s === 0} delay={0.3} />
      <Label x={500} y={630} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.8}>
        each row mixes a key, a relationship and descriptive attributes
      </Label>

      {/* hubs */}
      <Box x={HUB_C.x} y={HUB_C.y} w={240} h={84} label="hub_customer" sub="key: C1" mono labelSize="sm" tone="info" fill="soft" glow={s === 1} glowTone="info" show={vault} />
      <Box x={HUB_O.x} y={HUB_O.y} w={240} h={84} label="hub_order" sub="key: O500" mono labelSize="sm" tone="info" fill="soft" glow={s === 1} glowTone="info" show={vault} delay={0.2} />

      <Table x={20} y={380} label="hub_customer rows" columns={['customer_id', 'loaded', 'source']} colW={[170, 110, 100]} rowH={48} rows={[['C1', '03-01', 'shop']]} show={s === 1} delay={0.5} />
      <Table x={610} y={380} label="hub_order rows" columns={['order_id', 'loaded', 'source']} colW={[150, 110, 100]} rowH={48} rows={[['O500', '03-01', 'shop']]} show={s === 1} delay={0.7} />
      <Label x={500} y={560} size="sm" tone="info" wrap={860} show={s === 1} delay={1}>
        only the key, when it arrived and where from: no attributes
      </Label>

      {/* link */}
      <Arrow from={[LINK.x - 120, LINK.y]} to={[HUB_C.x + 120, HUB_C.y]} tone="warning" trim={[2, 4]} show={vault && s >= 2} delay={0.3} />
      <Arrow from={[LINK.x + 120, LINK.y]} to={[HUB_O.x - 120, HUB_O.y]} tone="warning" trim={[2, 4]} show={vault && s >= 2} delay={0.3} />
      <Box x={LINK.x} y={LINK.y} w={220} h={84} label="link" sub="C1 placed O500" mono labelSize="sm" tone="warning" fill="soft" glow={s === 2} glowTone="warning" show={vault && s >= 2} />

      {/* satellites */}
      <Arrow from={[HUB_C.x, SAT_C_Y - 30]} to={[HUB_C.x, HUB_C.y + 44]} tone="success" show={vault && s >= 3} delay={0.2} />
      <Table
        x={SAT_C_X}
        y={SAT_C_Y}
        label="sat_customer"
        columns={['key', 'name', 'city', 'loaded']}
        colW={[70, 100, 120, 100]}
        rowH={46}
        rows={satRows}
        rowKeys={moved ? ['a', 'b'] : ['a']}
        highlightRows={s === 4 ? { 1: 'accent' } : {}}
        show={vault && s >= 3}
      />
      <Arrow from={[HUB_O.x, SAT_C_Y - 30]} to={[HUB_O.x, HUB_O.y + 44]} tone="success" show={vault && s >= 3} delay={0.2} />
      <Table x={SAT_O_X} y={SAT_C_Y} label="sat_order" columns={['key', 'amount', 'loaded']} colW={[90, 120, 100]} rowH={46} rows={[['O500', '20', '03-01']]} show={vault && s >= 3} delay={0.2} />

      <Label x={500} y={680} size="sm" tone="accent" wrap={900} show={s === 4} delay={0.8}>
        insert-only: the Pune row stays, history is never overwritten
      </Label>

      {/* new source: new satellite */}
      <Table x={SAT_C_X} y={560} label="sat_customer_crm (new source)" columns={['key', 'tier', 'loaded']} colW={[70, 120, 100]} rowH={46} rows={[['C1', 'gold', '07-01']]} highlightRows={{ 0: 'accent' }} show={s === 5} delay={0.3} />
      <Label x={720} y={610} size="sm" tone="accent" wrap={420} show={s === 5} delay={0.9}>
        a new table on the same hub: nothing existing changes
      </Label>

      {/* marts on top */}
      <Box x={250} y={330} w={300} h={110} label="vault" sub="hubs + links + satellites" labelSize="sm" tone="info" fill="soft" show={s >= 6} />
      <Arrow from={[400, 330]} to={[600, 330]} tone="ink" label="build" show={s >= 6} delay={0.3} />
      <Box x={760} y={330} w={300} h={110} label="star-schema marts" sub="dim_customer, fct_orders" labelSize="sm" tone="ink" fill="soft" glow={s === 6} glowTone="success" show={s >= 6} delay={0.5} />
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 6} delay={1}>
        dim_customer = hub_customer + the latest sat_customer row
      </Label>
      <Label x={500} y={560} size="sm" tone="ink" wrap={880} show={s === 7}>
        Pick it for many changing sources and strict audits; a plain star is simpler for small teams.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Hubs, links and satellites',
  steps: [
    { caption: 'Two source rows: a customer and an order. Each row mixes three things: a **key** that identifies it, a **relationship** (this order belongs to C1) and **descriptive attributes** like name and city. Data Vault stores these three separately.', duration: 12000 },
    { caption: 'A **hub** holds only unique **business keys**, the identifiers the business itself uses: customer `C1`, order `O500`. One row per key, plus when it was first loaded and from which source.', duration: 11000 },
    { caption: 'A **link** holds a relationship between hubs: customer `C1` placed order `O500`. Many-to-many relationships fit the same way.', duration: 8500 },
    { caption: 'A **satellite** hangs off a hub or link and holds the descriptive attributes: name and city for the customer, amount for the order. Every satellite row is stamped with its **load time**.', duration: 11000 },
    {
      caption: 'Asha moves to Mumbai. Nothing is updated: a **new satellite row** is inserted with the new city and a new load time. The Pune row stays, so you can always answer "what did we know, and when?".',
      duration: 12000,
      checkpoint: {
        prompt: 'Asha moves from Pune to Mumbai. What does a Data Vault load do?',
        options: ['Updates the city in the hub row', 'Inserts a new satellite row and keeps the old one', 'Deletes and reinserts the customer'],
        answer: 1,
        explanation: 'Data Vault is insert-only. Attributes live in satellites, and a change is a new satellite row with its load time, so history is never lost.',
      },
    },
    { caption: 'A CRM (customer relationship management) system starts sending a loyalty tier. You add a new satellite on the same hub. No existing table or load changes, which is why adding sources is cheap.', duration: 11000 },
    { caption: 'The price: many tables and many joins. Nobody queries the vault directly. **Star-schema marts** are built on top: `dim_customer` is the hub plus its latest satellite rows.', duration: 10500 },
    { caption: 'The interview answer: hubs hold business keys, links hold relationships, satellites hold attributes over time. Loading is insert-only, so history is complete, and marts are built on top for querying.', duration: 10500 },
  ],
  Scene,
});
