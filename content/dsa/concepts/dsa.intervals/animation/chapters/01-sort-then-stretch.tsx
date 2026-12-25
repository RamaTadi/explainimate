'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input intervals ink · the interval being checked accent
 *   the merged interval being built info · finished merged intervals success
 *   intervals already absorbed faint
 */

const INPUT: [number, number][] = [
  [2, 6],
  [8, 10],
  [1, 3],
  [3, 5],
  [15, 18],
  [9, 12],
];
const SORTED = INPUT.map((iv, id) => ({ id, s: iv[0], e: iv[1] })).sort((a, b) => a.s - b.s);

function mergeFirst(k: number) {
  const out: [number, number][] = [];
  for (const { s, e } of SORTED.slice(0, k)) {
    const last = out[out.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);
    else out.push([s, e]);
  }
  return out;
}

const TX = (t: number) => 120 + t * 40;
const ROW = (r: number) => 210 + r * 50;
const AXIS_Y = 520;
const OUT_Y = 620;

// step -> sorted intervals scanned so far
const DONE: Record<number, number> = { 0: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 6 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sorted = s >= 1;
  const k = c.pick(DONE);
  const merged = mergeFirst(k);
  const cur = s >= 2 && s <= 5 ? k - 1 : -1;
  const lastEnd = merged.length ? merged[merged.length - 1]![1] : null;

  return (
    <>
      <SceneTitle sub="sort by start, then stretch or start new">Merging intervals</SceneTitle>

      {/* axis */}
      <line x1={TX(0)} x2={TX(19)} y1={AXIS_Y} y2={AXIS_Y} style={{ stroke: 'var(--c-line)', strokeWidth: 2 }} />
      {[0, 2, 4, 6, 8, 10, 12, 14, 16, 18].map((t) => (
        <Label key={`t${t}`} x={TX(t)} y={AXIS_Y + 22} size="xs" mono tone="faint">{String(t)}</Label>
      ))}

      {/* input intervals: input order, then sorted by start */}
      {SORTED.map((iv) => {
        const r = sorted ? SORTED.indexOf(iv) : iv.id;
        let tone: Tone = 'ink';
        if (sorted && s >= 2) tone = r === cur ? 'accent' : r < k ? 'faint' : 'ink';
        return (
          <Box key={`iv${iv.id}`} x={(TX(iv.s) + TX(iv.e)) / 2} y={ROW(r)} w={TX(iv.e) - TX(iv.s)} h={40} label={`[${iv.s},${iv.e}]`} labelSize="xs" mono tone={tone} fill="soft" radius={8} />
        );
      })}
      <Label x={60} y={150} size="xs" tone="faint" anchor="start" show={!sorted}>input order</Label>
      <Label x={60} y={150} size="xs" tone="faint" anchor="start" show={sorted}>sorted by start</Label>

      {/* the "last merged end" line */}
      {lastEnd !== null && s <= 6 && (
        <>
          <line x1={TX(lastEnd)} x2={TX(lastEnd)} y1={186} y2={AXIS_Y - 6} style={{ stroke: 'var(--c-info)', strokeWidth: 2, strokeDasharray: '6 6' }} />
          <Label x={TX(lastEnd)} y={168} size="xs" tone="info">{`last end = ${lastEnd}`}</Label>
        </>
      )}

      {/* merged output */}
      <Label x={60} y={OUT_Y} size="sm" tone="muted" anchor="start" show={s >= 2}>merged</Label>
      {merged.map(([a, b], i) => {
        const building = i === merged.length - 1 && s <= 5;
        return <Box key={`m${i}`} x={(TX(a) + TX(b)) / 2} y={OUT_Y} w={TX(b) - TX(a)} h={46} label={`[${a},${b}]`} labelSize="xs" mono tone={building ? 'info' : 'success'} fill="soft" radius={8} glow={s === 4 && i === 0} />;
      })}
      {cur >= 0 && <Arrow key={`a${cur}`} from={[TX(SORTED[cur]!.s), ROW(cur) + 22]} to={[TX(SORTED[cur]!.s), OUT_Y - 26]} tone="accent" dashed draw />}

      <Label x={500} y={712} size="sm" tone="info" weight={620} show={s === 3}>2 ≤ 3: overlap → end = max(3, 6) = 6</Label>
      <Label x={500} y={712} size="sm" tone="info" weight={620} show={s === 4}>3 ≤ 6: overlap → end = max(6, 5) = 6</Label>
      <Label x={500} y={712} size="sm" tone="success" weight={620} show={s === 5}>8 &gt; 6: gap → start a new interval</Label>
      <Label x={500} y={712} size="sm" tone="success" weight={620} show={s === 7}>sort O(n log n) + one scan O(n)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Sort, then stretch or start new',
  steps: [
    { caption: 'Six meetings as **intervals** `[start, end]`. Merge every group that overlaps into one interval. In this order, an interval may overlap one far down the list, so comparing neighbours is not enough yet.', duration: 10500 },
    { caption: '**Sort by start.** Now anything that overlaps must touch the interval merged most recently. One left-to-right pass will do.', duration: 8500 },
    { caption: 'Take `[1,3]` as the first merged interval. Its end, 3, is the line to beat.', duration: 6500 },
    { caption: '`[2,6]` starts at 2, which is **at or before** the last end 3: they overlap. **Stretch** the end to 6. The merged interval is now `[1,6]`.', duration: 9000 },
    {
      caption: '`[3,5]` starts at 3 ≤ 6, so it overlaps, but it ends at 5, inside `[1,6]`. The end stays **6**: always take `max(end, e)`.',
      duration: 10000,
      checkpoint: { prompt: 'The merged interval is [1,6] and [3,5] arrives. What is the merged interval afterwards?', options: ['[1,5]', '[1,6]', '[3,6]'], answer: 1, explanation: '3 ≤ 6, so they overlap, and the new end is max(6, 5) = 6. Setting end = 5 would shrink the interval and lose part of [2,6].' },
    },
    { caption: '`[8,10]` starts at 8, after the end 6: there is a **gap**. `[1,6]` is finished; start a new merged interval `[8,10]`.', duration: 9000 },
    { caption: '`[9,12]` overlaps and stretches it to `[8,12]`. `[15,18]` starts after 12, so it stands alone. Result: `[1,6], [8,12], [15,18]`.', duration: 9500 },
    { caption: 'Cost: sorting is O(n log n) and the scan is O(n). The same sort-then-compare idea answers "can one person attend all meetings?": after sorting, no start may come before the previous end.', duration: 10500 },
    { caption: 'Interview answer: sort by start, then scan. If the next start is at or before the last merged end, extend the end to the max of both ends; otherwise start a new interval. O(n log n).', duration: 9500 },
  ],
  Scene,
});
