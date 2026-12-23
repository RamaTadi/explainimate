'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users ink · load balancer accent · web servers info · database success
 *   requests in flight warning · anything that has failed danger
 */

// left lane: one of everything
const L_USER: Point = [260, 230];
const L_SRV: Point = [260, 395];
const L_DB: Point = [260, 555];
// right lane: redundant design across two Availability Zones
const R_USER: Point = [740, 215];
const R_LB: Point = [740, 315];
const AZA = 630;
const AZB = 850;
const SRV_Y = 445;
const DB_Y = 552;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 3;
  const leftDown = s >= 1;
  const srvADead = s === 2;
  const azDown = s >= 3;
  const dbAPrimary = !azDown;

  // where right-side requests go this step
  const rightSrv = s >= 2 ? AZB : AZA;
  const rightDb = azDown ? AZB : AZA;

  return (
    <>
      <SceneTitle sub="assume every part will break, then make breaking boring">Design for failure</SceneTitle>

      <Swimlane x={40} y={140} w={440} h={520} title="one of everything" tone="ink" show={lanes} dim={s === 2} />
      <Swimlane x={520} y={140} w={440} h={520} title="redundant across 2 AZs" tone="accent" show={lanes} active={s >= 2} />

      {/* ── left: single server, single database ── */}
      <NetNode kind="user" x={L_USER[0]} y={L_USER[1]} size={64} tone="ink" show={lanes} />
      <Arrow from={[L_USER[0], L_USER[1] + 34]} to={[L_SRV[0], L_SRV[1] - 46]} tone="faint" show={lanes} />
      <NetNode kind="server" x={L_SRV[0]} y={L_SRV[1]} size={84} label={leftDown ? 'server: failed' : 'server'} tone={leftDown ? 'danger' : 'info'} show={lanes} glow={s === 1} />
      <Arrow from={[L_SRV[0], L_SRV[1] + 74]} to={[L_DB[0], L_DB[1] - 46]} tone="faint" show={lanes} />
      <NetNode kind="db" x={L_DB[0]} y={L_DB[1]} size={84} label="database" tone="success" show={lanes} />
      {s === 0 && <Travel key="l0" path={[[L_USER[0], L_USER[1] + 34], [L_SRV[0], L_SRV[1] - 44]]} label="GET /" delay={0.3} duration={0.8} absorb />}
      {s === 1 && <Travel key="l1" path={[[L_USER[0], L_USER[1] + 34], [L_SRV[0], L_SRV[1] - 44]]} label="GET /" delay={0.9} duration={0.8} absorb />}
      <Label x={L_USER[0] + 50} y={L_USER[1]} anchor="start" size="sm" tone="danger" weight={650} show={lanes && leftDown} delay={s === 1 ? 1.8 : 0}>
        error: site down
      </Label>

      {/* ── right: load balancer, a server and a database copy per AZ ── */}
      <NetNode kind="user" x={R_USER[0]} y={R_USER[1]} size={56} tone="ink" show={lanes} />
      <NetNode kind="lb" x={R_LB[0]} y={R_LB[1]} size={64} tone="accent" show={lanes} />
      <Label x={R_LB[0] + 48} y={R_LB[1]} anchor="start" size="xs" tone="muted" show={lanes}>
        load balancer
      </Label>
      <Box x={AZA} y={515} w={190} h={270} tone={azDown ? 'danger' : 'faint'} fill="none" dashed show={lanes} />
      <Box x={AZB} y={515} w={190} h={270} tone="faint" fill="none" dashed show={lanes} />
      <Label x={AZA} y={634} size="xs" tone={azDown ? 'danger' : 'faint'} show={lanes}>
        {azDown ? 'AZ-a: no power' : 'AZ-a'}
      </Label>
      <Label x={AZB} y={634} size="xs" tone="faint" show={lanes}>
        AZ-b
      </Label>

      <Arrow from={[R_LB[0] - 26, R_LB[1] + 34]} to={[AZA, SRV_Y - 40]} tone={srvADead || azDown ? 'danger' : 'faint'} dashed={srvADead || azDown} show={lanes} />
      <Arrow from={[R_LB[0] + 26, R_LB[1] + 34]} to={[AZB, SRV_Y - 40]} tone="faint" show={lanes} />
      <NetNode kind="server" x={AZA} y={SRV_Y} size={64} tone={srvADead || azDown ? 'danger' : 'info'} show={lanes} glow={srvADead} />
      <Label x={AZA} y={SRV_Y + 52} size="xs" tone={srvADead || azDown ? 'danger' : 'muted'} show={lanes}>
        {srvADead || azDown ? 'failed' : 'server'}
      </Label>
      <Label x={AZA} y={SRV_Y + 76} size="xs" tone="success" weight={650} show={srvADead} delay={3}>
        new one launching
      </Label>
      <NetNode kind="server" x={AZB} y={SRV_Y} size={64} tone="info" show={lanes} glow={s === 2} />
      <Label x={AZB} y={SRV_Y + 52} size="xs" tone="muted" show={lanes}>
        server
      </Label>

      <NetNode kind="db" x={AZA} y={DB_Y} size={64} tone={azDown ? 'danger' : 'success'} show={lanes} />
      <Label x={AZA} y={DB_Y + 52} size="xs" tone={azDown ? 'danger' : 'muted'} show={lanes}>
        {dbAPrimary ? 'primary DB' : 'unreachable'}
      </Label>
      <NetNode kind="db" x={AZB} y={DB_Y} size={64} tone="success" show={lanes} glow={s === 3} delay={0} />
      <Label x={AZB} y={DB_Y + 52} size="xs" tone={azDown ? 'success' : 'muted'} weight={azDown ? 650 : 500} show={lanes} delay={s === 3 ? 1.2 : 0}>
        {azDown ? 'now primary' : 'standby copy'}
      </Label>
      <Arrow from={[AZA + 36, DB_Y]} to={[AZB - 36, DB_Y]} tone="success" dashed head="end" show={lanes && !azDown} />

      {/* right-side request: always served */}
      {lanes && (
        <Travel
          key={`r-${s}`}
          path={[[R_USER[0], R_USER[1] + 30], [R_LB[0], R_LB[1] - 34], [R_LB[0], R_LB[1] + 34], [rightSrv, SRV_Y - 36], [rightSrv, SRV_Y + 30], [rightDb, DB_Y - 36]]}
          label="GET /"
          delay={s === 0 ? 0.3 : 1.2}
          duration={2.2}
          absorb
        />
      )}
      <Label x={R_USER[0] + 44} y={R_USER[1]} anchor="start" size="sm" tone="success" weight={650} show={lanes && s >= 1} delay={s >= 1 ? 3.4 : 0}>
        still up
      </Label>

      {/* principles */}
      <Table
        x={40}
        y={160}
        columns={['principle', 'on AWS']}
        colW={[400, 520]}
        rowH={70}
        rows={[
          ['no single point of failure', 'two or more of each, across AZs'],
          ['detect failure', 'health checks on every server'],
          ['recover automatically', 'replace servers, fail over the DB'],
          ['prove it works', 'break things on purpose, in tests'],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s >= 4}
      />
      <Label x={500} y={560} size="md" tone="ink" weight={650} wrap={860} show={s >= 5}>
        failure is normal; an outage is a design choice
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Chaos day',
  steps: [
    {
      caption: 'Two versions of the same website. Left: one server and one database. Right: a **load balancer** (it spreads requests over servers) in front of a server in each of two **Availability Zones** (AZs, separate data centres), plus a standby copy of the database. Both serve users today.',
      duration: 13000,
    },
    {
      caption: 'Hardware fails all the time at cloud scale. The left server dies. It was a **single point of failure**: the one part whose loss takes the whole site down. Every user now gets an error.',
      duration: 10500,
    },
    {
      caption: 'The same failure hits the right design. The load balancer\'s **health check** (a regular "are you alive?" request) fails, so it stops sending traffic there and the AZ-b server answers. **Auto Scaling** then launches a replacement server.',
      duration: 13500,
      checkpoint: {
        prompt: 'In the redundant design, the AZ-a server dies. What do users see?',
        options: ['An error until someone fixes the server', 'Nothing: the load balancer sends them to the AZ-b server', 'A slower site until the database restarts'],
        answer: 1,
        explanation: 'The health check marks the dead server unhealthy, so new requests go to the healthy server in the other AZ. Users never notice.',
      },
    },
    {
      caption: 'Now a whole AZ loses power. The AZ-b server keeps serving, and the database **fails over**: the standby copy in AZ-b becomes the primary. The site stays up because nothing it needs lives in only one place.',
      duration: 13000,
    },
    {
      caption: 'That is designing for failure: remove single points of failure, detect failure with health checks, recover automatically, and test it by breaking parts on purpose. That last practice is called **chaos engineering**.',
      duration: 12000,
    },
    {
      caption: 'The interview answer: "everything fails" means you assume any server, disk or AZ can disappear at any moment. You run copies across AZs, health-check them, and let AWS replace or fail over automatically, so a failure is a non-event.',
      duration: 12500,
    },
  ],
  Scene,
});
