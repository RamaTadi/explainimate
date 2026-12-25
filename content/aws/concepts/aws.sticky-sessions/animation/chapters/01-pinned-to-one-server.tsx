'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user Ana info · load balancer accent · servers ink · the cookie warning
 *   Ana's session (cart) success · requests in flight warning · lost session / dead server danger
 *   shared session store success. Load levels are illustrative.
 */

const U: [number, number] = [90, 420];
const LB: [number, number] = [290, 420];
const SX = 560;
const SY = [270, 420, 570];
const NAMES = ['web-A', 'web-B', 'web-C'];
const CART_X = 780;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const aDead = s === 4;
  const sticky = s >= 2 && s <= 3;
  const meters = s === 5;
  const shared = s >= 6;

  // where Ana's request goes in this step
  const target = s === 0 ? 0 : s === 1 ? 1 : s === 4 ? 1 : 0;
  const sendAna = s <= 4 || s === 6;

  return (
    <>
      <SceneTitle sub="one user, always the same server">Sticky sessions</SceneTitle>

      <NetNode kind="user" x={U[0]} y={U[1]} size={70} tone="info" label="Ana" />
      <Box x={U[0] + 10} y={U[1] + 95} w={170} h={44} label="cookie: web-A" mono labelSize="xs" tone="warning" fill="soft" show={sticky || aDead} glow={s === 2} glowTone="warning" />
      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={96} tone="accent" label="load balancer" />
      <Arrow from={[U[0] + 40, U[1]]} to={[LB[0] - 55, LB[1]]} tone="muted" />
      {SY.map((y, i) => (
        <Arrow key={`a${i}`} from={[LB[0] + 55, LB[1]]} to={[SX - 50, y]} tone={i === 0 && aDead ? 'danger' : 'muted'} dashed={i === 0 && aDead} />
      ))}
      {SY.map((y, i) => (
        <NetNode key={`s${i}`} kind="server" x={SX} y={y} size={80} label={NAMES[i]} tone={i === 0 && aDead ? 'danger' : 'ink'} glow={i === 0 && aDead} />
      ))}

      {/* Ana's session lives in web-A's memory */}
      <Box x={CART_X} y={SY[0]} w={210} h={60} label="Ana: cart 2 items" labelSize="xs" tone="success" fill="soft" tag="memory of web-A" show={s <= 3} delay={s === 0 ? 1.8 : 0} />
      <Box x={CART_X} y={SY[1]} w={210} h={60} label="no session for Ana" labelSize="xs" tone="danger" fill="soft" tag="memory of web-B" show={s === 1 || s === 4} delay={1.8} glow glowTone="danger" />
      <Label x={CART_X} y={SY[0]} size="sm" tone="danger" show={aDead} delay={0.4}>
        cart lost with the server
      </Label>

      {sendAna && (
        <Travel key={`ana${s}`} path={[[U[0] + 40, U[1]], [LB[0], LB[1]], [SX - 50, SY[target]!]]} label={sticky ? 'req + cookie' : 'request'} size="xs" tone="warning" absorb delay={s === 4 ? 1 : 0.4} duration={1.8} />
      )}
      {sticky && <Travel key={`ana2${s}`} path={[[U[0] + 40, U[1]], [LB[0], LB[1]], [SX - 50, SY[0]!]]} label="req + cookie" size="xs" tone="warning" absorb delay={2.6} duration={1.8} />}
      <Label x={LB[0]} y={LB[1] - 90} size="xs" tone="accent" show={sticky} delay={1.2} wrap={260}>
        cookie says web-A, so web-A
      </Label>

      {/* uneven load after scaling out */}
      {SY.map((y, i) => (
        <Meter key={`m${i}`} x={680} y={y - 8} w={220} value={[0.9, 0.85, 0.1][i]!} tone={i < 2 ? 'danger' : 'muted'} label={i === 2 ? 'new server: only new users' : 'pinned users'} duration={1.6} show={meters} />
      ))}

      {/* the fix: a shared session store */}
      <NetNode kind="cache" x={830} y={420} size={96} tone="success" label="shared session store" sub="ElastiCache / DynamoDB" glow={s === 6} show={shared} delay={0.2} />
      {SY.map((y, i) => (
        <Arrow key={`c${i}`} from={[SX + 50, y]} to={[775, 420]} tone="success" show={shared} delay={0.5} />
      ))}
      <Label x={500} y={690} size="sm" tone="success" show={s === 6} delay={2.2} wrap={860}>
        any server reads Ana&apos;s cart from the store: a dead server loses nothing
      </Label>

      <Box x={500} y={435} w={960} h={590} fill="surface" tone="accent" show={s === 7} />
      <Label x={500} y={435} size="md" wrap={800} show={s === 7} delay={0.2}>
        Sticky sessions pin a user to one server with a cookie. Cost: the session dies with that server, and load gets uneven. Prefer stateless servers and a shared session store.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pinned to one server',
  steps: [
    { caption: 'A **session** is what an app remembers about a user between requests, like Ana\'s cart. This app keeps it in the **memory of the server** that handled her first request: web-A.', duration: 11000 },
    { caption: 'Her next request is sent round robin to web-B. web-B has never seen Ana, so her cart looks **empty**. The session lives on the wrong machine.', duration: 10500 },
    { caption: '**Sticky sessions** fix this. The balancer adds a **cookie**, a small text the browser sends back with every request, naming web-A. Every request carrying it goes to web-A.', duration: 12000 },
    {
      caption: 'Ana is now pinned to web-A, and her cart works. Then web-A crashes.',
      duration: 8000,
      checkpoint: {
        prompt: 'web-A crashes. The balancer sends Ana to web-B instead. What happens to her cart?',
        options: ['web-B has a copy of it', 'It is gone: it lived only in web-A\'s memory', 'The cookie carries the cart'],
        answer: 1,
        explanation: 'The cookie only names a server; the cart itself was in web-A\'s memory. When web-A dies, every session it held is lost.',
      },
    },
    { caption: 'The balancer stops using the dead server and sends Ana to web-B, which knows nothing about her. Her cart and login are **lost** with web-A. Every user pinned to it suffers the same.', duration: 12000 },
    { caption: 'A second cost: **uneven load**. Users stay pinned to the servers they started on. When a new server is added in a spike, only new users reach it, so the busy servers stay busy.', duration: 12000 },
    { caption: 'The better fix: make servers **stateless**. Keep sessions in a **shared store**, such as ElastiCache (an in-memory cache) or DynamoDB (a key-value database). Any server can now serve Ana, and stickiness is not needed.', duration: 13000 },
    { caption: 'The interview answer: sticky sessions use a cookie to pin each user to one server so in-memory sessions keep working. The session dies with that server and load gets uneven, so prefer stateless servers with a shared session store.', duration: 13000 },
  ],
  Scene,
});
