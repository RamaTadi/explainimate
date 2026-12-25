'use client';
import { Arrow, Box, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   global scope accent · regional scope info · AZ scope ink
 *   the snapshot in flight warning · a failed attach danger · the fix success
 */

const AZX = [200, 500, 800];
const AZ_NAMES = ['ap-south-1a', 'ap-south-1b', 'ap-south-1c'];
const GLOBAL = ['IAM', 'Route 53', 'CloudFront'];
const REGIONAL = ['S3 bucket', 'DynamoDB', 'SQS queue', 'Lambda'];
const RX = [170, 383, 596, 810];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 6;
  const snap = s === 5;
  const ebsB = s >= 5;

  return (
    <>
      <SceneTitle sub={['three scopes', 'global: one setup for the account', 'regional: AWS spreads it across AZs', 'AZ-scoped: lives in one zone', 'move a disk to another AZ?', 'the fix: a snapshot', 'what scope tells you', 'the interview answer'][Math.min(s, 7)]}>
        Global, regional, AZ-scoped
      </SceneTitle>

      <Swimlane x={50} y={140} w={900} h={130} title="global (whole account)" tone="accent" active={s === 1} show={lanes} />
      <Swimlane x={50} y={290} w={900} h={430} title="Region ap-south-1" tone="info" active={s === 2} show={lanes} delay={0.2} />
      {AZX.map((x, i) => (
        <Box key={`az-${i}`} x={x} y={590} w={270} h={220} tone="ink" fill="surface" tag={AZ_NAMES[i]} show={lanes} delay={0.4 + i * 0.1} glow={s === 3 && i === 0} glowTone="ink" />
      ))}

      {/* global */}
      {GLOBAL.map((g, i) => (
        <Box key={g} x={300 + i * 220} y={215} w={190} h={52} label={g} labelSize="sm" tone="accent" fill="soft" show={lanes && s >= 1} delay={s === 1 ? 0.3 + i * 0.3 : 0} from="down" />
      ))}

      {/* regional */}
      {REGIONAL.map((r, i) => (
        <Box key={r} x={RX[i]!} y={380} w={196} h={52} label={r} labelSize="sm" tone="info" fill="soft" show={lanes && s >= 2} delay={s === 2 ? 0.3 + i * 0.25 : 0} from="down" />
      ))}
      {AZX.map((x, i) => (
        <Arrow key={`spread-${i}`} from={[RX[0]!, 408]} to={[x, 518]} tone="info" dashed show={s === 2} delay={1.4 + i * 0.2} />
      ))}
      {AZX.map((x, i) => (
        <Box key={`copy-${i}`} x={x} y={540} w={130} h={36} label="copy" labelSize="xs" tone="info" fill="soft" show={s === 2} delay={1.8 + i * 0.2} from="scale" />
      ))}

      {/* AZ-scoped */}
      <Box x={AZX[0]!} y={560} w={200} h={52} label="EC2 instance" labelSize="sm" tone="ink" show={lanes && s >= 3} delay={s === 3 ? 0.3 : 0} from="down" />
      <Box x={AZX[0]!} y={640} w={200} h={52} label="EBS volume" labelSize="sm" tone="ink" fill="soft" show={lanes && s >= 3} delay={s === 3 ? 0.6 : 0} from="down" />
      <Label x={500} y={740} size="xs" tone="muted" show={s === 3} delay={1}>
        if ap-south-1a fails, these go with it
      </Label>

      {/* step 4: attach across AZs fails */}
      <Box x={AZX[1]!} y={560} w={200} h={52} label="EC2 instance" labelSize="sm" tone="ink" show={lanes && s >= 4} delay={s === 4 ? 0.3 : 0} from="down" />
      <Arrow from={[AZX[0]! + 100, 640]} to={[AZX[1]! - 100, 570]} tone="danger" dashed show={s === 4} delay={0.8} />
      <Label x={350} y={665} size="md" weight={700} tone="danger" show={s === 4} delay={1.3}>
        ✕
      </Label>
      <Label x={500} y={740} size="xs" tone="danger" show={s === 4} delay={1.5}>
        an EBS volume attaches only to a server in its own AZ
      </Label>

      {/* step 5: snapshot via the Region */}
      <Box x={500} y={438} w={180} h={40} label="snapshot" labelSize="sm" tone="warning" fill="soft" show={snap} delay={1.6} from="scale" />
      {snap && <Travel key="up" path={[[AZX[0]!, 614], [AZX[0]!, 438], [410, 438]]} label="snapshot" delay={0.3} duration={1.3} absorb />}
      {snap && <Travel key="down" path={[[590, 438], [AZX[1]!, 438], [AZX[1]!, 614]]} label="new volume" tone="success" delay={2.2} duration={1.3} absorb />}
      <Box key={`ebs-b-${ebsB}`} x={AZX[1]!} y={640} w={200} h={52} label="EBS volume" labelSize="sm" tone="success" fill="soft" show={lanes && ebsB} delay={s === 5 ? 3.5 : 0} from="scale" glow={s === 5} glowTone="success" />
      <Label x={500} y={740} size="xs" tone="success" show={s === 5} delay={3.6}>
        snapshots are stored at Region level, so any AZ can use them
      </Label>

      {/* step 6: what scope tells you */}
      <Label x={930} y={175} size="xs" tone="accent" anchor="end" show={s === 6}>
        one setup, every Region
      </Label>
      <Label x={930} y={325} size="xs" tone="info" anchor="end" show={s === 6} delay={0.3}>
        AWS spreads it across AZs
      </Label>
      <Label x={500} y={740} size="sm" tone="ink" weight={650} show={s === 6} delay={0.6}>
        AZ-scoped: you spread it across AZs yourself
      </Label>

      {/* step 7: summary */}
      <Box x={500} y={250} w={820} h={100} tone="accent" fill="soft" label="global" sub="IAM, Route 53, CloudFront" show={s >= 7} />
      <Box x={500} y={390} w={820} h={100} tone="info" fill="soft" label="regional" sub="S3, DynamoDB, SQS, Lambda: multi-AZ by AWS" show={s >= 7} delay={0.3} />
      <Box x={500} y={530} w={820} h={100} tone="ink" fill="surface" label="AZ-scoped" sub="EC2 instance, EBS volume: you spread them" show={s >= 7} delay={0.6} />
    </>
  );
}

