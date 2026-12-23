'use client';
import { Box, Label, Meter, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   new laptop info · DHCP server (home router) accent · other devices muted
 *   broadcast messages warning · server replies accent · settings received success
 */

type P = readonly [number, number];
const LAPTOP: P = [160, 300];
const SERVER: P = [840, 300];
const OTHERS = [
  { k: 'phone', label: 'phone', at: [500, 190] as P },
  { k: 'printer', label: 'printer', at: [500, 410] as P },
];
const L = LAPTOP[0] + 100; // laptop right edge
const R = SERVER[0] - 110; // server left edge

const CONFIG = [
  ['IP address', '192.168.1.23'],
  ['subnet mask', '255.255.255.0'],
  ['gateway', '192.168.1.1'],
  ['DNS server', '192.168.1.1'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const net = s <= 5;
  const configured = s >= 4;
  const leaseRow = s >= 2 ? [['192.168.1.23', s >= 4 ? 'laptop, 1 day' : s === 3 ? 'requested' : 'offered']] : [['192.168.1.23', 'free']];

  // a broadcast reaches every device on the local network
  const broadcast = (k: string, label: string) => (
    <>
      <Travel key={`${k}s`} path={[[L, LAPTOP[1] - 20], [R, SERVER[1] - 20]]} label={label} size="xs" tone="warning" absorb duration={1.6} delay={0.3} />
      {OTHERS.map((o) => (
        <Travel key={`${k}${o.k}`} path={[[L, LAPTOP[1] - 20], [o.at[0] - 90, o.at[1]]]} label={label} size="xs" tone="warning" absorb duration={1.1} delay={0.3} />
      ))}
    </>
  );

  return (
    <>
      <SceneTitle sub="a new device gets its settings in four messages">DHCP</SceneTitle>

      <Box x={LAPTOP[0]} y={LAPTOP[1]} w={200} h={90} label="new laptop" sub={configured ? '192.168.1.23' : s >= 2 ? 'offered .23' : 'no IP yet'} labelSize="sm" tone="info" fill="soft" glow={s === 4} glowTone="success" show={net} />
      <Box x={SERVER[0]} y={SERVER[1]} w={220} h={90} label="home router" sub="DHCP server" labelSize="sm" tone="accent" fill="soft" show={net} glow={s === 2} glowTone="accent" />
      {OTHERS.map((o) => (
        <Box key={o.k} x={o.at[0]} y={o.at[1]} w={170} h={62} label={o.label} labelSize="sm" tone="muted" fill="surface" show={net} />
      ))}
      <Label x={500} y={462} size="xs" tone="faint" show={s === 1} delay={1.6}>
        phone and printer: "not for me", ignored
      </Label>

      {s === 1 && broadcast('d', 'Discover')}
      {s === 2 && <Travel key="offer" path={[[R, SERVER[1] + 20], [L, LAPTOP[1] + 20]]} label="Offer: 192.168.1.23?" size="xs" tone="accent" absorb duration={1.6} delay={0.4} />}
      {s === 3 && broadcast('r', 'Request .23')}
      {s === 4 && <Travel key="ack" path={[[R, SERVER[1] + 20], [L, LAPTOP[1] + 20]]} label="Acknowledge" size="xs" tone="success" glow absorb duration={1.6} delay={0.3} />}

      {/* the laptop's settings and the server's pool */}
      <Table
        x={50}
        y={505}
        label="laptop settings"
        columns={['setting', 'value']}
        colW={[200, 250]}
        rowH={44}
        rows={CONFIG.map(([k, v]) => [k!, configured ? v! : '?'])}
        highlightRows={configured ? { 0: 'success', 1: 'success', 2: 'success', 3: 'success' } : {}}
        show={net}
        delay={0.2}
        stagger={s === 4 ? 0.2 : 0}
      />
      <Table
        x={560}
        y={505}
        label="server's address pool"
        columns={['address', 'status']}
        colW={[200, 190]}
        rowH={44}
        rows={leaseRow}
        rowKeys={['pool']}
        highlightRows={s >= 2 ? { 0: 'accent' } : {}}
        show={net}
        delay={0.2}
      />

      {/* step 5: the lease clock */}
      <Meter x={560} y={665} w={390} value={s === 5 ? 0.5 : 0} tone="accent" label="lease used" valueLabel="renew at half" duration={2.5} delay={0.4} show={s === 5} />

      {/* step 6: the four messages */}
      {[
        ['Discover', 'laptop broadcasts', 'warning'],
        ['Offer', 'server proposes an IP', 'accent'],
        ['Request', 'laptop broadcasts "I take it"', 'warning'],
        ['Acknowledge', 'server confirms + settings', 'success'],
      ].map(([a, b, t], i) => (
        <Box key={a} x={500} y={200 + i * 110} w={640} h={86} label={`${'DORA'[i]}  ${a}`} sub={b} labelSize="sm" tone={t as 'warning'} fill="soft" show={s === 6} delay={i * 0.4} />
      ))}

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Discover, Offer, Request, Acknowledge: the device gets an IP, mask, gateway and DNS server, on a lease it must renew.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Discover, Offer, Request, Acknowledge',
  steps: [
    { caption: 'A laptop joins the Wi-Fi with **no IP address**. It needs four settings: an address, a subnet mask, a gateway and a DNS server. **DHCP** (Dynamic Host Configuration Protocol) hands them out automatically.', duration: 12000 },
    {
      caption: '**Discover.** The laptop **broadcasts**: one message to every device on the local network, asking "is there a DHCP server?". The phone and the printer ignore it.',
      duration: 11000,
      checkpoint: {
        prompt: 'The laptop has no IP address and does not know where the DHCP server is. How can it send its first message?',
        options: ['It cannot send anything yet', 'It sends to every device on the local network (a broadcast)', 'It asks DNS for the server'],
        answer: 1,
        explanation: 'A broadcast goes to every device on the local network, so it needs no known destination. Only a DHCP server answers it.',
      },
    },
    { caption: '**Offer.** The DHCP server, here the home router, picks a free address from its pool, `192.168.1.23`, and offers it to the laptop.', duration: 9500 },
    { caption: '**Request.** The laptop broadcasts "I take 192.168.1.23". Broadcasting lets any other DHCP server on the network know its own offer was not chosen.', duration: 10000 },
    { caption: '**Acknowledge.** The server confirms. The laptop now has its IP address, subnet mask, gateway (the router for everything else) and DNS server, and can talk to the internet.', duration: 11500 },
    { caption: 'The address is a **lease**, lent for a time. The laptop renews it about halfway through while it stays connected. If it leaves, the lease runs out and the address goes back to the pool.', duration: 11500 },
    { caption: 'Four messages, remembered as **DORA**: Discover, Offer, Request, Acknowledge. Two are broadcasts from the device, two are replies from the server.', duration: 9000 },
    { caption: 'The interview answer: DHCP configures a joining device automatically. It broadcasts Discover, a server Offers an address, the device Requests it and the server Acknowledges, on a renewable lease.', duration: 10500 },
  ],
  Scene,
});
