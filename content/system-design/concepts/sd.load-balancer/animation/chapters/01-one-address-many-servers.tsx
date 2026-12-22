'use client';
import { Arrow, Label, Meter, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users info · load balancer accent · servers ink · standby balancer success
 *   requests in flight warning · health-check pings muted · a dead server / overload danger
 * Load levels are illustrative.
 */

const USERS_X = 90;
const USERS_Y = [260, 400, 540];
const LB: [number, number] = [340, 400];
const LB2: [number, number] = [340, 600];
const SRV_X = 640;
const SRV_Y = [180, 320, 460, 600];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const hasLb = s >= 1 && diagram;
  const nSrv = s >= 3 ? 4 : 3;
  const dead = s >= 4 && diagram ? 1 : -1;
  const lbDown = s === 5;
  const healthy = Array.from({ length: nSrv }, (_, i) => i).filter((i) => i !== dead);
  const srvTone = (i: number): Tone => (i === dead ? 'danger' : s === 0 && i === 0 ? 'danger' : 'ink');
  const entry: [number, number] = lbDown ? LB2 : LB;

  // load per server
  const loadOf = (i: number) => {
    if (s === 0) return i === 0 ? 0.95 : 0.05;
    if (i >= nSrv || i === dead) return 0;
    return s >= 3 ? 0.45 : 0.6;
  };

  return (
    <>
      <SceneTitle sub="one address in front, many servers behind">Load balancer</SceneTitle>

      {USERS_Y.map((y, i) => (
        <NetNode key={`u${i}`} kind="user" x={USERS_X} y={y} size={70} tone="info" label={i === 2 ? 'users' : undefined} show={diagram} />
      ))}

      {/* step 0: no balancer, everyone uses the one address they know */}
      {USERS_Y.map((y, i) => (
        <Arrow key={`d${i}`} from={[USERS_X + 40, y]} to={[SRV_X - 45, SRV_Y[0]!]} tone="danger" show={s === 0} />
      ))}

      {/* the balancer(s) */}
      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={100} label="load balancer" sub="shop.example" tone={lbDown ? 'danger' : 'accent'} glow={s === 1 || lbDown} show={hasLb} />
      <NetNode kind="lb" x={LB2[0]} y={LB2[1]} size={80} label="standby: now active" tone="success" glow show={lbDown} delay={1} />
      {USERS_Y.map((y, i) => (
        <Arrow key={`ul${i}`} from={[USERS_X + 40, y]} to={[entry[0] - 55, entry[1]]} tone="muted" show={hasLb} />
      ))}
      {SRV_Y.map((y, i) => (
        <Arrow key={`ls${i}`} from={[entry[0] + 55, entry[1]]} to={[SRV_X - 45, y]} tone={i === dead ? 'danger' : 'muted'} dashed={i === dead} show={hasLb && i < nSrv && !(i === dead && s === 5)} delay={s === 3 && i === 3 ? 0.6 : 0} />
      ))}

      {/* servers and their load */}
      {SRV_Y.map((y, i) => (
        <NetNode key={`s${i}`} kind="server" x={SRV_X} y={y} size={80} tone={srvTone(i)} glow={i === dead && s === 4} show={diagram && i < nSrv} delay={s === 3 && i === 3 ? 0.5 : 0} />
      ))}
      {SRV_Y.map((y, i) => (
        <Meter key={`m${i}`} x={710} y={y - 8} w={220} value={loadOf(i)} tone={loadOf(i) > 0.9 ? 'danger' : 'ink'} label={i === dead ? `server ${i + 1}: out of rotation` : `server ${i + 1}`} duration={1.4} show={diagram && i < nSrv} />
      ))}
      <Label x={360} y={660} size="sm" tone="danger" show={s === 0} delay={0.6} wrap={420}>
        every user hits server 1; the others sit idle
      </Label>

      {/* requests fanning out, round robin */}
      {(s >= 1 && s <= 5) &&
        [0, 1, 2, 3, 4, 5].map((k) => {
          const to = healthy[k % healthy.length]!;
          return <Travel key={`r${s}-${k}`} path={[[USERS_X + 40, USERS_Y[k % 3]!], [entry[0], entry[1]], [SRV_X - 45, SRV_Y[to]!]]} size="xs" tone="warning" absorb delay={0.6 + k * 0.45} duration={1.8} />;
        })}

      {/* step 4: health checks */}
      {s === 4 &&
        [0, 1, 2, 3].map((i) => (
          <Travel key={`hc${i}`} path={[[LB[0] + 55, LB[1] - 10], [SRV_X - 45, SRV_Y[i]! - 12]]} label="ok?" size="xs" tone="muted" absorb delay={0.2} duration={0.8} />
        ))}
      <Label x={SRV_X - 100} y={SRV_Y[1]! + 40} size="xs" tone="danger" show={s === 4} delay={1.2}>
        no answer
      </Label>
      <Label x={SRV_X} y={SRV_Y[3]! + 55} size="xs" tone="success" show={s === 3} delay={1}>
        new server: users notice nothing
      </Label>
      <Label x={LB[0]} y={300} size="xs" tone="danger" show={lbDown} delay={0.4}>
        the balancer itself fails
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 6} delay={0.2}>
        One address in front, many healthy servers behind: spread load, add or remove servers invisibly, skip dead ones, and run the balancer as a pair.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One address, many servers',
  steps: [
    { caption: 'Three servers, but users only know one address, so every request lands on server 1. It is overloaded while the other two sit idle. Something must share the work.', duration: 10000 },
    { caption: 'Put a **load balancer** in front: a component that receives every request at **one address**, here `shop.example`. Users talk only to it; they never see the servers behind it.', duration: 11000 },
    { caption: 'It forwards each request to one server. With **round robin** it simply takes turns: 1, 2, 3, 1, 2, 3. The load is now spread evenly.', duration: 10500 },
    { caption: 'Traffic spikes, so you start a fourth server and register it with the balancer. Requests start reaching it at once, and users notice nothing: they still use the same address.', duration: 11000 },
    {
      caption: 'Every few seconds the balancer sends each server a tiny test request, a **health check**. Server 2 stops answering, so it is taken **out of rotation**: requests go only to healthy servers.',
      duration: 12500,
      checkpoint: {
        prompt: 'Server 2 stops answering the balancer\'s health checks. What does the balancer do with new requests?',
        options: ['Keeps sending some to server 2', 'Sends them only to the healthy servers', 'Rejects all requests'],
        answer: 1,
        explanation: 'A failed health check takes the server out of rotation. Users are served by the others and see no errors.',
      },
    },
    { caption: 'But every request passes through the balancer, so a lone balancer is a **single point of failure**. It is run as a **pair**: when the active one dies, the standby takes over the same address.', duration: 12500 },
    { caption: 'The interview answer: a load balancer receives every request at one address and forwards it to one of several healthy servers. It spreads load, hides the servers so they can change freely, skips dead ones using health checks, and runs as a redundant pair.', duration: 13000 },
  ],
  Scene,
});
