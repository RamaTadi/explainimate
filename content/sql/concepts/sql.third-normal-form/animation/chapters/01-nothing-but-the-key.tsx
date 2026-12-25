'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const WIDE = [
  [1, 'Asha', '411001', 'Pune'],
  [2, 'Ben', 'E1 6AN', 'London'],
  [3, 'Chen', '411001', 'Pune'],
  [4, 'Dana', '78701', 'Austin'],
];
const ELI = [5, 'Eli', '411001', 'Mumbai'];

const NARROW = WIDE.map((r) => [r[0]!, r[1]!, r[2]!]);
const ZIPS = [
  ['411001', 'Pune'],
  ['E1 6AN', 'London'],
  ['78701', 'Austin'],
];

const LESSONS = [
  ['Asha', 'SQL', 'Ravi'],
  ['Ben', 'SQL', 'Ravi'],
  ['Chen', 'SQL', 'Sam'],
  ['Asha', 'Python', 'Mia'],
];
const TUTORS = [
  ['Ravi', 'SQL'],
  ['Sam', 'SQL'],
  ['Mia', 'Python'],
];

const INSERT_BAD = "INSERT INTO customers\nVALUES (5, 'Eli', '411001', 'Mumbai');";
const INSERT_ZIP = "INSERT INTO zips VALUES ('411001', 'Mumbai');";

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const wide = s <= 3;
  const split = c.during(4, 5);
  const bcnf = s >= 6;

  const wideRows = s === 3 ? [...WIDE, ELI] : WIDE;
  const wideTint: Record<number, Tone> = {};
  if (s === 0) [0, 2].forEach((i) => (wideTint[i] = 'accent'));
  if (s === 3) {
    [0, 2].forEach((i) => (wideTint[i] = 'warning'));
    wideTint[4] = 'danger';
  }

  const lessonTint: Record<number, Tone> = s === 6 ? { 0: 'accent', 1: 'accent' } : {};

  return (
    <>
      <SceneTitle sub="every non-key column depends on the key, and nothing but the key">Third normal form</SceneTitle>

      {/* steps 0-3: the wide table and its dependencies */}
      <Table
        x={40}
        y={200}
        label="customers (stored table)"
        columns={['id', 'name', 'zip', 'city']}
        colW={[60, 100, 130, 130]}
        rows={wideRows}
        rowKeys={wideRows.map((r) => r[0] as number)}
        highlightRows={wideTint}
        highlightCols={s === 2 ? { 2: 'accent', 3: 'accent' } : s === 1 ? { 0: 'info' } : {}}
        show={wide}
      />

      <Box x={600} y={310} w={110} h={64} label="id" mono labelSize="sm" tone="info" fill="soft" show={c.during(1, 3)} />
      <Box x={850} y={230} w={140} h={64} label="name" mono labelSize="sm" show={c.during(1, 3)} delay={0.2} />
      <Box x={850} y={370} w={140} h={64} label="zip" mono labelSize="sm" tone={s === 2 ? 'accent' : 'ink'} show={c.during(1, 3)} delay={0.3} />
      <Arrow from={[657, 295]} to={[778, 243]} tone="info" show={c.during(1, 3)} delay={0.2} />
      <Arrow from={[657, 325]} to={[778, 362]} tone="info" show={c.during(1, 3)} delay={0.3} />
      <Label x={600} y={380} size="xs" tone="info" show={c.during(1, 3)} delay={0.3}>
        the key
      </Label>
      <Box x={850} y={520} w={140} h={64} label="city" mono labelSize="sm" tone="accent" fill="soft" glow={s === 2} show={c.during(2, 3)} />
      <Arrow from={[850, 404]} to={[850, 486]} tone="accent" show={c.during(2, 3)} delay={0.2} />
      <Label x={770} y={445} anchor="end" size="sm" tone="accent" weight={620} show={c.during(2, 3)} delay={0.3}>
        zip decides city
      </Label>
      <Label x={40} y={540} anchor="start" size="sm" tone="muted" wrap={520} show={c.during(2, 2)}>
        id → zip → city: the key decides city only through zip
      </Label>

      <CodeBlock x={40} y={560} w={720} lineH={38} lang="sql" code={INSERT_BAD} highlight={[2]} highlightTone="danger" show={s === 3} />
      <Label x={40} y={700} anchor="start" size="sm" tone="danger" weight={620} wrap={900} show={s === 3}>
        accepted: zip 411001 is now both Pune and Mumbai
      </Label>

      {/* steps 4-5: the split */}
      <Table
        x={40}
        y={230}
        label="customers (stored table)"
        columns={['id', 'name', 'zip']}
        colW={[60, 100, 130]}
        rows={NARROW}
        rowKeys={NARROW.map((r) => r[0] as number)}
        highlightCols={{ 2: 'info' }}
        show={split}
      />
      <Arrow from={[340, 330]} to={[540, 330]} tone="info" label="zip" show={split} delay={0.3} />
      <Table
        x={560}
        y={230}
        label="zips (stored table)"
        columns={['zip (key)', 'city']}
        colW={[160, 130]}
        rows={ZIPS}
        rowKeys={ZIPS.map((r) => r[0]!)}
        highlightRows={{ 0: 'success' }}
        show={split}
        delay={0.3}
      />
      <Label x={560} y={470} anchor="start" size="sm" tone="success" weight={620} wrap={400} show={s === 4}>
        411001 is Pune: stored once
      </Label>
      <CodeBlock x={40} y={500} w={920} lineH={38} lang="sql" code={INSERT_ZIP} highlight={[1]} highlightTone="danger" show={s === 5} />
      <Label x={40} y={600} anchor="start" size="xs" mono tone="danger" wrap={920} show={s === 5}>
        {'ERROR: duplicate key value violates unique constraint "zips_pkey"'}
      </Label>
      <Label x={40} y={660} anchor="start" size="sm" tone="success" wrap={920} show={s === 5}>
        one zip, one row, one city: the contradiction can no longer be stored
      </Label>

      {/* steps 6-7: BCNF */}
      <Table
        x={40}
        y={230}
        label={s === 6 ? 'lessons (key: student + course)' : 'lessons (stored table)'}
        columns={s === 6 ? ['student', 'course', 'tutor'] : ['student', 'tutor']}
        colW={s === 6 ? [130, 120, 120] : [130, 120]}
        rows={s === 6 ? LESSONS : LESSONS.map((r) => [r[0]!, r[2]!])}
        rowKeys={LESSONS.map((r) => `${r[0]}-${r[1]}`)}
        highlightRows={lessonTint}
        highlightCols={s === 6 ? { 2: 'accent' } : {}}
        show={bcnf}
      />
      <Box x={570} y={290} w={140} h={64} label="tutor" mono labelSize="sm" tone="accent" fill="soft" show={s === 6} />
      <Box x={840} y={290} w={140} h={64} label="course" mono labelSize="sm" show={s === 6} delay={0.2} />
      <Arrow from={[642, 290]} to={[768, 290]} tone="accent" show={s === 6} delay={0.2} />
      <Label x={500} y={380} anchor="start" size="sm" tone="muted" wrap={460} show={s === 6} delay={0.3}>
        each tutor teaches one course, but tutor is not a key, so &quot;Ravi teaches SQL&quot; repeats
      </Label>
      <Label x={40} y={560} anchor="start" size="sm" tone="accent" weight={620} wrap={920} show={s === 6}>
        BCNF: every column that decides another must be a key
      </Label>
      <Table
        x={560}
        y={230}
        label="tutors (stored table)"
        columns={['tutor (key)', 'course']}
        colW={[170, 130]}
        rows={TUTORS}
        rowKeys={TUTORS.map((r) => r[0]!)}
        highlightRows={{ 0: 'success' }}
        show={s === 7}
        delay={0.2}
      />
      <Label x={40} y={560} anchor="start" size="sm" tone="success" weight={620} wrap={920} show={s === 7}>
        3NF: no non-key column decides another column
      </Label>
      <Label x={40} y={610} anchor="start" size="sm" tone="success" weight={620} wrap={920} show={s === 7}>
        BCNF: anything that decides another column is a key
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Nothing but the key',
  steps: [
    { caption: '`customers` stores a zip and a city for each customer. Asha and Chen both live in zip 411001, so the fact "411001 is Pune" is written **twice**.' },
    { caption: 'The key `id` **decides** `name` and `zip`: know the id and you know exactly one name and one zip. Database books call this a **dependency**, written `id → zip`.', duration: 8000 },
    { caption: 'But `city` is not a fact about the customer. It is a fact about the **zip**: 411001 is always Pune. The key decides city only through zip, `id → zip → city`. That is a **transitive dependency**.', duration: 9500 },
    {
      caption: 'So the database cannot protect that fact. The new row is **accepted**, and the table now says 411001 is both Pune and Mumbai. Every copy of a fact is a chance to disagree.',
      duration: 8500,
      checkpoint: {
        prompt: "Zip 411001 is Pune in two rows. What happens to INSERT INTO customers VALUES (5, 'Eli', '411001', 'Mumbai');?",
        options: ['Rejected: 411001 is already Pune', 'Accepted: the table now has two cities for 411001', 'Accepted, and city is corrected to Pune'],
        answer: 1,
        explanation: 'Nothing in customers says that a zip has one city. Each row stores its own copy, so a contradicting copy goes straight in.',
      },
    },
    { caption: '**Third normal form (3NF)**: every non-key column depends on the key, the whole key, and **nothing but the key**. `city` breaks that, so the zip-to-city fact moves into its own table, `zips`, keyed by `zip`.', duration: 10000 },
    { caption: 'Now Pune is stored once. `zip` is the key of `zips`, so a second city for 411001 is **rejected**. A join on `zip` (its own lesson) brings the city back whenever a query needs it.', duration: 9000 },
    { caption: '**BCNF** (Boyce-Codd normal form) is a slightly stricter 3NF: **every column that decides another must be a key**. Here the key is student plus course, and each tutor teaches one course, so `tutor` decides `course` without being a key.', duration: 11000 },
    { caption: 'Split it the same way: `tutors(tutor, course)` stores "Ravi teaches SQL" once. Interview line: 3NF means every non-key column depends on the key and nothing but the key; BCNF says anything that decides a column must be a key.', duration: 10000 },
  ],
  Scene,
});
