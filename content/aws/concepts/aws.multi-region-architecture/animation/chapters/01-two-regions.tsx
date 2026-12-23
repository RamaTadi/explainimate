'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users ink · Route 53 accent · app servers info · databases success
 *   replicated writes warning · failure, lost data and conflicts danger
 * Lag figures are typical, not guarantees.
 */

const R53: Point = [500, 195];
const UA: Point = [150, 195];
const UB: Point = [850, 195];
const A = 255;
const B = 745;
const APP_Y = 385;
const DB_Y = 565;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const passive = s >= 1 && s <= 4;
  const active = s >= 5 && s <= 6;
  const aDown = s === 3 || s === 4;
  const bServes = aDown || active;
  const bWriter = aDown || active;

  return (
    <>
      <SceneTitle sub={active ? 'active-active: both regions serve' : passive ? 'active-passive: one serves, one waits' : 'surviving a whole region'}>Multi-region designs</SceneTitle>

      <Swimlane x={30} y={275} w={450} h={420} title="region A" tone={aDown ? 'danger' : 'ink'} active={aDown} show={diagram} />
      <Swimlane x={520} y={275} w={450} h={420} title="region B" tone="ink" dim={passive && !aDown} show={diagram} />

      {/* users and Route 53 */}
      <NetNode kind="user" x={UA[0]} y={UA[1]} size={60} tone="ink" show={diagram && s >= 1} />
      <Label x={UA[0]} y={UA[1] - 48} size="xs" tone="muted" show={diagram && s >= 1}>{active ? 'users near A' : 'all users'}</Label>
      <NetNode kind="user" x={UB[0]} y={UB[1]} size={60} tone="ink" show={active} />
      <Label x={UB[0]} y={UB[1] - 48} size="xs" tone="muted" show={active}>users near B</Label>
      <NetNode kind="server" x={R53[0]} y={R53[1]} size={70} tone="accent" show={diagram && s >= 1} glow={s === 3} />
      <Label x={R53[0]} y={R53[1] - 54} size="xs" tone="accent" show={diagram && s >= 1}>
        {active ? 'Route 53: latency routing' : 'Route 53: failover routing'}
      </Label>

      {/* app servers */}
      <NetNode kind="server" x={A} y={APP_Y} size={84} label={aDown ? 'down' : 'app, full size'} tone={aDown ? 'danger' : 'info'} show={diagram} />
      <NetNode kind="server" x={B} y={APP_Y} size={aDown || active ? 84 : 60} label={aDown ? 'scaled up' : active ? 'app, full size' : 'app, small'} tone="info" show={diagram} glow={s === 3} />

      {/* databases */}
      <NetNode kind="db" x={A} y={DB_Y} size={80} label={aDown ? 'lost' : active ? 'writer' : 'writer'} tone={aDown ? 'danger' : 'success'} show={diagram} />
      <NetNode kind="db" x={B} y={DB_Y} size={80} label={bWriter ? 'writer' : 'read-only copy'} tone="success" show={diagram} glow={s === 3} />
      <Label x={A} y={DB_Y + 100} size="xs" tone="muted" mono show={diagram && s >= 1}>{active ? 'DynamoDB global table' : 'Aurora Global Database'}</Label>
      <Label x={B} y={DB_Y + 100} size="xs" tone="muted" mono show={diagram && s >= 1}>{active ? 'DynamoDB global table' : 'Aurora secondary'}</Label>

      {/* replication between regions */}
      <Arrow from={[A + 50, DB_Y]} to={[B - 50, DB_Y]} tone={aDown ? 'danger' : 'warning'} dashed head={active ? 'both' : 'end'} show={diagram && s >= 2 && !aDown} label={active ? 'both ways' : 'async, ~1 s behind'} labelSize="xs" />
      {s === 2 && [0, 1, 2].map((i) => <Travel key={`w${i}`} path={[[A + 50, DB_Y - 14], [B - 50, DB_Y - 14]]} label="write" tone="warning" delay={0.4 + i * 0.8} duration={1.1} absorb />)}

      {/* routing lines */}
      <Arrow from={[UA[0] + 34, UA[1]]} to={[R53[0] - 40, R53[1]]} tone="faint" head="none" show={diagram && s >= 1} />
      <Arrow from={[R53[0] - 30, R53[1] + 38]} to={[A + 30, APP_Y - 50]} tone={aDown ? 'danger' : 'accent'} dashed={aDown} show={diagram && s >= 1 && s !== 5 && s !== 6} />
      <Arrow from={[R53[0] + 30, R53[1] + 38]} to={[B - 30, APP_Y - 50]} tone="accent" show={diagram && bServes && !active} delay={s === 3 ? 1.2 : 0} />
      <Arrow from={[UA[0], UA[1] + 34]} to={[A - 20, APP_Y - 50]} tone="accent" show={active} />
      <Arrow from={[UB[0], UB[1] + 34]} to={[B + 20, APP_Y - 50]} tone="accent" show={active} />

      {/* failover and its cost */}
      <Label x={A} y={APP_Y + 100} size="sm" tone="danger" weight={650} show={aDown} delay={0.3}>
        health check fails
      </Label>
      {s === 4 && <Travel key="lost" path={[[A + 50, DB_Y - 14], [A + 120, DB_Y - 14]]} label="last writes" tone="danger" duration={0.8} delay={0.3} />}
      <Label x={500} y={725} size="sm" tone="danger" weight={650} wrap={900} show={s === 4} delay={1}>
        writes not yet copied are lost · RPO ≈ replication lag
      </Label>

      {/* active-active conflict */}
      {s === 6 && <Travel key="ca" path={[[A, APP_Y + 44], [A, DB_Y - 42]]} label="cart=2" tone="warning" duration={0.8} delay={0.3} absorb />}
      {s === 6 && <Travel key="cb" path={[[B, APP_Y + 44], [B, DB_Y - 42]]} label="cart=5" tone="warning" duration={0.8} delay={0.3} absorb />}
      <Box x={500} y={725} w={760} h={50} tone="danger" fill="soft" label="same item, both regions: last writer wins, one update lost" labelSize="xs" show={s === 6} delay={1.4} />

      {/* when it is worth it */}
      <Table
        x={50}
        y={170}
        columns={['go multi-region when…', 'and pay for…']}
        colW={[480, 420]}
        rowH={66}
        rows={[
          ['a region outage is unacceptable', 'about double the servers'],
          ['users worldwide need low latency', 'cross-region data transfer'],
          ['data must stay in a country', 'harder deploys and testing'],
        ]}
        highlightCols={{ 0: 'success', 1: 'danger' }}
        show={s >= 7}
      />
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s >= 7} delay={0.5}>
        otherwise, Multi-AZ in one region is usually enough
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two regions',
  steps: [
    {
      caption: 'Spreading an app over Availability Zones survives a data centre failing. But a whole **region** (a cluster of AZs in one area) can have an outage, and users on another continent are far away. A second region solves both, at a price.',
      duration: 12500,
    },
    {
      caption: '**Active-passive**: region A serves everyone. Region B holds a small copy of the app and a read-only copy of the database. **Route 53** (AWS DNS) uses **failover routing**: it answers with A while A\'s health check passes.',
      duration: 13500,
    },
    {
      caption: 'Every write in A is copied to B **asynchronously**: A confirms the write first and ships it a moment later. With Aurora Global Database, B is typically about a second behind.',
      duration: 11000,
    },
    {
      caption: 'Region A fails. Its health check fails, so Route 53 starts answering with B. B\'s database is promoted from read-only copy to writer, and B\'s servers scale up to full size.',
      duration: 13000,
    },
    {
      caption: 'Two costs remain. Writes A confirmed but had not yet copied are lost, so RPO equals the replication lag. And clients keep A\'s address until their cached DNS answer expires, which adds to RTO.',
      duration: 13500,
      checkpoint: {
        prompt: 'Replication from A to B is asynchronous. Region A fails suddenly. What happens to the last writes A had confirmed?',
        options: ['Nothing is lost; B has everything', 'The writes not yet copied to B are lost', 'B rejects all writes until A returns'],
        answer: 1,
        explanation: 'Asynchronous means A confirmed the writes before sending them. Whatever was still in flight when A died never reached B, so RPO is about the replication lag.',
      },
    },
    {
      caption: '**Active-active**: both regions run at full size and serve users. Route 53 **latency routing** sends each user to the nearer region. A **DynamoDB global table** accepts writes in both regions and copies them both ways.',
      duration: 13500,
    },
    {
      caption: 'The catch: two users change the same cart in both regions at once. Global tables keep the **last write** and silently drop the other. Avoid it by giving each user one home region for writes, or by designing writes that never overwrite.',
      duration: 14000,
    },
    {
      caption: 'Go multi-region when a region outage is unacceptable, when users worldwide need low latency, or when data must stay in a country. You pay for duplicate servers, cross-region transfer and harder operations, so most apps stop at Multi-AZ.',
      duration: 13500,
    },
    {
      caption: 'The interview answer: active-passive keeps a replicated standby and fails over with Route 53 health checks; active-active serves from both and must handle write conflicts. Cross-region replication is asynchronous, so RPO is never quite zero.',
      duration: 13000,
    },
  ],
  Scene,
});
