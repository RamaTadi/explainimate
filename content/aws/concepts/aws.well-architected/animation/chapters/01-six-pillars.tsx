'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pillars info · users muted · servers and database ink · load balancer accent
 *   failure / weak score danger · good score success
 * Review scores are illustrative.
 */

const PILLARS = ['Operational excellence', 'Security', 'Reliability', 'Performance efficiency', 'Cost optimization', 'Sustainability'];
const SHORT = ['operations', 'security', 'reliability', 'performance', 'cost', 'sustainability'];
const BEFORE = [0.6, 0.7, 0.2, 0.6, 0.8, 0.6];
const AFTER = [0.6, 0.7, 0.85, 0.6, 0.65, 0.6];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const one = s >= 2 && s <= 5;
  const two = s === 6;
  const scores = s >= 3 && s <= 6;
  const azDown = s === 5;

  return (
    <>
      <SceneTitle sub="six questions to ask of every design, and assume everything fails">Well-Architected Framework</SceneTitle>

      {/* steps 0-1: the six pillars */}
      {PILLARS.map((p, i) => (
        <Box key={p} x={180 + (i % 3) * 320} y={290 + Math.floor(i / 3) * 140} w={300} h={110} label={p} labelSize="sm" tone="info" show={s === 0} delay={i * 0.2} />
      ))}
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 0} delay={1.4}>
        each pillar is a group of questions you ask about one workload
      </Label>
      <Table
        x={60}
        y={200}
        columns={['pillar', 'asks']}
        colW={[370, 510]}
        rowH={62}
        rows={[
          ['Operational excellence', 'can we run and safely change it?'],
          ['Security', 'are data and access protected?'],
          ['Reliability', 'does it recover from failures?'],
          ['Performance efficiency', 'right resources as load changes?'],
          ['Cost optimization', 'paying only for value?'],
          ['Sustainability', 'wasting energy or hardware?'],
        ]}
        highlightRows={{ 2: 'accent' }}
        show={s === 1}
      />

      {/* steps 2-5: one of everything */}
      <NetNode kind="user" x={90} y={410} size={70} label="users" tone="muted" show={one || two} />
      <Swimlane x={180} y={230} w={390} h={360} title="AZ a" tone={azDown ? 'danger' : 'ink'} active={azDown} show={one} />
      <NetNode kind="server" x={290} y={420} size={90} label="EC2" sub="the only one" tone={azDown ? 'danger' : 'ink'} glow={s === 4} show={one} />
      <NetNode kind="db" x={470} y={420} size={90} label="RDS" sub="single-AZ" tone={azDown ? 'danger' : 'ink'} glow={s === 4} show={one} />
      <Arrow from={[125, 410]} to={[240, 410]} tone={azDown ? 'danger' : 'faint'} dashed={azDown} show={one} />
      <Arrow from={[340, 410]} to={[420, 410]} tone="faint" show={one} />
      <Label x={375} y={555} size="sm" tone="danger" weight={650} show={azDown} delay={0.6}>
        AZ outage: app down
      </Label>

      {/* step 6: design for failure */}
      <Box x={200} y={410} w={110} h={70} label="ALB" labelSize="sm" tone="accent" show={two} />
      <Swimlane x={270} y={190} w={330} h={210} title="AZ a" tone="ink" show={two} />
      <Swimlane x={270} y={420} w={330} h={210} title="AZ b" tone="ink" show={two} delay={0.3} />
      <NetNode kind="server" x={370} y={310} size={70} label="EC2" tone="ink" show={two} />
      <NetNode kind="server" x={370} y={540} size={70} label="EC2" tone="ink" show={two} delay={0.3} />
      <NetNode kind="db" x={520} y={310} size={70} label="primary" tone="ink" show={two} />
      <NetNode kind="db" x={520} y={540} size={70} label="standby" tone="ink" show={two} delay={0.6} />
      <Arrow from={[125, 410]} to={[145, 410]} tone="faint" show={two} />
      <Arrow from={[255, 400]} to={[330, 320]} tone="faint" show={two} />
      <Arrow from={[255, 420]} to={[330, 530]} tone="faint" show={two} />
      <Arrow from={[520, 360]} to={[520, 490]} tone="faint" dashed show={two} delay={0.6} />
      {two && <Travel key="rq" path={[[255, 420], [330, 530]]} label="req" size="xs" tone="success" absorb delay={1.2} duration={0.8} />}

      {/* the scorecard */}
      <Label x={790} y={205} size="xs" tone="muted" show={scores}>
        review scores (illustrative)
      </Label>
      {SHORT.map((p, i) => {
        const v = two ? AFTER[i]! : BEFORE[i]!;
        const weak = v < 0.4;
        return <Meter key={p} x={650} y={260 + i * 70} w={290} h={16} value={v} tone={weak ? 'danger' : i === 2 && two ? 'success' : i === 4 && two ? 'warning' : 'info'} label={p} show={scores} delay={s === 3 ? i * 0.2 : 0} />;
      })}

      <Table
        x={60}
        y={190}
        columns={['design for failure', 'in practice']}
        colW={[400, 480]}
        rowH={70}
        rows={[
          ['assume any part fails', 'instances, disks, whole AZs'],
          ['no single point of failure', 'two or more of everything'],
          ['recover automatically', 'Auto Scaling, Multi-AZ failover'],
          ['pillars trade off', 'more reliable often costs more'],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={400} size="md" wrap={840} show={s === 8} delay={0.2}>
        Six pillars: operational excellence, security, reliability, performance efficiency, cost optimization, sustainability. Design for failure: assume any instance or AZ fails and remove single points of failure.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Six pillars and one weak spot',
  steps: [
    { caption: 'The **Well-Architected Framework** is AWS\'s checklist for reviewing a cloud design. Its questions are grouped into six **pillars**.', duration: 8500 },
    { caption: 'Operational excellence, security, **reliability**, performance efficiency, cost optimization and sustainability. Each pillar asks one kind of question about the workload.', duration: 11000 },
    { caption: 'A sample design to review: users reach **one** EC2 instance, which uses **one** RDS database, both in one Availability Zone (AZ).', duration: 9000 },
    { caption: 'The review scores each pillar. Security and cost look fine. **Reliability** is weak.', duration: 7500 },
    {
      caption: 'Why is reliability weak? Look at what happens if AZ a has an outage.',
      duration: 7500,
      checkpoint: {
        prompt: 'AZ a goes down. What do users see?',
        options: ['Nothing changes; AWS moves the app', 'The whole app is down', 'Only the database is slower'],
        answer: 1,
        explanation: 'The instance and the database are each a single point of failure, and both live in the failed AZ. Nothing else can serve users.',
      },
    },
    { caption: 'The whole app goes down. The single instance and single database are **single points of failure**: one part whose failure takes everything down.', duration: 9000 },
    { caption: '**Design for failure**: a load balancer in front of instances in two AZs, kept healthy by Auto Scaling, and RDS Multi-AZ with a standby that takes over. Reliability jumps; cost rises a little.', duration: 12500 },
    { caption: 'The attitude behind it: everything fails eventually, so assume it, remove single points of failure and recover automatically. The pillars trade off, and the review makes that a choice.', duration: 11000 },
    { caption: 'The interview answer: name the six pillars, then explain design for failure with a concrete fix: two AZs, a load balancer, Auto Scaling and Multi-AZ RDS.', duration: 9000 },
  ],
  Scene,
});
