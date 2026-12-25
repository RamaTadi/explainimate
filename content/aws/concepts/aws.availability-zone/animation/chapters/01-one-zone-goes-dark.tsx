'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the Region info · AZs ink · your app servers accent · load balancer success
 *   requests in flight warning · failure danger
 */

const AZ = [
  { k: 'a', name: 'ap-south-1a', x: 340 },
  { k: 'b', name: 'ap-south-1b', x: 590 },
  { k: 'c', name: 'ap-south-1c', x: 840 },
];
const AZ_Y = 500;
const USERS: Point = [90, 240];
const LB: Point = [590, 240];
const SRV_Y = 470;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const overview = s <= 6;
  const failed = (k: string) => k === 'a' && (s === 3 || s === 5);
  const servers = c.pick<string[]>({ 0: [], 2: ['a'], 4: ['a', 'b', 'c'] });
  const lb = s === 4 || s === 5;

  return (
    <>
      <SceneTitle sub={s <= 1 ? 'zooming into one Region' : s <= 3 ? 'an app in one zone' : s <= 5 ? 'the same app in three zones' : s === 6 ? 'what zones do not cover' : 'the interview answer'}>
        Availability Zones
      </SceneTitle>

      <Swimlane x={200} y={150} w={770} h={510} title="Region ap-south-1 (Mumbai)" tone="info" show={overview} />

      {AZ.map((z, i) => (
        <g key={z.k}>
          <Box
            x={z.x}
            y={AZ_Y}
            w={220}
            h={250}
            tone={failed(z.k) ? 'danger' : 'ink'}
            fill={failed(z.k) ? 'soft' : 'surface'}
            dashed={failed(z.k)}
            tag={z.name}
            show={overview}
            delay={s === 0 ? 0.4 + i * 0.3 : 0}
          />
          <Label x={z.x} y={AZ_Y + 100} size="xs" tone={failed(z.k) ? 'danger' : 'faint'} show={overview} delay={s === 0 ? 0.6 + i * 0.3 : 0}>
            {failed(z.k) ? 'power cut: dark' : 'own power, network'}
          </Label>
          <NetNode
            key={`srv-${z.k}-${servers.includes(z.k)}`}
            kind="server"
            x={z.x}
            y={SRV_Y}
            size={80}
            label={servers.includes(z.k) ? 'app' : 'data centre'}
            tone={failed(z.k) ? 'danger' : servers.includes(z.k) ? 'accent' : 'muted'}
            show={overview}
            delay={s === 0 ? 0.6 + i * 0.3 : 0}
          />
        </g>
      ))}

      {/* step 1: kilometres apart, fast links */}
      {[0, 1].map((i) => (
        <Arrow key={`link-${i}`} from={[AZ[i]!.x + 112, AZ_Y - 40]} to={[AZ[i + 1]!.x - 112, AZ_Y - 40]} head="both" tone="info" show={s === 1} delay={0.5 + i * 0.3} />
      ))}
      <Label x={590} y={680} size="sm" tone="info" wrap={740} show={s === 1} delay={1}>
        kilometres apart, joined by fast private links
      </Label>

      {/* users */}
      <NetNode kind="user" x={USERS[0]} y={USERS[1]} size={70} label="users" tone="ink" show={s >= 2 && overview} />

      {/* step 2-3: single AZ */}
      {s === 2 && <Travel key="r2" path={[[USERS[0] + 38, USERS[1]], [AZ[0]!.x, USERS[1]], [AZ[0]!.x, SRV_Y - 46]]} label="request" delay={0.3} duration={1.4} absorb />}
      {s === 3 && <Travel key="r3" path={[[USERS[0] + 38, USERS[1]], [AZ[0]!.x, USERS[1]], [AZ[0]!.x, SRV_Y - 46]]} label="request" delay={0.6} duration={1.4} until={0.55} />}
      <Label x={700} y={300} size="md" weight={650} tone="danger" show={s === 3} delay={2}>
        app down
      </Label>
      <Label x={590} y={690} size="sm" tone="danger" show={s === 3} delay={2.2}>
        one zone was a single point of failure
      </Label>

      {/* step 4-5: load balancer across AZs */}
      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={70} label="load balancer" tone="success" show={lb} glow={s === 5} />
      <Arrow from={[USERS[0] + 38, USERS[1]]} to={[LB[0] - 40, LB[1]]} tone="faint" show={lb} />
      {AZ.map((z) => (
        <Arrow key={`lb-${z.k}`} from={[LB[0], LB[1] + 40]} to={[z.x, SRV_Y - 46]} tone={s === 5 && z.k === 'a' ? 'danger' : 'faint'} dashed={s === 5 && z.k === 'a'} show={lb} />
      ))}
      {s === 4 &&
        AZ.map((z, i) => <Travel key={`r4-${z.k}`} path={[[USERS[0] + 38, USERS[1]], [LB[0] - 40, LB[1]], [LB[0], LB[1] + 40], [z.x, SRV_Y - 46]]} label="req" delay={0.4 + i * 0.6} duration={2} absorb />)}
      {s === 5 &&
        [AZ[1]!, AZ[2]!, AZ[1]!].map((z, i) => <Travel key={`r5-${i}`} path={[[USERS[0] + 38, USERS[1]], [LB[0] - 40, LB[1]], [LB[0], LB[1] + 40], [z.x, SRV_Y - 46]]} label="req" delay={1 + i * 0.6} duration={2} absorb />)}
      <Label x={590} y={690} size="sm" tone="success" show={s === 5} delay={2.6}>
        users notice nothing: b and c carry the traffic
      </Label>

      {/* step 6: limits */}
      <Box x={585} y={405} w={790} h={530} tone="danger" dashed fill="none" show={s === 6} delay={0.4} />
      <Label x={585} y={700} size="sm" tone="danger" wrap={760} show={s === 6} delay={0.8}>
        a whole-Region outage takes every AZ with it: that needs a second Region
      </Label>

      {/* step 7: summary */}
      <Box x={500} y={300} w={760} h={90} tone="accent" fill="soft" label="spread across 2+ AZs" sub="survives one zone failing" show={s >= 7} />
      <Box x={500} y={430} w={760} h={90} tone="info" fill="soft" label="second Region" sub="survives a whole-Region outage, costs more" show={s >= 7} delay={0.3} />
      <Box x={500} y={560} w={760} h={90} tone="ink" fill="surface" label="edge locations" sub="small sites near users for caching and DNS, not for your servers" show={s >= 7} delay={0.6} />
    </>
  );
}

