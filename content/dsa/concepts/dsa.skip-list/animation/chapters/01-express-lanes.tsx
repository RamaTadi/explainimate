'use client';
import { Arrow, Box, Highlight, Label, Place, SceneTitle, Sweep, along, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   where the search is / its path   accent
 *   next node, smaller: move right   info
 *   next node overshoots: drop down  danger
 *   found / newly inserted           success
 *   ordinary node                    ink
 */

// value -> how many lanes it is on (lane 0 is the full sorted list)
const BASE: [number, number][] = [[3, 1], [7, 2], [12, 1], [19, 3], [25, 1], [31, 2], [38, 1], [44, 3], [50, 1]];
const INSERTED: [number, number][] = ([...BASE, [22, 2]] as [number, number][]).sort((a, b) => a[0] - b[0]);
const LANES = 3;
const TARGET = 38;
const HEAD_X = 95;
const colX = (k: number) => 186 + k * 76;
const laneY = (l: number) => 520 - l * 100;

type At = number | null; // null = head
interface Frame { lvl: number; at: At; peek: number | null; verdict: 'move' | 'drop' | 'found' | null; note: string }

// The skip-list search for TARGET, computed lane by lane.
const nextOn = (nodes: [number, number][], at: At, lvl: number) => nodes.find(([v, h]) => h > lvl && (at === null || v > at))?.[0] ?? null;
const FR: Frame[] = [];
{
  let at: At = null;
  FR.push({ lvl: LANES - 1, at, peek: null, verdict: null, note: 'start at the head of the top lane' });
  for (let lvl = LANES - 1; lvl >= 0; lvl--) {
    for (;;) {
      const nx = nextOn(BASE, at, lvl);
      if (nx !== null && nx < TARGET) {
        FR.push({ lvl, at, peek: nx, verdict: 'move', note: `${nx} < ${TARGET}: move right` });
        at = nx;
        FR.push({ lvl, at, peek: null, verdict: null, note: `${nx} < ${TARGET}: move right` });
        continue;
      }
      if (lvl > 0) {
        FR.push({ lvl, at, peek: nx, verdict: 'drop', note: nx === null ? 'end of lane: drop down' : `${nx} ≥ ${TARGET}: drop down` });
        FR.push({ lvl: lvl - 1, at, peek: null, verdict: null, note: nx === null ? 'end of lane: drop down' : `${nx} ≥ ${TARGET}: drop down` });
      } else {
        FR.push({ lvl, at, peek: nx, verdict: nx === TARGET ? 'found' : 'drop', note: nx === TARGET ? `next is ${TARGET}: found` : 'not in the list' });
        if (nx === TARGET) FR.push({ lvl, at: nx, peek: null, verdict: 'found', note: `next is ${TARGET}: found` });
      }
      break;
    }
  }
}
const LAST = FR.length - 1;
const COMPARISONS = FR.filter((f) => f.peek !== null).length; // 5
const DROP1 = FR.findIndex((f, k) => k > 0 && f.lvl === LANES - 2 && f.peek === null);
const DROP2 = FR.findIndex((f, k) => k > 0 && f.lvl === 0 && f.peek === null);
const LINEAR = BASE.findIndex(([v]) => v === TARGET) + 1; // 7 nodes walked

function Lanes({ nodes, v, mode }: { nodes: [number, number][]; v: number; mode: 'walk' | 'search' | 'still' }) {
  const c = useLessonClock();
  const s = c.step;
  const xOf = (val: At) => (val === null ? HEAD_X : colX(nodes.findIndex(([x]) => x === val)));
  const f = Math.max(0, Math.min(LAST, Math.floor(v)));
  const A = FR[f]!;
  const B = FR[Math.min(LAST, f + 1)]!;
  const t = v - f;
  const cur = mode === 'search' ? (t > 0.02 ? B : A) : FR[LAST]!;
  const visited = new Set<string>();
  if (mode !== 'walk' && s >= 2 && s <= 5) for (let k = 0; k <= (mode === 'search' ? (t > 0.02 ? f + 1 : f) : LAST); k++) visited.add(`${FR[k]!.lvl}-${FR[k]!.at}`);
  const walkPts: Point[] = [[HEAD_X, laneY(0)], ...BASE.slice(0, LINEAR).map((_, k) => [colX(k), laneY(0)] as Point)];
  let marker: Point | null = null;
  if (mode === 'walk') marker = along(walkPts, v);
  else if (mode === 'search') {
    const pa: Point = [xOf(A.at), laneY(A.lvl)];
    const pb: Point = [xOf(B.at), laneY(B.lvl)];
    marker = [pa[0] + (pb[0] - pa[0]) * t, pa[1] + (pb[1] - pa[1]) * t];
  } else if (s >= 2 && s <= 5) marker = [xOf(cur.at), laneY(cur.lvl)];
  const lanesShown = s === 0 ? 1 : LANES;

  return (
    <>
      {marker && <Highlight x={marker[0]} y={marker[1]} w={78} h={64} tone="accent" />}
      {Array.from({ length: lanesShown }, (_, l) => {
        const onLane = nodes.filter(([, h]) => h > l);
        const chain: [At, number][] = onLane.map(([val], k) => [k === 0 ? null : onLane[k - 1]![0], val]);
        const lastX = onLane.length ? xOf(onLane[onLane.length - 1]![0]) : HEAD_X;
        return (
          <Place key={`lane-${l}`} delay={s === 1 ? l * 0.6 : 0}>
            <Box x={HEAD_X} y={laneY(l)} w={70} h={44} label="head" labelSize="xs" tone={visited.has(`${l}-null`) ? 'accent' : 'muted'} fill="surface" tag={`lane ${l}`} />
            {chain.map(([from, to]) => (
              <Arrow key={`a-${l}-${from}`} from={[xOf(from) + (from === null ? 35 : 27), laneY(l)]} to={[xOf(to) - 27, laneY(l)]} tone="faint" draw={false} />
            ))}
            <Arrow from={[lastX + 27, laneY(l)]} to={[935, laneY(l)]} tone="faint" draw={false} />
            <Label x={962} y={laneY(l)} size="xs" mono tone="faint">None</Label>
            {onLane.map(([val]) => {
              let tone: Tone = 'ink';
              if (mode !== 'walk' && cur.peek === val && cur.lvl === l && s >= 2 && s <= 4) tone = cur.verdict === 'move' ? 'info' : cur.verdict === 'found' ? 'success' : 'danger';
              else if (visited.has(`${l}-${val}`)) tone = val === TARGET ? 'success' : 'accent';
              else if (val === 22 && s >= 6) tone = 'success';
              else if (mode === 'walk' && l === 0) {
                const k = nodes.findIndex(([x]) => x === val);
                if (k + 1 <= v) tone = val === TARGET ? 'success' : 'accent';
              }
              return <Box key={`n-${l}-${val}`} x={xOf(val)} y={laneY(l)} w={54} h={44} label={String(val)} labelSize="sm" mono tone={tone} fill={tone === 'ink' ? 'surface' : 'soft'} />;
            })}
          </Place>
        );
      })}
      {mode === 'search' && <Label x={500} y={620} size="sm" mono tone={cur.verdict === 'drop' ? 'danger' : cur.verdict === 'found' ? 'success' : 'accent'} weight={620}>{cur.note}</Label>}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const mode = s === 0 ? 'walk' : s >= 2 && s <= 4 ? 'search' : 'still';
  const values = s === 0 ? [0, LINEAR] : s === 2 ? Array.from({ length: DROP1 + 1 }, (_, k) => k) : s === 3 ? Array.from({ length: DROP2 - DROP1 + 1 }, (_, k) => DROP1 + k) : s === 4 ? Array.from({ length: LAST - DROP2 + 1 }, (_, k) => DROP2 + k) : [s === 1 ? 0 : LAST];
  return (
    <>
      <SceneTitle sub="a sorted linked list with express lanes on top">Skip list</SceneTitle>
      <Label x={500} y={160} size="sm" tone="ink" show={s <= 5}>{`search for ${TARGET}`}</Label>
      <Sweep values={values} duration={s === 0 ? 4 : Math.max(1.5, (values.length - 1) * 0.8)} delay={0.4} ease={s === 0 ? 'linear' : 'inOut'}>
        {(v) => <Lanes nodes={s >= 6 ? INSERTED : BASE} v={v} mode={mode} />}
      </Sweep>
      <Label x={500} y={620} size="sm" tone="danger" weight={620} show={s === 0}>{`one node at a time: ${LINEAR} steps to reach ${TARGET}, O(n)`}</Label>
      <Place show={s === 1}>
        <Label x={500} y={620} size="sm" tone="ink">lane 1 links about every 2nd node · lane 2 about every 4th</Label>
      </Place>
      <Place show={s === 5}>
        <Label x={500} y={620} size="sm" tone="accent" weight={620}>{`${COMPARISONS} comparisons instead of ${LINEAR}`}</Label>
        <Label x={500} y={670} size="sm" tone="success">each lane up skips about twice as far: O(log n) expected</Label>
      </Place>
      <Place show={s === 6}>
        <Label x={500} y={620} size="sm" tone="success" weight={620}>insert 22: splice into lane 0, then flip a coin</Label>
        <Label x={500} y={670} size="sm" mono tone="muted">heads → also lane 1 · tails → stop (illustrative flips)</Label>
      </Place>
      <Place show={s >= 7}>
        <Label x={500} y={605} size="sm" tone="success" weight={620}>search, insert, delete: O(log n) expected</Label>
        <Label x={500} y={645} size="sm" tone="ink">about 2n pointers: O(n) space · worst case O(n), extremely unlikely</Label>
        <Label x={500} y={685} size="sm" tone="muted">vs a balanced tree: same expected speed, simpler code</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Run along the top, drop down on overshoot',
  steps: [
    { caption: 'A sorted linked list has no indexes, so binary search cannot jump to the middle. Finding 38 means walking 3, 7, 12, 19, … one node at a time: **O(n)**.', duration: 9500 },
    { caption: 'Add **express lanes**. Lane 1 links only about every other node; lane 2 links about every other node of lane 1. Each node keeps one `next` pointer per lane it is on. This is a **skip list**.', duration: 11000 },
    { caption: 'Search for 38 starts at the head of the **top lane**. The next node, 19, is smaller than 38, so move right. The next one, 44, would **overshoot**, so drop down one lane at 19.', duration: 11500 },
    {
      caption: 'On lane 1 the next node after 19 is 31, smaller than 38: move right. The next is 44 again, too big: **drop down** to lane 0 at 31.',
      duration: 10000,
      checkpoint: {
        prompt: 'The search is at 19 on lane 1, looking for 38. The next node on this lane is 31. What does it do?',
        options: ['Drop down to lane 0', 'Move right to 31', 'Go back to the head'],
        answer: 1,
        explanation: '31 is smaller than 38, so it cannot overshoot: the search moves right along the lane. It only drops down when the next node would be too big.',
      },
    },
    { caption: 'On lane 0 the next node is 38: **found**. The search moved right along each lane and dropped down on every overshoot.', duration: 8500 },
    { caption: 'Here that took 5 comparisons instead of 7, and the gap grows fast. Each lane has about half the nodes of the one below, so there are about log₂ n lanes with a couple of moves on each: **O(log n)** on average, like binary search.', duration: 12500 },
    { caption: 'Insert 22: search for its spot, splice it into lane 0 like any linked-list insert, then **flip a coin**. Heads, also link it into the lane above and flip again; tails, stop. Random heights keep the lanes balanced with no rebalancing.', duration: 13000 },
    { caption: 'Search, insert and delete are **O(log n) expected**. The extra lanes add about n pointers, so space stays O(n). A worst case of O(n) needs extremely unlucky coins. It does the job of a balanced tree with simpler code.', duration: 12000 },
    { caption: 'Interview answer: a skip list is a sorted linked list with random express lanes, each linking about half the nodes below. Search moves right until the next node overshoots, then drops a lane: O(log n) expected search, insert and delete. A simpler alternative to balanced trees.', duration: 12500 },
  ],
  Scene,
});
