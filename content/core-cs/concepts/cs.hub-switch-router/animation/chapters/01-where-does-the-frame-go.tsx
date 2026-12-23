'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   computers ink · the connecting box (hub / switch / router) info
 *   the frame from A warning · the reply from C accent · a wasted copy danger
 *   the switch's learned table success
 */

const DEV: Point = [380, 410];
const PCS: { id: string; port: number; at: Point }[] = [
  { id: 'A', port: 1, at: [130, 230] },
  { id: 'B', port: 2, at: [630, 230] },
  { id: 'C', port: 3, at: [630, 590] },
  { id: 'D', port: 4, at: [130, 590] },
];
const AT = Object.fromEntries(PCS.map((p) => [p.id, p.at]));
const edge = (p: Point): Point => [p[0] + (DEV[0] - p[0]) * 0.22, p[1] + (DEV[1] - p[1]) * 0.22];
const toDev = (id: string): Point[] => [edge(AT[id]!), DEV];
const fromDev = (id: string): Point[] => [DEV, edge(AT[id]!)];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lan = s <= 3;
  const kind = s === 0 ? 'hub' : 'switch';
  const table = s === 1 ? [['A', '1']] : s >= 2 ? [['A', '1'], ['C', '3']] : [];

  const send = (from: string, to: string[], tone: 'warning' | 'accent', key: string, wasted: string[] = []) => (
    <>
      <Travel key={`${key}in`} path={toDev(from)} label={from === 'A' ? 'A→C' : 'C→A'} size="xs" tone={tone} absorb delay={0.4} duration={1} />
      {to.map((t) => (
        <Travel key={`${key}${t}`} path={fromDev(t)} label={from === 'A' ? 'A→C' : 'C→A'} size="xs" tone={wasted.includes(t) ? 'danger' : tone} absorb={wasted.includes(t)} delay={1.5} duration={1} />
      ))}
    </>
  );

  return (
    <>
      <SceneTitle sub="three boxes, three levels of understanding">Hub vs switch vs router</SceneTitle>

      {/* steps 0-3: one local network */}
      {PCS.map((p) => (
        <Arrow key={`w${p.id}`} from={p.at} to={DEV} trim={[50, 70]} head="none" tone="muted" label={`port ${p.port}`} labelSize="xs" labelOffset={20} draw={false} show={lan} />
      ))}
      {PCS.map((p) => (
        <NetNode key={p.id} kind="client" x={p.at[0]} y={p.at[1]} size={84} label={p.id} show={lan} />
      ))}
      <Box x={DEV[0]} y={DEV[1]} w={180} h={76} label={kind} sub={kind === 'hub' ? 'layer 1' : 'layer 2'} tone="info" fill="soft" show={lan} />

      {s === 0 && send('A', ['B', 'C', 'D'], 'warning', 'h', ['B', 'D'])}
      {s === 1 && send('A', ['B', 'C', 'D'], 'warning', 's1', ['B', 'D'])}
      {s === 2 && send('C', ['A'], 'accent', 's2')}
      {s === 3 && send('A', ['C'], 'warning', 's3')}
      <Label x={380} y={700} size="sm" tone="danger" wrap={620} show={s === 0} delay={2.6}>
        B and D get a copy they must throw away.
      </Label>
      <Label x={380} y={700} size="sm" tone="muted" wrap={620} show={s === 1} delay={2.6}>
        C is unknown yet, so this first frame is flooded.
      </Label>
      <Label x={380} y={700} size="sm" tone="success" wrap={620} show={s >= 2 && s <= 3} delay={2.6}>
        Only the right port. B and D hear nothing.
      </Label>

      <Table x={745} y={300} columns={['MAC', 'port']} colW={[120, 100]} rowH={56} rows={table} highlightRows={s === 1 ? { 0: 'success' } : s === 2 ? { 1: 'success' } : {}} label="MAC table" show={lan && s >= 1} />

      {/* step 4: router between two networks */}
      <Swimlane x={40} y={160} w={420} h={480} title="network 1" sub="192.168.1.0/24" tone="ink" show={s === 4} />
      <Swimlane x={600} y={160} w={360} h={480} title="network 2" sub="10.0.0.0/24" tone="ink" show={s === 4} delay={0.15} />
      <NetNode kind="client" x={140} y={420} size={84} label="A" sub="192.168.1.20" show={s === 4} />
      <Box x={330} y={420} w={130} h={64} label="switch" labelSize="sm" tone="info" fill="soft" show={s === 4} />
      <Box x={530} y={420} w={130} h={76} label="router" sub="the gateway" labelSize="sm" tone="info" fill="soft" glow={s === 4} glowTone="info" show={s === 4} delay={0.2} />
      <NetNode kind="server" x={800} y={420} size={84} label="server" sub="10.0.0.7" show={s === 4} delay={0.3} />
      <Arrow from={[185, 420]} to={[265, 420]} head="none" tone="muted" show={s === 4} draw={false} />
      <Arrow from={[395, 420]} to={[465, 420]} head="none" tone="muted" show={s === 4} draw={false} />
      <Arrow from={[595, 420]} to={[755, 420]} head="none" tone="muted" show={s === 4} draw={false} />
      {s === 4 && <Travel key="r" path={[[185, 420], [465, 420], [595, 420], [755, 420]]} label="to 10.0.0.7" size="xs" tone="warning" absorb delay={1.2} duration={3} />}
      <Label x={250} y={590} size="sm" tone="muted" wrap={390} show={s === 4} delay={0.4}>
        10.0.0.7 is outside my subnet: use the gateway
      </Label>
      <Label x={780} y={590} size="sm" tone="muted" wrap={320} show={s === 4} delay={2.6}>
        router reads the IP, forwards it on
      </Label>

      {/* step 5: summary */}
      <Table
        x={60}
        y={170}
        columns={['device', 'layer', 'reads', 'sends to']}
        colW={[170, 120, 270, 320]}
        rowH={66}
        rows={[
          ['hub', '1', 'nothing', 'every port'],
          ['switch', '2', 'MAC addresses', 'the one right port'],
          ['router', '3', 'IP addresses', 'another network'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'success', 2: 'info' }}
        show={s === 5}
      />
      <Box x={500} y={520} w={860} h={80} label="A home Wi-Fi router = switch + Wi-Fi access point + router in one box" labelSize="sm" tone="ink" show={s === 5} delay={0.7} />

      <Label x={500} y={380} size="md" wrap={820} show={s === 6} delay={0.2}>
        Hub: repeats to every port. Switch: learns MAC-to-port and sends to one port in a network. Router: forwards between networks by IP. Gateway: the router out of your subnet.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Where does the frame go?',
  steps: [
    { caption: 'A sends a frame to C through a **hub**. A hub understands no addresses: it copies whatever arrives out of **every other port**. B and D receive a frame that is not for them and throw it away.', duration: 11500 },
    { caption: 'Now a **switch**. It reads **MAC addresses**, the hardware addresses on each frame. From the sender\'s address it **learns** "A is on port 1". C is not in its table yet, so this first frame is **flooded** to every port.', duration: 12500 },
    { caption: 'C replies to A. The switch learns "C is on port 3", and since it already knows A is on port 1, it sends the reply **only out of port 1**.', duration: 10500 },
    {
      caption: 'A sends to C again. The switch looks up C, finds port 3, and sends it **only there**. B and D hear nothing, and other pairs can talk at the same time.',
      duration: 10500,
      checkpoint: {
        prompt: 'The switch\'s table now knows A is on port 1 and C on port 3. A sends another frame to C. Which ports send it out?',
        options: ['Ports 2, 3 and 4, like a hub', 'Only port 3', 'Only port 1'],
        answer: 1,
        explanation: 'The switch looks up the destination MAC in its table and forwards the frame only to that port. Flooding happens only for unknown destinations.',
      },
    },
    { caption: 'A **router** joins different networks. A wants 10.0.0.7, outside its own subnet, so it sends to its **default gateway**: the router. The router reads the destination **IP address** and forwards the packet into network 2.', duration: 12500 },
    { caption: 'In layers: a hub (layer 1) reads nothing and repeats; a switch (layer 2) reads MACs and forwards inside a network; a router (layer 3) reads IPs and forwards between networks.', duration: 11000 },
    { caption: 'The interview answer: a hub repeats to all ports; a switch learns which MAC is on which port and sends to just that port; a router forwards packets between networks by IP. The default gateway is the router out of your subnet.', duration: 11500 },
  ],
  Scene,
});
