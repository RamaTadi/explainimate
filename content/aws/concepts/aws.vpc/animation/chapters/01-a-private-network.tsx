'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   Region muted · your VPC boundary accent · your servers ink · other customers faint
 *   addresses being handed out warning · the internet / other networks info · blocked paths danger
 * Addresses are illustrative.
 */

const VPC = { x: 380, y: 480, w: 620, h: 460 };
const SLOT_Y = 350;
const SLOTS = [
  { x: 160, w: 150, label: '10.0.0.0' },
  { x: 320, w: 150, label: '10.0.0.1' },
  { x: 435, w: 60, label: '…' },
  { x: 575, w: 200, label: '10.0.255.255' },
];
const SRV_A: [number, number] = [175, 590];
const SRV_B: [number, number] = [380, 590];
const OTHERS: [number, number][] = [[150, 300], [330, 300], [510, 300], [150, 520], [330, 520], [510, 520]];
const NET: [number, number] = [860, 280];
const OTHER_VPC: [number, number] = [860, 580];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const vpcOn = s >= 1 && diagram;
  const azs = s === 6;

  return (
    <>
      <SceneTitle sub="your own isolated network inside one Region">VPC</SceneTitle>

      <Swimlane x={30} y={150} w={710} h={580} title="AWS Region" sub="shared hardware, many customers" tone="muted" show={diagram} />

      {/* step 0: shared hardware, other customers' machines */}
      {OTHERS.map(([x, y], i) => (
        <NetNode key={`o${i}`} kind="server" x={x} y={y} size={70} tone="faint" label={`customer ${'ABCDEF'[i]}`} show={s === 0} delay={i * 0.12} />
      ))}

      {/* the VPC boundary */}
      <Box x={VPC.x} y={VPC.y} w={VPC.w} h={VPC.h} fill="none" dashed tone="accent" show={vpcOn} />
      <Label x={95} y={285} size="md" tone="accent" anchor="start" mono show={vpcOn}>
        {s >= 2 ? 'your VPC: 10.0.0.0/16' : 'your VPC'}
      </Label>

      {/* step 2: the address range */}
      {SLOTS.map((sl, i) => (
        <Box key={`sl${i}`} x={sl.x} y={SLOT_Y} w={sl.w} h={48} label={sl.label} mono labelSize="sm" tone={i === 2 && s === 3 ? 'warning' : 'muted'} show={s >= 2 && diagram} delay={0.3 + i * 0.2} />
      ))}
      <Label x={380} y={420} size="sm" tone="muted" show={s === 2} delay={1.2} wrap={560}>
        10.0 is fixed (16 bits), .x.x is free: 2^16 = 65,536 addresses
      </Label>

      {/* step 3-4: servers get addresses from the range */}
      <Travel key={`ta${s}`} path={[[435, SLOT_Y + 24], [SRV_A[0], SRV_A[1] - 40]]} label="10.0.3.7" tone="warning" absorb duration={1.4} delay={0.4} show={s === 3} />
      <NetNode kind="server" x={SRV_A[0]} y={SRV_A[1]} size={80} label="web server" sub="10.0.3.7" glow={s === 3} show={s >= 3 && diagram} delay={s === 3 ? 1.7 : 0} />
      <Travel key={`tb${s}`} path={[[435, SLOT_Y + 24], [SRV_B[0], SRV_B[1] - 40]]} label="10.0.8.20" tone="warning" absorb duration={1.4} delay={0.4} show={s === 4} />
      <NetNode kind="db" x={SRV_B[0]} y={SRV_B[1]} size={80} label="database" sub="10.0.8.20" glow={s === 4} show={s >= 4 && diagram} delay={s === 4 ? 1.7 : 0} />
      <Arrow from={SRV_A} to={SRV_B} trim={50} head="both" tone="success" show={s >= 4 && diagram} delay={s === 4 ? 2.2 : 0} />
      {s === 4 && <Travel key="ab" path={[[SRV_A[0] + 50, SRV_A[1]], [SRV_B[0] - 50, SRV_B[1]]]} size="xs" tone="warning" label="query" absorb delay={2.6} duration={1.4} />}

      {/* step 5: closed by default */}
      <NetNode kind="cloud" x={NET[0]} y={NET[1]} size={90} tone="info" label="internet" show={s === 5} />
      <NetNode kind="server" x={OTHER_VPC[0]} y={OTHER_VPC[1]} size={80} tone="info" label="another VPC" show={s === 5} delay={0.2} />
      <Arrow from={[NET[0] - 50, NET[1] + 20]} to={[VPC.x + VPC.w / 2 + 10, 400]} tone="danger" dashed show={s === 5} delay={0.6} />
      <Arrow from={[OTHER_VPC[0] - 50, OTHER_VPC[1]]} to={[VPC.x + VPC.w / 2 + 10, 580]} tone="danger" dashed show={s === 5} delay={0.9} />
      <Label x={860} y={430} size="sm" tone="danger" show={s === 5} delay={1.4} wrap={230}>
        no path in or out until you add one
      </Label>

      {/* step 6: spans every AZ */}
      {[0, 1, 2].map((i) => (
        <Box key={`az${i}`} x={175 + i * 205} y={580} w={190} h={230} fill="none" dashed tone="muted" show={azs} delay={i * 0.25} />
      ))}
      {[0, 1, 2].map((i) => (
        <Label key={`azl${i}`} x={175 + i * 205} y={488} size="sm" tone="muted" show={azs} delay={i * 0.25}>
          {`AZ ${'abc'[i]}`}
        </Label>
      ))}
      <Label x={860} y={450} size="sm" tone="ink" show={azs} delay={0.9} wrap={230}>
        one VPC covers every Availability Zone in the Region
      </Label>

      <Label x={500} y={430} size="md" wrap={820} show={s === 7} delay={0.2}>
        A VPC is your isolated network in one Region: you choose a private range like 10.0.0.0/16, resources get addresses from it, it spans every AZ, and nothing gets in until you add a gateway.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A private network in a Region',
  steps: [
    { caption: 'An AWS **Region** is a group of data centres in one area, shared by many customers. Their machines run on the same hardware as yours. So how are your servers kept apart from theirs?', duration: 10500 },
    { caption: 'You create a **VPC** (Virtual Private Cloud): a network that only your resources join. AWS filters traffic so nothing outside this dashed boundary can see what is inside.', duration: 10500 },
    { caption: 'You give the VPC an address range in CIDR form: `10.0.0.0/16`. The first 16 bits, `10.0`, are fixed and the last 16 are free, so it owns **65,536** addresses, `10.0.0.0` to `10.0.255.255`.', duration: 12500 },
    {
      caption: 'Launch a web server and it is handed a **private address** from that range, here `10.0.3.7`. Private means the public internet never routes it, so many networks can reuse `10.x` safely.',
      duration: 11500,
      checkpoint: {
        prompt: 'You launch a server in the VPC `10.0.0.0/16`. Which address can it get?',
        options: ['10.0.3.7', '192.168.1.5', '10.1.0.4'],
        answer: 0,
        explanation: 'Only addresses that start with `10.0` are inside a `/16` based at `10.0.0.0`. The other two belong to different ranges.',
      },
    },
    { caption: 'A database launched next gets `10.0.8.20`. Inside the same VPC, the two talk directly by private address: the web server sends a query straight to `10.0.8.20`.', duration: 10500 },
    { caption: 'A new VPC is **closed by default**. The internet and other VPCs have no path in, and your servers have no path out. You open doors on purpose, such as an internet gateway or a peering link.', duration: 11500 },
    { caption: 'A VPC is **regional**: it spans every Availability Zone, the separate data-centre groups of the Region. Later you split it into smaller ranges called subnets, each living in one zone.', duration: 11500 },
    { caption: 'The interview answer: a VPC is a logically isolated virtual network in one Region. You give it a private CIDR range such as `10.0.0.0/16`; everything you launch gets an address from it; it spans all AZs; and it stays closed until you add a gateway.', duration: 13000 },
  ],
  Scene,
});
