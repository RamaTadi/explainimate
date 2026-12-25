'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   Regions info · the Region you pick accent · users ink
 *   requests in flight warning · a broken rule danger
 * The map is a sketch, not to scale. Latencies are illustrative.
 */

const REGIONS = [
  { k: 'use1', code: 'us-east-1', name: 'N. Virginia', at: [220, 290] as Point, eu: false },
  { k: 'sae1', code: 'sa-east-1', name: 'São Paulo', at: [300, 520] as Point, eu: false },
  { k: 'euw1', code: 'eu-west-1', name: 'Ireland', at: [420, 220] as Point, eu: true },
  { k: 'euc1', code: 'eu-central-1', name: 'Frankfurt', at: [620, 300] as Point, eu: true },
  { k: 'aps1', code: 'ap-south-1', name: 'Mumbai', at: [740, 470] as Point, eu: false },
  { k: 'apse2', code: 'ap-southeast-2', name: 'Sydney', at: [880, 630] as Point, eu: false },
];
const USER: Point = [900, 290];
const FAR: Point[] = [[USER[0] - 34, USER[1] - 20], [700, 168], [300, 168], [228, 270]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = s <= 4;
  const pick = c.pick<string | null>({ 0: null, 1: 'aps1', 3: 'euc1', 4: null });

  return (
    <>
      <SceneTitle sub={s === 3 ? 'rule 1: where may the data live?' : s === 2 ? 'rule 2: where are the users?' : 'separate areas, each with its own data centres'}>
        AWS Regions
      </SceneTitle>
      <Label x={60} y={728} size="xs" tone="faint" anchor="start" show={map && s !== 2}>
        sketch, not to scale
      </Label>

      {REGIONS.map((r, i) => {
        const chosen = pick === r.k;
        const ruledOut = s === 3 && !r.eu;
        return (
          <g key={r.k}>
            <Box
              x={r.at[0]}
              y={r.at[1]}
              w={34}
              h={34}
              radius={17}
              tone={ruledOut ? 'danger' : chosen ? 'accent' : 'info'}
              fill="soft"
              glow={chosen}
              glowTone="accent"
              show={map}
              delay={s === 0 ? 0.3 + i * 0.35 : 0}
              from="scale"
            />
            <Label x={r.at[0]} y={r.at[1] + 38} size="xs" mono tone={ruledOut ? 'faint' : chosen ? 'accent' : 'muted'} show={map} delay={s === 0 ? 0.4 + i * 0.35 : 0}>
              {r.code}
            </Label>
            <Label x={r.at[0]} y={r.at[1] + 62} size="xs" tone="faint" show={map} delay={s === 0 ? 0.4 + i * 0.35 : 0}>
              {r.name}
            </Label>
          </g>
        );
      })}

      {/* step 1: your app lives in one Region */}
      <Box x={740} y={490} w={180} h={160} tone="accent" dashed fill="none" show={s === 1} delay={0.3} />
      <Label x={740} y={390} size="sm" tone="accent" weight={650} show={s === 1} delay={0.6}>
        your app + data
      </Label>
      <Label x={330} y={680} size="sm" tone="muted" wrap={600} show={s === 1} delay={1.2}>
        stays in ap-south-1 unless you copy it
      </Label>

      {/* step 2: latency */}
      <NetNode kind="user" x={USER[0]} y={USER[1]} size={64} label="users in India" tone="ink" show={s === 2} />
      {s === 2 && <Travel key="near" path={[[USER[0] - 20, USER[1] + 34], [758, 454]]} label="req" delay={0.4} duration={0.5} absorb />}
      {s === 2 && <Travel key="far" path={FAR} label="req" delay={0.4} duration={2.4} absorb />}
      {FAR.slice(1).map((p, i) => (
        <Arrow key={`far-${i}`} from={FAR[i]!} to={p} tone="faint" dashed head="none" show={s === 2} />
      ))}
      <Meter x={60} y={640} w={300} value={s === 2 ? 0.12 : 0} tone="success" label="to Mumbai (illustrative)" duration={0.5} delay={0.4} show={s === 2} />
      <Meter x={60} y={712} w={300} value={s === 2 ? 0.85 : 0} tone="warning" label="to N. Virginia (illustrative)" duration={2.4} delay={0.4} show={s === 2} />

      {/* step 3: law */}
      <Box x={530} y={280} w={370} h={220} tone="accent" dashed fill="none" show={s === 3} delay={0.2} />
      <Label x={520} y={148} size="sm" tone="accent" weight={650} show={s === 3} delay={0.4}>
        EU data must stay in the EU
      </Label>
      <Label x={330} y={680} size="sm" tone="danger" wrap={600} show={s === 3} delay={1}>
        non-EU Regions are ruled out, however close
      </Label>

      {/* step 5+: the four questions */}
      <Table
        x={60}
        y={170}
        columns={['ask, in order', 'the question']}
        colW={[260, 620]}
        rowH={66}
        rows={[
          ['1. law', 'must the data stay in a country or area?'],
          ['2. latency', 'where are most of the users?'],
          ['3. services', 'does this Region offer what I need?'],
          ['4. cost', 'prices differ a little by Region'],
        ]}
        highlightRows={{ 0: 'accent' }}
        show={s >= 5}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s >= 5} delay={0.6}>
        start with one Region near most users that meets the law
      </Label>

      {/* step 4: isolation */}
      {REGIONS.map((r, i) => (
        <Box key={`iso-${r.k}`} x={r.at[0]} y={r.at[1] + 22} w={190} h={110} tone="info" dashed fill="none" show={s === 4} delay={0.2 + i * 0.15} />
      ))}
      <Label x={330} y={680} size="sm" tone="muted" wrap={600} show={s === 4} delay={0.6}>
        each Region has its own power, network and services: a failure stays inside one Region
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pick a place in the world',
  steps: [
    { caption: 'AWS runs data centres in many parts of the world. Each area is a **Region**, with a code such as `ap-south-1` (Mumbai) or `eu-central-1` (Frankfurt).', duration: 9500 },
    { caption: 'When you create a server or database, you **choose a Region** first. Your app and its data live there, and stay there unless you copy them yourself.', duration: 9500 },
    { caption: '**Latency** is the delay before a reply arrives. A user in India gets a quick reply from Mumbai; the same request to N. Virginia crosses the world and waits much longer.', duration: 10000 },
    {
      caption: 'A German bank must keep EU customers\' data inside the EU. That **law** rules out every non-EU Region before latency is even considered; Frankfurt fits.',
      duration: 10000,
      checkpoint: {
        prompt: 'The bank\'s data must stay in the EU, and most users are in Germany. Which Region?',
        options: ['ap-south-1 (Mumbai)', 'eu-central-1 (Frankfurt)', 'us-east-1 (N. Virginia)'],
        answer: 1,
        explanation: 'The law is a hard rule, so only EU Regions qualify; of those, Frankfurt is closest to German users.',
      },
    },
    { caption: 'Regions are **isolated** from each other: each has its own power, network and copy of the services, so a failure in one should not spread to the others.', duration: 9000 },
    { caption: 'So choose in this order: **law** (where data may live), **latency** (where users are), **services** (some reach a Region later) and **cost** (prices differ a little).', duration: 10000 },
    { caption: 'The interview answer: a Region is a separate geographic area with its own cluster of AWS data centres, isolated from the others. Pick it by data-residency law first, then latency, services and cost.', duration: 11000 },
  ],
  Scene,
});
