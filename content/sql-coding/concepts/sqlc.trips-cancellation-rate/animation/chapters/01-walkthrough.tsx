'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: danger = banned user / dropped trip, info = March 1, warning = March 2, success = the final rates.
const QUERY = `SELECT t.day,
  ROUND(AVG(CASE WHEN t.status = 'cancelled'
    THEN 1.0 ELSE 0 END), 2) AS cancel_rate
FROM trips t
JOIN users c ON c.id = t.client_id AND c.banned = 'No'
JOIN users d ON d.id = t.driver_id AND d.banned = 'No'
GROUP BY t.day
ORDER BY t.day;`;

const D1 = '2026-03-01';
const D2 = '2026-03-02';
const TRIPS = [
  [1, 1, 10, 'completed', D1],
  [2, 2, 10, 'cancelled', D1],
  [3, 3, 11, 'cancelled', D1],
  [4, 1, 11, 'completed', D2],
  [5, 3, 10, 'completed', D2],
  [6, 3, 12, 'cancelled', D2],
  [7, 1, 10, 'cancelled', D2],
] as const;
const USERS = [
  [1, 'No'],
  [2, 'Yes'],
  [3, 'No'],
  [10, 'No'],
  [11, 'No'],
  [12, 'Yes'],
] as const;
const CLIENT_OUT = 1;
const DRIVER_OUT = 5;
const VALID = [0, 2, 3, 4, 6] as const;
const flag = (i: number) => (TRIPS[i]![3] === 'cancelled' ? '1' : '0');
const dayTone = (i: number): Tone => (TRIPS[i]![4] === D1 ? 'info' : 'warning');

