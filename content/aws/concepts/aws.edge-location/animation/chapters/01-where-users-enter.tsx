'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   Regions info · AZs muted · edge locations accent · users ink
 *   requests warning · the AWS global network info (bold) · a cache hit success
 * The map is a sketch, not to scale.
 */

const REGIONS: { k: string; name: string; at: Point }[] = [
  { k: 'use1', name: 'N. Virginia', at: [200, 300] },
  { k: 'sae1', name: 'São Paulo', at: [290, 560] },
  { k: 'euc1', name: 'Frankfurt', at: [520, 250] },
  { k: 'aps1', name: 'Mumbai', at: [690, 400] },
];
const EDGES: Point[] = [
  [120, 230], [300, 210], [150, 400], [360, 340], [250, 470], [360, 620], [430, 190], [600, 190], [470, 330],
  [600, 330], [560, 470], [780, 300], [640, 520], [790, 480], [880, 400], [720, 600], [930, 560], [840, 640],
];
const SYD_EDGE: Point = [840, 640];
const U: Point = [930, 680];
const ORIGIN: Point = REGIONS[0]!.at;
const BACKBONE: Point[] = [SYD_EDGE, [720, 600], [560, 470], [360, 340], ORIGIN];
const AZ_OFF: Point[] = [[-26, -22], [26, -22], [0, 24]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = s <= 4;
  const az = s >= 1 && map;
  const edges = s >= 2 && map;
  const trip = s === 3 || s === 4;

  return (
    <>
      <SceneTitle sub={s === 0 ? 'level 1: Regions' : s === 1 ? 'level 2: AZs inside each Region' : s === 2 ? 'level 3: edge locations near users' : s <= 4 ? 'a user in Sydney, an app in N. Virginia' : 'what runs where'}>
        Edge locations
      </SceneTitle>
      <Label x={60} y={728} size="xs" tone="faint" anchor="start" show={map}>
        sketch, not to scale
      </Label>

      {REGIONS.map((r, i) => (
        <g key={r.k}>
          <Box x={r.at[0]} y={r.at[1]} w={110} h={110} radius={55} tone="info" fill="soft" show={map} delay={s === 0 ? 0.3 + i * 0.3 : 0} from="scale" glow={s === 4 && i === 0} glowTone="info" />
          <Label x={r.at[0]} y={r.at[1] + 74} size="xs" tone="info" show={map} delay={s === 0 ? 0.4 + i * 0.3 : 0}>
            {r.name}
          </Label>
          {AZ_OFF.map((o, j) => (
            <Box key={`az-${j}`} x={r.at[0] + o[0]} y={r.at[1] + o[1]} w={30} h={30} radius={6} tone="muted" fill="surface" show={az} delay={s === 1 ? 0.3 + i * 0.2 + j * 0.1 : 0} from="scale" />
          ))}
        </g>
      ))}
      <Label x={940} y={150} size="sm" tone="muted" anchor="end" show={s === 1} delay={1.2}>
        each small box is an AZ
      </Label>

      {EDGES.map((e, i) => (
        <Box key={`e-${i}`} x={e[0]} y={e[1]} w={16} h={16} radius={8} tone="accent" fill="solid" show={edges} delay={s === 2 ? 0.2 + i * 0.08 : 0} from="scale" glow={trip && i === EDGES.length - 1} />
      ))}
      <Label x={940} y={150} size="sm" tone="accent" anchor="end" show={s === 2} delay={1.8}>
        many more edges than Regions
      </Label>

      {/* steps 3-4: the Sydney user */}
      <NetNode kind="user" x={U[0]} y={U[1]} size={56} tone="ink" show={trip} />
      <Label x={990} y={735} size="xs" tone="ink" anchor="end" show={trip}>
        Sydney user
      </Label>
      {s === 3 && <Travel key="h-q" path={[[U[0] - 30, U[1] - 8], [SYD_EDGE[0] + 10, SYD_EDGE[1]]]} label="logo.png?" delay={0.3} duration={0.8} absorb />}
      {s === 3 && <Travel key="h-a" path={[[SYD_EDGE[0] + 10, SYD_EDGE[1] + 8], [U[0] - 30, U[1] + 4]]} label="hit" tone="success" delay={1.3} duration={0.8} absorb />}
      <Label x={500} y={140} size="sm" tone="success" show={s === 3} delay={1.6}>
        answered by the nearby edge: a short trip
      </Label>

      {BACKBONE.slice(1).map((p, i) => (
        <Arrow key={`bb-${i}`} from={BACKBONE[i]!} to={p} tone="info" width="bold" head="none" show={s === 4} delay={0.3 + i * 0.15} />
      ))}
      {s === 4 && <Travel key="m-q" path={[[U[0] - 30, U[1] - 8], SYD_EDGE]} label="new.png?" delay={0.3} duration={0.5} absorb />}
      {s === 4 && <Travel key="m-bb" path={BACKBONE} label="miss: fetch" delay={1} duration={2.2} absorb />}
      {s === 4 && <Travel key="m-back" path={[...BACKBONE].reverse()} label="new.png" tone="info" delay={3.4} duration={2.2} absorb />}
      <Label x={500} y={140} size="sm" tone="info" show={s === 4} delay={0.8}>
        a miss rides AWS's private global network, not the public internet
      </Label>

      {/* step 5+: what runs where */}
      <Table
        x={60}
        y={170}
        columns={['level', 'how many', 'what runs there']}
        colW={[280, 220, 380]}
        rowH={70}
        rows={[
          ['Region', 'a few dozen', 'all your resources'],
          ['Availability Zone', 'several each', 'your servers, databases'],
          ['edge location', 'hundreds', 'caches, DNS, front doors'],
        ]}
        highlightRows={{ 2: 'accent' }}
        show={s >= 5}
      />
      <Label x={500} y={520} size="sm" tone="danger" wrap={860} show={s === 5} delay={0.6}>
        You cannot launch an EC2 server in an edge location.
      </Label>
      <Label x={500} y={580} size="sm" tone="muted" wrap={860} show={s >= 5} delay={0.9}>
        CloudFront caches and Route 53 answers DNS from edge locations.
      </Label>
      <Label x={500} y={660} size="md" tone="ink" weight={650} show={s >= 6}>
        Regions and AZs: where the app lives. Edges: where users enter.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Where users enter',
  steps: [
    { caption: 'Level one: **Regions**, a few dozen geographic areas around the world. Your resources are created in a Region.', duration: 7500 },
    { caption: 'Level two: inside each Region, several **Availability Zones** (AZs), each one or more isolated data centres. This is where your servers actually run.', duration: 9000 },
    { caption: 'Level three: **edge locations**, hundreds of small sites in cities close to users. There are far more of them than Regions.', duration: 8500 },
    { caption: 'Your app runs in N. Virginia. A user in Sydney asks for `logo.png`. With **CloudFront**, AWS\'s network of caches, the request goes to the nearby Sydney edge, which already has a copy: a **cache hit**, answered from close by.', duration: 12000 },
    { caption: 'A file the edge does not have yet is a **miss**. The edge fetches it from the Region over AWS\'s private **global network**, fibre joining every edge and Region, instead of hopping across the public internet. It keeps a copy for the next user.', duration: 13000 },
    {
      caption: 'Edge locations run caches (CloudFront), DNS answers (**Route 53**, which turns names into addresses) and front doors onto the AWS network. They do **not** run your servers.',
      duration: 10500,
      checkpoint: {
        prompt: 'Can you launch an EC2 server in an edge location to be closer to Sydney users?',
        options: ['Yes, any edge location', 'No: servers run in Availability Zones inside Regions', 'Only for cached content'],
        answer: 1,
        explanation: 'Edge locations host caching, DNS and entry points. Your servers always live in an AZ of some Region.',
      },
    },
    { caption: 'The interview answer: Regions are geographic areas, AZs are isolated data centres inside them where your resources run, and edge locations are hundreds of small sites near users for caching and DNS, joined by AWS\'s private global network.', duration: 12000 },
  ],
  Scene,
});