export default defineChapter({
  title: 'Where each service lives',
  steps: [
    { caption: 'Every AWS resource has a **scope**: the whole account (**global**), one Region (**regional**) or one Availability Zone (**AZ-scoped**).', duration: 8500 },
    { caption: '**Global** services have one setup for the whole account: **IAM** (users and permissions), **Route 53** (DNS) and **CloudFront** (caching). An IAM user works in every Region.', duration: 10000 },
    { caption: '**Regional** services live in one Region: S3 buckets, DynamoDB tables, SQS queues, Lambda functions. AWS keeps copies across the Region\'s AZs for you, so one AZ failing does not stop them.', duration: 11000 },
    { caption: '**AZ-scoped** resources live in exactly one AZ: an **EC2 instance** (a virtual server) and its **EBS volume** (its disk). If `ap-south-1a` fails, they go with it.', duration: 10000 },
    {
      caption: 'You launch a new server in `ap-south-1b` and try to attach the disk from `ap-south-1a`. It **fails**: an EBS volume attaches only to a server in its own AZ.',
      duration: 10000,
      checkpoint: {
        prompt: 'The EBS volume is in `ap-south-1a`; the new server is in `ap-south-1b`. Can you attach the volume to it?',
        options: ['Yes, any AZ in the Region works', 'No: an EBS volume is AZ-scoped', 'Only if the server is stopped'],
        answer: 1,
        explanation: 'EBS volumes live in one AZ and attach only to instances in that same AZ.',
      },
    },
    { caption: 'The fix: take a **snapshot**, a backup stored at Region level, then create a new volume from it in `ap-south-1b` and attach that.', duration: 10000 },
    { caption: 'So scope tells you who handles failure. Global: one setup everywhere. Regional: AWS spreads it across AZs. AZ-scoped: **you** must run copies in two or more AZs.', duration: 10000 },
    { caption: 'The interview answer: IAM, Route 53 and CloudFront are global; S3, DynamoDB, SQS and Lambda are regional and multi-AZ by design; EC2 instances and EBS volumes are AZ-scoped, so I spread them across AZs myself.', duration: 12000 },
  ],
  Scene,
});
