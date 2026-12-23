'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   ECR image warning · task definition (blueprint) info · tasks ink · service accent
 *   crashed task danger · replacement / new revision success · IAM roles muted
 */

const ECR: [number, number] = [120, 240];
const TD: [number, number] = [120, 480];
const SVC: [number, number] = [640, 200];
const CL = { x: 640, y: 460, w: 600, h: 340 };
const SLOT_X = [470, 640, 810];
const SLOT_Y = 440;

const BLUEPRINT = `family: orders
image: …/orders:1.4
cpu: 0.25 vCPU
memory: 512 MB
port: 8080
task role: orders-task`;

type TaskView = { key: string; tone: Tone; sub: string };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s >= 2 && s <= 7;
  const rev = s >= 5 ? 'rev 2' : 'rev 1';

  // task slots by step
  const tasks: (TaskView | null)[] = [0, 1, 2].map((i) => {
    if (s < 2) return null;
    if (s === 2) return i === 0 ? { key: 't0', tone: 'ink', sub: 'rev 1' } : null;
    if (s === 4 && i === 1) return { key: 't1b', tone: 'success', sub: 'replacement' };
    if (s >= 5 && s <= 6) return { key: `t${i}r2`, tone: s === 5 && i === 2 ? 'ink' : 'success', sub: s === 5 && i === 2 ? 'rev 1' : 'rev 2' };
    if (s === 7) return i === 0 ? { key: 'batch', tone: 'info', sub: 'batch: exits' } : { key: `t${i}r2`, tone: 'success', sub: 'rev 2' };
    return { key: `t${i}`, tone: 'ink', sub: 'rev 1' };
  });

  return (
    <>
      <SceneTitle sub="blueprint → running copies → kept alive">ECS: from image to service</SceneTitle>

      {/* image and blueprint */}
      <NetNode kind="storage" x={ECR[0]} y={ECR[1]} size={90} label="ECR image" sub="orders:1.4" tone="warning" glow={s === 0} show={s <= 7} />
      <Label x={500} y={420} size="sm" wrap={560} show={s === 0} delay={0.6}>
        ECS (Elastic Container Service) decides where containers run, starts them, restarts them and updates them.
      </Label>
      <CodeBlock code={BLUEPRINT} lang="text" x={330} y={220} w={420} title="task definition (simplified)" lineNumbers={false} show={s === 1} />
      <Arrow from={[ECR[0] + 50, ECR[1]]} to={[325, 300]} tone="warning" dashed show={s === 1} delay={0.4} />
      <Box x={TD[0]} y={TD[1]} w={200} h={80} label="task definition" sub={`orders ${rev}`} labelSize="sm" tone="info" glow={s === 5} show={main} />
      <Arrow from={[ECR[0], ECR[1] + 105]} to={[TD[0], TD[1] - 45]} tone="muted" show={main} />

      {/* cluster and service */}
      <Box x={CL.x} y={CL.y} w={CL.w} h={CL.h} tone="ink" fill="none" dashed show={main} />
      <Label x={CL.x - CL.w / 2 + 20} y={CL.y + CL.h / 2 - 24} size="xs" tone="muted" anchor="start" show={main}>cluster: EC2 servers or Fargate capacity</Label>
      <Box x={SVC[0]} y={SVC[1]} w={300} h={70} label="service" sub={s >= 7 ? 'desired: 2' : 'desired: 3'} tone="accent" glow={s === 3 || s === 4} show={s >= 3 && main} />
      <Arrow from={[TD[0] + 105, TD[1]]} to={[SLOT_X[0]! - 70, SLOT_Y]} tone="info" show={main} />

      {tasks.map((t, i) =>
        t ? (
          <Box key={t.key} x={SLOT_X[i]!} y={SLOT_Y} w={140} h={84} label="task" sub={t.sub} tone={t.tone} glow={t.tone === 'success' && (s === 4 || s === 5)} show={main} delay={s === 3 ? 0.4 + i * 0.3 : s === 4 ? 2 : s === 5 ? 0.5 + i * 0.5 : 0} />
        ) : null,
      )}
      {/* step 4: the crashed task */}
      <Box x={SLOT_X[1]!} y={SLOT_Y + 120} w={140} h={60} label="crashed" labelSize="sm" tone="danger" show={s === 4} delay={0.4} />
      <Label x={SLOT_X[2]!} y={SLOT_Y + 120} size="xs" tone="accent" show={s === 4} delay={1.2}>2 of 3 → start one</Label>
      {SLOT_X.map((x, i) => (
        <Arrow key={`sa${i}`} from={[SVC[0], SVC[1] + 38]} to={[x, SLOT_Y - 46]} tone="accent" dashed show={s >= 3 && main && !!tasks[i] && !(s === 7 && i === 0)} delay={s === 3 ? 0.4 + i * 0.3 : 0} />
      ))}
      <Label x={SLOT_X[1]!} y={SLOT_Y + 100} size="xs" tone="success" show={s === 5} delay={1.6}>rolling update: a few at a time</Label>

      {/* step 6: two roles */}
      <Travel key={`pullrole${s}`} path={[[ECR[0] + 50, ECR[1] + 20], [SLOT_X[0]! - 70, SLOT_Y - 20]]} label="image" size="xs" tone="warning" absorb show={s === 6} delay={0.3} duration={1.6} />
      <Label x={150} y={640} size="xs" tone="muted" wrap={250} show={s === 6} delay={0.3}>execution role: ECS pulls the image and writes logs</Label>
      <NetNode kind="storage" x={900} y={680} size={56} label="S3" tone="muted" show={s === 6} delay={1} />
      <Arrow from={[SLOT_X[2]!, SLOT_Y + 45]} to={[880, 650]} tone="muted" label="task role: your code" labelSize="xs" show={s === 6} delay={1.2} />

      <Label x={500} y={420} size="md" wrap={820} show={s === 8} delay={0.2}>
        Task definition = blueprint. Task = one running copy in a cluster. Service = keeps N tasks alive, replaces failures, rolls out revisions.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From image to a service that stays alive',
  steps: [
    { caption: 'Your app is a container image stored in **ECR**. Running dozens of copies, restarting crashes and updating them safely needs a **container orchestrator**. **Amazon ECS** is AWS\'s own.', duration: 11000 },
    { caption: 'First the **task definition**: a blueprint saying which image to run, how much CPU and memory, which port, and which IAM role. Every change creates a new numbered **revision**.', duration: 11500 },
    { caption: 'A **task** is one running copy of that blueprint: one or more containers started together. It runs in a **cluster**, a named pool of capacity: EC2 servers you manage, or Fargate.', duration: 11500 },
    { caption: 'A **service** says "always run **3** tasks of this revision". It starts them, spreads them out, and registers each with the load balancer so traffic reaches only healthy tasks.', duration: 11500 },
    {
      caption: 'One task crashes. The service sees 2 running instead of 3 and starts a **replacement**. Nobody was paged.',
      duration: 10000,
      checkpoint: {
        prompt: 'The service wants 3 tasks. One crashes. What happens next?',
        options: ['Nothing until someone restarts it', 'The service starts a replacement task', 'The whole service restarts'],
        answer: 1,
        explanation: 'A service continuously compares running tasks with the desired count and closes the gap.',
      },
    },
    { caption: 'To deploy, point the service at **revision 2**. It performs a **rolling update**: start new tasks, wait until healthy, stop old ones, a few at a time, so the app never goes down.', duration: 12000 },
    { caption: 'Two IAM roles. The **task execution role** is used by ECS itself to pull the image and write logs. The **task role** is what **your code** uses, for example to read S3. No access keys in the image.', duration: 13000 },
    { caption: '**Task vs service**: a standalone task suits work that finishes, like a nightly batch job, which runs and exits. A service suits anything that must stay up, like a web API.', duration: 11000 },
    { caption: 'The interview answer: ECS is AWS\'s container orchestrator. A task definition is the blueprint, a task is one running copy in a cluster, and a service keeps N tasks alive, replaces failures and rolls out new revisions. Images come from ECR.', duration: 13500 },
  ],
  Scene,
});
