'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   normal user ink · attacker / botnet danger · CloudFront edge accent lane
 *   Shield info · WAF warning · your app success when it is safe
 * The rate limit and request counts are illustrative.
 */

const SRC = [
  { k: 'user', name: 'user', y: 260, tone: 'ink' as const },
  { k: 'bad', name: 'attacker', y: 430, tone: 'danger' as const },
  { k: 'bot', name: 'botnet', y: 600, tone: 'danger' as const },
];
const SX = 100;
const SH = 330;
const WF = 520;
const APP: Point = [870, 430];
const toShield = (y: number): Point[] => [[SX + 40, y], [SH - 50, y]];
const toWaf = (y: number): Point[] => [[SX + 40, y], [WF - 50, y]];
const toApp = (y: number): Point[] => [[SX + 40, y], [WF + 50, y], [APP[0] - 52, APP[1] + (y - APP[1]) * 0.2]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const scene = s <= 5;
  const bot = s >= 4 && s <= 5;

  return (
    <>
      <SceneTitle sub={s === 0 ? 'bad requests and floods' : s <= 3 ? 'WAF: judge each HTTP request' : s <= 5 ? 'Shield: absorb DDoS floods' : 'two tools, two jobs'}>WAF and Shield</SceneTitle>

      <Swimlane x={250} y={150} w={380} h={560} title="CloudFront edge" tone="accent" show={scene} />
      <Box x={SH} y={440} w={100} h={420} label="Shield" tone="info" fill="soft" show={scene} glow={s === 4} glowTone="info" />
      <Box x={WF} y={440} w={100} h={420} label="WAF" tone="warning" fill="soft" show={scene} glow={s === 2 || s === 3} glowTone="warning" />

      {SRC.map((sr) => (
        <NetNode key={sr.k} kind="user" x={SX} y={sr.y} size={70} label={sr.name} tone={sr.tone} show={scene && (sr.k !== 'bot' || bot)} />
      ))}
      <NetNode kind="server" x={APP[0]} y={APP[1]} size={96} label="your app" tone="success" show={scene && s !== 1} />

      {/* step 0: a normal request passes */}
      {s === 0 && <Travel key="n0" path={toApp(260)} label="GET /search" w={160} delay={0.3} duration={2.2} absorb />}
      <Label x={810} y={240} size="sm" tone="muted" wrap={300} show={s === 0} delay={2.4}>
        one crafted request, or a flood
      </Label>

      {/* step 1: the web ACL */}
      <Table
        x={650}
        y={180}
        columns={['web ACL rule', 'action']}
        colW={[230, 110]}
        rowH={60}
        rows={[
          ['SQL injection', 'block'],
          ['IP block list', 'block'],
          ['rate per IP', 'block'],
          ['no match', 'allow'],
        ]}
        highlightRows={{ 0: 'warning', 1: 'warning', 2: 'warning', 3: 'success' }}
        show={s === 1}
      />
      <Label x={815} y={580} size="sm" tone="muted" wrap={320} show={s === 1} delay={0.6}>
        rules read path, query, headers, body and source IP
      </Label>

      {/* step 2: SQL injection is blocked at the WAF, the user passes */}
      {s === 2 && <Travel key="u2" path={toApp(260)} label="GET /search" w={160} delay={0.3} duration={2.2} absorb />}
      {s === 2 && <Travel key="b2" path={toWaf(430)} label="id=1' OR '1'='1" w={210} tone="danger" delay={0.8} duration={1.6} absorb />}
      <Label x={WF + 70} y={520} anchor="start" size="sm" weight={650} tone="danger" show={s === 2} delay={2.5}>
        403: blocked
      </Label>

      {/* step 3: rate-based rule */}
      {s === 3 && [0, 1, 2, 3, 4].map((i) => <Travel key={`r3-${i}`} path={toWaf(430)} label="GET" tone="danger" delay={0.2 + i * 0.4} duration={1.2} absorb />)}
      <Meter x={640} y={640} w={330} value={s === 3 ? 1 : 0} tone="danger" label="count for one IP" valueLabel="over limit" duration={2.2} delay={0.3} show={s === 3} />
      <Label x={WF + 70} y={520} anchor="start" size="sm" weight={650} tone="danger" show={s === 3} delay={2.6}>
        IP blocked
      </Label>

      {/* step 4: DDoS flood absorbed by Shield */}
      {s === 4 &&
        [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <Travel key={`f4-${i}`} path={toShield(600 - (i % 3) * 22)} label="junk" tone="danger" delay={0.2 + i * 0.25} duration={0.9} absorb />
        ))}
      <Label x={SH} y={720} size="sm" weight={650} tone="info" show={s === 4} delay={2.4}>
        absorbed at the edge
      </Label>
      {s === 4 && <Travel key="u4" path={toApp(260)} label="GET /search" w={160} delay={1} duration={2.2} absorb />}

      {/* step 5: Shield Advanced */}
      <Label x={830} y={250} size="sm" tone="info" wrap={300} show={s === 5} delay={0.3}>
        {'Shield Standard: automatic, free'}
      </Label>
      <Label x={830} y={600} size="sm" tone="info" wrap={300} show={s === 5} delay={0.8}>
        Shield Advanced (paid): response team, attack cost credits
      </Label>

      {/* step 6+: summary */}
      <Table
        x={45}
        y={190}
        columns={['', 'WAF', 'Shield']}
        colW={[190, 350, 370]}
        rowH={70}
        rows={[
          ['stops', 'bad requests', 'floods (DDoS)'],
          ['looks at', 'HTTP content, IP', 'network traffic volume'],
          ['you set', 'web ACL rules', 'nothing (Standard)'],
          ['attach to', 'CloudFront, ALB, API GW', 'on by default'],
        ]}
        highlightCols={{ 1: 'warning', 2: 'info' }}
        show={s >= 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Filter and absorb',
  steps: [
    { caption: 'Your app sits behind CloudFront. Normal requests flow through. Two kinds of trouble can arrive: a single **crafted** request that attacks your code, or a **flood** big enough to knock you over.', duration: 11000 },
    { caption: '**WAF** (web application firewall) checks each HTTP request against a **web ACL**: an ordered list of rules, each with an action. AWS-managed rules catch common attacks; you add IP lists, country rules and rate limits.', duration: 12000 },
    { caption: 'An attacker sends `id=1\' OR \'1\'=\'1`, trying to sneak a database command in (**SQL injection**). It matches a managed rule and is **blocked at the edge**. The normal user passes.', duration: 11000 },
    { caption: 'A **rate-based rule** counts requests per IP over five minutes. When one IP goes over the limit, WAF blocks it: this stops scrapers and small HTTP floods.', duration: 10000 },
    {
      caption: 'A **DDoS** (distributed denial of service) attack: thousands of machines send junk network traffic, below the HTTP level. **Shield Standard** absorbs it at AWS\'s edge, automatically and for free. The user still gets through.',
      duration: 12500,
      checkpoint: {
        prompt: 'A botnet floods you with junk network packets (not HTTP requests). Which layer deals with it?',
        options: ['A WAF rule you must write', 'Shield Standard, automatically', 'Your app servers'],
        answer: 1,
        explanation: 'Network-level floods are absorbed by Shield Standard at the edge, with no setup. WAF judges HTTP requests, not raw packet floods.',
      },
    },
    { caption: '**Shield Advanced** is a paid tier for important apps: better detection, a 24/7 AWS response team during attacks, and credits for the extra scaling an attack causes. HTTP floods still need WAF rate rules.', duration: 11500 },
    { caption: 'Side by side: WAF judges the **content** of HTTP requests by your rules; Shield absorbs the **volume** of floods. Most setups use both in front of CloudFront.', duration: 9500 },
    { caption: 'The interview answer: **WAF** is an HTTP firewall with rules (SQL injection, IP lists, geo, rate limits) on CloudFront, ALB or API Gateway. **Shield** is DDoS protection: Standard is free and automatic, Advanced adds paid support.', duration: 12000 },
  ],
  Scene,
});
