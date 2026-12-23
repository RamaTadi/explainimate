'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   VPC boundary muted · internet gateway accent · private subnet success · public subnet info
 *   internet info · packets warning · the added route success · dropped danger
 * Addresses are illustrative (203.0.113.x is a documentation range).
 */

const SRV: Point = [250, 340];
const IGW: Point = [720, 340];
const NET: Point = [905, 340];
const SUB = { x: 330, y: 340, w: 480, h: 220 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const igwOn = s >= 1 && diagram;
  const routed = s >= 2 && diagram;
  const pubIp = s >= 4 && diagram;
  const pub = routed;

  const rows = routed ? [['10.0.0.0/16', 'local'], ['0.0.0.0/0', 'igw-1']] : [['10.0.0.0/16', 'local']];
  const out: Point = [SRV[0] + 45, SRV[1]];
  const edge: Point = [IGW[0] - 55, IGW[1]];

  return (
    <>
      <SceneTitle sub="one route to the gateway makes a subnet public">Internet gateway</SceneTitle>

      <Box x={340} y={440} w={600} h={560} fill="none" dashed tone="muted" show={diagram} />
      <Label x={60} y={185} size="sm" tone="muted" anchor="start" mono show={diagram}>
        VPC 10.0.0.0/16
      </Label>

      <Box x={SUB.x} y={SUB.y} w={SUB.w} h={SUB.h} fill="soft" tone={pub ? 'info' : 'success'} glow={s === 2} glowTone="info" show={diagram} />
      <Label x={SUB.x - 225} y={SUB.y - 85} size="sm" tone={pub ? 'info' : 'success'} anchor="start" mono show={diagram} delay={s === 2 ? 1.2 : 0}>
        {pub ? 'public subnet 10.0.0.0/24' : 'private subnet 10.0.0.0/24'}
      </Label>
      <NetNode kind="server" x={SRV[0]} y={SRV[1]} size={80} label="web server" sub={pubIp ? '10.0.0.12 + 203.0.113.25' : '10.0.0.12'} glow={s === 4} show={diagram} />

      <Table columns={['destination', 'target']} rows={rows} rowKeys={routed ? ['l', 'g'] : ['l']} x={80} y={550} colW={[240, 200]} rowH={48} label="its route table" highlightRows={routed ? { 1: 'success' } : {}} show={diagram} delay={0} stagger={0.3} />

      <Box x={IGW[0]} y={IGW[1]} w={100} h={80} tone="accent" label="IGW" labelSize="sm" glow={s === 1} glowTone="accent" show={igwOn} />
      <Label x={IGW[0]} y={IGW[1] + 75} size="xs" tone="accent" show={igwOn}>
        {'internet\ngateway'}
      </Label>
      <Arrow from={[SUB.x + SUB.w / 2, IGW[1] - 30]} to={[IGW[0] - 50, IGW[1] - 30]} tone="success" show={routed} delay={s === 2 ? 0.8 : 0} />
      <NetNode kind="cloud" x={NET[0]} y={NET[1]} size={90} tone="info" label="internet" show={diagram} />
      <Arrow from={[IGW[0] + 50, IGW[1]]} to={[NET[0] - 45, NET[1]]} tone="muted" show={igwOn} />

      {/* step 0-1: no route, the packet is dropped at the subnet edge */}
      {(s === 0 || s === 1) && <Travel key={`d${s}`} path={[out, [SUB.x + SUB.w / 2 - 80, SRV[1]]]} label="to internet" size="xs" tone="warning" delay={0.6} duration={1.4} />}
      <Label x={SUB.x + 110} y={SRV[1] + 80} size="sm" tone="danger" show={s <= 1} delay={1.8}>
        no route: dropped
      </Label>

      {/* step 3: route exists but no public IP */}
      {s === 3 && <Travel key="np" path={[out, edge]} label="src 10.0.0.12" size="xs" tone="warning" delay={0.4} duration={1.8} />}
      <Label x={IGW[0] + 70} y={IGW[1] - 120} size="sm" tone="danger" show={s === 3} delay={2.2} wrap={240}>
        no public IP to swap in: dropped
      </Label>

      {/* step 4: out and back with address swap */}
      {s === 4 && <Travel key="o1" path={[out, edge]} label="src 10.0.0.12" size="xs" tone="warning" absorb delay={0.3} duration={1.6} />}
      {s === 4 && <Travel key="o2" path={[[IGW[0] + 50, IGW[1]], [NET[0] - 45, NET[1]]]} label="src 203.0.113.25" size="xs" tone="warning" absorb delay={2.0} duration={1.2} />}
      {s === 4 && <Travel key="b1" path={[[NET[0] - 45, NET[1] + 50], [IGW[0] + 50, IGW[1] + 50]]} label="to 203.0.113.25" size="xs" tone="warning" absorb delay={3.6} duration={1.2} />}
      {s === 4 && <Travel key="b2" path={[[IGW[0] - 60, IGW[1] + 50], [SRV[0] + 45, SRV[1] + 50]]} label="to 10.0.0.12" size="xs" tone="warning" absorb delay={5.0} duration={1.6} />}
      <Label x={IGW[0] + 70} y={IGW[1] - 120} size="sm" tone="accent" show={s === 4} delay={1.9} wrap={240}>
        swaps 10.0.0.12 ⇄ 203.0.113.25
      </Label>

      {/* step 5: inbound works too */}
      <NetNode kind="user" x={NET[0]} y={540} size={70} tone="info" label="a user" show={s === 5} />
      {s === 5 && <Travel key="in" path={[[NET[0] - 40, 540], [IGW[0] + 50, IGW[1] + 30], [IGW[0] - 60, IGW[1] + 30], [SRV[0] + 45, SRV[1] + 30]]} label="to 203.0.113.25" size="xs" tone="warning" absorb delay={0.6} duration={3} />}
      <Label x={850} y={690} size="sm" tone="ink" show={s === 5} delay={2.4} wrap={260}>
        two-way door: only firewall rules stand in the way
      </Label>

      <Label x={500} y={430} size="md" wrap={820} show={s === 6} delay={0.2}>
        A subnet is public exactly when its route table sends 0.0.0.0/0 to an internet gateway. Its servers also need public IPs, which the gateway swaps for their private addresses.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One route makes it public',
  steps: [
    { caption: 'A web server in a new subnet tries to reach the internet. Its route table has only the `local` route, so the packet matches nothing and is **dropped**. This subnet is **private**.', duration: 10500 },
    { caption: 'Create an **internet gateway** (IGW), the VPC\'s managed door to the internet, and attach it. Try again: still dropped. A door nobody routes to changes nothing.', duration: 10500 },
    { caption: 'Add **one route**: `0.0.0.0/0 → igw-1`, "everything not local goes to the gateway". That single row is what makes the subnet **public**. There is no other switch.', duration: 11500 },
    {
      caption: 'The route works, but the server only has the private address `10.0.0.12`, which the internet can\'t use. The IGW has no public address to swap in, so the packet is **dropped** at the gateway.',
      duration: 12000,
      checkpoint: {
        prompt: 'The subnet now routes `0.0.0.0/0` to the IGW, but the server has only its private address `10.0.0.12`. Can it reach the internet?',
        options: ['Yes, the route is enough', 'No, it also needs a public IP'],
        answer: 1,
        explanation: 'The internet gateway translates a private address to the server\'s public IP. With no public IP there is nothing to translate to.',
      },
    },
    { caption: 'Give the server a **public IP**, `203.0.113.25`. On the way out the IGW swaps the source `10.0.0.12` for `203.0.113.25`. The reply comes back to `203.0.113.25` and is swapped back.', duration: 13500 },
    { caption: 'The door opens both ways: a user on the internet can also **start** a connection to `203.0.113.25`. Only firewall rules stand in the way, so keep just internet-facing parts in public subnets.', duration: 11500 },
    { caption: 'The interview answer: an internet gateway connects a VPC to the internet and swaps private addresses for public IPs. A subnet is public exactly when its route table sends `0.0.0.0/0` to the IGW, and its servers also need public IPs.', duration: 12500 },
  ],
  Scene,
});
