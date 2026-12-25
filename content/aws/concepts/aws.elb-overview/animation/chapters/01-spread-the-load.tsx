'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users ink · load balancer accent · instances info · AZ lanes muted ink
 *   requests in flight warning · overloaded / failed danger · healthy success
 * CPU loads and instance sizes are illustrative.
 */

const U: Point = [100, 420];
const LB: Point = [360, 420];
const ONE: Point = [760, 420];
const SERVERS = [
  { k: 'a1', x: 700, y: 290, az: 'a' },
  { k: 'a2', x: 870, y: 290, az: 'a' },
  { k: 'b1', x: 780, y: 590, az: 'b' },
];
const toOne: Point[] = [[U[0] + 40, U[1]], [ONE[0] - 60, ONE[1]]];
const toLb: Point[] = [[U[0] + 40, U[1]], [LB[0] - 50, LB[1]]];
const lbTo = (x: number, y: number): Point[] => [[LB[0] + 50, LB[1]], [x - 44, y]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const single = s <= 2;
  const out = s >= 3 && s <= 5;
  const big = s >= 1 && single;
  const cpu = c.pick({ 0: 0.95, 1: 0.5, 2: 0.98 });
  const down = s === 4 || s === 5;

  return (
    <>
      <SceneTitle sub={s === 0 ? 'one instance, growing traffic' : s <= 2 ? 'scale up: a bigger instance' : s <= 5 ? 'scale out: more instances behind ELB' : 'up vs out'}>Elastic Load Balancing</SceneTitle>

      <NetNode kind="user" x={U[0]} y={U[1]} size={76} label="users" show={s <= 5} />

      {/* steps 0-2: one instance */}
      <NetNode key={big ? 'big' : 'small'} kind="server" x={ONE[0]} y={ONE[1]} size={big ? 130 : 96} label={big ? 'bigger instance' : 'one instance'} sub={s === 2 ? 'largest size' : undefined} tone={cpu > 0.9 ? 'danger' : 'info'} show={single} delay={s === 1 ? 0.8 : 0} />
      <Meter x={ONE[0] - 120} y={ONE[1] + 180} w={240} value={single ? cpu : 0} tone={cpu > 0.9 ? 'danger' : 'success'} label="CPU (illustrative)" duration={1.4} delay={s === 1 ? 1.2 : 0.4} show={single} />
      {single && [0, 1, 2, 3].map((i) => <Travel key={`r${s}-${i}`} path={toOne} label="req" delay={0.3 + i * 0.35} duration={1.4} absorb />)}
      <Label x={430} y={250} size="sm" tone="danger" wrap={420} show={s === 1} delay={0.2}>
        resize = stop, change size, start: downtime
      </Label>
      <Label x={430} y={250} size="sm" tone="danger" wrap={420} show={s === 2} delay={1.2}>
        no bigger size left, and still one machine that can fail
      </Label>

      {/* steps 3-5: load balancer + instances in two AZs */}
      <Swimlane x={610} y={170} w={360} h={250} title="AZ a" tone="ink" show={out} />
      <Swimlane x={610} y={460} w={360} h={250} title="AZ b" tone="ink" show={out} />
      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={100} label="load balancer" sub="app-lb….elb.amazonaws.com" tone="accent" show={out} glow={s === 3} />
      {SERVERS.map((sv) => {
        const dead = down && sv.k === 'a2';
        return (
          <g key={sv.k}>
            <NetNode kind="server" x={sv.x} y={sv.y} size={84} tone={dead ? 'danger' : 'info'} show={out} />
            <Box x={sv.x} y={sv.y + 70} w={130} h={30} label={dead ? 'health ✗' : 'health ✓'} labelSize="xs" tone={dead ? 'danger' : 'success'} fill="soft" show={out && s >= 4} delay={dead && s === 4 ? 0.5 : 0} />
          </g>
        );
      })}
      {s === 3 &&
        [0, 1, 2, 3, 4, 5].map((i) => {
          const sv = SERVERS[i % 3]!;
          return <Travel key={`o3-${i}`} path={[...toLb, ...lbTo(sv.x, sv.y)]} label="req" delay={0.3 + i * 0.45} duration={1.8} absorb />;
        })}
      {s === 4 && SERVERS.map((sv, i) => <Travel key={`hc-${sv.k}`} path={lbTo(sv.x, sv.y)} label="/health" w={110} tone="success" delay={0.2 + i * 0.2} duration={1} absorb />)}
      {s === 5 &&
        [0, 1, 2, 3].map((i) => {
          const sv = SERVERS[i % 2 === 0 ? 0 : 2]!;
          return <Travel key={`o5-${i}`} path={[...toLb, ...lbTo(sv.x, sv.y)]} label="req" delay={0.3 + i * 0.5} duration={1.8} absorb />;
        })}
      <Label x={LB[0]} y={LB[1] + 170} size="sm" tone="muted" wrap={300} show={s === 3} delay={1}>
        users only see this one name
      </Label>
      <Label x={LB[0]} y={LB[1] + 170} size="sm" tone="success" wrap={300} show={s === 5} delay={0.6}>
        traffic only to healthy targets
      </Label>

      {/* step 6+: comparison */}
      <Table
        x={50}
        y={190}
        columns={['', 'scale up', 'scale out + ELB']}
        colW={[230, 320, 350]}
        rowH={70}
        rows={[
          ['how', 'bigger instance', 'more instances'],
          ['ceiling', 'largest size', 'practically none'],
          ['downtime to grow', 'stop and start', 'none'],
          ['one failure', 'site down', 'share of capacity'],
          ['app must be', 'anything', 'stateless'],
        ]}
        highlightCols={{ 2: 'success' }}
        show={s >= 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Spread the load',
  steps: [
    { caption: 'Your app runs on **one** EC2 instance. Traffic grows, and its CPU climbs towards 100%: requests start to slow down and fail.', duration: 9000 },
    { caption: '**Scale up** (vertical scaling): move to a **bigger** instance. CPU drops, with no code changes. But resizing means stopping and starting the instance: downtime.', duration: 10500 },
    { caption: 'Traffic keeps growing. Eventually you reach the **largest size**, and it is still **one** machine: if it fails, the whole site is down.', duration: 9500 },
    { caption: '**Scale out** (horizontal scaling): run **several** instances across two **Availability Zones**, behind an **Elastic Load Balancer**. Users call one DNS name; the load balancer spreads requests across all the instances.', duration: 12500 },
    { caption: 'The load balancer sends **health checks**, small test requests such as `GET /health`, to every instance. One instance in AZ a stops answering and fails its check.', duration: 10000 },
    {
      caption: 'The load balancer stops sending it traffic. The other instances carry on; users notice nothing. When it passes again, it is put back.',
      duration: 9500,
      checkpoint: {
        prompt: 'One instance fails its health check. What does the load balancer do with new requests?',
        options: ['Keeps round-robin to all three', 'Sends them only to the healthy instances', 'Stops serving until someone fixes it'],
        answer: 1,
        explanation: 'Unhealthy targets are taken out of rotation, so requests go only to instances that pass their health checks.',
      },
    },
    { caption: 'Scale up vs scale out: out has no ceiling, no resize downtime and no single point of failure. The price: instances must be **stateless**, keeping sessions in a shared store so any instance can serve any request.', duration: 12500 },
    { caption: 'The interview answer: **ELB** is a managed load balancer with one DNS name that spreads requests across healthy targets in several AZs. It enables **scaling out**, which beats scaling up, as long as instances are stateless.', duration: 11500 },
  ],
  Scene,
});
