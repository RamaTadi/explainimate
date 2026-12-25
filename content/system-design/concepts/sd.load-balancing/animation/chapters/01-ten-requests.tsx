'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   clients and requests in flight warning · the load balancer accent
 *   servers ink, their load bars info · an overloaded server danger · a balanced result success
 */

type S = 'A' | 'B' | 'C';
const SRV: S[] = ['A', 'B', 'C'];
const SY: Record<S, number> = { A: 270, B: 440, C: 610 };
const SX = 640;
const LB: Point = [330, 440];
const IN: Point = [90, 440];
const METER_X = 720;
const METER_W = 240;
const MAX = 8;

// Ten requests. Before they arrive, C is busy with slow report requests: A 1, B 0, C 4 open connections.
const START: Record<S, number> = { A: 1, B: 0, C: 4 };
const RR: S[] = ['A', 'B', 'C', 'A', 'B', 'C', 'A', 'B', 'C', 'A'];
// least connections, ties broken A then B then C (computed: open counts end 5 / 5 / 5)
const LC: S[] = ['B', 'A', 'B', 'A', 'B', 'A', 'B', 'A', 'B', 'C'];
// IP hash: each client's address always hashes to the same server (illustrative mapping)
const CLIENTS = [
  { ip: '10.0.0.11', s: 'B' as S, y: 250 },
  { ip: '10.0.0.27', s: 'A' as S, y: 370 },
  { ip: '10.0.0.38', s: 'B' as S, y: 490 },
  { ip: '10.0.0.40', s: 'C' as S, y: 610 },
];
const IPSEQ = [0, 1, 0, 2, 3, 0, 1, 0, 2, 0];

