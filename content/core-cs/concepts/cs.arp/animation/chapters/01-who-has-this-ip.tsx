'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   devices ink · the asking laptop info · ARP request (broadcast) warning
 *   ARP reply accent · cached entry success · the spoofed reply danger
 * Addresses are illustrative.
 */

const LINE_Y = 200;
const DY = 320;
const DEVS: { id: string; x: number; kind: 'client' | 'server' | null; label: string; ip: string }[] = [
  { id: 'A', x: 130, kind: 'client', label: 'laptop', ip: '192.168.1.20' },
  { id: 'P', x: 390, kind: 'client', label: 'printer', ip: '192.168.1.30' },
  { id: 'C', x: 640, kind: 'client', label: 'phone', ip: '192.168.1.40' },
  { id: 'R', x: 880, kind: null, label: 'router', ip: '192.168.1.1' },
];
const X = Object.fromEntries(DEVS.map((d) => [d.id, d.x]));
const top = (id: string): Point => [X[id]!, DY - 50];
const via = (a: string, b: string): Point[] => [top(a), [X[a]!, LINE_Y], [X[b]!, LINE_Y], top(b)];

const PRINTER_MAC = 'b8:27:eb:4c:01:30';
const ROUTER_MAC = '00:1a:2b:3c:4d:01';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lan = s <= 5;
  const cache = s >= 3 && s <= 5 ? (s === 4 ? [['192.168.1.30', PRINTER_MAC], ['192.168.1.1', ROUTER_MAC]] : s === 5 ? [['192.168.1.30', PRINTER_MAC], ['192.168.1.1', 'attacker MAC']] : [['192.168.1.30', PRINTER_MAC]]) : [];

  return (
    <>
      <SceneTitle sub="the IP is known; the frame needs a MAC">ARP</SceneTitle>

      {/* the local network */}
      <Arrow from={[60, LINE_Y]} to={[950, LINE_Y]} head="none" tone="muted" width="bold" label="local network" labelOffset={20} draw={false} show={lan} />
      {DEVS.map((d) => (
        <Arrow key={`d${d.id}`} from={[d.x, LINE_Y]} to={top(d.id)} head="none" tone="muted" draw={false} show={lan} />
      ))}
      {DEVS.map((d) =>
        d.kind ? (
          <NetNode key={d.id} kind={d.kind} x={d.x} y={DY} size={90} label={s === 5 && d.id === 'C' ? 'attacker' : d.label} sub={d.ip} tone={d.id === 'A' ? 'info' : s === 5 && d.id === 'C' ? 'danger' : 'ink'} show={lan} />
        ) : (
          <Box key={d.id} x={d.x} y={DY} w={130} h={80} label={d.label} sub={d.ip} labelSize="sm" tone="ink" glow={s === 4} glowTone="accent" show={lan} />
        ),
      )}

      {/* step 0: the question */}
      <Box x={700} y={560} w={480} h={110} tag="laptop wants to send" label="to IP 192.168.1.30" sub="frame needs: to MAC = ?" tone="info" fill="soft" show={s === 0} delay={0.4} />

      {/* step 1: broadcast request */}
      {s === 1 && ['P', 'C', 'R'].map((d, i) => <Travel key={`q${d}`} path={via('A', d)} label="who has .30?" size="xs" tone="warning" absorb delay={0.5 + i * 0.15} duration={2 + i * 0.4} />)}
      <Box x={700} y={560} w={480} h={110} tag="ARP request, broadcast" label="Who has 192.168.1.30?" sub="tell 192.168.1.20 · to MAC ff:ff:ff:ff:ff:ff" labelSize="sm" tone="warning" fill="soft" show={s === 1} delay={0.2} />

      {/* step 2: only the owner replies */}
      {s === 2 && <Travel key="rep" path={via('P', 'A')} label={'.30 is at ' + PRINTER_MAC.slice(0, 8)} size="xs" tone="accent" delay={0.6} duration={1.8} />}
      <Label x={X.C!} y={DY + 120} size="xs" tone="faint" show={s === 2} delay={0.4}>not mine: ignore</Label>
      <Label x={X.R!} y={DY + 120} size="xs" tone="faint" show={s === 2} delay={0.4}>not mine: ignore</Label>
      <Box x={700} y={560} w={480} h={110} tag="ARP reply, just to the laptop" label="192.168.1.30 is at" sub={PRINTER_MAC} labelSize="sm" tone="accent" fill="soft" show={s === 2} delay={0.2} />

      {/* steps 3-5: the cache */}
      <Table x={60} y={500} columns={['IP', 'MAC']} colW={[210, 300]} rowH={54} rows={cache} highlightRows={s === 3 ? { 0: 'success' } : s === 4 ? { 1: 'success' } : s === 5 ? { 1: 'danger' } : {}} label="laptop's ARP cache" show={lan && s >= 3} />
      {s === 3 && <Travel key="data" path={via('A', 'P')} label="frame to b8:27:…" size="xs" tone="info" absorb delay={1} duration={2} />}
      <Label x={760} y={560} size="sm" tone="success" wrap={380} show={s === 3} delay={0.6}>
        Next time: no question needed. Entries expire after a while.
      </Label>
      <Label x={760} y={560} size="sm" tone="muted" wrap={380} show={s === 4} delay={0.6}>
        For a server at 203.0.113.50, outside the subnet, the laptop asks for the gateway's MAC, not the server's.
      </Label>
      {s === 4 && <Travel key="gwq" path={via('A', 'R')} label="who has .1?" size="xs" tone="warning" absorb delay={0.3} duration={2} />}
      {s === 4 && <Travel key="gwr" path={via('R', 'A')} label=".1 is at 00:1a:…" size="xs" tone="accent" absorb delay={2.4} duration={2} />}
      {s === 4 && <Travel key="gwf" path={via('A', 'R')} label="to IP 203.0.113.50" size="xs" tone="info" absorb delay={4.6} duration={2} />}
      {s === 5 && <Travel key="spoof" path={via('C', 'A')} label=".1 is at MY mac" size="xs" tone="danger" delay={0.4} duration={1.8} />}
      <Label x={760} y={560} size="sm" tone="danger" wrap={380} show={s === 5} delay={1.6}>
        ARP trusts any reply: traffic for the router now goes to the attacker.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 6} delay={0.2}>
        ARP maps an IP to a MAC on the local network: broadcast "who has this IP?", the owner replies, the answer is cached. Remote addresses: ask for the gateway.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Who has this IP?',
  steps: [
    { caption: 'The laptop wants to send to the printer at `192.168.1.30`. It knows the **IP address**, but on the local network the packet travels inside a **frame**, addressed to a **MAC address**: the printer\'s hardware address. Which one is it?', duration: 12000 },
    { caption: '**ARP** (Address Resolution Protocol) asks. The laptop sends an **ARP request** as a **broadcast**, a frame for every device on the local network: "Who has 192.168.1.30? Tell 192.168.1.20."', duration: 11000 },
    {
      caption: 'Every device gets the question, but only the printer owns that IP. It sends an **ARP reply** straight back to the laptop: "192.168.1.30 is at `b8:27:eb:4c:01:30`." The others ignore it.',
      duration: 11500,
      checkpoint: {
        prompt: 'Every device on the network received "Who has 192.168.1.30?". Who replies?',
        options: ['Every device', 'Only the router', 'Only the device that owns 192.168.1.30'],
        answer: 2,
        explanation: 'The request is broadcast so everyone hears it, but only the owner of that IP answers, sending its MAC directly back to the asker.',
      },
    },
    { caption: 'The laptop stores the pair in its **ARP cache** and sends the real frame to the printer\'s MAC. Next time it skips the question. Cache entries expire after a while, so changes get noticed.', duration: 11000 },
    { caption: 'Broadcasts do not cross routers. To reach a web server outside its subnet, the laptop asks for its **default gateway\'s** MAC, the router at `192.168.1.1`, and sends the frame there with the server\'s IP inside.', duration: 13000 },
    { caption: 'The weakness: ARP trusts **any** reply. A device on the same network can answer "192.168.1.1 is at my MAC", and the laptop sends it traffic meant for the router. This is **ARP spoofing**.', duration: 11500 },
    { caption: 'The interview answer: ARP maps an IP address to a MAC on the local network. Check the cache; if missing, broadcast "who has this IP?"; the owner replies with its MAC; cache it. For remote IPs, ARP for the gateway.', duration: 11500 },
  ],
  Scene,
});
