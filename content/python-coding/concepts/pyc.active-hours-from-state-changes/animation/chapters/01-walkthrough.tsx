'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Timeline, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: customer A info · customer B warning · current row accent · midnight / the mistake danger · final answer success
 */

const LOOP = 'on_since = {}\nactive = defaultdict(float)\nfor cust, t, state in log:\n    if state == "on":\n        on_since[cust] = t\n    else:\n        start = on_since.pop(cust)\n        for day, h in split(start, t):\n            active[cust, day] += h';
const SPLIT = 'def split(start, end):\n    while start < end:\n        midnight = datetime.combine(start + DAY, time())\n        stop = min(end, midnight)\n        yield start.date(), (stop - start) / HOUR\n        start = stop';
const LOG: [string, string, string][] = [
  ['A', '05-01 09:00', 'on'],
  ['B', '05-01 10:00', 'on'],
  ['A', '05-01 12:00', 'off'],
  ['B', '05-01 14:00', 'off'],
  ['A', '05-01 21:00', 'on'],
  ['A', '05-02 02:00', 'off'],
];
const TX = 200;
const TW = 740;
const sx = (h: number) => TX + ((h - 8) / 20) * TW;
const TY = 445;
const LH = 58;
const AY = 690;
const ANSWER: { id: string; x: number; tone: Tone }[] = [
  { id: 'A 05-01', x: 185, tone: 'info' },
  { id: 'B 05-01', x: 485, tone: 'warning' },
  { id: 'A 05-02', x: 785, tone: 'info' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const inSplit = c.during(6, 7);
  const now = c.pick({ 0: 28, 1: 10.4, 2: 12, 3: 14, 4: 21.4, 5: 26, 8: 26 });
  const row = c.pick<number[]>({ 0: [], 1: [0, 1], 2: [2], 3: [3], 4: [4], 5: [5], 8: [] });
  const tint: Record<number, Tone> = {};
  row.forEach((i) => { tint[i] = 'accent'; });
  const hours = c.pick<(number | null)[]>({ 0: [null, null, null], 2: [3, null, null], 3: [3, 4, null], 6: [6, 4, null], 7: [6, 4, 2] });
  const fresh = c.pick({ 0: -1, 2: 0, 3: 1, 4: -1, 6: 0, 7: 2, 8: -1 });
  const chip = c.pick<{ from: number; lane: number; to: number; label: string; tone: Tone } | null>({
    0: null,
    2: { from: 10.5, lane: 0, to: 0, label: '3 h', tone: 'info' },
    3: { from: 12, lane: 1, to: 1, label: '4 h', tone: 'warning' },
    4: null,
    6: { from: 22.5, lane: 0, to: 0, label: '3 h', tone: 'info' },
    7: { from: 25, lane: 0, to: 2, label: '2 h', tone: 'info' },
    8: null,
  });
  const cut = s >= 6;
  const mem = c.pick<[string, string][]>({ 0: [], 1: [['A', '09:00'], ['B', '10:00']], 2: [['B', '10:00']], 3: [], 4: [['A', '21:00']], 5: [] });

  return (
    <>
      <SceneTitle sub="hours per customer and day">Active hours from an on/off log</SceneTitle>
      {inSplit ? (
        <CodeBlock key="split" x={40} y={125} w={925} lineH={38} code={SPLIT} focus highlight={s === 6 ? [3, 4, 5] : [2, 4, 5]} />
      ) : (
        <CodeBlock key="loop" x={40} y={125} w={606} lineH={29} code={LOOP} focus highlight={c.pick<number[]>({ 0: [], 1: [4, 5], 2: [6, 7, 8, 9], 4: [4, 5], 5: [7, 8], 8: [8, 9], 9: [] })} />
      )}
      <Table columns={['cust', 'time', 'state']} colW={[60, 172, 76]} rowH={38} x={658} y={125} rows={LOG} highlightRows={tint} show={!inSplit} />

      <Timeline
        lanes={[
          { id: 'A', label: 'A', segments: [{ start: 9, end: 12, tone: 'info' }, ...(cut ? [{ start: 21, end: 23.9, tone: 'info' as Tone }, { start: 24.1, end: 26, tone: 'info' as Tone }] : [{ start: 21, end: 26, tone: 'info' as Tone }])] },
          { id: 'B', label: 'B', segments: [{ start: 10, end: 14, tone: 'warning' }] },
        ]}
        x={150} y={TY} w={TX + TW - 150} labelW={50} laneH={LH} domain={[8, 28]} until={now} ticks={[9, 12, 14, 21, 26]} tickFormat={(h) => `${String(h % 24).padStart(2, '0')}:00`}
      />
      <Box x={sx(24)} y={TY + LH} w={3} h={2 * LH + 8} tone="danger" fill="solid" radius={1} show={s >= 5 || s === 0} />
      <Label x={sx(24)} y={TY - 18} size="sm" tone="danger" show={s >= 5 || s === 0}>midnight</Label>
      <Label x={40} y={TY - 18} anchor="start" size="sm" mono tone="muted" show={c.during(1, 5)}>on_since</Label>
      {mem.map(([k, v]) => (
        <Label key={`${k}${v}`} x={40} y={TY + LH * (k === 'A' ? 0.5 : 1.5)} anchor="start" size="sm" mono weight={650} tone={k === 'A' ? 'info' : 'warning'} show={c.during(1, 5)} delay={1}>{v}</Label>
      ))}
      <Label key={`q${s}`} x={sx(16)} y={TY - 18} anchor="start" size="sm" tone="danger" weight={650} show={s === 5} delay={1.2}>5 hours, two days</Label>

      {ANSWER.map((a, i) => (
        <g key={a.id}>
          <Box x={a.x} y={AY} w={260} h={62} tone={s >= 8 ? 'success' : hours[i] == null ? 'faint' : a.tone} fill={s >= 8 ? 'soft' : 'surface'} dashed={hours[i] == null} show={s >= 1} />
          <Label x={a.x - 112} y={AY} anchor="start" size="sm" mono tone="muted" show={s >= 1}>{a.id}</Label>
          <Label key={`v${hours[i]}`} x={a.x + 112} y={AY} anchor="end" size="md" mono weight={700} tone={s >= 8 ? 'success' : a.tone} show={hours[i] != null} delay={fresh === i ? 2.1 : 0}>{`${hours[i]} h`}</Label>
        </g>
      ))}
      {chip && <Travel key={`t${s}`} path={[[sx(chip.from), TY + LH * (chip.lane + 0.5)], [ANSWER[chip.to]!.x + 70, AY]]} label={chip.label} tone={chip.tone} delay={1} duration={1.1} absorb />}
    </>
  );
}

export default defineChapter({
  title: 'Active hours per day from an on/off log',
  steps: [
    { caption: 'Six log rows for customers A and B. Each says who, when, and `on` or `off`. We want the active hours per customer **and per day**.' },
    { caption: 'An `on` starts a stretch, but we can’t know its length yet. So remember the start time in `on_since`, one entry **per customer**.', duration: 7500 },
    { caption: 'A switches off at 12:00. The stored start is 09:00, so that is **3 hours** for A on 05-01.', duration: 7000 },
    { caption: 'B switches off at 14:00, after starting at 10:00: **4 hours**. The rows of A and B were mixed, but the dictionary kept them apart.', duration: 8000 },
    { caption: 'A comes back at 21:00. Remember the new start.', duration: 5000 },
    { caption: 'A switches off at 02:00 the **next day**. That is 5 hours, but they do not all belong to 05-01.', duration: 7000 },
    {
      caption: '`split` cuts at midnight. The first piece stops at `min(end, midnight)`: **3 hours** more for 05-01, which makes 6.',
      duration: 8500,
      checkpoint: {
        prompt: 'A was on from 21:00 to 02:00. How should the 5 hours be shared?',
        options: ['5 for 05-01', '3 for 05-01 and 2 for 05-02', '2.5 for each day'],
        answer: 1,
        explanation: 'From 21:00 to midnight is 3 hours, from midnight to 02:00 is 2.',
      },
    },
    { caption: 'The `while` loop runs again from midnight. This time the real end comes first: **2 hours** for 05-02.', duration: 7000 },
    { caption: 'The result: A was active 6 hours on 05-01 and 2 on 05-02, B 4 hours on 05-01.', duration: 6000 },
    { caption: 'In the interview: a dictionary with each customer’s last `on`, close the stretch at `off`, cut it **at midnight**. Then ask about missing or repeated rows.' },
  ],
  Scene,
});