const GAP = 0.5;
const count = (seq: S[], s: S) => seq.filter((x) => x === s).length;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const algo = c.pick<string>({ 0: 'ten new requests', 1: 'round robin', 3: 'least connections', 4: 'IP hash', 5: 'summary' });
  const seq: S[] | null = s === 1 || s === 2 ? RR : s === 3 ? LC : s === 4 ? IPSEQ.map((i) => CLIENTS[i]!.s) : null;
  const base: Record<S, number> = s === 4 ? { A: 0, B: 0, C: 0 } : START;
  const open = (k: S) => base[k] + (seq ? count(seq, k) : 0);
  const flying = s === 1 || s === 3 || s === 4;
  const diagram = s <= 4;
  const endT = 0.4 + 10 * GAP + 1.4;
  const tone = (k: S): Tone => (s === 2 && k === 'C' ? 'danger' : s === 3 ? 'success' : s === 4 && k === 'B' ? 'danger' : 'info');

  const path = (i: number, k: S): Point[] => {
    const from: Point = s === 4 ? [150, CLIENTS[IPSEQ[i]!]!.y] : IN;
    return [from, LB, [SX - 50, SY[k]]];
  };

  return (
    <>
      <SceneTitle sub="the same ten requests, three different rules">Load-balancing algorithms</SceneTitle>
      <Box x={500} y={160} w={420} h={56} label={algo} labelSize="sm" tone="accent" fill="soft" show={diagram} />

      {/* clients: one arrow of traffic, or four addresses for IP hash */}
      <NetNode kind="client" x={IN[0]} y={IN[1]} size={80} tone="warning" label="clients" show={diagram && s !== 4} />
      {CLIENTS.map((cl) => (
        <Box key={cl.ip} x={90} y={cl.y} w={150} h={48} label={cl.ip} mono labelSize="xs" tone="warning" fill="soft" show={s === 4} />
      ))}

      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={100} tone="accent" label="load balancer" show={diagram} />
      {SRV.map((k) => (
        <NetNode key={k} kind="server" x={SX} y={SY[k]} size={90} tone={tone(k) === 'danger' ? 'danger' : 'ink'} label={`server ${k}`} show={diagram} glow={(s === 2 && k === 'C') || (s === 4 && k === 'B')} />
      ))}

      {/* load bars: open connections (requests received, for IP hash) */}
      <Label x={METER_X} y={190} anchor="start" size="sm" tone="muted" show={diagram && s !== 4}>
        open connections
      </Label>
      <Label x={METER_X} y={190} anchor="start" size="sm" tone="muted" show={s === 4}>
        requests received
      </Label>
      {SRV.map((k) => (
        <Meter key={k} x={METER_X} y={SY[k] - 8} w={METER_W} value={diagram ? open(k) / MAX : 0} tone={tone(k)} duration={flying ? 10 * GAP : 0.6} delay={flying ? 1.2 : 0} show={diagram} />
      ))}
      {SRV.map((k) => (
        <Label key={`${k}-${s}`} x={METER_X + METER_W} y={SY[k] + 34} anchor="end" size="sm" mono weight={650} tone={tone(k)} show={diagram} delay={flying ? endT : 0.3}>
          {s === 0 ? `${START[k]} open` : s === 4 ? `${open(k)} received` : `${open(k)} open  (+${seq ? count(seq, k) : 0})`}
        </Label>
      ))}

      {/* the ten requests travel through the balancer */}
      {flying && seq && seq.map((k, i) => <Travel key={`${s}-${i}`} path={path(i, k)} label={String(i + 1)} tone="warning" delay={0.4 + i * GAP} duration={1.4} absorb />)}

      <Label x={500} y={712} size="sm" tone="danger" wrap={900} show={s === 2} delay={0.4}>
        round robin never looks at how busy a server is
      </Label>
      <Label x={500} y={712} size="sm" tone="success" wrap={900} show={s === 3} delay={endT}>
        the idle servers were topped up first: every server ends at 5
      </Label>
      <Label x={500} y={712} size="sm" tone="muted" wrap={900} show={s === 4} delay={endT}>
        same address, same server, every time (mapping is illustrative)
      </Label>

      <Table
        x={40}
        y={170}
        columns={['algorithm', 'picks', 'good when']}
        colW={[280, 300, 340]}
        rowH={78}
        rows={[
          ['round robin', 'next server in turn', 'requests all alike'],
          ['least connections', 'fewest open now', 'request costs vary'],
          ['IP hash', 'hash(client IP)', 'a client must return'],
        ]}
        highlightRows={{ 1: 'success' }}
        show={s >= 5}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={880} show={s >= 6} delay={0.2}>
        Least connections is a safe default when some requests are slow.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Ten requests, three rules',
  steps: [
    {
      caption: 'A **load balancer** must choose a server for every request. The rule it uses is the **load-balancing algorithm**. Right now server C is busy with slow report requests: it has 4 **open connections** (requests still being worked on), A has 1 and B has 0.',
      duration: 13000,
    },
    {
      caption: '**Round robin** hands requests out in turn: A, B, C, A, B, C… Ten requests give A four and B and C three each. Simple, and fair when every request costs the same.',
      duration: 12000,
    },
    {
      caption: 'But round robin never asks how busy a server is. C was already the busiest and now has 7 open connections while B has 3. Requests on C wait; users on C see slow pages.',
      duration: 11000,
    },
    {
      caption: '**Least connections** sends each request to the server with the fewest open connections right now. It fills up B and A first and gives C only one: every server ends at 5.',
      duration: 13000,
      checkpoint: {
        prompt: 'Same start (A 1, B 0, C 4). With least connections, which server gets the fewest of the ten new requests?',
        options: ['A', 'B', 'C', 'They each get about three'],
        answer: 2,
        explanation: 'C already has the most open connections, so it is the last choice. It only gets a request once A and B have caught up to it.',
      },
    },
    {
      caption: '**IP hash** turns the client\'s IP address into a number and takes it modulo 3, so the same client always lands on the same server. Handy when a server keeps per-client data, but a busy client makes one server hot: here B gets 7 of 10.',
      duration: 14000,
    },
    { caption: 'Side by side: round robin is simplest, least connections adapts to slow requests, IP hash keeps a client on one server at the cost of uneven load.', duration: 10000 },
    {
      caption: 'The interview answer: round robin rotates through servers and suits equal requests; least connections picks the server with the fewest active requests and handles uneven work; IP hash pins a client to a server.',
      duration: 12000,
    },
  ],
  Scene,
});
