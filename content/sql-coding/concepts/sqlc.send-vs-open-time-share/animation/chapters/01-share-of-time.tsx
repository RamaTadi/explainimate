'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: send = info, open = accent, chat / trap = danger, age groups are plain rows of the totals table.
const QUERY = `SELECT u.age_group,
  ROUND(100.0 * SUM(CASE WHEN a.kind = 'send'
    THEN a.mins ELSE 0 END) / SUM(a.mins), 1) AS send_pct,
  ROUND(100.0 * SUM(CASE WHEN a.kind = 'open'
    THEN a.mins ELSE 0 END) / SUM(a.mins), 1) AS open_pct
FROM activity a JOIN users u ON u.id = a.user_id
WHERE a.kind IN ('send', 'open')
GROUP BY u.age_group
ORDER BY u.age_group;`;

type Act = readonly [key: string, user: number, kind: string, mins: number];
const LOG: Act[] = [
  ['r1', 1, 'send', 6],
  ['r2', 1, 'chat', 8],
  ['r3', 2, 'open', 9],
  ['r4', 3, 'open', 2],
  ['r5', 2, 'send', 3],
  ['r6', 3, 'send', 2],
  ['r7', 2, 'chat', 4],
];
const pick = (keys: string[]) => keys.map((k) => LOG.find((r) => r[0] === k)!);
const GROUPED = pick(['r1', 'r4', 'r6', 'r3', 'r5']);
const AGE = ['', '18-24', '25-34', '18-24'];
const GROUPS = ['18-24', '25-34'];
const SUMS = [
  ['8', '2', '10'],
  ['3', '9', '12'],
];
const PCT = [
  ['80.0', '20.0'],
  ['25.0', '75.0'],
];

