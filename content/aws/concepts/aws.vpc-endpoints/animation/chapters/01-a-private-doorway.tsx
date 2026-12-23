'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   your app ink · AWS services info · NAT path and its per-GB charge warning
 *   gateway endpoint success · interface endpoint (ENI) accent · VPC boundary faint
 * The IP address and endpoint names are illustrative.
 */

const APP: [number, number] = [170, 310];
const NAT: [number, number] = [440, 250];
const NET: [number, number] = [720, 210];
const S3: [number, number] = [880, 390];
const SQS: [number, number] = [880, 560];
const GW: [number, number] = [570, 440];
const ENI: [number, number] = [170, 450];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const gw = s >= 2 && diagram;
  const iface = s >= 4 && diagram;

  return (
    <>
      <SceneTitle sub="reach AWS services without the internet">VPC endpoints</SceneTitle>

      {/* the VPC and its subnets */}
      <Box x={300} y={340} w={540} h={380} tone="faint" fill="none" dashed tag="VPC 10.0.0.0/16" show={diagram} />
      <Box x={170} y={365} w={230} h={290} tone="muted" fill="none" tag="private subnet" show={diagram} />
      <Box x={440} y={250} w={180} h={130} tone="muted" fill="none" tag="public subnet" show={diagram} />

      <NetNode kind="server" x={APP[0]} y={APP[1]} size={80} label="app" tone="ink" show={diagram} />
      <Box x={NAT[0]} y={NAT[1]} w={130} h={56} label="NAT" tone="warning" fill="soft" labelSize="sm" show={diagram}/>
      <NetNode kind="cloud" x={NET[0]} y={NET[1]} size={90} label="internet" tone="muted" show={diagram} />
      <NetNode kind="storage" x={S3[0]} y={S3[1]} size={90} label="S3" tone="info" show={diagram} />

      {/* step 1: the NAT path */}
      <Arrow from={[APP[0] + 40, APP[1] - 20]} to={[NAT[0] - 65, NAT[1]]} tone="warning" dashed show={s === 1} />
      <Arrow from={[NAT[0] + 65, NAT[1]]} to={[NET[0] - 45, NET[1]]} tone="warning" dashed show={s === 1} />
      <Arrow from={[NET[0] + 35, NET[1] + 35]} to={[S3[0] - 30, S3[1] - 45]} tone="warning" dashed show={s === 1} />
      {s === 1 && <Travel key="nat" path={[[APP[0] + 40, APP[1] - 20], NAT, NET, [S3[0] - 30, S3[1] - 45]]} label="GET" tone="warning" duration={2.6} delay={0.4} absorb />}
      <Label x={NAT[0]} y={NAT[1] + 52} size="xs" tone="warning" show={s === 1} delay={1.2}>
        charged per GB
      </Label>

      {/* gateway endpoint: a route-table entry */}
      <Box x={GW[0]} y={GW[1]} w={160} h={56} label="gateway" sub="endpoint" labelSize="sm" tone="success" fill="soft" glow={s === 2} glowTone="success" show={gw} />
      <Arrow from={[GW[0] + 80, GW[1]]} to={[S3[0] - 50, S3[1] + 10]} tone="success" show={gw} />
      {s === 3 && <Travel key="gw" path={[[APP[0] + 40, APP[1] + 10], GW, [S3[0] - 50, S3[1] + 10]]} label="GET" tone="success" duration={1.8} delay={0.5} absorb glow />}
      <Table
        x={30}
        y={592}
        columns={['destination', 'target']}
        colW={[300, 240]}
        rowH={38}
        rows={[
          ['10.0.0.0/16', 'local'],
          ['0.0.0.0/0', 'nat'],
          ['pl-s3 (S3 ranges)', 'vpce-s3'],
        ]}
        highlightRows={s === 3 ? { 2: 'success' } : {}}
        label="private route table"
        show={gw && s <= 3}
      />
      <Label x={790} y={660} size="xs" tone="success" wrap={360} show={s === 3} delay={1}>
        most specific route wins · free · S3 and DynamoDB only
      </Label>

      {/* interface endpoint: a private IP in your subnet */}
      <Box x={ENI[0]} y={ENI[1]} w={200} h={50} label="ENI 10.0.1.25" mono labelSize="xs" tone="accent" fill="soft" glow={s === 4} show={iface} />
      <NetNode kind="queue" x={SQS[0]} y={SQS[1]} size={80} label="SQS" tone="info" show={iface} />
      <Box x={300} y={640} w={560} h={56} label="DNS: sqs.us-east-1.amazonaws.com → 10.0.1.25" mono labelSize="xs" tone="accent" fill="none" show={iface} delay={s === 4 ? 0.8 : 0} />
      <Arrow from={[ENI[0] + 100, ENI[1]]} to={[SQS[0] - 45, SQS[1]]} tone="accent" label="AWS private network" labelSize="xs" labelOffset={28} show={s === 5} />
      {s === 5 && <Travel key="if" path={[[APP[0], APP[1] + 40], [ENI[0], ENI[1] - 25], [ENI[0] + 100, ENI[1]], [SQS[0] - 45, SQS[1]]]} label="send" tone="accent" duration={2.2} delay={0.3} absorb />}
      <Label x={790} y={705} size="xs" tone="accent" wrap={380} show={s === 5} delay={1.4}>
        per hour per AZ + per GB · reachable from peers and on-prem
      </Label>

      {/* comparison */}
      <Table
        x={50}
        y={170}
        columns={['', 'gateway', 'interface']}
        colW={[260, 290, 350]}
        rowH={64}
        rows={[
          ['services', 'S3, DynamoDB', 'most services'],
          ['how', 'route-table entry', 'private IP (ENI)'],
          ['cost', 'free', 'per hour + per GB'],
          ['reach from peers', 'no', 'yes'],
        ]}
        highlightCols={{ 1: 'success', 2: 'accent' }}
        show={s >= 6}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.4}>
        both accept an endpoint policy that limits what can pass through
      </Label>
      <Label x={500} y={640} size="md" wrap={860} show={s >= 7}>
        Always add the free gateway endpoints; add interface endpoints for services you call often.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A private doorway to AWS services',
  steps: [
    { caption: 'An app runs in a **private subnet**: it has no route to the internet. It needs to read files from **S3**, AWS\'s object storage, which lives outside your VPC at public addresses.', duration: 10000 },
    { caption: 'Without help, the request goes to the **NAT gateway**, out to the internet side and on to S3. It works, but the NAT charges for every gigabyte, and the data leaves your private network.', duration: 11000 },
    { caption: 'Create a **gateway endpoint** for S3. AWS adds one route to the private route table: destination `pl-s3`, a **prefix list** naming all of S3\'s address ranges, target the endpoint.', duration: 11500 },
    {
      caption: 'S3 addresses match both `0.0.0.0/0` and `pl-s3`. The router picks the **most specific** match, so S3 traffic goes through the endpoint. It never leaves AWS, and gateway endpoints are free.',
      duration: 12500,
      checkpoint: {
        prompt: 'The route table has 0.0.0.0/0 → NAT and pl-s3 → gateway endpoint. Which way does a request to S3 go?',
        options: ['Through the NAT, the first route', 'Through the gateway endpoint', 'It is dropped as ambiguous'],
        answer: 1,
        explanation: 'The router uses the most specific matching route. The S3 prefix list is narrower than 0.0.0.0/0, so the endpoint wins.',
      },
    },
    { caption: 'Gateway endpoints exist only for S3 and DynamoDB. For other services, such as the SQS queue service, create an **interface endpoint**: AWS puts an **ENI**, a virtual network card with a private IP, in your subnet. DNS now answers the usual SQS name with that private IP.', duration: 13500 },
    { caption: 'Your code is unchanged. It connects to the SQS name, reaches `10.0.1.25` inside the VPC, and AWS carries the request to SQS privately. You pay per hour in each AZ plus per GB, but peered VPCs and offices can use it too.', duration: 13000 },
    { caption: 'Side by side: gateway endpoints are free route-table entries for two services; interface endpoints are private IPs for almost any service, at a price. Both take an **endpoint policy** to restrict what passes.', duration: 11500 },
    { caption: 'The interview answer: VPC endpoints let private resources reach AWS services without the internet or a NAT. Gateway endpoints are free routes for S3 and DynamoDB; interface endpoints are paid private IPs that the service\'s name resolves to.', duration: 12000 },
  ],
  Scene,
});
