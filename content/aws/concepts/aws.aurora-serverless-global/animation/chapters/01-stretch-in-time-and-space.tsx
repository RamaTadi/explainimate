'use client';
import { Arrow, Box, Label, LineChart, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   load ink · serverless capacity accent · a fixed instance size muted · wasted or failing danger
 *   primary region success · secondary region info · writes warning · reads accent
 * Load curves, capacities and delays are illustrative.
 */

const LOAD: [number, number][] = [[0, 3], [3, 2], [6, 4], [8, 10], [10, 22], [12, 26], [13, 14], [15, 12], [18, 28], [20, 16], [22, 6], [24, 3]];
// capacity follows load with a little headroom, clamped to min 2 / max 32 ACU
const CAP: [number, number][] = LOAD.map(([h, v]) => [h, Math.min(32, Math.max(2, v + 2))]);
const FIXED: [number, number][] = [[0, 28], [24, 28]];

const PRI: Point = [250, 400];
const SEC: Point = [750, 400];
const USERS: Point = [750, 660];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chart = s <= 3;
  const global = s >= 4 && s <= 7;
  const sec = s >= 5 && global;
  const outage = s === 7;

  return (
    <>
      <SceneTitle sub="capacity over time · data across regions">Aurora Serverless and Global</SceneTitle>

      {/* ---------- Serverless ---------- */}
      <LineChart
        x={110}
        y={200}
        w={620}
        h={320}
        xDomain={[0, 24]}
        yDomain={[0, 32]}
        xLabel="hour of day"
        yLabel="database capacity needed (ACU)"
        series={[
          { id: 'load', points: LOAD, tone: 'ink', label: 'load' },
          ...(s === 0 || s === 3 ? [{ id: 'fixed', points: FIXED, tone: 'muted' as const, label: 'fixed size', dashed: true }] : []),
          ...(s >= 1 && s <= 2 ? [{ id: 'cap', points: CAP, tone: 'accent' as const, label: 'serverless' }] : []),
        ]}
        show={chart}
      />
      <Label x={420} y={600} size="sm" tone="danger" wrap={700} show={s === 0} delay={0.8}>
        fixed size: idle and paid for most of the day, or swamped at the peak
      </Label>
      <Label x={420} y={590} size="sm" tone="accent" wrap={720} show={s === 1} delay={0.8}>
        capacity follows load within seconds, between a min and max you set
      </Label>
      <Label x={420} y={590} size="sm" tone="accent" wrap={720} show={s === 2}>
        billed per second for capacity used · connections stay open while it scales
      </Label>
      <Label x={420} y={640} size="xs" tone="muted" show={s === 2} delay={0.6}>
        ACU = Aurora capacity unit: a slice of memory with matching CPU
      </Label>
      <Label x={420} y={590} size="sm" tone="warning" wrap={720} show={s === 3}>
        steady high load all day? a fixed instance is usually cheaper
      </Label>

      {/* ---------- Global Database ---------- */}
      <Box x={PRI[0]} y={PRI[1]} w={320} h={300} tone={outage ? 'danger' : 'success'} fill={outage ? 'soft' : 'none'} dashed tag="primary region (e.g. US)" show={global} />
      <NetNode kind="server" x={PRI[0]} y={PRI[1] - 60} size={76} label={outage ? 'region down' : 'writer'} tone={outage ? 'danger' : 'success'} show={global} />
      <Box x={PRI[0]} y={PRI[1] + 90} w={200} h={48} label="storage" labelSize="xs" tone={outage ? 'danger' : 'success'} fill="soft" show={global} />

      <Box x={SEC[0]} y={SEC[1]} w={320} h={300} tone={outage ? 'success' : 'info'} fill="none" dashed tag="secondary region (e.g. Europe)" show={sec} />
      <NetNode kind="server" x={SEC[0]} y={SEC[1] - 60} size={76} label={outage ? 'promoted: writer' : 'read-only'} tone={outage ? 'success' : 'info'} glow={outage} show={sec} />
      <Box x={SEC[0]} y={SEC[1] + 90} w={200} h={48} label="storage" labelSize="xs" tone={outage ? 'success' : 'info'} fill="soft" show={sec} />
      <Arrow from={[PRI[0] + 100, PRI[1] + 90]} to={[SEC[0] - 100, SEC[1] + 90]} tone="info" dashed={outage} show={sec} />
      <Label x={500} y={PRI[1] + 45} size="xs" tone="info" wrap={160} show={sec}>storage copy, usually under 1 s</Label>
      {s === 5 && [0, 1, 2].map((k) => <Travel key={`rep${k}`} path={[[PRI[0] + 100, PRI[1] + 90], [SEC[0] - 100, SEC[1] + 90]]} tone="info" size="xs" duration={0.9} delay={0.4 + k * 0.6} absorb />)}

      <NetNode kind="user" x={USERS[0]} y={USERS[1]} size={60} label="users in Europe" tone="ink" show={global} />
      {/* step 4: far reads */}
      <Arrow from={[USERS[0] - 35, USERS[1] - 10]} to={[PRI[0] + 40, PRI[1] - 30]} tone="danger" dashed bend={0.1} show={s === 4} />
      {s === 4 && <Travel key="far" path={[[USERS[0] - 35, USERS[1] - 10], [PRI[0] + 40, PRI[1] - 30]]} label="read" tone="accent" duration={2.6} delay={0.3} absorb />}
      <Label x={520} y={600} size="xs" tone="danger" show={s === 4} delay={1}>every query crosses an ocean</Label>

      {/* step 6: local reads, remote writes */}
      {s === 6 && <Travel key="near" path={[[USERS[0], USERS[1] - 32], [SEC[0], SEC[1] - 20]]} label="read" tone="accent" duration={0.8} delay={0.3} absorb />}
      {s === 6 && <Travel key="wr" path={[[USERS[0] - 35, USERS[1] - 10], [PRI[0] + 40, PRI[1] - 30]]} label="write" tone="warning" duration={2.4} delay={1.4} absorb />}
      <Label x={SEC[0] + 100} y={USERS[1]} size="xs" tone="accent" anchor="start" show={s === 6} delay={0.6}>reads: local</Label>
      <Label x={450} y={620} size="xs" tone="warning" show={s === 6} delay={2}>writes: to the primary region</Label>

      {/* step 7: regional failover */}
      <Label x={PRI[0]} y={PRI[1] + 180} size="xs" tone="danger" show={outage} delay={0.3}>last moment of writes may be lost</Label>
      <Label x={SEC[0]} y={SEC[1] + 180} size="xs" tone="success" show={outage} delay={0.8}>promote: takes writes within minutes</Label>

      <Label x={500} y={290} size="md" wrap={860} show={s >= 8}>Serverless: capacity follows load, billed per second.</Label>
      <Label x={500} y={460} size="md" wrap={860} show={s >= 8} delay={0.5}>Global Database: storage copied to other regions in under a second, for local reads and regional disaster recovery.</Label>
    </>
  );
}

