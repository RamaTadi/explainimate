'use client';
import { Arrow, Box, Counter, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   VPCs ink, then by segment: prod success · dev warning · shared services info
 *   peering links muted · the Transit Gateway hub accent · a dropped packet danger
 * Peering counts are computed with n(n-1)/2.
 */

const HUB: Point = [500, 420];
const VPCS: { name: string; seg: 'shared' | 'prod' | 'dev'; p: Point }[] = [
  { name: 'shared', seg: 'shared', p: [500, 200] },
  { name: 'prod-a', seg: 'prod', p: [725, 310] },
  { name: 'prod-b', seg: 'prod', p: [725, 530] },
  { name: 'prod-c', seg: 'prod', p: [500, 640] },
  { name: 'dev-a', seg: 'dev', p: [275, 530] },
  { name: 'dev-b', seg: 'dev', p: [275, 310] },
];
const PAIRS: [number, number][] = [];
for (let i = 0; i < VPCS.length; i++) for (let j = i + 1; j < VPCS.length; j++) PAIRS.push([i, j]);
const OFFICE: Point = [900, 420];
const segTone: Record<string, Tone> = { shared: 'info', prod: 'success', dev: 'warning' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const mesh = s >= 1 && s <= 2;
  const hub = s >= 3 && diagram;
  const seg = s === 5;
  const at = (i: number) => VPCS[i]!.p;

  return (
    <>
      <SceneTitle sub="many VPCs, one router in the middle">Transit Gateway</SceneTitle>

      {/* peering mesh */}
      {PAIRS.map(([a, b], k) => (
        <Arrow key={`p${k}`} from={at(a)} to={at(b)} head="none" tone="muted" trim={[50, 50]} show={mesh} delay={s === 1 ? k * 0.12 : 0} />
      ))}
      <Counter x={870} y={200} value={s >= 2 ? 190 : 15} tone={s >= 2 ? 'danger' : 'ink'} label={s >= 2 ? 'FOR 20 VPCS' : 'FOR 6 VPCS'} show={mesh} />
      <Label x={500} y={420} size="sm" tone="muted" show={s === 0} delay={0.5} wrap={300}>
        all of them need to talk
      </Label>
      <Label x={500} y={420} size="xs" tone="danger" show={s === 2} delay={0.6} wrap={260}>
        each with routes on both sides
      </Label>

      {/* the hub */}
      {VPCS.map((v, i) => (
        <Arrow key={`s${i}`} from={HUB} to={v.p} head="none" tone={seg ? segTone[v.seg]! : 'accent'} trim={[60, 34]} show={hub} delay={s === 3 ? 0.4 + i * 0.15 : 0} />
      ))}
      <NetNode kind="lb" x={HUB[0]} y={HUB[1]} size={100} tone="accent" glow={s === 3} show={hub} />
      <Label x={HUB[0] - 12} y={262} size="xs" tone="accent" anchor="end" weight={650} show={hub}>Transit Gateway</Label>
      <Label x={870} y={200} size="md" tone="accent" show={s === 3} delay={0.8}>6 attachments</Label>
      <Label x={870} y={240} size="xs" tone="muted" show={s === 3} delay={0.8}>(20 for 20 VPCs)</Label>

      {/* VPCs */}
      {VPCS.map((v, i) => (
        <Box key={v.name} x={v.p[0]} y={v.p[1]} w={140} h={56} label={v.name} labelSize="sm" mono tone={seg ? segTone[v.seg]! : 'ink'} fill={seg ? 'soft' : 'surface'} show={diagram} />
      ))}

      {/* step 4: transitive routing + office */}
      <NetNode kind="client" x={OFFICE[0]} y={OFFICE[1]} size={70} label="office" tone="ink" show={s >= 4 && diagram} />
      <Arrow from={HUB} to={OFFICE} head="none" tone="accent" dashed trim={[60, 45]} label="VPN" labelOffset={-18} labelSize="xs" show={s >= 4 && diagram} />
      {s === 4 && <Travel key="t1" path={[at(5), HUB, at(2)]} label="A→B" tone="accent" duration={2} delay={0.4} absorb />}
      {s === 4 && <Travel key="t2" path={[OFFICE, HUB, at(0)]} tone="accent" size="xs" duration={1.8} delay={1.6} absorb />}

      {/* step 5: segmentation */}
      {seg && <Travel key="ok" path={[at(4), HUB, at(0)]} tone="warning" size="xs" duration={2} delay={0.3} absorb />}
      {seg && <Travel key="no" path={[at(5), HUB]} until={0.8} tone="danger" size="xs" duration={1.2} delay={1.6} />}
      <Label x={HUB[0]} y={HUB[1] + 72} size="xs" tone="danger" weight={650} show={seg} delay={2.6}>no route: dropped</Label>
      <Box x={160} y={665} w={290} h={44} label="prod table: prod, shared" labelSize="xs" tone="success" fill="none" show={seg} />
      <Box x={160} y={715} w={290} h={44} label="dev table: dev, shared" labelSize="xs" tone="warning" fill="none" show={seg} />

      {/* trade-offs */}
      <Table
        x={60}
        y={180}
        columns={['', 'peering', 'Transit Gateway']}
        colW={[230, 300, 350]}
        rowH={62}
        rows={[
          ['links for n', 'n(n-1)/2', 'n attachments'],
          ['transitive', 'no', 'yes'],
          ['segmentation', 'by omission', 'route tables'],
          ['per-GB fee', 'none', 'yes, plus a hop'],
        ]}
        highlightCols={{ 1: 'muted', 2: 'accent' }}
        show={s >= 6}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={840} show={s >= 6} delay={0.4}>
        either way, address ranges must not overlap
      </Label>
      <Label x={500} y={630} size="md" wrap={860} show={s >= 7}>
        2–3 stable VPCs: peering. Many VPCs, accounts or on-prem links: a Transit Gateway.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From a mesh to a hub',
  steps: [
    { caption: 'Six VPCs: a shared-services VPC, three production and two development. They all need to talk to each other.', duration: 8000 },
    { caption: 'With **VPC peering**, each link joins exactly two VPCs and is **not transitive**, so every pair needs its own link: 15 peerings for 6 VPCs.', duration: 10500 },
    { caption: 'The count is n(n-1)/2. At 20 VPCs that is **190 peerings**, each needing route-table entries on both sides. Every new VPC means touching many others.', duration: 11000 },
    {
      caption: 'A **Transit Gateway** is a router AWS runs in the region. Each VPC connects to it once, an **attachment**. Six VPCs need six attachments; twenty need twenty.',
      duration: 12000,
      checkpoint: {
        prompt: 'If every VPC connects once to a central hub instead of to each other, how many connections do 20 VPCs need?',
        options: ['20', '190', '400'],
        answer: 0,
        explanation: 'Hub and spoke: one attachment per VPC. The hub routes between them.',
      },
    },
    { caption: 'Traffic from one VPC to another goes through the hub, so routing is **transitive**. The office attaches once with a VPN, or Direct Connect, and reaches every VPC.', duration: 11000 },
    { caption: 'Reachable is not the same as allowed. The hub has its own **route tables**: prod VPCs use one, dev VPCs another, both with routes to shared. A dev packet bound for prod finds no route and is dropped.', duration: 13500 },
    { caption: 'The price: the Transit Gateway charges per attachment and **per gigabyte** it processes, and adds a hop. Peering has no processing fee, so a heavy link between two VPCs can stay a peering.', duration: 12000 },
    { caption: 'The interview answer: peering is point-to-point and non-transitive, n(n-1)/2 links for n VPCs. A Transit Gateway is a hub where each VPC, VPN or Direct Connect attaches once, with route tables to segment environments, at a per-GB cost.', duration: 13000 },
  ],
  Scene,
});
