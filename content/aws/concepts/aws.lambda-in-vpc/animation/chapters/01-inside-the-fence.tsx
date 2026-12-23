'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the function accent · VPC and subnets ink/muted · database ink · internet and gateways info
 *   NAT gateway success (the fix) · VPC endpoint success · traffic in flight warning · failures danger
 */

const FN_OUT: Point = [880, 600];
const FN_IN: Point = [190, 570];
const DB: Point = [430, 570];
const NAT: Point = [430, 300];
const IGW: Point = [690, 300];
const NET: Point = [890, 300];
const S3: Point = [890, 600];
const EP: Point = [650, 570];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const inside = s >= 1 && diagram;
  const nat = (s === 4 || s === 5) && diagram;

  return (
    <>
      <SceneTitle sub="private access in, internet out">Lambda in a VPC</SceneTitle>

      {/* the VPC */}
      <Box x={410} y={440} w={720} h={520} tag="your VPC" tone="muted" fill="none" dashed show={diagram} />
      <Box x={410} y={300} w={680} h={150} tag="public subnet" tone="info" fill="soft" show={diagram} />
      <Box x={410} y={575} w={680} h={210} tag="private subnet" tone="ink" fill="soft" show={diagram} />
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={80} label="RDS database" show={diagram} />
      <Box x={IGW[0]} y={IGW[1]} w={120} h={60} label="internet" sub="gateway" labelSize="xs" tone="info" fill="surface" show={diagram} />
      <NetNode kind="cloud" x={NET[0]} y={NET[1]} size={90} label="internet API" tone="info" show={diagram} />

      {/* step 0: default, outside the VPC */}
      <NetNode kind="function" x={FN_OUT[0]} y={FN_OUT[1]} size={80} label="Lambda" sub="outside your VPC" tone="accent" show={s === 0} />
      {s === 0 && <Travel key="o-net" path={[[FN_OUT[0], FN_OUT[1] - 46], [NET[0], NET[1] + 50]]} label="ok" size="xs" tone="success" duration={1} delay={0.4} />}
      {s === 0 && <Travel key="o-db" path={[[FN_OUT[0] - 46, FN_OUT[1]], [DB[0] + 200, DB[1]]]} label="✕" size="xs" tone="danger" duration={1} delay={1.6} />}
      <Label x={FN_OUT[0]} y={FN_OUT[1] + 125} size="xs" tone="danger" show={s === 0} delay={2.4}>
        ✕ can't reach the DB
      </Label>

      {/* steps 1+: attached */}
      <NetNode kind="function" x={FN_IN[0]} y={FN_IN[1]} size={80} label="Lambda" sub="no public IP" tone="accent" glow={s === 1} show={inside} />
      {s === 1 && <Travel key="i-db" path={[[FN_IN[0] + 44, FN_IN[1]], [DB[0] - 44, DB[1]]]} label="query" size="xs" duration={1} delay={0.8} absorb />}
      <Label x={FN_IN[0] + 40} y={FN_IN[1] - 70} size="xs" tone="accent" show={s === 1} delay={0.3}>
        network interface placed here
      </Label>

      {/* step 2-3: the internet is gone */}
      {s === 2 && <Travel key="i-net" path={[[FN_IN[0], FN_IN[1] - 44], [FN_IN[0], 470]]} label="to API" size="xs" duration={1.2} delay={0.3} />}
      <Label x={250} y={505} size="xs" tone="danger" anchor="start" show={s === 2} delay={1.6}>
        no route out: times out
      </Label>
      <Label x={410} y={720} size="xs" tone="muted" mono show={s === 3}>
        private route table: 10.0.0.0/16 → local, nothing else
      </Label>
      <Label x={410} y={410} size="xs" tone="danger" wrap={700} show={s === 3} delay={0.8}>
        In the public subnet it would still fail: no public IP, so replies cannot return.
      </Label>

      {/* step 4: NAT gateway */}
      <NetNode kind="lb" x={NAT[0]} y={NAT[1]} size={70} label="NAT gateway" tone="success" glow={s === 4} show={nat} />
      <Arrow from={[IGW[0] + 62, IGW[1]]} to={[NET[0] - 50, NET[1]]} tone="faint" show={diagram} />
      {s === 4 && <Travel key="n1" path={[[FN_IN[0], FN_IN[1] - 44], [FN_IN[0], NAT[1]], [NAT[0] - 38, NAT[1]]]} label="to API" size="xs" duration={1.2} delay={0.4} absorb />}
      {s === 4 && <Travel key="n2" path={[[NAT[0] + 38, NAT[1]], [IGW[0] - 62, IGW[1]]]} label="from NAT's IP" size="xs" duration={0.9} delay={1.7} absorb />}
      {s === 4 && <Travel key="n3" path={[[IGW[0] + 62, IGW[1]], [NET[0] - 50, NET[1]]]} size="xs" label="out" duration={0.6} delay={2.7} absorb />}
      <Label x={410} y={720} size="xs" tone="success" mono show={s === 4} delay={0.2}>
        private route table: 0.0.0.0/0 → NAT gateway
      </Label>

      {/* step 5: VPC endpoint for AWS services */}
      <NetNode kind="storage" x={S3[0]} y={S3[1]} size={80} label="S3" tone="info" show={s === 5} />
      <Box x={EP[0]} y={EP[1]} w={140} h={60} label="VPC endpoint" labelSize="xs" tone="success" fill="surface" show={s === 5} delay={0.3} />
      {s === 5 && <Travel key="ep" path={[[FN_IN[0], FN_IN[1] + 44], [FN_IN[0], 650], [EP[0], 650], [EP[0], EP[1] + 30]]} label="to S3" size="xs" duration={1.4} delay={0.6} absorb />}
      <Arrow from={[EP[0] + 72, EP[1]]} to={[S3[0] - 46, S3[1]]} tone="success" show={s === 5} delay={0.4} />

      <Label x={500} y={390} size="md" wrap={860} show={s === 6} delay={0.2}>
        In a VPC, Lambda reaches private resources but has no public IP. Private subnets plus a NAT gateway give it the internet back.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Inside the fence',
  steps: [
    { caption: 'By default a Lambda function runs in a network AWS manages. It reaches the internet fine, but it cannot reach the database in your VPC\'s private subnet.', duration: 9500 },
    { caption: 'You **attach the function to your VPC**: Lambda places a **network interface** (a virtual network card) in your private subnet. Now the database query works.', duration: 10000 },
    {
      caption: 'But the same function\'s call to an outside API now hangs and times out. Its network interface has **no public IP**, and the private subnet has no route to the internet.',
      duration: 11000,
      checkpoint: {
        prompt: 'The function, now in the private subnet, calls an internet API. What happens?',
        options: ['It works as before', 'It times out: there is no way out to the internet', 'It goes through the database'],
        answer: 1,
        explanation: 'Attaching to a VPC gives the function private access but no public IP, and a private subnet has no internet route.',
      },
    },
    { caption: 'Moving it into the public subnet does not help: the internet gateway route exists, but without a public IP the replies cannot find their way back.', duration: 9500 },
    { caption: 'The fix: a **NAT gateway** in the public subnet, and a route `0.0.0.0/0 → NAT` in the private subnet. Traffic leaves with the NAT gateway\'s public IP, and replies come back through it.', duration: 12000 },
    { caption: 'For AWS services such as S3, a **VPC endpoint** gives a private path straight to the service: no internet, no NAT data charges.', duration: 9000 },
    { caption: 'The interview answer: a VPC-attached Lambda reaches private resources but has no public IP. Run it in private subnets routed through a NAT gateway, and use endpoints for AWS services.', duration: 10000 },
  ],
  Scene,
});
