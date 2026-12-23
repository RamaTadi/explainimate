'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   laptop accent · switch muted · home router (gateway + NAT) info · internet routers ink · server success
 *   packet in flight warning · a field just rewritten success · ARP broadcast info
 * Addresses are illustrative; MAC addresses are shown as names (mac-laptop, ...) instead of hex digits.
 */

type P = readonly [number, number];
const NY = 260;
const LAPTOP: P = [90, NY];
const SWITCH: P = [280, NY];
const ROUTER: P = [480, NY];
const ISP: P = [700, NY];
const SERVER: P = [910, NY];

type Hdr = { where: string; srcMac: string; dstMac: string; srcIp: string; dstIp: string; fresh: ('frame' | 'srcIp')[]; read?: 'dstMac' | 'dstIp' };
const SRV = '198.51.100.7:443';
const PRIV = '192.168.1.10:50000';
const PUB = '203.0.113.5:40001';
const HDR: Record<number, Hdr> = {
  2: { where: 'leaving the laptop', srcMac: 'mac-laptop', dstMac: 'mac-router', srcIp: PRIV, dstIp: SRV, fresh: [] },
  3: { where: 'inside the switch', srcMac: 'mac-laptop', dstMac: 'mac-router', srcIp: PRIV, dstIp: SRV, fresh: [], read: 'dstMac' },
  4: { where: 'leaving the home router', srcMac: 'mac-router-out', dstMac: 'mac-isp', srcIp: PUB, dstIp: SRV, fresh: ['frame', 'srcIp'], read: 'dstIp' },
  5: { where: 'leaving an internet router', srcMac: 'mac-isp', dstMac: 'mac-next', srcIp: PUB, dstIp: SRV, fresh: ['frame'], read: 'dstIp' },
  6: { where: 'arriving at the server', srcMac: 'mac-last-hop', dstMac: 'mac-server', srcIp: PUB, dstIp: SRV, fresh: ['frame'] },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const scene = s <= 6;
  const h = HDR[s];
  const frameFresh = h?.fresh.includes('frame') ?? false;
  const ipFresh = h?.fresh.includes('srcIp') ?? false;
  const seg = (a: P, b: P, y = -40): P[] => [[a[0] + 45, a[1] + y], [b[0] - 45, b[1] + y]];

  return (
    <>
      <SceneTitle sub="IP addresses name the journey, MAC addresses name the next hop">life of a packet</SceneTitle>

      <Swimlane x={20} y={150} w={560} h={260} title="home network 192.168.1.0/24" tone="info" show={scene} dim={s >= 5} />

      <NetNode kind="client" x={LAPTOP[0]} y={LAPTOP[1]} size={80} label="laptop" sub="192.168.1.10" tone="accent" glow={s === 0 || s === 2} show={scene} />
      <NetNode kind="lb" x={SWITCH[0]} y={SWITCH[1]} size={80} label="switch" tone="muted" glow={s === 3} show={scene} />
      <NetNode kind="lb" x={ROUTER[0]} y={ROUTER[1]} size={80} label="home router" sub="192.168.1.1" tone="info" glow={s === 1 || s === 4} show={scene} />
      <NetNode kind="cloud" x={ISP[0]} y={ISP[1]} size={80} label="internet routers" tone="ink" glow={s === 5} show={scene} />
      <NetNode kind="server" x={SERVER[0]} y={SERVER[1]} size={80} label="server" sub="198.51.100.7" tone="success" glow={s === 6} show={scene} />

      {/* 0: not in my subnet */}
      <Label x={500} y={480} size="sm" tone="accent" wrap={860} show={s === 0} delay={0.4}>
        198.51.100.7 is not in 192.168.1.0/24, so send it to the default gateway: 192.168.1.1
      </Label>

      {/* 1: ARP */}
      {s === 1 && <Travel key="arp" path={seg(LAPTOP, ROUTER)} label="who has 192.168.1.1?" size="xs" tone="info" absorb duration={1.3} delay={0.3} />}
      {s === 1 && <Travel key="arpr" path={seg(ROUTER, LAPTOP, 40).map((p) => p)} label="it's me: mac-router" size="xs" tone="info" absorb duration={1.3} delay={1.9} />}
      <Label x={500} y={480} size="sm" tone="info" wrap={860} show={s === 1} delay={3.3}>
        ARP: broadcast to everyone on the link; the router answers with its MAC address
      </Label>

      {/* the packet moving hop by hop */}
      {s === 2 && <Travel key="p2" path={seg(LAPTOP, SWITCH)} label="packet" size="xs" tone="warning" duration={0.9} delay={0.3} />}
      {s === 3 && <Travel key="p3" path={seg(SWITCH, ROUTER)} label="packet" size="xs" tone="warning" duration={0.9} delay={0.3} />}
      {s === 4 && <Travel key="p4" path={seg(ROUTER, ISP)} label="packet" size="xs" tone="warning" duration={1} delay={1.2} />}
      {s === 5 && <Travel key="p5" path={seg(ISP, SERVER)} label="packet" size="xs" tone="warning" duration={1} delay={0.6} />}
      {s === 6 && <Travel key="p6" path={seg(SERVER, ROUTER, -60)} label="reply" size="xs" tone="success" duration={1.4} delay={2} />}

      {/* the headers */}
      {h && (
        <>
          <Label key={`w${s}`} x={500} y={432} size="xs" tone="faint" mono>
            {h.where}
          </Label>
          <Label x={40} y={470} size="sm" tone="muted" anchor="start">
            frame (one link)
          </Label>
          <Box key={`sm${s}`} x={420} y={512} w={360} h={56} label={`from ${h.srcMac}`} labelSize="sm" mono tone={frameFresh ? 'success' : 'muted'} fill={frameFresh ? 'soft' : 'surface'} glow={frameFresh} glowTone="success" delay={frameFresh ? 0.8 : 0} />
          <Box key={`dm${s}`} x={790} y={512} w={360} h={56} label={`to ${h.dstMac}`} labelSize="sm" mono tone={frameFresh ? 'success' : h.read === 'dstMac' ? 'accent' : 'muted'} fill={frameFresh || h.read === 'dstMac' ? 'soft' : 'surface'} glow={frameFresh || h.read === 'dstMac'} glowTone={frameFresh ? 'success' : 'accent'} delay={frameFresh ? 0.8 : 0} />
          <Label x={40} y={580} size="sm" tone="muted" anchor="start">
            IP header (whole trip)
          </Label>
          <Box key={`si${s}`} x={420} y={622} w={360} h={56} label={`from ${h.srcIp}`} labelSize="sm" mono tone={ipFresh ? 'success' : 'muted'} fill={ipFresh ? 'soft' : 'surface'} glow={ipFresh} glowTone="success" delay={ipFresh ? 0.8 : 0} />
          <Box key={`di${s}`} x={790} y={622} w={360} h={56} label={`to ${h.dstIp}`} labelSize="sm" mono tone={h.read === 'dstIp' ? 'accent' : 'muted'} fill={h.read === 'dstIp' ? 'soft' : 'surface'} glow={h.read === 'dstIp'} />
        </>
      )}
      <Label x={500} y={695} size="xs" tone="faint" wrap={900} show={s === 2} delay={0.6}>
        the MAC names the next hop (router); the IP names the final destination (server)
      </Label>
      <Label x={500} y={695} size="xs" tone="accent" show={s === 3} delay={0.6}>
        the switch reads only the destination MAC and changes nothing
      </Label>
      <Label x={500} y={695} size="xs" tone="success" wrap={900} show={s === 4} delay={1.6}>
        route: to the provider · NAT: public source · new frame
      </Label>
      <Label x={500} y={695} size="xs" tone="faint" wrap={900} show={s === 5} delay={0.6}>
        every router: read destination IP, pick next hop, new frame. IP header unchanged
      </Label>
      <Label x={500} y={695} size="xs" tone="success" wrap={900} show={s === 6} delay={2.2}>
        the reply returns to 203.0.113.5:40001; the NAT table maps it back to the laptop
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        MAC addresses cover one link, so every router writes a new frame. IP addresses name the two ends and stay the same, except where NAT swaps the private source. ARP finds the next hop&apos;s MAC.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Hop by hop',
  steps: [
    { caption: 'A laptop at `192.168.1.10` wants to reach a server at `198.51.100.7`. First it compares the address with its own **subnet**, `192.168.1.0/24`. It is outside, so the packet must go to the **default gateway**, the home router.', duration: 12500 },
    { caption: 'To address a frame to the router, the laptop needs the router\'s **MAC address**, its network card\'s hardware address. It broadcasts an **ARP** request, "who has 192.168.1.1?", and the router replies.', duration: 12000 },
    { caption: 'Now the laptop sends. Look at the two headers. The **frame** goes from `mac-laptop` to `mac-router`: the next hop. The **IP header** goes from the laptop to the server: the final destination.', duration: 13000 },
    { caption: 'The **switch** reads only the destination MAC, checks which port `mac-router` lives on, and forwards the frame out of that port. It rewrites nothing.', duration: 10500 },
    {
      caption: 'The **router** drops the old frame and reads the destination IP. Its routing table says: send to the provider. Its **NAT** rewrites the private source to `203.0.113.5:40001`. Then it wraps the packet in a **new frame** for the next link.',
      duration: 15000,
      checkpoint: {
        prompt: 'The packet passes the home router on its way out. Which addresses change?',
        options: ['Nothing changes', 'Only the destination IP', 'The frame\'s MAC addresses (new frame), and NAT rewrites the source IP and port', 'All four addresses, including the server\'s IP'],
        answer: 2,
        explanation: 'Every router builds a new frame for the next link, so both MACs change. NAT then swaps the private source for the public address and port. The destination IP must stay the same or the packet would never arrive.',
      },
    },
    { caption: 'Across the internet, each router does the same without NAT: read the destination IP, pick the next hop, write a **new frame**. The IP header stays exactly as it is.', duration: 11000 },
    { caption: 'The server receives a packet from `203.0.113.5:40001`; it never sees the private address. Its reply travels back hop by hop, and the home router\'s NAT table turns the destination back into `192.168.1.10:50000`.', duration: 12500 },
    { caption: 'The interview answer: MAC addresses get a packet across one link, so every router writes a new frame. IP addresses name the two ends and stay the same, except where NAT swaps the private source. ARP finds the next hop\'s MAC.', duration: 11500 },
  ],
  Scene,
});
