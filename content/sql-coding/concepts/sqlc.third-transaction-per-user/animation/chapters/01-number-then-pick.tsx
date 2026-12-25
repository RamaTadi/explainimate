'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: user 1 = info, user 2 = warning, accent = the row number, success = kept, danger = wrong answer.
const FIRST_TRY = `SELECT user_id, spend, paid_on
FROM transactions
ORDER BY paid_on
LIMIT 1 OFFSET 2;`;
const QUERY = `SELECT user_id, spend, paid_on
FROM (
  SELECT user_id, spend, paid_on,
    ROW_NUMBER() OVER (
      PARTITION BY user_id ORDER BY paid_on) AS rn
  FROM transactions
) AS numbered
WHERE rn = 3;`;

type Tx = readonly [key: string, user: number, spend: number, day: string, rn: number];
const T: Record<string, Tx> = {
  a: ['a', 1, 50, '2026-01-08', 2],
  b: ['b', 2, 20, '2026-01-03', 1],
  c: ['c', 1, 30, '2026-01-02', 1],
  d: ['d', 1, 90, '2026-01-20', 4],
  e: ['e', 2, 75, '2026-01-09', 2],
  f: ['f', 1, 40, '2026-01-15', 3],
  g: ['g', 2, 10, '2026-01-30', 3],
};
const list = (keys: string) => [...keys].map((k) => T[k]!);
const STORED = list('abcdefg');
const BY_DATE = list('cbaefdg');
const PARTED = list('acdfbeg');
const SORTED = list('cafdbeg');

const TX = 40;
const TY = 400;
const RH = 41;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const RX = 590;
const TO_RESULT: Point[][] = [
  [[TX + 200, rowY(2)], [RX + 180, rowY(0)]],
  [[TX + 200, rowY(6)], [RX + 180, rowY(1)]],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = c.pick({ 0: STORED, 1: BY_DATE, 2: PARTED, 3: SORTED });
  const numbered = c.pick({ 0: 0, 4: 4, 5: 7 });
  const tint: Record<number, Tone> = {};
  rows.forEach((r, i) => {
    if (s === 1 && i === 2) tint[i] = 'danger';
    if (s >= 2 && s <= 5) tint[i] = r[1] === 1 ? 'info' : 'warning';
    if (s >= 6 && r[4] === 3) tint[i] = 'success';
  });
  const note = c.pick<string>({
    0: 'Goal: the third transaction of each user, by date',
    1: '',
    2: 'PARTITION BY user_id: one group per user',
    3: 'ORDER BY paid_on: oldest first, inside each group',
    4: 'Number the rows: 1, 2, 3, 4',
    5: 'New user, so the numbers start again at 1',
    6: '',
  });

  return (
    <>
      <SceneTitle>The third transaction of each user</SceneTitle>
      <CodeBlock x={40} y={86} w={520} lineH={36} lang="sql" title="first try" code={FIRST_TRY} highlight={[3, 4]} highlightTone="danger" show={s === 1} />
      <CodeBlock x={40} y={86} w={810} lineH={30} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 2: [5], 4: [4], 6: [8], 7: [1, 8] })} show={s !== 1} />

      <Table
        label={s < 4 ? 'transactions' : 'numbered'}
        columns={s < 4 ? ['user_id', 'spend', 'paid_on'] : ['user_id', 'spend', 'paid_on', 'rn']}
        rows={rows.map((r) => (s < 4 ? [r[1], r[2], r[3]] : [r[1], r[2], r[3], '']))}
        rowKeys={rows.map((r) => r[0])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={s < 4 ? [110, 90, 175] : [110, 90, 175, 60]}
        highlightRows={tint}
        dimRows={s >= 6 ? [0, 1, 3, 4, 5] : []}
      />
      {SORTED.map((r, i) => (
        <Label key={r[0]} x={TX + 389} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={s >= 6 && r[4] === 3 ? 'success' : 'accent'} show={i < numbered} delay={s === 4 ? 0.5 + i * 0.45 : s === 5 ? 0.4 + (i - 4) * 0.45 : 0} opacity={s >= 6 && r[4] !== 3 ? 0.3 : 1}>
          {String(r[4])}
        </Label>
      ))}

      <Label x={520} y={rowY(2)} anchor="start" size="sm" weight={650} tone="accent" wrap={440} show={note !== ''}>
        {note}
      </Label>
      <Label x={450} y={rowY(2)} anchor="start" size="sm" weight={650} tone="danger" wrap={510} show={s === 1} delay={0.9}>
        {"Third row of the whole table.\nOne row only, and it is user 1's second transaction."}
      </Label>

      <Table
        label="result"
        columns={['user_id', 'spend', 'paid_on']}
        rows={[[1, 40, '2026-01-15'], [2, 10, '2026-01-30']]}
        x={RX}
        y={TY}
        rowH={RH}
        colW={[110, 90, 175]}
        highlightRows={{ 0: 'success', 1: 'success' }}
        show={s === 7}
        delay={1.1}
      />
      {s === 7 && TO_RESULT.map((p, i) => <Travel key={i} path={p} label={i === 0 ? 'user 1: 40' : 'user 2: 10'} tone="success" delay={0.1 + i * 0.2} duration={1} absorb />)}
      <Label x={520} y={rowY(2)} anchor="start" size="sm" weight={650} tone="success" show={s === 6} delay={0.4}>
        rn = 3: kept, one per user
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Number the rows per user, then pick 3',
  steps: [
    { caption: 'Seven payments from two users, stored in no special order. We want the **third payment of each user**, counted by date.' },
    { caption: 'A first try sorts by date and skips two rows with `OFFSET 2`. That finds the third row of the **whole table**, not of each user.', duration: 9000 },
    { caption: 'So treat each user separately. `PARTITION BY user_id` splits the rows into one group per user.' },
    { caption: '`ORDER BY paid_on` sorts each group from the oldest payment to the newest.' },
    { caption: '`ROW_NUMBER` now gives each row its position: 1, 2, 3, 4 for user 1.' },
    {
      caption: 'User 2 is a new group, so the numbering **starts again at 1**.',
      checkpoint: {
        prompt: 'User 1 received the numbers 1 to 4. Which number does the first payment of user 2 get?',
        options: ['5', '1', '2'],
        answer: 1,
        explanation: 'PARTITION BY restarts the numbering for every user.',
      },
    },
    { caption: 'The outer query keeps `rn = 3`. It must be an outer query because `WHERE` runs before the row numbers exist.', duration: 8000 },
    { caption: 'One row per user. Say it as: *number each user\'s transactions by date with ROW_NUMBER, then keep number 3*.', duration: 7500 },
  ],
  Scene,
});
