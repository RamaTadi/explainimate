'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: CHURN = danger, NEW = info, RESURRECT = accent, EXISTING = success.
const QUERY = `SELECT COALESCE(a.name, p.name) AS name,
  CASE WHEN p.name IS NULL THEN 'CHURN'
    WHEN a.name IS NULL THEN 'NEW'
    WHEN a.status = 'CHURN' THEN 'RESURRECT'
    ELSE 'EXISTING' END AS new_status
FROM advertiser a
FULL OUTER JOIN payments_today p ON p.name = a.name
ORDER BY name;`;

const OLD = [
  ['Ana', 'EXISTING'],
  ['Ben', 'NEW'],
  ['Cara', 'CHURN'],
  ['Dev', 'CHURN'],
] as const;
const PAID = [
  ['Ana', 50],
  ['Cara', 30],
  ['Eli', 20],
] as const;
const JOINED = [
  ['Ana', 'EXISTING', 'Ana'],
  ['Ben', 'NEW', null],
  ['Cara', 'CHURN', 'Cara'],
  ['Dev', 'CHURN', null],
  [null, null, 'Eli'],
] as const;
const NAMES = ['Ana', 'Ben', 'Cara', 'Dev', 'Eli'];
const NEW: readonly (readonly [label: string, tone: Tone, step: number])[] = [
  ['EXISTING', 'success', 6],
  ['CHURN', 'danger', 3],
  ['RESURRECT', 'accent', 5],
  ['CHURN', 'danger', 3],
  ['NEW', 'info', 4],
];

const TX = 40;
const TY = 406;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const PX = 480;
const NX = TX + 360;
const RX = 640;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const joined = c.during(2, 7);
  const tint: Record<number, Tone> = {};
  if (c.during(3, 6)) NEW.forEach((n, i) => n[2] === s && (tint[i] = n[1]));
  if (s === 2) Object.assign(tint, { 1: 'warning', 3: 'warning', 4: 'warning' });
  if (s === 7) tint[3] = 'danger';

  return (
    <>
      <SceneTitle>New status for every advertiser</SceneTitle>
      <CodeBlock x={40} y={88} w={830} lineH={31} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [6, 7], 3: [2], 4: [3], 5: [4], 6: [5], 7: [2, 4], 8: [1, 8] })} highlightTone={s === 7 ? 'danger' : 'accent'} />

      <Table label="advertiser a (yesterday)" columns={['name', 'status']} rows={OLD} x={TX} y={TY} rowH={RH} colW={[100, 160]} highlightRows={s === 1 ? { 0: 'success', 2: 'success' } : {}} show={s <= 1} />
      <Table label="payments_today p" columns={['name', 'paid']} rows={PAID} x={PX} y={TY} rowH={RH} colW={[100, 100]} highlightRows={s === 1 ? { 0: 'success', 1: 'success' } : {}} show={s <= 1} />
      <Arrow from={[TX + 260, rowY(0)]} to={[PX, rowY(0)]} tone="success" trim={[4, 6]} show={s === 1} delay={0.4} />
      <Arrow from={[TX + 260, rowY(2)]} to={[PX, rowY(1)]} tone="success" trim={[4, 6]} show={s === 1} delay={0.8} />
      <Label x={PX} y={rowY(4)} anchor="start" size="sm" weight={650} tone="warning" wrap={480} show={s === 1} delay={1.4}>
        Ben, Dev and Eli have no partner
      </Label>

      <Table label="after FULL OUTER JOIN" columns={['a.name', 'a.status', 'p.name', 'new_status']} rows={JOINED.map((r) => [...r, ''])} x={TX} y={TY} rowH={RH} colW={[105, 145, 105, 165]} highlightRows={tint} show={joined} />
      {NEW.map((n, i) => (
        <Label key={NAMES[i]} x={NX + 9} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={n[1]} show={joined && s >= n[2] && !(s === 7 && i === 3)} delay={s === n[2] ? 0.7 : 0}>
          {n[0]}
        </Label>
      ))}
      <Label x={NX + 9} y={rowY(3)} anchor="start" size="sm" mono weight={700} tone="danger" show={s === 7} delay={0.7}>
        RESURRECT
      </Label>

      <Label key={`n${s}`} x={RX} y={rowY(c.pick({ 0: 2, 3: 2, 4: 4, 5: 2, 6: 0, 7: 3 }))} anchor="start" size="sm" weight={650} tone={c.pick<Tone>({ 0: 'warning', 3: 'danger', 4: 'info', 5: 'accent', 6: 'success', 7: 'danger' })} wrap={330} show={joined}>
        {c.pick<string>({ 0: 'NULL marks the side that is missing', 3: 'No payment today: Ben and Dev', 4: 'Paid, but not known before', 5: 'Had churned, and paid again', 6: 'Active before, and still paying', 7: 'Wrong: Dev did not pay today' })}
      </Label>

      <Table label="result" columns={['name', 'new_status']} rows={NAMES.map((n, i) => [n, NEW[i]![0]])} x={TX} y={TY} rowH={RH} colW={[105, 180]} highlightRows={{ 0: 'success', 1: 'danger', 2: 'accent', 3: 'danger', 4: 'info' }} show={s === 8} />
    </>
  );
}

export default defineChapter({
  title: 'Join yesterday with today, then label',
  steps: [
    { caption: 'On the left is each advertiser\'s status up to yesterday. On the right are the advertisers who paid **today**. Everyone needs a new status.' },
    { caption: 'The tables are matched by name. Ana and Cara are in both. Ben and Dev did not pay today, and Eli was not known before.', duration: 8500 },
    { caption: '`FULL OUTER JOIN` keeps every row from **both** tables. The missing side is filled with **NULL** ("no value"), and that tells us what happened.', duration: 8500 },
    { caption: '`CASE` tests its conditions from top to bottom. First: a NULL `p.name` means no payment today. Ben and Dev get **CHURN**, meaning they stopped paying.', duration: 9000 },
    { caption: 'Next: a NULL `a.name` means the advertiser was not known before. Eli is **NEW**.' },
    { caption: 'Next: Cara paid today and had the old status CHURN. Coming back like this is called **RESURRECT**.' },
    { caption: 'Everyone else was active and paid again. Ana stays **EXISTING**.' },
    {
      caption: 'The order of the tests matters. If the test for the old status CHURN came first, Dev would be labelled RESURRECT **without paying**.',
      duration: 9500,
      checkpoint: {
        prompt: 'We move the line `WHEN a.status = \'CHURN\'` to the top. What label does Dev get, who had churned and did not pay today?',
        options: ['CHURN', 'RESURRECT', 'NEW'],
        answer: 1,
        explanation: 'CASE uses the first condition that is true. The old status is CHURN, so it stops there and never checks the payment.',
      },
    },
    { caption: 'The final result: `COALESCE` takes the first name that is not NULL. Say it as: *full outer join, then CASE, with "did not pay" first*.', duration: 8500 },
  ],
  Scene,
});
