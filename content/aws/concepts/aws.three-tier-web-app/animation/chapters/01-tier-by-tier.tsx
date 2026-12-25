'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users ink · CloudFront and load balancers accent · web tier info · app tier warning
 *   database success · failed AZ danger
 */

const USERS: Point = [230, 165];
const CDN: Point = [500, 165];
const LB_Y = 330;
const WEB_Y = 430;
const ILB_Y = 518;
const APP_Y = 598;
const DB_Y = 686;
const XS = { a1: 160, a2: 330, b1: 670, b2: 840 };
const AZ_A = 245;
const AZ_B = 755;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s !== 5;
  const azDown = s === 7;
  const deadTone = (x: number) => (azDown && x < 500 ? 'danger' : undefined);

  const tierBox = (k: string, x: number, y: number, label: string, tone: 'info' | 'warning', from: number) => (
    <Box key={k} x={x} y={y} w={120} h={58} tone={deadTone(x) ?? tone} fill={azDown && x < 500 ? 'none' : 'soft'} dashed={azDown && x < 500} label={label} labelSize="xs" show={diagram && s >= from} delay={s === from ? 0.3 : 0} glow={s === 8} glowTone={tone} />
  );

  const req: Point[] = [
    [USERS[0] + 36, USERS[1]], [CDN[0] - 34, CDN[1]], [CDN[0], CDN[1] + 34], [500, LB_Y - 28],
    [XS.a1, WEB_Y - 29], [XS.a1, WEB_Y + 29], [500, ILB_Y - 20], [500, ILB_Y + 20], [XS.b2, APP_Y - 29], [XS.b2, APP_Y + 29], [AZ_A, DB_Y - 24],
  ];
  const reqFail: Point[] = [
    [USERS[0] + 36, USERS[1]], [CDN[0] - 34, CDN[1]], [CDN[0], CDN[1] + 34], [500, LB_Y - 28],
    [XS.b1, WEB_Y - 29], [XS.b1, WEB_Y + 29], [500, ILB_Y - 20], [500, ILB_Y + 20], [XS.b2, APP_Y - 29], [XS.b2, APP_Y + 29], [AZ_B, DB_Y - 24],
  ];

  return (
    <>
      <SceneTitle sub="web, app and data tiers spread over two Availability Zones">A highly available web app</SceneTitle>

      {/* edge */}
      <NetNode kind="user" x={USERS[0]} y={USERS[1]} size={64} tone="ink" show={diagram} />
      <Label x={USERS[0] - 44} y={USERS[1]} size="xs" tone="muted" anchor="end" show={diagram}>users</Label>
      <NetNode kind="cache" x={CDN[0]} y={CDN[1]} size={64} tone="accent" show={diagram && s >= 1} />
      <Label x={CDN[0] + 44} y={CDN[1]} size="xs" tone="muted" anchor="start" show={diagram && s >= 1}>CloudFront: static files cached</Label>

      {/* VPC and AZ lanes */}
      <Swimlane x={40} y={215} w={455} h={515} title="AZ-a" tone={azDown ? 'danger' : 'ink'} active={azDown} show={diagram} />
      <Swimlane x={505} y={215} w={455} h={515} title="AZ-b" tone="ink" show={diagram} />
      <Label x={950} y={233} size="xs" tone="faint" anchor="end" show={diagram}>one VPC</Label>

      {/* public load balancer spans both AZs */}
      <Box x={500} y={LB_Y} w={560} h={56} tone="accent" fill="soft" label="public load balancer" labelSize="sm" show={diagram && s >= 1} delay={s === 1 ? 0.5 : 0} glow={s === 1} />

      {/* web tier */}
      <Box x={500} y={WEB_Y} w={880} h={80} tone="info" fill="none" dashed show={diagram && s >= 2} />
      {tierBox('w1', XS.a1, WEB_Y, 'web', 'info', 2)}
      {tierBox('w2', XS.a2, WEB_Y, 'web', 'info', 2)}
      {tierBox('w3', XS.b1, WEB_Y, 'web', 'info', 2)}
      {tierBox('w4', XS.b2, WEB_Y, 'web', 'info', 2)}

      {/* internal load balancer and app tier */}
      <Box x={500} y={ILB_Y} w={420} h={40} tone="accent" fill="soft" label="internal load balancer" labelSize="xs" show={diagram && s >= 3} delay={s === 3 ? 0.3 : 0} />
      <Box x={500} y={APP_Y} w={880} h={80} tone="warning" fill="none" dashed show={diagram && s >= 3} />
      {tierBox('p1', XS.a1, APP_Y, 'app', 'warning', 3)}
      {tierBox('p2', XS.a2, APP_Y, 'app', 'warning', 3)}
      {tierBox('p3', XS.b1, APP_Y, 'app', 'warning', 3)}
      {tierBox('p4', XS.b2, APP_Y, 'app', 'warning', 3)}

      {/* data tier */}
      <Box x={AZ_A} y={DB_Y} w={220} h={48} tone={azDown ? 'danger' : 'success'} fill={azDown ? 'none' : 'solid'} dashed={azDown} label={azDown ? 'unreachable' : 'primary DB'} labelSize="xs" show={diagram && s >= 4} delay={s === 4 ? 0.3 : 0} />
      <Box x={AZ_B} y={DB_Y} w={220} h={48} tone="success" fill={azDown ? 'solid' : 'soft'} label={azDown ? 'now primary' : 'standby DB'} labelSize="xs" show={diagram && s >= 4} delay={s === 4 ? 0.8 : 0} glow={azDown} glowTone="success" />
      <Arrow from={[AZ_A + 112, DB_Y]} to={[AZ_B - 112, DB_Y]} tone="success" label="sync copy" labelSize="xs" show={diagram && s >= 4 && !azDown} delay={s === 4 ? 1.2 : 0} />

      {/* a request end to end */}
      {s === 6 && <Travel key="req" path={req} label="GET /cart" tone="warning" duration={4.5} delay={0.3} absorb />}
      {s === 7 && <Travel key="reqf" path={reqFail} label="GET /cart" tone="warning" duration={4.5} delay={1.2} absorb />}

      {/* security groups */}
      <Table
        x={70}
        y={170}
        columns={['security group on', 'accepts traffic only from']}
        colW={[380, 480]}
        rowH={64}
        rows={[
          ['public load balancer', 'the internet, HTTPS'],
          ['web servers', 'the public load balancer'],
          ['internal load balancer', 'the web servers'],
          ['app servers', 'the internal load balancer'],
          ['database', 'the app servers'],
        ]}
        highlightCols={{ 1: 'success' }}
        show={s === 5}
      />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.6}>
        only the public load balancer can be reached from the internet
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Tier by tier',
  steps: [
    {
      caption: 'A **three-tier** app splits into a web tier (pages), an app tier (business logic) and a data tier (the database). It lives in one **VPC** (your private network on AWS) spread over two **Availability Zones** (AZs), separate data centres.',
      duration: 13000,
    },
    {
      caption: 'Users reach **CloudFront** first, which serves cached static files. Other requests go to a **public load balancer**, which has a foot in a public subnet of each AZ. It is the only part the internet can reach.',
      duration: 12500,
    },
    {
      caption: 'The **web tier** runs in private subnets (no direct internet access) in both AZs. An **Auto Scaling group** (ASG) keeps the right number of servers running and replaces any that fail.',
      duration: 12000,
    },
    {
      caption: 'The web servers call the **app tier** through an **internal load balancer**, reachable only inside the VPC. The app servers are their own Auto Scaling group, so each tier scales on its own.',
      duration: 12000,
    },
    {
      caption: 'The **data tier** is an RDS database in **Multi-AZ** mode: a primary in AZ-a and a standby in AZ-b that receives every write synchronously, in private database subnets.',
      duration: 11500,
    },
    {
      caption: '**Security groups** (per-resource firewalls) chain the tiers: each one accepts traffic only from the tier directly in front of it. Even a hacked web server cannot reach the database directly.',
      duration: 12000,
    },
    {
      caption: 'One request: CloudFront → public load balancer → a web server → internal load balancer → an app server → the primary database. Any healthy server in either AZ can handle each hop.',
      duration: 11500,
    },
    {
      caption: 'Now AZ-a loses power. The load balancers\' health checks send traffic only to AZ-b, the Auto Scaling groups start replacement servers there, and RDS promotes the standby, keeping the same database address.',
      duration: 14000,
      checkpoint: {
        prompt: 'AZ-a goes down completely. What happens to the app?',
        options: ['It is down until AZ-a recovers', 'It keeps serving from AZ-b: traffic shifts, servers are replaced, the database fails over', 'Only reads work until someone restores a backup'],
        answer: 1,
        explanation: 'Every tier has copies in both AZs. Health checks route around the dead AZ, Auto Scaling replaces capacity, and Multi-AZ RDS fails over to its synchronous standby automatically.',
      },
    },
    {
      caption: 'To scale, the Auto Scaling groups add servers when load rises. That works only if servers are **stateless**: sessions and uploads live in a shared store such as ElastiCache, DynamoDB or S3, never on one server.',
      duration: 12500,
    },
    {
      caption: 'The interview answer: CloudFront and a public load balancer in front; web and app tiers in private subnets as Auto Scaling groups across two AZs; a Multi-AZ database in private subnets; security groups that let each tier talk only to the next.',
      duration: 13000,
    },
  ],
  Scene,
});
