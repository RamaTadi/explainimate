'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: server A = info, server B = accent, danger = wrong pairs.
const QUERY = `SELECT SUM(next_at - at) AS uptime
FROM (
  SELECT status, at,
    LEAD(at) OVER (
      PARTITION BY server ORDER BY at) AS next_at
  FROM server_log
) AS paired
WHERE status = 'start';`;

type Ev = readonly [key: string, server: 'A' | 'B', status: string, at: string];
const LOG: Ev[] = [
  ['a1', 'A', 'start', '08:00'],
  ['b1', 'B', 'start', '09:00'],
  ['a2', 'A', 'stop', '12:00'],
  ['b2', 'B', 'stop', '13:00'],
  ['a3', 'A', 'start', '14:00'],
  ['a4', 'A', 'stop', '17:00'],
];
const PARTED = ['a1', 'a2', 'a3', 'a4', 'b1', 'b2'].map((k) => LOG.find((e) => e[0] === k)!);
const NEXT = ['12:00', '14:00', '17:00', 'NULL', '13:00', 'NULL'];
const NEXT_WRONG = ['09:00', '12:00', '13:00', '14:00', '17:00', 'NULL'];
const TONE: Record<string, Tone> = { A: 'info', B: 'accent' };

const TX = 40;
const TY = 392;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const NX = TX + 300;
/** Timeline on the right: 08:00 to 17:00. */
const H0 = 555;
const HW = 44;
const hx = (h: number) => H0 + (h - 8) * HW;
const LANE: Record<string, number> = { A: 470, B: 560 };
const RUNS = [
  { lane: 'A', from: 8, to: 12, label: '4 h', row: 0 },
  { lane: 'A', from: 14, to: 17, label: '3 h', row: 2 },
  { lane: 'B', from: 9, to: 13, label: '4 h', row: 4 },
];
const WRONG = [
  { lane: 'A', from: 8, to: 9, label: '1 h' },
  { lane: 'A', from: 14, to: 17, label: '3 h' },
  { lane: 'B', from: 9, to: 12, label: '3 h' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const rows = s === 0 || trap ? LOG : PARTED;
  const next = trap ? NEXT_WRONG : NEXT;
  const tint: Record<number, Tone> = {};
  rows.forEach((e, i) => {
    if (c.during(1, 2) || (c.during(3, 5) && e[2] === 'start') || s === 7) tint[i] = TONE[e[1]]!;
    if (trap && e[2] === 'start') tint[i] = 'danger';
  });
  const lanes = s >= 4;

  return (
    <>
      <SceneTitle>Total server uptime</SceneTitle>
      <CodeBlock x={40} y={88} w={740} lineH={30} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [5], 2: [4, 5], 3: [8], 4: [1], 6: [5], 7: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label={trap ? 'without PARTITION BY' : s === 0 ? 'server_log' : 'paired'} columns={['server', 'status', 'at', ...(s >= 2 ? ['next_at'] : [])]} rows={rows.map((e) => [e[1], e[2], e[3], ...(s >= 2 ? [''] : [])])} rowKeys={rows.map((e) => e[0])} x={TX} y={TY} rowH={RH} colW={[100, 100, 100, 115]} highlightRows={tint} dimRows={c.during(3, 5) || trap ? rows.flatMap((e, i) => (e[2] === 'stop' ? [i] : [])) : []} />
      {next.map((v, i) => (
        <Label key={`${trap ? 'w' : 'n'}${i}`} x={NX + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={v === 'NULL' ? 'faint' : trap ? 'danger' : 'ink'} show={s >= 2} opacity={(c.during(3, 5) || trap) && rows[i]![2] === 'stop' ? 0.3 : 1} delay={s === 2 ? 1.2 + i * 0.2 : trap ? 0.8 : 0}>
          {v}
        </Label>
      ))}
      {s === 2 && PARTED.map((e, i) => (NEXT[i] === 'NULL' ? null : <Travel key={e[0]} path={[[TX + 245, rowY(i + 1)], [NX + 50, rowY(i)]]} label={NEXT[i]!} tone={TONE[e[1]]!} delay={0.3 + i * 0.2} duration={0.8} absorb />))}

      {(['A', 'B'] as const).map((l) => (
        <Label key={l} x={H0 - 30} y={LANE[l]!} mono size="sm" weight={700} tone={TONE[l]!} show={lanes}>
          {l}
        </Label>
      ))}
      <Arrow from={[H0, 612]} to={[hx(17) + 20, 612]} tone="muted" trim={[0, 0]} show={lanes} />
      {[8, 11, 14, 17].map((h) => (
        <Label key={h} x={hx(h)} y={634} size="xs" mono tone="muted" show={lanes}>
          {`${String(h).padStart(2, '0')}:00`}
        </Label>
      ))}
      {RUNS.map((r, i) => (
        <Box key={i} x={(hx(r.from) + hx(r.to)) / 2} y={LANE[r.lane]!} w={(r.to - r.from) * HW} h={48} label={r.label} mono labelSize="sm" fill="soft" tone={TONE[r.lane]!} show={lanes && !trap} delay={s === 4 ? 1.2 + i * 0.5 : 0} />
      ))}
      {s === 4 && RUNS.map((r, i) => <Travel key={i} path={[[NX + 60, rowY(r.row)], [(hx(r.from) + hx(r.to)) / 2, LANE[r.lane]!]]} label={r.label} tone={TONE[r.lane]!} delay={0.3 + i * 0.5} duration={1} absorb />)}
      {WRONG.map((r, i) => (
        <Box key={`w${i}`} x={(hx(r.from) + hx(r.to)) / 2} y={LANE[r.lane]!} w={(r.to - r.from) * HW} h={48} label={r.to - r.from > 1 ? r.label : '1'} mono labelSize="sm" fill="soft" tone="danger" show={trap} delay={1.2 + i * 0.3} />
      ))}
      <Label key={`t${trap}`} x={H0} y={694} anchor="start" mono weight={700} tone={trap ? 'danger' : 'success'} show={s >= 5} delay={s === 5 ? 0.6 : trap ? 2.2 : 0}>
        {trap ? '1 + 3 + 3 = 07:00:00' : '4 + 3 + 4 = 11:00:00'}
      </Label>

      <Label key={`n${s}`} x={500} y={rowY(2)} anchor="start" size="sm" weight={600} tone="muted" wrap={450} show={s <= 3}>
        {c.pick<string>({ 0: 'Each start and its stop are on two different rows', 1: 'One group per server, in time order', 2: 'Each row reads the time from the row below, in the same group', 3: 'A stop row would measure downtime, so only start rows are kept' })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Put each stop next to its start',
  steps: [
    { caption: 'A log of when two servers started and stopped. We want the **total time** both servers were running, added together.' },
    { caption: '`PARTITION BY server` keeps the rows of each server together, and `ORDER BY at` puts them in time order.' },
    { caption: '`LEAD(at)` copies the time from the **next row** of the same server. The last event of each server has no next row, so it gets NULL ("no value").', duration: 9000 },
    { caption: 'The outer query keeps only the **start** rows. Each one now holds both its start time and its stop time.' },
    { caption: 'Now subtract: `next_at - at`. Server A ran for 4 hours and 3 hours, and server B for 4 hours.', duration: 8000 },
    { caption: '`SUM` adds the three runs: **11 hours**.' },
    {
      caption: 'Without `PARTITION BY`, the next row can belong to the **other** server. A\'s start at 08:00 is paired with B\'s start at 09:00, and the total is only 7 hours.',
      duration: 11000,
      checkpoint: {
        prompt: 'We remove `PARTITION BY server`. Which time does `LEAD` put next to A\'s start at 08:00?',
        options: ['12:00, when A stops', '09:00, when B starts'],
        answer: 1,
        explanation: 'Without partitions, the next row is simply the next event in the whole log, whichever server it belongs to.',
      },
    },
    { caption: 'The correct answer is `11:00:00`. Say it as: *LEAD per server puts each stop next to its start, then I sum the start rows*.' },
  ],
  Scene,
});
