'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: a login on its way and the start day accent · days that follow on success · a repeated login warning · the missing day danger
 */

const CODE = 'def three_day_users(logins):\n    days, found = defaultdict(set), set()\n    for user, day in logins:\n        days[user].add(day)\n    for user, ds in days.items():\n        for d in ds:\n            if d + DAY in ds and d + 2 * DAY in ds:\n                found.add(user)\n    return sorted(found)';
const DAYS = ['Apr 29', 'Apr 30', 'May 1', 'May 2'];
type User = 'Mia' | 'Omar';
const LOGINS: [User, number][] = [['Omar', 0], ['Mia', 1], ['Omar', 1], ['Omar', 1], ['Mia', 2], ['Omar', 3], ['Mia', 3]];
const DUP = 3;
const TY = 458;
const RH = 34;
const rowY = (r: number) => TY + RH * (r + 1) + RH / 2;
const gx = (d: number) => 530 + d * 128;
const gy: Record<User, number> = { Mia: 545, Omar: 637 };
/** Step → rows of the table sent to the sets. */
const SEND: Record<number, number[]> = { 1: [0, 1, 2], 2: [3], 3: [4, 5, 6] };
/** Step → [user, start day, is the next day there, is the one after there]. */
const CHECK: Record<number, [User, number, boolean, boolean]> = { 4: ['Mia', 1, true, true], 5: ['Omar', 0, true, false], 6: ['Omar', 1, false, false] };
const MSG: Record<number, [string, Tone, number]> = {
  2: ['Apr 30 is already there: still one entry', 'warning', 1.4],
  4: ['May 1 yes, May 2 yes: Mia is found', 'success', 1.8],
  5: ['Apr 30 yes, May 1 no', 'danger', 1.8],
  6: ['no May 1, and after May 2 no May 3', 'danger', 1.2],
  7: ["['Mia']", 'success', 0.3],
  8: ['3 different days, but not in a row', 'danger', 0.8],
  9: ['each question is one quick set lookup', 'success', 0.3],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const send = SEND[s] ?? [];
  const ck = CHECK[s];
  const msg = MSG[s];
  const rowHl: Record<number, Tone> = {};
  send.forEach((r) => (rowHl[r] = r === DUP ? 'warning' : 'accent'));
  const tone = (u: User, d: number): Tone => {
    if (s === 2 && u === 'Omar' && d === 1) return 'warning';
    if (u === 'Mia' && (s === 7 || s === 9)) return 'success';
    if (ck && ck[0] === u && ck[1] === d) return 'accent';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="who logged in on three calendar days in a row?">Three days in a row</SceneTitle>
      <CodeBlock x={40} y={125} w={830} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 4: [6, 7, 8], 5: [6, 7], 7: [9], 8: [7], 9: [] })} highlightTone={s === 8 ? 'danger' : 'accent'} />
      <Table columns={['user', 'day']} colW={[120, 180]} rowH={RH} x={40} y={TY} rows={LOGINS.map(([u, d]) => [u, DAYS[d]!])} highlightRows={rowHl} dimRows={s >= 4 ? [0, 1, 2, 3, 4, 5, 6] : []} />

      {DAYS.map((d, k) => <Label key={d} x={gx(k)} y={478} size="sm" tone="muted" show={s >= 1}>{d}</Label>)}
      {(['Mia', 'Omar'] as const).map((u) => (
        <g key={u}>
          <Label x={385} y={gy[u]} anchor="start" size="sm" weight={650} show={s >= 1}>{u}</Label>
          {DAYS.map((d, k) => <Box key={d} x={gx(k)} y={gy[u]} w={84} h={52} dashed tone="faint" fill="none" show={s >= 1} />)}
        </g>
      ))}
      <Box x={gx(2)} y={gy.Omar} w={84} h={52} dashed tone="danger" fill="soft" show={s === 5 || s === 6 || s === 8} delay={s === 5 ? 1.7 : 0.8} />
      {LOGINS.map(([u, d], r) => {
        if (r === DUP) return null;
        const t = tone(u, d);
        const at = r < DUP ? 1 : 3;
        return <Box key={r} x={gx(d)} y={gy[u]} w={84} h={52} mono labelSize="sm" label={DAYS[d]!.split(' ')[1]!} tone={t} fill={t === 'ink' ? 'surface' : 'soft'} show={s >= at} delay={s === at ? 1.3 + send.indexOf(r) * 0.4 : 0} />;
      })}
      {ck && [1, 2].map((n) => (ck[n + 1] ? <Box key={`y${s}${n}`} x={gx(ck[1] + n)} y={gy[ck[0]]} w={84} h={52} mono labelSize="sm" label={DAYS[ck[1] + n]!.split(' ')[1]!} tone="success" fill="soft" delay={0.3 + n * 0.7} /> : null))}
      {send.map((r, n) => {
        const [u, d] = LOGINS[r]!;
        return <Travel key={`t${s}-${r}`} path={[[240, rowY(r)], [gx(d), gy[u]]]} label={DAYS[d]!} tone={r === DUP ? 'warning' : 'accent'} delay={0.4 + n * 0.4} duration={0.9} absorb />;
      })}

      {ck && <Arrow key={`a${s}`} from={[gx(ck[1]) + 42, gy[ck[0]]]} to={[gx(ck[1] + 1) - 42, gy[ck[0]]]} tone={ck[2] ? 'success' : 'danger'} width="bold" delay={0.5} />}
      {ck?.[2] && <Arrow key={`b${s}`} from={[gx(ck[1] + 1) + 42, gy[ck[0]]]} to={[gx(ck[1] + 2) - 42, gy[ck[0]]]} tone={ck[3] ? 'success' : 'danger'} width="bold" delay={1.2} />}
      <Label key={`m${s}`} x={385} y={712} anchor="start" size="sm" weight={650} mono={s === 7} tone={msg?.[1] ?? 'ink'} show={!!msg} delay={msg?.[2] ?? 0}>{msg?.[0] ?? ''}</Label>
    </>
  );
}

