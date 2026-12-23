'use client';
import { Arrow, Brace, Cells, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   network part info · host part accent · the AND result success
 *   reserved addresses / "via router" warning · plain bits ink
 */

const CELL = 24;
const GAPB = 3;
const OCT_W = 8 * (CELL + GAPB);
const OCT_GAP = 18;
const X0 = 40;
const ox = (o: number) => X0 + o * (OCT_W + OCT_GAP);
const ROW = { ip: 260, mask: 380, and: 500 };

const IP = [192, 168, 1, 130];
const bits = (n: number) => n.toString(2).padStart(8, '0').split('').map(Number);
const maskOctets = (prefix: number) => [0, 1, 2, 3].map((o) => {
  const ones = Math.max(0, Math.min(8, prefix - o * 8));
  return 256 - 2 ** (8 - ones);
});

function Octets({ y, values, prefix, tone, label, show, delay = 0 }: { y: number; values: number[]; prefix: number; tone: 'split' | Tone; label: string; show: boolean; delay?: number }) {
  return (
    <>
      <Label x={X0} y={y - 40} anchor="start" size="sm" tone="muted" weight={650} show={show} delay={delay}>
        {label}
      </Label>
      {values.map((v, o) => {
        const b = bits(v);
        const hl: Record<number, Tone> = {};
        b.forEach((_, i) => {
          const isNet = o * 8 + i < prefix;
          hl[i] = tone === 'split' ? (isNet ? 'info' : 'accent') : tone;
        });
        return (
          <g key={o}>
            <Cells x={ox(o)} y={y} cell={CELL} gap={GAPB} indices={false} values={b} keys={b.map((_, i) => `${o}-${i}`)} highlight={hl} show={show} delay={delay + o * 0.1} stagger={0.02} />
            <Label x={ox(o) + OCT_W / 2} y={y + 36} size="sm" mono tone="ink" show={show} delay={delay + 0.3}>
              {String(v)}
            </Label>
          </g>
        );
      })}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const prefix = s >= 4 ? 26 : 24;
  const mask = maskOctets(prefix);
  const net = IP.map((v, o) => v & mask[o]!);
  const bitsView = s <= 4;
  const splitX = X0 + Math.floor(prefix / 8) * (OCT_W + OCT_GAP) + (prefix % 8) * (CELL + GAPB) - (prefix % 8 === 0 ? OCT_GAP / 2 : GAPB / 2);

  return (
    <>
      <SceneTitle sub={`192.168.1.130/${prefix}: where does the network end?`}>Subnet masks and CIDR</SceneTitle>

      <Octets y={ROW.ip} values={IP} prefix={s >= 1 ? prefix : 0} tone={s >= 1 ? 'split' : 'ink'} label="IP address: 32 bits" show={bitsView} />
      <Octets y={ROW.mask} values={mask} prefix={prefix} tone="split" label={`mask /${prefix}: ${prefix} ones, then ${32 - prefix} zeros`} show={bitsView && s >= 1} />
      <Octets y={ROW.and} values={net} prefix={prefix} tone="success" label="IP AND mask = network address" show={bitsView && s >= 2} delay={0.4} />

      {/* the split line */}
      <Arrow from={[splitX, ROW.ip - 22]} to={[splitX, ROW.and + 22]} head="none" dashed tone="faint" show={bitsView && s >= 1} delay={0.4} />
      <Brace x1={X0} x2={splitX - 4} y={ROW.and + 60} label="network part" tone="info" show={bitsView && s >= 3} />
      <Brace x1={splitX + 4} x2={ox(3) + OCT_W - GAPB} y={ROW.and + 60} label={`host: ${32 - prefix} bits`} tone="accent" show={bitsView && s >= 3} delay={0.3} />

      <Label x={500} y={690} size="sm" tone="ink" wrap={900} show={s === 3} delay={0.8}>
        256 addresses − 2 reserved (.0 and .255) = 254 hosts
      </Label>
      <Label x={500} y={690} size="sm" tone="ink" wrap={900} show={s === 4} delay={0.8}>
        64 addresses: .128 network · .129–.190 hosts · .191 broadcast
      </Label>

      {/* step 5: direct or via the router */}
      <Label x={500} y={170} size="sm" tone="muted" show={s === 5}>
        Sender 192.168.1.130/26 (network .128) checks each destination
      </Label>
      <Table
        x={60}
        y={220}
        columns={['destination', 'AND /26 mask', 'same network?', 'send to']}
        colW={[230, 230, 210, 210]}
        rowH={70}
        rows={[
          ['192.168.1.150', '192.168.1.128', 'yes', 'directly'],
          ['192.168.1.77', '192.168.1.64', 'no', 'the router'],
        ]}
        highlightRows={{ 0: 'success', 1: 'warning' }}
        show={s === 5}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.8}>
        The router a device sends to for other networks is its default gateway.
      </Label>

      {/* step 6: prefix sizes */}
      <Table
        x={100}
        y={180}
        columns={['prefix', 'mask', 'host bits', 'usable hosts']}
        colW={[150, 300, 170, 180]}
        rowH={62}
        rows={[
          ['/16', '255.255.0.0', '16', '65,534'],
          ['/24', '255.255.255.0', '8', '254'],
          ['/26', '255.255.255.192', '6', '62'],
          ['/30', '255.255.255.252', '2', '2'],
        ]}
        highlightRows={{ 1: 'info' }}
        show={s === 6}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        Usable hosts = 2^(host bits) − 2. One more prefix bit halves the subnet.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        The mask marks network bits with 1s. IP AND mask gives the network address. A /24 leaves 8 host bits: 254 hosts. Same network means direct; otherwise via the router.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The mask, bit by bit',
  steps: [
    { caption: 'An IPv4 address is 32 bits: four groups of 8, each written as a number from 0 to 255. `192.168.1.130` in binary looks like this. Part of it names the network, part names the device. But where is the split?', duration: 11500 },
    { caption: 'The **subnet mask** answers that. It is 32 bits too: **1s over the network part**, **0s over the host part**. **CIDR** notation just counts the ones: `/24` means 24 ones, so the mask is `255.255.255.0`.', duration: 12500 },
    { caption: 'Now **AND** them bit by bit: the result is 1 only where both bits are 1. The network bits pass through; the host bits become 0. The result, `192.168.1.0`, is the **network address**.', duration: 11500 },
    {
      caption: 'A /24 leaves **8 host bits**: 2⁸ = 256 addresses. Two are reserved: all-zeros names the network, all-ones is the **broadcast** address, which reaches every device on the subnet. So **254** devices fit.',
      duration: 13000,
      checkpoint: {
        prompt: 'A /24 subnet leaves 8 host bits. How many devices can get an address in it?',
        options: ['256', '255', '254', '24'],
        answer: 2,
        explanation: '2⁸ = 256 addresses, minus the network address (.0) and the broadcast address (.255): 254 usable hosts.',
      },
    },
    { caption: 'Make it `/26`: two more ones, mask `255.255.255.192`, only **6 host bits**. 130 AND 192 = 128, so this host is in network `192.168.1.128`: 64 addresses, hosts .129 to .190, broadcast .191.', duration: 13000 },
    { caption: 'Why it matters: before sending, a device ANDs the destination with its own mask. Same network address: deliver **directly**. Different: send it to the **router**. From .130/26, .150 is local but .77 is not.', duration: 12000 },
    { caption: 'Each extra prefix bit halves the subnet. Usable hosts = 2 to the power of the host bits, minus 2. CIDR (Classless Inter-Domain Routing) lets a network use any prefix length, sized to fit.', duration: 11000 },
    { caption: 'The interview answer: a subnet mask has 1s over the network bits; /24 means 24 of them. IP AND mask gives the network address. A /24 has 254 usable hosts. Same network address: send directly; otherwise via the gateway.', duration: 12000 },
  ],
  Scene,
});
