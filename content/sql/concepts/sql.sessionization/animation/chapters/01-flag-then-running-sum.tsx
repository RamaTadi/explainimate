'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// minutes after 09:00 for user 1's events
const EV = [0, 10, 25, 90, 100, 240];
const TIME = ['09:00', '09:10', '09:25', '10:30', '10:40', '13:00'];
const GAP: (number | null)[] = [null, 10, 15, 65, 10, 140];
const FLAG = [1, 0, 0, 1, 0, 1];
const SESSION = [1, 1, 1, 2, 2, 3];
const S_TONE: Record<number, Tone> = { 1: 'accent', 2: 'info', 3: 'success' };

const AX = 100;
const AW = 800;
const AY = 210;
const ex = (m: number) => AX + (m / 240) * AW;

const Q_GAP = `SELECT event_time,
  event_time - LAG(event_time)
    OVER (ORDER BY event_time)
    AS gap
FROM events;`;
const Q_FLAG = `CASE
  WHEN gap <=
    INTERVAL '30 minutes'
  THEN 0
  ELSE 1
END AS new_session`;
const Q_SUM = `SUM(new_session) OVER (
  ORDER BY event_time)
  AS session_id`;
const Q_USERS = `LAG(event_time) OVER (
  PARTITION BY user_id
  ORDER BY event_time)
...
SUM(new_session) OVER (
  PARTITION BY user_id
  ORDER BY event_time)`;

