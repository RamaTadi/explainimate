'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   router A (does the lookup) info · next hops muted, success when chosen
 *   packet in flight warning · matching rows warning · winning row success
 *   rows that do not match dimmed
 */

type P = readonly [number, number];
const PC: P = [100, 300];
const ROUTER: P = [340, 300];
const HOP_X = 820;

// Router A's routing table, in the order shown on screen
const ROUTES = [
  { prefix: '0.0.0.0', len: 0, hop: 'ISP', note: 'default route', y: 175 },
  { prefix: '10.1.0.0', len: 16, hop: 'router B', note: '', y: 265 },
  { prefix: '10.1.2.0', len: 24, hop: 'router C', note: '', y: 355 },
  { prefix: '192.168.1.0', len: 24, hop: 'local network', note: 'direct', y: 445 },
];

const toInt = (ip: string) => ip.split('.').reduce((a, o) => a * 256 + Number(o), 0);
const matches = (dst: string, prefix: string, len: number) => {
  if (len === 0) return true;
  const shift = 2 ** (32 - len);
  return Math.floor(toInt(dst) / shift) === Math.floor(toInt(prefix) / shift);
};
/** Index of the matching row with the longest prefix. */
const best = (dst: string) => ROUTES.reduce((b, r, i) => (matches(dst, r.prefix, r.len) && r.len > (b < 0 ? -1 : ROUTES[b]!.len) ? i : b), -1);

