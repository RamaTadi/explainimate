'use client';
import { Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   you (the sender) ink · routers muted · destination server success
 *   probe in flight warning · "time exceeded" report info · final reply success
 *   the router where the TTL hits zero danger
 */

const Y = 250;
const OUT_Y = 190; // probes travel above the nodes
const BACK_Y = 318; // replies travel below them
const NODES = [
  { k: 'you', label: 'you', sub: 'the laptop', x: 100 },
  { k: 'r1', label: 'router 1', sub: '192.168.1.1', x: 300 },
  { k: 'r2', label: 'router 2', sub: '10.0.0.1', x: 500 },
  { k: 'r3', label: 'router 3', sub: '172.16.5.1', x: 700 },
  { k: 'srv', label: 'server', sub: '203.0.113.10', x: 900 },
];
// round-trip times, illustrative only
const RTT = [0, 2, 4, 19, 21];

// traceroute steps: step -> TTL of the probe sent
const TRACE: Record<number, number> = { 2: 1, 3: 2, 4: 3, 5: 4 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const path = s <= 6;
  const ttl = TRACE[s] ?? 0;
  const reached = ttl === 4;
  const rowsShown = s >= 2 && s <= 6 ? (s >= 5 ? 4 : ttl) : 0;

  const rows = [1, 2, 3, 4].slice(0, rowsShown).map((t) => [String(t), `${NODES[t]!.label}  ${NODES[t]!.sub}`, `${RTT[t]} ms`]);
  const highlight: Record<number, Tone> = {};
  if (ttl > 0) highlight[ttl - 1] = reached ? 'success' : 'info';
  if (s === 6) {
    highlight[2] = 'warning';
  }

  const tone = (i: number): Tone => {
    if (i === 4) return 'success';
    if (ttl > 0 && i === ttl && !reached) return 'danger';
    return i === 0 ? 'ink' : 'muted';
  };

  return (
    <>
      <SceneTitle sub="probes with TTL 1, 2, 3… expire one router further each time">ping and traceroute</SceneTitle>

      {NODES.map((n, i) => (
        <Box key={n.k} x={n.x} y={Y} w={150} h={72} label={n.label} sub={n.sub} labelSize="sm" tone={tone(i)} fill={i === 0 ? 'surface' : 'soft'} glow={(ttl > 0 && i === ttl) || (s === 0 && i === 4)} glowTone={tone(i)} show={path} />
      ))}

      {/* step 0: ping = echo request and echo reply */}
      {s === 0 && <Travel key="echo" path={[[100, OUT_Y], [900, OUT_Y]]} label="echo request" size="xs" tone="warning" absorb duration={2} delay={0.3} />}
      {s === 0 && <Travel key="reply" path={[[900, BACK_Y], [100, BACK_Y]]} label="echo reply" size="xs" tone="success" duration={2} delay={2.5} />}
      <Label x={500} y={420} size="md" tone="success" show={s === 0} delay={4.5}>
        round trip: 21 ms (illustrative)
      </Label>

      {/* step 1: each router subtracts one from the TTL */}
      {s === 1 &&
        [64, 63, 62, 61].map((t, i) => (
          <Travel key={`ttl${t}`} path={[[NODES[i]!.x, OUT_Y], [NODES[i + 1]!.x, OUT_Y]]} label={`TTL ${t}`} size="xs" tone="warning" absorb={i < 3} duration={1} delay={0.3 + i * 1.1} />
        ))}
      <Label x={500} y={420} size="sm" tone="muted" wrap={820} show={s === 1} delay={0.6}>
        Every router forwards the packet with TTL one lower. If a router brings it to 0, it drops the packet and sends back "time exceeded".
      </Label>

      {/* steps 2 to 5: traceroute probes */}
      {ttl > 0 && (
        <Travel key={`probe${ttl}`} path={[[100, OUT_Y], [NODES[ttl]!.x, OUT_Y]]} label={`TTL ${ttl}`} size="xs" tone="warning" absorb duration={0.7 * ttl} delay={0.3} />
      )}
      {ttl > 0 && (
        <Travel
          key={`back${ttl}`}
          path={[[NODES[ttl]!.x, BACK_Y], [100, BACK_Y]]}
          label={reached ? 'reply' : 'time exceeded'}
          size="xs"
          tone={reached ? 'success' : 'info'}
          duration={0.7 * ttl}
          delay={0.5 + 0.7 * ttl}
        />
      )}

      <Table
        x={70}
        y={410}
        label="what traceroute prints"
        columns={['TTL sent', 'who answered', 'round trip']}
        colW={[170, 450, 240]}
        rowH={48}
        rows={rows}
        rowKeys={rows.map((r) => r[0]!)}
        highlightRows={highlight}
        show={s >= 2 && path}
        delay={s === 2 ? 0.6 : 0}
        stagger={0}
      />
      <Label x={500} y={690} size="sm" tone="success" show={s === 5} delay={2.4}>
        the destination answered: the path is complete
      </Label>
      <Label x={500} y={698} size="sm" tone="warning" wrap={900} show={s === 6} delay={0.4}>
        a jump in time points at the slow link · "* * *" means a router stayed silent
      </Label>

      {/* step 7: a debugging ladder */}
      {[
        ['1  ping the gateway', 'is my own network fine?'],
        ['2  ping a public IP', 'is the internet reachable?'],
        ['3  look up the name', 'is DNS working?'],
        ['4  traceroute the host', 'where does the path stop?'],
        ['5  connect to the port', 'is the service listening? (curl)'],
      ].map(([a, b], i) => (
        <Box key={a} x={500} y={190 + i * 105} w={720} h={82} label={a} sub={b} labelSize="sm" tone={i === 3 ? 'warning' : 'info'} fill="soft" show={s === 7} delay={i * 0.45} />
      ))}

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        ping: echo request, echo reply, round-trip time. traceroute: TTL 1, 2, 3… and each router that drops a probe at zero names itself.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rising TTL reveals the path',
  steps: [
    { caption: '**ping** sends an **echo request** and the server sends an **echo reply**. Both are ICMP messages (Internet Control Message Protocol), the network\'s own small test-and-report messages. ping prints how long the round trip took.', duration: 11500 },
    { caption: 'Every packet carries a **TTL** (time to live), a counter. Each router subtracts one before forwarding it. At zero, the router drops it and reports "time exceeded", so a packet stuck in a loop cannot circle forever.', duration: 13000 },
    { caption: '**traceroute** uses this on purpose. It sends a probe with **TTL 1**. Router 1 lowers it to zero, drops it and replies "time exceeded". Now we know the first hop and its round-trip time.', duration: 12000 },
    { caption: 'Next probe: **TTL 2**. Router 1 lowers it to 1 and passes it on; router 2 lowers it to zero and reports back. The second hop appears.', duration: 10500 },
    {
      caption: '**TTL 3** gets one router further: router 3 drops it and reports back. Each new probe expires exactly one hop deeper.',
      duration: 10000,
      checkpoint: {
        prompt: 'traceroute now sends a probe with TTL 3. Who sends the reply?',
        options: ['Router 1', 'Router 3', 'The server', 'Nobody'],
        answer: 1,
        explanation: 'Routers 1 and 2 each subtract one (3 → 2 → 1), and router 3 takes it to zero, drops it and reports "time exceeded".',
      },
    },
    { caption: '**TTL 4** is enough to reach the server. It answers itself instead of a router, so traceroute stops. The list of who answered, in order, **is the path**.', duration: 11000 },
    { caption: 'Reading the output: round-trip times grow hop by hop. A sudden jump shows where delay is added. A line of `* * *` just means a router chose not to answer.', duration: 11000 },
    { caption: 'To debug a broken connection, go outward one step at a time: gateway, public IP, DNS, the path, then the actual port. A failed ping alone proves little: some firewalls drop ICMP.', duration: 12500 },
    { caption: 'The interview answer: ping times an echo request and reply. traceroute sends probes with TTL 1, 2, 3…; each router that drops one at zero reports back, revealing the route hop by hop.', duration: 10500 },
  ],
  Scene,
});