const TX = 590;
const TY = 320;
const RH = 42;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = c.pick<string>({ 0: Q_GAP, 2: Q_FLAG, 3: Q_SUM, 6: Q_USERS });
  const highlight = c.pick<number[]>({ 0: [], 1: [2, 3], 2: [2, 3, 4, 5], 3: [1, 2], 4: [], 6: [2, 6], 7: [] });
  const sessions = c.during(4, 6);

  const columns = ['time', 'gap', 'flag', 'session'].slice(0, s === 0 ? 1 : s === 1 ? 2 : s === 2 ? 3 : 4);
  const rows = EV.map((_, i) => [TIME[i] ?? '', GAP[i] === null ? null : `${GAP[i]} min`, FLAG[i] ?? 0, SESSION[i] ?? 0].slice(0, columns.length));
  const tint: Record<number, Tone> = {};
  const cols: Record<number, Tone> = {};
  if (s === 2) FLAG.forEach((f, i) => f === 1 && (tint[i] = 'danger'));
  if (s === 3) cols[3] = 'accent';
  if (c.during(4, 5)) SESSION.forEach((n, i) => (tint[i] = S_TONE[n] ?? 'accent'));
  if (s === 1) cols[1] = 'accent';

  const spans: [number, number, number][] = [
    [1, 0, 25],
    [2, 90, 100],
    [3, 240, 240],
  ];

  return (
    <>
      <SceneTitle sub="flag each long gap, then a running sum numbers the sessions">Sessionization</SceneTitle>

      <Arrow from={[AX - 30, AY]} to={[AX + AW + 40, AY]} tone="faint" head="end" draw={false} show={s !== 7} />
      {[0, 60, 120, 180, 240].map((m) => (
        <Label key={m} x={ex(m)} y={AY + 40} size="xs" tone="faint" mono show={s !== 7}>
          {`${9 + m / 60}:00`}
        </Label>
      ))}
      {sessions &&
        spans.map(([n, a, b]) => (
          <Box key={n} x={(ex(a) + ex(b)) / 2} y={AY} w={ex(b) - ex(a) + 50} h={56} fill="soft" tone={S_TONE[n] ?? 'accent'} tag={`session ${n}`} />
        ))}
      {EV.map((m, i) => (
        <Box key={i} x={ex(m)} y={AY} w={20} h={20} radius={10} fill="solid" tone={sessions ? (S_TONE[SESSION[i] ?? 1] ?? 'accent') : FLAG[i] === 1 && s === 2 ? 'danger' : 'ink'} show={s !== 7} />
      ))}
      {[3, 5].map((i) => (
        <Arrow key={i} from={[(ex(EV[i - 1] ?? 0) + ex(EV[i] ?? 0)) / 2, AY - 50]} to={[(ex(EV[i - 1] ?? 0) + ex(EV[i] ?? 0)) / 2, AY + 30]} tone="danger" dashed head="none" show={c.during(2, 3)} />
      ))}
      <Label x={(ex(25) + ex(90)) / 2} y={AY - 40} size="xs" tone={s >= 2 ? 'danger' : 'muted'} show={c.during(1, 3)}>
        65 min
      </Label>
      <Label x={(ex(100) + ex(240)) / 2} y={AY - 40} size="xs" tone={s >= 2 ? 'danger' : 'muted'} show={c.during(1, 3)}>
        140 min
      </Label>

      <CodeBlock x={20} y={300} w={560} lineH={32} lang="sql" code={code} highlight={highlight} focus={highlight.length > 0} show={c.during(1, 3) || s === 6} />

      <Table columns={columns} rows={rows} rowKeys={TIME} x={TX} y={TY} rowH={RH} colW={[100, 115, 70, 100].slice(0, columns.length)} label="events (user 1)" highlightRows={tint} highlightCols={cols} show={s <= 5} />

      <Label x={60} y={380} anchor="start" size="sm" tone="muted" wrap={480} show={s === 0}>
        rule: idle for more than 30 minutes = a new session
      </Label>
      <Label x={20} y={520} anchor="start" size="sm" tone="accent" weight={650} wrap={540} show={s === 1}>
        LAG reads the previous event&apos;s time; the first event has none (NULL)
      </Label>
      <Label x={20} y={560} anchor="start" size="sm" tone="danger" weight={650} wrap={540} show={s === 2}>
        flag 1 = a session starts here: gap over 30 min, or no previous event
      </Label>
      <Label x={20} y={470} anchor="start" size="sm" tone="accent" weight={650} wrap={540} show={s === 3}>
        running total of flags: 1, 1, 1, 2, 2, 3. It rises only where a session starts.
      </Label>
      <Label x={40} y={400} anchor="start" size="sm" tone="ink" wrap={500} show={s === 4}>
        every event now carries its session number
      </Label>
      <Label x={40} y={400} anchor="start" size="sm" tone="ink" wrap={500} show={s === 5}>
        times inside a session are 10 and 15 minutes apart, not one step each: &quot;value minus ROW_NUMBER&quot; is not constant here
      </Label>
      <Label x={40} y={510} anchor="start" size="sm" tone="success" weight={650} wrap={500} show={s === 5}>
        flag-then-sum works for any rule about the gap
      </Label>

      <Table
        columns={['session', 'start', 'end', 'events']}
        rows={[
          [1, '09:00', '09:25', 3],
          [2, '10:30', '10:40', 2],
          [3, '13:00', '13:00', 1],
        ]}
        x={600}
        y={340}
        rowH={RH}
        colW={[100, 90, 90, 90]}
        label="one row per session"
        highlightRows={{ 0: 'accent', 1: 'info', 2: 'success' }}
        show={s === 6}
      />

      <Label x={500} y={430} size="md" tone="accent" weight={650} wrap={860} show={s === 7}>
        LAG for the gap, flag 1 where it exceeds the limit, running SUM of flags per user = session id.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Flag the long gaps, then count them',
  steps: [
    { caption: 'User 1 clicked at six moments between 09:00 and 13:00. The rule: after **more than 30 minutes of inactivity**, a new session starts. Which session does each event belong to?', duration: 8000 },
    { caption: 'Step 1, measure the gap. `LAG(event_time)` reads the previous event\'s time, so subtracting gives the idle time before each event: none, 10, 15, 65, 10, 140 minutes.', duration: 8500 },
    { caption: 'Step 2, flag session starts. The `CASE` gives **1** where the gap is over 30 minutes or there is no previous event, and 0 otherwise. Three flags: three cuts in the timeline.', duration: 8500 },
    {
      caption: 'Step 3, a **running sum** of the flags: each row adds up every flag so far. It goes up by one at each session start and stays flat inside a session. That total is the **session number**.',
      duration: 9500,
      checkpoint: {
        prompt: 'The flags are 1, 0, 0, 1, 0, 1. What session number does the 10:40 event (fifth row) get?',
        options: ['1', '2', '3'],
        answer: 1,
        explanation: 'The running total up to the fifth row is 1 + 0 + 0 + 1 + 0 = 2.',
      },
    },
    { caption: 'The timeline is now cut into three sessions: 09:00 to 09:25, 10:30 to 10:40, and 13:00 alone.' },
    { caption: 'Why not the gaps-and-islands trick of value minus ROW_NUMBER? It needs values that step by exactly one inside a run. Event times are irregular, so flag-then-sum is the tool here.', duration: 8500 },
    { caption: 'For many users, add `PARTITION BY user_id` to both windows so gaps never cross from one user to another. Then `GROUP BY user_id, session_id` gives each session\'s start, end and number of events.', duration: 9000 },
    { caption: 'The interview line: **LAG** to get the gap, **flag** where it exceeds the limit or there is no previous event, and a **running SUM** of the flags per user is the session id.' },
  ],
  Scene,
});
