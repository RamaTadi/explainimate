'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: accent = the flag being added, info / warning = the two roles, muted = pending, success = result, danger = the mistake.
const QUERY = `SELECT role,
  COUNT(*) AS decided,
  ROUND(100.0 * SUM(CASE WHEN status = 'rejected'
    THEN 1 ELSE 0 END) / COUNT(*), 1) AS rejected_pct
FROM applications
WHERE status IN ('hired', 'rejected')
GROUP BY role
ORDER BY role;`;

type App = readonly [id: number, role: string, status: string];
const APPS: App[] = [
  [1, 'Analyst', 'rejected'],
  [2, 'Engineer', 'hired'],
  [3, 'Analyst', 'pending'],
  [4, 'Engineer', 'rejected'],
  [5, 'Analyst', 'hired'],
  [6, 'Analyst', 'rejected'],
  [7, 'Engineer', 'pending'],
];
const pick = (ids: number[]) => ids.map((id) => APPS[id - 1]!);
const GROUPED = pick([1, 5, 6, 2, 4]);
const WITH_PENDING = pick([1, 5, 6, 3, 2, 4, 7]);

const TY = 398;
const RH = 41;
const RX = 545;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const FLAG_X = 40 + 55 + 135 + 135;
const GROUP_ROWS = [[0, 1, 2], [3, 4]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const rows = s <= 1 ? APPS : trap ? WITH_PENDING : GROUPED;
  const flags = c.during(3, 6);
  const tint: Record<number, Tone> = {};
  rows.forEach((r, i) => {
    if (s === 1) tint[i] = r[2] === 'pending' ? 'danger' : 'success';
    if (s >= 2 && s <= 5) tint[i] = r[1] === 'Analyst' ? 'info' : 'warning';
    if (trap && r[2] === 'pending') tint[i] = 'danger';
  });
  const adding = s === 4 ? 0 : s === 5 ? 1 : -1;
  const cells = [
    { decided: '3', pct: '66.7', wrongN: '4', wrongPct: '50.0', step: 4, delay: 2.4 },
    { decided: '2', pct: '50.0', wrongN: '3', wrongPct: '33.3', step: 5, delay: 1.9 },
  ];
  const note = c.pick<string>({
    0: 'Goal: rejected ÷ decided, for each role',
    1: 'Pending is not a decision, so those rows go',
    2: 'Three decided for Analyst, two for Engineer',
    3: 'Rejected becomes 1, hired becomes 0',
    4: '(1 + 0 + 1) ÷ 3 = 66.7 percent',
    5: '(0 + 1) ÷ 2 = 50.0 percent',
    6: 'Pending rows raise the bottom number, so the rates drop',
    7: 'Rejected share of decided applications',
  });

  return (
    <>
      <SceneTitle>Rejection rate per role</SceneTitle>
      <CodeBlock x={40} y={86} w={860} lineH={29} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [6], 2: [7], 3: [3, 4], 4: [2, 3, 4], 6: [6], 7: [1, 2, 3, 4] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label={s <= 1 ? 'applications' : trap ? 'without the WHERE' : 'decided, grouped by role'} columns={flags ? ['id', 'role', 'status', 'flag'] : ['id', 'role', 'status']} rows={rows.map((r) => (flags ? [...r, ''] : [...r]))} rowKeys={rows.map((r) => r[0])} x={40} y={TY} rowH={RH} colW={flags ? [55, 135, 135, 65] : [55, 135, 135]} highlightRows={tint} dimRows={s === 7 ? [0, 1, 2, 3, 4] : []} />
      {APPS.map((r) => {
        const i = rows.indexOf(r);
        const one = r[2] === 'rejected';
        return (
          <Label key={r[0]} x={FLAG_X + 14} y={rowY(Math.max(0, i))} anchor="start" size="sm" mono weight={700} tone={one ? 'accent' : 'muted'} show={flags && i >= 0} delay={s === 3 ? 0.3 + i * 0.25 : 0}>
            {one ? '1' : '0'}
          </Label>
        );
      })}

      <Table label="result" columns={['role', 'decided', 'rejected_pct']} rows={[['Analyst', '', ''], ['Engineer', '', '']]} x={RX} y={TY} rowH={RH} colW={[135, 110, 165]} show={c.at(4)} highlightRows={s === 7 ? { 0: 'success', 1: 'success' } : {}} />
      {cells.map((g, i) => (
        <g key={i}>
          <Label key={`n${trap}`} x={RX + 149} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone={trap ? 'danger' : 'ink'} show={s >= g.step} delay={s === g.step ? g.delay : trap ? 0.7 : 0}>
            {trap ? g.wrongN : g.decided}
          </Label>
          <Label key={`p${trap}`} x={RX + 259} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone={trap ? 'danger' : 'ink'} show={s >= g.step} delay={s === g.step ? g.delay : trap ? 0.7 : 0}>
            {trap ? g.wrongPct : g.pct}
          </Label>
        </g>
      ))}
      {adding >= 0 &&
        GROUP_ROWS[adding]!.map((r, k) => (
          <Travel key={`${s}${r}`} path={[[FLAG_X + 22, rowY(r)], [RX + 288, rowY(adding)]]} label={GROUPED[r]![2] === 'rejected' ? '+1' : '+0'} tone={GROUPED[r]![2] === 'rejected' ? 'accent' : 'muted'} delay={0.3 + k * 0.55} duration={0.95} absorb />
        ))}

      <Label key={s} x={RX} y={610} anchor="start" size="sm" weight={650} tone={trap ? 'danger' : s === 7 ? 'success' : 'accent'} wrap={410} delay={adding >= 0 ? cells[adding]!.delay : 0.4}>
        {note}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Compute the rejection rate for each role',
  steps: [
    { caption: 'Seven job applications. For each role, what share of the **decided** applications was rejected?' },
    { caption: '`WHERE` keeps hired and rejected. A pending application has no decision yet, so those two rows are removed first.' },
    { caption: '`GROUP BY role` makes one group per role. Analyst has three decided applications and Engineer has two.' },
    { caption: '`CASE` gives every row a flag: **1** if it was rejected, **0** if not. Adding the flags then counts the rejections.' },
    { caption: 'Analyst: the flags add up to 2, and there are 3 rows. 2 divided by 3 is **66.7** percent.', duration: 8000 },
    { caption: 'Engineer: one rejection in two decided applications is **50.0** percent.' },
    {
      caption: 'The common mistake is to forget the `WHERE`. The pending rows get flag 0 and are counted in the bottom number. Analyst falls from 66.7 to 50.0, with no error.',
      duration: 9500,
      checkpoint: {
        prompt: 'If the pending rows stay in, what happens to the Analyst rate of 66.7 percent?',
        options: ['It goes up', 'It goes down', 'It stays the same'],
        answer: 1,
        explanation: 'The rejections stay at 2, but now they are divided by 4 rows instead of 3.',
      },
    },
    { caption: 'The result: 66.7 and 50.0 percent. Say it as: *keep only decided rows, flag the rejected ones, sum divided by count*.' },
  ],
  Scene,
});
