'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = users, muted = a repeated event, accent = the previous stage's count, success = result, danger = the mistake.
const QUERY = `WITH reached AS (
  SELECT step, stage, COUNT(DISTINCT user_id) AS users
  FROM events
  GROUP BY step, stage)
SELECT stage, users,
  ROUND(100.0 * users /
    LAG(users) OVER (ORDER BY step), 1) AS pct
FROM reached
ORDER BY step;`;

const STAGES = [
  { stage: 'view', events: [1, 1, 2, 3, 4, 5], users: 5, pct: 'NULL', wrong: '500.0' },
  { stage: 'cart', events: [1, 2, 3, 4], users: 4, pct: '80.0', wrong: 'NULL' },
  { stage: 'checkout', events: [1, 3], users: 2, pct: '50.0', wrong: '50.0' },
  { stage: 'purchase', events: [3], users: 1, pct: '50.0', wrong: '50.0' },
];
/** Row order when the window sorts by name: cart, checkout, purchase, view. */
const BY_NAME = [1, 2, 3, 0];

const TY = 404;
const RH = 52;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const EV_X = 215;
const US_X = 40 + 150 + 350;
const PCT_X = US_X + 110;
const DROPS: Point[][] = [1, 2, 3].map((i) => [[US_X + 24, rowY(i - 1)], [PCT_X + 44, rowY(i)]]);
const LAST_DROP: Point[] = [[US_X + 24, rowY(2)], [PCT_X + 44, rowY(3)]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 5;
  const order = trap ? BY_NAME : [0, 1, 2, 3];
  const tint: Record<number, Tone> = {};
  if (s === 1) tint[0] = 'info';
  if (s === 2) [1, 2, 3].forEach((i) => (tint[i] = 'info'));
  if (s === 3) tint[1] = 'accent';
  if (s === 4) [2, 3].forEach((i) => (tint[i] = 'accent'));
  if (trap) tint[3] = 'danger';
  if (s === 6) [0, 1, 2, 3].forEach((i) => (tint[i] = 'success'));
  const pctStep = [3, 3, 4, 4];
  const pctDelay = [0.3, 1.4, 1.4, 2.6];
  const note = c.pick<string>({
    0: 'Goal: users per stage, and the share coming from the stage before',
    1: 'Six views, but user 1 came twice: 5 different users',
    2: 'Fewer users at each stage: 5, 4, 2, 1',
    3: '4 of the 5 viewers used the cart: 80 percent',
    4: '2 of 4 is 50 percent, and 1 of 2 is 50 percent',
    5: 'Sorted by name, view follows purchase: 5 ÷ 1 = 500 percent',
    6: 'Half of the cart users never reach checkout',
  });

  return (
    <>
      <SceneTitle>From view to purchase</SceneTitle>
      <CodeBlock x={40} y={86} w={880} lineH={28} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 4], 3: [6, 7], 5: [7], 6: [5, 9] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table columns={['stage', 'user_id of each event', 'users', 'pct']} rows={order.map((k) => [STAGES[k]!.stage, '', '', ''])} rowKeys={order} x={40} y={TY} rowH={RH} colW={[150, 350, 110, 120]} highlightRows={tint} />
      {STAGES.map((st, k) => {
        const row = order.indexOf(k);
        const usersStep = k === 0 ? 1 : 2;
        const usersDelay = k === 0 ? 1.2 : 0.3 + (k - 1) * 0.5;
        const first = trap ? k === 1 : k === 0;
        return (
          <g key={st.stage}>
            {st.events.map((u, e) => {
              const repeat = k === 0 && e === 1;
              return <Box key={e} x={EV_X + 20 + e * 54} y={rowY(row)} w={42} h={36} label={String(u)} labelSize="sm" mono tone={repeat && c.at(1) ? 'faint' : 'info'} fill={repeat && c.at(1) ? 'none' : 'soft'} opacity={repeat && c.at(1) ? 0.4 : 1} />;
            })}
            <Label x={US_X + 14} y={rowY(row)} anchor="start" size="sm" mono weight={700} show={s >= usersStep} delay={s === usersStep ? usersDelay : 0}>
              {String(st.users)}
            </Label>
            <Label key={`p${trap}`} x={PCT_X + 14} y={rowY(row)} anchor="start" size="sm" mono weight={700} tone={trap && k === 0 ? 'danger' : first ? 'muted' : 'ink'} show={s >= pctStep[k]!} delay={s === pctStep[k] ? pctDelay[k]! : trap ? 0.8 : 0}>
              {trap ? st.wrong : st.pct}
            </Label>
          </g>
        );
      })}
      {s === 3 && <Travel path={DROPS[0]!} label="÷ 5" tone="accent" delay={0.4} duration={1} absorb />}
      {s === 4 && <Travel path={DROPS[1]!} label="÷ 4" tone="accent" delay={0.4} duration={1} absorb />}
      {s === 4 && <Travel path={LAST_DROP} label="÷ 2" tone="accent" delay={1.6} duration={1} absorb />}

      <Label key={s} x={40} y={704} anchor="start" size="sm" weight={650} tone={trap ? 'danger' : s === 6 ? 'success' : 'accent'} wrap={920} delay={c.pick({ 0: 0.3, 1: 1.2, 2: 1.3, 3: 1.4, 4: 2.6, 5: 0.8, 6: 0.3 })}>
        {note}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Compute funnel counts and step-to-step conversion',
  steps: [
    { caption: 'A **funnel** is a series of stages with fewer people at each one. Every small box is one event, marked with its user. How many users move on from stage to stage?', duration: 9000 },
    { caption: '`GROUP BY` makes one row per stage. `COUNT(DISTINCT user_id)` counts people, not events, so the two views of user 1 count **once**.' },
    { caption: 'The other stages work the same way: 4 users in the cart, 2 at checkout and 1 purchase.' },
    { caption: '`LAG(users)` hands each row the count from the row before. Cart gets the 5 from view, and 4 divided by 5 is **80 percent**. The first stage has nothing before it, so it stays NULL.', duration: 9500 },
    { caption: 'Checkout is divided by the 4 of cart, and purchase by the 2 of checkout. Both are 50 percent.' },
    {
      caption: 'The common mistake is to order the window by the stage **name**. The alphabet puts `view` last, so it is divided by `purchase`: 500 percent.',
      duration: 9000,
      checkpoint: {
        prompt: 'What does LAG read if the window says ORDER BY stage, the name, instead of ORDER BY step?',
        options: ['The same rows, the order does not matter', 'The stage before it in the alphabet'],
        answer: 1,
        explanation: 'LAG means "one row up in the window order". By name that is cart, checkout, purchase, view, which is not the funnel.',
      },
    },
    { caption: 'The result shows where people leave. Say it as: *distinct users per stage, divided by the previous stage, in funnel order*.' },
  ],
  Scene,
});
