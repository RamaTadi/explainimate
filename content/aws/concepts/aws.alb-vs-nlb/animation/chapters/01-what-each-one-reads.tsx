'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   clients ink · ALB accent · NLB info · GLB and its appliances success
 *   requests / connections in flight warning · what the balancer can read is shown in its own tone
 */

const A = 265; // ALB lane centre
const N = 735; // NLB lane centre
const CLIENT_Y = 275;
const LB_Y = 420;
const TGT_Y = 580;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 4;
  const albOn = s >= 1 && lanes;
  const nlbOn = s >= 3 && lanes;
  const glb = s === 5;
  const table = s >= 6;

  return (
    <>
      <SceneTitle sub="how much of the traffic does it read?">ALB vs NLB vs GLB</SceneTitle>

      <Swimlane x={30} y={150} w={460} h={540} title="ALB · layer 7" sub="reads the HTTP request" tone="accent" active={s >= 1 && s <= 2} dim={s === 3} show={lanes} />
      <Swimlane x={510} y={150} w={460} h={540} title="NLB · layer 4" sub="reads only IP and port" tone="info" active={s >= 3} dim={s <= 2} show={lanes} />

      {/* clients */}
      <NetNode kind="client" x={A} y={CLIENT_Y} size={70} label="browser" show={lanes} />
      <NetNode kind="client" x={N} y={CLIENT_Y} size={70} label="game client" show={lanes} />

      {/* balancers */}
      <NetNode kind="lb" x={A} y={LB_Y} size={90} label="ALB" tone="accent" glow={s === 1} show={albOn} />
      <NetNode kind="lb" x={N} y={LB_Y} size={90} label="NLB" tone="info" glow={s === 4} show={nlbOn} />

      {/* what the ALB reads */}
      <Box x={A} y={LB_Y + 110} w={300} h={56} label="GET /api/orders" mono labelSize="sm" tone="accent" fill="soft" show={s === 1} delay={1.6} />
      <Label x={A} y={LB_Y + 165} size="xs" tone="accent" show={s === 1} delay={2} wrap={380}>
        it opens the request and reads the path
      </Label>

      {/* ALB targets by rule */}
      <NetNode kind="server" x={150} y={TGT_Y} size={70} label="/api/*" sub="API servers" show={s >= 2 && lanes} />
      <NetNode kind="server" x={380} y={TGT_Y} size={70} label="/img/*" sub="image servers" show={s >= 2 && lanes} />
      <Arrow from={[A - 20, LB_Y + 45]} to={[165, TGT_Y - 45]} tone="muted" show={s >= 2 && lanes} />
      <Arrow from={[A + 20, LB_Y + 45]} to={[365, TGT_Y - 45]} tone="muted" show={s >= 2 && lanes} />
      <Arrow from={[A, CLIENT_Y + 62]} to={[A, LB_Y - 50]} tone="muted" show={albOn} />

      {s === 1 && <Travel key="r1" path={[[A, CLIENT_Y + 62], [A, LB_Y - 50]]} label="request" size="xs" tone="warning" absorb duration={1.2} />}
      {s === 2 && (
        <>
          <Travel key="r2a" path={[[A, CLIENT_Y + 62], [A, LB_Y], [165, TGT_Y - 45]]} label="/api/orders" size="xs" tone="warning" absorb delay={0.3} duration={2} />
          <Travel key="r2b" path={[[A, CLIENT_Y + 62], [A, LB_Y], [365, TGT_Y - 45]]} label="/img/cat.png" size="xs" tone="warning" absorb delay={1.8} duration={2} />
        </>
      )}

      {/* NLB: a raw connection, by port */}
      <NetNode kind="server" x={620} y={TGT_Y} size={70} label="game server" show={s >= 4 && lanes} />
      <NetNode kind="server" x={850} y={TGT_Y} size={70} label="game server" show={s >= 4 && lanes} />
      <Arrow from={[N, CLIENT_Y + 62]} to={[N, LB_Y - 50]} tone="muted" show={nlbOn} />
      <Arrow from={[N - 20, LB_Y + 45]} to={[635, TGT_Y - 45]} tone="muted" show={s >= 4 && lanes} />
      <Arrow from={[N + 20, LB_Y + 45]} to={[835, TGT_Y - 45]} tone="muted" dashed show={s >= 4 && lanes} />
      <Box x={N} y={LB_Y + 110} w={360} h={56} label="TCP · port 7000 · ???" mono labelSize="sm" tone="info" fill="soft" show={s === 3} delay={1.4} />
      {s === 3 && <Travel key="c3" path={[[N, CLIENT_Y + 62], [N, LB_Y - 50]]} label="bytes" size="xs" tone="warning" absorb duration={1.2} />}
      {s === 4 && <Travel key="c4" path={[[N, CLIENT_Y + 62], [N, LB_Y], [635, TGT_Y - 45]]} label="connection" size="xs" tone="warning" glow duration={1.4} />}
      <Label x={N} y={715} size="xs" tone="info" show={s === 4} delay={1.4} wrap={400}>
        passed on whole · fast · fixed IP
      </Label>

      {/* GLB: traffic through a fleet of appliances */}
      <NetNode kind="cloud" x={130} y={400} size={90} label="internet" show={glb} />
      <NetNode kind="lb" x={380} y={400} size={90} label="GLB" tone="success" glow show={glb} delay={0.3} />
      {[260, 400, 540].map((y, i) => (
        <Box key={`fw${i}`} x={640} y={y} w={170} h={64} label="firewall" labelSize="sm" tone="success" fill="soft" show={glb} delay={0.6 + i * 0.2} />
      ))}
      <NetNode kind="server" x={880} y={400} size={80} label="your app" show={glb} delay={0.8} />
      <Arrow from={[180, 400]} to={[330, 400]} tone="muted" show={glb} />
      {[260, 400, 540].map((y, i) => (
        <Arrow key={`ga${i}`} from={[430, 400]} to={[553, y]} tone="muted" show={glb} delay={0.6} />
      ))}
      {[260, 400, 540].map((y, i) => (
        <Arrow key={`gb${i}`} from={[727, y]} to={[835, 400]} tone="muted" show={glb} delay={0.8} />
      ))}
      {glb && <Travel key="g1" path={[[180, 400], [380, 400], [640, 260], [835, 400]]} label="packet" size="xs" tone="warning" delay={1.4} duration={3.5} />}
      <Label x={500} y={640} size="sm" tone="success" show={glb} delay={1} wrap={820}>
        every packet is checked by one firewall in the fleet, then continues
      </Label>

      <Table
        x={30}
        y={200}
        colW={[160, 260, 260, 260]}
        rowH={70}
        columns={['', 'ALB', 'NLB', 'GLB']}
        rows={[
          ['layer', '7 · HTTP', '4 · TCP/UDP', '3 · packets'],
          ['reads', 'path, host', 'IP and port', 'whole packets'],
          ['best for', 'web apps, APIs', 'speed, static IP', 'firewall fleets'],
        ]}
        highlightCols={{ 1: 'accent', 2: 'info', 3: 'success' }}
        show={table}
      />
      <Label x={500} y={560} size="md" wrap={880} show={s === 7} delay={0.2}>
        Need to read the request? ALB. Need raw speed, any protocol or a fixed IP? NLB. Inspecting traffic with appliances? GLB.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'What each one reads',
  steps: [
    { caption: 'AWS has three load balancers. They differ in **how much of the traffic they read** before deciding where to send it. Start with a browser loading a web shop.', duration: 9000 },
    { caption: 'An **ALB** (Application Load Balancer) works at layer 7, the application layer. It understands HTTP, so it opens each request and reads its path: `GET /api/orders`.', duration: 11000 },
    { caption: 'Because it can read the path, you give it **rules**: `/api/*` goes to the API servers, `/img/*` to the image servers. One address, routed by content.', duration: 11000 },
    {
      caption: 'Now a game client opens a raw TCP connection on port 7000. The **NLB** (Network Load Balancer) works at layer 4, the transport layer.',
      duration: 10000,
      checkpoint: {
        prompt: 'The NLB sees only IP addresses and ports. Can it send /api traffic and /img traffic to different servers?',
        options: ['Yes, it reads the URL like the ALB', 'No, it never looks inside the connection', 'Only for HTTPS'],
        answer: 1,
        explanation: 'Layer 4 means addresses and ports only. The NLB cannot see a URL, so it cannot route on one.',
      },
    },
    { caption: 'The NLB never looks inside. It picks a server and passes the **whole connection** on unchanged. Inspecting nothing makes it very fast, it can keep a **fixed IP**, and the server sees the client\'s real IP.', duration: 13000 },
    { caption: 'The **GLB** (Gateway Load Balancer) is for a different job: it sends every packet through one of a fleet of firewall appliances, then on to your app, spreading work across the fleet.', duration: 11500 },
    { caption: 'Side by side: the ALB reads the most and decides the smartest; the NLB reads the least and is the fastest; the GLB serves security appliances.', duration: 10000 },
    { caption: 'The interview answer: an ALB works at layer 7 and routes HTTP by path, host or header; an NLB works at layer 4 and forwards raw TCP or UDP fast, with a static IP; a GLB chains traffic through appliances.', duration: 12500 },
  ],
  Scene,
});
