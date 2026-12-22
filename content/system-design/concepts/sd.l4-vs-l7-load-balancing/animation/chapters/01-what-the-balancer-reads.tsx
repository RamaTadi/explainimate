'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the outer connection details (addresses, ports: layer 4) info
 *   the HTTP request inside (path, headers: layer 7) warning
 *   balancers accent · servers ink · extra work / cost danger
 */

type Lane = 'l4' | 'l7';
const LX: Record<Lane, number> = { l4: 40, l7: 520 };
const LW = 440;
const cx = (l: Lane) => LX[l] + LW / 2;
const BAL_Y = 330;
const POOL_Y = 590;
const left = (l: Lane): Point => [cx(l) - 110, POOL_Y];
const right = (l: Lane): Point => [cx(l) + 110, POOL_Y];
const IN_Y = 236;

const REQS = [
  { path: '/api/cart', to7: 'left' as const },
  { path: '/images/cat.png', to7: 'right' as const },
  { path: '/api/user', to7: 'left' as const },
  { path: '/images/dog.png', to7: 'right' as const },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const anatomy = s === 0;
  const lanes = s >= 1 && s <= 3;
  const route = (l: Lane, p: Point): Point[] => [[cx(l), IN_Y], [cx(l), BAL_Y - 46], [cx(l), BAL_Y + 46], [p[0], p[1] - 44]];

  return (
    <>
      <SceneTitle sub="how much of the request does the balancer look at?">Layer 4 vs layer 7 load balancing</SceneTitle>

      {/* step 0: one request, two layers */}
      <Box x={500} y={430} w={840} h={380} tone="info" fill="soft" dashed show={anatomy} />
      <Label x={110} y={290} anchor="start" size="sm" tone="info" weight={650} show={anatomy}>
        layer 4 (transport): the TCP connection
      </Label>
      <Label x={110} y={334} anchor="start" size="sm" mono tone="info" show={anatomy} delay={0.3}>
        198.51.100.7:51000 → 203.0.113.10:443
      </Label>
      <Box x={500} y={500} w={720} h={190} tone="warning" fill="surface" show={anatomy} delay={1.2} />
      <Label x={170} y={440} anchor="start" size="sm" tone="warning" weight={650} show={anatomy} delay={1.2}>
        layer 7 (application): the HTTP request inside
      </Label>
      <Label x={170} y={510} anchor="start" size="sm" mono show={anatomy} delay={1.6} lineHeight={1.5}>
        {'GET /images/cat.png\nHost: shop.example.com\nCookie: session=abc'}
      </Label>

      {/* steps 1-3: two balancers side by side */}
      <Swimlane x={LX.l4} y={180} w={LW} h={520} tone="info" title="layer 4 balancer" sub="sees addresses and ports" show={lanes} active={s === 1} dim={s === 2} />
      <Swimlane x={LX.l7} y={180} w={LW} h={520} tone="warning" title="layer 7 balancer" sub="reads the HTTP request" show={lanes} active={s === 2 || s === 3} dim={s === 1} />
      {(['l4', 'l7'] as const).map((l) => (
        <NetNode key={l} kind="lb" x={cx(l)} y={BAL_Y} size={88} tone="accent" show={lanes} glow={(l === 'l7' && s === 3)} />
      ))}
      <NetNode kind="server" x={left('l4')[0]} y={POOL_Y} size={80} label="server 1" sub="runs everything" show={lanes} />
      <NetNode kind="server" x={right('l4')[0]} y={POOL_Y} size={80} label="server 2" sub="runs everything" show={lanes} />
      <NetNode kind="server" x={left('l7')[0]} y={POOL_Y} size={80} label="API pool" show={lanes} />
      <NetNode kind="server" x={right('l7')[0]} y={POOL_Y} size={80} label="image pool" show={lanes} />
      <Label x={cx('l7')} y={BAL_Y + 92} size="xs" mono tone="warning" show={s === 1 || s === 2} lineHeight={1.4}>
        {'/api/*    → API pool\n/images/* → image pool'}
      </Label>
      <Label x={cx('l4')} y={BAL_Y + 92} size="xs" mono tone="info" show={s === 1 || s === 2} lineHeight={1.4}>
        {'port 443 → next server\n(path unknown)'}
      </Label>

      {/* layer 4: every request looks the same from outside, so they alternate */}
      {s === 1 && REQS.map((_, i) => <Travel key={`a${i}`} path={route('l4', i % 2 ? right('l4') : left('l4'))} label=":443" tone="info" delay={0.3 + i * 0.9} duration={1.8} absorb />)}
      {/* layer 7: the path picks the pool */}
      {s === 2 && REQS.map((r, i) => <Travel key={`b${i}`} path={route('l7', r.to7 === 'left' ? left('l7') : right('l7'))} label={r.path} size="xs" tone="warning" delay={0.3 + i * 0.9} duration={1.8} absorb />)}

      {/* step 3: the price of reading the request */}
      <Box x={cx('l7')} y={BAL_Y + 140} w={380} h={70} label="ends TCP + decrypts HTTPS" sub="then opens its own connection" labelSize="sm" tone="danger" fill="soft" show={s === 3} delay={0.4} />
      <Box x={cx('l4')} y={BAL_Y + 140} w={380} h={70} label="just forwards bytes" sub="works for any TCP protocol" labelSize="sm" tone="info" fill="soft" show={s === 3} delay={1.4} />

      {/* step 4+: summary */}
      <Table
        x={60}
        y={170}
        columns={['', 'layer 4', 'layer 7']}
        colW={[210, 300, 370]}
        rowH={64}
        rows={[
          ['reads', 'IP + port', 'URL, headers, cookies'],
          ['routes by', 'connection', 'path, host, header'],
          ['work', 'little, very fast', 'more: decrypts, parses'],
          ['protocols', 'any TCP / UDP', 'HTTP (and similar)'],
        ]}
        highlightCols={{ 2: 'warning' }}
        show={s >= 4}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={880} show={s >= 5} delay={0.2}>
        Web apps usually use layer 7; layer 4 for raw speed or non-HTTP traffic.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'What the balancer reads',
  steps: [
    {
      caption: 'Networking is described in **layers**. **Layer 4** is the transport layer: the TCP connection, with addresses and port numbers. **Layer 7** is the application layer: the HTTP request carried inside, with its URL path, headers and cookies.',
      duration: 14000,
    },
    {
      caption: 'A **layer 4 balancer** looks only at addresses and ports. Every request to port 443 looks the same, so it spreads connections over servers without knowing what they ask for. Each server must be able to answer anything.',
      duration: 13000,
    },
    {
      caption: 'A **layer 7 balancer** reads the HTTP request itself. With rules on the path, `/api/*` goes to the API pool and `/images/*` to the image pool, so each pool can be sized and scaled for its own job.',
      duration: 13000,
      checkpoint: {
        prompt: 'The layer 7 balancer has rules /api/* → API pool and /images/* → image pool. Where does GET /images/cat.png go?',
        options: ['API pool', 'Image pool', 'Either one: it alternates'],
        answer: 1,
        explanation: 'A layer 7 balancer reads the path. /images/cat.png matches /images/*, so it always goes to the image pool.',
      },
    },
    {
      caption: 'Reading the request has a price. The layer 7 balancer must end the client\'s TCP connection and decrypt HTTPS (it holds the site\'s certificate), parse the request, then open its own connection to the server. Layer 4 just forwards bytes, so it is faster and works for any TCP protocol.',
      duration: 15000,
    },
    { caption: 'Side by side: layer 4 is fast and protocol-agnostic but blind to content; layer 7 can route by path, host or header, at the cost of more work per request.', duration: 10000 },
    {
      caption: 'The interview answer: a layer 4 balancer routes by IP address and port without looking inside, so it is fast and works for any TCP traffic; a layer 7 balancer reads the HTTP request and can route by URL, header or cookie, but does more work.',
      duration: 13000,
    },
  ],
  Scene,
});
