'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   VPC A info · VPC B success · VPC C ink · peering links accent
 *   packets warning · blocked danger
 * Ranges are illustrative.
 */

type V = { id: string; pos: Point; cidr: string; tone: Tone };
const A: V = { id: 'A', pos: [210, 290], cidr: '10.0.0.0/16', tone: 'info' };
const B: V = { id: 'B', pos: [790, 290], cidr: '10.1.0.0/16', tone: 'success' };
const C: V = { id: 'C', pos: [500, 580], cidr: '10.2.0.0/16', tone: 'ink' };
const W = 250;
const H = 130;

function Vpc({ v, show, glow }: { v: V; show: boolean; glow?: boolean }) {
  return (
    <>
      <Box x={v.pos[0]} y={v.pos[1]} w={W} h={H} fill="soft" dashed tone={v.tone} glow={glow} glowTone={v.tone} show={show} />
      <Label x={v.pos[0]} y={v.pos[1] - 30} size="sm" tone={v.tone} show={show}>
        {`VPC ${v.id}`}
      </Label>
      <Label x={v.pos[0]} y={v.pos[1] + 20} size="sm" mono show={show}>
        {v.cidr}
      </Label>
    </>
  );
}

const PENTA: Point[] = Array.from({ length: 5 }, (_, i) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
  return [500 + 220 * Math.cos(a), 430 + 220 * Math.sin(a)] as Point;
});

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 4;
  const ab = s >= 1 && diagram;
  const routes = s >= 1 && diagram;
  const hasC = s >= 3 && diagram;
  const ac = s === 4;
  const aR: Point = [A.pos[0] + W / 2, A.pos[1]];
  const bL: Point = [B.pos[0] - W / 2, B.pos[1]];

  return (
    <>
      <SceneTitle sub="a private link between exactly two VPCs">VPC peering</SceneTitle>

      <Vpc v={A} show={diagram} />
      <Vpc v={B} show={diagram} />
      <Vpc v={C} show={hasC} />

      {/* route lines */}
      <Label x={A.pos[0]} y={A.pos[1] - (ac ? 115 : 100)} size="sm" mono tone={s === 1 || ac ? 'accent' : 'muted'} show={routes}>
        {ac ? '10.1.0.0/16 → pcx-ab\n10.2.0.0/16 → pcx-ac' : '10.1.0.0/16 → pcx-ab'}
      </Label>
      <Label x={B.pos[0]} y={B.pos[1] - (hasC ? 115 : 100)} size="sm" mono tone={s === 1 ? 'accent' : 'muted'} show={routes}>
        {hasC ? '10.0.0.0/16 → pcx-ab\n10.2.0.0/16 → pcx-bc' : '10.0.0.0/16 → pcx-ab'}
      </Label>

      {/* step 0: no link */}
      {s === 0 && <Travel key="n0" path={[aR, [500, A.pos[1]]]} label="to 10.1.2.9" size="xs" tone="warning" delay={0.5} duration={1.4} />}
      <Label x={500} y={A.pos[1] + 60} size="sm" tone="danger" show={s === 0} delay={2}>
        no path: dropped
      </Label>

      {/* the peering links */}
      <Arrow from={aR} to={bL} head="none" tone="accent" width="bold" label="pcx-ab" labelSize="sm" labelOffset={-28} show={ab} draw />
      <Arrow from={[B.pos[0] - 40, B.pos[1] + H / 2]} to={[C.pos[0] + 60, C.pos[1] - H / 2]} head="none" tone="accent" width="bold" label="pcx-bc" labelSize="sm" labelOffset={-30} show={hasC} draw />
      <Arrow from={[A.pos[0] + 40, A.pos[1] + H / 2]} to={[C.pos[0] - 60, C.pos[1] - H / 2]} head="none" tone="accent" width="bold" label="pcx-ac" labelSize="sm" labelOffset={30} show={ac} draw delay={0.3} />

      {/* step 1-2: A to B works */}
      {(s === 1 || s === 2) && <Travel key={`ab${s}`} path={[aR, bL]} label="to 10.1.2.9" size="xs" tone="warning" absorb delay={1.2} duration={1.8} />}
      {s === 2 && <Travel key="ba" path={[bL, aR]} label="reply" size="xs" tone="success" absorb delay={3.2} duration={1.8} />}

      {/* step 3: A to C through B is blocked */}
      {s === 3 && <Travel key="ac3" path={[aR, bL]} label="to 10.2.0.7" size="xs" tone="warning" delay={0.6} duration={1.8} />}
      <Label x={500} y={A.pos[1] + 95} size="sm" tone="danger" show={s === 3} delay={2.6} wrap={300}>
        B does not pass it on: dropped
      </Label>

      {/* step 4: direct link A to C */}
      {s === 4 && <Travel key="ac4" path={[[A.pos[0] + 40, A.pos[1] + H / 2], [C.pos[0] - 60, C.pos[1] - H / 2]]} label="to 10.2.0.7" size="xs" tone="warning" absorb delay={1.2} duration={1.8} />}

      {/* step 5: full mesh */}
      {s === 5 &&
        PENTA.flatMap((p, i) => PENTA.slice(i + 1).map((q, j) => <Arrow key={`m${i}-${j}`} from={p} to={q} head="none" tone="accent" trim={40} delay={0.2 + (i * 4 + j) * 0.12} draw />))}
      {PENTA.map((p, i) => (
        <NetNode key={`p${i}`} kind="cloud" x={p[0]} y={p[1]} size={64} label={`VPC ${i + 1}`} show={s === 5} />
      ))}
      <Label x={860} y={640} size="md" tone="accent" show={s === 5} delay={1.8}>
        5 VPCs: 10 links
      </Label>
      <Label x={860} y={690} size="sm" tone="muted" show={s === 5} delay={2.2}>
        20 VPCs: 190 links
      </Label>

      <Label x={500} y={430} size="md" wrap={820} show={s === 6} delay={0.2}>
        Peering privately links exactly two VPCs with non-overlapping ranges, with routes on both sides. It is not transitive, so many VPCs need a full mesh or a central hub.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One link, exactly two VPCs',
  steps: [
    { caption: 'Two VPCs, A (`10.0.0.0/16`) and B (`10.1.0.0/16`). A server in A wants the database at `10.1.2.9` in B. VPCs are isolated, so there is no path and the packet is dropped.', duration: 10500 },
    { caption: 'Create a **peering connection**, `pcx-ab`: A requests it, B accepts. Then **both** route tables need a route: A sends `10.1.0.0/16` to `pcx-ab`, and B sends `10.0.0.0/16` back the same way.', duration: 12500 },
    { caption: 'Now the request flows by **private address** and the reply comes back. It stays on AWS\'s own network, never the internet. The ranges must not overlap, or `10.x` addresses would be ambiguous.', duration: 11500 },
    {
      caption: 'Add VPC C, peered with B. A sends a packet for C to B. B does **not** pass it on: a peering link only carries traffic between its own two VPCs. Peering is **not transitive**.',
      duration: 12500,
      checkpoint: {
        prompt: 'A is peered with B, and B is peered with C. Can A reach C through B?',
        options: ['Yes, B forwards it', 'No, peering is not transitive'],
        answer: 1,
        explanation: 'Each peering link connects exactly two VPCs. B never relays traffic between its peers.',
      },
    },
    { caption: 'If A needs C, give it a **direct** link: `pcx-ac`, plus a route for `10.2.0.0/16` on each side. Now A reaches C straight away.', duration: 10000 },
    { caption: 'So every pair that must talk needs its own link: n × (n − 1) / 2. Five VPCs need 10 links; twenty need 190, each with routes on both ends. At that scale teams use a central hub, a Transit Gateway, instead.', duration: 13000 },
    { caption: 'The interview answer: VPC peering privately links exactly two VPCs with non-overlapping ranges, and both sides add routes. It is not transitive: A–B and B–C don\'t give A–C, so many VPCs need a full mesh or a Transit Gateway hub.', duration: 12500 },
  ],
  Scene,
});
