'use client';
import { BarChart, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   dimension row info · fact rows ink · new value / the overwrite accent
 *   lost history danger · good use (correction) success
 */

const DX = 40;
const DY = 200;
const RH = 46;
const cityX = DX + 170 + 110 + 20; // left of the city cell text
const dimRowY = DY + RH + RH / 2;

const FACTS = [
  ['Jan', '1', '30.00'],
  ['Feb', '1', '8.00'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 3;
  const moved = s >= 1 && s <= 3;
  const city = moved ? 'Mumbai' : 'Pune';
  const pune = s >= 2 && s <= 3 ? 0 : 38;
  const mumbai = s >= 2 && s <= 3 ? 38 : 0;

  return (
    <>
      <SceneTitle sub="when the value changes, overwrite it">SCD Type 1</SceneTitle>

      {/* the dimension row */}
      <Table
        x={DX}
        y={DY}
        label="dim_customer"
        columns={['customer_id', 'name', 'city']}
        colW={[170, 110, 160]}
        rowH={RH}
        rows={[['1', 'Asha', city]]}
        rowKeys={[s === 4 ? 'fixed' : moved ? 'mumbai' : 'pune']}
        highlightRows={{ 0: (moved ? 'accent' : s === 4 ? 'success' : 'info') as Tone }}
        show={main || s === 4}
        delay={s === 1 ? 1.1 : s === 4 ? 1.9 : 0}
      />
      <Label x={cityX + 220} y={dimRowY} size="sm" tone="danger" show={s === 4} delay={0.3}>
        was typed: Puen
      </Label>
      {s === 1 && <Travel key="mumbai" path={[[cityX + 60, 740], [cityX + 60, dimRowY + 30]]} label="Mumbai" tone="accent" absorb glow />}
      <Label x={cityX + 220} y={dimRowY} size="sm" tone="danger" show={s === 1 || s === 3} delay={s === 1 ? 1.4 : 0.3}>
        Pune: gone
      </Label>

      {/* the facts point at the customer, not at a city */}
      <Table x={DX} y={370} label="fact_sales" columns={['month', 'customer_id', 'amount']} colW={[110, 170, 140]} rowH={RH} rows={FACTS} show={main} />
      <Label x={DX + 280} y={550} size="sm" tone="muted" wrap={600} show={s === 0 || s === 2} delay={0.4}>
        city comes from joining to dim_customer
      </Label>

      {/* the report */}
      <BarChart
        x={620}
        y={230}
        w={300}
        h={220}
        max={45}
        yLabel="revenue by city, Jan-Feb"
        bars={[
          { label: 'Pune', value: pune, tone: s === 2 || s === 3 ? 'danger' : 'info' },
          { label: 'Mumbai', value: mumbai, tone: s >= 2 ? 'accent' : undefined },
        ]}
        format={(v) => (v ? v.toFixed(2) : '0')}
        show={main}
        delay={s === 2 ? 0.4 : 0}
      />

      <CodeBlock x={40} y={600} w={920} lang="sql" code={"UPDATE dim_customer SET city = 'Mumbai' WHERE customer_id = 1;"} highlight={[1]} show={s === 1} delay={0.2} />
      <Box x={500} y={640} w={820} h={80} label="nothing anywhere still says Pune" sub={'"where did Asha live in January?" has no answer'} labelSize="sm" tone="danger" fill="soft" show={s === 3} delay={0.4} />

      {/* when it is right: a correction */}
      <Label x={500} y={380} size="md" tone="success" wrap={860} show={s === 4} delay={0.4}>
        a typo fix: every old sale SHOULD show the corrected city
      </Label>
      <Travel key="fix" path={[[cityX + 60, 740], [cityX + 60, dimRowY + 30]]} label="Pune" tone="success" absorb show={s === 4} delay={0.8} />
      <Table x={140} y={470} columns={['good fit for Type 1', 'example']} colW={[430, 300]} rowH={56} rows={[['corrections', 'Puen to Pune'], ['nobody tracks it over time', 'email, phone']]} highlightRows={{ 0: 'success', 1: 'success' }} show={s === 4} delay={1.6} />

      {/* summary */}
      <Table
        x={90}
        y={210}
        columns={['SCD Type 1', '']}
        colW={[300, 520]}
        rowH={72}
        rows={[
          ['on change', 'overwrite the value in place'],
          ['keeps', 'one row per key, current value'],
          ['loses', 'the old value, for good'],
          ['old facts', 'reported under the new value'],
        ]}
        highlightRows={{ 2: 'danger', 3: 'danger' }}
        show={s === 5}
      />
    </>
  );
}

export default defineChapter({
  title: 'Overwrite in place',
  steps: [
    { caption: 'Asha (customer 1) lives in Pune. Her January and February sales point at her customer row, and the report finds her city by joining to it: Pune 38.00.', duration: 9500 },
    { caption: 'On 1 March she moves to Mumbai. **SCD Type 1** simply overwrites the value: one `UPDATE` (in a pipeline, a MERGE that updates matched rows). The old value is replaced in place.', duration: 10000 },
    {
      caption: 'Rerun the same January-February report. Her old sales still point at customer 1, and customer 1 now says Mumbai: **Mumbai 38.00, Pune 0**. The past was rewritten through the dimension.',
      duration: 11500,
      checkpoint: {
        prompt: 'After the overwrite, you rerun the January-February revenue report. What does it show for Pune?',
        options: ['38.00, unchanged', '0: those sales now count under Mumbai', 'An error'],
        answer: 1,
        explanation: 'Facts get the city by joining to the customer row, which now says Mumbai. No sale changed, but the report did.',
      },
    },
    { caption: 'That is what Type 1 loses: **history**. No row anywhere still records Pune, so "where did Asha live in January?" has no answer, and no warning is raised.', duration: 9000 },
    { caption: 'Sometimes rewriting the past is exactly right. If the city was typed as "Puen", every old sale should show "Pune". Type 1 also fits attributes nobody tracks over time, like an email address.', duration: 10500 },
    { caption: 'The interview answer: Type 1 overwrites the attribute, keeping one current row per key. It is simple, but history is lost and old facts move to the new value. Use it for corrections, not for values analysed over time.', duration: 10500 },
  ],
  Scene,
});
