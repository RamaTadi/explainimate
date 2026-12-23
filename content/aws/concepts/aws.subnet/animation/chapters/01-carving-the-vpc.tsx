'use client';
import { Arrow, Box, Dim, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   VPC boundary accent · AZs muted · public subnets info · private subnets success
 *   internet info · requests in flight warning · failure / not allowed danger
 * Addresses are illustrative.
 */

const AZ_X = [280, 720];
const PUB_Y = 430;
const PRIV_Y = 600;
const NET: [number, number] = [500, 180];

function Subnet({ x, y, kind, cidr, show, delay = 0, glow }: { x: number; y: number; kind: 'public' | 'private'; cidr: string; show: boolean; delay?: number; glow?: boolean }) {
  const tone: Tone = kind === 'public' ? 'info' : 'success';
  return (
    <>
      <Box x={x} y={y} w={380} h={130} fill="soft" tone={tone} glow={glow} glowTone={tone} show={show} delay={delay} />
      <Label x={x - 175} y={y - 42} size="sm" tone={tone} anchor="start" mono show={show} delay={delay}>
        {`${kind} ${cidr}`}
      </Label>
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const azDown = s === 6;

  return (
    <>
      <SceneTitle sub="slices of the VPC range, each in one Availability Zone">Subnets</SceneTitle>

      <NetNode kind="cloud" x={NET[0]} y={NET[1]} size={70} tone="info" label="internet" show={s >= 4 && diagram} />

      <Box x={500} y={490} w={900} h={470} fill="none" dashed tone="accent" show={diagram} />
      <Label x={70} y={278} size="sm" tone="accent" anchor="start" mono show={diagram}>
        VPC 10.0.0.0/16
      </Label>

      {AZ_X.map((x, i) => (
        <Box key={`az${i}`} x={x} y={510} w={420} h={390} fill="none" dashed tone={azDown && i === 0 ? 'danger' : 'muted'} glow={azDown && i === 0} glowTone="danger" show={diagram} />
      ))}
      {AZ_X.map((x, i) => (
        <Label key={`azl${i}`} x={x - 195} y={340} anchor="start" size="sm" tone={azDown && i === 0 ? 'danger' : 'muted'} show={diagram}>
          {azDown && i === 0 ? 'AZ a: power lost' : `AZ ${'ab'[i]}`}
        </Label>
      ))}

      <Dim when={azDown}>
        <Subnet x={AZ_X[0]!} y={PUB_Y} kind="public" cidr="10.0.0.0/24" show={s >= 1 && diagram} glow={s === 1} />
        <Subnet x={AZ_X[0]!} y={PRIV_Y} kind="private" cidr="10.0.10.0/24" show={s >= 3 && diagram} delay={s === 3 ? 0.8 : 0} />
        <NetNode kind="lb" x={AZ_X[0]! + 60} y={PUB_Y + 18} size={56} show={s >= 5 && diagram} />
        <NetNode kind="server" x={AZ_X[0]! - 30} y={PRIV_Y + 18} size={56} show={s >= 5 && diagram} delay={s === 5 ? 0.3 : 0} />
        <NetNode kind="db" x={AZ_X[0]! + 60} y={PRIV_Y + 18} size={56} show={s >= 5 && diagram} delay={s === 5 ? 0.5 : 0} />
      </Dim>
      <Subnet x={AZ_X[1]!} y={PUB_Y} kind="public" cidr="10.0.1.0/24" show={s >= 3 && diagram} delay={s === 3 ? 0.4 : 0} />
      <Subnet x={AZ_X[1]!} y={PRIV_Y} kind="private" cidr="10.0.11.0/24" show={s >= 3 && diagram} delay={s === 3 ? 1.2 : 0} />
      <NetNode kind="lb" x={AZ_X[1]! + 60} y={PUB_Y + 18} size={56} glow={azDown} tone={azDown ? 'success' : 'ink'} show={s >= 5 && diagram} />
      <NetNode kind="server" x={AZ_X[1]! - 30} y={PRIV_Y + 18} size={56} glow={azDown} tone={azDown ? 'success' : 'ink'} show={s >= 5 && diagram} delay={s === 5 ? 0.3 : 0} />
      <NetNode kind="db" x={AZ_X[1]! + 60} y={PRIV_Y + 18} size={56} glow={azDown} tone={azDown ? 'success' : 'ink'} show={s >= 5 && diagram} delay={s === 5 ? 0.5 : 0} />

      {/* step 2: a subnet stretched over both zones is not allowed */}
      <Box x={500} y={PRIV_Y} w={820} h={130} dashed fill="soft" tone="danger" glow glowTone="danger" show={s === 2} />
      <Label x={500} y={PRIV_Y - 20} size="md" tone="danger" show={s === 2}>
        one subnet across AZ a and AZ b?
      </Label>
      <Label x={500} y={PRIV_Y + 30} size="sm" tone="danger" show={s === 2} delay={1.2}>
        not possible: a subnet lives in one AZ
      </Label>

      {/* step 4: internet routes only to public subnets */}
      {AZ_X.map((x, i) => (
        <Arrow key={`in${i}`} from={[NET[0] + (i ? 30 : -30), NET[1] + 30]} to={[x, PUB_Y - 66]} tone="info" show={s >= 4 && diagram && !(azDown && i === 0)} delay={s === 4 ? 0.4 : 0} />
      ))}
      {AZ_X.map((x, i) => (
        <Label key={`nr${i}`} x={x} y={PRIV_Y + 88} size="sm" tone="success" show={s === 4} delay={1}>
          no route from the internet
        </Label>
      ))}

      {/* step 5-6: requests */}
      {(s === 5 || s === 6) &&
        [0, 1, 2].map((k) => {
          const az = azDown ? 1 : k % 2;
          return <Travel key={`r${s}-${k}`} path={[[NET[0], NET[1] + 30], [AZ_X[az]! + 60, PUB_Y - 66], [AZ_X[az]! + 60, PUB_Y + 18]]} size="xs" tone="warning" label="request" absorb delay={0.9 + k * 0.7} duration={1.6} />;
        })}

      <Label x={500} y={430} size="md" wrap={820} show={s === 7} delay={0.2}>
        A subnet is a slice of the VPC range in exactly one AZ. Public subnets have a route to the internet, private ones don't. Build one subnet per tier in each AZ.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Carving the VPC into subnets',
  steps: [
    { caption: 'A VPC is one big address range spread over the Region\'s **Availability Zones** (AZs), here AZ a and AZ b. You never launch a server into the VPC directly. First you carve it into pieces.', duration: 11000 },
    { caption: 'Each piece is a **subnet**: a smaller range of the VPC\'s addresses, here `10.0.0.0/24`, placed in exactly one AZ. A server launched into it gets an address like `10.0.0.12` and runs in AZ a.', duration: 11500 },
    {
      caption: 'Could you draw one subnet across both zones, to make it survive an outage? **No.** A subnet always lives in exactly one AZ, because each zone is a separate physical site.',
      duration: 11000,
      checkpoint: {
        prompt: 'Can a single subnet span AZ a and AZ b?',
        options: ['Yes, if the VPC spans both', 'No, a subnet lives in exactly one AZ'],
        answer: 1,
        explanation: 'The VPC spans the whole Region, but each subnet is pinned to one zone. To use two zones you create a subnet in each.',
      },
    },
    { caption: 'So you build the same pattern in every zone: one **public** and one **private** subnet in AZ a, and the same pair in AZ b. Each has its own slice of the range.', duration: 10500 },
    { caption: '**Public vs private** is about routes. A public subnet has a route to the internet through an internet gateway, the VPC\'s door to the internet. A private subnet has none, so the internet cannot even reach it.', duration: 12500 },
    { caption: 'Place each resource by who must reach it. The **load balancer** faces users, so it goes public. **App servers** and the **database** go private. Requests from the internet land only on the load balancers.', duration: 12000 },
    { caption: 'Now AZ a loses power. Everything in its subnets stops, but the copies in AZ b keep serving every request. That is why you create one subnet per tier **in each AZ**.', duration: 11500 },
    { caption: 'The interview answer: a subnet is a range of the VPC\'s addresses in exactly one AZ. It is public if its route table sends internet traffic to an internet gateway, private if not. For high availability, create one subnet per tier in each AZ.', duration: 13000 },
  ],
  Scene,
});
