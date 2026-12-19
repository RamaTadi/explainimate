'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tables in the lake muted · technical metadata (automatic) info
 *   business metadata (written by people) accent · the trusted pick success
 *   stale / unowned tables faint
 */

const TABLES = ['orders_v2_final', 'orders_clean', 'tmp_orders_jan', 'ord_backup'];
const LX = 190;
const chipY = (i: number) => 260 + i * 90;
const CX = 420; // left edge of the metadata card text

const TECH = ['columns: id, amount, order_date', 'rows: 1.2 million', 'location: lake/silver/orders/', 'last updated: 1 hour ago'];
const BIZ = ['description: one row per paid order, duplicates removed', 'owner: orders team', 'tags: sales · certified'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lake = s <= 2;

  return (
    <>
      <SceneTitle sub="data about data, and a place to search it">Metadata and catalogs</SceneTitle>

      {/* the lake */}
      <Box x={LX} y={400} w={300} h={420} tone="muted" fill="none" dashed show={lake || s === 5} />
      <Label x={LX} y={170} size="sm" tone="muted" show={lake || s === 5}>
        data lake
      </Label>
      {TABLES.map((t, i) => (
        <Box key={t} x={LX} y={chipY(i)} w={250} h={58} label={t} mono labelSize="sm" tone={i === 1 && s >= 1 ? 'accent' : 'muted'} fill="surface" glow={i === 1 && s === 1} show={lake || s === 5} />
      ))}
      <NetNode kind="user" x={680} y={330} label="analyst" size={100} show={s === 0} delay={0.4} />
      <Label x={680} y={460} size="md" tone="warning" wrap={480} show={s === 0} delay={1.0}>
        "which one has the real orders?"
      </Label>
      <Label x={680} y={530} size="sm" tone="muted" wrap={480} show={s === 0} delay={1.8}>
        same names, no explanation: people guess, or make another copy
      </Label>

      {/* the metadata card for orders_clean */}
      <Box x={680} y={400} w={560} h={420} tone="muted" fill="surface" show={s >= 1 && lake} />
      <Arrow from={[315, chipY(1)]} to={[400, 260]} tone="accent" show={s >= 1 && lake} />
      <Label x={CX} y={225} anchor="start" size="md" mono weight={700} show={s >= 1 && lake}>
        orders_clean
      </Label>
      <Label x={CX} y={262} anchor="start" size="xs" tone="info" show={s >= 1 && lake} delay={0.3}>
        TECHNICAL · collected automatically
      </Label>
      {TECH.map((t, i) => (
        <Label key={t} x={CX} y={298 + i * 34} anchor="start" size="sm" mono tone="info" show={s >= 1 && lake} delay={0.5 + i * 0.3}>
          {t}
        </Label>
      ))}
      <Label x={CX} y={450} anchor="start" size="xs" tone="accent" show={s === 2} delay={0.3}>
        BUSINESS · written by people
      </Label>
      {BIZ.map((t, i) => (
        <Label key={t} x={CX} y={[495, 552, 592][i]} anchor="start" size="sm" tone="accent" wrap={510} show={s === 2} delay={0.6 + i * 0.5}>
          {t}
        </Label>
      ))}

      {/* the catalog search */}
      <Box x={500} y={200} w={600} h={56} label="search the catalog: orders" labelSize="sm" tone="info" fill="soft" show={s === 3 || s === 4} />
      <Table
        x={55}
        y={260}
        columns={['table', 'description', 'owner', 'updated']}
        colW={[240, 285, 180, 195]}
        rowH={60}
        rows={[
          ['orders_clean', 'clean paid orders', 'orders team', '1 hour ago'],
          ['orders_v2_final', 'old, replaced', 'orders team', '8 months ago'],
          ['tmp_orders_jan', '-', '-', '11 months ago'],
          ['ord_backup', '-', '-', '2 years ago'],
        ]}
        highlightRows={s === 4 ? { 0: 'success' } : {}}
        dimRows={s === 4 ? [1, 2, 3] : []}
        show={s === 3 || s === 4}
        delay={0.4}
      />
      <Label x={500} y={600} size="sm" tone="success" wrap={860} show={s === 4} delay={0.8}>
        described, owned and fresh: the one to trust
      </Label>
      <Label x={500} y={640} size="xs" tone="faint" show={s === 3 || s === 4}>
        illustrative listing
      </Label>

      {/* keeping it fresh */}
      <NetNode kind="function" x={520} y={400} label="crawler" sub="runs nightly" size={100} show={s === 5} />
      <Box x={830} y={400} w={240} h={150} label="data catalog" sub="searchable metadata" tone="info" fill="soft" show={s === 5} />
      <Arrow from={[345, 400]} to={[465, 400]} tone="info" show={s === 5} />
      <Arrow from={[575, 400]} to={[705, 400]} tone="info" show={s === 5} />
      {s === 5 && <Travel key="m" path={[[345, 400], [705, 400]]} label="metadata" tone="info" duration={2.4} delay={0.6} w={120} absorb />}
      <Label x={680} y={620} size="sm" tone="accent" wrap={560} show={s === 5} delay={2.6}>
        owners keep descriptions and tags correct; old tables get marked as replaced
      </Label>

      {/* summary */}
      <Table
        x={80}
        y={200}
        columns={['term', 'meaning']}
        colW={[290, 550]}
        rowH={72}
        rows={[
          ['metadata', 'data about data'],
          ['technical', 'schema, size, location, updated'],
          ['business', 'description, owner, tags'],
          ['data catalog', 'searchable index of all of it'],
        ]}
        highlightRows={{ 3: 'info' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Which orders table?',
  steps: [
    { caption: 'A **data lake** fills up with tables that look alike. An analyst needs the orders: which one is right? The rows alone cannot tell them.', duration: 9000 },
    { caption: '**Metadata** is data about data. **Technical metadata** is read from storage automatically: the columns, how many rows, where the files live and when it was last updated.', duration: 11000 },
    { caption: '**Business metadata** is written by people: a plain description of what one row means, the **owner** (the team responsible) and tags such as `certified`.', duration: 10500 },
    { caption: 'A **data catalog** collects this metadata for every table and makes it searchable. The analyst types "orders" and gets every match with its description, owner and last update.', duration: 10500 },
    {
      caption: '`orders_clean` is described, owned and updated an hour ago. The others are replaced, unowned or stale. The analyst picks it in seconds and knows whom to ask.',
      duration: 10000,
      checkpoint: {
        prompt: 'Four tables match "orders". Which should the analyst use?',
        options: ['orders_v2_final: "final" sounds newest', 'orders_clean: described, owned and fresh', 'ord_backup: backups are complete'],
        answer: 1,
        explanation: 'Names mislead. The metadata shows orders_v2_final was replaced and the others have no owner or recent update.',
      },
    },
    { caption: 'A **crawler**, a scheduled job, rescans the lake and refreshes technical metadata, so new tables appear on their own. Owners keep the business metadata true. A stale catalog misleads.', duration: 11000 },
    { caption: 'The interview answer: metadata is data about data, technical (schema, size, location, freshness) and business (description, owner, tags). A catalog makes it searchable so people find and trust the right dataset.', duration: 10500 },
  ],
  Scene,
});
