'use client';
import { Arrow, Box, Graph, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   devices ink · links muted · the cut link and cut-off devices danger
 *   still reachable success · traffic in flight warning · scale rings (LAN/MAN/WAN) info
 */

const IDS = ['A', 'B', 'C', 'D', 'E'] as const;
type Id = (typeof IDS)[number];
const PANELS = { bus: [270, 290], star: [730, 290], ring: [270, 560], mesh: [730, 560] } as const;
const R = 24;

function circle(cx: number, cy: number, rad: number): Record<Id, [number, number]> {
  const out = {} as Record<Id, [number, number]>;
  IDS.forEach((id, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    out[id] = [Math.round(cx + rad * Math.cos(a)), Math.round(cy + rad * Math.sin(a))];
  });
  return out;
}

const nodesOf = (pos: Record<string, readonly [number, number]>, tone: (id: string) => Tone | undefined, prefix: string): GraphNode[] =>
  Object.entries(pos).map(([id, [x, y]]) => ({ id: `${prefix}${id}`, label: id, x, y, tone: tone(id) }));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const topo = s >= 2 && s <= 4;
  const cutBS = s >= 3;
  const cutRM = s >= 4;

  // bus: five devices hanging off one cable
  const [bx, by] = PANELS.bus;
  const busPos: Record<Id, [number, number]> = { A: [bx - 160, by + 40], B: [bx - 80, by + 40], C: [bx, by + 40], D: [bx + 80, by + 40], E: [bx + 160, by + 40] };
  const busTone = (id: string): Tone | undefined => (cutBS ? (['D', 'E'].includes(id) ? 'danger' : 'success') : undefined);

  // star: five devices around a centre
  const [stx, sty] = PANELS.star;
  const starPos = circle(stx, sty + 15, 85);
  const starTone = (id: string): Tone | undefined => (cutBS ? (id === 'E' ? 'danger' : 'success') : undefined);
  const starEdges: GraphEdge[] = IDS.map((id) => ({ from: `s${id}`, to: 'sHub', tone: cutBS && id === 'E' ? 'danger' : 'muted', dashed: cutBS && id === 'E' }));

  // ring: one-way loop A→B→C→D→E→A
  const [rx, ry] = PANELS.ring;
  const ringPos = circle(rx, ry + 15, 85);
  const ringEdges: GraphEdge[] = IDS.map((id, i) => {
    const to = IDS[(i + 1) % 5]!;
    const cut = cutRM && id === 'C';
    return { from: `r${id}`, to: `r${to}`, directed: true, tone: cut ? 'danger' : 'muted', dashed: cut };
  });
  const ringTone = (id: string): Tone | undefined => (cutRM && id === 'C' ? 'danger' : undefined);

  // mesh: every pair linked
  const [mx, my] = PANELS.mesh;
  const meshPos = circle(mx, my + 15, 85);
  const meshEdges: GraphEdge[] = [];
  IDS.forEach((a, i) => IDS.slice(i + 1).forEach((b) => {
    const cut = cutRM && a === 'A' && b === 'B';
    meshEdges.push({ from: `m${a}`, to: `m${b}`, tone: cut ? 'danger' : 'muted', dashed: cut });
  }));
  const meshTone = (): Tone | undefined => (cutRM ? 'success' : undefined);

  const panel = (k: keyof typeof PANELS, title: string, d: number) => (
    <Swimlane x={PANELS[k][0] - 215} y={PANELS[k][1] - 125} w={430} h={250} title={title} tone="ink" show={topo} delay={d} dim={s === 3 && (k === 'ring' || k === 'mesh')} />
  );

  return (
    <>
      <SceneTitle sub="what it is, how big, and how it is wired">What a network is</SceneTitle>

      {/* step 0: devices + links */}
      <NetNode kind="client" x={200} y={300} size={90} label="laptop" show={s === 0} />
      <NetNode kind="client" x={200} y={520} size={90} label="second PC" show={s === 0} delay={0.15} />
      <Box x={500} y={410} w={170} h={70} label="switch" sub="or Wi-Fi router" tone="ink" show={s === 0} delay={0.3} />
      <NetNode kind="server" x={800} y={300} size={90} label="file server" show={s === 0} delay={0.45} />
      <Box x={800} y={520} w={110} h={90} label="printer" labelSize="sm" tone="ink" show={s === 0} delay={0.6} />
      {[[245, 300], [245, 520], [755, 300], [755, 520]].map(([x, y], i) => (
        <Arrow key={`l${i}`} from={[x!, y!]} to={[x! < 500 ? 415 : 585, 410]} head="none" tone="muted" show={s === 0} delay={0.8} />
      ))}
      {s === 0 && <Travel key="p0" path={[[245, 300], [415, 410], [585, 410], [755, 520]]} label="print me" size="xs" tone="warning" absorb delay={1.6} duration={2.2} />}

      {/* step 1: LAN / MAN / WAN */}
      <Box x={500} y={430} w={880} h={500} tag="WAN: countries (the internet is the biggest)" tone="info" fill="none" dashed show={s === 1} delay={1.2} />
      <Box x={420} y={440} w={560} h={340} tag="MAN: a city or campus" tone="info" fill="none" dashed show={s === 1} delay={0.6} />
      <Box x={330} y={460} w={240} h={160} tag="LAN: one building" label="your home" sub="Wi-Fi, Ethernet" tone="info" fill="soft" show={s === 1} />
      <Box x={570} y={460} w={170} h={100} label="office" tone="info" fill="soft" show={s === 1} delay={0.6} />
      <Box x={820} y={380} w={190} h={100} labelSize="sm" label="other country" tone="info" fill="soft" show={s === 1} delay={1.2} />

      {/* steps 2-4: four topologies */}
      {panel('bus', 'bus', 0)}
      {panel('star', 'star', 0.15)}
      {panel('ring', 'ring (one way)', 0.3)}
      {panel('mesh', 'full mesh', 0.45)}

      <Arrow from={[bx - 190, by - 20]} to={cutBS ? [bx + 30, by - 20] : [bx + 190, by - 20]} head="none" tone={cutBS ? 'success' : 'muted'} width="bold" draw={false} show={topo} />
      <Arrow from={[bx + 70, by - 20]} to={[bx + 190, by - 20]} head="none" tone="danger" width="bold" draw={false} show={topo && cutBS} />
      <Label x={bx + 50} y={by - 50} size="xs" tone="danger" show={topo && cutBS} delay={0.3}>cut</Label>
      {IDS.map((id) => <Arrow key={`drop${id}`} from={[busPos[id][0], by - 20]} to={[busPos[id][0], by + 40 - R]} head="none" tone="muted" draw={false} show={topo} />)}
      <Graph nodes={nodesOf(busPos, busTone, 'b')} edges={[]} r={R} show={topo} />

      <Graph nodes={[...nodesOf(starPos, starTone, 's'), { id: 'sHub', label: 'hub', x: stx, y: sty + 15, r: 30 }]} edges={starEdges} r={R} show={topo} delay={0.15} />
      <Graph nodes={nodesOf(ringPos, ringTone, 'r')} edges={ringEdges} r={R} show={topo} delay={0.3} />
      <Graph nodes={nodesOf(meshPos, meshTone, 'm')} edges={meshEdges} r={R} show={topo} delay={0.45} />
      {s === 4 && <Travel key="reroute" path={[meshPos.A, meshPos.D, meshPos.B]} label="A→B" size="xs" tone="warning" absorb delay={0.8} duration={2} />}
      {s === 4 && <Travel key="ringfail" path={[ringPos.C, ringPos.D]} until={0.45} label="C→D" size="xs" tone="danger" delay={0.8} duration={1.6} />}

      <Label x={PANELS.bus[0] + 195} y={PANELS.bus[1] - 95} anchor="end" size="xs" tone="danger" show={topo && cutBS} delay={0.5}>split in two</Label>
      <Label x={PANELS.star[0] + 195} y={PANELS.star[1] - 95} anchor="end" size="xs" tone="danger" show={topo && cutBS} delay={0.5}>only E lost</Label>
      <Label x={PANELS.ring[0] + 195} y={PANELS.ring[1] - 95} anchor="end" size="xs" tone="danger" show={topo && cutRM} delay={0.5}>loop broken</Label>
      <Label x={PANELS.mesh[0] + 195} y={PANELS.mesh[1] - 95} anchor="end" size="xs" tone="success" show={topo && cutRM} delay={0.5}>goes round it</Label>

      {/* step 5: trade-offs */}
      <Table
        x={60}
        y={160}
        columns={['shape', 'links (5 devices)', 'one link cut', 'weak spot']}
        colW={[140, 260, 260, 220]}
        rowH={64}
        rows={[
          ['bus', '1 cable', 'splits in two', 'shared cable'],
          ['star', '5', 'one device lost', 'the centre'],
          ['ring', '5', 'loop stops', 'any one link'],
          ['mesh', '10 (every pair)', 'rerouted', 'cost'],
        ]}
        highlightRows={{ 1: 'success', 3: 'success' }}
        show={s === 5}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.6}>
        Home and office LANs are stars around a switch. The internet's core is a partial mesh.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 6} delay={0.2}>
        A network links devices to share data. LAN: a building. MAN: a city. WAN: countries. Bus, star, ring and mesh trade cost against what one broken link takes down.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Cut one link',
  steps: [
    { caption: 'A **network** is two or more devices linked so they can exchange data. Here a laptop, a second PC, a file server and a printer connect through one box in the middle, and the laptop sends a page to the printer.', duration: 11000 },
    { caption: 'Networks are named by size. A **LAN** (local area network) covers one home or building. A **MAN** (metropolitan area network) covers a city. A **WAN** (wide area network) spans countries; the internet is the biggest WAN.', duration: 12500 },
    { caption: 'The **topology** is the shape of the links. **Bus**: everyone taps one shared cable. **Star**: each device has its own cable to a centre. **Ring**: neighbours in a loop, data passing one way round. **Mesh**: links between many pairs.', duration: 13500 },
    { caption: 'Cut one link. The bus cable breaks between C and D: the network **splits in two**. In the star, E\'s cable is cut: **only E** is lost; everyone else still talks through the centre.', duration: 11500 },
    {
      caption: 'The ring\'s C-to-D link breaks: data can only go one way, so the **loop stops**: anything that must cross from C to D is stuck, and C can reach no one. The mesh loses A-to-B, and traffic simply **goes round** through D.',
      duration: 12500,
      checkpoint: {
        prompt: 'One link is cut in the one-way ring and one in the full mesh. Which still lets every device reach every other?',
        options: ['The ring', 'The mesh', 'Both', 'Neither'],
        answer: 1,
        explanation: 'The mesh has many paths, so traffic takes another one. A one-way ring has exactly one path round the loop; break it and data past the break cannot get through.',
      },
    },
    { caption: 'The trade-off is **cost vs resilience**. A bus is one cable but fragile. A star isolates faults but the centre is a single point of failure. A full mesh survives cuts but needs a link per pair: 10 for 5 devices.', duration: 12500 },
    { caption: 'The interview answer: a network links devices to share data. LAN covers a building, MAN a city, WAN countries. Topologies (bus, star, ring, mesh) trade cost against what one broken link takes down.', duration: 11000 },
  ],
  Scene,
});