export default defineChapter({
  title: 'Stretch in time and in space',
  steps: [
    { caption: 'An app\'s database load swings through the day. A **fixed-size** instance must be sized for the peak, so most of the day you pay for idle capacity, or you size it smaller and get swamped at the peak.', duration: 12000 },
    { caption: '**Aurora Serverless** lets capacity follow the load. You set a minimum and a maximum, and Aurora adds or removes capacity within seconds as demand changes.', duration: 10500 },
    { caption: 'Capacity is counted in **ACUs** (Aurora capacity units: memory with matching CPU), billed per second. Connections stay open while it scales. Good for spiky, unpredictable or mostly idle databases.', duration: 12000 },
    { caption: 'It is not always cheaper. For steady, high load all day, a fixed instance usually costs less. A cluster can mix both: say a fixed writer and serverless readers.', duration: 10000 },
    { caption: 'A different problem: the database lives in one region, here the US. Users in Europe wait for every query to cross the ocean and back.', duration: 9500 },
    { caption: '**Aurora Global Database** adds a **secondary region**. Aurora copies changes at the storage layer, not through the database engine, so the copy is usually **less than a second** behind.', duration: 12000 },
    { caption: 'European users now read from the nearby secondary, which is fast. Writes still travel to the primary region: one writer region, many reader regions.', duration: 10000 },
    {
      caption: 'The whole primary region fails. You **promote** the secondary to take writes, typically within minutes. The copy was asynchronous, so the last moment of writes, usually under a second, may be lost. A planned switchover loses nothing.',
      duration: 13500,
      checkpoint: {
        prompt: 'The primary region goes down completely. What can you do with Aurora Global Database?',
        options: ['Nothing until the region recovers', 'Promote the secondary region to accept writes', 'Write to both regions at once'],
        answer: 1,
        explanation: 'A secondary region can be promoted to a read-write cluster in minutes; at most the last moment of unreplicated writes is lost.',
      },
    },
    { caption: 'The interview answer: Aurora Serverless scales capacity automatically between a min and max and bills per second, for spiky load. Aurora Global Database copies storage to other regions in under a second, for local reads and fast regional disaster recovery.', duration: 13000 },
  ],
  Scene,
});
