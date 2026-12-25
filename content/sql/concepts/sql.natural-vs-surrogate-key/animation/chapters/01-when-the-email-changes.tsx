'use client';
import { Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const OLD = 'asha@mail.com';
const NEW = 'asha.k@mail.com';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const natural = s === 1 || s === 2;
  const surrogate = s === 3 || s === 4;

  const natCustomers = [
    [s === 2 ? NEW : OLD, 'Asha'],
    ['ben@mail.com', 'Ben'],
    ['chen@mail.com', 'Chen'],
  ];
  const natOrders = [
    [101, OLD, '30.00'],
    [102, 'chen@mail.com', '12.50'],
    [103, OLD, '8.00'],
    [104, 'ben@mail.com', '45.00'],
  ];
  const surCustomers = [
    [1, 'Asha', NEW],
    [2, 'Ben', 'ben@mail.com'],
    [3, 'Chen', 'chen@mail.com'],
    ...(s === 4 ? [[5, 'Asha', NEW]] : []),
  ];
  const surOrders = [
    [101, 1, '30.00'],
    [102, 3, '12.50'],
    [103, 1, '8.00'],
    [104, 2, '45.00'],
  ];

  const custHl: Record<number, Tone> = s === 2 ? { 0: 'accent' } : s === 3 ? { 0: 'accent' } : s === 4 ? { 0: 'danger', 3: 'danger' } : {};
  const ordHl: Record<number, Tone> = s === 1 ? { 0: 'info', 2: 'info' } : s === 2 ? { 0: 'danger', 2: 'danger' } : s === 3 ? { 0: 'success', 2: 'success' } : {};

  return (
    <>
      <SceneTitle sub="real-world data vs a made-up number">Natural vs surrogate keys</SceneTitle>

      {/* step 0: the two options */}
      <Box x={270} y={360} w={420} h={260} tone="info" fill="soft" show={s === 0}>
        <Label y={-80} size="md" weight={650} tone="info">natural key</Label>
        <Label y={-30} size="sm" mono>asha@mail.com</Label>
        <Label y={25} size="sm">real-world data that</Label>
        <Label y={60} size="sm">already identifies her</Label>
      </Box>
      <Box x={730} y={360} w={420} h={260} tone="accent" fill="soft" show={s === 0} delay={0.2}>
        <Label y={-80} size="md" weight={650} tone="accent">surrogate key</Label>
        <Label y={-30} size="sm" mono>id = 1</Label>
        <Label y={25} size="sm">a meaningless number</Label>
        <Label y={60} size="sm">the database makes up</Label>
      </Box>

      {/* steps 1-2: email as the key */}
      <Table x={30} y={200} label="customers (key: email)" columns={['email', 'name']} colW={[256, 90]} rowH={52} rows={natCustomers} rowKeys={[0, 1, 2]} highlightRows={custHl} highlightCols={s === 1 ? { 0: 'info' } : {}} show={natural} />
      <Table x={440} y={200} label="orders (stored table)" columns={['id', 'customer_email', 'amount']} colW={[70, 270, 110]} rowH={52} rows={natOrders} highlightRows={ordHl} highlightCols={s === 1 ? { 1: 'info' } : {}} show={natural} />
      <Label x={500} y={520} size="sm" tone="muted" wrap={900} show={s === 1}>
        each order stores a copy of its customer's key
      </Label>
      <Label x={500} y={540} size="md" weight={650} tone="danger" show={s === 2}>
        3 rows must change together
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={900} show={s === 2}>
        miss an order and it points at no customer
      </Label>

      {/* steps 3-4: surrogate id as the key */}
      <Table x={30} y={200} label="customers (key: id)" columns={['id', 'name', 'email']} colW={[50, 80, 250]} rowH={52} rows={surCustomers} rowKeys={surCustomers.map((r) => r[0]!)} highlightRows={custHl} highlightCols={s === 3 ? { 2: 'accent' } : {}} show={surrogate} />
      <Table x={480} y={200} label="orders (stored table)" columns={['id', 'customer_id', 'amount']} colW={[70, 170, 110]} rowH={52} rows={surOrders} highlightRows={ordHl} highlightCols={s === 3 ? { 1: 'success' } : {}} show={s === 3} />
      <Label x={500} y={540} size="md" weight={650} tone="success" show={s === 3}>
        1 cell changes
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={900} show={s === 3}>
        orders still say customer 1: the id never needs to change
      </Label>
      <Label x={480} y={260} anchor="start" size="md" weight={650} tone="danger" show={s === 4}>
        same person, twice
      </Label>
      <Label x={480} y={310} anchor="start" size="sm" tone="muted" wrap={500} show={s === 4}>
        a made-up id cannot spot a duplicate
      </Label>
      <Box x={720} y={420} w={460} h={70} mono labelSize="sm" label="email TEXT NOT NULL UNIQUE" tone="success" fill="soft" glow show={s === 4} delay={0.2} />

      {/* step 5: rule of thumb */}
      <Box x={500} y={280} w={760} h={90} tone="accent" fill="soft" glow show={s >= 5}>
        <Label y={-12} size="md" weight={650} tone="accent">primary key: a surrogate id</Label>
        <Label y={24} size="xs" tone="muted">never changes, so every reference stays valid</Label>
      </Box>
      <Box x={500} y={420} w={760} h={90} tone="info" fill="soft" show={s >= 5} delay={0.2}>
        <Label y={-12} size="md" weight={650} tone="info">natural key: kept UNIQUE</Label>
        <Label y={24} size="xs" tone="muted">still blocks the same person twice</Label>
      </Box>
      <Label x={500} y={560} size="sm" tone="muted" wrap={880} show={s >= 5}>
        a natural primary key is fine only if it truly never changes, such as a country code
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'When the email changes',
  steps: [
    { caption: 'Two ways to identify a customer. A **natural key** is real-world data that already identifies her, like her email. A **surrogate key** is a meaningless number the database makes up, like `id = 1`.', duration: 9000 },
    { caption: 'Use email as the key. Other tables refer to a customer by storing its key, so Asha\'s two orders each hold a copy of `asha@mail.com`.' },
    {
      caption: 'Asha changes her email. Her customer row changes, but both orders still hold the old address. All **three** rows must change together; miss one and that order points at no customer.',
      duration: 9500,
      checkpoint: {
        prompt: 'With email as the key, Asha changes her email. How many rows must change?',
        options: ['1: her customer row', '3: her row and both of her orders'],
        answer: 1,
        explanation: 'Every order stores a copy of the key, so each copy of the old email must be updated too.',
      },
    },
    { caption: 'Now use a surrogate `id`. Orders store `customer_id = 1`. When Asha changes her email, **one cell** changes, and the orders still point at customer 1. The id means nothing, so it never needs to change.', duration: 9500 },
    { caption: 'The catch: a made-up id cannot spot a duplicate. Asha signs up again and becomes customer 5. Keep the natural key as a rule too: `UNIQUE` on email blocks the second sign-up.', duration: 9000 },
    { caption: 'Rule of thumb: a **surrogate primary key** that never changes, plus the **natural key kept UNIQUE**. A natural primary key is fine only when it truly never changes.', duration: 8000 },
  ],
  Scene,
});
