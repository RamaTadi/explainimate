'use client';
import { Arrow, Label, SceneTitle, Sweep, Table, Timeline, defineChapter, useLessonClock } from '@/lesson';
import type { Segment } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client request warning · empty reply muted · message delivered success
 *   client-to-server message on an open channel info · open/held connection ghost
 *   new message appearing on the server accent
 * Times are illustrative seconds; messages appear on the server at 4 s and 10 s.
 */

const END = 12.6;
const MSGS = [4, 10];
const X = 40;
const W = 920;
const LABEL_W = 190;
const LANE_H = 80;
const tx = (t: number) => X + LABEL_W + (t / END) * (W - LABEL_W);

const POLL: Segment[] = [
  { start: 0, end: 0.6, tone: 'muted' },
  { start: 3, end: 3.6, tone: 'muted' },
  { start: 6, end: 6.6, tone: 'success' },
  { start: 9, end: 9.6, tone: 'muted' },
  { start: 12, end: 12.6, tone: 'success' },
];
const LONG: Segment[] = [
  { start: 0, end: 4, ghost: true, label: 'held open' },
  { start: 4, end: 4.6, tone: 'success' },
  { start: 4.6, end: 10, ghost: true, label: 'held open' },
  { start: 10, end: 10.6, tone: 'success' },
  { start: 10.6, end: END, ghost: true },
];
const SSE: Segment[] = [
  { start: 0, end: 0.6, tone: 'warning' },
  { start: 0.6, end: 4, ghost: true },
  { start: 4.6, end: 10, ghost: true, label: 'response stays open' },
  { start: 10.6, end: END, ghost: true },
  { start: 4, end: 4.6, tone: 'success' },
  { start: 10, end: 10.6, tone: 'success' },
];
const WS: Segment[] = [
  { start: 0, end: 0.6, tone: 'warning' },
  { start: 0.6, end: 4, ghost: true, label: 'open, two-way' },
  { start: 4.6, end: 7, ghost: true },
  { start: 7.6, end: 10, ghost: true },
  { start: 10.6, end: END, ghost: true },
  { start: 4, end: 4.6, tone: 'success' },
  { start: 7, end: 7.6, tone: 'info' },
  { start: 10, end: 10.6, tone: 'success' },
];

