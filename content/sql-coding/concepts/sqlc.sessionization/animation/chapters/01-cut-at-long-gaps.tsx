'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

// Roles: info = short gap (same session), accent = a new session starts, warning = the previous time being read, success = finished session.
const PART1 = `-- 1. flagged: does this event start a session?
SELECT user_id, event_time,
  CASE WHEN event_time - LAG(event_time) OVER w
      <= INTERVAL '30 minutes'
    THEN 0 ELSE 1 END AS is_new
FROM events
WINDOW w AS (PARTITION BY user_id ORDER BY event_time)`;
const PART2 = `-- 2. numbered: add up the flags so far
SELECT user_id, event_time,
  SUM(is_new) OVER (PARTITION BY user_id
    ORDER BY event_time) AS session_no
FROM flagged`;
const PART3 = `-- 3. one row per session
SELECT user_id, session_no,
  MIN(event_time) AS started, MAX(event_time) AS ended,
  MAX(event_time) - MIN(event_time) AS duration,
  COUNT(*) AS events
FROM numbered
GROUP BY user_id, session_no`;

/** Minutes after 10:00, gap to the previous event of the same user, flag, session number. */
interface Ev {
  user: 'A' | 'B';
  t: string;
  min: number;
  gap: number | null;
  isNew: 0 | 1;
  no: number;
}
const EVENTS: Ev[] = [
  { user: 'A', t: '10:00', min: 0, gap: null, isNew: 1, no: 1 },
  { user: 'A', t: '10:20', min: 20, gap: 20, isNew: 0, no: 1 },
  { user: 'A', t: '10:50', min: 50, gap: 30, isNew: 0, no: 1 },
  { user: 'A', t: '11:30', min: 90, gap: 40, isNew: 1, no: 2 },
  { user: 'A', t: '11:40', min: 100, gap: 10, isNew: 0, no: 2 },
  { user: 'B', t: '10:05', min: 5, gap: null, isNew: 1, no: 1 },
  { user: 'B', t: '10:15', min: 15, gap: 10, isNew: 0, no: 1 },
];
const LANE = { A: 352, B: 492 } as const;
const px = (min: number) => 165 + min * 7.8;
const at = (e: Ev): Point => [px(e.min), LANE[e.user]];
/** Hops of the previous time to the next event of the same user (index of the later event). */
const HOPS: Record<number, Point[]> = Object.fromEntries(EVENTS.map((e, i) => [i, e.gap === null ? [at(e), at(e)] : [at(EVENTS[i - 1]!), at(e)]]));
const DROPS: Point[][] = EVENTS.map((e) => [[px(e.min), LANE[e.user] + 50], [px(e.min), LANE[e.user] + 80]]);
const SESSIONS = [
  { key: 'A1', user: 'A', from: 0, to: 50 },
  { key: 'A2', user: 'A', from: 90, to: 100 },
  { key: 'B1', user: 'B', from: 5, to: 15 },
] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  /** Step at which an event gets its gap: 20 and 30 minutes first, then 40 and 10, then user B. */
  const gapStep = [2, 1, 1, 2, 2, 3, 3];
  const gapDelay = [0, 0.3, 1.5, 0.3, 1.5, 0, 0.3];
  const flagStep = [3, 1, 1, 2, 2, 3, 3];
  const flagDelay = [0.3, 1.6, 2.8, 1.6, 2.8, 0.3, 1.6];

  return (
    <>
      <SceneTitle>Cut a stream of events into sessions</SceneTitle>
      <CodeBlock x={40} y={84} w={850} lineH={27} lang="sql" code={PART1} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 2: [5], 3: [5, 7], 4: [] })} show={s <= 3} />
      <CodeBlock x={40} y={84} w={850} lineH={27} lang="sql" code={PART2} focus highlight={[3, 4]} show={c.during(4, 5)} />
      <CodeBlock x={40} y={84} w={850} lineH={27} lang="sql" code={PART3} focus highlight={c.pick<number[]>({ 0: [7], 7: [2, 3, 4, 5], 8: [] })} show={c.at(6)} />

      {SESSIONS.map((g, i) => (
        <Box key={g.key} x={(px(g.from) + px(g.to)) / 2} y={LANE[g.user] + 25} w={px(g.to) - px(g.from) + 76} h={134} tone="success" fill="soft" show={c.at(6)} delay={s === 6 ? 0.3 + i * 0.4 : 0} />
      ))}

      {(['A', 'B'] as const).map((u) => (
        <Label key={u} x={40} y={LANE[u]} anchor="start" size="sm" weight={700}>
          {`user ${u}`}
        </Label>
      ))}
      {(['A', 'B'] as const).map((u) => (
        <Label key={`new-${u}`} x={40} y={LANE[u] + 52} anchor="start" size="xs" mono tone="muted" show={c.at(1)}>
          is_new
        </Label>
      ))}
      {(['A', 'B'] as const).map((u) => (
        <Label key={`no-${u}`} x={40} y={LANE[u] + 80} anchor="start" size="xs" mono tone="muted" show={c.at(4)}>
          session
        </Label>
      ))}
      <Arrow from={at(EVENTS[0]!)} to={at(EVENTS[4]!)} tone="muted" head="none" width="hair" />
      <Arrow from={at(EVENTS[5]!)} to={at(EVENTS[6]!)} tone="muted" head="none" width="hair" />

      {EVENTS.map((e, i) => {
        const [x, y] = at(e);
        return (
          <g key={`${e.user}${e.t}`}>
            <Label x={x} y={y - 28} size="sm" mono weight={600}>
              {e.t}
            </Label>
            <Box x={x} y={y} w={18} h={18} radius={9} fill="solid" />
            <Box x={x} y={y} w={20} h={20} radius={10} tone={e.isNew ? 'accent' : 'info'} fill="solid" show={s >= flagStep[i]!} delay={s === flagStep[i] ? flagDelay[i]! : 0} />
            <Label x={i === 0 || e.gap === null ? x : (x + px(EVENTS[i - 1]!.min)) / 2} y={y + 24} size="xs" weight={650} tone={e.gap !== null && e.gap > 30 ? 'accent' : 'muted'} show={e.gap !== null && s >= gapStep[i]!} delay={s === gapStep[i] ? gapDelay[i]! + 1 : 0}>
              {`${e.gap} min`}
            </Label>
            <Label x={x} y={y + 52} size="sm" mono weight={700} tone={e.isNew ? 'accent' : 'info'} show={s >= flagStep[i]!} delay={s === flagStep[i] ? flagDelay[i]! : 0}>
              {String(e.isNew)}
            </Label>
            <Label x={x} y={y + 80} size="sm" mono weight={700} tone="success" show={s >= (e.user === 'A' ? 4 : 5)} delay={(s === 4 && e.user === 'A') || (s === 5 && e.user === 'B') ? 0.8 + (i % 5) * 0.45 : 0}>
              {String(e.no)}
            </Label>
          </g>
        );
      })}
      {EVENTS.map((e, i) => (e.gap !== null && s === gapStep[i] ? <Travel key={`h${i}`} path={HOPS[i]!} label={EVENTS[i - 1]!.t} tone="warning" delay={gapDelay[i]!} duration={0.9} absorb /> : null))}
      {EVENTS.map((e, i) => ((s === 4 && e.user === 'A') || (s === 5 && e.user === 'B') ? <Travel key={`d${i}`} path={DROPS[i]!} label={`+${e.isNew}`} tone={e.isNew ? 'accent' : 'info'} delay={0.3 + (i % 5) * 0.45} duration={0.45} absorb /> : null))}

      <Label x={40} y={660} anchor="start" weight={650} tone="accent" wrap={920} show={s === 0}>
        A quiet time of more than 30 minutes ends a session
      </Label>
      <Label x={40} y={660} anchor="start" weight={650} tone="info" wrap={920} show={s === 1} delay={2.9}>
        Exactly 30 minutes is not more than 30: same session
      </Label>
      <Label x={40} y={660} anchor="start" weight={650} tone="accent" wrap={920} show={s === 2} delay={1.7}>
        40 minutes is too long: a new session starts
      </Label>
      <Label x={40} y={660} anchor="start" weight={650} tone="accent" wrap={920} show={s === 3} delay={0.6}>
        First events have no previous time, so ELSE gives 1
      </Label>
      <Label x={40} y={660} anchor="start" weight={650} tone="success" wrap={920} show={c.during(4, 5)} delay={0.6}>
        {s === 4 ? '1, 1+0, 1+0+0, then +1 makes 2, and 2 again' : 'User B starts from zero'}
      </Label>
      <Label x={40} y={660} anchor="start" weight={650} tone="success" wrap={920} show={s === 6} delay={0.8}>
        Same user and same session_no: one group
      </Label>
      <Table
        columns={['user_id', 'session_no', 'started', 'ended', 'duration', 'events']}
        rows={[
          ['A', 1, '10:00', '10:50', '50 min', 3],
          ['A', 2, '11:30', '11:40', '10 min', 2],
          ['B', 1, '10:05', '10:15', '10 min', 2],
        ]}
        x={40}
        y={604}
        rowH={34}
        colW={[130, 160, 130, 130, 150, 130]}
        highlightRows={s === 8 ? { 0: 'success', 1: 'success', 2: 'success' } : {}}
        show={c.at(7)}
        delay={s === 7 ? 0.5 : 0}
        stagger={0.35}
      />
    </>
  );
}