export default defineChapter({
  title: 'One zone goes dark',
  steps: [
    { caption: 'Zoom into one Region, Mumbai. Inside are several **Availability Zones** (AZs), here `ap-south-1a`, `1b` and `1c`. Each AZ is one or more data centres with its own power, cooling and network.', duration: 11000 },
    { caption: 'The AZs are **kilometres apart**, so a fire, flood or power cut usually hits only one. They are joined by fast private links, so copying data between them takes milliseconds.', duration: 10500 },
    { caption: 'You run your app on one server in `ap-south-1a`. Every user request goes there.', duration: 7500 },
    { caption: 'A **power cut** takes `ap-south-1a` dark. The only server is gone, so the app is down. A single AZ was a **single point of failure**.', duration: 9500 },
    { caption: 'Now run a copy of the app in **each** AZ. A **load balancer** in front receives every request and passes it to a healthy server, spreading the traffic.', duration: 10000 },
    {
      caption: '`ap-south-1a` fails again. The load balancer stops sending traffic there; the servers in `1b` and `1c` keep answering. Users notice nothing.',
      duration: 11000,
      checkpoint: {
        prompt: 'The app now runs in all three AZs behind a load balancer. If `ap-south-1a` loses power again, what do users see?',
        options: ['The app goes down, as before', 'Nothing: the other AZs keep serving', 'Every request becomes slower forever'],
        answer: 1,
        explanation: 'The load balancer sends traffic only to healthy servers, so `1b` and `1c` carry the load while `1a` is dark.',
      },
    },
    { caption: 'The limit: every AZ of a Region sits in the same area. A rare whole-Region outage takes all of them down. Surviving that needs a **second Region**, which costs more.', duration: 10000 },
    { caption: 'The interview answer: an AZ is one or more isolated data centres in a Region with independent power and network. Spread across two or more AZs to survive one failing. **Edge locations** are different: small sites near users for caching and DNS.', duration: 12500 },
  ],
  Scene,
});
