'use client';
import { Arrow, Box, Graph, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   roots (stack variables, globals) ink · heap objects ink
 *   a mark travelling along a reference accent · marked = reachable success
 *   unreachable / freed danger · reference counts warning
 */

const ROOT_X = 150;
const ROOTS = { cart: 290, config: 420, tmp: 550 };
type Id = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const POS: Record<Id, [number, number]> = {
  A: [420, 290],
  B: [610, 250],
  C: [610, 400],
  D: [420, 450],
  E: [780, 545],
  F: [820, 350],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const counting = s === 7;
  const swept = s >= 6 && !counting;

  // which objects carry a mark this step
  const marked = new Set<Id>(s >= 3 && !counting ? ['A', 'D'] : []);
  if (s >= 4 && !counting) marked.add('B');
  const unreachableShown = s >= 5 && !counting;
  const tone = (id: Id): Tone | undefined => {
    if (marked.has(id)) return 'success';
    if (unreachableShown && (['C', 'E', 'F'] as Id[]).includes(id)) return 'danger';
    return undefined;
  };
  const counts: Record<Id, number> = { A: 1, B: 2, C: 0, D: 1, E: 1, F: 1 };
  const ids: Id[] = swept ? ['A', 'B', 'D'] : ['A', 'B', 'C', 'D', 'E', 'F'];
  const nodes: GraphNode[] = ids.map((id) => ({ id, x: POS[id][0], y: POS[id][1], label: counting ? `${id}:${counts[id]}` : id, tone: counting ? (id === 'C' ? 'danger' : (['E', 'F'] as Id[]).includes(id) ? 'warning' : undefined) : tone(id) }));

  const dropped = s >= 2; // A.extra = None and del tmp
  const edges: GraphEdge[] = [
    { from: 'A', to: 'B', directed: true, tone: s === 4 ? 'accent' : undefined },
    { from: 'D', to: 'B', directed: true, tone: s === 4 ? 'accent' : undefined },
    ...(dropped ? [] : [{ from: 'A', to: 'C', directed: true } as GraphEdge]),
    ...(swept ? [] : [
      { from: 'E', to: 'F', directed: true, bend: 0.25, tone: counting ? 'warning' : undefined } as GraphEdge,
      { from: 'F', to: 'E', directed: true, bend: 0.25, tone: counting ? 'warning' : undefined } as GraphEdge,
    ]),
  ];
  const rootArrow = (name: keyof typeof ROOTS, to: Id, on: boolean) => (
    <Arrow key={name} from={[ROOT_X + 70, ROOTS[name]]} to={POS[to]} trim={[4, 40]} tone={s === 3 && on ? 'accent' : 'muted'} width={s === 3 && on ? 'bold' : 'base'} draw={false} />
  );

  if (s === 8)
    return (
      <>
        <SceneTitle sub="free what the program can no longer reach">Garbage collection</SceneTitle>
        <Box x={500} y={300} w={820} h={110} fill="soft" tone="success" label="reachable from the roots = kept" />
        <Box x={500} y={450} w={820} h={110} fill="soft" tone="danger" label="unreachable (cycles included) = freed" delay={0.4} />
        <Label x={500} y={590} size="sm" tone="muted" wrap={820} delay={0.9}>
          Mark from the roots, sweep everything unmarked. Cost: time spent walking the heap.
        </Label>
      </>
    );

  return (
    <>
      <SceneTitle sub="free what the program can no longer reach">Garbage collection</SceneTitle>

      <Swimlane x={40} y={160} w={220} h={470} title="roots" sub="stack vars, globals" tone="ink" />
      <Swimlane x={290} y={160} w={680} h={470} title="heap" sub="objects and references" tone="ink" dim={s === 1} />

      <Box x={ROOT_X} y={ROOTS.cart} w={140} h={60} label="cart" mono labelSize="sm" glow={s === 1} glowTone="accent" />
      <Box x={ROOT_X} y={ROOTS.config} w={140} h={60} label="config" mono labelSize="sm" glow={s === 1} glowTone="accent" />
      <Box x={ROOT_X} y={ROOTS.tmp} w={140} h={60} label="tmp" mono labelSize="sm" show={!dropped} glow={s === 1} glowTone="accent" />

      {rootArrow('cart', 'A', true)}
      {rootArrow('config', 'D', true)}
      {!dropped && rootArrow('tmp', 'E', false)}

      <Graph nodes={nodes} edges={edges} />

      {/* the mark travels along references, then lands */}
      {s === 3 && <Travel key="m1" path={[[ROOT_X + 70, ROOTS.cart], POS.A]} label="mark" size="xs" tone="accent" absorb duration={0.9} delay={0.2} />}
      {s === 3 && <Travel key="m2" path={[[ROOT_X + 70, ROOTS.config], POS.D]} label="mark" size="xs" tone="accent" absorb duration={0.9} delay={0.5} />}
      {s === 4 && <Travel key="m3" path={[POS.A, POS.B]} label="mark" size="xs" tone="accent" absorb duration={0.9} delay={0.2} />}

      <Label x={500} y={680} size="sm" tone="muted" mono show={s === 2}>
        cart.extra = None   ·   del tmp
      </Label>
      <Label x={500} y={680} size="sm" tone="success" show={s === 3 || s === 4}>
        mark: follow every reference from the roots
      </Label>
      <Label x={500} y={680} size="sm" tone="danger" show={s === 5}>
        never marked: C, E and F are unreachable
      </Label>
      <Label x={700} y={440} size="sm" tone="success" show={s === 6} delay={0.4} wrap={300}>
        swept: their memory is free for new objects
      </Label>
      <Label x={500} y={680} size="sm" tone="warning" wrap={880} show={counting}>
        reference counting: E and F each keep a count of 1, so they are never freed
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Mark from the roots, sweep the rest',
  steps: [
    { caption: 'The **heap** holds the program\'s objects (circles). An arrow is a **reference**: one object, or a variable, pointing at another. Right now every object is in use.', duration: 10000 },
    { caption: 'The program can only reach an object by starting somewhere it already holds: the **roots**. Roots are local variables in every function call on the stack, global variables and CPU registers.', duration: 11500 },
    { caption: 'The code runs `cart.extra = None` and `del tmp`. Two arrows vanish. Nothing was freed yet: C, E and F still sit in memory, and E and F still point at each other.', duration: 11000 },
    { caption: 'A collection starts with the **mark** phase. The collector follows the references out of each root and marks what it lands on: A and D.', duration: 9500 },
    { caption: 'It keeps following arrows from every marked object. A and D both point at B, so B is marked too. There is nothing more to follow.', duration: 9000 },
    {
      caption: 'Everything left unmarked is **unreachable**: no chain of references from any root leads to it, so no line of code can ever use it again. That includes E and F, even though they point at each other.',
      duration: 12500,
      checkpoint: {
        prompt: 'E and F still point at each other, but no root reaches them. Will the collector free them?',
        options: ['No: each still has a reference', 'Yes: they are unreachable from the roots', 'Only F, because E was created first'],
        answer: 1,
        explanation: 'A tracing collector only asks "can the roots reach it?". References between garbage objects do not count. E and F are never marked, so both are freed.',
      },
    },
    { caption: 'The **sweep** phase walks the heap and reclaims every unmarked object. C, E and F are gone; their memory can hold new objects. The reachable ones are untouched.', duration: 10500 },
    { caption: 'Compare **reference counting**: each object counts the arrows pointing at it and is freed when the count hits 0. C (count 0) goes at once, but E and F keep a count of 1 each, forever. Counting alone leaks cycles; Python adds a cycle detector for exactly this.', duration: 14000 },
    { caption: 'The interview answer: a garbage collector frees objects unreachable from the roots. Mark-and-sweep marks all reachable objects, then frees the rest, which also handles cycles. The cost is the time spent walking the heap.', duration: 11000 },
  ],
  Scene,
});
