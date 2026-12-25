'use client';
import { Arrow, Box, Brace, Cells, Label, NetNode, SceneTitle, Swimlane, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   network part info · host part accent · public addresses success
 *   MAC (hardware, one hop) warning · devices and routers ink
 * Addresses come from documentation and private ranges, so they are illustrative.
 */

const CX = 260;
const CELL = 110;
const GAP = 14;
const cx = (i: number) => cellX(CX, i, CELL, GAP);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const addr = s <= 2;
  const homes = s === 3 || s === 4;
  const parts = s >= 2;

  return (
    <>
      <SceneTitle sub="how packets find a device">IP and MAC addresses</SceneTitle>

      {/* steps 0-2: one address, taken apart */}
      <NetNode kind="client" x={500} y={250} size={100} label="your laptop" show={s === 0} />
      <Label x={500} y={420} size="xl" mono show={s === 0} delay={0.4}>
        192.168.1.20
      </Label>
      <Label x={500} y={490} size="sm" tone="muted" show={s === 0} delay={0.8}>
        its IP (Internet Protocol) address
      </Label>

      <Cells x={CX} y={300} cell={CELL} gap={GAP} indices={false} values={[192, 168, 1, 20]} highlight={parts ? { 0: 'info', 1: 'info', 2: 'info', 3: 'accent' } : {}} show={s === 1 || s === 2} stagger={0.12} />
      {[0, 1, 2, 3].map((i) => (
        <Label key={`b${i}`} x={cx(i)} y={385} size="xs" tone="faint" show={s === 1} delay={0.6 + i * 0.1}>
          8 bits
        </Label>
      ))}
      <Brace x1={cx(0) - CELL / 2} x2={cx(3) + CELL / 2} y={420} label="4 × 8 = 32 bits, each number 0 to 255" tone="muted" show={s === 1} delay={1.1} />

      <Brace x1={cx(0) - CELL / 2} x2={cx(2) + CELL / 2} y={375} label="network (the street)" tone="info" show={s === 2} delay={0.3} />
      <Brace x1={cx(3) - CELL / 2} x2={cx(3) + CELL / 2} y={375} label="host (the house)" tone="accent" show={s === 2} delay={0.6} />
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 2} delay={1.2}>
        Same network: phone 192.168.1.21, printer 192.168.1.22
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 2} delay={1.6}>
        Routers forward by the network part.
      </Label>

      {/* steps 3-4: two homes, same private address */}
      <NetNode kind="cloud" x={500} y={200} size={90} label="internet" show={homes} />
      <Swimlane x={60} y={300} w={400} h={370} title="home A" tone="ink" show={homes} />
      <Swimlane x={540} y={300} w={400} h={370} title="home B" tone="ink" show={homes} delay={0.2} />
      <Box x={260} y={400} w={300} h={70} label="router" sub="public 203.0.113.7" tone="success" fill="soft" show={homes} />
      <Box x={740} y={400} w={300} h={70} label="router" sub="public 198.51.100.4" tone="success" fill="soft" show={homes} delay={0.2} />
      <Box x={260} y={570} w={300} h={70} label="laptop" sub="private 192.168.1.20" tone="ink" fill="surface" show={homes} glow={s === 4} glowTone="info" />
      <Box x={740} y={570} w={300} h={70} label="laptop" sub="private 192.168.1.20" tone="ink" fill="surface" show={homes} delay={0.2} glow={s === 4} glowTone="info" />
      <Arrow from={[260, 535]} to={[260, 435]} tone="muted" show={homes} />
      <Arrow from={[740, 535]} to={[740, 435]} tone="muted" show={homes} />
      <Arrow from={[300, 365]} to={[455, 225]} tone="success" show={homes} />
      <Arrow from={[700, 365]} to={[545, 225]} tone="success" show={homes} />
      <Label x={500} y={720} size="xs" tone="faint" show={s === 3} delay={0.8}>
        private ranges: 10.x.x.x · 172.16–31.x.x · 192.168.x.x
      </Label>
      <Label x={500} y={720} size="sm" tone="success" show={s === 4} delay={0.8}>
        No clash: the internet only sees the two public addresses.
      </Label>

      {/* step 5: MAC vs IP on one frame */}
      <NetNode kind="client" x={150} y={250} size={90} label="laptop" show={s === 5} />
      <Box x={500} y={250} w={170} h={70} label="router" tone="ink" fill="surface" show={s === 5} />
      <NetNode kind="server" x={850} y={250} size={90} label="web server" sub="203.0.113.50" show={s === 5} />
      <Arrow from={[200, 250]} to={[410, 250]} tone="warning" label="one hop" labelOffset={-22} show={s === 5} />
      <Arrow from={[590, 250]} to={[800, 250]} tone="muted" dashed label="more hops" labelOffset={-22} show={s === 5} />
      {s === 5 && <Travel key="frame" path={[[200, 250], [410, 250]]} label="frame" size="xs" tone="warning" absorb delay={0.3} duration={1.2} />}
      <Box x={235} y={470} w={330} h={90} tag="to MAC (this hop)" label="router's card" sub="3c:22:fb:8a:01:7e" tone="warning" fill="soft" show={s === 5} delay={1.6} />
      <Box x={570} y={470} w={330} h={90} tag="to IP (final stop)" label="web server" sub="203.0.113.50" tone="info" fill="soft" show={s === 5} delay={1.9} />
      <Box x={815} y={470} w={150} h={90} label="data" tone="ink" fill="surface" show={s === 5} delay={2.2} />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 5} delay={2.6}>
        MAC: hardware address of the next box on this local network. IP: the destination, end to end.
      </Label>

      {/* step 6: IPv4 vs IPv6 */}
      <Box x={500} y={250} w={840} h={130} tag="IPv4: 32 bits" label="192.168.1.20" sub="2³² ≈ 4.3 billion addresses: ran out" mono tone="info" fill="soft" show={s === 6} />
      <Box x={500} y={470} w={840} h={130} tag="IPv6: 128 bits" label="2001:db8::20" sub="2¹²⁸ ≈ 3.4 × 10³⁸ addresses" mono tone="success" fill="soft" show={s === 6} delay={0.5} />
      <Label x={500} y={610} size="sm" tone="muted" wrap={820} show={s === 6} delay={1}>
        IPv6: eight groups of hex digits; "::" skips a run of zero groups.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        An IP address names a device: network part + host part. Private ranges repeat inside homes; public ones are unique. MAC is for one local hop. IPv6 has 128 bits.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'An address for every device',
  steps: [
    { caption: 'To deliver a packet, the network needs to know where a device is. Every device gets an **IP address** (Internet Protocol address), like a postal address. Your laptop\'s might be `192.168.1.20`.', duration: 11000 },
    { caption: 'An IPv4 address is four numbers separated by dots. Each number is 8 bits (eight 0s and 1s), so it runs from 0 to 255, and the whole address is **32 bits**.', duration: 10000 },
    { caption: 'The address has two parts. The **network part** says which network (the street); the **host part** says which device on it (the house). Routers forward packets using the network part.', duration: 11000 },
    { caption: 'Some ranges are **private**: reserved for use inside homes and offices and never sent across the public internet. Each home\'s router holds one **public** address, unique worldwide.', duration: 11000 },
    {
      caption: 'Both laptops are `192.168.1.20`, and that is fine. A private address only has to be unique inside its own network. The internet only ever sees the routers\' public addresses.',
      duration: 11000,
      checkpoint: {
        prompt: 'Your laptop is 192.168.1.20, and so is your friend\'s laptop in another city. Is that a problem?',
        options: ['Yes: the internet cannot tell them apart', 'No: private addresses only need to be unique within their own network', 'Only if both are online at once'],
        answer: 1,
        explanation: 'Private addresses are reused in every home. Outside, traffic carries each router\'s public address, and each router keeps track of its own devices.',
      },
    },
    { caption: 'A **MAC address** (media access control) is the hardware address built into a network card. A frame on your Wi-Fi carries both: the MAC of the next box on this local network, and the IP of the final destination.', duration: 12500 },
    { caption: '32 bits give about 4.3 billion addresses, and the world ran out. **IPv6** uses **128 bits**, written as groups of hexadecimal digits, giving about 3.4 × 10³⁸ addresses.', duration: 10500 },
    { caption: 'The interview answer: an IP address names a device. IPv4 is 32 bits with a network and a host part. Private ranges are reused inside local networks; public addresses are unique. MAC is for one local hop; IPv6 has 128 bits.', duration: 12500 },
  ],
  Scene,
});
