'use client';
import { Arrow, Box, Counter, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users and servers ink · polling requests muted, empty answers faint
 *   a real message in flight warning · open WebSocket connections info
 *   the pub/sub broker and subscriptions success · the "wrong server" problem danger
 * 1,000,000 users polling every 2 s = 500,000 requests/s (illustrative).
 */

const SX = [210, 500, 790]; // connection servers
const SY = 380;
const UY = 195;
const USERS = ['Alice', 'Carol', 'Bob'];
const BROKER_Y = 630;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const solo = s <= 2;
  const fleet = s >= 3 && s <= 6;
  const broker = s >= 5 && s <= 6;

  return (
    <>
      <SceneTitle sub="from asking again and again to pushing through a fleet">Real-time updates</SceneTitle>

      {/* steps 0-2: one client, one server */}
      <NetNode kind="client" x={200} y={400} size={100} label="app" show={solo} />
      <NetNode kind="server" x={800} y={400} size={100} label="server" show={solo} />
      {s === 0 &&
        [0, 1, 2].map((i) => (
          <g key={`poll${i}`}>
            <Travel path={[[255, 375], [745, 375]]} label="new?" size="xs" tone="muted" absorb delay={i * 1.6} duration={0.8} />
            <Travel path={[[745, 430], [255, 430]]} label="no" size="xs" tone="faint" absorb delay={i * 1.6 + 0.9} duration={0.8} />
          </g>
        ))}
      <Arrow from={[255, 375]} to={[745, 375]} tone="muted" dashed label="new?" show={s <= 1} />
      <Arrow from={[745, 430]} to={[255, 430]} tone="faint" dashed label="no" labelOffset={-30} show={s <= 1} />
      <Label x={500} y={300} size="sm" tone="muted" show={s <= 1}>
        polling: ask every 2 seconds
      </Label>
      <Counter x={500} y={560} value={s === 1 ? 500000 : 0} format={(v) => `${Math.round(v).toLocaleString('en-US')} requests/s`} size="lg" tone="danger" show={s === 1} delay={0.2} />
      <Label x={500} y={620} size="sm" tone="muted" show={s === 1} delay={0.6}>
        1,000,000 users ÷ 2 s, almost all answered "no"
      </Label>

      <Arrow from={[255, 400]} to={[745, 400]} head="both" width="bold" tone="info" label="one open WebSocket" show={s === 2} />
      {s === 2 && <Travel key="push" path={[[745, 400], [255, 400]]} label="msg" size="xs" tone="warning" glow absorb delay={1.4} duration={1} />}
      <Label x={500} y={540} size="sm" tone="info" wrap={600} show={s === 2} delay={2.4}>
        the server pushes the moment a message exists
      </Label>

      {/* steps 3-6: a fleet of connection servers */}
      {SX.map((x, i) => (
        <g key={`ws${i}`}>
          <NetNode kind="user" x={x} y={UY} size={64} label={USERS[i]} show={fleet} delay={0.1 * i} />
          <Arrow from={[x, UY + 70]} to={[x, SY - 50]} head="both" tone="info" show={fleet} delay={0.2 + 0.1 * i} />
          <NetNode kind="server" x={x} y={SY} size={90} label={`conn server ${i + 1}`} sub="many open sockets" tone={s === 4 && i === 0 ? 'danger' : 'ink'} glow={s === 4 && i === 0} show={fleet} delay={0.1 * i} />
        </g>
      ))}
      {s === 4 && <Travel key="a1" path={[[SX[0]! + 20, UY + 70], [SX[0]! + 20, SY - 48]]} label="to Bob" size="xs" tone="warning" delay={0.3} duration={0.9} />}
      <Label x={SX[0]! - 80} y={SY + 150} anchor="start" size="sm" tone="danger" wrap={420} show={s === 4} delay={1.4}>
        Bob's connection is on server 3, not here.
      </Label>

      <Box x={500} y={BROKER_Y} w={760} h={80} label="pub/sub broker" sub={s === 6 ? 'channel room:42' : 'channel user:bob'} tone="success" fill="soft" show={broker} />
      <Arrow from={[SX[2]!, SY + 112]} to={[SX[2]!, BROKER_Y - 40]} tone="success" dashed label="subscribe" show={broker && s === 5} />
      {s === 5 && <Travel key="pub" path={[[SX[0]!, SY + 112], [SX[0]!, BROKER_Y - 40]]} label="publish" size="xs" tone="warning" delay={0.6} duration={0.8} absorb />}
      {s === 5 && <Travel key="deliver" path={[[SX[0]! + 60, BROKER_Y], [SX[2]! - 60, BROKER_Y], [SX[2]! - 30, SY + 50]]} label="msg" size="xs" tone="warning" delay={1.5} duration={1.3} absorb />}
      {s === 5 && <Travel key="down" path={[[SX[2]! - 20, SY - 48], [SX[2]! - 20, UY + 40]]} label="msg" size="xs" tone="warning" glow delay={2.9} duration={0.8} absorb />}
      {s === 6 &&
        SX.map((x, i) => (
          <g key={`room${i}`}>
            <Arrow from={[x, SY + 112]} to={[x, BROKER_Y - 40]} tone="success" dashed show={s === 6} />
            {i > 0 && <Travel path={[[x - 30, BROKER_Y - 40], [x - 30, SY + 50]]} label="msg" size="xs" tone="warning" delay={1.2} duration={0.8} absorb />}
          </g>
        ))}
      {s === 6 && <Travel key="g" path={[[SX[0]! + 30, SY + 50], [SX[0]! + 30, BROKER_Y - 40]]} label="room msg" size="xs" tone="warning" delay={0.3} duration={0.8} absorb />}
      <Label x={500} y={712} size="sm" tone="muted" show={s === 6} delay={2.2}>
        one publish reaches every server with a room member
      </Label>

      <Table
        x={60}
        y={180}
        columns={['', 'how', 'cost']}
        colW={[200, 370, 330]}
        rowH={78}
        rows={[
          ['polling', 'client asks again', 'empty requests, delay'],
          ['WebSocket', 'server pushes', 'many open connections'],
          ['+ pub/sub', 'routes to the server', 'a broker to run'],
        ]}
        highlightRows={{ 2: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={430} size="md" wrap={840} show={s === 8} delay={0.2}>
        Keep a WebSocket open and push instead of polling. Spread connections over many servers and let a pub/sub backbone route each message to the server holding the recipient.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Push through the fleet',
  steps: [
    { caption: '**Polling**: the chat app asks the server "anything new?" every 2 seconds. Almost every answer is "no", and a new message waits until the next ask.', duration: 10000 },
    { caption: 'Multiply by users: 1,000,000 users polling every 2 seconds is **500,000 requests per second**, nearly all of them wasted. The cost grows with users, not with messages.', duration: 10500 },
    { caption: 'A **WebSocket** is one connection that stays open in both directions. The app opens it once; when a message arrives, the server pushes it down the connection immediately.', duration: 10500 },
    { caption: 'One server cannot hold millions of open connections. So there is a fleet of **connection servers** behind a load balancer, and each user stays connected to one of them.', duration: 10500 },
    { caption: 'Alice sends Bob a message. It reaches connection server 1, where Alice is connected. But Bob\'s open connection lives on server 3. Server 1 cannot push to him.', duration: 10500 },
    {
      caption: 'The fix is a **pub/sub** backbone. Server 3 holds Bob, so it **subscribes** to the channel `user:bob`. Server 1 **publishes** Alice\'s message there; the broker delivers it to server 3, which pushes it to Bob.',
      duration: 14000,
      checkpoint: {
        prompt: 'Alice is on server 1 and Bob on server 3. How does Alice\'s message reach Bob?',
        options: ['Server 1 opens a new connection to Bob', 'Server 1 publishes to Bob\'s channel; the server holding Bob is subscribed and pushes it', 'Bob\'s app polls server 1'],
        answer: 1,
        explanation: 'Each connection server subscribes to the channels of the users it holds. Publishing to the recipient\'s channel routes the message to the right server without servers knowing about each other.',
      },
    },
    { caption: 'Group chats work the same way. Every server with a member in room 42 subscribes to `room:42`, so one publish reaches them all. Messages are also stored, so offline users get them on reconnect.', duration: 12000 },
    { caption: 'In short: polling is simple but wastes requests and adds delay. WebSockets push instantly but mean holding many connections. Pub/sub routes each message to the server that holds the recipient.', duration: 11500 },
    { caption: 'The interview answer: instead of polling, keep a WebSocket open and push. Spread the connections over many servers and use a pub/sub backbone to route each message to the server holding the recipient.', duration: 11000 },
  ],
  Scene,
});