const LANES = [
  { id: 'poll', label: 'polling', segs: POLL, step: 1, y: 230 },
  { id: 'long', label: 'long poll', segs: LONG, step: 2, y: 320 },
  { id: 'sse', label: 'SSE', segs: SSE, step: 3, y: 410 },
  { id: 'ws', label: 'WebSocket', segs: WS, step: 4, y: 500 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const table = s >= 5;

  return (
    <>
      <SceneTitle sub="HTTP lets only the client speak first">Getting live updates</SceneTitle>

      {/* the server's news */}
      {MSGS.map((t, i) => (
        <g key={t}>
          <Label x={tx(t)} y={190} size="sm" tone="accent" weight={650} show={!table} delay={0.4 + i * 0.4}>
            {`msg ${i + 1}`}
          </Label>
          <Arrow from={[tx(t), 208]} to={[tx(t), 590]} tone="accent" dashed head="none" width="hair" show={!table && s >= 1} delay={0.4} />
        </g>
      ))}
      <Label x={X} y={190} size="sm" tone="muted" anchor="start" show={!table}>
        new on server:
      </Label>
      <Label x={500} y={420} size="md" tone="muted" wrap={760} show={s === 0} delay={1.2}>
        the server has news, but it cannot send a request to the browser
      </Label>

      {/* one lane per technique, drawn over time when its step comes */}
      {LANES.map((l) => (
        <Sweep key={l.id} values={s === l.step ? [0, END] : [END]} duration={4} delay={0.4} ease="linear" show={!table && s >= l.step}>
          {(v) => <Timeline lanes={[{ id: l.id, label: l.label, segments: l.segs }]} x={X} y={l.y} w={W} laneH={LANE_H} labelW={LABEL_W} domain={[0, END]} until={v} />}
        </Sweep>
      ))}
      <Timeline lanes={[]} x={X} y={590} w={W} labelW={LABEL_W} domain={[0, END]} ticks={[0, 3, 6, 9, 12]} tickFormat={(v) => `${v}s`} show={!table && s >= 1} />

      {/* per-step notes */}
      <Label x={500} y={680} size="sm" tone="muted" wrap={900} show={s === 1} delay={4.4}>
        3 of 5 polls come back empty; each message waits for the next poll
      </Label>
      <Label x={500} y={680} size="sm" tone="muted" wrap={900} show={s === 2} delay={4.4}>
        instant delivery, but a new request after every message
      </Label>
      <Label x={500} y={680} size="sm" tone="muted" wrap={900} show={s === 3} delay={4.4}>
        one request, many events; server to client only
      </Label>
      <Label x={500} y={680} size="sm" tone="info" wrap={900} show={s === 4} delay={4.4}>
        after the upgrade, the client can send too (blue)
      </Label>

      {/* step 5: choosing */}
      <Table
        x={40}
        y={190}
        columns={['technique', 'delay', 'direction', 'good for']}
        colW={[170, 250, 250, 250]}
        rowH={64}
        rows={[
          ['polling', 'up to 1 interval', 'client asks', 'rare updates'],
          ['long poll', 'near instant', 'client asks', 'fallback'],
          ['SSE', 'instant', 'server → client', 'feeds, alerts'],
          ['WebSocket', 'instant', 'both ways', 'chat, games'],
        ]}
        highlightRows={{ 3: 'success' }}
        show={table}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={900} show={s === 5} delay={0.8}>
        cost of open connections: servers hold many at once and must handle reconnects
      </Label>
      <Label x={500} y={560} size="sm" tone="accent" wrap={900} show={s === 6}>
        chat needs both directions, instantly: WebSocket
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Getting news from the server',
  steps: [
    {
      caption: 'A chat server receives a new message at 4 seconds and another at 10 (illustrative times). But in plain HTTP the **client always speaks first**: the server cannot start a request. How does the browser find out?',
      duration: 11000,
    },
    {
      caption: '**Polling**: the client asks "anything new?" every 3 seconds. Most replies are empty (grey), and message 1 waits until the poll at 6 s. More frequent polls cut the wait but multiply the wasted requests.',
      duration: 13000,
    },
    {
      caption: '**Long polling**: the client asks, and the server **holds the request open** until it has news. Message 1 goes out at 4 s exactly; the client immediately asks again and waits for message 2.',
      duration: 12500,
    },
    {
      caption: '**SSE** (server-sent events): one HTTP request, and the server **keeps the response open**, writing each event into it as it happens. Instant and plain HTTP, but one-way: server to client.',
      duration: 12000,
    },
    {
      caption: '**WebSocket**: an HTTP request with an `Upgrade` header turns the TCP connection into a **persistent two-way channel**. Both messages arrive instantly, and at 7 s the client sends one too, on the same connection.',
      duration: 13500,
      checkpoint: {
        prompt: 'Once the WebSocket connection is open, who can send a message?',
        options: ['Only the client, like normal HTTP', 'Only the server', 'Both sides, at any time'],
        answer: 2,
        explanation: 'After the upgrade the connection is a full two-way channel: no request-response pairing, either side sends whenever it wants.',
      },
    },
    {
      caption: 'Choosing: polling for rare updates where a few seconds late is fine; SSE for a one-way feed; WebSocket when both sides talk often. The price of SSE and WebSockets is holding many open connections.',
      duration: 12500,
    },
    {
      caption: 'Interview answer: polling asks repeatedly and wastes empty requests; long polling holds each request until there is news; SSE streams server-to-client on one response; a **WebSocket** upgrades one HTTP connection into a two-way channel, which suits chat.',
      duration: 13000,
    },
  ],
  Scene,
});
