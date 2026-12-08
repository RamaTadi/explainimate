'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type Row = (string | number)[];
const ASHA_PUNE: Row = [1001, 'shop', 1, 'Asha', 'Pune'];
const BEN: Row = [1002, 'shop', 2, 'Ben', 'London'];
const PRIYA: Row = [1005, 'old store', 1, 'Priya', 'Delhi'];
const ASHA_MUMBAI: Row = [1006, 'shop', 1, 'Asha', 'Mumbai'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dim = s >= 1 && s <= 4;
  const rows = s >= 2 ? [ASHA_PUNE, BEN, PRIYA, ASHA_MUMBAI] : [ASHA_PUNE, BEN, PRIYA];
  const dimRowsTone: Record<number, Tone> =
    s === 1 ? { 0: 'info', 2: 'info' } : s === 2 ? { 0: 'warning', 3: 'warning' } : s === 3 ? { 0: 'accent' } : s === 4 ? { 3: 'success' } : {};
  const dimCols: Record<number, Tone> = s === 1 || s === 2 ? { 0: 'accent' } : {};

  return (
    <>
      <SceneTitle sub="its own meaningless key for every dimension row">Surrogate keys in the warehouse</SceneTitle>

      {/* step 0: two sources, one id */}
      <Table x={80} y={230} label="shop.customers" columns={['id', 'name', 'city']} colW={[80, 120, 130]} rowH={52} rows={[[1, 'Asha', 'Pune'], [2, 'Ben', 'London']]} highlightRows={{ 0: 'danger' }} show={s === 0} />
      <Table x={590} y={230} label="old_store.clients" columns={['id', 'name', 'city']} colW={[80, 120, 130]} rowH={52} rows={[[1, 'Priya', 'Delhi']]} highlightRows={{ 0: 'danger' }} show={s === 0} delay={0.2} />
      <Label x={500} y={480} size="md" weight={650} tone="danger" show={s === 0} delay={0.4}>
        customer 1 = Asha? or Priya?
      </Label>
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 0} delay={0.5}>
        source ids clash, so they cannot identify a warehouse row
      </Label>

      {/* steps 1-4: the warehouse dimension */}
      <Table
        x={60}
        y={190}
        label="dim_customer (warehouse)"
        columns={['customer_key', 'source', 'source_id', 'name', 'city']}
        colW={[180, 170, 150, 110, 120]}
        rowH={50}
        rows={rows}
        rowKeys={rows.map((r) => r[0]!)}
        highlightRows={dimRowsTone}
        highlightCols={dimCols}
        show={dim}
      />
      <Label x={500} y={450} size="sm" tone="accent" wrap={860} show={s === 1} delay={0.3}>
        customer_key: the warehouse's own key, never changes
      </Label>
      <Label x={500} y={500} size="sm" tone="muted" wrap={860} show={s === 1} delay={0.4}>
        source and source_id are kept as ordinary columns
      </Label>
      <Label x={500} y={500} size="md" weight={650} tone="warning" show={s === 2} delay={0.3}>
        shop customer 1 now has two rows
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 2} delay={0.4}>
        source_id is not unique any more; customer_key still is
      </Label>

      {/* steps 3-4: facts point at the surrogate key */}
      <Table
        x={60}
        y={520}
        label="fact_sales"
        columns={['date_key', 'customer_key', 'amount']}
        colW={[150, 180, 120]}
        rowH={50}
        rows={[[20260105, 1001, '30.00'], [20260302, 1006, '15.00']]}
        highlightRows={s === 3 ? { 0: 'accent' } : { 1: 'success' }}
        show={s === 3 || s === 4}
      />
      <Arrow from={[560, 595]} to={[640, 595]} tone={s === 3 ? 'accent' : 'success'} show={s === 3 || s === 4} />
      <Label x={660} y={595} anchor="start" size="md" weight={650} tone="accent" show={s === 3} delay={0.3}>
        Pune, as it was then
      </Label>
      <Label x={660} y={595} anchor="start" size="md" weight={650} tone="success" show={s === 4}>
        Mumbai
      </Label>
      <Label x={660} y={650} anchor="start" size="xs" tone="muted" wrap={320} show={s === 4} delay={0.2}>
        at load time: current row for shop customer 1 → 1006
      </Label>

      {/* step 5: summary */}
      <Box x={500} y={240} w={820} h={90} tone="accent" fill="soft" show={s >= 5}>
        <Label size="md" weight={650} tone="accent">ids from different sources never clash</Label>
      </Box>
      <Box x={500} y={350} w={820} h={90} tone="accent" fill="soft" show={s >= 5} delay={0.15}>
        <Label size="md" weight={650} tone="accent">one customer can have several history rows</Label>
      </Box>
      <Box x={500} y={460} w={820} h={90} tone="accent" fill="soft" show={s >= 5} delay={0.3}>
        <Label size="md" weight={650} tone="accent">small integers: compact facts, fast joins</Label>
      </Box>
      <Label x={500} y={580} size="sm" tone="muted" wrap={860} show={s >= 5} delay={0.45}>
        keep the source id as a column, to find and trace rows
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The warehouse owns the key',
  steps: [
    { caption: 'The warehouse loads customers from two systems. In the shop, customer 1 is Asha. In an old store system, customer 1 is Priya. The source id alone cannot say who is who.', duration: 9500 },
    { caption: 'So the warehouse gives every dimension row its **own surrogate key**: a meaningless number it assigns, such as 1001. The source name and id stay as ordinary columns.', duration: 9000 },
    { caption: 'Now Asha moves to Mumbai. The warehouse keeps her old version and adds a new row, so shop customer 1 has **two rows**. Only the surrogate key is still unique.', duration: 9000 },
    {
      caption: 'Facts store the surrogate key. Asha\'s January sale was loaded with key 1001, so it stays credited to **Pune**, where she lived then.',
      duration: 8500,
      checkpoint: {
        prompt: 'After Asha moves, a revenue-by-city report runs. Her January sale has customer_key 1001. Which city gets it?',
        options: ['Pune', 'Mumbai'],
        answer: 0,
        explanation: 'The fact points at row 1001, the Pune version of Asha, so the old sale keeps the city it happened in.',
      },
    },
    { caption: 'When her March sale is loaded, the pipeline looks up the **current** row for shop customer 1 and stores 1006. New sales go to Mumbai.', duration: 8500 },
    { caption: 'Warehouse-owned keys keep sources from clashing, allow history rows, and keep the big fact table small and fast. Keep the source id as a column to trace each row.', duration: 9000 },
  ],
  Scene,
});
