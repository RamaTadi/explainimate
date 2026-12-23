'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   consumer VPC info · provider VPC success · the PrivateLink path and endpoint accent
 *   blocked or impossible paths danger · other provider resources muted
 * Addresses are illustrative.
 */

const APP: Point = [140, 320];
const ENI: Point = [280, 470];
const NLB: Point = [700, 470];
const API: Point = [870, 330];
const DB: Point = [880, 580];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const svc = s >= 2 && diagram;
  const ep = s >= 3 && diagram;
  const path: Point[] = [[APP[0] + 35, APP[1] + 30], [ENI[0] - 40, ENI[1] - 25], [ENI[0] + 80, ENI[1]], [NLB[0] - 40, NLB[1]], [API[0] - 40, API[1] + 20]];

  return (
    <>
      <SceneTitle sub="expose one service privately to other VPCs">PrivateLink</SceneTitle>

      {/* the two VPCs: same address range */}
      <Box x={210} y={430} w={340} h={460} tone="info" fill="none" dashed tag="consumer VPC 10.0.0.0/16" show={diagram} />
      <Box x={790} y={430} w={340} h={460} tone="success" fill="none" dashed tag="provider VPC 10.0.0.0/16" show={diagram} />
      <NetNode kind="server" x={APP[0]} y={APP[1]} size={70} label="their app" tone="info" show={diagram} />
      <NetNode kind="server" x={API[0]} y={API[1]} size={70} label="payments API" tone="success" show={diagram} />
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={60} label="other servers" tone="muted" show={diagram} />

      {/* step 1: peering is impossible */}
      <Arrow from={[380, 300]} to={[620, 300]} head="both" tone="danger" dashed show={s === 1} />
      <Label x={500} y={260} size="sm" tone="danger" weight={650} show={s === 1} delay={0.4}>peering?</Label>
      <Label x={500} y={360} size="xs" tone="danger" wrap={220} show={s === 1} delay={0.8}>
        same range: cannot route · and it would expose everything
      </Label>

      {/* step 2: provider publishes an endpoint service */}
      <NetNode kind="lb" x={NLB[0]} y={NLB[1]} size={70} label="NLB" tone="success" glow={s === 2} show={svc} />
      <Arrow from={[NLB[0] + 35, NLB[1] - 20]} to={[API[0] - 40, API[1] + 25]} tone="success" show={svc} />
      <Box x={715} y={585} w={180} h={44} label="endpoint service" labelSize="xs" tone="success" fill="soft" show={svc && s !== 5} delay={s === 2 ? 0.6 : 0} />

      {/* step 3: consumer creates an interface endpoint */}
      <Box x={ENI[0]} y={ENI[1]} w={160} h={50} label="ENI 10.0.5.20" mono labelSize="xs" tone="accent" fill="soft" glow={s === 3} show={ep} />
      <Label x={ENI[0] - 60} y={ENI[1] + 50} size="xs" tone="accent" show={s === 3} delay={0.5}>an address in their own range</Label>
      <Arrow from={[ENI[0] + 80, ENI[1]]} to={[NLB[0] - 40, NLB[1]]} tone="accent" label="AWS private network" labelSize="xs" labelOffset={-22} show={ep} delay={s === 3 ? 0.6 : 0} />

      {/* step 4: a request */}
      {s === 4 && <Travel key="req" path={path} label="pay" tone="accent" duration={2.6} delay={0.3} absorb glow />}
      <Label x={500} y={705} size="sm" tone="accent" wrap={900} show={s === 4} delay={1.6}>
        overlapping ranges do not matter: no routes between the VPCs
      </Label>

      {/* step 5: one service, one direction */}
      <Arrow from={[ENI[0] + 80, ENI[1] + 20]} to={[DB[0] - 34, DB[1]]} tone="danger" dashed show={s === 5} />
      <Label x={560} y={578} size="xs" tone="danger" show={s === 5} delay={0.4}>✕ cannot reach</Label>
      <Arrow from={[API[0] - 40, API[1] - 20]} to={[APP[0] + 40, APP[1] - 20]} tone="danger" dashed bend={-0.15} show={s === 5} delay={0.8} />
      <Label x={500} y={200} size="xs" tone="danger" show={s === 5} delay={1.2}>✕ provider cannot call in</Label>

      {/* step 6: many consumers */}
      {[0, 1, 2].map((i) => (
        <g key={`c${i}`}>
          <Box x={100 + i * 150} y={700} w={130} h={44} label={`VPC ${'CDE'[i]}`} labelSize="xs" tone="info" fill="soft" show={s === 6} delay={i * 0.3} />
          <Arrow from={[100 + i * 150, 676]} to={[NLB[0] - 30, NLB[1] + 40]} tone="accent" dashed trim={[4, 10]} show={s === 6} delay={0.3 + i * 0.3} />
        </g>
      ))}

      {/* comparison */}
      <Table
        x={60}
        y={180}
        columns={['', 'peering', 'PrivateLink']}
        colW={[260, 300, 320]}
        rowH={62}
        rows={[
          ['exposes', 'whole network', 'one service'],
          ['direction', 'both ways', 'consumer → service'],
          ['same CIDRs', 'impossible', 'fine'],
          ['many consumers', 'mesh of links', 'one endpoint each'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s >= 7}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={840} show={s >= 7} delay={0.4}>
        cost: an NLB for the provider; per hour and per GB endpoints for consumers
      </Label>
      <Label x={500} y={630} size="md" wrap={860} show={s >= 8}>
        Share a service, not a network.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One service, not a network',
  steps: [
    { caption: 'Your team runs a payments API in its VPC. Another team needs to call it privately from their VPC. Both VPCs happen to use the same range, `10.0.0.0/16`.', duration: 10000 },
    { caption: '**VPC peering** cannot help: two networks with overlapping addresses cannot route to each other. Even if they could, peering would open whole networks when only one API is needed.', duration: 11500 },
    { caption: 'The provider puts the API behind a **Network Load Balancer** (NLB), which forwards network connections, and publishes it as an **endpoint service**, naming the accounts allowed to connect.', duration: 11500 },
    { caption: 'The consumer creates an **interface endpoint** to that service. AWS places an ENI, a virtual network card, in the consumer\'s subnet with an address from the consumer\'s own range: `10.0.5.20`.', duration: 12000 },
    {
      caption: 'The app connects to `10.0.5.20`, inside its own VPC. AWS carries the connection privately to the NLB and on to the API. The VPCs never route to each other, so **overlapping ranges do not matter**.',
      duration: 13000,
      checkpoint: {
        prompt: 'Both VPCs use 10.0.0.0/16. Can the consumer still reach the API through PrivateLink?',
        options: ['No, the ranges overlap', 'Yes, it only talks to an IP inside its own VPC', 'Only after re-addressing one VPC'],
        answer: 1,
        explanation: 'The consumer connects to its own endpoint\'s private IP; AWS handles the rest. No routes between the two VPCs exist, so their ranges can overlap.',
      },
    },
    { caption: 'Only that one service is exposed, in **one direction**. The consumer cannot reach the provider\'s other servers, and the provider cannot open connections into the consumer\'s VPC.', duration: 11000 },
    { caption: 'More teams or customers simply create their own endpoints to the same endpoint service. This is how SaaS companies offer private connectivity, and how AWS\'s own interface endpoints work.', duration: 11000 },
    { caption: 'Side by side: peering connects networks both ways and needs distinct ranges; PrivateLink exposes one service, one way, to any number of consumers. The price is an NLB plus per-hour and per-GB endpoint charges.', duration: 12500 },
    { caption: 'The interview answer: to expose a service privately, put it behind an NLB and publish it with PrivateLink. Consumers create an interface endpoint in their own subnet, so traffic stays on AWS, flows one way to that service only, and overlapping CIDRs are fine.', duration: 13500 },
  ],
  Scene,
});
