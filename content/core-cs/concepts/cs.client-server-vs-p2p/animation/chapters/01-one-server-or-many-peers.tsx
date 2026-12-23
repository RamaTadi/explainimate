'use client';
import { Arrow, Box, Cells, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   server info · clients ink · peers accent · requests muted
 *   data (file / pieces) warning · overload / failure danger · capacity gained success
 * Loads and piece counts are illustrative.
 */

const SERVER: [number, number] = [500, 250];
const CLIENT_X = [170, 390, 610, 830];
const CY = 560;

type Peer = { id: string; x: number; y: number };
const PEERS: Peer[] = [
  { id: 'P1', x: 220, y: 240 },
  { id: 'P2', x: 780, y: 240 },
  { id: 'P3', x: 220, y: 540 },
  { id: 'P4', x: 780, y: 540 },
];
const NEW: Peer = { id: 'P5', x: 500, y: 390 };
const P = Object.fromEntries([...PEERS, NEW].map((p) => [p.id, [p.x, p.y] as [number, number]]));

// which of the 4 pieces each peer holds, before and after the swaps
const BEFORE: Record<string, (number | null)[]> = {
  P1: [1, 2, 3, 4],
  P2: [1, null, null, null],
  P3: [null, 2, null, null],
  P4: [null, null, 3, null],
};
const AFTER: Record<string, (number | null)[]> = {
  P1: [1, 2, 3, 4],
  P2: [1, 2, 3, null],
  P3: [1, 2, null, 4],
  P4: [null, 2, 3, 4],
};
const SWAPS: [string, string, number][] = [
  ['P1', 'P4', 4],
  ['P2', 'P3', 1],
  ['P3', 'P2', 2],
  ['P4', 'P2', 3],
  ['P1', 'P3', 4],
  ['P3', 'P4', 2],
];
const JOIN: [string, string, number][] = [
  ['P1', 'P5', 1],
  ['P2', 'P5', 2],
  ['P4', 'P5', 3],
  ['P3', 'P5', 4],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cs = s <= 1;
  const p2p = s === 2 || s === 3;
  const pieces = s >= 3 ? AFTER : BEFORE;
  const hl = (v: (number | null)[]) => Object.fromEntries(v.map((n, i) => [i, n === null ? undefined : 'warning']).filter(([, t]) => t)) as Record<number, Tone>;

  return (
    <>
      <SceneTitle sub="who does the serving?">Client-server vs peer-to-peer</SceneTitle>

      {/* steps 0-1: client-server */}
      <NetNode kind="server" x={SERVER[0]} y={SERVER[1]} size={120} label="server" sub="owns the data" tone={s === 1 ? 'danger' : 'info'} glow={s === 1} show={cs} />
      {CLIENT_X.map((x, i) => (
        <NetNode key={`c${i}`} kind="client" x={x} y={CY} size={90} label={`client ${i + 1}`} tone="ink" show={cs} delay={0.1 * i} />
      ))}
      {CLIENT_X.map((x, i) => (
        <Arrow key={`ca${i}`} from={[x, CY - 50]} to={[SERVER[0] + (x - 500) * 0.2, SERVER[1] + 140]} head="none" tone="muted" show={cs} draw={false} />
      ))}
      {s === 0 && CLIENT_X.map((x, i) => <Travel key={`rq${i}`} path={[[x, CY - 50], [SERVER[0] + (x - 500) * 0.2, SERVER[1] + 140]]} label="GET" size="xs" tone="muted" absorb delay={0.4 + i * 0.3} duration={1.1} />)}
      {s === 0 && CLIENT_X.map((x, i) => <Travel key={`rs${i}`} path={[[SERVER[0] + (x - 500) * 0.2, SERVER[1] + 140], [x, CY - 50]]} label="file" size="xs" tone="warning" absorb delay={2.2 + i * 0.3} duration={1.4} />)}
      <Meter x={640} y={210} w={280} value={s === 1 ? 1 : 0.4} tone={s === 1 ? 'danger' : 'info'} label="server upload in use" valueLabel={s === 1 ? 'full' : undefined} show={cs} delay={0.3} />
      <Label x={500} y={690} size="sm" tone="danger" wrap={860} show={s === 1} delay={0.8}>
        Thousands of clients share one server. If it fails, nobody gets the file.
      </Label>

      {/* steps 2-3: peer-to-peer swarm */}
      {PEERS.map((p, i) => (
        <NetNode key={p.id} kind="client" x={p.x} y={p.y} size={80} label={p.id} tone="accent" show={p2p} delay={0.1 * i} />
      ))}
      {PEERS.map((p) => (
        <Cells key={`k${p.id}`} x={p.x - 80} y={p.y + 120} cell={36} gap={6} indices={false} values={pieces[p.id]!} highlight={hl(pieces[p.id]!)} show={p2p} />
      ))}
      {s === 2 && SWAPS.map(([a, b, n], i) => <Travel key={`sw${i}`} path={[P[a]!, P[b]!]} label={String(n)} size="xs" tone="warning" absorb delay={0.6 + i * 0.5} duration={1.6} />)}
      <Label x={500} y={718} size="sm" tone="muted" show={s === 2} delay={0.3}>
        a file split into pieces 1 to 4
      </Label>

      <NetNode kind="client" x={NEW.x} y={NEW.y} size={80} label="P5 (new)" tone="success" glow show={s === 3} delay={0.2} />
      {s === 3 && JOIN.map(([a, b, n], i) => <Travel key={`j${i}`} path={[P[a]!, P[b]!]} label={String(n)} size="xs" tone="warning" absorb delay={0.8 + i * 0.25} duration={1.4} />)}
      {s === 3 && <Travel key="up5" path={[P.P5!, P.P4!]} label="1" size="xs" tone="success" absorb delay={3} duration={1.4} />}
      <Label x={500} y={718} size="sm" tone="success" show={s === 3} delay={3.4}>
        P5 downloads from many at once, then uploads too
      </Label>

      {/* step 4: trade-offs */}
      <Table
        x={60}
        y={170}
        columns={['', 'client-server', 'peer-to-peer']}
        colW={[240, 320, 320]}
        rowH={64}
        rows={[
          ['who serves', 'one server', 'every peer'],
          ['more users', 'server busier', 'more capacity'],
          ['failure', 'it stops everyone', 'others carry on'],
          ['control', 'easy to secure', 'hard to control'],
          ['examples', 'web, email, banks', 'BitTorrent'],
        ]}
        highlightCols={{ 1: 'info', 2: 'accent' }}
        show={s === 4}
      />
      <Box x={500} y={620} w={860} h={70} label="Hybrid: a server helps peers find each other, then data flows direct" labelSize="sm" tone="ink" show={s === 4} delay={0.8} />

      <Label x={500} y={380} size="md" wrap={820} show={s === 5} delay={0.2}>
        Client-server: a central server owns the data and answers everyone. Easy control, but a bottleneck. Peer-to-peer: every machine serves; capacity grows with users.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One server or many peers',
  steps: [
    { caption: '**Client-server**: each **client** sends a request, and one central **server**, which owns the data, sends the file back. Roles are fixed: clients ask, the server answers. The web and email work like this.', duration: 11000 },
    { caption: 'Every client draws on the **same** server. As users grow, its upload is shared ever more thinly, so it must be scaled up. And if it goes down, nobody is served: a **single point of failure**.', duration: 11000 },
    { caption: '**Peer-to-peer (P2P)**: every machine, a **peer**, is both client and server. The file is split into pieces. Peers swap the pieces they have straight with each other, with no server in the middle.', duration: 12000 },
    {
      caption: 'A new peer, P5, joins. It downloads different pieces from several peers **at once**, and as soon as it has a piece it **uploads** it to others. Each newcomer adds capacity as well as demand.',
      duration: 12000,
      checkpoint: {
        prompt: 'A fifth peer joins the swarm. Does the swarm as a whole get more capacity or less?',
        options: ['Less: one more mouth to feed', 'More: the new peer also uploads pieces', 'The same'],
        answer: 1,
        explanation: 'In peer-to-peer every peer serves as well as downloads, so each newcomer adds upload capacity. In client-server only the server serves, so each new client just adds load.',
      },
    },
    { caption: 'The trade-off: client-server gives **control** (one place to secure, update and trust) but concentrates load and failure. P2P **scales with its users** and survives failures, but nobody is in charge. Many apps mix them.', duration: 12500 },
    { caption: 'The interview answer: in client-server a central server owns the data and answers clients: easy to control, but a bottleneck and single point of failure. In P2P each peer is both client and server, so capacity grows with users.', duration: 11500 },
  ],
  Scene,
});
