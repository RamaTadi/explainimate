'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client ink · gateway accent · services info
 *   requests in flight warning · a passed check success · a rejection danger
 * The rate limit "3 of 100 per minute" is illustrative.
 */

const CLIENT: Point = [110, 430];
const GW_X = 420;
const STAGE_Y = { auth: 340, limit: 430, route: 520 };
const SVC_X = 770;
const SVCS = [
  { id: 'users', y: 250, path: '/users/*' },
  { id: 'orders', y: 430, path: '/orders/*' },
  { id: 'catalog', y: 610, path: '/products/*' },
];
const IN: Point[] = [[CLIENT[0] + 44, 430], [GW_X - 112, 430]];
const OUT = (p: Point[]) => [...p].reverse();

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5 || s === 7;
  const gw = s >= 1 && diagram;

  const stage = (k: keyof typeof STAGE_Y): Tone => {
    if (s === 2 && k === 'auth') return 'success';
    if (s === 3) return 'success';
    if (s === 4 && k === 'auth') return 'danger';
    if (s === 5 && k === 'auth') return 'success';
    if (s === 5 && k === 'limit') return 'danger';
    return 'accent';
  };
  const stageLabel: Record<keyof typeof STAGE_Y, string> = {
    auth: s === 4 ? 'auth ✕' : s >= 2 && s <= 5 ? 'auth ✓' : 'auth',
    limit: s === 5 ? 'limit ✕' : s === 3 ? 'limit ✓' : 'rate limit',
    route: s === 3 ? 'route ✓' : 'route',
  };
  const svcTone = (id: string): Tone => (s === 3 && id === 'orders' ? 'info' : s >= 2 && s <= 5 ? 'muted' : 'info');

  return (
    <>
      <SceneTitle sub="authenticate, rate-limit, route">API gateway</SceneTitle>

      <NetNode kind="client" x={CLIENT[0]} y={CLIENT[1]} size={80} label="mobile app" show={diagram} />
      {SVCS.map((v) => (
        <NetNode key={v.id} kind="server" x={SVC_X} y={v.y} size={80} label={v.id} tone={svcTone(v.id)} glow={s === 3 && v.id === 'orders'} show={diagram} />
      ))}

      {/* step 0: no gateway */}
      {SVCS.map((v) => (
        <Arrow key={`direct-${v.id}`} from={[CLIENT[0] + 44, 430]} to={[SVC_X - 46, v.y]} tone="faint" show={s === 0} />
      ))}
      {SVCS.map((v) => (
        <Label key={`dup-${v.id}`} x={SVC_X + 60} y={v.y - 10} size="xs" anchor="start" tone="danger" show={s === 0} delay={1}>
          login? limit?
        </Label>
      ))}
      <Label x={CLIENT[0]} y={530} size="xs" tone="muted" wrap={200} show={s === 0} delay={0.6}>
        knows 3 addresses
      </Label>

      {/* the gateway */}
      <Box x={GW_X} y={430} w={220} h={330} tone="accent" fill="soft" tag="API gateway" show={gw} glow={s === 1} glowTone="accent" />
      {(Object.keys(STAGE_Y) as (keyof typeof STAGE_Y)[]).map((k, i) => (
        <Box key={k} x={GW_X} y={STAGE_Y[k]} w={170} h={64} label={stageLabel[k]} labelSize="sm" tone={stage(k)} fill="surface" show={gw} delay={s === 1 ? 0.3 + i * 0.3 : 0} />
      ))}
      <Arrow from={IN[0]!} to={IN[1]!} tone="faint" show={gw} />
      {SVCS.map((v) => (
        <Arrow key={`r-${v.id}`} from={[GW_X + 112, STAGE_Y.route]} to={[SVC_X - 46, v.y]} tone={s === 3 && v.id === 'orders' ? 'success' : 'faint'} show={gw} delay={s === 1 ? 1.2 : 0} />
      ))}

      {SVCS.map((v) => (
        <Label key={`p-${v.id}`} x={SVC_X + 52} y={v.y} size="xs" anchor="start" mono tone={s === 3 && v.id === 'orders' ? 'success' : 'muted'} show={gw} delay={s === 1 ? 1.4 : 0}>
          {v.path}
        </Label>
      ))}

      {/* step 2-3: a good request */}
      {s === 2 && <Travel key="ok-in" path={IN} label="/orders/42" size="xs" duration={1.2} delay={0.4} absorb />}
      <Label x={GW_X} y={630} size="xs" tone="success" show={s === 2} delay={1.6}>
        token valid: user 7
      </Label>
      {s === 3 && <Travel key="ok-out" path={[[GW_X + 112, STAGE_Y.route], [SVC_X - 46, 430]]} label="/orders/42" size="xs" duration={1.2} delay={1.2} glow absorb />}
      <Label x={GW_X} y={630} size="xs" tone="success" show={s === 3} delay={0.3}>
        3 of 100 this minute
      </Label>

      {/* step 4: no token */}
      {s === 4 && <Travel key="bad-in" path={IN} label="no token" size="xs" duration={1.1} delay={0.3} absorb />}
      {s === 4 && <Travel key="bad-out" path={OUT(IN)} label="401" size="xs" tone="danger" duration={1.1} delay={1.8} absorb />}
      <Label x={GW_X} y={630} size="xs" tone="danger" show={s === 4} delay={1.4}>
        services never see it
      </Label>

      {/* step 5: too many requests */}
      {s === 5 && <Travel key="burst-in" path={IN} label="request 101" size="xs" duration={1.1} delay={0.3} absorb />}
      {s === 5 && <Travel key="burst-out" path={OUT(IN)} label="429" size="xs" tone="danger" duration={1.1} delay={1.8} absorb />}
      <Label x={GW_X} y={630} size="xs" tone="danger" show={s === 5} delay={1.4}>
        over 100 this minute
      </Label>

      {/* step 7: costs */}
      <Label x={GW_X} y={630} size="xs" tone="danger" show={s === 7} delay={0.3}>
        one extra hop
      </Label>
      <Label x={GW_X} y={220} size="xs" tone="danger" show={s === 7} delay={0.9}>
        run several copies
      </Label>
      <Label x={GW_X} y={690} size="xs" tone="muted" show={s === 7} delay={1.5}>
        checks and routing only, no business logic
      </Label>

      <Table
        x={60}
        y={180}
        columns={['', 'load balancer', 'API gateway']}
        colW={[180, 350, 350]}
        rowH={62}
        rows={[
          ['sends to', 'copies of one service', 'the right service'],
          ['decides by', 'load, health', 'path, caller'],
          ['also does', 'health checks', 'auth, rate limits'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.6}>
        Often used together: a load balancer in front of gateway copies, the gateway routing to each service.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        An API gateway is the one front door: it checks who you are, limits how often you call, and routes you to the right service.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One front door',
  steps: [
    { caption: 'Without a gateway, the mobile app must know the address of every service, and every service checks logins and limits on its own, three copies of the same work.', duration: 10000 },
    { caption: 'An **API gateway** is a single entry point: a reverse proxy in front of all the services. The client talks only to it, and every request passes three checks: **auth**, **rate limit**, **route**.', duration: 11500 },
    { caption: 'A request for `/orders/42` arrives with a token. The gateway **authenticates** it: the token is valid and belongs to user 7.', duration: 9500 },
    { caption: 'User 7 is under the **rate limit**, so the gateway **routes** by path: `/orders/*` goes to the orders service.', duration: 9500 },
    {
      caption: 'A request arrives with **no token**. The gateway answers `401 Unauthorized` itself; no service ever sees the request.',
      duration: 10000,
      checkpoint: {
        prompt: 'A request with no token arrives at the gateway, asking for /orders/42. Who rejects it?',
        options: ['The orders service', 'The gateway, before any service', 'Nobody: it gets through'],
        answer: 1,
        explanation: 'Authentication is done once, at the front door. Bad requests never reach the services.',
      },
    },
    { caption: 'A client sends its 101st request this minute. The rate-limit check answers `429 Too Many Requests`, protecting every service behind it.', duration: 9500 },
    { caption: '**Gateway vs load balancer**: a load balancer spreads requests over copies of **one** service; a gateway decides **which** service a request is for and applies API rules. They are often used together.', duration: 12000 },
    { caption: 'The costs: one extra hop on every request; a single point of failure unless you run several copies; and a bottleneck if business logic creeps in. Keep it to checks and routing.', duration: 11000 },
    { caption: 'The interview answer: an API gateway is the single entry point to a set of services. It authenticates, rate-limits and routes by path; a load balancer only spreads load over copies of one service.', duration: 10500 },
  ],
  Scene,
});
