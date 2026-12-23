'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   laptop A info · laptop B accent · home router ink · web server muted
 *   packet in flight warning · rewritten address success
 *   a packet with no NAT entry danger
 */

type P = readonly [number, number];
const A: P = [180, 250];
const B: P = [180, 360];
const ROUTER: P = [500, 300];
const SERVER: P = [820, 300];

const PUBLIC = '203.0.113.5';
const SRV = '198.51.100.7:443';
const ENTRIES = [
  { inside: '192.168.1.10:50000', outside: `${PUBLIC}:40001`, who: 'A' },
  { inside: '192.168.1.11:50000', outside: `${PUBLIC}:40002`, who: 'B' },
];

// the packet header shown under the diagram, per step: [where, from, to, rewritten part]
const HEADER: Record<number, { where: string; from: string; to: string; fresh?: 'from' | 'to' }> = {
  1: { where: 'leaves laptop A', from: ENTRIES[0]!.inside, to: SRV },
  2: { where: 'leaves the router', from: ENTRIES[0]!.outside, to: SRV, fresh: 'from' },
  3: { where: 'B leaves the router', from: ENTRIES[1]!.outside, to: SRV, fresh: 'from' },
  4: { where: 'reply, after the router', from: SRV, to: ENTRIES[1]!.inside, fresh: 'to' },
  6: { where: 'arrives from outside', from: '198.51.100.99:5555', to: `${PUBLIC}:40999` },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const rowsShown = s >= 3 ? 2 : s >= 2 ? 1 : 0;
  const h = HEADER[s];

  const highlight: Record<number, Tone> = {};
  if (s === 2) highlight[0] = 'info';
  if (s === 3) highlight[1] = 'accent';
  if (s === 4) highlight[1] = 'success';

  return (
    <>
      <SceneTitle sub="many private devices, one public address">NAT: network address translation</SceneTitle>

      <Swimlane x={30} y={150} w={330} h={270} title="home (private)" tone="info" show={diagram} />
      <Swimlane x={640} y={150} w={330} h={270} title="internet (public)" tone="muted" show={diagram} />

      <Box x={A[0]} y={A[1]} w={220} h={70} label="laptop A" sub="192.168.1.10" labelSize="sm" tone="info" fill="soft" show={diagram} glow={s === 1} glowTone="info" />
      <Box x={B[0]} y={B[1]} w={220} h={70} label="laptop B" sub="192.168.1.11" labelSize="sm" tone="accent" fill="soft" show={diagram} glow={s === 4} glowTone="accent" />
      <Box x={ROUTER[0]} y={ROUTER[1]} w={200} h={100} label="home router" sub={`public ${PUBLIC}`} labelSize="sm" tone={s === 6 ? 'danger' : 'ink'} fill="surface" show={diagram} glow={s === 2 || s === 6} glowTone={s === 6 ? 'danger' : 'success'} />
      <Box x={SERVER[0]} y={SERVER[1] + 10} w={240} h={80} label="web server" sub="198.51.100.7" labelSize="sm" tone="muted" fill="soft" show={diagram} />

      {/* step 0: private addresses do not travel on the internet */}
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.4}>
        192.168.x.x is reused in millions of homes, so internet routers will not carry it. Only the router owns a public address.
      </Label>

      {/* step 1: A's packet reaches the router; step 2: it leaves rewritten */}
      {s === 1 && <Travel key="a-out" path={[[A[0] + 110, A[1]], [ROUTER[0] - 100, ROUTER[1] - 20]]} label="A's packet" size="xs" tone="warning" duration={1.3} delay={0.3} />}
      {s === 2 && <Travel key="a-pub" path={[[ROUTER[0] + 100, ROUTER[1] - 20], [SERVER[0] - 120, SERVER[1] - 20]]} label="rewritten" size="xs" tone="success" absorb duration={1.2} delay={1.2} />}

      {/* step 3: B's packet, same private port */}
      {s === 3 && <Travel key="b-out" path={[[B[0] + 110, B[1]], [ROUTER[0] - 100, ROUTER[1] + 20]]} label="B's packet" size="xs" tone="warning" absorb duration={1.2} delay={0.3} />}
      {s === 3 && <Travel key="b-pub" path={[[ROUTER[0] + 100, ROUTER[1] + 20], [SERVER[0] - 120, SERVER[1] + 20]]} label="rewritten" size="xs" tone="success" absorb duration={1.1} delay={1.8} />}

      {/* step 4: the reply comes back to port 40002 and goes to B */}
      {s === 4 && <Travel key="r-in" path={[[SERVER[0] - 120, SERVER[1] + 30], [ROUTER[0] + 100, ROUTER[1] + 30]]} label="to :40002" size="xs" tone="warning" absorb duration={1.1} delay={0.3} />}
      {s === 4 && <Travel key="r-b" path={[[ROUTER[0] - 100, ROUTER[1] + 30], [B[0] + 110, B[1]]]} label="to B" size="xs" tone="success" glow duration={1.1} delay={2.2} />}

      {/* step 6: unsolicited packet */}
      {s === 6 && <Travel key="stranger" path={[[SERVER[0] - 120, SERVER[1] - 40], [ROUTER[0] + 100, ROUTER[1] - 40]]} label="to :40999" size="xs" tone="danger" until={1} duration={1.2} delay={0.3} />}

      {/* the header of the packet being looked at */}
      {h && (
        <>
          <Label x={70} y={462} size="xs" tone="faint" mono anchor="start" key={`w${s}`}>
            {h.where}
          </Label>
          <Box key={`f${s}`} x={290} y={505} w={440} h={52} label={`from ${h.from}`} labelSize="sm" mono tone={h.fresh === 'from' ? 'success' : 'muted'} fill={h.fresh === 'from' ? 'soft' : 'surface'} glow={h.fresh === 'from'} glowTone="success" delay={h.fresh === 'from' ? 1 : 0.2} />
          <Box key={`t${s}`} x={735} y={505} w={430} h={52} label={`to ${h.to}`} labelSize="sm" mono tone={h.fresh === 'to' ? 'success' : 'muted'} fill={h.fresh === 'to' ? 'soft' : 'surface'} glow={h.fresh === 'to'} glowTone="success" delay={h.fresh === 'to' ? 1.6 : 0.2} />
        </>
      )}

      <Table
        x={70}
        y={590}
        label="NAT table"
        columns={['inside (private)', 'outside (public)']}
        colW={[430, 430]}
        rowH={46}
        rows={ENTRIES.slice(0, rowsShown).map((e) => [e.inside, e.outside])}
        rowKeys={ENTRIES.slice(0, rowsShown).map((e) => e.who)}
        highlightRows={highlight}
        show={diagram && s >= 2 && s !== 5}
        delay={s === 2 ? 0.8 : s === 3 ? 1.2 : 0}
      />
      <Label x={500} y={200} size="sm" tone="danger" show={s === 6} delay={1.6}>
        no entry: dropped
      </Label>

      {/* step 5: what the server sees */}
      <Box x={500} y={560} w={760} h={120} label={`both laptops look like ${PUBLIC}`} sub="the server never sees 192.168.1.x" labelSize="sm" tone="success" fill="soft" show={s === 5} delay={0.3} />

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Out: rewrite the source to the public IP and a unique port, and record it. Back: look up the port and rewrite the destination. No entry: drop.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One public IP, a table of ports',
  steps: [
    { caption: 'Two laptops at home have **private** addresses, `192.168.1.10` and `.11`. Those ranges are reused in every home, so the internet will not carry them. The router has the one **public** address, `203.0.113.5`.', duration: 12000 },
    { caption: 'Laptop A opens a connection from its port **50000** to a web server on port 443. Its packet reaches the router still carrying the private source address.', duration: 10000 },
    { caption: 'The router does **NAT** (network address translation): it rewrites the **source** to its own public address and a free port, **40001**, and records the pair in its **NAT table**. Then it sends the packet on.', duration: 13000 },
    { caption: 'Laptop B also happens to use port 50000. The router gives it a different outside port, **40002**. The port is what lets many devices share one address.', duration: 11000 },
    {
      caption: 'The reply arrives for `203.0.113.5:40002`. The router finds 40002 in its table, rewrites the **destination** to `192.168.1.11:50000`, and forwards it to **laptop B**.',
      duration: 12500,
      checkpoint: {
        prompt: 'The server replies to 203.0.113.5:40002. Which laptop should get it?',
        options: ['Laptop A', 'Laptop B', 'Both', 'Neither: the router cannot tell'],
        answer: 1,
        explanation: 'The NAT table row for outside port 40002 points to 192.168.1.11:50000, which is laptop B.',
      },
    },
    { caption: 'From the outside, both laptops look like one machine, `203.0.113.5`. The private addresses never leave the home.', duration: 9000 },
    { caption: 'A packet arrives from outside for port 40999. No table entry matches, so the router **drops** it. Devices behind NAT can start connections but cannot be reached, unless someone adds a fixed entry by hand: **port forwarding**.', duration: 13000 },
    { caption: 'The interview answer: NAT lets private hosts share one public IP. The router rewrites the source to its public IP and a unique port, remembers the mapping, rewrites replies back, and drops unmatched inbound packets.', duration: 11000 },
  ],
  Scene,
});
