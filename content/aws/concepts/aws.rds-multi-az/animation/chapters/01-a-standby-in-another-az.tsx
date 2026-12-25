'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   primary success · standby info (turns success when promoted) · the app and its endpoint ink
 *   writes in flight warning · failure danger · the "committed" acknowledgement success
 * Timings are illustrative.
 */

const APP: Point = [500, 180];
const EP: Point = [500, 270];
const PRI: Point = [270, 490];
const STB: Point = [730, 490];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 7;
  const standby = s >= 1 && diagram;
  const down = s >= 4 && diagram;
  const promoted = s >= 5 && diagram;
  const target = promoted ? STB : PRI;

  return (
    <>
      <SceneTitle sub="a synchronous standby that takes over">RDS Multi-AZ</SceneTitle>

      <Swimlane x={100} y={340} w={340} h={330} title="AZ a" tone={down ? 'danger' : 'success'} dim={down} show={diagram} />
      <Swimlane x={560} y={340} w={340} h={330} title="AZ b" tone={promoted ? 'success' : 'info'} active={s === 5} dim={s === 0} show={diagram} />

      <NetNode kind="client" x={APP[0]} y={APP[1]} size={64} tone="ink" show={diagram} />
      <Label x={APP[0] + 50} y={APP[1]} size="sm" anchor="start" show={diagram}>app</Label>
      <Box x={EP[0]} y={EP[1]} w={420} h={44} label="orders.abc123…rds.amazonaws.com" mono labelSize="xs" tone="ink" fill="surface" glow={s === 5} glowTone="success" show={diagram} />
      <Arrow from={[APP[0], APP[1] + 34]} to={[EP[0], EP[1] - 22]} tone="ink" show={diagram} />
      <Arrow from={[EP[0] + (promoted ? 120 : -120), EP[1] + 22]} to={[target[0], target[1] - 60]} tone="success" show={diagram && !(s === 4)} />
      <Arrow from={[EP[0] - 120, EP[1] + 22]} to={[PRI[0], PRI[1] - 60]} tone="danger" dashed show={s === 4} />
      <Label x={EP[0] + 230} y={EP[1] + 50} size="xs" tone="success" anchor="start" show={s === 5} delay={1}>DNS now → standby</Label>

      <NetNode kind="db" x={PRI[0]} y={PRI[1]} size={100} label={down ? 'failed' : 'primary'} tone={down ? 'danger' : 'success'} glow={s === 4} show={diagram} />
      <NetNode kind="db" x={STB[0]} y={STB[1]} size={100} label={promoted ? 'new primary' : 'standby'} tone={promoted ? 'success' : 'info'} glow={s === 1 || s === 5} show={standby} />
      <Label x={500} y={710} size="sm" tone="danger" show={s === 0} delay={0.4} wrap={800}>one instance, one AZ: a single point of failure</Label>

      {/* step 2: a synchronous write */}
      <Arrow from={[PRI[0] + 55, PRI[1]]} to={[STB[0] - 55, STB[1]]} tone="info" label="sync copy" labelSize="xs" show={standby && !down} />
      {s === 2 && <Travel key="w1" path={[[APP[0], APP[1] + 34], [EP[0] - 120, EP[1] + 22], [PRI[0], PRI[1] - 60]]} label="INSERT" tone="warning" duration={1.6} delay={0.2} absorb />}
      {s === 2 && <Travel key="w2" path={[[PRI[0] + 55, PRI[1]], [STB[0] - 55, STB[1]]]} label="copy" tone="warning" duration={1.2} delay={2} absorb />}
      {s === 2 && <Travel key="w3" path={[[STB[0] - 55, STB[1] + 25], [PRI[0] + 55, PRI[1] + 25]]} label="ok" tone="info" size="xs" duration={1.2} delay={3.4} absorb />}
      <Label x={APP[0] - 60} y={APP[1]} size="sm" tone="success" weight={650} anchor="end" show={s === 2} delay={4.8}>committed ✓</Label>

      {/* step 3: the standby serves no reads */}
      <Arrow from={[APP[0] + 30, APP[1] + 30]} to={[STB[0] - 20, STB[1] - 60]} tone="danger" dashed bend={0.15} show={s === 3} />
      <Label x={STB[0]} y={STB[1] + 110} size="xs" tone="danger" show={s === 3} delay={0.4}>no reads: it only waits</Label>

      {/* failure */}
      <Label x={PRI[0]} y={PRI[1] + 110} size="sm" tone="danger" weight={650} show={s === 4} delay={0.3}>AZ a fails</Label>
      <Label x={PRI[0]} y={PRI[1] + 110} size="xs" tone="muted" show={s >= 5 && diagram}>out of service</Label>
      <Label x={STB[0]} y={STB[1] + 110} size="xs" tone="success" show={s === 5} delay={0.6}>about 1–2 minutes</Label>
      {s === 6 && <Travel key="re" path={[[APP[0], APP[1] + 34], [EP[0] + 120, EP[1] + 22], [STB[0], STB[1] - 60]]} label="reconnect" tone="warning" duration={1.6} delay={0.3} absorb />}
      <Label x={STB[0]} y={STB[1] + 110} size="xs" tone="success" show={s === 6} delay={1}>every committed write is here</Label>
      <Label x={PRI[0]} y={PRI[1] + 140} size="xs" tone="muted" show={s >= 6 && diagram} delay={s === 6 ? 1.6 : 0}>RDS builds a fresh standby</Label>
      <Label x={500} y={710} size="sm" tone="warning" wrap={860} show={s === 7}>
        for availability, not read scaling · writes wait for a second AZ · about double the cost
      </Label>

      <Label x={500} y={400} size="md" wrap={860} show={s >= 8}>
        Synchronous standby in another AZ; on failure RDS promotes it and repoints the same endpoint name, losing no committed data.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A standby in another AZ',
  steps: [
    { caption: 'An RDS database runs on one instance in **AZ a**. The app reaches it through an **endpoint**, a hostname that DNS turns into the instance\'s address. If AZ a fails, the database is down.', duration: 10500 },
    { caption: 'Turn on **Multi-AZ**. RDS starts a second instance, the **standby**, in AZ b. The app still only talks to the **primary**.', duration: 9000 },
    { caption: 'A write arrives. The primary stores it, copies it to the standby and waits for its "ok". Only then is the app told "committed". This is **synchronous replication**: both copies are always identical.', duration: 13000 },
    { caption: 'The standby serves **no queries**. It exists only to take over. Multi-AZ gives availability, not extra read capacity.', duration: 9000 },
    { caption: 'AZ a loses power. The primary is gone, and the endpoint still points at it, so the app\'s connections fail.', duration: 8500 },
    {
      caption: 'RDS detects the failure, **promotes** the standby to primary and changes the endpoint\'s DNS record to point at it. The name never changes. This usually takes a minute or two.',
      duration: 12000,
      checkpoint: {
        prompt: 'The primary has failed. What does RDS do so the app can keep working without a config change?',
        options: ['Gives the standby a new endpoint name to deploy', 'Promotes the standby and points the same endpoint name at it', 'Restores last night\'s backup'],
        answer: 1,
        explanation: 'Failover is a DNS flip: the endpoint name stays the same and now resolves to the promoted standby.',
      },
    },
    { caption: 'The app reconnects to the same name. No committed write is lost, because the standby had every one. RDS then builds a fresh standby. Apps must retry and reconnect, not hold one connection forever.', duration: 12000 },
    { caption: 'Keep the limits in mind: Multi-AZ is for availability, not read scaling; each write waits for a second AZ; and you pay for a second instance.', duration: 9500 },
    { caption: 'The interview answer: Multi-AZ keeps a synchronous standby in another AZ. On failure RDS promotes it and flips the endpoint\'s DNS, in a minute or two, with no committed data lost. For more reads, use read replicas instead.', duration: 12000 },
  ],
  Scene,
});