export default defineChapter({
  title: 'Find users active on three days in a row',
  steps: [
    { caption: 'Each row is one login. Who logged in on **three calendar days in a row**? The rows are mixed, and a user can log in twice on one day.' },
    { caption: 'Give each user a **set** of days. A set keeps each value once. `defaultdict(set)` is a dictionary that creates an empty set the first time it meets a user.', duration: 10000 },
    { caption: 'A second login by Omar on Apr 30. The set already holds that day, so nothing changes. We need different **days**, not logins.', duration: 8000 },
    { caption: 'The remaining logins fill in the later days.', duration: 5500 },
    {
      caption: 'Start from Mia\'s Apr 30. `DAY` stands for one day, so `d + DAY` is May 1 and `d + 2 * DAY` is May 2. Both are in the set: Mia is **found**.',
      duration: 10500,
      checkpoint: {
        prompt: 'Mia logged in on Apr 30, May 1 and May 2. Is that three days in a row?',
        options: ['Yes', 'No, the month changes', 'No, May 3 is needed too'],
        answer: 0,
        explanation: 'Real dates follow the calendar: Apr 30 plus one day is May 1.',
      },
    },
    { caption: 'Now Omar, starting from Apr 29. Apr 30 is there, but May 1 is **not** in the set, so this start fails.', duration: 7500 },
    { caption: 'Omar\'s other days fail too. Apr 30 has no May 1 after it, and May 2 has no May 3.', duration: 7000 },
    { caption: 'Only one user passed. The answer is **Mia**.', duration: 5000 },
    { caption: 'The trap: counting days is not enough. Omar also has three **different** days, but there is a gap on May 1.', duration: 7500 },
    { caption: 'In the interview: a set of days per user, and from each day **ask for the next two**. Each question is one set lookup, so n logins take about O(n) time.' },
  ],
  Scene,
});
