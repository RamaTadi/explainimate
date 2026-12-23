'use client';
import { Arrow, Box, Cells, Label, NetNode, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   public tier info · app tier accent · data tier success · NAT gateways warning
 *   an AZ failure danger · VPC boundary, endpoints and spare space muted/faint
 * CIDR blocks are a worked example (10.0.0.0/16 split into /20s).
 */

const COLS = [330, 560, 790];
const AZ = ['a', 'b', 'c'];
const ROW = { pub: 265, app: 420, data: 575 };
const CW = 210;
const RH = 120;
const CIDR = {
  pub: ['10.0.0.0/20', '10.0.16.0/20', '10.0.32.0/20'],
  app: ['10.0.48.0/20', '10.0.64.0/20', '10.0.80.0/20'],
  data: ['10.0.96.0/20', '10.0.112.0/20', '10.0.128.0/20'],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 9;
  const pub = s >= 2 && diagram;
  const app = s >= 3 && diagram;
  const data = s >= 4 && diagram;
  const oneNat = s === 5 || s === 6;
  const natPerAz = s >= 7 && diagram;
  const azDown = s === 6;

  const cellTone: Record<number, Tone> = {};
  for (let i = 0; i < 9; i++) {
    const tier = Math.floor(i / 3);
    if ((tier === 0 && s >= 2) || (tier === 1 && s >= 3) || (tier === 2 && s >= 4)) cellTone[i] = (['info', 'accent', 'success'] as const)[tier];
  }

  return (
    <>
      <SceneTitle sub="three tiers, copied into every AZ">Designing a VPC</SceneTitle>

      <Box x={560} y={405} w={720} h={510} tone="faint" fill="none" dashed tag="VPC 10.0.0.0/16" show={diagram} />
      {COLS.map((x, i) => (
        <Label key={`az${i}`} x={x} y={178} size="sm" tone="muted" weight={650} show={diagram && s !== 9}>
          {`AZ ${AZ[i]}`}
        </Label>
      ))}

      {/* step 1: the address plan */}
      <Label x={560} y={380} size="md" show={s === 1}>10.0.0.0/16 = 65,536 addresses</Label>
      <Label x={560} y={430} size="sm" tone="muted" wrap={620} show={s === 1} delay={0.6}>
        must never overlap your office or any VPC you may connect later
      </Label>
      <Cells values={Array.from({ length: 16 }, () => '')} x={163} y={696} cell={40} gap={10} indices={false} highlight={cellTone} show={s >= 1 && s <= 4} stagger={0.03} />
      <Label x={560} y={737} size="xs" tone="muted" show={s >= 1 && s <= 4} delay={s === 1 ? 0.8 : 0}>
        16 blocks of /20 · 4,096 addresses each · 9 used, 7 spare for growth
      </Label>

      {/* tier labels and their routes */}
      <Label x={105} y={ROW.pub - 18} size="sm" tone="info" weight={650} show={pub}>public</Label>
      <Label x={105} y={ROW.pub + 18} size="xs" tone="muted" mono show={pub}>0/0 → IGW</Label>
      <Label x={105} y={ROW.app - 18} size="sm" tone="accent" weight={650} show={app}>app</Label>
      <Label x={105} y={ROW.app + 18} size="xs" tone="muted" mono show={app}>0/0 → NAT</Label>
      <Label x={105} y={ROW.data - 18} size="sm" tone="success" weight={650} show={data}>data</Label>
      <Label x={105} y={ROW.data + 18} size="xs" tone="muted" mono show={data}>local only</Label>

      {COLS.map((x, i) => (
        <g key={`col${i}`}>
          {/* public: load balancer + NAT */}
          <Box x={x} y={ROW.pub} w={CW} h={RH} tone="info" fill="soft" show={pub} delay={s === 2 ? i * 0.3 : 0} />
          <Label x={x} y={ROW.pub - 40} size="xs" mono tone="muted" show={pub} delay={s === 2 ? i * 0.3 : 0}>{CIDR.pub[i]!}</Label>
          <Box x={x - 50} y={ROW.pub + 15} w={80} h={44} label="LB" labelSize="xs" tone="info" show={pub} delay={s === 2 ? i * 0.3 : 0} />
          <Box x={x + 50} y={ROW.pub + 15} w={80} h={44} label="NAT" labelSize="xs" tone="warning" fill="soft" glow={(s === 7 && i > 0) || (s === 5 && i === 0)} glowTone="warning" show={(oneNat && i === 0) || natPerAz} />

          {/* app servers */}
          <Box x={x} y={ROW.app} w={CW} h={RH} tone="accent" fill="soft" show={app} delay={s === 3 ? i * 0.3 : 0} />
          <Label x={x} y={ROW.app - 40} size="xs" mono tone="muted" show={app} delay={s === 3 ? i * 0.3 : 0}>{CIDR.app[i]!}</Label>
          <NetNode kind="server" x={x - 45} y={ROW.app + 15} size={56} tone="accent" show={app} delay={s === 3 ? i * 0.3 : 0} />
          <Label x={x + 40} y={ROW.app + 15} size="xs" tone={azDown && i > 0 ? 'danger' : 'ink'} show={app}>{azDown && i > 0 ? 'no way out' : 'servers'}</Label>

          {/* database */}
          <Box x={x} y={ROW.data} w={CW} h={RH} tone="success" fill="soft" show={data} delay={s === 4 ? i * 0.3 : 0} />
          <Label x={x} y={ROW.data - 40} size="xs" mono tone="muted" show={data} delay={s === 4 ? i * 0.3 : 0}>{CIDR.data[i]!}</Label>
          <NetNode kind="db" x={x - 45} y={ROW.data + 15} size={56} tone="success" show={data && i < 2} delay={s === 4 ? i * 0.3 : 0} />
          <Label x={i < 2 ? x + 40 : x} y={ROW.data + 15} size="xs" tone={i < 2 ? 'ink' : 'faint'} show={data}>{['primary', 'standby', '(spare)'][i]!}</Label>

          {/* outbound routes to the NAT */}
          <Arrow from={[x - 20, ROW.app - 10]} to={[COLS[0]! + 50, ROW.pub + 40]} tone={azDown && i > 0 ? 'danger' : 'warning'} dashed={azDown && i > 0} trim={[4, 6]} show={oneNat} bend={i === 0 ? 0 : -0.08} />
          <Arrow from={[x - 20, ROW.app - 10]} to={[x + 50, ROW.pub + 40]} tone="warning" trim={[4, 6]} show={natPerAz && s <= 7} />
        </g>
      ))}

      {/* step 6: AZ a goes dark */}
      <Box x={COLS[0]!} y={420} w={CW + 20} h={RH * 3 + 70} tone="danger" fill="soft" dashed show={azDown} delay={0.2} />
      <Label x={COLS[0]!} y={680} size="sm" tone="danger" weight={650} show={azDown} delay={0.4}>AZ a fails</Label>

      {/* step 8: gateway endpoint */}
      <Box x={560} y={700} w={560} h={56} label="S3 gateway endpoint on every private route table" labelSize="xs" tone="muted" fill="none" glow={s === 8} glowTone="muted" show={s >= 8 && diagram} />

      {/* step 9: chained security groups */}
      {[
        { y: 178, t: 'LB group: HTTPS from anywhere' },
        { y: (ROW.pub + ROW.app) / 2, t: 'app group: only from LB group' },
        { y: (ROW.app + ROW.data) / 2, t: 'DB group: only from app group' },
      ].map((g, i) => (
        <Label key={`sg${i}`} x={560} y={g.y} size="xs" tone="ink" weight={650} show={s === 9} delay={i * 0.6}>
          {g.t}
        </Label>
      ))}

      <Label x={500} y={330} size="md" wrap={860} show={s >= 10}>
        Non-overlapping /16 with spare room · 3 AZs × (public, app, data) · NAT per AZ · endpoints · security groups that trust only the tier above
      </Label>
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s >= 10} delay={0.6}>
        Trade-off: three NAT gateways cost more than one; dev environments often accept one.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Build a three-tier VPC',
  steps: [
    { caption: 'Interview prompt: design a VPC for a web app and its database. Start with an empty VPC spread across three **Availability Zones**, separate data centres in one region.', duration: 9500 },
    { caption: 'First the address range. `10.0.0.0/16` holds 65,536 addresses. It must **not overlap** your office or other VPCs, or they can never be connected. Split it into sixteen /20 blocks and keep spares for growth.', duration: 13000 },
    { caption: 'Tier one, in every AZ: **public subnets**. Their route table sends `0.0.0.0/0` to the internet gateway. Only things that must face the internet go here, such as the load balancer.', duration: 11000 },
    { caption: 'Tier two: **private app subnets** for the servers. They have no public addresses, so nobody on the internet can reach them directly.', duration: 9500 },
    { caption: 'Tier three: **private data subnets**. The database primary sits in AZ a, its standby copy in AZ b. Their route table has **no internet route** at all.', duration: 10500 },
    { caption: 'App servers still need to call out, for updates or other companies\' APIs. A single **NAT gateway** in AZ a could serve all three AZs. Is that enough?', duration: 10000 },
    {
      caption: 'AZ a fails. The NAT dies with it, so servers in AZ b and AZ c, which are perfectly healthy, can no longer reach the internet. A shared NAT ties every AZ to one AZ.',
      duration: 11500,
      checkpoint: {
        prompt: 'All three AZs route outbound traffic through one NAT gateway in AZ a. AZ a fails. What happens to servers in AZ b and c?',
        options: ['Nothing, they use another NAT automatically', 'They lose outbound internet access', 'They move to AZ a'],
        answer: 1,
        explanation: 'A NAT gateway lives in one AZ. If every route points at it, its AZ becomes a single point of failure for outbound traffic.',
      },
    },
    { caption: 'The fix: **one NAT gateway per AZ**, and each app subnet routes to the NAT in its own AZ. AZs now fail independently, and traffic does not pay to cross AZs.', duration: 11000 },
    { caption: 'Add free **gateway endpoints** for S3 and DynamoDB to every private route table, so that traffic skips the NAT and its per-GB charge.', duration: 9500 },
    { caption: 'Finally, chain the **security groups**: the load balancer accepts HTTPS from anywhere, the app accepts only the load balancer\'s group, the database accepts only the app\'s group. Network ACLs can add a coarse second layer.', duration: 13000 },
    { caption: 'The interview answer: a non-overlapping /16 with room to grow, three AZs with public, app and data subnets in each, a NAT per AZ, gateway endpoints, and security groups that trust only the tier above. Name the trade-off: more NATs cost more.', duration: 13500 },
  ],
  Scene,
});
