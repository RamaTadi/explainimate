'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = the sign-up date, accent = sign-up date + 1, success = match, danger = dropped.
const QUERY = `SELECT s.user_id
FROM signups s
JOIN texts t ON t.user_id = s.user_id
WHERE t.action = 'Confirmed'
  AND t.action_date = s.signup_date + 1;`;

/** [user, action, action date, sign-up row, sign-up date, sign-up + 1, verdict] */
const TEXTS = [
  [1, 'Confirmed', 'Jun 1', 0, 'Jun 1', 'Jun 2', 'same day'],
  [2, 'Not confirmed', 'Jun 1', 1, 'Jun 1', '', ''],
  [2, 'Confirmed', 'Jun 2', 1, 'Jun 1', 'Jun 2', 'match'],
  [3, 'Confirmed', 'Jun 4', 2, 'Jun 2', 'Jun 3', 'too late'],
  [4, 'Not confirmed', 'Jun 4', 3, 'Jun 3', '', ''],
] as const;
const SIGNUPS = [
  [1, 'Jun 1'],
  [2, 'Jun 1'],
  [3, 'Jun 2'],
  [4, 'Jun 3'],
] as const;
const TX = 40;
const TY = 360;
const RH = 48;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const SX = 705;
const DATE_X = TX + 480;
const PLUS_X = DATE_X + 160;
const PATHS: Point[][] = TEXTS.map((t, i) => [
  [SX + 150, rowY(t[3])],
  [DATE_X + 50, rowY(i)],
]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cols = ['user_id', 'action', 'action_date'];
  const widths = [110, 210, 160];
  if (c.at(1)) {
    cols.push('signup_date');
    widths.push(160);
  }
  if (c.at(3)) {
    cols.push('+ 1 day');
    widths.push(120);
  }
  const tint: Record<number, Tone> = {};
  if (s === 2) TEXTS.forEach((t, i) => (tint[i] = t[1] === 'Confirmed' ? 'success' : 'danger'));
  if (s === 4) tint[0] = tint[3] = 'danger';
  if (s >= 5) tint[2] = 'success';
  const dim = s < 3 ? [] : s < 5 ? [1, 4] : [0, 1, 3, 4];

  return (
    <>
      <SceneTitle>Confirmed on the second day</SceneTitle>
      <CodeBlock x={40} y={95} w={660} lineH={36} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [4], 3: [5], 6: [1] })} />

      <Table label={s === 0 ? 'texts t' : 'texts t joined with signups s'} columns={cols} rows={TEXTS.map((t) => cols.map((_, i) => (i < 3 ? t[i]! : '')))} x={TX} y={TY} rowH={RH} colW={widths} highlightRows={tint} dimRows={dim} />
      <Table label="signups s" columns={['user_id', 'signup_date']} rows={SIGNUPS} x={SX} y={TY} rowH={RH} colW={[105, 160]} show={s <= 1} />

      {TEXTS.map((t, i) => (
        <Label key={`d${i}`} x={DATE_X + 14} y={rowY(i)} anchor="start" size="sm" mono tone="info" show={c.at(1)} delay={s === 1 ? 1.2 + i * 0.3 : 0} opacity={dim.includes(i) ? 0.3 : 1}>
          {t[4]}
        </Label>
      ))}
      {s === 1 && TEXTS.map((t, i) => <Travel key={i} path={PATHS[i]!} label={t[4]} tone="info" delay={0.2 + i * 0.3} duration={1} absorb />)}
      {TEXTS.map((t, i) => (
        <Label key={`p${i}`} x={PLUS_X + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone="accent" show={c.at(3) && t[5] !== ''} delay={s === 3 ? 0.4 + i * 0.3 : 0} opacity={dim.includes(i) ? 0.3 : 1}>
          {t[5]}
        </Label>
      ))}
      {TEXTS.map((t, i) => (
        <Label key={`v${i}`} x={PLUS_X + 134} y={rowY(i)} anchor="start" size="sm" weight={700} tone={i === 2 ? 'success' : 'danger'} show={t[6] !== '' && (i === 2 ? c.at(5) : s === 4)} delay={0.4 + (i === 3 ? 0.6 : 0)}>
          {t[6]}
        </Label>
      ))}
      <Label x={TX} y={690} anchor="start" size="sm" weight={650} show={s === 0}>
        Goal: users whose confirmation came one day after sign-up
      </Label>
      <Label x={TX} y={690} anchor="start" size="sm" weight={650} tone="danger" show={s === 2} delay={0.4}>
        Not confirmed: dropped
      </Label>
      <Label x={TX} y={690} anchor="start" size="sm" weight={650} tone="accent" show={c.during(3, 4)} delay={0.4}>
        Keep the row if action_date equals signup_date + 1
      </Label>
      <Label x={500} y={695} weight={700} tone="success" show={s === 6} delay={0.3}>
        Result: user_id = 2
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Join, then compare the two dates',
  steps: [
    { caption: 'One table says when each user signed up. The other lists the replies to our text messages. "Second day" means **one day after sign-up**.', duration: 8500 },
    { caption: 'The two dates live in different tables, so we `JOIN` on `user_id`. Each text row receives the sign-up date of its user. User 2 has two texts, so the date is copied twice.', duration: 9500 },
    { caption: 'First condition: the action must be `Confirmed`. Two rows are dropped.' },
    { caption: 'Second condition: add one day to the sign-up date. In PostgreSQL, a date **plus 1** is the next day.' },
    { caption: 'User 1 confirmed on the same day, which is too early. User 3 confirmed two days later, which is too late.' },
    {
      caption: 'User 2 signed up on June 1 and confirmed on **June 2**. The dates are equal, so the row stays.',
      checkpoint: {
        prompt: 'User 2 has a "Not confirmed" text on June 1 and a "Confirmed" text on June 2. Is user 2 in the result?',
        options: ['Yes', 'No'],
        answer: 0,
        explanation: 'Each joined row is tested on its own. The June 2 row passes both conditions, and one passing row is enough.',
      },
    },
    { caption: 'The answer is user 2. Say it as: *join sign-ups to confirmations and keep rows where the action date is the sign-up date plus one day*.', duration: 8500 },
  ],
  Scene,
});
