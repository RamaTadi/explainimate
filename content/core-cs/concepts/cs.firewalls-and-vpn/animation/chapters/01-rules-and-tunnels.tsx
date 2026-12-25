'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   firewall / VPN server (the gatekeepers) info · protected servers ink
 *   packet in flight warning · allowed success · dropped danger
 *   encrypted tunnel accent · the untrusted café network muted
 */

type P = readonly [number, number];
const NET: P = [110, 300];
const FW: P = [400, 300];
const WEB: P = [800, 220];
const DB: P = [800, 400];

const RULES = [
  ['1', 'allow', 'TCP 443', 'anywhere'],
  ['2', 'allow', 'TCP 22', '198.51.100.0/24'],
  ['3', 'deny', 'everything else', ''],
];

// VPN scene
const LAP: P = [110, 330];
const CAFE: P = [340, 330];
const VPN: P = [620, 330];
const SITE: P = [880, 330];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const fw = s <= 2;
  const vpnScene = s === 3 || s === 4;
  const tunnel = s === 4;

  const ruleTone: Record<number, Tone> = {};
  if (s === 1) ruleTone[0] = 'success';
  if (s === 2) ruleTone[2] = 'danger';

  return (
    <>
      <SceneTitle sub="a firewall filters packets; a VPN tunnels them">Firewalls and VPNs</SceneTitle>

      {/* firewall scene */}
      <NetNode kind="cloud" x={NET[0]} y={NET[1]} size={96} label="internet" show={fw} />
      <Box x={FW[0]} y={FW[1]} w={170} h={250} label="firewall" labelSize="sm" tone={s === 2 ? 'danger' : 'info'} fill="soft" glow={s >= 1 && fw} glowTone={s === 2 ? 'danger' : 'info'} show={fw} />
      <Box x={WEB[0]} y={WEB[1]} w={230} h={80} label="web server" sub="port 443" labelSize="sm" tone={s === 1 ? 'success' : 'ink'} fill="surface" glow={s === 1} glowTone="success" show={fw} />
      <Box x={DB[0]} y={DB[1]} w={230} h={80} label="database" sub="port 5432" labelSize="sm" tone="ink" fill="surface" show={fw} />
      <Arrow from={[FW[0] + 85, FW[1] - 40]} to={[WEB[0] - 115, WEB[1]]} tone="faint" dashed width="hair" show={fw} />
      <Arrow from={[FW[0] + 85, FW[1] + 40]} to={[DB[0] - 115, DB[1]]} tone="faint" dashed width="hair" show={fw} />

      {s === 1 && <Travel key="p443" path={[[NET[0] + 50, NET[1] - 40], [FW[0], FW[1] - 40], [WEB[0] - 115, WEB[1]]]} label="to port 443" size="xs" tone="warning" absorb duration={2.4} delay={0.3} />}
      {s === 2 && <Travel key="p5432" path={[[NET[0] + 55, NET[1]], [FW[0] - 170, FW[1]]]} label="to port 5432" size="xs" tone="danger" duration={1.4} delay={0.3} />}
      <Label x={WEB[0]} y={130} size="sm" tone="success" show={s === 1} delay={2.6}>
        rule 1: allowed
      </Label>
      <Label x={FW[0]} y={455} size="sm" tone="danger" show={s === 2} delay={1.8}>
        rule 3: dropped
      </Label>

      <Table
        x={70}
        y={520}
        label="rules, checked top to bottom"
        columns={['rule', 'action', 'what', 'from']}
        colW={[110, 150, 290, 310]}
        rowH={46}
        rows={RULES}
        highlightRows={ruleTone}
        dimRows={s === 2 ? [0, 1] : []}
        show={fw}
        delay={s === 0 ? 0.6 : 0}
      />

      {/* VPN scene */}
      <Box x={(LAP[0] + 45 + VPN[0] - 85) / 2} y={LAP[1]} w={VPN[0] - 85 - LAP[0] - 45} h={110} label="" tone="accent" fill="soft" dashed radius={55} show={tunnel} delay={0.2} />
      <Label x={(LAP[0] + VPN[0]) / 2} y={LAP[1] - 80} size="sm" tone="accent" show={tunnel} delay={0.4}>
        encrypted tunnel
      </Label>
      <Arrow from={[LAP[0] + 45, LAP[1]]} to={[CAFE[0] - 75, CAFE[1]]} tone="faint" width="hair" show={s === 3} />
      <Arrow from={[CAFE[0] + 75, CAFE[1]]} to={[SITE[0] - 45, SITE[1]]} tone="faint" width="hair" show={s === 3} />
      <Arrow from={[VPN[0] + 85, VPN[1]]} to={[SITE[0] - 45, SITE[1]]} tone="faint" width="hair" show={tunnel} />
      <NetNode kind="client" x={LAP[0]} y={LAP[1]} size={84} label="laptop" show={vpnScene} />
      <Box x={CAFE[0]} y={CAFE[1]} w={150} h={84} label="café Wi-Fi" sub="untrusted" labelSize="sm" tone="muted" fill="surface" show={vpnScene} />
      <Box x={VPN[0]} y={VPN[1]} w={170} h={84} label="VPN server" sub="unwraps" labelSize="sm" tone="info" fill="soft" show={tunnel} />
      <NetNode kind="server" x={SITE[0]} y={SITE[1]} size={84} label="website" show={vpnScene} />

      {s === 3 && <Travel key="plain" path={[[LAP[0] + 45, LAP[1] - 60], [SITE[0] - 45, SITE[1] - 60]]} label="to shop.example" size="xs" tone="warning" absorb duration={2.6} delay={0.3} />}
      <Label x={CAFE[0]} y={500} size="sm" tone="danger" wrap={420} show={s === 3} delay={1.3}>
        café network sees: "laptop talks to shop.example"
      </Label>

      {tunnel && <Travel key="wrapped" path={[[LAP[0] + 45, LAP[1]], [VPN[0] - 85, VPN[1]]]} label="encrypted" size="xs" tone="accent" absorb duration={2} delay={0.6} />}
      {tunnel && <Travel key="unwrapped" path={[[VPN[0] + 85, VPN[1]], [SITE[0] - 45, SITE[1]]]} label="to shop" size="xs" tone="warning" absorb duration={1} delay={2.8} />}
      <Label x={CAFE[0]} y={500} size="sm" tone="success" wrap={420} show={tunnel} delay={1.3}>
        café network sees: scrambled data to the VPN server
      </Label>
      <Label x={SITE[0] - 40} y={500} size="sm" tone="muted" wrap={300} show={tunnel} delay={3.4}>
        the site sees the VPN server's address
      </Label>

      {/* step 5: VPN vs proxy */}
      <Table
        x={70}
        y={200}
        columns={['', 'proxy', 'VPN']}
        colW={[220, 330, 330]}
        rowH={64}
        rows={[
          ['covers', 'one app (browser)', 'the whole device'],
          ['encrypts?', 'not by itself', 'yes, a tunnel'],
          ['works at', 'app requests', 'network packets'],
          ['site sees', 'the proxy', 'the VPN server'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 5}
      />

      <Label x={500} y={380} size="md" wrap={820} show={s === 6} delay={0.2}>
        Firewall: ordered allow/deny rules, first match wins, deny the rest. VPN: all traffic, encrypted, tunnelled to a VPN server.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rules at the gate, a tunnel through',
  steps: [
    { caption: 'A **firewall** stands at the edge of a network and checks every packet against a list of **rules**. Each rule names a protocol, a port and a source, and an action: allow or deny.', duration: 11000 },
    { caption: 'A packet for port 443 arrives. Rules are checked **top to bottom**; rule 1 (allow TCP 443 from anywhere) matches first, so it goes through to the web server.', duration: 10500 },
    {
      caption: 'A packet from the internet for port 5432, the database. Rule 1 does not match, rule 2 does not match, and rule 3 **denies everything else**. The firewall drops it.',
      duration: 11500,
      checkpoint: {
        prompt: 'A packet from the internet asks for port 5432, the database. Which rule decides, and what happens?',
        options: ['Rule 1: allowed', 'Rule 2: allowed', 'Rule 3: dropped', 'No rule matches, so it passes'],
        answer: 2,
        explanation: 'Neither allow rule matches port 5432 from the internet, so the final catch-all rule denies it. Anything not explicitly allowed is blocked.',
      },
    },
    { caption: 'Now a different problem. On café Wi-Fi, your traffic crosses a network you do not control. Without protection, that network can see which sites you talk to.', duration: 10500 },
    { caption: 'A **VPN** (virtual private network) wraps each packet inside an **encrypted** packet addressed to a VPN server: a **tunnel**. The café sees only scrambled data. The VPN server unwraps it and sends it on.', duration: 13000 },
    { caption: '**VPN vs proxy.** A proxy forwards requests for one app and does not encrypt by itself. A VPN carries all of the device\'s traffic, encrypted, at the network level.', duration: 11000 },
    { caption: 'The interview answer: a firewall filters packets with ordered allow/deny rules on protocol, port and address, denying what is not allowed. A VPN tunnels all traffic, encrypted, to a VPN server.', duration: 10500 },
  ],
  Scene,
});
