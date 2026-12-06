'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const CODE: Record<number, string> = {
  0: 'CREATE TABLE customers (\n  id INTEGER\n    GENERATED ALWAYS AS IDENTITY\n    PRIMARY KEY,\n  name TEXT NOT NULL\n);',
  1: "INSERT INTO customers (name)\nVALUES ('Asha'), ('Ben'),\n       ('Chen');",
  2: "INSERT INTO customers (name)\nVALUES (NULL);   -- fails\nINSERT INTO customers (name)\nVALUES ('Eli');",
  3: 'CREATE TABLE customers (\n  id UUID\n    DEFAULT gen_random_uuid()\n    PRIMARY KEY,\n  name TEXT NOT NULL\n);',
};

const UUIDS = [
  ['6dce0490-d641-444a-be07-1830f46a82c0', 'Asha'],
  ['31861a30-a447-4966-a37f-4ac77acd8d24', 'Ben'],
  ['e4b1c2d9-07f3-4a6e-9b52-5c0d8e1f3a77', 'Chen'],
];

const TRADE = [
  ['made by', 'one counter', 'anyone'],
  ['size', 'small', 'large'],
  ['guessable', 'yes', 'no'],
  ['new keys land', 'at the end', 'scattered'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const counterOn = s <= 2;
  const next = c.pick<number>({ 0: 1, 1: 4, 2: 6 });
  const autoRows = s === 0 ? [] : s === 1 ? [[1, 'Asha'], [2, 'Ben'], [3, 'Chen']] : [[1, 'Asha'], [2, 'Ben'], [3, 'Chen'], [5, 'Eli']];
  const seq = s >= 4 ? ['1', '2', '3', '5', '6'] : ['1', '2', '3', '5'];
  const rnd = s >= 4 ? ['1c…', '31…', '6d…', '9a…', 'e4…'] : ['1c…', '31…', '6d…', 'e4…'];
  return (
    <>
      <SceneTitle sub="two ways to make a fresh key for every row">Auto-increment vs UUID</SceneTitle>

      <CodeBlock x={30} y={140} w={560} lineH={40} lang="sql" code={CODE[Math.min(s, 3)]!} highlight={s === 0 ? [2, 3] : s === 3 ? [2, 3] : s === 2 ? [3, 4] : [1]} show={s <= 3} />

      {/* the sequence: a counter */}
      <Box x={800} y={230} w={300} h={140} tone="accent" fill="soft" glow={s === 2} show={counterOn}>
        <Label y={-36} size="sm" tone="muted">sequence (a counter)</Label>
        <Label y={20} size="lg" mono weight={650} tone="accent">{`next: ${next}`}</Label>
      </Box>
      <Table x={620} y={400} label="customers (stored table)" columns={['id', 'name']} colW={[90, 150]} rowH={50} rows={autoRows} rowKeys={autoRows.map((r) => r[0]!)} highlightRows={s === 2 ? { 3: 'warning' } : s === 1 ? { 0: 'success', 1: 'success', 2: 'success' } : {}} show={counterOn && s >= 1} />
      <Label x={40} y={470} anchor="start" size="sm" mono tone="danger" wrap={540} show={s === 2}>
        ERROR: null value in column &quot;name&quot; of relation &quot;customers&quot; violates not-null constraint
      </Label>
      <Label x={40} y={560} anchor="start" size="sm" weight={620} tone="warning" wrap={540} show={s === 2}>
        the failed insert took 4, so Eli gets 5
      </Label>
      <Label x={40} y={615} anchor="start" size="sm" tone="muted" wrap={540} show={s === 2}>
        the counter never goes back, so gaps are normal
      </Label>

      {/* UUIDs */}
      <Table x={40} y={480} label="customers (stored table)" columns={['id', 'name']} colW={[560, 110]} rowH={50} rows={UUIDS} show={s === 3} />
      <Label x={820} y={250} size="sm" weight={620} tone="info" wrap={300} show={s === 3}>
        random, 128 bits
      </Label>
      <Label x={820} y={320} size="sm" tone="muted" wrap={300} show={s === 3}>
        anyone can make one without asking the database
      </Label>

      {/* step 4: where new keys land in the sorted index */}
      <Label x={60} y={180} anchor="start" size="sm" tone="muted" wrap={880} show={s === 4}>
        The database keeps the keys sorted (an index) to find rows fast.
      </Label>
      <Label x={60} y={250} anchor="start" size="sm" weight={650} tone="success" show={s === 4}>
        auto-increment
      </Label>
      <Cells x={60} y={335} values={seq} keys={seq} cell={104} indices={false} mono highlight={{ 4: 'success' }} show={s === 4} />
      <Label x={640} y={335} anchor="start" size="sm" tone="success" show={s === 4}>
        new key: at the end
      </Label>
      <Label x={60} y={465} anchor="start" size="sm" weight={650} tone="warning" show={s === 4}>
        random UUID
      </Label>
      <Cells x={60} y={550} values={rnd} keys={rnd} cell={104} indices={false} mono highlight={{ 3: 'warning' }} show={s === 4} />
      <Label x={60} y={645} anchor="start" size="sm" tone="warning" wrap={880} show={s === 4}>
        new key: lands in the middle, so the index keeps rearranging
      </Label>

      {/* step 5-6: trade-offs */}
      <Table x={130} y={200} columns={['', 'auto-increment', 'UUID']} colW={[240, 250, 250]} rowH={56} rows={TRADE} highlightCols={{ 1: 'success', 2: 'info' }} show={s >= 5} />
      <Label x={500} y={540} size="sm" weight={650} tone="accent" wrap={880} show={s >= 6}>
        default: auto-increment
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={880} show={s >= 6}>
        UUID when ids are made in many places or must not be guessed
      </Label>
      <Label x={500} y={650} size="sm" tone="muted" wrap={880} show={s >= 6}>
        time-ordered UUIDs land near the end, like a counter
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A counter or a random id',
  steps: [
    { caption: 'An **identity column** gets its value automatically. Behind it sits a **sequence**: a counter stored in the database that hands out the next number.', duration: 7500 },
    { caption: 'Each insert asks the sequence for a number. Asha gets 1, Ben 2, Chen 3, and the counter now says 4. This is called **auto-increment**.' },
    {
      caption: 'An insert takes number 4, then fails a rule. The counter **never goes back**, so Eli gets **5**. Gaps in ids are normal; never rely on them being continuous.',
      duration: 9000,
      checkpoint: {
        prompt: 'The insert that took id 4 fails. What id does the next row, Eli, get?',
        options: ['4', '5', 'an error'],
        answer: 1,
        explanation: 'A sequence never hands a number back, even if the insert that took it fails. So 4 is skipped and Eli gets 5.',
      },
    },
    { caption: 'The other option is a **UUID**, a universally unique identifier: a 128-bit random value. It is so random that two never collide in practice, so the app or another server can create one without asking the database.', duration: 9500 },
    { caption: 'The database keeps primary keys **sorted** in an index to find rows fast. A counter id always goes at the **end**. A random UUID lands in the **middle**, so the index keeps rearranging and inserts slow down.', duration: 10000 },
    { caption: 'Side by side: auto-increment ids are small, ordered and readable, but guessable and made by one counter. UUIDs can be made anywhere and cannot be guessed, but they are large and scatter.', duration: 9000 },
    { caption: 'Rule of thumb: **auto-increment by default**. Pick UUIDs when ids are created in many places or appear in URLs that must not be guessed. Time-ordered UUIDs avoid the scattering.', duration: 8500 },
  ],
  Scene,
});
