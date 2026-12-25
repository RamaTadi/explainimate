'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const LISTED = [
  [1, 'Asha', '555-0101, 555-0199'],
  [2, 'Ben', '555-0102'],
  [3, 'Chen', '555-0103, 555-0104'],
] as const;

const REPEAT = [
  [1, 'Asha', '555-0101', '555-0199'],
  [2, 'Ben', '555-0102', null],
  [3, 'Chen', '555-0103', '555-0104'],
] as const;

const PHONES = [
  [1, '555-0101'],
  [1, '555-0199'],
  [2, '555-0102'],
  [3, '555-0103'],
  [3, '555-0104'],
] as const;

const CODE: Record<number, string> = {
  1: "SELECT name\nFROM customers\nWHERE phones = '555-0199';",
  4: "SELECT customer_id\nFROM customer_phones\nWHERE phone = '555-0199';",
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  return (
    <>
      <SceneTitle sub="every cell holds exactly one value">First normal form (1NF)</SceneTitle>

      <CodeBlock x={30} y={150} w={470} lineH={40} lang="sql" code={CODE[s] ?? ''} highlight={[3]} show={s === 1 || s === 4} />

      {/* steps 0-1: a list in a cell */}
      <Table
        x={530}
        y={180}
        label="customers (stored table)"
        columns={['id', 'name', 'phones']}
        colW={[60, 90, 300]}
        rowH={56}
        rows={LISTED}
        highlightCols={{ 2: s === 1 ? 'danger' : 'warning' }}
        highlightRows={s === 0 ? { 0: 'warning' } : {}}
        show={s <= 1}
      />
      <Label x={530} y={440} anchor="start" size="sm" weight={620} tone="warning" wrap={440} show={s === 0}>
        one cell, two values: a list
      </Label>
      <Label x={530} y={490} anchor="start" size="sm" tone="muted" wrap={440} show={s === 0}>
        to the database it is just one piece of text
      </Label>

      <Table x={30} y={350} label="result (temporary)" columns={['name']} colW={[200]} rowH={56} rows={[]} show={s === 1} />
      <Label x={40} y={460} anchor="start" size="sm" mono tone="danger" show={s === 1}>
        (0 rows)
      </Label>
      <Label x={40} y={540} anchor="start" size="sm" tone="muted" wrap={900} show={s === 1}>
        &apos;555-0101, 555-0199&apos; is not equal to &apos;555-0199&apos;: the whole text is compared
      </Label>

      {/* step 2: repeating group */}
      <Table
        x={40}
        y={200}
        label="customers (stored table)"
        columns={['id', 'name', 'phone1', 'phone2']}
        colW={[60, 90, 170, 170]}
        rowH={56}
        rows={REPEAT}
        highlightCols={{ 2: 'warning', 3: 'warning' }}
        show={s === 2}
      />
      <Label x={600} y={240} anchor="start" size="sm" weight={620} tone="warning" wrap={380} show={s === 2}>
        a repeating group of columns
      </Label>
      <Label x={600} y={320} anchor="start" size="sm" tone="muted" wrap={380} show={s === 2}>
        a third phone needs a new column
      </Label>
      <Label x={600} y={400} anchor="start" size="sm" tone="muted" wrap={380} show={s === 2}>
        every search checks every phone column
      </Label>

      {/* steps 3-5: one row per value */}
      <Table
        x={40}
        y={200}
        label="customers"
        columns={['id', 'name']}
        colW={[60, 110]}
        rowH={52}
        rows={[
          [1, 'Asha'],
          [2, 'Ben'],
          [3, 'Chen'],
        ]}
        show={s === 3 || s >= 5}
      />
      <Table
        x={530}
        y={180}
        label="customer_phones"
        columns={['customer_id', 'phone']}
        colW={[180, 170]}
        rowH={52}
        rows={PHONES}
        rowKeys={PHONES.map((p) => p[1])}
        highlightRows={s === 4 ? { 1: 'success' } : s === 3 ? { 0: 'success', 1: 'success' } : {}}
        show={s >= 3}
        delay={0.2}
      />
      <Label x={40} y={470} anchor="start" size="sm" weight={620} tone="success" wrap={440} show={s === 3}>
        one row per phone, linked by customer_id
      </Label>
      <Label x={40} y={555} anchor="start" size="sm" tone="muted" wrap={440} show={s === 3}>
        any number of phones, no new columns
      </Label>

      <Table x={30} y={350} label="result (temporary)" columns={['customer_id']} colW={[200]} rowH={56} rows={[[1]]} highlightRows={{ 0: 'success' }} show={s === 4} />

      <Label x={40} y={500} anchor="start" size="sm" weight={650} tone="accent" show={s >= 5}>
        1NF:
      </Label>
      <Label x={40} y={545} anchor="start" size="sm" show={s >= 5}>
        one value per cell, never a list
      </Label>
      <Label x={40} y={590} anchor="start" size="sm" show={s >= 5}>
        no repeating groups like phone1, phone2
      </Label>
      <Label x={40} y={635} anchor="start" size="sm" show={s >= 5}>
        every row identified by a key
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One value per cell',
  steps: [
    { caption: '**First normal form (1NF)** is the first rule of normalization: every cell holds exactly **one value**. Asha\'s phones cell breaks it: it holds a list of two numbers.', duration: 8000 },
    {
      caption: 'Search for Asha\'s second number. The query returns **no rows**: the database compares the whole text `555-0101, 555-0199` with `555-0199`, and they are not equal.',
      duration: 9000,
      checkpoint: {
        prompt: 'Asha\'s phones cell is \'555-0101, 555-0199\'. What does WHERE phones = \'555-0199\' return?',
        options: ['Asha', 'No rows'],
        answer: 1,
        explanation: 'The cell is one piece of text. = compares the whole text, which is not equal to 555-0199, so nothing matches.',
      },
    },
    { caption: 'Separate columns `phone1, phone2` are a **repeating group**, and they break 1NF too. A third phone needs a new column, empty cells pile up, and every search must check every column.', duration: 9000 },
    { caption: 'The fix: move the phones into their own table, **one row per value**, linked by `customer_id`. A customer can now have any number of phones.', duration: 8000 },
    { caption: 'Each phone is now a real value, so a plain `=` finds it: customer 1. Phones can also be made unique and checked by rules.' },
    { caption: 'In one line: 1NF means **one value per cell**, no repeating column groups, and a key for every row. A list becomes its own table.', duration: 7500 },
  ],
  Scene,
});
