'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: each email keeps one tone (ana = accent, ben = info, cy = muted); success = kept, danger = dropped / wrong.
const QUERY = `SELECT email, COUNT(*) AS times
FROM users
GROUP BY email
HAVING COUNT(*) > 1
ORDER BY times DESC;`;
const WRONG = `SELECT email, COUNT(*) AS times
FROM users
WHERE COUNT(*) > 1
GROUP BY email;`;

const USERS = [
  [1, 'ana@x.com'],
  [2, 'ben@x.com'],
  [3, 'ana@x.com'],
  [4, 'cy@x.com'],
  [5, 'ben@x.com'],
  [6, 'ana@x.com'],
] as const;
const GROUPS: { email: string; ids: number[]; tone: Tone }[] = [
  { email: 'ana@x.com', ids: [1, 3, 6], tone: 'accent' },
  { email: 'ben@x.com', ids: [2, 5], tone: 'info' },
  { email: 'cy@x.com', ids: [4], tone: 'muted' },
];
const groupOf = (email: string) => GROUPS.findIndex((g) => g.email === email);

const TY = 385;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const GX = 480;
const groupY = (g: number) => 430 + g * 115;
const chipX = (n: number) => GX - 75 + n * 62;
/** User row → its place inside its group. */
const CHIP: Point[] = USERS.map(([id, email]) => {
  const g = groupOf(email);
  return [chipX(GROUPS[g]!.ids.indexOf(id)), groupY(g)];
});
const ROUTE: Point[][] = USERS.map((_, i) => [[230, rowY(i)], CHIP[i]!]);
const RX = 690;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const showGroups = c.during(1, 4) || s === 6;
  /** How many users are already inside a group. */
  const placed = c.pick({ 0: 0, 1: 1, 2: 6 });
  const tint: Record<number, Tone> = {};
  if (c.at(1) && s !== 5) for (let i = 0; i < placed; i++) tint[i] = GROUPS[groupOf(USERS[i]![1])]!.tone;

  return (
    <>
      <SceneTitle>Emails that appear more than once</SceneTitle>
      <CodeBlock x={40} y={92} w={620} lineH={40} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3], 3: [1], 4: [4], 6: [5] })} show={s !== 5} />
      <CodeBlock x={40} y={92} w={620} lineH={40} lang="sql" code={WRONG} focus highlight={[3]} highlightTone="danger" show={s === 5} title="wrong place for the test" />

      <Table label="users" columns={['id', 'email']} rows={USERS.map((u) => [u[0], u[1]])} x={40} y={TY} rowH={RH} colW={[60, 190]} highlightRows={tint} />

      {GROUPS.map((g, i) => {
        const dropped = i === 2 && (s === 4 || s === 6);
        const isShown = showGroups && (c.at(2) || i === 0);
        return (
          <Box key={g.email} x={GX} y={groupY(i)} w={230} h={66} tag={g.email} tone={dropped ? 'danger' : g.tone} show={isShown} opacity={s === 6 && dropped ? 0.35 : 1} />
        );
      })}
      {USERS.map(([id, email], i) => {
        const tone = GROUPS[groupOf(email)]!.tone;
        const moving = (s === 1 && i === 0) || (s === 2 && i > 0);
        return (
          <Box key={id} x={CHIP[i]![0]} y={CHIP[i]![1]} w={48} h={42} label={String(id)} mono labelSize="sm" tone={tone} fill="soft" show={showGroups && i < placed} delay={moving ? 1.1 + (s === 2 ? i * 0.35 : 0) : 0} opacity={s === 6 && email === 'cy@x.com' ? 0.35 : 1} />
        );
      })}
      {s === 1 && <Travel path={ROUTE[0]!} label="1" tone="accent" delay={0.4} duration={0.8} absorb />}
      {s === 2 && USERS.slice(1).map(([id, email], n) => <Travel key={id} path={ROUTE[n + 1]!} label={String(id)} tone={GROUPS[groupOf(email)]!.tone} delay={0.4 + (n + 1) * 0.35} duration={0.8} absorb />)}

      {GROUPS.map((g, i) => (
        <Label key={g.email} x={GX + 140} y={groupY(i)} anchor="start" size="md" mono weight={700} tone={s === 4 && i === 2 ? 'danger' : g.tone} show={c.during(3, 4)} delay={s === 3 ? 0.4 + i * 0.4 : 0}>
          {s === 4 ? `${g.ids.length} > 1: ${g.ids.length > 1 ? 'keep' : 'drop'}` : `COUNT(*) = ${g.ids.length}`}
        </Label>
      ))}

      <Label x={350} y={rowY(2)} anchor="start" size="sm" tone="muted" wrap={560} show={s === 0}>
        Goal: each repeated email once, with how many times it appears
      </Label>
      <Label x={350} y={groupY(1) - 40} anchor="start" size="sm" weight={650} tone="danger" wrap={560} show={s === 5} delay={0.5}>
        ERROR: aggregate functions are not allowed in WHERE
      </Label>
      <Label x={350} y={groupY(1) + 60} anchor="start" size="sm" tone="muted" wrap={560} show={s === 5} delay={1}>
        WHERE checks single rows. A single row has no count yet.
      </Label>

      {s === 6 && GROUPS.slice(0, 2).map((g, i) => <Travel key={g.email} path={[[GX + 115, groupY(i)], [RX + 70, rowY(i)]]} label={String(g.ids.length)} tone="success" delay={0.3 + i * 0.25} duration={0.8} absorb />)}
      <Table label="result" columns={['email', 'times']} rows={GROUPS.slice(0, 2).map((g) => [g.email, g.ids.length])} x={RX} y={TY} rowH={RH} colW={[175, 95]} highlightRows={{ 0: 'success', 1: 'success' }} show={s === 6} delay={1.2} />
    </>
  );
}

export default defineChapter({
  title: 'Find duplicate emails and how often they appear',
  steps: [
    { caption: 'Six user rows, but some emails were entered more than once. We want every **repeated email** and the number of times it appears.' },
    { caption: '`GROUP BY email` makes one group for each different email. The first row starts the group for `ana@x.com`.' },
    { caption: 'Every other row goes to the group with the same email. Six rows become **three groups**.' },
    { caption: '`COUNT(*)` counts the rows in each group: three, two and one.' },
    { caption: '`HAVING` tests a whole group. It keeps groups with a count above 1, so `cy@x.com` is dropped.' },
    {
      caption: 'The trap is writing the test in `WHERE`. That fails, because `WHERE` checks single rows **before** they are grouped. A test on a count belongs in `HAVING`.',
      duration: 10500,
      checkpoint: {
        prompt: 'Could we write `WHERE COUNT(*) > 1` before `GROUP BY` instead?',
        options: ['Yes, it gives the same result', 'No, the database reports an error'],
        answer: 1,
        explanation: 'WHERE runs before the groups exist, so there is nothing to count yet.',
      },
    },
    { caption: 'The final result has two repeated emails, the most repeated first. Say it as: *group by email, count, and keep the groups with more than one row*.', duration: 9000 },
  ],
  Scene,
});
