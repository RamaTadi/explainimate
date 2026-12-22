'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   laptop stack info · server stack accent · router ink
 *   the message in flight warning · the layer doing the work glows in its owner's tone
 */

const LX = 200;
const RX = 800;
const MX = 500;
const LY = [260, 350, 440, 530];
const WIRE = 615;
const LAYERS = [
  { name: 'application', ex: 'HTTP, DNS' },
  { name: 'transport', ex: 'TCP, UDP' },
  { name: 'internet', ex: 'IP' },
  { name: 'link', ex: 'Wi-Fi, Ethernet' },
];
const DOWN = ['GET /', '[TCP] GET /', '[IP][TCP] GET /'];
const UP = ['[IP][TCP] GET /', '[TCP] GET /', 'GET /'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const stacks = s <= 4 || s === 6;
  const layered = s >= 1;
  const glowL = c.pick<number>({ 0: -1, 2: 99, 3: -1 });
  const glowR = c.pick<number>({ 0: -1, 4: 99, 5: -1 });

  return (
    <>
      <SceneTitle sub="each layer does one job">The network layers</SceneTitle>

      {/* step 6: LAN vs WAN backdrop */}
      <Swimlane x={50} y={150} w={300} h={500} title="home LAN" tone="info" show={s === 6} />
      <Swimlane x={370} y={150} w={260} h={500} title="WAN" tone="ink" show={s === 6} delay={0.3} />
      <Swimlane x={650} y={150} w={300} h={500} title="office LAN" tone="accent" show={s === 6} delay={0.6} />

      {/* the two endpoints */}
      <Label x={LX} y={175} size="sm" weight={650} tone="info" show={stacks && s !== 6}>
        laptop (browser)
      </Label>
      <Label x={RX} y={175} size="sm" weight={650} tone="accent" show={stacks && s !== 6}>
        server (web server)
      </Label>
      <Box x={LX} y={LY[0]!} w={240} h={72} label="browser" sub="GET / (asks for a page)" tone="info" fill="soft" show={s === 0} />
      <Box x={RX} y={LY[0]!} w={240} h={72} label="web server" tone="accent" fill="soft" show={s === 0} />
      <Label x={MX} y={420} size="sm" tone="muted" wrap={380} show={s === 0} delay={0.5}>
        What to say? Did it all arrive? Which way? How do bits cross a wire?
      </Label>

      {/* the layer stacks */}
      {LAYERS.map((l, i) => (
        <Box key={`L${i}`} x={LX} y={LY[i]!} w={240} h={72} label={l.name} sub={l.ex} tone="info" fill="soft" show={stacks && layered} delay={s === 1 ? i * 0.15 : 0} glow={glowL === 99} glowTone="info" />
      ))}
      {LAYERS.map((l, i) => (
        <Box key={`R${i}`} x={RX} y={LY[i]!} w={240} h={72} label={l.name} sub={l.ex} tone="accent" fill="soft" show={stacks && layered} delay={s === 1 ? 0.3 + i * 0.15 : 0} glow={glowR === 99} glowTone="accent" />
      ))}
      <Box x={MX} y={LY[2]!} w={190} h={72} label="internet" sub="reads IP only" tone="ink" fill="surface" show={stacks && s >= 3} glow={s === 3} glowTone="ink" />
      <Box x={MX} y={LY[3]!} w={190} h={72} label="link" tone="ink" fill="surface" show={stacks && s >= 3} />
      <Label x={MX} y={LY[2]! - 70} size="sm" weight={650} show={stacks && s >= 3}>
        router
      </Label>
      <Label x={MX} y={LY[1]! - 40} size="xs" tone="faint" wrap={220} show={s === 1} delay={1}>
        same four layers on both sides
      </Label>

      {/* the wire */}
      <Box x={MX} y={WIRE} w={700} h={6} tone="muted" fill="solid" radius={3} show={stacks && layered} />

      {/* step 2: down the sender's stack, each layer adds a header */}
      {s === 2 && DOWN.map((lab, i) => <Travel key={`d${i}`} path={[[LX, LY[i]! + 36], [LX, LY[i + 1]! - 36]]} label={lab} size="xs" tone="warning" absorb delay={0.3 + i * 1.3} duration={1} />)}
      {/* step 3: across the wire into the router */}
      {s === 3 && <Travel key="hop1" path={[[LX, LY[3]! + 36], [LX, WIRE], [MX, WIRE], [MX, LY[3]! + 36], [MX, LY[2]! + 36]] as Point[]} label="[Wi-Fi][IP][TCP] GET /" size="xs" tone="warning" absorb delay={0.3} duration={2.2} />}
      <Label x={MX} y={300} size="sm" tone="ink" wrap={300} show={s === 3} delay={2.6}>
        destination IP → next hop
      </Label>
      {/* step 4: on to the server and up its stack */}
      {s === 4 && <Travel key="hop2" path={[[MX, LY[2]! + 36], [MX, WIRE], [RX, WIRE], [RX, LY[3]! + 36]] as Point[]} label="frame" size="xs" tone="warning" absorb delay={0.2} duration={1.4} />}
      {s === 4 && UP.map((lab, i) => <Travel key={`u${i}`} path={[[RX, LY[3 - i]! - 36], [RX, LY[2 - i]! + 36]]} label={lab} size="xs" tone="warning" absorb delay={1.7 + i * 1.2} duration={0.9} />)}
      <Label x={612} y={LY[0]!} size="sm" mono tone="warning" show={s === 4} delay={4.4}>
        GET /
      </Label>

      {/* step 5: OSI vs TCP/IP */}
      <Table
        x={60}
        y={150}
        columns={['OSI (7 layers)', 'TCP/IP (4 layers)', 'examples']}
        colW={[290, 270, 320]}
        rowH={58}
        rows={[
          ['7 application', 'application', 'HTTP, DNS'],
          ['6 presentation', 'application', 'data formats'],
          ['5 session', 'application', 'conversations'],
          ['4 transport', 'transport', 'TCP, UDP'],
          ['3 network', 'internet', 'IP, routers'],
          ['2 data link', 'link', 'Ethernet, switches'],
          ['1 physical', 'link', 'cables, radio'],
        ]}
        highlightRows={{ 3: 'accent', 4: 'accent' }}
        show={s === 5}
      />

      {/* step 6: LAN vs WAN labels */}
      <Label x={MX} y={690} size="sm" tone="muted" wrap={880} show={s === 6} delay={0.9}>
        LAN: one home or office. WAN: links LANs across cities. The internet is the biggest WAN.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Application (HTTP), transport (TCP/UDP), internet (IP), link (Wi-Fi, Ethernet): down the sender, up the receiver. OSI's seven layers map onto these four.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Down and up the stack',
  steps: [
    { caption: 'A browser on a laptop asks a far-away web server for a page with `GET /`. Many jobs hide in that: what to say, checking it all arrived, finding the way, and pushing bits over a wire.', duration: 11000 },
    { caption: 'So the work is split into **layers**, each with one job: **application** (what to say: HTTP), **transport** (to the right program, reliably: TCP), **internet** (the route: IP) and **link** (one hop of cable or Wi-Fi).', duration: 13000 },
    { caption: 'Going **down** the laptop\'s stack, each layer wraps the message with its own small note, called a **header**: TCP adds its header, then IP adds its own.', duration: 10500 },
    {
      caption: 'The bits cross the wire to a **router**, a box that forwards packets between networks. It unwraps only up to the internet layer, reads the destination IP address and picks the next hop. It never reads the HTTP inside.',
      duration: 13000,
      checkpoint: {
        prompt: 'The message reaches a router in the middle of the internet. How far up the layers does the router unwrap it?',
        options: ['All the way, to read the HTTP request', 'Up to the internet layer, to read the IP address', 'Not at all: it just copies bits'],
        answer: 1,
        explanation: 'A router works at the internet layer (OSI layer 3). It only needs the destination IP address to choose where to send the packet next.',
      },
    },
    { caption: 'At the server the message goes **up**. Each layer strips its own header and hands the rest up, until the web server reads `GET /`. Each layer only deals with the same layer on the other side.', duration: 12000 },
    { caption: 'Textbooks use the **OSI** model (Open Systems Interconnection) with seven layers. Its top three fold into TCP/IP\'s application layer, and its bottom two into link. So TCP is layer 4 and IP is layer 3.', duration: 12500 },
    { caption: 'The same picture by place: a **LAN** (local area network) links devices in one home or office. A **WAN** (wide area network) links LANs across cities. The internet is the biggest WAN.', duration: 11000 },
    { caption: 'The interview answer: networking is layered: application, transport, internet, link. Data goes down the sender\'s stack, each layer adding a header, and up the receiver\'s. OSI\'s seven layers map onto these four.', duration: 11000 },
  ],
  Scene,
});
