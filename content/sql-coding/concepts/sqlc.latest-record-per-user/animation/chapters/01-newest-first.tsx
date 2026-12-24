'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: user 1 = info, user 2 = warning, user 3 = accent, success = kept, danger = the wrong first try.
const FIRST_TRY = `SELECT user_id, MAX(action), MAX(logged_at)
FROM user_logs
GROUP BY user_id;`;
const QUERY = `SELECT user_id, action, logged_at
FROM (
  SELECT *, ROW_NUMBER() OVER (
      PARTITION BY user_id
      ORDER BY logged_at DESC, log_id DESC) AS rn
  FROM user_logs
) AS numbered
WHERE rn = 1
ORDER BY user_id;`;

type Log = readonly [id: number, user: number, action: string, at: string];
const STORED: Log[] = [
  [1, 1, 'login', '03-01 09:00'],
  [2, 2, 'upload', '03-01 10:15'],
  [3, 1, 'view', '03-02 14:30'],
  [4, 2, 'login', '03-03 08:00'],
  [5, 3, 'login', '03-03 11:20'],
  [6, 1, 'logout', '03-04 16:45'],
];
const byId = (ids: number[]) => ids.map((i) => STORED[i - 1]!);
const PARTED = byId([1, 3, 6, 2, 4, 5]);
const SORTED = byId([6, 3, 1, 4, 2, 5]);
const RN = [1, 2, 3, 1, 2, 1];
const KEPT = [0, 3, 5];
const TONE: Record<number, Tone> = { 1: 'info', 2: 'warning', 3: 'accent' };

const TX = 40;
const TY = 420;
const RH = 41;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const RX = 605;
const TO_MIX: Point[][] = [
  [[TX + 250, rowY(2)], [RX + 145, rowY(0)]],
  [[TX + 390, rowY(5)], [RX + 295, rowY(0)]],
];
const TO_RESULT: Point[][] = KEPT.map((r, i) => [[TX + 300, rowY(r)], [RX + 160, rowY(i)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = s <= 1 ? STORED : s === 2 ? PARTED : SORTED;
  const numbered = c.at(4);
  const tint: Record<number, Tone> = {};
  rows.forEach((r, i) => {
    if (s === 1 && (i === 2 || i === 5)) tint[i] = 'danger';
    if (c.during(2, 4)) tint[i] = TONE[r[1]]!;
    if (s >= 5 && KEPT.includes(i)) tint[i] = 'success';
  });
  return (
    <>
      <SceneTitle>The latest log row of each user</SceneTitle>
      <CodeBlock x={40} y={90} w={700} lineH={38} lang="sql" title="first try" code={FIRST_TRY} highlight={[1]} highlightTone="danger" show={s === 1} />
      <CodeBlock x={40} y={90} w={740} lineH={29} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 2: [4], 3: [5], 4: [3], 5: [8], 6: [1, 9] })} show={s !== 1} />

      <Table
        label={numbered ? 'numbered' : 'user_logs'}
        columns={numbered ? ['log_id', 'user_id', 'action', 'logged_at', 'rn'] : ['log_id', 'user_id', 'action', 'logged_at']}
        rows={rows.map((r) => (numbered ? [...r, ''] : r))}
        rowKeys={rows.map((r) => r[0])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={numbered ? [95, 105, 105, 180, 55] : [95, 105, 105, 180]}
        highlightRows={tint}
        dimRows={s >= 5 ? [1, 2, 4] : s === 1 ? [1, 3, 4] : []}
      />
      {RN.map((n, i) => (
        <Label key={i} x={TX + 499} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={s >= 5 && n === 1 ? 'success' : 'ink'} show={numbered} delay={s === 4 ? 0.3 + i * 0.4 : 0} opacity={s >= 5 && n !== 1 ? 0.3 : 1}>
          {String(n)}
        </Label>
      ))}

      <Label x={RX} y={rowY(1)} anchor="start" size="sm" tone="muted" wrap={360} show={s === 0}>
        Goal: one complete row per user, the most recent one
      </Label>
      <Table label="answer for user 1" columns={['user', 'action', 'logged_at']} rows={[[1, '', '']]} x={RX} y={TY} rowH={RH} colW={[75, 105, 180]} highlightRows={{ 0: 'danger' }} show={s === 1} />
      <Label x={RX + 89} y={rowY(0)} anchor="start" size="sm" mono show={s === 1} delay={1.3}>
        view
      </Label>
      <Label x={RX + 194} y={rowY(0)} anchor="start" size="sm" mono show={s === 1} delay={2.1}>
        03-04 16:45
      </Label>
      {s === 1 && (
        <>
          <Travel path={TO_MIX[0]!} label="view" tone="danger" delay={0.3} duration={1} absorb />
          <Travel path={TO_MIX[1]!} label="03-04 16:45" tone="danger" delay={1.1} duration={1} absorb />
        </>
      )}
      <Label x={RX} y={rowY(2)} anchor="start" size="sm" weight={650} tone="danger" wrap={370} show={s === 1} delay={2.5}>
        Parts of two different rows. This event never happened.
      </Label>
      {(
        [
          [2, 'One group per user'],
          [3, 'Newest first inside each group. log_id decides only if two times are equal.'],
          [4, 'The newest row always gets 1'],
          [5, 'rn = 1: one whole row per user'],
        ] as const
      ).map(([at, text]) => (
        <Label key={at} x={RX} y={rowY(1)} anchor="start" size="sm" weight={650} tone={at === 5 ? 'success' : 'accent'} wrap={370} show={s === at} delay={0.4}>
          {text}
        </Label>
      ))}

      <Table label="result" columns={['user', 'action', 'logged_at']} rows={KEPT.map((k) => [SORTED[k]![1], SORTED[k]![2], SORTED[k]![3]])} x={RX} y={TY} rowH={RH} colW={[75, 105, 180]} highlightRows={{ 0: 'success', 1: 'success', 2: 'success' }} show={s === 6} delay={1.1} stagger={0.2} />
      {s === 6 && TO_RESULT.map((p, i) => <Travel key={i} path={p} label={SORTED[KEPT[i]!]![2]} tone="success" delay={0.1 + i * 0.2} duration={1} absorb />)}
    </>
  );
}

export default defineChapter({
  title: 'Newest row first, then keep number 1',
  steps: [
    { caption: 'Six log rows from three users. For each user we want the **most recent row**, complete with its action and time.' },
    { caption: 'A tempting first try takes the `MAX` of each column. Each `MAX` works alone, so user 1 gets the action of one row and the time of another.', duration: 10000 },
    { caption: 'We need to pick a whole row instead. `PARTITION BY user_id` puts the rows of each user in their own group.' },
    { caption: '`ORDER BY logged_at DESC` sorts each group from newest to oldest.' },
    {
      caption: '`ROW_NUMBER` numbers each group from the top, so the newest row of every user gets **1**.',
      duration: 8000,
      checkpoint: {
        prompt: 'The rows are sorted newest first. User 3 has only one log row. Which number does it get?',
        options: ['1', '3', '6'],
        answer: 0,
        explanation: 'The numbering starts again at 1 for every user, so a single row is number 1.',
      },
    },
    { caption: 'The outer query keeps `rn = 1`. All columns now come from the **same row**.' },
    { caption: 'One row per user. Say it as: *number each user\'s rows from newest to oldest and keep number 1*.', duration: 7500 },
  ],
  Scene,
});
