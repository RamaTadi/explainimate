'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   ECS side info · EKS (Kubernetes) side success · the container image in flight warning
 *   shared compute muted · the recommended pick glows in its own side's tone
 * The config snippets are simplified to their core fields.
 */

const ECS_CODE = `taskDefinition:
  image: shop-api:1.4
  cpu: 256  memory: 512
  port: 8080
service:
  desiredCount: 3`;

const K8S_CODE = `kind: Deployment
replicas: 3
template:        # the pod
  image: shop-api:1.4
  cpu: 250m  memory: 512Mi
  port: 8080`;

const L = { x: 40, w: 450 };
const R = { x: 510, w: 450 };
const COPY_X = (lx: number, i: number) => lx + 95 + i * 130;
const COPY_Y = 560;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 6 && s !== 3;
  const ecsCode = s >= 1 && s <= 2;
  const k8sCode = s === 2;
  const copies = (s >= 1 && s <= 2) || s === 5 || s === 6;

  return (
    <>
      <SceneTitle sub="one container image, three running copies">ECS vs EKS</SceneTitle>

      {/* step 0: the image both sides will run */}
      <Box x={500} y={420} w={360} h={90} tone="warning" fill="soft" label="shop-api:1.4" sub="want 3 copies on port 8080" mono show={s === 0} delay={0} />

      <Swimlane x={L.x} y={150} w={L.w} h={500} title="ECS" sub="AWS's own orchestrator" tone="info" active={s === 1 || s === 5} dim={s === 2} show={lanes} delay={0.3} />
      <Swimlane x={R.x} y={150} w={R.w} h={500} title="EKS" sub="Kubernetes, run by AWS" tone="success" active={s === 2} dim={s === 1 || s === 5} show={lanes} delay={0.5} />

      {/* the two descriptions of the same app */}
      <CodeBlock x={L.x + 20} y={240} w={L.w - 40} lineH={36} lineNumbers={false} lang="text" code={ECS_CODE} highlight={s === 1 ? [1, 5] : []} show={ecsCode} delay={0.4} />
      <CodeBlock x={R.x + 20} y={240} w={R.w - 40} lineH={36} lineNumbers={false} lang="text" code={K8S_CODE} highlight={[1, 3]} show={k8sCode} delay={0.4} />

      {/* running copies: tasks on the left, pods on the right */}
      {[0, 1, 2].map((i) => (
        <NetNode key={`t${i}`} kind="server" x={COPY_X(L.x, i)} y={COPY_Y} size={70} tone="info" label={i === 1 ? 'task' : undefined} show={copies} delay={s === 1 ? 1.6 + i * 0.3 : 0} />
      ))}
      {[0, 1, 2].map((i) => (
        <NetNode key={`p${i}`} kind="server" x={COPY_X(R.x, i)} y={COPY_Y} size={70} tone="success" label={i === 1 ? 'pod' : undefined} show={copies && s !== 1} delay={s === 2 ? 1.6 + i * 0.3 : 0} />
      ))}
      {s === 1 && [0, 1, 2].map((i) => <Travel key={`ti${i}`} path={[[L.x + 225, 470], [COPY_X(L.x, i), COPY_Y - 40]]} label="image" size="xs" tone="warning" absorb delay={0.8 + i * 0.3} duration={0.9} />)}
      {s === 2 && [0, 1, 2].map((i) => <Travel key={`pi${i}`} path={[[R.x + 225, 470], [COPY_X(R.x, i), COPY_Y - 40]]} label="image" size="xs" tone="warning" absorb delay={0.8 + i * 0.3} duration={0.9} />)}

      {/* step 3: the one-to-one mapping */}
      <Table
        x={60}
        y={170}
        columns={['idea', 'ECS', 'Kubernetes on EKS']}
        colW={[300, 270, 310]}
        rowH={64}
        rows={[
          ['recipe for one copy', 'task definition', 'pod template'],
          ['one running copy', 'task', 'pod'],
          ['keep N running', 'service', 'Deployment'],
          ['tool you use', 'AWS console / SDK', 'kubectl, Helm'],
        ]}
        highlightCols={{ 1: 'info', 2: 'success' }}
        show={s === 3}
      />
      <Label x={500} y={560} size="md" show={s === 3} delay={0.8}>
        Same ideas, different API.
      </Label>

      {/* step 4: who designed the API, and where it works */}
      <Label x={L.x + 225} y={300} size="sm" tone="info" wrap={400} show={s === 4 || s === 5} delay={0.2}>
        control plane: AWS's own, no extra fee
      </Label>
      <Label x={L.x + 225} y={380} size="sm" tone="muted" wrap={400} show={s === 4 || s === 5} delay={0.6}>
        works only on AWS
      </Label>
      <Label x={R.x + 225} y={290} size="sm" tone="success" wrap={400} show={s === 4 || s === 5} delay={0.4}>
        control plane: Kubernetes, hourly fee per cluster
      </Label>
      <Box x={R.x + 225} y={400} w={260} h={54} tone="warning" fill="soft" label="same YAML files" labelSize="sm" show={s === 4} delay={1} />
      <NetNode kind="cloud" x={R.x + 110} y={530} size={64} tone="success" label="other cloud" show={s === 4} delay={1.2} />
      <NetNode kind="server" x={R.x + 340} y={530} size={64} tone="success" label="own data centre" show={s === 4} delay={1.4} />
      {s === 4 && <Travel key="yaml1" path={[[R.x + 200, 428], [R.x + 110, 495]]} size="xs" tone="warning" absorb delay={1.8} duration={0.8} />}
      {s === 4 && <Travel key="yaml2" path={[[R.x + 250, 428], [R.x + 340, 495]]} size="xs" tone="warning" absorb delay={2.1} duration={0.8} />}

      {/* step 5: the decision */}
      <Box x={L.x + 225} y={460} w={410} h={70} tone="info" fill="soft" glow glowTone="info" label="small team, all-in on AWS" labelSize="sm" show={s === 5} delay={0.8} />
      <Box x={R.x + 225} y={460} w={410} h={70} tone="success" fill="none" label="Kubernetes skills, multi-cloud" labelSize="sm" show={s === 5} delay={1.1} />

      {/* step 6: compute underneath is a separate choice */}
      <Box x={500} y={705} w={880} h={58} tone="muted" fill="soft" label="both run on EC2 instances you manage, or on Fargate" labelSize="sm" show={s === 6} delay={0.6} />
      {s === 6 && [L.x + 225, R.x + 225].map((x, i) => <Arrow key={`d${i}`} from={[x, 632]} to={[x, 674]} tone="muted" delay={0.3} />)}

      <Label x={500} y={420} size="md" wrap={840} show={s === 7} delay={0.2}>
        ECS: AWS's own, simpler, AWS-only. EKS: managed Kubernetes, portable and rich in tools, but more to learn and run.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The same app, two orchestrators',
  steps: [
    { caption: 'One container image, `shop-api:1.4`, and you want **three copies** running. An **orchestrator** starts them and replaces any that die. AWS offers two: **ECS** and **EKS**.', duration: 9500 },
    { caption: 'In **ECS** (Elastic Container Service) you write a **task definition**: image, CPU, memory, port. A **service** with `desiredCount: 3` keeps three **tasks** running.', duration: 10500 },
    { caption: 'In **EKS** (Elastic Kubernetes Service) you write a Kubernetes **Deployment**: `replicas: 3` plus a **pod template** with the same image and port. Kubernetes keeps three **pods** running.', duration: 11000 },
    { caption: 'Line them up and the ideas match one-to-one: recipe, running copy, keep-N-alive. What differs is the API: AWS\'s own for ECS, open-source Kubernetes for EKS, used through `kubectl` and Helm.', duration: 11000 },
    { caption: 'ECS\'s **control plane**, the brain that decides what runs, is AWS\'s and costs nothing extra, but it exists only on AWS. EKS costs an hourly fee per cluster, yet the same YAML runs on any Kubernetes, on another cloud or in your own data centre.', duration: 13000 },
    {
      caption: 'So the choice is about people and portability. A small AWS-only team picks **ECS**: fewer moving parts. A team that knows Kubernetes, or must run on several clouds, picks **EKS** and accepts the upgrades and learning curve.',
      duration: 12500,
      checkpoint: {
        prompt: 'A team of four, all-in on AWS, has never used Kubernetes. Which orchestrator fits best?',
        options: ['EKS, because Kubernetes is the industry standard', 'ECS, because it is simpler and they need no portability', 'Neither: containers need EC2 instances only'],
        answer: 1,
        explanation: 'With no Kubernetes skills and no need to leave AWS, ECS gives the same core features with far less to learn and operate.',
      },
    },
    { caption: 'Either way, tasks or pods run on **EC2** instances you manage or on **Fargate**, where AWS supplies the machines. That compute choice is separate from ECS vs EKS.', duration: 9500 },
    { caption: 'The interview answer: ECS is AWS\'s own, simpler orchestrator of task definitions and services, AWS-only. EKS is managed Kubernetes, pods and deployments, portable with a big ecosystem but more to operate. Choose by team skills and portability.', duration: 12000 },
  ],
  Scene,
});