export default defineChapter({
  title: 'Split user events into sessions',
  steps: [
    { caption: 'Seven events from two users on a time line. A **session** is a burst of activity. It ends when the user is quiet for **more than 30 minutes**.' },
    {
      caption: '`LAG` reads the time of the user\'s previous event. 10:20 comes 20 minutes later and 10:50 comes 30 minutes later. Both get flag 0: the session goes on.',
      duration: 10500,
      checkpoint: {
        prompt: 'The events at 10:20 and 10:50 are exactly 30 minutes apart. The rule is "more than 30 minutes". Does 10:50 start a new session?',
        options: ['Yes', 'No'],
        answer: 1,
        explanation: '30 is not more than 30, so it stays in the same session. That is why the query uses <= for "same session".',
      },
    },
    { caption: 'The next gap is 40 minutes, so 11:30 gets flag **1**: a new session. The event at 11:40 follows closely and gets 0.', duration: 8500 },
    { caption: 'A user\'s first event has no previous one. `LAG` gives NULL, the test is not true, and `ELSE` returns 1. `PARTITION BY` keeps user B apart from user A.', duration: 9500 },
    { caption: 'Now add up the flags from left to right. Every 1 raises the total, every 0 keeps it, so the running total is a **session number**.', duration: 9000 },
    { caption: 'User B is counted separately, so the numbering starts again: both events are in session 1.' },
    { caption: 'Events with the same user and the same session number now form one group. There are three sessions.' },
    { caption: '`MIN` is the start, `MAX` is the end, the difference is the duration, and `COUNT(*)` counts the events.' },
    { caption: 'Seven events became three sessions. Say it as: *flag each long gap, add up the flags to number the sessions, then group*.', duration: 8000 },
  ],
  Scene,
});