const TY = 390;
const RH = 42;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const X = 25;
const COLW = [45, 85, 85, 155, 165];
const END = X + 535;
const FLAG_X = END + 35;
const UX = 760;
const RX = 662;
const RATE_X = RX + 165 + 14;
const TO_RATE: Point[][] = VALID.map((i) => [[FLAG_X, rowY(i)], [RATE_X + 28, rowY(TRIPS[i]![4] === D1 ? 0 : 1)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const tint: Record<number, Tone> = {};
  if (s === 1) tint[CLIENT_OUT] = 'danger';
  if (s === 2) tint[DRIVER_OUT] = 'danger';
  if (c.during(3, 5)) VALID.forEach((i) => (tint[i] = dayTone(i)));
  if (trap) [3, 4, 6].forEach((i) => (tint[i] = 'warning'));
  if (trap) tint[DRIVER_OUT] = 'danger';
  const dim = s < 2 ? [] : s === 2 ? [CLIENT_OUT] : trap ? [0, 1, 2] : [CLIENT_OUT, DRIVER_OUT];
  const flagged = trap ? [3, 4, 5, 6] : [...VALID];

  return (
    <>
      <SceneTitle>Cancellation rate per day</SceneTitle>
      <CodeBlock x={25} y={88} w={860} lineH={30} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [5], 2: [6], 3: [7], 4: [2, 3], 6: [6], 7: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label="trips" columns={['id', 'client', 'driver', 'status', 'day']} rows={TRIPS} x={X} y={TY} rowH={RH} colW={COLW} highlightRows={tint} dimRows={dim} />
      <Table label="users" columns={['id', 'banned']} rows={USERS} x={UX} y={TY} rowH={RH} colW={[65, 100]} highlightRows={{ 1: 'danger', 5: 'danger' }} show={s <= 2} />

      <Arrow from={[END, rowY(CLIENT_OUT)]} to={[UX, rowY(1)]} tone="danger" trim={[6, 6]} show={s === 1} delay={0.4} />
      <Label x={(END + UX) / 2} y={rowY(1) - 42} size="sm" weight={650} tone="danger" show={s === 1} delay={0.9}>
        client 2
      </Label>
      <Arrow from={[END, rowY(DRIVER_OUT)]} to={[UX, rowY(5)]} tone="danger" trim={[6, 6]} show={s === 2} delay={0.4} />
      <Label x={(END + UX) / 2} y={rowY(5) - 42} size="sm" weight={650} tone="danger" show={s === 2} delay={0.9}>
        driver 12
      </Label>

      <Label x={620} y={500} anchor="start" size="sm" weight={650} tone="accent" wrap={350} show={s === 3} delay={0.6}>
        Two valid trips on March 1, three on March 2
      </Label>

      {TRIPS.map((_, i) => (
        <Label key={i} x={FLAG_X} y={rowY(i)} size="md" mono weight={700} tone={trap && i === DRIVER_OUT ? 'danger' : dayTone(i)} show={c.during(4, 6) && flagged.includes(i)} delay={s === 4 ? 0.4 + VALID.indexOf(i as 0) * 0.25 : trap && i === DRIVER_OUT ? 0.5 : 0}>
          {flag(i)}
        </Label>
      ))}
      <Label x={675} y={500} anchor="start" size="sm" weight={650} tone="accent" wrap={300} show={s === 4} delay={1.8}>
        1 = cancelled, 0 = not cancelled
      </Label>

      <Table label={s === 7 ? 'result' : 'average per day'} columns={['day', 'cancel_rate']} rows={[[D1, ''], [D2, '']]} x={RX} y={TY} rowH={RH} colW={[165, 160]} highlightRows={s === 7 ? { 0: 'success', 1: 'success' } : {}} show={c.at(5)} />
      <Label x={RATE_X} y={rowY(0)} anchor="start" size="sm" mono weight={700} tone={s === 7 ? 'success' : 'info'} show={c.at(5)} delay={s === 5 ? 1.5 : 0}>
        0.50
      </Label>
      <Label key={trap ? 'bad' : 'ok'} x={RATE_X} y={rowY(1)} anchor="start" size="sm" mono weight={700} tone={trap ? 'danger' : s === 7 ? 'success' : 'warning'} show={c.at(5)} delay={s === 5 ? 1.5 : trap ? 1 : 0}>
        {trap ? '0.50' : '0.33'}
      </Label>
      <Label x={RX} y={rowY(3)} anchor="start" size="sm" weight={650} tone="muted" wrap={310} show={s === 5} delay={1.8}>
        1 of 2 and 1 of 3
      </Label>
      <Label x={RX} y={rowY(4)} anchor="start" size="sm" weight={650} tone="danger" wrap={310} show={trap} delay={1.2}>
        Trip 6 sneaks in, so March 2 shows 2 of 4
      </Label>
      {s === 5 && VALID.map((i) => <Travel key={i} path={TO_RATE[VALID.indexOf(i)]!} label={flag(i)} tone={dayTone(i)} delay={0.3} duration={1.1} absorb />)}
    </>
  );
}

export default defineChapter({
  title: 'Daily cancellation rate without banned users',
  steps: [
    { caption: 'Seven trips over two days. We want the share of cancelled trips per day, but only trips where **both** the client and the driver are not banned. Users 2 and 12 are banned.', duration: 10500 },
    { caption: 'The first join looks up the **client** of each trip. Trip 2 belongs to client 2, who is banned, so it finds no match and is dropped.' },
    { caption: 'The second join uses the same `users` table again, now for the **driver**. Trip 6 was driven by banned driver 12, so it is dropped too.' },
    { caption: 'Five valid trips are left. `GROUP BY` makes one group per day.' },
    { caption: '`CASE` turns each trip into a number: 1 if it was cancelled, 0 if it was not.' },
    { caption: 'The **average** of ones and zeros is the share of ones. March 1 has 1 of 2, which is 0.50. March 2 has 1 of 3, which is 0.33.', duration: 9500 },
    {
      caption: 'Now the trap. If we check only the client, trip 6 stays in, and March 2 becomes 2 of 4: 0.50 instead of 0.33.',
      duration: 9000,
      checkpoint: {
        prompt: 'Suppose we forget line 6, the driver join. Which trip is counted by mistake?',
        options: ['Trip 2', 'Trip 6', 'No trip'],
        answer: 1,
        explanation: 'Trip 6 has a good client but a banned driver. Only the driver join removes it.',
      },
    },
    { caption: 'The correct result: 0.50 and 0.33. Say it as: *join users once per role, then average a cancelled flag per day*.', duration: 7500 },
  ],
  Scene,
});
