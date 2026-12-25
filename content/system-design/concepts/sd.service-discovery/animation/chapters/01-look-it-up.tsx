'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   caller (orders) ink · registry accent · payments instances info
 *   registrations, heartbeats and calls in flight warning · a dead instance or failed call danger · a new instance success
 * IP addresses are illustrative.
 */

const ORD: Point = [140, 430];
const REG_X = 470;
const INST_X = 830;
type Inst = { ip: string; y: number; from: number; to: number };
const INSTS: Inst[] = [
  { ip: '10.0.0.5', y: 250, from: 0, to: 1 },
  { ip: '10.0.0.7', y: 430, from: 1, to: 5 },
  { ip: '10.0.0.9', y: 610, from: 1, to: 6 },
  { ip: '10.0.0.11', y: 250, from: 6, to: 6 },
];
const ROWS: Record<number, string[]> = { 0: [], 2: ['10.0.0.7:8080', '10.0.0.9:8080'], 5: ['10.0.0.9:8080'], 6: ['10.0.0.9:8080', '10.0.0.11:8080'] };
const toReg = (y: number): Point[] => [[INST_X - 44, y], [REG_X + 142, y === 430 ? 430 : y < 430 ? 380 : 480]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const reg = s >= 2 && diagram;
  const rows = c.pick(ROWS);
  const instTone = (i: Inst): Tone => {
    if (s === 1 && i.ip === '10.0.0.5') return 'danger';
    if (s === 5 && i.ip === '10.0.0.7') return 'danger';
    if (s === 6 && i.ip === '10.0.0.11') return 'success';
    return 'info';
  };
  const visible = (i: Inst) => diagram && s >= i.from && s <= i.to;

  return (
    <>
      <SceneTitle sub="find services by name, not by address">Service discovery</SceneTitle>

      <NetNode kind="server" x={ORD[0]} y={ORD[1]} size={84} label="orders" show={diagram} />
      {INSTS.map((i) => (
        <NetNode key={i.ip} kind="server" x={INST_X} y={i.y} size={80} label="payments" sub={i.ip} tone={instTone(i)} glow={(s === 6 && i.ip === '10.0.0.11') || (s === 4 && i.ip === '10.0.0.7')} show={visible(i)} />
      ))}

      {/* steps 0-1: a hard-coded address */}
      <Arrow from={[ORD[0] + 46, 420]} to={[INST_X - 46, 260]} tone={s === 1 ? 'danger' : 'faint'} dashed={s === 1} show={s <= 1} />
      <Label x={300} y={590} size="xs" mono tone={s === 1 ? 'danger' : 'ink'} show={s <= 1}>
        PAYMENTS = &quot;10.0.0.5:8080&quot;
      </Label>
      {s === 0 && <Travel key="hc-ok" path={[[ORD[0] + 46, 420], [INST_X - 46, 260]]} label="charge" size="xs" duration={1.4} delay={0.5} absorb />}
      {s === 1 && <Travel key="hc-bad" path={[[ORD[0] + 46, 420], [INST_X - 46, 260]]} until={0.9} label="charge" size="xs" duration={1.4} delay={1.2} />}
      <Label x={INST_X} y={175} size="xs" tone="danger" show={s === 1} delay={0.3}>
        replaced
      </Label>
      <Label x={300} y={630} size="xs" tone="danger" show={s === 1} delay={2.4}>
        every call fails
      </Label>

      {/* the registry */}
      <Box x={REG_X} y={430} w={280} h={330} tone="accent" fill="soft" tag="service registry" show={reg} />
      <Table x={350} y={300} columns={['payments']} colW={[240]} rowH={54} rows={rows.map((r) => [r])} rowKeys={rows} highlightRows={s === 6 ? { 1: 'success' } : {}} show={reg} delay={0.2} />
      <Arrow from={[ORD[0] + 46, 430]} to={[REG_X - 142, 430]} tone="faint" head="both" show={reg} />

      {INSTS.map((i) => (
        <Arrow key={`link-${i.ip}`} from={toReg(i.y)[1]!} to={toReg(i.y)[0]!} tone="faint" head="none" show={reg && visible(i)} />
      ))}

      {/* step 2: register */}
      {s === 2 && <Travel key="reg-7" path={toReg(430)} label="register" size="xs" duration={1.2} delay={0.3} absorb />}
      {s === 2 && <Travel key="reg-9" path={toReg(610)} label="register" size="xs" duration={1.2} delay={0.7} absorb />}

      {/* step 3: heartbeats */}
      {s === 3 && <Travel key="hb-7" path={toReg(430)} label="alive" size="xs" duration={1} delay={0.3} absorb />}
      {s === 3 && <Travel key="hb-9" path={toReg(610)} label="alive" size="xs" duration={1} delay={0.6} absorb />}
      {s === 3 && <Travel key="hb-7b" path={toReg(430)} label="alive" size="xs" duration={1} delay={2.6} absorb />}
      {s === 3 && <Travel key="hb-9b" path={toReg(610)} label="alive" size="xs" duration={1} delay={2.9} absorb />}
      <Label x={REG_X} y={640} size="xs" tone="accent" show={s === 3} delay={0.4}>
        every few seconds
      </Label>

      {/* step 4: look up, then call directly */}
      {s === 4 && <Travel key="ask" path={[[ORD[0] + 46, 430], [REG_X - 142, 430]]} label="payments?" size="xs" duration={1} delay={0.3} absorb />}
      {s === 4 && <Travel key="ans" path={[[REG_X - 142, 430], [ORD[0] + 46, 430]]} label="2 addresses" size="xs" tone="accent" duration={1} delay={1.5} absorb />}
      {s === 4 && <Travel key="call" path={[[ORD[0], 384], [ORD[0], 190], [INST_X - 120, 190], [INST_X - 44, 410]]} label="charge" size="xs" duration={1.8} delay={2.8} glow absorb />}
      <Label x={REG_X} y={175} size="xs" tone="muted" show={s === 4} delay={2.8}>
        orders calls 10.0.0.7 directly
      </Label>

      {/* step 5: a silent instance expires */}
      <Label x={INST_X} y={360} size="xs" tone="danger" show={s === 5} delay={0.2}>
        crashed: no heartbeats
      </Label>
      <Label x={REG_X} y={640} size="xs" tone="accent" show={s === 5} delay={1.6}>
        removed after a timeout
      </Label>

      {/* step 6: a new instance joins */}
      {s === 6 && <Travel key="reg-11" path={toReg(250)} label="register" size="xs" tone="success" duration={1.2} delay={0.4} absorb />}
      <Label x={REG_X} y={640} size="xs" tone="success" show={s === 6} delay={1.8}>
        orders changed nothing
      </Label>

      <Table
        x={60}
        y={180}
        columns={['', 'client-side', 'server-side']}
        colW={[260, 300, 320]}
        rowH={62}
        rows={[
          ['asks registry', 'the caller', 'a load balancer'],
          ['picks instance', 'the caller', 'the load balancer'],
          ['caller knows', 'the registry', 'one fixed name'],
        ]}
        show={s === 7}
      />
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 7} delay={0.6}>
        DNS, the internet&apos;s name lookup, is often used as a simple registry.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Instances register and send heartbeats; silent ones expire. Callers look services up by name and get only live addresses.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Look it up',
  steps: [
    { caption: 'Orders calls payments at an address written into its config: `10.0.0.5:8080`, an IP address plus a port. It works, for now.', duration: 9000 },
    { caption: 'That instance is replaced, and two new copies, called **instances**, start at other addresses. Orders still calls the old address, and every call fails, though healthy payments instances are running.', duration: 11500 },
    { caption: 'Enter a **service registry**: a small service that keeps a live list of each service name and its instances\' addresses. Each instance **registers** its address when it starts.', duration: 11000 },
    { caption: 'Every few seconds, each instance sends a **heartbeat**, a short "I\'m alive" message, so the registry knows its list is still true.', duration: 9500 },
    { caption: 'Orders asks the registry "where is payments?", gets the two live addresses, picks one and calls it directly. This is **client-side discovery**.', duration: 11000 },
    {
      caption: 'Instance `10.0.0.7` crashes. Its heartbeats stop, so after a short timeout the registry **removes** it. The next lookup returns only `10.0.0.9`.',
      duration: 11000,
      checkpoint: {
        prompt: 'Instance 10.0.0.7 crashes and stops sending heartbeats. What will the next lookup for payments return?',
        options: ['Both addresses, as before', 'Only 10.0.0.9, after a short timeout', 'Nothing: the registry fails'],
        answer: 1,
        explanation: 'Missing heartbeats make the registry drop the instance, so lookups return only live addresses.',
      },
    },
    { caption: 'Traffic grows and a new instance starts at `10.0.0.11`. It registers itself, and the next lookup includes it. Orders changed nothing.', duration: 10000 },
    { caption: 'Two shapes: in **client-side** discovery the caller asks the registry and picks; in **server-side** discovery the caller sends to a load balancer, which asks the registry. DNS is a common simple registry.', duration: 12000 },
    { caption: 'The interview answer: services find each other by name. Instances register and send heartbeats, silent ones are removed, so lookups return live addresses. Run the registry as several copies and keep timeouts and retries for stale lists.', duration: 12000 },
  ],
  Scene,
});
