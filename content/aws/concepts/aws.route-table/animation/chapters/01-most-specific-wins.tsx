'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   your server ink · VPC router accent · packet in flight warning
 *   matching routes info · the winning route success · dropped packet danger
 * Matches computed with Python's ipaddress module; addresses are illustrative.
 */

const SRV: Point = [110, 620];
const ROUTER: Point = [430, 620];
const TARGET: Record<string, Point> = { local: [860, 250], igw: [860, 430], vpn: [860, 610] };

type Case = { dest: string; match: string[]; win: number; target: keyof typeof TARGET | null };
// rows: 0 = 10.0.0.0/16 local, 1 = 0.0.0.0/0 igw, 2 = 172.16.0.0/16 office VPN
const CASES: Record<number, Case> = {
  2: { dest: '10.0.11.5', match: ['yes', 'yes', 'no'], win: 0, target: 'local' },
  3: { dest: '203.0.113.10', match: ['no', 'yes', 'no'], win: 1, target: 'igw' },
  4: { dest: '172.16.4.2', match: ['no', 'yes', 'yes'], win: 2, target: 'vpn' },
  5: { dest: '203.0.113.10', match: ['no'], win: -1, target: null },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const cs = CASES[s];
  const priv = s === 5;
  const full = [
    ['10.0.0.0/16', 'local'],
    ['0.0.0.0/0', 'internet gw'],
    ['172.16.0.0/16', 'office VPN'],
  ];
  const rows = (priv ? full.slice(0, 1) : full).map((r, i) => [...r, cs ? cs.match[i] ?? '' : '']);
  const hl: Record<number, Tone> = {};
  if (cs) cs.match.forEach((m, i) => { if (m === 'yes') hl[i] = i === cs.win ? 'success' : 'info'; });
  const tgt = cs?.target ? TARGET[cs.target]! : null;

  return (
    <>
      <SceneTitle sub="destination range → next hop; the most specific match wins">Route tables</SceneTitle>

      <Table
        columns={['destination', 'target', 'matches?']}
        rows={rows}
        rowKeys={priv ? ['local'] : ['local', 'igw', 'vpn']}
        x={60}
        y={230}
        colW={[240, 200, 150]}
        rowH={52}
        label={priv ? 'route table of a private subnet' : 'route table of the web subnet'}
        highlightRows={s >= 2 ? hl : {}}
        show={diagram}
        stagger={0.2}
      />

      <NetNode kind="server" x={SRV[0]} y={SRV[1]} size={80} label="web server" sub="10.0.0.12" show={diagram} />
      <Box x={ROUTER[0]} y={ROUTER[1]} w={190} h={70} tone="accent" label="VPC router" labelSize="sm" glow={!!cs} glowTone="accent" show={diagram} />
      <Arrow from={SRV} to={ROUTER} trim={[50, 100]} tone="muted" show={diagram} />
      <Arrow from={[ROUTER[0], ROUTER[1] - 40]} to={[ROUTER[0], 440]} tone="accent" dashed label="looks up" labelSize="xs" labelOffset={-50} show={s >= 1 && diagram} />

      <NetNode kind="server" x={TARGET.local![0]} y={TARGET.local![1]} size={70} label="local" sub="inside this VPC" tone={cs?.target === 'local' ? 'success' : 'ink'} show={diagram && !priv} />
      <NetNode kind="cloud" x={TARGET.igw![0]} y={TARGET.igw![1]} size={70} label="internet gateway" sub="to the internet" tone={cs?.target === 'igw' ? 'success' : 'ink'} show={diagram && !priv} />
      <NetNode kind="server" x={TARGET.vpn![0]} y={TARGET.vpn![1]} size={70} label="office VPN" sub="link to your office" tone={cs?.target === 'vpn' ? 'success' : 'ink'} show={diagram && !priv} />

      {/* the packet */}
      {cs && (
        <Travel
          key={`p${s}`}
          path={tgt ? [[SRV[0] + 45, SRV[1]], ROUTER, [ROUTER[0] + 130, ROUTER[1]], [tgt[0] - 50, tgt[1]]] : [[SRV[0] + 45, SRV[1]], ROUTER]}
          label={`to ${cs.dest}`}
          tone="warning"
          size="xs"
          absorb={!!tgt}
          delay={0.3}
          duration={tgt ? 4.2 : 1.6}
        />
      )}
      <Label x={430} y={710} size="sm" tone={cs && cs.win >= 0 ? 'success' : 'danger'} show={!!cs} delay={1.6}>
        {cs ? (cs.win >= 0 ? `winner: ${full[cs.win]![0]} (${cs.match.filter((m) => m === 'yes').length} matched)` : 'no route matches: dropped') : ''}
      </Label>
      <Label x={720} y={440} size="sm" tone="danger" show={priv} delay={1.8} wrap={380}>
        no 0.0.0.0/0 route, so no way to the internet: this is what makes a subnet private
      </Label>

      <Label x={500} y={430} size="md" wrap={820} show={s === 6} delay={0.2}>
        A route table maps destination ranges to targets. The most specific matching route wins, the local route keeps the VPC connected, and no match means the packet is dropped.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The most specific route wins',
  steps: [
    { caption: 'A web server sends a packet. Before it leaves the subnet, the **VPC router** must decide where it goes. It reads the subnet\'s **route table**: every subnet uses exactly one.', duration: 10500 },
    { caption: 'Each row is a **route**: a destination range and a **target**, the next hop. `local` means inside this VPC; this row is always there. `0.0.0.0/0` has no fixed bits, so it matches **every** address.', duration: 12500 },
    {
      caption: 'A packet to `10.0.11.5` matches two routes: `10.0.0.0/16` and `0.0.0.0/0`. The **most specific** one, the longest prefix, wins. `/16` beats `/0`, so the packet stays inside the VPC.',
      duration: 13500,
      checkpoint: {
        prompt: 'A packet to `10.0.11.5` matches both `10.0.0.0/16 → local` and `0.0.0.0/0 → internet gateway`. Where does it go?',
        options: ['local, inside the VPC', 'the internet gateway', 'whichever row is listed first'],
        answer: 0,
        explanation: 'The longest prefix wins: `/16` is more specific than `/0`. Row order does not matter.',
      },
    },
    { caption: 'A packet to `203.0.113.10` is outside every specific range. Only the catch-all `0.0.0.0/0` matches, so it goes to the **internet gateway**, the VPC\'s door to the internet.', duration: 11000 },
    { caption: 'A packet to `172.16.4.2` matches the office route `/16` and the catch-all `/0`. Again the longer prefix wins: it goes down the office link. Row order never matters, only specificity.', duration: 11500 },
    { caption: 'Now a **private** subnet\'s table: only the `local` row. A packet for the internet matches **nothing**, so the router **drops** it. Missing routes, not firewalls, are why private subnets can\'t reach out.', duration: 12000 },
    { caption: 'The interview answer: a route table maps destination CIDR ranges to targets for a subnet. The VPC picks the most specific matching route, longest prefix wins; the local route keeps all subnets connected; and a packet that matches nothing is dropped.', duration: 13000 },
  ],
  Scene,
});
