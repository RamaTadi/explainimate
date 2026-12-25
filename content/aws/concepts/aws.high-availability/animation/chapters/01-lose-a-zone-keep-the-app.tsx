'use client';
import { Arrow, BarChart, Box, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users ink · load balancer accent · web servers ink · database primary info · standby muted
 *   requests in flight warning · a failed AZ / outage danger · replacements success
 * Capacity numbers are computed: to survive losing 1 of k AZs, each AZ needs 1/(k-1) of the load.
 */

const USERS: [number, number] = [500, 175];
const LB: [number, number] = [500, 285];
const WEB_A = [150, 330];
const WEB_B = [670, 850];
const WEB_Y = 440;
const DB_Y = 600;
const DB_A: [number, number] = [240, DB_Y];
const DB_B: [number, number] = [760, DB_Y];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const single = s <= 1; // hook: everything in AZ a
  const aDown = s === 1 || s === 5;
  const spread = s >= 2 && s <= 5;
  const failover = s === 5;
  const diagram = s <= 5;
  const webTone = (az: 'a' | 'b'): Tone => (az === 'a' && aDown ? 'danger' : 'ink');
  const targets: [number, number][] = failover
    ? WEB_B.map((x) => [x, WEB_Y] as [number, number])
    : single
      ? WEB_A.map((x) => [x, WEB_Y] as [number, number])
      : [...WEB_A, ...WEB_B].map((x) => [x, WEB_Y] as [number, number]);

  return (
    <>
      <SceneTitle sub="every layer in at least two zones">High availability across AZs</SceneTitle>

      <Swimlane x={30} y={345} w={450} h={340} title="AZ a" tone={aDown ? 'danger' : 'muted'} dim={aDown} active={false} show={diagram} />
      <Swimlane x={520} y={345} w={450} h={340} title="AZ b" tone="muted" dim={single} show={diagram} />

      <NetNode kind="user" x={USERS[0]} y={USERS[1]} size={60} label="users" show={diagram} />
      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={76} tone="accent" show={diagram} />
      <Label x={LB[0] + 140} y={LB[1]} size="xs" tone="accent" show={diagram}>
        load balancer
      </Label>
      <Arrow from={[USERS[0], USERS[1] + 58]} to={[LB[0], LB[1] - 42]} tone="muted" show={diagram} />

      {/* web servers */}
      {WEB_A.map((x, i) => (
        <NetNode key={`wa${i}`} kind="server" x={x} y={WEB_Y} size={66} tone={webTone('a')} label="web" show={diagram} />
      ))}
      {WEB_B.map((x, i) => (
        <NetNode key={`wb${i}`} kind="server" x={x} y={WEB_Y} size={66} label="web" show={spread} delay={s === 2 ? 0.4 + i * 0.2 : 0} />
      ))}
      {WEB_B.map((x, i) => (
        <NetNode key={`wr${i}`} kind="server" x={x + 72} y={WEB_Y - 10} size={44} tone="success" glow show={failover} delay={3.6 + i * 0.3} />
      ))}
      <Label x={830} y={378} size="xs" tone="success" show={failover} delay={4}>
        + replacements
      </Label>

      {/* databases */}
      <NetNode kind="db" x={DB_A[0]} y={DB_A[1]} size={74} tone={aDown ? 'danger' : 'info'} label="primary" show={diagram} />
      <NetNode kind="db" x={DB_B[0]} y={DB_B[1]} size={74} tone={failover ? 'info' : 'muted'} label={failover ? 'new primary' : 'standby'} glow={failover} show={spread} delay={failover ? 2.2 : s === 2 ? 1 : 0} />
      <Arrow from={[DB_A[0] + 50, DB_Y]} to={[DB_B[0] - 50, DB_Y]} tone="info" label="every write copied" show={s >= 2 && s <= 4} delay={s === 2 ? 1.4 : 0} />

      {/* requests */}
      {(s === 0 || s === 3 || failover) &&
        [0, 1, 2, 3, 4, 5].map((k) => {
          const t = targets[k % targets.length]!;
          return <Travel key={`r${s}-${k}`} path={[[USERS[0], USERS[1] + 50], [LB[0], LB[1]], [t[0], t[1] - 40]]} size="xs" tone="warning" absorb delay={(failover ? 1.2 : 0.4) + k * 0.45} duration={1.6} />;
        })}

      <Label x={500} y={715} size="sm" tone="danger" show={s === 1} delay={0.6}>
        AZ a loses power: everything is down, users get errors
      </Label>
      <Label x={500} y={715} size="sm" tone="danger" show={s === 4} delay={0.6}>
        AZ a is about to lose power…
      </Label>
      <Label x={255} y={535} size="xs" tone="danger" show={failover} delay={0.6}>
        health checks fail: no traffic
      </Label>
      <Label x={500} y={715} size="sm" tone="success" show={failover} delay={4.6}>
        users see at most a short pause while the database fails over
      </Label>

      {/* capacity math */}
      <BarChart
        x={170}
        y={210}
        w={660}
        h={360}
        max={220}
        format={(v) => `${v}%`}
        yLabel="capacity you must run (load = 100%)"
        bars={[
          { label: '2 AZs: 100% each', value: 200, tone: 'danger' },
          { label: '3 AZs: 50% each', value: 150, tone: 'success' },
        ]}
        show={s === 6}
      />
      <Label x={500} y={680} size="sm" show={s === 6} delay={1.2} wrap={860}>
        after losing one AZ, the rest must carry everything
      </Label>

      <Box x={500} y={435} w={960} h={590} fill="surface" tone="accent" show={s === 7} />
      <Label x={500} y={435} size="md" wrap={800} show={s === 7} delay={0.2}>
        No layer in only one AZ: load balancer in each, Auto Scaling across them, Multi-AZ database, stateless servers. Health checks route around a dead AZ, the database fails over, and spare capacity carries the load.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Lose a zone, keep the app',
  steps: [
    { caption: 'A small app: a load balancer, two web servers and a database, all in **one Availability Zone** (AZ), a single data centre in the region. It works fine.', duration: 9500 },
    { caption: 'Then AZ a loses power. Every layer was inside it, so the whole app is down. Any layer that lives in only one AZ is a **single point of failure**.', duration: 10500 },
    { caption: 'The fix: run **every layer in at least two AZs**. The load balancer gets a node in each, the Auto Scaling group spreads web servers across both, and a **Multi-AZ** database keeps a standby in AZ b that receives every write as it happens.', duration: 14000 },
    { caption: 'Normally requests are spread over all four web servers, and writes go to the primary database in AZ a. The servers keep no user data on themselves, so any of them can answer.', duration: 11000 },
    {
      caption: 'Now the same power cut hits AZ a.',
      duration: 6500,
      checkpoint: {
        prompt: 'AZ a, holding half the web servers and the primary database, goes dark. What do users see?',
        options: ['A full outage until AZ a returns', 'At most a short pause, then normal service', 'Only reads work, writes fail forever'],
        answer: 1,
        explanation: 'Health checks move traffic to AZ b, the standby database is promoted, and Auto Scaling replaces the lost servers. Only the database failover causes a brief pause.',
      },
    },
    { caption: 'Health checks fail in AZ a, so the load balancer sends **all** traffic to AZ b. The standby database is promoted to **primary** and its address now points there. Auto Scaling launches replacement servers in AZ b.', duration: 15000 },
    { caption: 'The part people forget: **spare capacity**. After losing one AZ the rest must carry everything. With two AZs each must handle 100% of the load, so you run 200%. With three AZs each needs 50%, so 150%.', duration: 13500 },
    { caption: 'The interview answer: run every layer in at least two AZs, with stateless servers. When an AZ fails, health checks route around it, the database fails over, Auto Scaling replaces capacity, and you sized each AZ to carry the load alone.', duration: 13500 },
  ],
  Scene,
});
