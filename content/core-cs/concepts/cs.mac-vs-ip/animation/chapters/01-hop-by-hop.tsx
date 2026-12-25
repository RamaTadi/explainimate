'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   devices and routers ink · MAC addresses (one hop) warning · IP addresses (end to end) info
 *   the frame in flight warning · "stays the same" success
 * Addresses are illustrative (documentation ranges).
 */

const Y = 250;
const NODES: { id: string; x: number; kind: 'client' | 'server' | null; label: string }[] = [
  { id: 'L', x: 110, kind: 'client', label: 'laptop' },
  { id: 'R1', x: 370, kind: null, label: 'router 1' },
  { id: 'R2', x: 630, kind: null, label: 'router 2' },
  { id: 'S', x: 890, kind: 'server', label: 'server' },
];
const X = Object.fromEntries(NODES.map((n) => [n.id, n.x]));
const HOPS: [string, string][] = [['L', 'R1'], ['R1', 'R2'], ['R2', 'S']];
const COLS = [
  ['router 1', 'laptop', '198.51.100.20', '203.0.113.50'],
  ['router 2', 'router 1', '198.51.100.20', '203.0.113.50'],
  ['server', 'router 2', '198.51.100.20', '203.0.113.50'],
];
const FIELDS = ['to MAC', 'from MAC', 'from IP', 'to IP'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const path = s >= 1 && s <= 3;
  const hopsShown = path ? s : 0;
  const rows = FIELDS.map((f, r) => [f, ...[0, 1, 2].map((h) => (h < hopsShown ? COLS[h]![r]! : ''))]);
  const hopPath = (h: number): Point[] => [[X[HOPS[h]![0]]! + 60, Y], [X[HOPS[h]![1]]! - 60, Y]];

  return (
    <>
      <SceneTitle sub="which address changes as a packet crosses routers?">MAC vs IP</SceneTitle>

      {/* step 0: one laptop, two addresses */}
      <NetNode kind="client" x={500} y={240} size={110} label="laptop" show={s === 0} />
      <Box x={270} y={470} w={400} h={110} tag="MAC address (hardware)" label="3c:22:fb:8a:01:7e" sub="built into the card" mono labelSize="sm" tone="warning" fill="soft" show={s === 0} delay={0.4} />
      <Box x={730} y={470} w={400} h={110} tag="IP address (logical)" label="198.51.100.20" sub="given by the network" mono labelSize="sm" tone="info" fill="soft" show={s === 0} delay={0.8} />
      <Label x={270} y={580} size="sm" tone="warning" show={s === 0} delay={1.2}>flat: says who, not where</Label>
      <Label x={730} y={580} size="sm" tone="info" show={s === 0} delay={1.4}>network + host: says where</Label>

      {/* steps 1-3: the path */}
      {HOPS.map(([a, b], h) => (
        <Arrow key={`h${h}`} from={[X[a]! + 60, Y]} to={[X[b]! - 60, Y]} head="none" tone={s === h + 1 ? 'warning' : 'muted'} width={s === h + 1 ? 'bold' : 'base'} label={`hop ${h + 1}`} labelOffset={26} draw={false} show={path} />
      ))}
      {NODES.map((n) =>
        n.kind ? (
          <NetNode key={n.id} kind={n.kind} x={n.x} y={Y} size={96} label={n.label} show={path} />
        ) : (
          <Box key={n.id} x={n.x} y={Y} w={120} h={70} label={n.label} labelSize="sm" tone="ink" glow={s === 2 && n.id === 'R1'} glowTone="warning" show={path} />
        ),
      )}
      {path && <Travel key={`f${s}`} path={hopPath(s - 1)} label="frame" size="xs" tone="warning" absorb delay={0.4} duration={1.6} />}

      <Table
        x={50}
        y={380}
        columns={['field', 'hop 1', 'hop 2', 'hop 3']}
        colW={[180, 240, 240, 240]}
        rowH={52}
        rows={rows}
        highlightRows={{ 0: 'warning', 1: 'warning', 2: s === 3 ? 'success' : 'info', 3: s === 3 ? 'success' : 'info' }}
        show={path}
      />
      <Label x={500} y={700} size="sm" tone="success" wrap={880} show={s === 3} delay={0.8}>
        MACs: new at every hop. IPs: never change.
      </Label>

      {/* step 4: why both */}
      <Table
        x={60}
        y={170}
        columns={['', 'MAC address', 'IP address']}
        colW={[220, 300, 360]}
        rowH={62}
        rows={[
          ['set by', 'the card maker', 'the network joined'],
          ['shape', 'flat: who', 'network + host: where'],
          ['scope', 'one local hop', 'end to end'],
          ['layer', 'link (2)', 'internet (3)'],
          ['move networks', 'stays the same', 'changes'],
        ]}
        highlightCols={{ 1: 'warning', 2: 'info' }}
        show={s === 4}
      />
      <Label x={500} y={615} size="sm" tone="muted" wrap={860} show={s === 4} delay={0.6}>
        IP is the address on the parcel; MAC names the next courier in the chain.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 5} delay={0.2}>
        MAC: hardware address for one local hop, rewritten by every router. IP: logical address for the whole journey, unchanged end to end.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Hop by hop',
  steps: [
    { caption: 'Your laptop has two addresses. The **MAC address** (media access control) is the hardware address of its network card. The **IP address** is a logical address the network gives it when it joins.', duration: 11000 },
    { caption: 'The laptop sends a packet to the server, two routers away. Hop 1: the frame goes **from the laptop\'s MAC to router 1\'s MAC**. Inside it, the IP header says **from laptop, to server**.', duration: 11500 },
    {
      caption: 'Router 1 unwraps the frame, reads the destination IP, picks router 2 as the next hop and builds a **new frame**: from its own MAC to router 2\'s MAC. The IP addresses inside are untouched.',
      duration: 12500,
      checkpoint: {
        prompt: 'Router 1 forwards the packet to router 2. Which addresses change?',
        options: ['Only the MAC addresses', 'Only the IP addresses', 'Both', 'Neither'],
        answer: 0,
        explanation: 'MAC addresses only cover one link, so each router writes a fresh pair for the next hop. The IP pair names the two end points and stays the same.',
      },
    },
    { caption: 'Hop 3: router 2 does the same, sending a new frame to the **server\'s MAC**. Read the table down: the MAC pair is **rewritten at every hop**; the IP pair is **the same end to end**.', duration: 11500 },
    { caption: 'Why two addresses? A MAC is **flat**: it names a device but not where it is, so it only works on the local link. An IP is **hierarchical**, network part plus host part, so routers anywhere can find it.', duration: 12000 },
    { caption: 'The interview answer: a MAC address is the hardware address used for one local hop, rewritten by every router. An IP address is the logical, end-to-end address and stays the same from source to destination.', duration: 11000, notes: 'Ignores NAT: a home router doing network address translation also rewrites the source IP. That is a separate mechanism with its own lesson.' },
  ],
  Scene,
});
