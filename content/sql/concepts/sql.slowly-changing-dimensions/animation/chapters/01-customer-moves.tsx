'use client';
import { Arrow, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const DX = 40;
const DY = 250;
const FX = 40;
const FY = 470;
const RX = 600;
const BOTTOM = 728;

const T1_COLS = ['customer_key', 'customer_id', 'city'];
const T1_W = [190, 180, 130];
const T2_COLS = ['customer_key', 'customer_id', 'city', 'valid_from', 'valid_to', 'is_current'];
const T2_W = [180, 150, 110, 160, 160, 150];
const T3_COLS = ['customer_key', 'customer_id', 'city', 'previous_city'];
const T3_W = [190, 180, 130, 200];

const FACT_COLS = ['date_key', 'customer_key', 'amount'];
const FACT_W = [150, 190, 120];

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  const heading = c.pick<string>({ 0: 'dim_customer today', 1: 'Type 1: overwrite', 2: 'Type 2: add a new dated row', 4: 'Type 3: add a previous-value column', 5: '' });
  const headTone: Tone = s === 1 ? 'warning' : s === 2 || s === 3 ? 'success' : s === 4 ? 'info' : 'accent';

  const facts = s === 1 ? [[20260105, 1, '30.00'], [20260211, 1, '8.00'], [20260305, 1, '20.00']] : s >= 3 ? [[20260105, 1, '30.00'], [20260211, 1, '8.00'], [20260305, 5, '20.00']] : [[20260105, 1, '30.00'], [20260211, 1, '8.00']];
  const factHl: Record<number, Tone> = s === 3 ? { 0: 'info', 1: 'info', 2: 'success' } : s === 1 ? { 0: 'warning', 1: 'warning' } : {};

  return (
    <>
      <SceneTitle sub="Asha moves from Pune to Mumbai on 2026-03-01">Slowly changing dimensions</SceneTitle>

      <Label x={DX} y={172} anchor="start" size="md" weight={650} tone={headTone} show={s <= 4}>
        {heading}
      </Label>

      {/* dimension table, one version per step */}
      <Table label="dim_customer" columns={T1_COLS} colW={T1_W} x={DX} y={DY} rows={[[1, 1, 'Pune']]} rowKeys={['k1']} show={s === 0} />
      <Table label="dim_customer" columns={T1_COLS} colW={T1_W} x={DX} y={DY} rows={[[1, 1, 'Mumbai']]} rowKeys={['k1']} highlightRows={{ 0: 'warning' }} show={s === 1} />
      <Table
        label="dim_customer"
        columns={T2_COLS}
        colW={T2_W}
        x={DX}
        y={DY}
        rows={[
          [1, 1, 'Pune', '2026-01-01', '2026-02-28', 'false'],
          [5, 1, 'Mumbai', '2026-03-01', '9999-12-31', 'true'],
        ]}
        rowKeys={['k1', 'k5']}
        highlightRows={{ 0: 'info', 1: 'success' }}
        show={s === 2 || s === 3}
      />
      <Table label="dim_customer" columns={T3_COLS} colW={T3_W} x={DX} y={DY} rows={[[1, 1, 'Mumbai', 'Pune']]} rowKeys={['k1']} highlightRows={{ 0: 'info' }} show={s === 4} />

      <Label x={DX + 520} y={DY + 75} anchor="start" size="sm" tone="warning" wrap={420} show={s === 1}>
        Pune is gone: no trace of where she lived
      </Label>
      <Label x={DX + 720} y={DY + 75} anchor="start" size="sm" tone="info" wrap={260} show={s === 4}>
        only one step back
      </Label>

      {/* facts and the report */}
      <Table label="fact_sales" columns={FACT_COLS} colW={FACT_W} x={FX} y={FY} rows={facts} rowKeys={facts.map((f) => String(f[0]))} highlightRows={factHl} show={s <= 3} />
      <Arrow from={[FX + 470, FY + 80]} to={[RX - 10, FY + 80]} tone="faint" show={s === 1 || s === 3} trim={[4, 4]} />
      <Table
        label="revenue by city (result)"
        columns={['city', 'revenue']}
        colW={[150, 150]}
        x={RX}
        y={FY}
        rows={s === 1 ? [['Mumbai', '58.00']] : [['Mumbai', '20.00'], ['Pune', '38.00']]}
        rowKeys={s === 1 ? ['m'] : ['m', 'p']}
        highlightRows={s === 1 ? { 0: 'danger' } : { 0: 'success', 1: 'success' }}
        show={s === 1 || s === 3}
      />
      <Label x={RX} y={FY + 130} anchor="start" size="sm" tone="danger" wrap={380} show={s === 1}>
        her Pune sales now count as Mumbai
      </Label>
      <Label x={RX} y={FY + 180} anchor="start" size="sm" tone="success" wrap={380} show={s === 3}>
        each sale stays with the city of its time
      </Label>

      {/* summary */}
      <Table
        show={s === 5}
        label="choosing a type, per attribute"
        columns={['type', 'what it does', 'use it for']}
        colW={[110, 380, 430]}
        rowH={64}
        x={40}
        y={200}
        rows={[
          ['1', 'overwrite, no history', 'fixing mistakes'],
          ['2', 'new row + new key + dates', 'reports "as it was then"'],
          ['3', 'keep one previous value', 'one before/after compare'],
        ]}
        highlightRows={{ 1: 'accent' }}
      />
      <Label x={40} y={520} anchor="start" size="sm" tone="muted" wrap={920} show={s === 5}>
        Type 2 needs a surrogate key: customer_id 1 now has two rows
      </Label>
      <Label x={40} y={580} anchor="start" size="sm" tone="warning" wrap={920} show={s === 5}>
        new facts must look up the current row when they load
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={940} show={s === 0}>
        a dimension attribute that changes now and then: what about history?
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={940} show={s === 1}>
        Type 1: update the row in place; the old value is lost
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={940} show={s === 2}>
        Type 2: close the old row, insert a new row with a new key
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={940} show={s === 3}>
        old facts keep key 1 (Pune); the new sale gets key 5 (Mumbai)
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="info" wrap={940} show={s === 4}>
        Type 3: current and previous value side by side, in one row
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A customer moves city',
  steps: [
    { caption: 'Asha (`customer_id` 1 in the source system) lives in Pune and has two sales in `fact_sales`. On 2026-03-01 she moves to Mumbai. A dimension attribute that changes now and then is a **slowly changing dimension** (SCD). What should the warehouse do with her row?', duration: 11000 },
    { caption: '**Type 1: overwrite.** Update `city` to Mumbai. Simple, but **history is lost**: the March sale and her old Pune sales all point at the same row, so "revenue by city" puts all 58.00 under Mumbai.', duration: 10500 },
    { caption: '**Type 2: add a row.** The old row is closed: `valid_to = 2026-02-28`, `is_current = false`. A new row gets a **new surrogate key** (5), city Mumbai, `valid_from = 2026-03-01`, `is_current = true`.', duration: 10500 },
    {
      caption: 'Her January and February sales still point at key 1, so they stay in **Pune**. The March sale is loaded against the current row, key 5, so it counts in **Mumbai**: Pune 38.00, Mumbai 20.00. Each sale keeps the city she lived in at the time.',
      checkpoint: {
        prompt: 'With Type 2, under which city do Asha\'s January and February sales appear in revenue by city?',
        options: ['Mumbai: the dimension now says Mumbai', 'Pune: those facts still point at the old row, key 1', 'Neither: closed rows drop out of joins'],
        answer: 1,
        explanation: 'Type 2 never changes old facts. They keep the surrogate key of the row that was current when they happened, and that row still says Pune.',
      },
      duration: 12000,
    },
    { caption: '**Type 3: add a column.** One row holds `city = Mumbai` and `previous_city = Pune`. It keeps just **one** step of history, and all sales still group under the current city. Useful for a single before-and-after comparison.', duration: 10000 },
    { caption: 'Interview judgment: choose **per attribute**. If reports must show the value as it was when each fact happened, use Type 2; it needs a surrogate key and a current-row lookup when loading. Use Type 1 for corrections. Type 3 is rare.', duration: 11000 },
  ],
  Scene,
});
