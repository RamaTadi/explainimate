'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users ink · a server that accepts writes accent · replicas in the leaderless lane info
 *   writes in flight warning · conflict danger · settled value success
 * Three lanes, one per topology, all fed the same two writes.
 */

const LX = [25, 350, 675];
const LW = 300;
const UY = 228;
const NY = 395;
const CY = 505;
const ana = (x0: number): Point => [x0 + 75, UY];
const bo = (x0: number): Point => [x0 + 225, UY];
const drop = (from: Point, to: Point, r = 38): Point[] => [[from[0], from[1] + 36], [to[0], to[1] - r]];

function Users({ x0 }: { x0: number }) {
  return (
    <>
      <NetNode kind="user" x={ana(x0)[0]} y={UY} size={60} label="Ana" tone="ink" />
      <NetNode kind="user" x={bo(x0)[0]} y={UY} size={60} label="Bo" tone="ink" />
    </>
  );
}

function Chip({ x, y = CY, text, tone, delay = 0, w = 150 }: { x: number; y?: number; text: string; tone: Tone; delay?: number; w?: number }) {
  return <Box x={x} y={y} w={w} h={38} label={text} labelSize="sm" mono tone={tone} fill="surface" delay={delay} from="scale" glow={tone === 'danger'} glowTone="danger" />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const table = s >= 5;
  const [x1, x2, x3] = LX as [number, number, number];
  const L1: Point = [x1 + 150, NY];
  const M1: Point = [x2 + 80, NY];
  const M2: Point = [x2 + 220, NY];
  const R: Point[] = [[x3 + 55, NY], [x3 + 150, NY], [x3 + 245, NY]];
  const act = (i: number) => s === 0 || s === 4 || s === i + 1;

  return (
    <>
      <SceneTitle sub="Ana sets theme = red, Bo sets theme = blue, at the same moment">One write, three topologies</SceneTitle>

      {!table && (
        <>
          {[
            { t: 'single leader' },
            { t: 'multi-leader' },
            { t: 'leaderless' },
          ].map((l, i) => (
            <Swimlane key={l.t} x={LX[i]!} y={140} w={LW} h={480} title={l.t} tone="ink" active={s === i + 1 || (s === 3 && i === 2)} dim={!act(i)} />
          ))}
          {LX.map((x0) => (
            <Users key={x0} x0={x0} />
          ))}

          {/* lane 1: everything funnels into one leader, which puts the writes in order */}
          <NetNode kind="db" x={L1[0]} y={L1[1]} size={76} label="leader" tone="accent" />
          {s === 1 && <Travel key="a1" path={drop(ana(x1), L1)} delay={0.3} duration={1} label="red" absorb />}
          {s === 1 && <Travel key="b1" path={drop(bo(x1), L1)} delay={0.6} duration={1} label="blue" absorb />}
          {s >= 1 && <Chip x={L1[0]} text="red, then blue" tone="accent" w={240} delay={s === 1 ? 1.7 : 0} />}
          {s >= 1 && <Chip x={L1[0]} y={CY + 50} text="theme = blue" tone="success" w={240} delay={s === 1 ? 2.3 : 0} />}

          {/* lane 2: two leaders each accept one write, then swap changes */}
          <NetNode kind="db" x={M1[0]} y={M1[1]} size={76} label="leader EU" tone="accent" />
          <NetNode kind="db" x={M2[0]} y={M2[1]} size={76} label="leader US" tone="accent" />
          {s === 2 && <Travel key="a2" path={drop(ana(x2), M1)} delay={0.3} duration={0.9} label="red" absorb />}
          {s === 2 && <Travel key="b2" path={drop(bo(x2), M2)} delay={0.3} duration={0.9} label="blue" absorb />}
          {s === 2 && <Travel key="x2a" path={[[M1[0] + 40, M1[1] - 12], [M2[0] - 40, M2[1] - 12]]} delay={1.5} duration={1} label="red" absorb />}
          {s === 2 && <Travel key="x2b" path={[[M2[0] - 40, M2[1] + 12], [M1[0] + 40, M1[1] + 12]]} delay={1.5} duration={1} label="blue" absorb />}
          {s >= 2 && <Chip x={x2 + 150} text="red vs blue" tone="danger" w={240} delay={s === 2 ? 2.6 : 0} />}

          {/* lane 3: each write reaches a quorum of 2 of 3 replicas; the quorums overlap on the middle one */}
          {R.map((p, i) => (
            <NetNode key={i} kind="db" x={p[0]} y={p[1]} size={62} label={`R${i + 1}`} tone="info" />
          ))}
          {s === 3 && [0, 1].map((i) => <Travel key={`a3${i}`} path={drop(ana(x3), R[i]!, 32)} delay={0.3} duration={1} label="red" absorb />)}
          {s === 3 && [2, 1].map((i, k) => <Travel key={`b3${i}`} path={drop(bo(x3), R[i]!, 32)} delay={0.3 + k * 0.4} duration={1} label="blue" absorb />)}
          {s >= 3 && <Chip x={R[0]![0]} text="red" tone="info" w={80} delay={s === 3 ? 1.3 : 0} />}
          {s >= 3 && <Chip x={R[2]![0]} text="blue" tone="info" w={80} delay={s === 3 ? 1.3 : 0} />}
          {s >= 3 && <Chip x={R[1]![0]} y={CY + 50} text="red | blue" tone="danger" w={150} delay={s === 3 ? 1.9 : 0} />}
          <Label x={x3 + 150} y={CY + 88} size="xs" tone="danger" show={s === 3} delay={2.4}>
            a read gets both versions
          </Label>

          {/* step 4: who needs a conflict rule */}
          <Box x={x1 + 150} y={668} w={290} h={70} label="no conflicts" sub="all writes via one server" labelSize="sm" tone="success" fill="soft" show={s === 4} delay={0.3} />
          <Box x={x2 + 150} y={668} w={290} h={70} label="needs a conflict rule" sub="last write wins · merge · ask" labelSize="sm" tone="danger" fill="soft" show={s === 4} delay={0.7} />
          <Box x={x3 + 150} y={668} w={290} h={70} label="needs a conflict rule" sub="last write wins · merge · ask" labelSize="sm" tone="danger" fill="soft" show={s === 4} delay={1.1} />
        </>
      )}

      {/* steps 5-6: side by side */}
      <Table
        x={38}
        y={160}
        colW={[220, 235, 235, 235]}
        rowH={64}
        columns={['', 'single leader', 'multi-leader', 'leaderless']}
        rows={[
          ['takes writes', 'one leader', 'one per region', 'any replica'],
          ['conflicts', 'none', 'yes: resolve', 'yes: resolve'],
          ['a node dies', 'failover', 'others go on', 'quorum goes on'],
          ['write speed', 'far for some', 'local', 'wait for W'],
        ]}
        highlightRows={s === 6 ? { 1: 'danger' } : {}}
        show={table}
      />
      <Label x={500} y={540} size="sm" tone="ink" wrap={900} show={s === 6} delay={0.4}>
        default to a single leader; pay for conflicts only when you need local writes in many regions or writes that never stop
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One conflicting write, three topologies',
  steps: [
    {
      caption: 'Three ways to replicate the same data, fed the same two writes: Ana sets `theme = red` and Bo sets `theme = blue` at the same moment. Watch where each write lands and what the copies end up holding.',
      duration: 10000,
    },
    {
      caption: '**Single leader**: both writes go to one server. It puts them in one order, red then blue, and every follower copies that order. Everyone ends with `blue`. There is no conflict, because only one server decides.',
      duration: 11500,
    },
    {
      caption: '**Multi-leader**: Ana\'s write lands on the Europe leader and Bo\'s on the US leader. Each accepts its own, then they exchange changes and discover the other did something different: a **conflict**.',
      duration: 11500,
    },
    {
      caption: '**Leaderless**: each write goes to several replicas and succeeds once 2 of 3 confirm. The two groups overlap on R2, which received both writes, and neither write knew about the other. A read gets **both versions**, and something must pick one.',
      checkpoint: {
        prompt: 'Ana\'s write reached R1 and R2, Bo\'s reached R2 and R3, and neither knew about the other. What does a read of x return?',
        options: ['Always blue, the later one', 'Always red, the first one', 'Both versions: the conflict must be resolved'],
        answer: 2,
        explanation: 'Without one server ordering the writes, nothing says which came "last". The store keeps both and the reader, or a rule such as last write wins, must decide.',
      },
      duration: 13500,
    },
    {
      caption: 'The pattern: a single leader avoids conflicts by funnelling every write through one place. Multi-leader and leaderless accept writes in many places, so they need a **conflict rule**: last write wins (one edit is lost), merge the values, or ask the user.',
      duration: 13000,
    },
    {
      caption: 'Side by side. Single leader: simple and conflict-free, but distant clients wait and a dead leader needs a failover. Multi-leader: fast local writes per region. Leaderless: any replica takes writes, so writes keep working while a few replicas are down.',
      duration: 13000,
    },
    {
      caption: 'Interview answer: start with a single leader. Choose multi-leader for users writing in several regions or offline devices, and leaderless for writes that must never stop. Both bring **write conflicts**, so name how you will resolve them.',
      duration: 12000,
    },
  ],
  Scene,
});
