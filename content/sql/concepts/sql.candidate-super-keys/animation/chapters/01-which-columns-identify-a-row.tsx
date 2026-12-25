'use client';
import { Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const CUSTOMERS = [
  [1, 'Asha', 'asha@mail.com', 'Pune'],
  [2, 'Ben', 'ben@mail.com', 'London'],
  [3, 'Chen', 'chen@mail.com', 'Pune'],
  [4, 'Dana', 'dana@mail.com', 'Austin'],
] as const;

const ITEMS = [
  [101, 7, 1],
  [101, 9, 2],
  [102, 7, 1],
] as const;

type Chip = { set: string; tone: Tone; sub: string; show: boolean };

function chips(s: number): Chip[] {
  const superSub = 'never repeats: super key';
  if (s === 1)
    return [
      { set: '{id}', tone: 'info', sub: superSub, show: true },
      { set: '{email}', tone: 'info', sub: superSub, show: true },
      { set: '{id, name}', tone: 'info', sub: superSub, show: true },
      { set: '{email, city}', tone: 'info', sub: superSub, show: true },
    ];
  if (s === 2)
    return [
      { set: '{id}', tone: 'success', sub: 'minimal: candidate key', show: true },
      { set: '{email}', tone: 'success', sub: 'minimal: candidate key', show: true },
      { set: '{id, name}', tone: 'faint', sub: 'name is extra: not minimal', show: true },
      { set: '{email, city}', tone: 'faint', sub: 'city is extra: not minimal', show: true },
    ];
  return [
    { set: '{id}', tone: 'accent', sub: 'chosen: PRIMARY KEY', show: s === 3 },
    { set: '{email}', tone: 'info', sub: 'alternate key → UNIQUE', show: s === 3 },
    { set: '{id, name}', tone: 'faint', sub: '', show: false },
    { set: '{email, city}', tone: 'faint', sub: '', show: false },
  ];
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const custOn = s <= 3;
  const hlCols: Record<number, Tone> = s === 0 ? { 1: 'warning', 3: 'danger' } : s === 1 || s === 2 ? { 0: 'success', 2: 'success' } : s === 3 ? { 0: 'accent', 2: 'info' } : {};
  return (
    <>
      <SceneTitle sub="sets of columns that pick out exactly one row">Kinds of keys</SceneTitle>

      <Table
        x={40}
        y={180}
        label="customers (stored table)"
        columns={['id', 'name', 'email', 'city']}
        colW={[60, 100, 220, 110]}
        rowH={52}
        rows={CUSTOMERS}
        highlightCols={hlCols}
        highlightRows={s === 0 ? { 0: 'danger', 2: 'danger' } : {}}
        show={custOn}
      />
      <Label x={40} y={500} anchor="start" size="sm" tone="danger" weight={620} show={s === 0}>
        city repeats: Pune twice
      </Label>
      <Label x={40} y={575} anchor="start" size="sm" tone="warning" weight={620} wrap={500} show={s === 0}>
        name is unique today, but a second Asha could sign up
      </Label>
      <Label x={40} y={665} anchor="start" size="sm" tone="muted" wrap={500} show={s === 0}>
        a key must hold for every row the table could ever hold
      </Label>

      {chips(s).map((k, i) => (
        <Box key={k.set} x={790} y={210 + i * 100} w={360} h={78} tone={k.tone} fill="soft" show={custOn && s >= 1 && k.show} delay={i * 0.12} glow={s === 3 && i === 0}>
          <Label y={-12} size="sm" mono weight={650} tone={k.tone === 'faint' ? 'muted' : k.tone}>
            {k.set}
          </Label>
          <Label y={20} size="xs" tone="muted">
            {k.sub}
          </Label>
        </Box>
      ))}
      <Label x={790} y={650} size="sm" tone="muted" wrap={380} show={s === 2}>
        candidate = drop any column and it stops being unique
      </Label>

      {/* step 4: composite key */}
      <Table
        x={60}
        y={210}
        label="order_items (stored table)"
        columns={['order_id', 'product_id', 'quantity']}
        colW={[150, 160, 140]}
        rowH={56}
        rows={ITEMS}
        highlightCols={s === 4 ? { 0: 'accent', 1: 'accent' } : {}}
        show={s === 4}
      />
      <Label x={560} y={240} anchor="start" size="sm" tone="danger" show={s === 4}>
        order_id alone repeats (101)
      </Label>
      <Label x={560} y={290} anchor="start" size="sm" tone="danger" show={s === 4}>
        product_id alone repeats (7)
      </Label>
      <Label x={560} y={360} anchor="start" size="sm" weight={650} tone="success" wrap={420} show={s === 4}>
        the pair (order_id, product_id) never repeats
      </Label>
      <Box x={500} y={560} w={760} h={70} mono labelSize="sm" label="PRIMARY KEY (order_id, product_id)" tone="accent" fill="soft" glow show={s === 4} />
      <Label x={500} y={650} size="sm" tone="muted" show={s === 4}>
        a key with more than one column: composite key
      </Label>

      {/* step 5: the sets nest */}
      <Box x={500} y={420} w={820} h={480} tone="info" fill="soft" show={s >= 5} />
      <Label x={500} y={225} size="md" weight={650} tone="info" show={s >= 5}>
        super keys: never repeat
      </Label>
      <Box x={500} y={460} w={600} h={320} tone="success" fill="soft" show={s >= 5} delay={0.15} />
      <Label x={500} y={350} size="md" weight={650} tone="success" show={s >= 5} delay={0.15}>
        candidate keys: minimal
      </Label>
      <Box x={500} y={500} w={380} h={130} tone="accent" fill="soft" glow show={s >= 5} delay={0.3}>
        <Label y={-18} size="md" weight={650} tone="accent">
          primary key
        </Label>
        <Label y={22} size="xs" tone="muted">
          the one you choose
        </Label>
      </Box>
      <Label x={500} y={705} size="sm" tone="muted" show={s >= 5} delay={0.3}>
        other candidates = alternate keys
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Which columns identify a row?',
  steps: [
    { caption: 'A **key** is a column, or set of columns, whose values pick out exactly one row. City already repeats. Name is unique today, but a second Asha could join, so it is not a key either.', duration: 9000 },
    { caption: 'A **super key** is any set of columns whose values never repeat. Id and email are unique by design, so any set that contains one of them is a super key.', duration: 8000 },
    {
      caption: 'A **candidate key** is a *minimal* super key: remove any column and it stops being unique. `{id}` and `{email}` qualify. In `{email, city}`, city is extra, because email alone already identifies the row.',
      duration: 10000,
      checkpoint: {
        prompt: 'Is {email, city} a candidate key?',
        options: ['Yes, it never repeats', 'No, city is extra: email alone is unique'],
        answer: 1,
        explanation: 'It is a super key, but not minimal. Drop city and {email} is still unique, so the candidate key is {email}.',
      },
    },
    { caption: 'The **primary key** is the one candidate you choose as the row\'s identity: `id`. The other candidate, `email`, becomes an **alternate key**, enforced with UNIQUE so it still cannot repeat.', duration: 9000 },
    { caption: 'Sometimes no single column is unique. In order_items, order 101 has two products and product 7 is in two orders, but each **pair** appears once. A key with several columns is a **composite key**.', duration: 10000 },
    { caption: 'The sets nest: every primary key is a candidate key, and every candidate key is a super key. Pick one candidate as the primary key; the rest are alternate keys.', duration: 8000 },
  ],
  Scene,
});
