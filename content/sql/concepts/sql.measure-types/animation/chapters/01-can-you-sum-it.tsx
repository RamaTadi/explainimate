'use client';
import { Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const balances = s >= 2 && s <= 4;


  return (
    <>
      <SceneTitle sub="which dimensions SUM works across">Additive, semi-additive, non-additive</SceneTitle>

      {/* step 0: the question */}
      <Label x={500} y={330} size="lg" weight={600} show={s === 0}>
        if I add two rows, does the result mean anything?
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={820} show={s === 0} delay={0.3}>
        a measure is a number in a fact table; the answer sorts measures into three kinds
      </Label>

      {/* step 1: additive sales */}
      <Table
        x={150}
        y={220}
        label="sales amount (illustrative)"
        columns={['month', 'Pune', 'London', 'total']}
        colW={[160, 160, 160, 220]}
        rowH={60}
        rows={[
          ['Jan', '40.00', '60.00', '100.00'],
          ['Feb', '50.00', '30.00', '80.00'],
          ['total', '90.00', '90.00', '180.00'],
        ]}
        highlightRows={{ 2: 'success' }}
        highlightCols={{ 3: 'success' }}
        show={s === 1}
      />
      <Label x={500} y={540} size="md" weight={650} tone="success" show={s === 1} delay={0.3}>
        additive: every total means something
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 1} delay={0.4}>
        across stores, across months: sales that happened add up
      </Label>

      {/* steps 2-4: semi-additive balances */}
      <Table
        x={125}
        y={220}
        label="account balance at month end"
        columns={['month end', 'Asha', 'Ben', 'all accounts']}
        colW={[240, 160, 160, 190]}
        rowH={60}
        rows={[
          ['Jan 31', '100.00', '50.00', '150.00'],
          ['Feb 28', '100.00', '70.00', '170.00'],
          ...(s === 3 ? [['SUM over time', '200.00', '120.00', '']] : s === 4 ? [['closing (Feb)', '100.00', '70.00', '170.00']] : []),
        ]}
        rowKeys={s === 3 ? [0, 1, 2] : s === 4 ? [0, 1, 3] : [0, 1]}
        highlightRows={s === 3 ? { 2: 'danger' } : s === 4 ? { 2: 'success' } : {}}
        highlightCols={s === 2 ? { 3: 'success' } : {}}
        show={balances}
      />
      <Label x={500} y={540} size="md" weight={650} tone="success" show={s === 2} delay={0.3}>
        across accounts on one date: 100 + 70 = 170 ✓
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 2} delay={0.4}>
        the bank holds 170.00 at the end of February
      </Label>
      <Label x={500} y={540} size="md" weight={650} tone="danger" show={s === 3} delay={0.3}>
        Asha never had 200.00
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 3} delay={0.4}>
        a balance is a level at one moment: adding months counts the same money twice
      </Label>
      <Label x={500} y={540} size="md" weight={650} tone="success" show={s === 4}>
        over time: take the closing value, or AVG
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 4} delay={0.2}>
        semi-additive: balances, stock on hand, number of employees
      </Label>

      {/* step 5: non-additive ratios */}
      <Table
        x={150}
        y={220}
        label="product_sales"
        columns={['product', 'revenue', 'profit', 'margin']}
        colW={[170, 180, 170, 180]}
        rowH={60}
        rows={[
          ['Tea', '100.00', '50.00', '50%'],
          ['Mug', '900.00', '90.00', '10%'],
          ['total', '1000.00', '140.00', '?'],
        ]}
        highlightCols={{ 3: 'danger' }}
        highlightRows={{ 2: 'success' }}
        show={s === 5}
      />
      <Label x={300} y={540} size="md" weight={650} tone="danger" show={s === 5} delay={0.3}>
        50% + 10% = 60% ✗
      </Label>
      <Label x={700} y={540} size="md" weight={650} tone="success" show={s === 5} delay={0.5}>
        140 / 1000 = 14% ✓
      </Label>
      <Label x={500} y={610} size="sm" tone="muted" wrap={820} show={s === 5} delay={0.6}>
        non-additive: store profit and revenue, divide after summing
      </Label>

      {/* step 6: summary */}
      <Box x={500} y={240} w={840} h={100} tone="success" fill="soft" show={s >= 6}>
        <Label y={-16} size="md" weight={650} tone="success">additive: sum across everything</Label>
        <Label y={22} size="sm" tone="muted">sales amount, quantity</Label>
      </Box>
      <Box x={500} y={370} w={840} h={100} tone="warning" fill="soft" show={s >= 6} delay={0.15}>
        <Label y={-16} size="md" weight={650} tone="warning">semi-additive: not across time</Label>
        <Label y={22} size="sm" tone="muted">balance, stock level: closing value or average</Label>
      </Box>
      <Box x={500} y={500} w={840} h={100} tone="danger" fill="soft" show={s >= 6} delay={0.3}>
        <Label y={-16} size="md" weight={650} tone="danger">non-additive: never sum</Label>
        <Label y={22} size="sm" tone="muted">ratios, percentages: sum the parts, then divide</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Can you sum it?',
  steps: [
    { caption: 'A **measure** is a number in a fact table. Before you `SUM` one, ask: if I add two rows, does the result mean anything? The answer sorts measures into three kinds.', duration: 9000 },
    { caption: '**Additive** measures sum across every dimension. Sales add up across stores and across months, and every total is real revenue.', duration: 7500 },
    { caption: 'Now account balances at each month end. Across accounts on one date, SUM works: the bank holds 170.00 at the end of February.', duration: 8000 },
    {
      caption: 'Across time it breaks. Asha\'s two rows sum to 200.00, but she only ever had 100.00. A balance is a **level at one moment**, so adding months counts the same money twice.',
      duration: 9500,
      checkpoint: {
        prompt: 'Asha\'s balance was 100.00 at the end of January and 100.00 at the end of February. What does `SUM(balance)` over both months give, and is it right?',
        options: ['100.00, and it is right', '200.00, and it is wrong'],
        answer: 1,
        explanation: 'SUM adds both rows to 200.00, but the same 100.00 was just measured twice. Balances cannot be summed across time.',
      },
    },
    { caption: 'So balances are **semi-additive**: sum across accounts, but over time take the closing value or the average. Stock on hand and headcount behave the same way.', duration: 8500 },
    { caption: '**Non-additive** measures never sum. Margins of 50% and 10% do not make 60%. Store the additive parts, profit and revenue, and divide after summing: 140 / 1000 = 14%.', duration: 9500 },
    { caption: 'The three kinds: additive sums everywhere, semi-additive not across time, non-additive never. Check which kind before you write `SUM`.', duration: 7500 },
  ],
  Scene,
});
