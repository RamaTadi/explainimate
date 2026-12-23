'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   your data centre ink · the VPC info · VPN tunnel accent · Direct Connect line success
 *   the shared internet muted · a failure danger
 * Delay figures are illustrative.
 */

const OFF_X = 140;
const VPC_X = 860;
const GW_Y = 490;
const CLOUD: Point = [500, 300];
const DX: Point = [500, 660];
const VPN_PATH: Point[] = [[OFF_X + 90, GW_Y], [CLOUD[0] - 60, CLOUD[1]], [CLOUD[0] + 60, CLOUD[1]], [VPC_X - 90, GW_Y]];
const DX_PATH: Point[] = [[OFF_X, GW_Y + 25], [OFF_X, DX[1]], [VPC_X, DX[1]], [VPC_X, GW_Y + 25]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const vpn = s >= 1 && diagram;
  const dx = s >= 3 && diagram;
  const cut = s === 5;

  return (
    <>
      <SceneTitle sub="connecting your data centre to a VPC">VPN vs Direct Connect</SceneTitle>

      {/* the two networks */}
      <Box x={OFF_X} y={400} w={220} h={300} tone="ink" fill="none" tag="your data centre" show={diagram} />
      <NetNode kind="server" x={OFF_X} y={330} size={80} tone="ink" show={diagram} />
      <Box x={OFF_X} y={GW_Y} w={190} h={50} label="customer gateway" labelSize="xs" tone="ink" show={diagram} />
      <Box x={VPC_X} y={400} w={220} h={300} tone="info" fill="none" dashed tag="VPC" show={diagram} />
      <NetNode kind="server" x={VPC_X} y={330} size={80} tone="info" show={diagram} />
      <Box x={VPC_X} y={GW_Y} w={190} h={50} label="AWS gateway" labelSize="xs" tone="info" show={diagram} />
      <Label x={500} y={420} size="sm" tone="muted" wrap={420} show={s === 0} delay={0.4}>
        they should talk privately, like one network
      </Label>

      {/* the VPN tunnel over the internet */}
      <NetNode kind="cloud" x={CLOUD[0]} y={CLOUD[1]} size={90} tone="muted" show={vpn} />
      <Label x={CLOUD[0]} y={CLOUD[1] - 70} size="xs" tone="muted" show={vpn}>public internet</Label>
      {[0, 14].map((o) => (
        <g key={o}>
          <Arrow from={[VPN_PATH[0]![0], VPN_PATH[0]![1] - o]} to={[CLOUD[0] - 50, CLOUD[1] + 20 - o]} head="none" tone="accent" show={vpn} />
          <Arrow from={[CLOUD[0] + 50, CLOUD[1] + 20 - o]} to={[VPN_PATH[3]![0], VPN_PATH[3]![1] - o]} head="none" tone="accent" show={vpn} />
        </g>
      ))}
      <Label x={500} y={390} size="xs" tone="accent" show={vpn && s <= 2} delay={s === 1 ? 0.6 : 0}>
        2 encrypted tunnels (IPsec)
      </Label>
      {s === 1 && <Travel key="v1" path={VPN_PATH} label="data" tone="accent" duration={2} delay={0.5} absorb />}
      {s === 2 &&
        [1.3, 2.8, 1.9].map((d, i) => <Travel key={`v2${i}`} path={VPN_PATH} tone="accent" size="xs" duration={d} delay={0.3 + i * 0.7} absorb />)}
      <Label x={500} y={430} size="xs" tone="muted" show={s === 2} delay={0.8}>
        delay varies: 40 · 95 · 60 ms (illustrative)
      </Label>

      {/* Direct Connect: a dedicated line */}
      <Arrow from={DX_PATH[0]!} to={DX_PATH[1]!} head="none" tone={cut ? 'danger' : 'success'} dashed={cut} width="bold" show={dx} />
      <Arrow from={DX_PATH[1]!} to={[DX[0] - 120, DX[1]]} head="none" tone={cut ? 'danger' : 'success'} dashed={cut} width="bold" show={dx} />
      <Arrow from={[DX[0] + 120, DX[1]]} to={DX_PATH[2]!} head="none" tone="success" width="bold" show={dx} />
      <Arrow from={DX_PATH[2]!} to={DX_PATH[3]!} head="none" tone="success" width="bold" show={dx} />
      <Box x={DX[0]} y={DX[1]} w={240} h={56} label="Direct Connect" sub="location" labelSize="sm" tone="success" fill="soft" glow={s === 3} glowTone="success" show={dx} />
      <Label x={DX[0]} y={DX[1] + 55} size="xs" tone="success" show={s === 3} delay={0.6}>
        your own private line · weeks to install
      </Label>
      {s === 4 &&
        [0, 1, 2].map((i) => <Travel key={`d${i}`} path={DX_PATH} tone="success" size="xs" duration={1.6} delay={0.3 + i * 0.7} absorb />)}
      <Label x={DX[0]} y={DX[1] + 55} size="xs" tone="success" show={s === 4} delay={0.6}>
        steady: about the same delay every time
      </Label>
      <Label x={DX[0]} y={DX[1] - 50} size="xs" tone="danger" show={s === 4} delay={1.4}>
        private, but not encrypted by default
      </Label>

      {/* failover to the VPN */}
      <Label x={OFF_X + 60} y={DX[1] - 25} size="sm" tone="danger" weight={650} show={cut} delay={0.3}>
        cable cut
      </Label>
      {cut && <Travel key="fo" path={VPN_PATH} label="backup" tone="accent" duration={2} delay={1} absorb glow />}
      <Label x={500} y={400} size="xs" tone="accent" show={cut} delay={1}>
        traffic fails over to the VPN
      </Label>

      {/* comparison */}
      <Table
        x={50}
        y={170}
        columns={['', 'Site-to-Site VPN', 'Direct Connect']}
        colW={[230, 320, 350]}
        rowH={62}
        rows={[
          ['path', 'public internet', 'dedicated line'],
          ['set up', 'minutes', 'weeks'],
          ['delay', 'varies', 'consistent'],
          ['encrypted', 'yes', 'not by default'],
          ['cost', 'low', 'fixed monthly'],
        ]}
        highlightCols={{ 1: 'accent', 2: 'success' }}
        show={s >= 6}
      />
      <Label x={500} y={600} size="md" wrap={860} show={s >= 7}>
        Quick and cheap: VPN. Big, steady traffic: Direct Connect, with a VPN as backup.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A tunnel or a private line',
  steps: [
    { caption: 'A company runs servers in its own **data centre** and an app in a **VPC**. The two must talk privately, as if they were one network.', duration: 8500 },
    { caption: 'Option one: a **Site-to-Site VPN** (virtual private network). Your router, the **customer gateway**, builds encrypted tunnels across the public internet to an AWS gateway on the VPC. AWS gives you two tunnels in case one fails.', duration: 13000 },
    { caption: 'It is ready in minutes and cheap. But the internet is shared with everyone, so the delay of each packet varies from moment to moment.', duration: 10000 },
    { caption: 'Option two: **Direct Connect**. A physical line runs from your network to a Direct Connect location, where it plugs into AWS. Nobody else uses it, but ordering and installing it takes weeks.', duration: 12000 },
    {
      caption: 'Traffic on the private line arrives with steady delay and high bandwidth. It is private, but **not encrypted by default**. If your rules require encryption, run a VPN over it or turn on link encryption.',
      duration: 13000,
      checkpoint: {
        prompt: 'Traffic over Direct Connect does not cross the public internet. Is it encrypted by default?',
        options: ['Yes, private lines are always encrypted', 'No, it is private but not encrypted', 'Only for traffic to S3'],
        answer: 1,
        explanation: 'Private means nobody else shares the line; it does not mean encrypted. Add a VPN over Direct Connect or link encryption when encryption is required.',
      },
    },
    { caption: 'One line is a single point of failure. If the cable is cut, traffic fails over to a cheap **VPN backup**. Critical systems use two Direct Connect lines in different locations.', duration: 11500 },
    { caption: 'Side by side: the VPN wins on speed of setup and cost; Direct Connect wins on consistency and large steady transfers.', duration: 9500 },
    { caption: 'The interview answer: a Site-to-Site VPN is an encrypted tunnel over the internet, quick and cheap but variable. Direct Connect is a dedicated private line, consistent and fast but slow to set up and not encrypted by default. Pair it with a VPN as backup.', duration: 13000 },
  ],
  Scene,
});