const TX = 40;
const TY = 402;
const RH = 41;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const AX = TX + 300;
const RX = 520;
const SUM_X = [RX + 120, RX + 210, RX + 300];
const PY = TY + RH * 5;
const pctY = (i: number) => PY + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = s <= 2 ? LOG : GROUPED;
  const tint: Record<number, Tone> = {};
  rows.forEach((r, i) => {
    if (s === 2 && r[2] === 'chat') tint[i] = 'danger';
    if (s === 4 && r[2] === 'send') tint[i] = 'info';
    if (s === 5 && r[2] === 'open') tint[i] = 'accent';
  });
  const dim = s === 4 ? [1, 3] : s === 5 ? [0, 2, 4] : [];
  const kind = s === 4 ? 'send' : 'open';

  return (
    <>
      <SceneTitle>Time sending vs opening photo messages</SceneTitle>
      <CodeBlock x={40} y={86} w={900} lineH={28} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [6], 2: [7], 3: [8], 4: [2, 3], 5: [4, 5], 6: [3, 5], 7: [7], 8: [1, 9] })} highlightTone={s === 7 ? 'danger' : 'accent'} />

      <Table label={s <= 1 ? 'activity a' : s === 2 ? 'activity with age group' : 'send and open only'} columns={['user_id', 'kind', 'mins', ...(s >= 1 ? ['age_group'] : [])]} rows={rows.map((r) => [r[1], r[2], r[3], ...(s >= 2 ? [AGE[r[1]]!] : [])])} rowKeys={rows.map((r) => r[0])} x={TX} y={TY} rowH={RH} colW={[110, 90, 85, 130]} highlightRows={tint} dimRows={dim} />
      {LOG.map((r, i) => (
        <Label key={r[0]} x={AX - 1} y={rowY(i)} anchor="start" size="sm" mono show={s === 1} delay={1.1 + i * 0.12}>
          {AGE[r[1]]!}
        </Label>
      ))}

      <Table label="users u" columns={['id', 'age_group']} rows={[[1, '18-24'], [2, '25-34'], [3, '18-24']]} x={640} y={TY} rowH={RH} colW={[70, 140]} show={s <= 1} />
      {s === 1 && LOG.map((r, i) => <Travel key={r[0]} path={[[740, rowY(r[1] - 1)], [AX + 40, rowY(i)]]} label={AGE[r[1]]!} tone="success" delay={0.2 + i * 0.12} duration={0.9} absorb />)}

      <Table label="minutes per age group" columns={['age_group', 'send', 'open', 'total']} rows={GROUPS.map((g) => [g, '', '', ''])} x={RX} y={TY} rowH={RH} colW={[130, 90, 90, 90]} highlightCols={s === 7 ? { 3: 'danger' } : {}} show={s >= 4 && s !== 8} />
      {GROUPS.map((g, i) =>
        SUMS[i]!.map((v, k) => (
          <Label key={`${g}-${k}-${s === 7 ? 't' : ''}`} x={SUM_X[k]! + 24} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={s === 7 && k === 2 ? 'danger' : k === 0 ? 'info' : k === 1 ? 'accent' : 'ink'} show={s !== 8 && s >= (k === 0 ? 4 : 5)} delay={s === 4 ? 1.4 + i * 0.2 : s === 5 && k > 0 ? (k === 1 ? 1.4 : 2) + i * 0.2 : 0}>
            {s === 7 && k === 2 ? ['18', '16'][i]! : v}
          </Label>
        )),
      )}
      {c.during(4, 5) &&
        rows.map((r, i) => (r[2] !== kind ? null : <Travel key={`${s}-${r[0]}`} path={[[TX + 225, rowY(i)], [SUM_X[s - 4]! + 35, rowY(GROUPS.indexOf(AGE[r[1]]!))]]} label={String(r[3])} tone={s === 4 ? 'info' : 'accent'} delay={0.3 + i * 0.1} duration={1} absorb />))}

      <Table label={s === 8 ? 'result' : s === 7 ? 'wrong percentages' : 'percentages'} columns={['age_group', 'send_pct', 'open_pct']} rows={GROUPS.map((g) => [g, '', ''])} x={RX} y={s === 8 ? TY : PY} rowH={RH} colW={[130, 130, 130]} show={s >= 6} key={s === 8 ? 'final' : 'mid'} />
      {GROUPS.map((g, i) =>
        [0, 1].map((k) => (
          <Label key={`${g}-p${k}-${s}`} x={RX + 144 + k * 130} y={s === 8 ? rowY(i) : pctY(i)} anchor="start" size="sm" mono weight={700} tone={s === 7 ? 'danger' : 'ink'} show={s >= 6} delay={s === 8 ? 0 : 0.6 + i * 0.5}>
            {s === 7 ? [['44.4', '11.1'], ['18.8', '56.3']][i]![k]! : PCT[i]![k]!}
          </Label>
        )),
      )}

      <Label x={RX} y={rowY(2)} anchor="start" size="sm" weight={650} tone="danger" wrap={440} show={s === 2} delay={0.6}>
        Chat is neither sending nor opening
      </Label>
      <Label x={RX} y={rowY(2)} anchor="start" size="sm" tone="muted" wrap={440} show={s === 3}>
        18-24 has three rows, 25-34 has two
      </Label>
      <Label x={RX} y={rowY(3)} anchor="start" size="sm" weight={650} tone="success" wrap={440} show={s === 8}>
        Each row adds up to 100
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two conditional sums over one total',
  steps: [
    { caption: 'The app logs minutes spent on photo messages and chat. For each age group we want the share of time spent **sending** and **opening** photo messages.' },
    { caption: 'The age is stored in `users`. `JOIN` looks up each user and adds the age group to every activity row.', duration: 7500 },
    { caption: '`WHERE` keeps only `send` and `open`. The two chat rows are removed, because the question compares only those two activities.' },
    { caption: '`GROUP BY` collects the rows of each age group.' },
    { caption: '`CASE` is an if-then-else for one row. Send rows pass on their minutes, all others count as 0. The sums are **8** and **3** send minutes.', duration: 9000 },
    { caption: 'The second `CASE` does the same for open: **2** and **9**. `SUM(a.mins)` adds both kinds together, giving 10 and 12 minutes.', duration: 9000 },
    { caption: 'Now divide each sum by the total. For 18-24, 8 of 10 minutes is **80 percent** sending and 2 of 10 is 20 percent opening.', duration: 8000 },
    {
      caption: 'If chat stays in, the totals grow to 18 and 16. Every percentage is too small, and the two no longer add up to 100.',
      duration: 9500,
      checkpoint: {
        prompt: 'We forget the `WHERE`, so the 8 chat minutes of user 1 stay in. What happens to `send_pct` for 18-24?',
        options: ['It stays at 80.0', 'It gets smaller', 'It gets larger'],
        answer: 1,
        explanation: 'The send minutes stay at 8, but the total grows from 10 to 18. So 8 / 18 is only 44.4 percent.',
      },
    },
    { caption: 'The final result. Say it as: *join the age group, keep the two activities, then divide a conditional sum by the total*.' },
  ],
  Scene,
});
