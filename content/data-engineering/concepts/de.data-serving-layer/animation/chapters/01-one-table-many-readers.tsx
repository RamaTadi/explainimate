'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the gold table / warehouse accent · consumers success · the fast lookup store info
 *   requests and results in flight warning · overload danger
 */

const TABLE_X = 60;
const TABLE_Y = 290;
const TABLE_MID: [number, number] = [275, 390];
const TABLE_R = 495;

const DASH: [number, number] = [860, 210];
const ML: [number, number] = [860, 410];
const APP: [number, number] = [860, 610];
const CACHE: [number, number] = [640, 610];
const CRM: [number, number] = [265, 640];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const summary = s === 6;
  const cached = s >= 4 && s <= 5;

  return (
    <>
      <SceneTitle sub="deliver each reader the data the way it reads">Serving data</SceneTitle>

      {/* the final table in the warehouse */}
      <Box x={TABLE_MID[0]} y={TABLE_Y - 45} w={430} h={44} label="warehouse: customer_value (gold)" labelSize="xs" tone="accent" fill="soft" show={!summary} />
      <Table x={TABLE_X} y={TABLE_Y} columns={['customer', 'city', 'lifetime_value']} colW={[120, 110, 200]} rowH={48} rows={[['42', 'Pune', '310.00'], ['43', 'Leeds', '85.50'], ['44', 'Pune', '42.00']]} show={!summary} />

      <Label x={760} y={400} size="md" tone="faint" show={s === 0} delay={0.6}>who reads it, and how?</Label>

      {/* the readers */}
      <NetNode kind="client" x={DASH[0]} y={DASH[1]} size={72} label="BI dashboard" tone="success" glow={s === 1} show={s >= 1 && !summary} delay={s === 1 ? 0.2 : 0} />
      <NetNode kind="cpu" x={ML[0]} y={ML[1]} size={72} label="ML training job" tone="success" glow={s === 2} show={s >= 2 && !summary} delay={s === 2 ? 0.2 : 0} />
      <NetNode kind="client" x={APP[0]} y={APP[1]} size={72} label="app, via an API" tone="success" glow={s === 3 || s === 4} show={s >= 3 && !summary} delay={s === 3 ? 0.2 : 0} />

      {/* step 1: a few big SQL questions */}
      <Travel path={[[DASH[0] - 45, DASH[1]], [TABLE_R, TABLE_MID[1] - 60]]} label="SUM by city" size="xs" tone="warning" absorb show={s === 1} delay={0.6} duration={1.1} />
      <Travel path={[[TABLE_R, TABLE_MID[1] - 60], [DASH[0] - 45, DASH[1]]]} label="Pune 352.00" size="xs" tone="warning" absorb show={s === 1} delay={2.2} duration={1.1} />
      <Label x={TABLE_MID[0]} y={540} size="sm" tone="muted" wrap={420} show={s === 1} delay={1}>a few big questions, scanning many rows</Label>

      {/* step 2: the whole table, once, in bulk */}
      <Travel path={[[TABLE_R, TABLE_MID[1]], [ML[0] - 45, ML[1]]]} label="all rows" size="xs" tone="warning" w={140} h={60} absorb show={s === 2} delay={0.6} duration={1.6} />
      <Label x={TABLE_MID[0]} y={540} size="sm" tone="muted" wrap={420} show={s === 2} delay={1}>reads everything once, often as files</Label>

      {/* step 3: a flood of one-row lookups overloads the warehouse */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
        <Travel key={`look-${k}`} path={[[APP[0] - 45, APP[1]], [TABLE_R, TABLE_MID[1] + 60]]} label={`id ${42 + (k % 3)}?`} size="xs" tone="warning" absorb show={s === 3} delay={0.4 + k * 0.3} duration={0.9} />
      ))}
      <Meter x={TABLE_X} y={570} w={430} value={s === 3 ? 1 : 0.12} tone={s === 3 ? 'danger' : 'success'} label="warehouse load" valueLabel={s === 3 ? 'overloaded' : 'calm'} duration={2.4} delay={0.5} show={s === 3 || s === 4} />
      <Label x={640} y={470} size="sm" tone="danger" wrap={260} show={s === 3} delay={2.6}>thousands per second, each needed in milliseconds</Label>

      {/* step 4: serve the app from a fast copy */}
      <NetNode kind="cache" x={CACHE[0]} y={CACHE[1]} size={72} label="fast lookup store" tone="info" glow={s === 4} show={cached} delay={0.3} />
      <Travel path={[[TABLE_R, TABLE_MID[1] + 60], [CACHE[0], CACHE[1] - 45]]} label="copy after refresh" size="xs" tone="info" absorb show={s === 4} delay={0.7} duration={1.2} />
      {[0, 1, 2, 3].map((k) => (
        <Travel key={`fast-${k}`} path={[[APP[0] - 45, APP[1]], [CACHE[0] + 45, CACHE[1]]]} tone="warning" w={26} h={26} absorb show={s === 4} delay={2.1 + k * 0.25} duration={0.4} />
      ))}

      {/* step 5: a reverse path into a business tool */}
      <NetNode kind="server" x={CRM[0]} y={CRM[1]} size={64} label="support team's tool" tone="success" glow={s === 5} show={s === 5} delay={0.3} />
      <Travel path={[[TABLE_MID[0], TABLE_Y + 200], [CRM[0], CRM[1] - 40]]} label="value per customer" size="xs" tone="warning" absorb show={s === 5} delay={0.8} duration={1} />

      {/* step 6: one table, three ways of reading */}
      <Table
        x={60}
        y={200}
        columns={['reader', 'reads', 'served from']}
        colW={[230, 330, 320]}
        rowH={62}
        rows={[
          ['BI dashboard', 'few big SQL scans', 'the warehouse'],
          ['ML job', 'whole table, once', 'bulk export'],
          ['app (API)', 'one row, very often', 'fast lookup store'],
        ]}
        highlightRows={{ 2: 'info' }}
        show={summary}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={summary} delay={0.6}>
        Every served table also promises its columns and a refresh time, like "ready by 6 a.m."
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One table, many readers',
  steps: [
    { caption: '**Serving** is the last stage: delivering a finished table to its readers. Here is one, `customer_value`: a **gold** table, meaning final, cleaned and ready to use, in the warehouse.', duration: 9000 },
    { caption: 'A **BI dashboard** (business intelligence: chart software) runs SQL against the warehouse: "total lifetime value per city". A few big questions that scan many rows: what a warehouse is built for.', duration: 10000 },
    { caption: 'A **machine-learning training job** reads the whole table once, in bulk, often as an export to files, to learn from every row.', duration: 8000 },
    { caption: 'The **app** shows each customer their own value. That is one row per request, thousands of times a second, each needed in milliseconds. The warehouse is built for big scans, not this flood.', duration: 10000 },
    {
      caption: 'So after each refresh the pipeline **copies** the table into a **fast lookup store**, a database that fetches one row by its key almost instantly. An **API**, a service programs call, answers the app from that copy.',
      duration: 11000,
      checkpoint: {
        prompt: 'The app needs one customer\'s value thousands of times a second. What is the better design?',
        options: ['Let the app query the warehouse directly', 'Copy the table into a fast lookup store and serve the app from there'],
        answer: 1,
        explanation: 'Warehouses are built for a few big scans. Floods of one-row lookups belong in a store built for fast key lookups, refreshed from the warehouse.',
      },
    },
    { caption: 'A **reverse path**: results can also be pushed back into the business tools people already use, such as each customer\'s value written into the support team\'s tool.', duration: 8500 },
    { caption: 'The interview answer: one table, served the way each reader reads. Dashboards query the warehouse, ML jobs read in bulk, apps read a fast copy through an API.', duration: 9000 },
  ],
  Scene,
});
