'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   start S and its wave info · goal G and its wave warning
 *   meeting point accent · work counts ink / success
 */

const SX = 260;
const GX = 520;
const Y = 440;
const STEP = 65; // one BFS level, drawn as one ring
const MID = (SX + GX) / 2;

function Ring({ x, level, tone, show, delay, dashed }: { x: number; level: number; tone: 'info' | 'warning'; show: boolean; delay: number; dashed?: boolean }) {
  const d = level * STEP * 2;
  return <Box x={x} y={Y} w={d} h={d} radius={d / 2} tone={tone} fill={dashed ? 'none' : 'soft'} dashed={dashed} show={show} delay={delay} from="scale" />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const one = s >= 1 && s <= 2;
  const two = s >= 3;

  return (
    <>
      <SceneTitle sub="search from both ends and meet in the middle">Bidirectional BFS</SceneTitle>

      {/* one wave from S: four levels deep */}
      {[4, 3, 2, 1].map((lv) => (
        <Ring key={`one${lv}`} x={SX} level={lv} tone="info" show={one} delay={s === 1 ? (lv - 1) * 0.7 : 0} />
      ))}
      {/* its outline stays for comparison */}
      <Ring x={SX} level={4} tone="info" show={s === 5} delay={0.2} dashed />

      {/* two waves, one level each in turn */}
      {[2, 1].map((lv) => (
        <Ring key={`s${lv}`} x={SX} level={lv} tone="info" show={two} delay={s === 3 ? (lv - 1) * 1.4 : 0} />
      ))}
      {[2, 1].map((lv) => (
        <Ring key={`g${lv}`} x={GX} level={lv} tone="warning" show={two} delay={s === 3 ? 0.7 + (lv - 1) * 1.4 : 0} />
      ))}

      <Arrow from={[SX, Y]} to={[GX, Y]} tone="faint" head="none" dashed show={s === 0} trim={[34, 34]} label="4 steps" />
      <Box x={SX} y={Y} w={56} h={56} radius={28} tone="info" fill="solid" label="S" labelSize="sm" />
      <Box x={GX} y={Y} w={56} h={56} radius={28} tone="warning" fill="solid" label="G" labelSize="sm" />
      <Box x={MID} y={Y} w={40} h={40} radius={20} tone="accent" fill="solid" label="M" labelSize="sm" show={s >= 4 && s <= 5} glow={s === 4} delay={s === 4 ? 0.3 : 0} />
      <Label x={MID} y={Y + 175} size="sm" tone="accent" show={s === 4} delay={0.8}>2 + 2 = 4</Label>

      {/* level labels */}
      {[1, 2, 3, 4].map((lv) => (
        <Label key={`l${lv}`} x={SX - lv * STEP + 26} y={Y - 18} size="xs" tone="muted" show={s === 1} delay={(lv - 1) * 0.7}>{String(lv)}</Label>
      ))}

      {/* the work, right panel */}
      <Label x={690} y={200} anchor="start" size="sm" tone="muted" wrap={290} show={s >= 2}>
        b = neighbours per node, d = steps to the goal
      </Label>
      <Label x={690} y={270} anchor="start" size="sm" mono tone="info" show={s >= 2} delay={0.3}>one wave: b^d</Label>
      <Label x={690} y={310} anchor="start" size="sm" mono tone="info" show={s >= 2} delay={0.6}>≈ 1,000,000</Label>
      <Label x={690} y={380} anchor="start" size="sm" mono tone="success" show={s >= 5}>two waves: 2·b^(d/2)</Label>
      <Label x={690} y={420} anchor="start" size="sm" mono tone="success" show={s >= 5} delay={0.4}>≈ 2,000</Label>
      <Label x={690} y={490} anchor="start" size="xs" tone="faint" wrap={320} show={s >= 2}>
        illustrative: b = 10, d = 6
      </Label>

      <Label x={690} y={560} anchor="start" size="sm" tone="ink" wrap={290} show={s === 6}>
        needs one known goal
      </Label>
      <Label x={690} y={610} anchor="start" size="sm" tone="ink" wrap={290} show={s === 6} delay={0.4}>
        edges walkable backwards
      </Label>
      <Label x={690} y={660} anchor="start" size="sm" tone="ink" wrap={290} show={s === 6} delay={0.8}>
        grow the smaller frontier
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two waves meet in the middle',
  steps: [
    { caption: 'We want the shortest path from a start S to one known goal G, four steps apart in an unweighted graph. Plain breadth-first search (BFS) is the usual tool.', duration: 8500 },
    { caption: 'One BFS wave grows from S level by level, like rings on water. It finds G only after exploring **everything** within four steps of S, in every direction.', duration: 10000 },
    { caption: 'If each node has about b neighbours, level k holds about b^k nodes. One wave to depth d touches about **b^d** nodes: with b = 10 and d = 6, about a million.', duration: 10000 },
    { caption: '**Bidirectional BFS** runs two waves instead: one from S and one from G, growing a level at a time in turn.', duration: 9500 },
    {
      caption: 'After two levels each, a node M is reached by **both** waves: they meet. The path S → M → G has length 2 + 2 = **4**, the same shortest length.',
      duration: 10000,
      checkpoint: {
        prompt: 'The wave from S reached M at level 2, and the wave from G is also 2 levels deep when it touches M. How long is the shortest path from S to G?',
        options: ['2', '4', '8'],
        answer: 1,
        explanation: 'The path is S to M plus M to G: 2 + 2 = 4 steps.',
      },
    },
    { caption: 'Each wave only went about **half as deep**. Two small waves cover far less than one big one: about **2 · b^(d/2)** nodes, roughly 2,000 instead of a million in the same example.', duration: 11000 },
    { caption: 'It needs one known goal, and you must be able to walk edges **backwards** from it (reversed edges in a directed graph). Growing the **smaller** frontier each round keeps both waves small.', duration: 10500 },
    { caption: 'Interview answer: bidirectional BFS searches from the start and the goal at once and stops when the waves meet. Each goes about half as deep, so about 2·b^(d/2) nodes instead of b^d. Word Ladder is the classic use.', duration: 11500 },
  ],
  Scene,
});
