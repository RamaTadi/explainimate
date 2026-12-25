'use client';
import { Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   ECS orchestrator info · EKS / Kubernetes orchestrator success · containers (tasks, pods) accent
 *   EC2 servers you manage warning · Fargate capacity muted (dashed: nothing to manage)
 */

const COL_X = { ec2: 430, fg: 790 };
const ROW_Y = { ecs: 320, eks: 555 };
const CELL_W = 330;
const CELL_H = 200;

type Cell = 'ecs-ec2' | 'ecs-fg' | 'eks-ec2' | 'eks-fg';

function CellView({ cell, x, y, on, focus }: { cell: Cell; x: number; y: number; on: boolean; focus: boolean }) {
  const eks = cell.startsWith('eks');
  const fg = cell.endsWith('fg');
  const unit = eks ? 'pod' : 'task';
  const orchTone: Tone = eks ? 'success' : 'info';
  const top = y - CELL_H / 2;
  const op = focus ? 1 : 0.35;
  return (
    <>
      <Box x={x} y={y} w={CELL_W} h={CELL_H} tone={focus ? orchTone : 'faint'} fill="none" show={on} opacity={op} />
      <Box x={x} y={top + 26} w={CELL_W - 30} h={34} label={eks ? 'Kubernetes: run by AWS' : 'ECS: run by AWS'} labelSize="xs" tone={orchTone} show={on} opacity={op} />
      {fg
        ? [0, 1, 2].map((i) => (
            <Box key={i} x={x - 105 + i * 105} y={y + 30} w={94} h={92} tone="muted" fill="none" dashed show={on} opacity={op} delay={0.2 + i * 0.15}>
              <Box x={0} y={0} w={74} h={40} label={unit} labelSize="xs" tone="accent" />
            </Box>
          ))
        : [0, 1].map((i) => (
            <Box key={i} x={x - 78 + i * 156} y={y + 30} w={146} h={110} tone="warning" fill="none" show={on} opacity={op} delay={0.2 + i * 0.15} tag="EC2">
              <Box x={-32} y={8} w={62} h={40} label={unit} labelSize="xs" tone="accent" />
              {i === 0 && <Box x={34} y={8} w={62} h={40} label={unit} labelSize="xs" tone="accent" />}
            </Box>
          ))}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grid = s <= 4;
  const seen: Record<Cell, boolean> = {
    'ecs-ec2': s >= 1,
    'ecs-fg': s >= 2,
    'eks-ec2': s >= 3,
    'eks-fg': s >= 3,
  };
  const focusOf: Record<Cell, boolean> = {
    'ecs-ec2': s === 1 || s === 0,
    'ecs-fg': s === 2 || s === 4,
    'eks-ec2': s === 3,
    'eks-fg': s === 3,
  };

  return (
    <>
      <SceneTitle sub="who orchestrates? who provides the machines?">ECS vs EKS, EC2 vs Fargate</SceneTitle>

      {/* axes */}
      <Label x={COL_X.ec2} y={190} size="sm" tone="warning" weight={650} show={grid}>EC2: servers you manage</Label>
      <Label x={COL_X.fg} y={190} size="sm" tone="muted" weight={650} show={grid}>Fargate: no servers</Label>
      <Label x={135} y={ROW_Y.ecs} size="sm" tone="info" weight={650} wrap={180} show={grid}>ECS (AWS&apos;s own)</Label>
      <Label x={135} y={ROW_Y.eks} size="sm" tone="success" weight={650} wrap={180} show={grid && s >= 3}>EKS (managed Kubernetes)</Label>

      {/* step 0: the same app, three containers */}
      {[0, 1, 2].map((i) => (
        <Box key={`app${i}`} x={COL_X.ec2 - 105 + i * 105 + 180} y={ROW_Y.ecs + 30} w={80} h={40} label="app" labelSize="xs" tone="accent" show={s === 0} delay={0.2 + i * 0.2} />
      ))}

      <CellView cell="ecs-ec2" x={COL_X.ec2} y={ROW_Y.ecs} on={grid && seen['ecs-ec2']} focus={focusOf['ecs-ec2']} />
      <CellView cell="ecs-fg" x={COL_X.fg} y={ROW_Y.ecs} on={grid && seen['ecs-fg']} focus={focusOf['ecs-fg']} />
      <CellView cell="eks-ec2" x={COL_X.ec2} y={ROW_Y.eks} on={grid && seen['eks-ec2']} focus={focusOf['eks-ec2']} />
      <CellView cell="eks-fg" x={COL_X.fg} y={ROW_Y.eks} on={grid && seen['eks-fg']} focus={focusOf['eks-fg']} />

      <Label x={COL_X.ec2} y={ROW_Y.ecs + 125} size="xs" tone="warning" show={s === 1} delay={0.6}>you: pick types, patch, scale</Label>
      <Label x={COL_X.fg} y={ROW_Y.ecs + 125} size="xs" tone="muted" show={s === 2} delay={0.6}>you: CPU + memory per task</Label>
      <Label x={COL_X.fg} y={ROW_Y.ecs + 118} size="xs" tone="accent" show={s === 4} delay={0.3}>least operations work</Label>

      {/* step 5: comparison */}
      <Table
        x={50}
        y={200}
        colW={[230, 190, 190, 290]}
        columns={['', 'ops work', 'control', 'good for']}
        rows={[
          ['ECS + EC2', 'medium', 'high', 'steady, cost-tuned'],
          ['ECS + Fargate', 'lowest', 'lower', 'small teams'],
          ['EKS + EC2', 'highest', 'highest', 'Kubernetes, GPUs'],
          ['EKS + Fargate', 'medium', 'lower', 'Kubernetes, no nodes'],
        ]}
        rowH={66}
        show={s === 5}
        stagger={0.25}
      />

      <Label x={500} y={420} size="md" wrap={820} show={s === 6} delay={0.2}>
        Orchestrator: ECS (simple, AWS-only) or EKS (Kubernetes, portable). Capacity: EC2 (you manage, more control) or Fargate (no servers).
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two independent choices',
  steps: [
    { caption: 'One app, three containers. "ECS or EKS? EC2 or Fargate?" sounds like four rival products. It is really **two separate questions**: who **orchestrates** the containers, and who provides the **machines** they run on.', duration: 12500 },
    { caption: '**ECS on EC2**: ECS places tasks onto EC2 instances in your cluster. You choose instance types, patch their operating system and scale how many there are. More work, but full control and often the lowest cost when the servers stay busy.', duration: 14000 },
    { caption: '**ECS on Fargate**: no instances at all. You state CPU and memory per task, and AWS runs each task on its own right-sized, isolated capacity. Nothing to patch or scale.', duration: 12000 },
    { caption: '**EKS** swaps the orchestrator for **Kubernetes**, the open-source standard. AWS runs the Kubernetes control plane; you run **pods** (like tasks) on EC2 nodes or on Fargate. Portable and rich in tools, but more to learn and upgrade.', duration: 14000 },
    {
      caption: 'For a small team on AWS only that wants the least operations work, the answer is **ECS on Fargate**: the simplest orchestrator and no servers.',
      duration: 10000,
      checkpoint: {
        prompt: 'A small team, AWS only, wants the least operations work. Which combination fits best?',
        options: ['EKS on EC2 nodes', 'ECS on EC2 instances', 'ECS on Fargate'],
        answer: 2,
        explanation: 'ECS has the fewest concepts and no control plane to manage; Fargate removes servers to patch and scale.',
      },
    },
    { caption: 'Side by side: Fargate trades control for less work; EC2 trades work for control and cost; EKS is the pick when you already use Kubernetes or need to run the same way on several clouds.', duration: 12500 },
    { caption: 'The interview answer: ECS vs EKS is the orchestrator choice, AWS\'s simpler native one or managed Kubernetes. EC2 vs Fargate is the capacity choice, servers you manage or serverless capacity per task.', duration: 12500 },
  ],
  Scene,
});
