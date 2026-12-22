'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   servers ink · scale up (vertical) info · scale out (horizontal) success · load balancer muted
 *   requests in flight warning · ceiling and failures danger
 * Capacity and cost levels are illustrative (cost grows faster than capacity for big machines).
 */

const V_X = 255;
const V_Y = 430;
const H_XS = [600, 685, 770, 855, 940].map((x) => x - 25);
const H_Y = 440;
const LB: [number, number] = [745, 240];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 6;
  const vSize = c.pick<number>({ 0: 100, 1: 150, 2: 200 });
  const vCap = c.pick<number>({ 0: 0.2, 1: 0.4, 2: 0.8 });
  const vCost = c.pick<number>({ 0: 0.1, 1: 0.3, 2: 1 });
  const vFailed = s === 5;
  const nH = c.pick<number>({ 0: 0, 4: 5 });
  const hDead = s === 5 ? 2 : -1;
  const hCap = nH / 5;

  return (
    <>
      <SceneTitle sub="scale up a machine, or scale out to many">Vertical vs horizontal</SceneTitle>

      {/* vertical lane */}
      <Swimlane x={40} y={150} w={430} h={570} title="vertical: a bigger machine" tone="info" active={s >= 1 && s <= 3} dim={s === 4 || s === 6} show={lanes} />
      <Arrow from={[70, 300]} to={[440, 300]} head="none" dashed tone="danger" show={lanes && s >= 3} />
      <Label x={255} y={278} size="xs" tone="danger" show={lanes && s >= 3}>
        the biggest machine you can buy
      </Label>
      <NetNode kind="server" x={V_X} y={V_Y} size={vSize} tone={vFailed ? 'danger' : 'ink'} glow={s === 1 || s === 2 || vFailed} show={lanes} />
      <Label x={V_X} y={V_Y + vSize / 2 + 28} size="xs" tone="info" show={s === 1 || s === 2} delay={0.6}>
        {s === 1 ? 'more CPU, more memory' : 'even more'}
      </Label>
      <Label x={V_X} y={V_Y + vSize / 2 + 28} size="xs" tone="danger" show={vFailed} delay={0.3}>
        it fails: everything is down
      </Label>
      <Meter x={70} y={640} w={370} value={vCap} tone="info" label="capacity" duration={1.6} show={lanes} />
      <Meter x={70} y={695} w={370} value={vCost} tone="warning" label="cost" duration={1.6} show={lanes} />

      {/* horizontal lane */}
      <Swimlane x={530} y={150} w={430} h={570} title="horizontal: more machines" tone="success" active={s >= 4} show={lanes && s >= 4} />
      <Box x={LB[0]} y={LB[1]} w={220} h={56} label="load balancer" labelSize="sm" tone="muted" fill="soft" show={lanes && s >= 4} delay={0.2} />
      {H_XS.map((x, i) => (
        <Arrow key={`a${i}`} from={[LB[0], LB[1] + 28]} to={[x, H_Y - 40]} tone={i === hDead ? 'danger' : 'muted'} dashed={i === hDead} show={lanes && i < nH} delay={0.4 + i * 0.25} />
      ))}
      {H_XS.map((x, i) => (
        <NetNode key={`h${i}`} kind="server" x={x} y={H_Y} size={70} tone={i === hDead ? 'danger' : 'ink'} glow={s === 5 && i !== hDead} show={lanes && i < nH} delay={0.4 + i * 0.25} />
      ))}
      {s === 4 &&
        H_XS.map((x, i) => <Travel key={`r${i}`} path={[[LB[0], LB[1] + 30], [x, H_Y - 40]]} size="xs" tone="warning" absorb delay={2 + i * 0.3} duration={0.9} />)}
      {s === 5 &&
        H_XS.filter((_, i) => i !== hDead).map((x, i) => <Travel key={`f${i}`} path={[[LB[0], LB[1] + 30], [x, H_Y - 40]]} size="xs" tone="warning" absorb delay={1.2 + i * 0.3} duration={0.9} />)}
      <Label x={745} y={540} size="xs" tone="success" show={s === 5} delay={1}>
        one dies, four keep serving
      </Label>
      <Label x={745} y={540} size="xs" tone="muted" wrap={400} show={s === 6} delay={0.3}>
        needs: a load balancer, stateless servers, more to run
      </Label>
      <Meter x={560} y={640} w={370} value={hCap} tone="success" label="capacity" duration={1.6} show={lanes && s >= 4} />
      <Meter x={560} y={695} w={370} value={hCap / 2} tone="warning" label="cost" duration={1.6} show={lanes && s >= 4} />

      {/* step 7: comparison */}
      <Table
        x={60}
        y={180}
        columns={['', 'vertical (up)', 'horizontal (out)']}
        colW={[220, 320, 340]}
        rowH={68}
        rows={[
          ['how', 'bigger machine', 'more machines'],
          ['limit', 'biggest box', 'add more boxes'],
          ['one failure', 'all down', 'others serve'],
          ['complexity', 'low', 'balancer, stateless'],
          ['use', 'first, while cheap', 'web tier, big scale'],
        ]}
        highlightRows={{ 2: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={420} size="md" wrap={820} show={s === 8} delay={0.2}>
        Scale up first: simple but limited. Scale out for big load and resilience, at the cost of a balancer and stateless servers.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Bigger or more',
  steps: [
    { caption: 'One server is running out of room: it cannot keep up with the load. You need more capacity. There are two basic ways to get it.', duration: 9000 },
    { caption: '**Vertical scaling**, or scaling up: move to a bigger machine with more CPU and memory. Nothing in the code changes. Capacity goes up, and so does the bill.', duration: 11000 },
    { caption: 'Scale up again. Capacity doubles, but near the top end big machines cost much more per unit of capacity. (Levels shown are illustrative.)', duration: 10000 },
    { caption: 'And there is a **ceiling**: the biggest machine anyone sells. Once you reach it, scaling up is over.', duration: 9000 },
    { caption: '**Horizontal scaling**, or scaling out: run copies of the app on several ordinary servers. A **load balancer** receives each request and forwards it to one of them. Need more? Add another server.', duration: 12500 },
    {
      caption: 'Now a machine fails. On the left, the one big server is **everything**, so the whole site is down. On the right, one of five servers dies and the other four keep serving.',
      duration: 12500,
      checkpoint: {
        prompt: 'One server crashes. What happens on each side?',
        options: ['Both sides keep running', 'Vertical: all down. Horizontal: the others keep serving', 'Both sides go fully down'],
        answer: 1,
        explanation: 'A single big machine is a single point of failure. With several equal servers, the load balancer simply stops sending requests to the dead one.',
      },
    },
    { caption: 'Scaling out has a price: you need a load balancer, the servers must be **stateless** (no user data kept only in one server\'s memory), and there are more machines to deploy and watch.', duration: 12000 },
    { caption: 'Side by side: vertical is simple but limited and fragile; horizontal is nearly unlimited and survives failures, but adds moving parts. Teams scale up first, then scale out.', duration: 11000 },
    { caption: 'The interview answer: a bigger machine works for a while, but it has a ceiling, gets pricey and is still one point of failure. Adding machines scales much further and survives failures, if you add a load balancer and keep servers stateless.', duration: 12500 },
  ],
  Scene,
});