// destination IP of the packet being looked up, per step
const DST: Record<number, string> = { 0: '10.1.2.7', 1: '10.1.2.7', 2: '10.1.2.7', 3: '10.1.2.7', 4: '10.1.9.4', 5: '8.8.8.8' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dst = DST[s];
  const lookup = dst !== undefined;
  const checked = s >= 2 && lookup;
  const win = s >= 3 && dst ? best(dst) : -1;
  const chain = s === 6;

  const rows = ROUTES.map((r, i) => {
    const m = dst ? matches(dst, r.prefix, r.len) : false;
    return [`${r.prefix}/${r.len}`, r.hop, checked ? (m ? `yes, ${r.len} bits` : 'no') : '', i] as const;
  });
  const highlight: Record<number, Tone> = {};
  const dim: number[] = [];
  if (checked && dst) {
    ROUTES.forEach((r, i) => {
      if (!matches(dst, r.prefix, r.len)) dim.push(i);
      else highlight[i] = i === win ? 'success' : 'warning';
    });
  }

  return (
    <>
      <SceneTitle sub="read the destination, find the longest match, pass it on">How a router forwards a packet</SceneTitle>

      {/* the lookup view: steps 0 to 5 */}
      <NetNode kind="client" x={PC[0]} y={PC[1]} size={80} label="sender" show={lookup} />
      <Box x={ROUTER[0]} y={ROUTER[1]} w={220} h={86} label="router A" sub="reads the destination" labelSize="sm" tone="info" fill="soft" glow={s === 2} glowTone="info" show={lookup} />
      {ROUTES.map((r, i) => (
        <Box key={r.hop} x={HOP_X} y={r.y} w={230} h={62} label={r.hop} sub={r.note || undefined} labelSize="sm" tone={win === i ? 'success' : 'muted'} fill={win === i ? 'soft' : 'surface'} glow={win === i} glowTone="success" show={lookup} />
      ))}
      {ROUTES.map((r, i) => (
        <Arrow key={r.hop} from={[ROUTER[0] + 110, ROUTER[1]]} to={[HOP_X - 115, r.y]} trim={[6, 10]} tone={win === i ? 'success' : 'faint'} dashed={win !== i} width="hair" show={lookup} />
      ))}

      {lookup && <Travel key={`in${s}`} path={[[PC[0] + 45, PC[1] - 70], [ROUTER[0] - 20, PC[1] - 70]]} label={`to ${dst}`} size="xs" tone="warning" duration={1.2} delay={0.2} />}
      <Label x={ROUTER[0]} y={395} size="sm" tone="info" mono show={lookup && s >= 1}>
        {`destination ${dst ?? ''}`}
      </Label>

      {lookup && win >= 0 && (
        <Travel key={`out${s}`} path={[[ROUTER[0] + 115, ROUTER[1]], [HOP_X - 125, ROUTES[win]!.y]]} label={dst} size="xs" tone="warning" glow absorb duration={1.3} delay={s === 3 ? 1.4 : 1.8} />
      )}

      <Table
        x={70}
        y={500}
        label="router A's routing table"
        columns={['destination network', 'next hop', 'matches?']}
        colW={[330, 290, 240]}
        rowH={46}
        rows={rows.map((r) => [r[0], r[1], r[2]])}
        highlightRows={highlight}
        dimRows={dim}
        show={lookup && s >= 1}
        delay={s === 1 ? 0.4 : 0}
      />

      {/* step 6: hop by hop */}
      {[
        { k: 'a', label: 'router A', sub: 'my table: go to C', x: 140 },
        { k: 'c', label: 'router C', sub: 'my table: go to D', x: 380 },
        { k: 'd', label: 'router D', sub: 'my table: local', x: 620 },
        { k: 'h', label: '10.1.2.7', sub: 'the destination', x: 860 },
      ].map((n, i) => (
        <Box key={n.k} x={n.x} y={330} w={200} h={90} label={n.label} sub={n.sub} labelSize="sm" tone={i === 3 ? 'success' : 'info'} fill="soft" show={chain} delay={i * 0.5} />
      ))}
      {[140, 380, 620].map((x, i) => (
        <Arrow key={x} from={[x + 100, 330]} to={[x + 140, 330]} tone="muted" show={chain} delay={0.5 + i * 0.5} />
      ))}
      {chain && <Travel key="chain" path={[[140, 255], [380, 255], [620, 255], [860, 255]]} label="packet" size="xs" tone="warning" duration={4} delay={0.6} />}
      <Label x={500} y={470} size="sm" tone="muted" wrap={760} show={chain} delay={2.4}>
        Each router makes one local decision. None of them knows the whole path.
      </Label>

      {/* step 7: static vs dynamic */}
      <Box x={270} y={380} w={400} h={250} tag="static routing" label="an admin types the rows" sub="simple · does not adapt to failures" labelSize="sm" tone="muted" fill="soft" show={s === 7} />
      <Box x={730} y={380} w={400} h={250} tag="dynamic routing" label="routers share routes" sub="a routing protocol · updates on failure" labelSize="sm" tone="info" fill="soft" show={s === 7} delay={0.4} />

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        Read only the destination IP. Of all matching rows, the longest prefix wins. Send it to that row's next hop, or to the default route.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Longest prefix match',
  steps: [
    { caption: 'A **router** joins networks. A packet for `10.1.2.7` arrives at router A, and the router has one job: choose the **next hop**, the neighbour that gets the packet one step closer.', duration: 10000 },
    { caption: 'Router A keeps a **routing table**. Each row names a destination network in CIDR form, such as `10.1.2.0/24` ("the first 24 bits must match"), and the next hop for it.', duration: 11000 },
    { caption: 'The router reads only the **destination IP** and checks every row. `/0` matches everything. `10.1.0.0/16` matches the first two numbers. `10.1.2.0/24` matches the first three. The last row does not match.', duration: 12500 },
    {
      caption: 'Three rows match, and the most specific one wins: the **longest prefix match**. `/24` beats `/16` beats `/0`, so the packet goes to **router C**.',
      duration: 11500,
      checkpoint: {
        prompt: 'Three rows match `10.1.2.7`: /0 (ISP), /16 (router B) and /24 (router C). Where does the packet go?',
        options: ['ISP, the first row', 'Router B', 'Router C', 'All three'],
        answer: 2,
        explanation: 'The most specific match wins. A /24 row says more about where 10.1.2.7 lives than a /16 or the catch-all /0.',
      },
    },
    { caption: 'A packet for `10.1.9.4` matches `/0` and `/16`, but not `10.1.2.0/24` (its third number is 9). The longest match is now `/16`, so it goes to **router B**.', duration: 10500 },
    { caption: '`8.8.8.8` matches no specific row. Only `0.0.0.0/0` fits: the **default route**, the catch-all that sends unknown traffic to the ISP (internet service provider).', duration: 10500 },
    { caption: 'Forwarding is **hop by hop**. Router C repeats the same lookup with its own table, then D does, until a router has the destination on its own local network.', duration: 11000 },
    { caption: 'Who fills the table? With **static routing** an administrator types the rows. With **dynamic routing** routers run a routing protocol, telling neighbours which networks they reach, and routes update when a link fails.', duration: 12000 },
    { caption: 'The interview answer: a router forwards on the destination IP only, picks the longest matching prefix in its routing table, and hands the packet to that next hop, with a default route for the rest.', duration: 10500 },
  ],
  Scene,
});
