'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   your code ink · CloudFormation info · Terraform and its state file accent
 *   real AWS resources success · generated template / plan in flight warning · drift and the hand edit danger
 * Resource names and ports are illustrative.
 */

const CDK = `for name in ["orders", "payments",
             "emails"]:
    sqs.Queue(self, f"{name}-queue")`;

const TEMPLATE = `Resources:
  ordersqueue:   {Type: AWS::SQS::Queue}
  paymentsqueue: {Type: AWS::SQS::Queue}
  emailsqueue:   {Type: AWS::SQS::Queue}`;

const HCL = `resource "aws_security_group" "web" {
  ingress {
    from_port = 443
    to_port   = 443
    protocol  = "tcp"
  }
}`;

const PLAN = `~ aws_security_group.web
    - ingress port 22  (not in code)
Plan: 0 to add, 1 to change`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cdk = s <= 1;
  const tf = s >= 2 && s <= 5;
  const drift = s >= 3 && s <= 5;

  return (
    <>
      <SceneTitle sub="code → what AWS should look like → what AWS really looks like">CDK, Terraform and drift</SceneTitle>

      {/* CDK: code compiles into a CloudFormation template */}
      <CodeBlock x={40} y={150} w={560} lineH={36} lineNumbers={false} title="app.py (CDK)" code={CDK} highlight={s === 0 ? [1] : []} show={cdk} />
      <Arrow from={[320, 340]} to={[320, 420]} tone="warning" label="cdk synth" labelSize="sm" labelOffset={70} show={cdk} delay={0.8} />
      {s === 0 && <Travel key="synth" path={[[320, 340], [320, 425]]} size="xs" tone="warning" absorb delay={1.2} duration={0.6} />}
      <CodeBlock x={40} y={430} w={560} lineH={36} lineNumbers={false} lang="text" title="template (generated, simplified)" code={TEMPLATE} highlight={s === 0 ? [2, 3, 4] : []} highlightTone="warning" show={cdk} delay={s === 0 ? 1.6 : 0} />
      <NetNode kind="cloud" x={810} y={400} size={100} tone="info" label="CloudFormation" sub="does the creating" show={s === 1} delay={0.3} />
      {s === 1 && <Travel key="deploy" path={[[600, 560], [755, 420]]} label="cdk deploy" size="xs" tone="warning" absorb delay={0.4} duration={1} />}
      {['orders', 'payments', 'emails'].map((q, i) => (
        <NetNode key={q} kind="queue" x={700 + i * 110} y={610} size={64} tone="success" label={i === 1 ? '3 queues' : undefined} show={s === 1} delay={1.6 + i * 0.25} />
      ))}

      {/* Terraform: own engine, state file */}
      <CodeBlock x={40} y={150} w={540} lineH={34} lineNumbers={false} lang="text" title="main.tf (Terraform)" code={HCL} highlight={s === 2 ? [3] : drift ? [3, 4] : []} show={tf} />
      <NetNode kind="server" x={800} y={250} size={90} tone={drift ? 'danger' : 'success'} label="real security group" sub={drift ? 'ports 443 + 22' : 'port 443'} glow={s === 3} show={tf} delay={s === 2 ? 1.4 : 0} />
      <NetNode kind="storage" x={800} y={470} size={80} tone="accent" label="state file" sub="in S3, locked" show={s === 2 || s === 4} delay={s === 2 ? 1.8 : 0} />
      {s === 2 && <Travel key="apply" path={[[580, 260], [750, 250]]} label="apply: AWS API" size="xs" tone="warning" absorb delay={0.6} duration={0.9} />}
      <Label x={800} y={395} size="sm" tone="faint" show={s === 2} delay={0.6}>
        no CloudFormation involved
      </Label>

      {/* drift: a hand edit in the console */}
      <NetNode kind="user" x={620} y={420} size={60} tone="danger" label="console edit" show={s === 3} delay={0.4} />
      {s === 3 && <Travel key="edit" path={[[640, 390], [760, 290]]} label="+ port 22" size="xs" tone="danger" absorb delay={0.9} duration={0.9} />}
      <Label x={500} y={600} size="md" tone="danger" wrap={820} show={s === 3} delay={2}>
        Drift: the real resource no longer matches the code.
      </Label>

      <CodeBlock x={40} y={470} w={560} lineH={34} lineNumbers={false} lang="text" title="terraform plan" code={PLAN} highlight={[2]} highlightTone="danger" show={s === 4} delay={0.4} />
      {s === 4 && <Travel key="refresh" path={[[760, 290], [600, 520]]} label="reads real" size="xs" tone="warning" absorb delay={0.2} duration={0.9} />}

      <Box x={800} y={520} w={300} h={110} tone="info" fill="soft" label="CloudFormation:" sub="detect drift → DRIFTED" labelSize="sm" glow glowTone="info" show={s === 5} delay={0.4} />
      <Label x={330} y={560} size="sm" wrap={520} show={s === 5} delay={1}>
        Then you decide: undo the hand edit, or write it into the code. Prevent it: change infrastructure only through code; read-only console in prod.
      </Label>

      <Table
        x={50}
        y={170}
        columns={['', 'CloudFormation', 'CDK', 'Terraform']}
        colW={[200, 250, 250, 200]}
        rowH={66}
        rows={[
          ['you write', 'YAML / JSON', 'Python, TS…', 'HCL'],
          ['calls AWS', 'CloudFormation', 'CloudFormation', 'Terraform'],
          ['state kept', 'by AWS', 'by AWS', 'state file'],
          ['clouds', 'AWS', 'AWS', 'many'],
        ]}
        highlightCols={{ 3: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={420} size="md" wrap={840} show={s === 7} delay={0.2}>
        CDK compiles code into CloudFormation. Terraform has its own engine and state file. Drift = reality diverging from code: detect it, then stop hand edits.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Code, templates and drift',
  steps: [
    { caption: 'With the **CDK** (Cloud Development Kit) you write infrastructure in a real language, here Python. A loop makes three queues. `cdk synth` compiles the code into an ordinary CloudFormation **template** with three queue resources.', duration: 12500 },
    { caption: '`cdk deploy` hands that template to **CloudFormation**, which still does the work: creating in order, change sets, rollback. CDK adds loops and reusable building blocks, but stays AWS-only.', duration: 11000 },
    { caption: '**Terraform** is different. You write its own language, HCL, and it calls the AWS API directly, no CloudFormation. It records what it built in a **state file**, kept in S3 and locked so two people cannot apply at once.', duration: 13000 },
    { caption: 'Now an engineer debugs in the console and opens **port 22** on the security group, then forgets. The code still says port 443 only. The real resource has **drifted** from its code.', duration: 11000 },
    {
      caption: 'Next, someone runs `terraform plan`. Terraform reads the real resource, compares it with the code and state, and shows the extra port as a change. `apply` would remove it again.',
      duration: 12000,
      checkpoint: {
        prompt: 'Port 22 was opened by hand; the Terraform code still allows only 443. What does the next `terraform plan` show?',
        options: ['No changes: the state file says everything matches', 'A change that removes port 22 to match the code', 'A change that adds port 22 to the code'],
        answer: 1,
        explanation: 'Plan reads the real resource, so the hand edit shows up as a difference, and Terraform proposes making reality match the code.',
      },
    },
    { caption: 'CloudFormation, and so CDK, offers **drift detection**: it compares each resource with the template and marks it **drifted**. Either way the real fix is a rule: change infrastructure only through code.', duration: 11500 },
    { caption: 'Side by side: CloudFormation and CDK both run through CloudFormation, AWS-only, with state kept by AWS. Terraform runs its own engine across many clouds, and you own its state file.', duration: 10500 },
    { caption: 'The interview answer: CDK compiles real code into CloudFormation templates; Terraform has its own engine, many providers and a state file to store and lock. Drift is reality diverging from code; detect it, and prevent it by changing only through code.', duration: 13000 },
  ],
  Scene,
});
