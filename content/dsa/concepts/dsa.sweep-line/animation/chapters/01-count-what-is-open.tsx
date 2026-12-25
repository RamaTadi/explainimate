'use client';
import { Box, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   meetings ink, active ones at the sweep line info
 *   start events (+1) success · end events (-1) danger
 *   the sweep line and the counter accent
 */

const MEETINGS: [number, number][] = [
  [1, 5],
  [2, 6],
  [4, 8],
  [6, 9],
  [8, 10],
];
// events sorted by time; at a tie the end (-1) comes first
const EVENTS = MEETINGS.flatMap(([s, e]) => [
  { t: s, d: 1 },
  { t: e, d: -1 },
]).sort((a, b) => a.t - b.t || a.d - b.d);
const COUNTS = EVENTS.reduce<number[]>((acc, ev) => [...acc, (acc[acc.length - 1] ?? 0) + ev.d], []);

const TX = (t: number) => 95 + t * 75;
const ROW = (r: number) => 200 + r * 52;
const AXIS_Y = 470;
const EV_Y = 530;

// step -> events processed
const DONE: Record<number, number> = { 0: 0, 3: 3, 4: 4, 5: 6, 6: 10 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const p = c.pick(DONE);
  const showEvents = s >= 1;
  const sweeping = s >= 2;
  const now = p > 0 ? EVENTS[p - 1]!.t : 0;
  const active = p > 0 ? COUNTS[p - 1]! : 0;
  const best = p > 0 ? Math.max(...COUNTS.slice(0, p)) : 0;
  const peak = s >= 6;

  const barTone = (r: number): Tone => {
    const [a, b] = MEETINGS[r]!;
    if (peak) return a <= 4 && 4 < b ? 'success' : 'faint';
    if (sweeping && s <= 5 && p > 0 && a <= now && now < b) return 'info';
    return 'ink';
  };
  // ties at the same time sit side by side: end on the left, start on the right
  const evX = (i: number) => {
    const ev = EVENTS[i]!;
    const tie = EVENTS.filter((e) => e.t === ev.t).length > 1;
    return TX(ev.t) + (tie ? (ev.d < 0 ? -24 : 24) : 0);
  };

  return (
    <>
      <SceneTitle sub="+1 at each start, −1 at each end, keep a running count">Sweep line</SceneTitle>

      {MEETINGS.map(([a, b], r) => (
        <Box key={`m${r}`} x={(TX(a) + TX(b)) / 2} y={ROW(r)} w={TX(b) - TX(a)} h={40} label={`[${a},${b})`} labelSize="xs" mono tone={barTone(r)} fill="soft" radius={8} />
      ))}
      <line x1={TX(0)} x2={TX(11)} y1={AXIS_Y} y2={AXIS_Y} style={{ stroke: 'var(--c-line)', strokeWidth: 2 }} />
      {Array.from({ length: 11 }, (_, t) => t).map((t) => (
        <Label key={`t${t}`} x={TX(t)} y={AXIS_Y + 20} size="xs" mono tone="faint">{String(t)}</Label>
      ))}

      {/* events */}
      {EVENTS.map((ev, i) => (
        <Box key={`e${i}`} x={evX(i)} y={EV_Y} w={42} h={36} label={ev.d > 0 ? '+1' : '−1'} labelSize="xs" mono tone={sweeping && i >= p ? 'muted' : ev.d > 0 ? 'success' : 'danger'} fill={sweeping && i < p ? 'soft' : 'surface'} show={showEvents} delay={s === 1 ? i * 0.12 : 0} radius={6} />
      ))}

      {/* the sweep line */}
      <Place x={TX(now)} show={sweeping && s <= 6}>
        <line x1={0} x2={0} y1={170} y2={EV_Y - 26} style={{ stroke: 'var(--c-accent)', strokeWidth: 3 }} />
      </Place>

      <Box x={380} y={670} w={220} h={80} tag="active right now" mono label={String(active)} labelSize="lg" tone="accent" fill="soft" show={sweeping} />
      <Box x={620} y={670} w={220} h={80} tag="max so far = rooms" mono label={String(best)} labelSize="lg" tone="success" fill="soft" show={sweeping} glow={peak} />
      <Label x={500} y={650} size="sm" tone="muted" wrap={760} show={s === 0}>rooms needed = the most meetings running at one moment</Label>
      <Label x={TX(6)} y={EV_Y + 40} size="xs" tone="danger" show={s >= 2 && s <= 5}>end before start</Label>
    </>
  );
}

export default defineChapter({
  title: 'Count what is open',
  steps: [
    { caption: 'Five meetings. How many rooms do they need? Exactly as many as the **most meetings running at the same moment**. A sweep line finds that moment.', duration: 8500 },
    { caption: 'Turn every meeting into two **events**: **+1** at its start, one more meeting running, and **−1** at its end, one fewer. Ten events in all.', duration: 9000 },
    { caption: 'Sort the events by time. A vertical **sweep line** will move left to right, stopping only at events, while a counter tracks how many meetings are running.', duration: 9000 },
    { caption: 'Times 1, 2 and 4 are starts: the counter climbs to 1, 2, **3**. Three meetings run at once, so the maximum is 3.', duration: 8500 },
    { caption: 'Time 5 is an end: `[1,5)` finishes and the counter drops to 2.', duration: 6500 },
    {
      caption: 'At time 6 one meeting ends and another starts. Process the **end first**: the counter goes 2 → 1 → 2. The freed room is reused, so the new meeting needs no extra room.',
      duration: 11000,
      checkpoint: { prompt: 'At time 6, [2,6) ends and [6,9) starts. Which event should the sweep handle first?', options: ['The end (−1), then the start (+1)', 'The start (+1), then the end (−1)', 'The order never matters'], answer: 0, explanation: 'The meeting that ends at 6 frees its room for the one starting at 6. Handling the start first would briefly count both, which can overstate the rooms needed.' },
    },
    { caption: 'The sweep finishes: 1, 2, 1, 0. The counter never beat 3. Answer: **3 rooms**, needed between times 4 and 5 when `[1,5)`, `[2,6)` and `[4,8)` overlap.', duration: 10000 },
    { caption: 'Why it is correct: between two events nothing changes, so checking at events sees every overlap. Cost: 2n events, sorted in O(n log n), swept in O(n).', duration: 9500 },
    { caption: 'Interview answer: turn each interval into +1 at its start and −1 at its end, sort with ends first on ties, and sweep with a counter. Its maximum is the most overlapping intervals, the rooms needed. O(n log n).', duration: 10500 },
  ],
  Scene,
});
