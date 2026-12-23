'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   load balancer (ALB) ink · old version v1 / blue fleet info · new version v2 / green fleet success
 *   requests in flight warning · alarm, bug and rollback danger
 * The 95/5 split and error rates are illustrative.
 */

const ALB: Point = [500, 200];
const ROLL_X = [200, 400, 600, 800];
const ROW_Y = 440;
const BLUE_X = [110, 210, 310, 410];
const GREEN_X = [590, 690, 790, 890];
const LANE_Y = 330;

function Inst({ x, y, v, delay = 0, show = true, glow }: { x: number; y: number; v: 1 | 2; delay?: number; show?: boolean; glow?: boolean }) {
  return <Box x={x} y={y} w={80} h={64} tone={v === 1 ? 'info' : 'success'} fill="soft" label={`v${v}`} labelSize="sm" mono glow={glow} glowTone={v === 1 ? 'info' : 'success'} show={show} delay={delay} />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rolling = s <= 2;
  const bg = s === 3 || s === 4;
  const canary = s === 5 || s === 6;
  const twoLanes = bg || canary;
  const onGreen = s === 3; // listener points at green during step 3
  const rolledBack = s === 6;

  return (
    <>
      <SceneTitle sub="three ways to swap what sits behind the load balancer">Deploying v2 on AWS</SceneTitle>
      <NetNode kind="lb" x={ALB[0]} y={ALB[1]} size={80} label="ALB" tone="ink" glow={s === 3 || s === 4 || s === 6} show={s <= 6} />

      {/* rolling: one Auto Scaling group, instances replaced one by one */}
      <Swimlane x={100} y={360} w={800} h={160} tone="muted" show={rolling} />
      <Label x={120} y={496} anchor="start" size="xs" tone="muted" show={rolling}>
        Auto Scaling group
      </Label>
      {ROLL_X.map((x, i) => {
        const swapped = s === 1 ? true : s === 2 ? i < 2 : false;
        const d = s === 1 ? 0.6 + i * 1.5 : 0;
        return (
          <g key={`r${i}`}>
            <Inst x={x} y={ROW_Y} v={1} show={rolling && !(s === 2 && swapped)} />
            <Inst x={x} y={ROW_Y} v={2} show={rolling && swapped} delay={d} glow={s === 1} />
          </g>
        );
      })}
      {ROLL_X.map((x, i) => (
        <Arrow key={`ra${i}`} from={[ALB[0], ALB[1] + 64]} to={[x, ROW_Y - 36]} tone="muted" show={rolling} />
      ))}
      {s === 2 && [0, 1, 2, 3, 4, 5].map((k) => <Travel key={`rq${k}`} path={[[ALB[0], ALB[1] + 64], [ROLL_X[k % 4]!, ROW_Y - 36]]} size="xs" tone="warning" absorb delay={0.4 + k * 0.4} duration={0.8} />)}
      <Label x={500} y={580} size="sm" tone="muted" show={s === 1} delay={0.8} wrap={820}>
        each new instance must pass the ALB health check before the next is replaced
      </Label>
      <Label x={500} y={580} size="sm" tone="danger" show={s === 2} delay={0.6}>
        mid-release, users hit v1 and v2: they must be compatible
      </Label>

      {/* blue/green and canary: two target groups */}
      <Swimlane x={60} y={LANE_Y} w={410} h={210} title={canary ? 'old: v1' : 'blue target group'} tone="info" active={(bg && !onGreen) || rolledBack} show={twoLanes} />
      <Swimlane x={530} y={LANE_Y} w={410} h={210} title={canary ? 'canary: v2' : 'green target group'} tone="success" active={onGreen || (canary && !rolledBack)} dim={rolledBack} show={twoLanes} />
      {BLUE_X.map((x, i) => (
        <Inst key={`b${i}`} x={x} y={460} v={1} show={twoLanes} />
      ))}
      {GREEN_X.map((x, i) => (
        <Inst key={`g${i}`} x={x} y={460} v={2} show={bg || (canary && i === 0)} delay={s === 3 ? 0.3 + i * 0.2 : 0} />
      ))}
      <Arrow from={[ALB[0] - 30, ALB[1] + 40]} to={[265, LANE_Y]} tone={onGreen ? 'faint' : 'info'} dashed={onGreen} show={twoLanes} label={canary ? (rolledBack ? '100%' : '95%') : undefined} />
      <Arrow from={[ALB[0] + 30, ALB[1] + 40]} to={[735, LANE_Y]} tone={onGreen ? 'success' : 'faint'} dashed={!onGreen && !canary} show={twoLanes} delay={s === 3 ? 1.6 : 0} label={canary ? (rolledBack ? '0%' : '5%') : undefined} />
      {s === 3 && [0, 1, 2, 3].map((k) => <Travel key={`gq${k}`} path={[[ALB[0] + 30, ALB[1] + 40], [GREEN_X[k]!, 425]]} size="xs" tone="warning" absorb delay={2.4 + k * 0.35} duration={0.8} />)}
      {s === 4 && [0, 1, 2, 3].map((k) => <Travel key={`bq${k}`} path={[[ALB[0] - 30, ALB[1] + 40], [BLUE_X[k]!, 425]]} size="xs" tone="warning" absorb delay={0.8 + k * 0.35} duration={0.8} />)}
      <Label x={500} y={610} size="sm" tone="danger" show={s === 4} wrap={860}>
        green has a bug → flip the listener back to blue: rollback in seconds
      </Label>
      <Label x={500} y={610} size="sm" tone="muted" show={s === 3} delay={2.2} wrap={860}>
        the listener switches: all traffic moves at once · costs double capacity
      </Label>

      {/* canary traffic and the alarm */}
      {s === 5 && Array.from({ length: 10 }, (_, k) => k).map((k) => {
        const toCanary = k === 6;
        return <Travel key={`cq${k}`} path={[[ALB[0], ALB[1] + 40], toCanary ? [GREEN_X[0]!, 425] : [BLUE_X[k % 4]!, 425]]} size="xs" tone="warning" absorb delay={0.4 + k * 0.3} duration={0.8} />;
      })}
      <Meter x={640} y={590} w={280} value={s === 6 ? 0.85 : 0.1} tone={s === 6 ? 'danger' : 'success'} label="v2 error rate" valueLabel={s === 6 ? 'alarm!' : 'normal'} duration={1.4} show={canary} />
      <Label x={265} y={600} size="sm" tone="danger" show={rolledBack} delay={1.4} wrap={400}>
        CloudWatch alarm → CodeDeploy shifts 100% back to v1
      </Label>

      {/* comparison */}
      <Table
        x={60}
        y={170}
        columns={['', 'rolling', 'blue/green', 'canary']}
        colW={[240, 220, 220, 200]}
        rowH={66}
        rows={[
          ['extra capacity', 'none', 'double', 'small'],
          ['rollback', 'slow', 'instant flip', 'automatic'],
          ['who sees a bug', 'growing share', 'all, briefly', 'about 5%'],
          ['versions mixed', 'yes', 'no', 'briefly'],
        ]}
        show={s === 7}
      />
      <Label x={500} y={600} size="md" wrap={860} show={s === 8} delay={0.2}>
        Rolling: batches, cheap, slow rollback. Blue/green: flip the ALB, instant rollback, double cost. Canary: small share first, alarm-driven rollback.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Swapping what sits behind the ALB',
  steps: [
    { caption: 'Four EC2 instances run **v1** in an **Auto Scaling group**, behind an **ALB** (Application Load Balancer). You must ship **v2** without downtime. Every strategy is a way to swap what sits behind the ALB.', duration: 10500 },
    { caption: '**Rolling**: replace one instance (or one batch) at a time. Each new instance must pass the ALB\'s **health check**, a test request, before the next is replaced. No extra servers are needed.', duration: 12000 },
    { caption: 'The catch: halfway through, users hit both v1 and v2, so the versions must be compatible. And rolling back means rolling through the whole fleet again, which is slow.', duration: 10500 },
    { caption: '**Blue/green**: leave the live **blue** fleet alone and launch a complete **green** fleet with v2 in its own **target group**. Once it is tested, the ALB\'s listener switches to green: all traffic moves at once.', duration: 12500 },
    {
      caption: 'Green turns out to have a bug. Blue is still running, untouched, so you **flip the listener back**. Rollback takes seconds. The price was double capacity during the release.',
      duration: 11000,
      checkpoint: {
        prompt: 'Right after the switch, green starts returning errors. What is the fastest safe rollback?',
        options: ['Redeploy v1 onto the green instances', 'Point the ALB listener back at the blue target group', 'Scale green up so errors are spread thinner'],
        answer: 1,
        explanation: 'Blue was never touched, so switching the listener back restores v1 for everyone within seconds.',
      },
    },
    { caption: '**Canary**: send a small share of real traffic, here **5%**, to v2 first. The ALB splits traffic by weight between two target groups; CodeDeploy can shift ECS and Lambda traffic the same way.', duration: 12000 },
    { caption: 'A **CloudWatch alarm** watches the canary\'s error rate. It fires, so CodeDeploy **rolls back automatically**: 100% returns to v1, and only about 5% of users ever saw the bug.', duration: 12000 },
    { caption: 'Side by side: rolling costs nothing extra but rolls back slowly; blue/green rolls back instantly at double capacity; canary limits the damage to a small share and lets an alarm decide.', duration: 11000 },
    { caption: 'The interview answer: rolling replaces instances in batches; blue/green flips the ALB to a tested new fleet for instant rollback; canary sends a small share first, and a CloudWatch alarm triggers automatic rollback through CodeDeploy.', duration: 12500 },
  ],
  Scene,
});
