'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   VPC muted · public subnet info · private subnet success · NAT gateway accent · IGW ink
 *   packets warning · a stranger / dropped traffic danger
 * Addresses and ports are illustrative (203.0.113.x is a documentation range).
 */

const SRV: Point = [150, 450];
const NAT: Point = [450, 268];
const IGW: Point = [770, 268];
const NET: Point = [920, 268];
const STRANGER: Point = [920, 470];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const natOn = s >= 1 && diagram;
  const privRoute = s >= 2 && diagram;
  const entry = s >= 3 && diagram;

  return (
    <>
      <SceneTitle sub="private servers can reach out; nobody can reach in">NAT gateway</SceneTitle>

      <Box x={370} y={355} w={660} h={410} fill="none" dashed tone="muted" show={diagram} />
      <Label x={60} y={170} size="sm" tone="muted" anchor="start" mono show={diagram}>
        VPC 10.0.0.0/16
      </Label>

      {/* public subnet */}
      <Box x={370} y={265} w={600} h={140} fill="soft" tone="info" show={diagram} />
      <Label x={90} y={218} size="sm" tone="info" anchor="start" show={diagram}>
        public subnet
      </Label>
      <Label x={655} y={218} size="sm" tone="info" anchor="end" mono show={natOn}>
        0.0.0.0/0 → igw-1
      </Label>

      {/* private subnet */}
      <Box x={370} y={465} w={600} h={170} fill="soft" tone="success" show={diagram} />
      <Label x={90} y={403} size="sm" tone="success" anchor="start" show={diagram}>
        private subnet
      </Label>
      <Label x={655} y={403} size="sm" tone={s === 2 ? 'accent' : 'success'} anchor="end" mono show={privRoute} delay={s === 2 ? 0.3 : 0}>
        0.0.0.0/0 → nat-1
      </Label>
      <NetNode kind="server" x={SRV[0]} y={SRV[1]} size={56} label="app server" sub="10.0.10.25" show={diagram} />

      <Box x={NAT[0]} y={NAT[1]} w={150} h={70} tone="accent" label="NAT gw" sub="203.0.113.50" labelSize="sm" glow={s === 1 || s === 3} glowTone="accent" show={natOn} />
      <Box x={IGW[0]} y={IGW[1]} w={100} h={70} label="IGW" labelSize="sm" show={diagram} />
      <NetNode kind="cloud" x={NET[0]} y={NET[1]} size={80} tone="info" label="internet" show={diagram} />
      <Arrow from={[NAT[0] + 75, NAT[1]]} to={[IGW[0] - 50, IGW[1]]} tone="muted" show={natOn} />
      <Arrow from={[IGW[0] + 50, IGW[1]]} to={[NET[0] - 40, NET[1]]} tone="muted" show={diagram} />
      <Arrow from={[SRV[0] + 30, SRV[1] - 10]} to={[NAT[0] - 20, NAT[1] + 35]} tone="success" bend={-0.15} show={privRoute} delay={s === 2 ? 0.6 : 0} />

      {/* step 0: no way out */}
      {s === 0 && <Travel key="d0" path={[[SRV[0] + 30, SRV[1]], [560, SRV[1]]]} label="pip install" size="xs" tone="warning" delay={0.5} duration={1.6} />}
      <Label x={560} y={SRV[1] + 50} size="sm" tone="danger" show={s === 0} delay={2.1}>
        no route out: dropped
      </Label>

      {/* step 3: out, with the source rewritten */}
      {s === 3 && <Travel key="o1" path={[[SRV[0] + 30, SRV[1] - 10], [NAT[0] - 20, NAT[1] + 35]]} label="src 10.0.10.25" size="xs" tone="warning" absorb delay={0.3} duration={1.4} />}
      {s === 3 && <Travel key="o2" path={[[NAT[0] + 75, NAT[1]], [IGW[0] - 50, IGW[1]], [IGW[0] + 50, IGW[1]], [NET[0] - 40, NET[1]]]} label="src 203.0.113.50" size="xs" tone="warning" absorb delay={2.0} duration={2.2} />}

      {/* step 4: reply comes back */}
      {s === 4 && <Travel key="r1" path={[[NET[0] - 40, NET[1] + 30], [IGW[0] + 50, IGW[1] + 30], [IGW[0] - 50, IGW[1] + 30], [NAT[0] + 75, NAT[1] + 30]]} label="to 203.0.113.50" size="xs" tone="warning" absorb delay={0.3} duration={2.2} />}
      {s === 4 && <Travel key="r2" path={[[NAT[0] - 20, NAT[1] + 35], [SRV[0] + 30, SRV[1] - 10]]} label="to 10.0.10.25" size="xs" tone="warning" absorb delay={3.0} duration={1.4} />}

      {/* the translation table */}
      <Table
        columns={['inside (private)', 'outside (NAT)']}
        rows={[['10.0.10.25 : 50000', '203.0.113.50 : 1024']]}
        x={60}
        y={625}
        colW={[310, 310]}
        rowH={46}
        label="NAT translation table"
        highlightRows={s === 4 ? { 0: 'success' } : {}}
        show={entry}
        delay={s === 3 ? 1.6 : 0}
      />

      {/* step 5: a stranger tries to come in */}
      <NetNode kind="user" x={STRANGER[0]} y={STRANGER[1]} size={70} tone="danger" label="stranger" show={s === 5} />
      {s === 5 && <Travel key="x" path={[[STRANGER[0] - 40, STRANGER[1] - 20], [IGW[0] + 50, IGW[1] + 30], [IGW[0] - 50, IGW[1] + 30], [NAT[0] + 75, NAT[1] + 30]]} label="new connection" size="xs" tone="danger" delay={0.5} duration={2.4} />}
      <Label x={840} y={640} size="sm" tone="danger" show={s === 5} delay={3} wrap={280}>
        no table entry: dropped
      </Label>

      {/* step 6: comparison */}
      <Table
        columns={['', 'internet gateway', 'NAT gateway']}
        rows={[
          ['used by', 'public-IP servers', 'private servers'],
          ['who can start', 'either side', 'only your servers'],
          ['lives', 'attached to VPC', 'public subnet, 1 AZ'],
        ]}
        x={60}
        y={260}
        colW={[230, 300, 330]}
        rowH={60}
        highlightCols={{ 2: 'accent' }}
        show={s === 6}
        stagger={0.25}
      />
      <Label x={500} y={580} size="sm" tone="muted" wrap={820} show={s === 6} delay={1.2}>
        one NAT gateway per AZ, so losing a zone never cuts the other zones off
      </Label>

      <Label x={500} y={430} size="md" wrap={820} show={s === 7} delay={0.2}>
        A NAT gateway sits in a public subnet with a public IP and lets private servers start outbound connections, while dropping connections started from the internet. It uses the IGW for the last hop; run one per AZ.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Out, but not in',
  steps: [
    { caption: 'An app server in a **private** subnet needs to download a package. Its route table has no way out, so the request is dropped. Making the subnet public would expose the server to the whole internet.', duration: 11500 },
    { caption: 'Add a **NAT gateway** in the **public** subnet, with its own public IP `203.0.113.50`. It must sit there because it needs a path out itself: the public subnet routes `0.0.0.0/0` to the internet gateway.', duration: 12500 },
    { caption: 'Point the private subnet at it: `0.0.0.0/0 → nat-1`. Internet-bound traffic from private servers now goes to the NAT gateway instead of being dropped.', duration: 10000 },
    { caption: 'The request leaves with source `10.0.10.25`. The NAT gateway swaps it for its own `203.0.113.50`, **notes the pair** in its translation table, and sends the packet on through the IGW.', duration: 12500 },
    { caption: 'The reply comes back to `203.0.113.50`. The NAT gateway finds the matching row and forwards it to `10.0.10.25`. The download works, and the server still has no public address.', duration: 11500 },
    {
      caption: 'A stranger sends a **new** connection to `203.0.113.50`. It matches no row, because no private server asked for it, so the NAT gateway **drops** it. Traffic can only be started from inside.',
      duration: 12500,
      checkpoint: {
        prompt: 'Someone on the internet opens a brand-new connection to the NAT gateway\'s public IP. What happens?',
        options: ['It is forwarded to the app server', 'It is dropped: no matching table entry', 'It goes to every private server'],
        answer: 1,
        explanation: 'A NAT gateway only forwards replies to connections a private server started. New inbound connections match no entry.',
      },
    },
    { caption: 'Compared: an **internet gateway** is a two-way door for servers with public IPs. A **NAT gateway** is a one-way door for private servers and uses the IGW itself. It lives in one AZ, so run one per AZ.', duration: 13000 },
    { caption: 'The interview answer: a NAT gateway sits in a public subnet with an Elastic IP and lets private-subnet servers start outbound connections, while connections started from the internet are dropped. It uses the IGW for the last hop; put one in each AZ.', duration: 13000 },
  ],
  Scene,
});
