'use client';
import { Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   browser ink · Route 53 accent · load balancer info · question in flight warning
 *   answer success · broken option danger
 * IP addresses come from the documentation ranges and are illustrative.
 */

const U: Point = [130, 290];
const R: Point = [500, 290];
const LB: Point = [860, 290];
const ask: Point[] = [[U[0] + 46, U[1] - 14], [R[0] - 56, R[1] - 14]];
const reply: Point[] = [[R[0] - 56, R[1] + 14], [U[0] + 46, U[1] + 14]];
const toLb: Point[] = [[R[0] + 56, R[1] - 14], [LB[0] - 56, LB[1] - 14]];
const fromLb: Point[] = [[LB[0] - 56, LB[1] + 14], [R[0] + 56, R[1] + 14]];

const ROWS = [
  ['api.example.com', 'A', '203.0.113.10'],
  ['www.example.com', 'CNAME', 'example.com'],
  ['example.com', 'alias', '→ my load balancer'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const net = s <= 6;
  const rowTone = c.pick<Record<number, 'accent' | 'success'>>({ 0: {}, 2: { 0: 'accent' }, 3: { 1: 'accent' }, 4: {}, 6: { 2: 'success' }, 7: { 0: 'accent', 1: 'accent', 2: 'success' } });
  const lbIp = s === 4 ? '198.51.100.42' : '198.51.100.7';

  return (
    <>
      <SceneTitle sub={s === 0 ? 'a name must become an IP address' : 'hosted zone: example.com'}>Route 53: AWS's DNS</SceneTitle>

      <NetNode kind="client" x={U[0]} y={U[1]} size={92} label="browser" show={net} />
      <NetNode kind="cloud" x={R[0]} y={R[1]} size={100} label="Route 53" sub="answers DNS lookups" tone="accent" show={net} glow={s === 6} />
      <NetNode kind="lb" x={LB[0]} y={LB[1]} size={92} label="load balancer" sub={`IP now: ${lbIp}`} tone="info" show={net && s >= 4} glow={s === 4} />

      {/* step 0: the question */}
      {s === 0 && <Travel key="q0" path={ask} label="shop.example.com?" w={250} delay={0.4} duration={1.4} absorb />}
      <Label x={500} y={470} size="sm" tone="muted" wrap={820} show={s === 0} delay={1.6}>
        Before connecting, the browser must turn the name into an IP address. On AWS, Route 53 gives that answer.
      </Label>

      {/* the hosted zone's records */}
      <Table x={70} y={450} columns={['name', 'type', 'value']} colW={[330, 150, 400]} rowH={56} rows={ROWS} highlightRows={rowTone} show={s >= 1 && s <= 3 || s === 6 || s === 7} />
      <Label x={500} y={180} size="sm" tone="muted" show={s === 1} delay={0.6}>
        registrar → this zone's name servers (NS records)
      </Label>

      {/* step 2: A record */}
      {s === 2 && <Travel key="q2" path={ask} label="api…?" delay={0.2} duration={1} absorb />}
      {s === 2 && <Travel key="a2" path={reply} label="203.0.113.10" w={200} tone="success" delay={1.5} duration={1} />}

      {/* step 3: CNAME, two lookups */}
      {s === 3 && <Travel key="q3" path={ask} label="www…?" delay={0.2} duration={1} absorb />}
      {s === 3 && <Travel key="a3" path={reply} label="example.com" w={190} tone="warning" delay={1.4} duration={1} absorb />}
      {s === 3 && <Travel key="q3b" path={ask} label="example.com?" w={190} delay={2.6} duration={1} absorb />}
      {s === 3 && <Travel key="a3b" path={reply} label="IP" tone="success" delay={3.8} duration={1} />}
      <Label x={315} y={200} size="sm" weight={650} tone="warning" show={s === 3} delay={2.6}>
        lookup 2
      </Label>

      {/* step 4-5: the apex problem */}
      <Label x={500} y={500} size="sm" tone="muted" wrap={760} show={s === 4} delay={0.8}>
        The bare domain example.com (the zone apex) must reach the load balancer, but its IP addresses change over time.
      </Label>
      <Box x={290} y={480} w={420} h={84} label="A: example.com → 198.51.100.7" sub="hard-coded IP goes stale" tone="danger" fill="soft" labelSize="sm" show={s === 5} />
      <Box x={290} y={600} w={420} h={84} label="CNAME at example.com" sub="not allowed at the apex" tone="danger" fill="soft" labelSize="sm" show={s === 5} delay={0.4} />
      <Box x={740} y={540} w={440} h={110} label="alias: example.com → load balancer" sub="allowed at apex, follows IP changes" tone="success" fill="soft" labelSize="sm" glow show={s === 5} delay={0.9} />

      {/* step 6: alias in action */}
      {s === 6 && <Travel key="q6" path={ask} label="example.com?" w={190} delay={0.2} duration={1} absorb />}
      {s === 6 && <Travel key="l6" path={toLb} label="current IPs?" w={180} tone="info" delay={1.3} duration={0.9} absorb />}
      {s === 6 && <Travel key="l6b" path={fromLb} label="198.51.100.7" w={190} tone="info" delay={2.3} duration={0.9} absorb />}
      {s === 6 && <Travel key="a6" path={reply} label="198.51.100.7" w={190} tone="success" delay={3.3} duration={1} />}

      {/* step 7: summary */}
      <Label x={500} y={230} size="md" weight={650} tone="ink" show={s === 7}>
        {'A: name → IP\nCNAME: name → another name\nalias: name → AWS resource'}
      </Label>
      <Label x={500} y={360} size="sm" tone="muted" wrap={860} show={s === 7} delay={0.4}>
        Every record also has a TTL (time to live): how long resolvers may cache the answer before asking again.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Name to answer',
  steps: [
    { caption: 'A browser wants `shop.example.com`, but it can only connect to an **IP address**. **Route 53** is AWS\'s **DNS** service: it answers "which address is this name?"', duration: 9000 },
    { caption: 'You create a **hosted zone** for `example.com`: a container of **records**, each with a name, a type and a value. The registrar (who sold you the domain) sends lookups to this zone\'s name servers.', duration: 11000 },
    { caption: 'An **A record** maps a name straight to an IPv4 address. The browser asks for `api.example.com` and gets `203.0.113.10` back in one lookup.', duration: 9000 },
    { caption: 'A **CNAME** (canonical name) maps a name to **another name**. Asking for `www.example.com` returns `example.com`, so the resolver must make a **second** lookup to reach an IP.', duration: 11000 },
    { caption: 'Now the bare domain `example.com`, called the **zone apex**, must point at a load balancer. Watch its IP address: it changes over time, outside your control.', duration: 9500 },
    {
      caption: 'A hard-coded **A record** goes stale when the IP changes. A **CNAME** is **not allowed at the apex**, because the apex must also hold the zone\'s own records. The answer is an **alias record**.',
      duration: 12000,
      checkpoint: {
        prompt: 'Which record lets `example.com` (the apex) point at a load balancer whose IPs change?',
        options: ['An A record with the current IP', 'A CNAME to the load balancer\'s name', 'An alias record to the load balancer'],
        answer: 2,
        explanation: 'An A record breaks when the IP changes, and a CNAME is not allowed at the apex. An alias points at the AWS resource itself and works at the apex.',
      },
    },
    { caption: 'With an **alias**, Route 53 looks up the load balancer\'s **current** IPs itself and answers as if it were an A record: one lookup for the browser, and it follows every IP change.', duration: 11000 },
    { caption: 'The interview answer: Route 53 is AWS\'s DNS. A hosted zone holds the records; A maps a name to an IP, CNAME maps a name to another name but not at the apex, and **alias** points any name at an AWS resource.', duration: 12000 },
  ],
  Scene,
});
