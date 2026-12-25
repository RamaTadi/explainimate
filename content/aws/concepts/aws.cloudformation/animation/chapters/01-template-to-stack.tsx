'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   template (the code) ink · CloudFormation / the stack info · resources being created warning
 *   resources that exist success · additions in the change set accent · failure / hand-made mess danger
 * Resource names and settings are illustrative.
 */

const TEMPLATE = (type: string, queue: boolean) => `Resources:
  WebSG:
    Type: AWS::EC2::SecurityGroup
  WebServer:
    Type: AWS::EC2::Instance
    Properties:
      InstanceType: ${type}
      SecurityGroupIds:
        - !Ref WebSG
  Logs:
    Type: AWS::S3::Bucket${queue ? '\n  Jobs:\n    Type: AWS::SQS::Queue' : ''}`;

const RX = 780;
const RES = [
  { id: 'WebSG', label: 'WebSG', sub: 'security group', y: 290, wave: 0 },
  { id: 'WebServer', label: 'WebServer', sub: 'EC2 instance', y: 400, wave: 1 },
  { id: 'Logs', label: 'Logs', sub: 'S3 bucket', y: 510, wave: 0 },
  { id: 'Jobs', label: 'Jobs', sub: 'SQS queue', y: 620, wave: 2 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = s >= 1 && s <= 6;
  const edited = s >= 4;
  const stack = s >= 2 && s <= 6;
  const deleted = s === 6;

  const resTone = (id: string): Tone => {
    if (s === 4 && id === 'WebServer') return 'accent';
    if (id === 'Jobs') return s === 4 ? 'accent' : 'success';
    return 'success';
  };
  const resShow = (id: string) => stack && !deleted && (id !== 'Jobs' || s >= 4) && s !== 3;
  const resSub = (r: (typeof RES)[number]) => {
    if (s === 4 && r.id === 'WebServer') return 'MODIFY: instance size';
    if (s === 4 && r.id === 'Jobs') return 'ADD';
    if (s === 5 && r.id === 'WebServer') return 'EC2 instance · t3.small';
    if (s === 2 && r.id === 'WebServer') return 'waits for WebSG';
    return r.sub;
  };

  return (
    <>
      <SceneTitle sub="a file that says what should exist">CloudFormation: template → stack</SceneTitle>

      {/* step 0: hand-built environments drift apart */}
      {[
        { n: 'dev', sub: 't3.micro · port 80' },
        { n: 'test', sub: 't3.small · port 22?' },
        { n: 'prod', sub: 'unknown' },
      ].map((e, i) => (
        <NetNode key={e.n} kind="server" x={200 + i * 300} y={360} size={100} tone={i === 0 ? 'ink' : 'danger'} label={e.n} sub={e.sub} show={s === 0} delay={0.3 + i * 0.4} />
      ))}
      <Label x={500} y={560} size="md" tone="danger" show={s === 0} delay={1.6}>
        clicked by hand: nobody knows exactly how each was built
      </Label>

      {/* the template */}
      <CodeBlock x={40} y={140} w={520} lineH={36} lineNumbers={false} lang="text" title="template.yaml" code={TEMPLATE(edited ? 't3.small' : 't3.micro', edited)} highlight={s === 2 ? [9] : s === 4 ? [7, 12, 13] : []} highlightTone={s === 4 ? 'accent' : 'info'} show={code} />

      {/* the stack */}
      <Swimlane x={610} y={150} w={350} h={545} title={deleted ? 'stack deleted' : 'stack: web-dev'} sub="managed as one unit" tone={deleted ? 'danger' : 'info'} active={s === 2 || s === 5 || deleted} show={stack && s !== 3} delay={0.2} />
      {RES.map((r) => (
        <Box key={r.id} x={RX} y={r.y} w={300} h={84} tone={resTone(r.id)} fill="soft" label={r.label} sub={resSub(r)} labelSize="sm" mono glow={(s === 4 && (r.id === 'WebServer' || r.id === 'Jobs')) || (s === 5 && r.id === 'WebServer')} glowTone={s === 4 ? 'accent' : 'success'} show={resShow(r.id)} delay={s === 2 ? 1.0 + r.wave * 1.4 : s === 5 && r.id === 'Jobs' ? 0.8 : 0.2} />
      ))}
      {s === 2 &&
        RES.slice(0, 3).map((r) => (
          <Travel key={`c-${r.id}`} path={[[560, 330], [RX - 150, r.y]]} size="xs" tone="warning" absorb delay={0.3 + r.wave * 1.4} duration={0.7} />
        ))}
      <Label x={RX} y={420} size="sm" tone="danger" wrap={300} show={deleted} delay={0.6}>
        every resource removed together
      </Label>

      {/* step 3: one template, identical environments */}
      {['dev', 'test', 'prod'].map((n, i) => (
        <NetNode key={`env${n}`} kind="server" x={680 + (i % 2) * 180} y={260 + i * 160} size={80} tone="success" label={n} sub="t3.micro · port 80" show={s === 3} delay={0.4 + i * 0.35} />
      ))}
      {s === 3 && ['dev', 'test', 'prod'].map((n, i) => <Travel key={`t${n}`} path={[[560, 350], [680 + (i % 2) * 180 - 45, 260 + i * 160]]} size="xs" tone="warning" absorb delay={0.2 + i * 0.35} duration={0.7} />)}

      {/* step 5: execute, or roll back */}
      <Label x={500} y={722} size="sm" tone="muted" show={s === 5} delay={1.2}>
        if any step fails, the whole stack rolls back to its last good state
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Template in Git → stack in AWS. Dependency order, change-set previews, rollback on failure, delete as one.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From template to stack',
  steps: [
    { caption: 'Three environments built by clicking in the AWS console. Each click was slightly different, so dev, test and prod no longer match, and nobody can say exactly how prod was made.', duration: 10000 },
    { caption: '**Infrastructure as Code** (IaC) fixes this: describe the resources in a text file. In **CloudFormation** that file is a **template**. It lists *what* should exist, a security group, a server, a bucket, not the clicks to make it.', duration: 12000 },
    { caption: 'CloudFormation turns the template into a **stack**: the group of resources it manages. `!Ref WebSG` means the server needs the security group, so WebSG and the bucket are created first, the server after.', duration: 13000 },
    { caption: 'Because it is just a file, the same template builds **identical** dev, test and prod environments, and it lives in Git, where changes are reviewed like code.', duration: 10000 },
    {
      caption: 'Now edit the template: `t3.micro` becomes `t3.small`, and a queue is added. Before touching anything, CloudFormation produces a **change set**, a preview of exactly what will change.',
      duration: 12500,
      checkpoint: {
        prompt: 'The template changes the server\'s instance type and adds a queue. What does the change set list?',
        options: ['Every resource, because the whole stack is rebuilt', 'Modify WebServer and add Jobs; the rest is untouched', 'Nothing: changes are only shown after they are applied'],
        answer: 1,
        explanation: 'CloudFormation compares the new template with the stack and lists only the differences, before anything is changed.',
      },
    },
    { caption: 'You review the change set and **execute** it. The server is resized and the queue created. If any step had failed, CloudFormation would **roll back** the stack to its last working state.', duration: 11000 },
    { caption: 'When the environment is no longer needed, **delete the stack**: every resource it created is removed together, so nothing is forgotten and left running.', duration: 9000 },
    { caption: 'The interview answer: IaC keeps infrastructure in versioned files. CloudFormation builds a template into a stack in dependency order, previews edits as change sets, rolls back failures and deletes as a unit, so environments are repeatable and reviewable.', duration: 12500 },
  ],
  Scene,
});
