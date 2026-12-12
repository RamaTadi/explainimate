'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   meetings ink · the "room busy until" line info
 *   meetings taken by earliest finish success · skipped (overlap) danger
 *   the earliest-start attempt accent
 */

const INPUT: [number, number][] = [
  [5, 7],
  [0, 6],
  [8, 9],
  [1, 4],
  [5, 9],
  [3, 5],
];
const MEET = INPUT.map(([s, e], id) => ({ id, s, e }));
const BY_END = [...MEET].sort((a, b) => a.e - b.e); // stable: (8,9) stays before (5,9)

// earliest-finish scan, recorded in order so each step can show a prefix of it
const SCAN: { id: number; take: boolean; lastEnd: number }[] = [];
{
  let last = -Infinity;
  for (const m of BY_END) {
    const take = m.s >= last;
    if (take) last = m.e;
    SCAN.push({ id: m.id, take, lastEnd: last });
  }
}
// earliest-start attempt, for the trap step
const START_PICKS = new Set<number>();
{
  let last = -Infinity;
  for (const m of [...MEET].sort((a, b) => a.s - b.s)) {
    if (m.s >= last) {
      START_PICKS.add(m.id);
      last = m.e;
    }
  }
}

const TX = (t: number) => 150 + t * 76;
const ROW = (r: number) => 190 + r * 52;
const AXIS_Y = 500;
const OUT_Y = 585;

// step -> how many meetings of the sorted scan are decided
const DECIDED: Record<number, number> = { 0: 0, 3: 1, 4: 3, 5: 4, 6: 6 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sorted = s >= 2;
  const k = sorted ? c.pick(DECIDED) : 0;
  const decided = SCAN.slice(0, k);
  const lastEnd = decided.length ? decided[decided.length - 1]!.lastEnd : null;
  const taken = decided.filter((d) => d.take).map((d) => d.id);
  const trap = s === 1;

  return (
    <>
      <SceneTitle sub="one room: hold as many meetings as possible, no overlaps">Earliest finish first</SceneTitle>

      <line x1={TX(0)} x2={TX(10)} y1={AXIS_Y} y2={AXIS_Y} style={{ stroke: 'var(--c-line)', strokeWidth: 2 }} />
      {Array.from({ length: 11 }, (_, t) => (
        <Label key={`t${t}`} x={TX(t)} y={AXIS_Y + 22} size="xs" mono tone="faint">{String(t)}</Label>
      ))}
      <Label x={40} y={160} anchor="start" size="xs" tone="faint">{sorted ? 'sorted by end time' : 'input order'}</Label>

      {MEET.map((m) => {
        const r = sorted ? BY_END.indexOf(m) : m.id;
        const d = decided.find((x) => x.id === m.id);
        let tone: Tone = 'ink';
        if (trap) tone = START_PICKS.has(m.id) ? 'accent' : 'faint';
        else if (d) tone = d.take ? 'success' : 'danger';
        const glow = s === 7 && m.id === BY_END[0]!.id;
        return (
          <Box key={`m${m.id}`} x={(TX(m.s) + TX(m.e)) / 2} y={ROW(r)} w={TX(m.e) - TX(m.s)} h={40} label={`[${m.s},${m.e}]`} labelSize="xs" mono tone={tone} fill={tone === 'faint' ? 'surface' : 'soft'} radius={8} glow={glow} glowTone="success" />
        );
      })}

      {lastEnd !== null && s <= 6 && (
        <>
          <line x1={TX(lastEnd)} x2={TX(lastEnd)} y1={170} y2={AXIS_Y - 8} style={{ stroke: 'var(--c-info)', strokeWidth: 2, strokeDasharray: '6 6' }} />
          <Label x={TX(lastEnd)} y={150} size="xs" tone="info">{`busy until ${lastEnd}`}</Label>
        </>
      )}

      <Label x={40} y={OUT_Y} anchor="start" size="sm" tone="muted" show={s >= 3}>chosen</Label>
      {sorted &&
        taken.map((id) => {
          const m = MEET[id]!;
          return <Box key={`o${id}`} x={(TX(m.s) + TX(m.e)) / 2} y={OUT_Y} w={TX(m.e) - TX(m.s)} h={44} label={`[${m.s},${m.e}]`} labelSize="xs" mono tone="success" fill="soft" radius={8} from="up" delay={0.6} />;
        })}

      <Label x={500} y={OUT_Y} size="md" tone="accent" weight={650} show={trap}>earliest start: only 2 meetings</Label>
      <Label x={500} y={650} size="sm" tone="danger" show={s === 4}>3 &lt; 4 and 0 &lt; 4: they overlap [1,4] → skip</Label>
      <Label x={500} y={650} size="sm" tone="success" show={s === 5}>5 ≥ 4: no overlap → take it</Label>
      <Label x={500} y={650} size="md" tone="success" weight={650} show={s === 6}>3 meetings, the most possible</Label>
      <Label x={500} y={650} size="sm" tone="success" show={s === 7}>ends first → blocks the least → leaves the most room · O(n log n)</Label>
      <Box x={500} y={712} w={940} h={52} label="sort by end; take each meeting that starts at or after the last end" labelSize="sm" tone="success" fill="soft" show={s >= 8} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Take the earliest finisher',
  steps: [
    { caption: 'Six meetings as `[start, end]` and **one room**. Goal: hold as many meetings as possible with no two overlapping. Which meeting should we commit to first?', duration: 9500 },
    { caption: 'A natural guess: take whatever **starts first**. That is `[0,6]`, and it blocks `[1,4]`, `[3,5]` and `[5,7]`. Only `[8,9]` fits afterwards: **2 meetings**. Starting early is not what matters.', duration: 12000 },
    { caption: 'Instead, **sort by end time**. The greedy rule: take the meeting that finishes earliest, because it keeps the room busy for the shortest time.', duration: 9000 },
    {
      caption: 'Take `[1,4]`, the earliest finisher. The room is now **busy until 4**: any later pick must start at 4 or after.',
      duration: 8500,
      checkpoint: { prompt: 'Sorted by end time, which meeting does the greedy rule take first?', options: ['[0,6], it starts first', '[1,4], it ends first', '[3,5]'], answer: 1, explanation: '[1,4] has the smallest end time, so it frees the room soonest and leaves the most time for other meetings.' },
    },
    { caption: '`[3,5]` starts at 3 and `[0,6]` at 0, both before 4: they overlap `[1,4]`, so **skip** them.', duration: 8000 },
    { caption: '`[5,7]` starts at 5, after 4: **take it**. The room is busy until 7. (A meeting starting exactly at the last end would also fit: the test is `start >= last_end`.)', duration: 10000 },
    { caption: '`[8,9]` starts after 7: take it. `[5,9]` starts before 9: skip. Result: **3 meetings**, and no schedule fits 4.', duration: 9000 },
    { caption: 'Why earliest end is safe: whatever a best schedule starts with, swapping in the earliest finisher cannot cause a clash, since it ends no later. Cost: O(n log n) to sort plus one O(n) scan.', duration: 12000 },
    { caption: 'Interview line: sort meetings by end time, keep the end of the last one taken, and take each meeting that starts at or after it. Finishing earliest leaves the most room for the rest. O(n log n).', duration: 11000 },
  ],
  Scene,
});
